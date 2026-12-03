const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const api = supertest(app)
const helper = require('./test_helper')
const bcrypt = require('bcrypt')
const Bookmark = require('../models/bookmark')
const User = require('../models/user')
const Tag = require('../models/tag')

// Will probably need this when running test
// outside the US
jest.setTimeout( 15000 )

function loginUser(auth) {
  return function(done) {
    //const passwordHash = await bcrypt.hash('sekret', 10)

    const theUser = { username: 'root', password: 'sekret', }

    api
      .post('/api/login')
      .send(theUser)
      .expect(200)
      .expect('Content-Type', /application\/json/)
      .expect( (res) => {
        //console.log( res.body )
        token = res.body.token
      })
      function onResponse(err, res ) {
        auth.token = res.body.token
        console.log( "loginUser : received token ", auth.token )
        return done()
      }
  }
}

var auth = {}

describe('when there is initially one user at db', () => {

  beforeAll(async () => {
    await User.deleteMany({})
    await Bookmark.deleteMany({})
    await Tag.deleteMany({})

    const passwordHash = await bcrypt.hash('sekret', 10)
    const user = new User({ username: 'root', passwordHash })
    await user.save()

    const theUser = { username: 'root', password: 'sekret', }
    
    //loginUser(auth)
    await api
      .post('/api/login')
      .send(theUser)
      .expect(200)
      .expect('Content-Type', /application\/json/)
      .expect( (res) => {
        //console.log( res.body )
        auth.token = res.body.token
      })

    // Add test entries through api individually so they will be
    // associated with currently logged in user.
    await api
    .post('/api/bookmarks')
    .set('Authorization', 'Bearer ' + auth.token)
    .send(helper.initialBookmarks[0])

    await api
    .post('/api/bookmarks')
    .set('Authorization', 'Bearer ' + auth.token)
    .send(helper.initialBookmarks[1])      
  })
/*
  beforeEach(async () => {
    await User.deleteMany({})
    await Tag.deleteMany({})

    const passwordHash = await bcrypt.hash('sekret', 10)
    const user = new User({ username: 'root', passwordHash })
    await user.save()
  })
*/
  test('creation succeeds with a fresh username', async () => {
    const usersAtStart = await helper.usersInDb()

    const newUser = {
      username: 'fmulder',
      name: 'Fox Mulder',
      password: 'topsekret',
    }

    await api
      .post('/api/users')
      .send(newUser)
      .expect(200)
      .expect('Content-Type', /application\/json/)

    const usersAtEnd = await helper.usersInDb()
    expect(usersAtEnd).toHaveLength(usersAtStart.length + 1)

    const usernames = usersAtEnd.map(u => u.username)
    expect(usernames).toContain(newUser.username)
  })

  test('creation fails with proper statuscode and message if username already taken', async () => {
    const usersAtStart = await helper.usersInDb()

    const newUser = {
      username: 'root',
      name: 'Superuser',
      password: 'somethingNew',
    }

    const result = await api
      .post('/api/users')
      .send(newUser)
      .expect(400)
      .expect('Content-Type', /application\/json/)

    expect(result.body.error).toContain('`username` to be unique')

    const usersAtEnd = await helper.usersInDb()
    expect(usersAtEnd).toHaveLength(usersAtStart.length)
  })
  /*
  test('Checking Login return values', async () => {
    const passwordHash = await bcrypt.hash('sekret', 10)
    const theUser = { username: 'root', password: 'sekret', }

    await api
      .post('/api/login')
      .send(theUser)
      .expect(200)
      .expect('Content-Type', /application\/json/)
      //.expect( (res) => {
        //console.log( res.body )
      //  token = res.body.token
      //})
      
  })*/

//})
/*
describe('when there is initially some bookmarks saved', () => {

  var auth = {}

  beforeEach(async () => {
    await Bookmark.deleteMany({})
    await Tag.deleteMany({})

    loginUser(auth)

    // Add test entries through api individually so they will be
    // associated with currently logged in user.
    await api
    .post('/api/bookmarks')
    .set('Authorization', 'Bearer ' + auth.token)
    .send(helper.initialBookmarks[0])

    await api
    .post('/api/bookmarks')
    .set('Authorization', 'Bearer ' + auth.token)
    .send(helper.initialBookmarks[1])
  })*/

  test('bookmarks are returned as JSON', async ()=> {
      await api
          .get('/api/bookmarks')
          .expect(200)
          .expect('Content-Type', /application\/json/)
  }) 

  test('all bookmarks are returned', async () => {
    const response = await api.get('/api/bookmarks')

    // No login, returns public bookmarks only but there are none
    expect(response.body).toHaveLength( 0 )
    //expect(response.body).toHaveLength(helper.initialBookmarks.length)
  })

  test('a specific bookmark is within the returned bookmarks', async () => {
    const theUser = { username: 'root', password: 'sekret', }

    await api
      .post('/api/login')
      .send(theUser)
      .expect(200)
      .expect('Content-Type', /application\/json/)
      .expect( (res) => {
        //console.log( res.body )
        auth.token = res.body.token
      })

    const response = await api
    .get('/api/bookmarks')
    .set('Authorization', 'Bearer ' + auth.token)

    const descriptions = response.body.map(r => r.description)
    expect(descriptions).toContain(
      'Tech and science news'
    )

  })

//    describe('viewing a specific bookmark', () => {

        test('succeeds with a valid id', async () => {
          const bookmarksAtStart = await helper.bookmarksInDb()
    
          const bookmarkToView = bookmarksAtStart[0]
    
          const resultBookmark = await api
            .get(`/api/bookmarks/${bookmarkToView.id}`)
            .expect(200)
            .expect('Content-Type', /application\/json/)
 
          const processedBookmarkToView = JSON.parse(JSON.stringify(bookmarkToView))

          expect(resultBookmark.body).toEqual(processedBookmarkToView)
        })

        test('fails with statuscode 404 if bookmark does not exist', async () => {
          const validNonexistingId = await helper.nonExistingId()
    
          await api 
            .get(`/api/bookmarks/${validNonexistingId}`)
            .expect(404)
        })

        test('fails with statuscode 400 id is invalid', async () => {
          const invalidId = '5a3d5da59070081a82a3445'
    
          await api
            .get(`/api/bookmarks/${invalidId}`)
            .expect(400)
        })
  //  })

//    describe('addition of a new bookmark', () => {

      test('succeeds with valid data', async () => {
        const theUser = { username: 'fmulder', password: 'topsekret' }

        var auth2 = {}

        // Log in as Mulder
        await api
        .post('/api/login')
        .send(theUser)
        .expect(200)
        .expect('Content-Type', /application\/json/)
        .expect( (res) => {
          //console.log( res.body )
          auth2.token = res.body.token
        })        

        const newBookmark = {
          url: 'http://ubuntu.com',
          title: "Ubuntu",
          description: "Popular Linux distribution by Canonical",
          tags: ['linux','distribution','ubuntu'],
          public: true
        }
  
        // Add new bookmark with Mulder as owner
        await api
          .post('/api/bookmarks')
          .set('Authorization', 'Bearer ' + auth2.token)
          .send(newBookmark)
          .expect(200)
          .expect('Content-Type', /application\/json/)

        // Get list of Mulder's bookmarks  
        const response = await api
        .get('/api/bookmarks')
        .set('Authorization', 'Bearer ' + auth2.token)

        // The above should be the only one
        const descriptions = response.body.map(r => r.description)
        expect(descriptions).toHaveLength(1)
  
        // Also check for proper content
        expect(descriptions).toContain(
          'Popular Linux distribution by Canonical'
        )

      })
  
      test('fails with status code 400 if data invalid (missing url)', async () => {
        const newBookmark = {
          title: 'Do have title',
          description: "ABC"
        }
        const bookmarksAtStart = await helper.bookmarksInDb()
  
        await api
          .post('/api/bookmarks')
          .set('Authorization', 'Bearer ' + auth.token)
          .send(newBookmark)
          .expect(400)
  
        const bookmarksAtEnd = await helper.bookmarksInDb()
  
        expect(bookmarksAtEnd).toHaveLength(bookmarksAtStart.length)
      })

      test('fails with status code 400 if data invalid (missing title)', async () => {
        const newBookmark = {
          url: 'http://example.com',
          description: "ABC"
        }
        const bookmarksAtStart = await helper.bookmarksInDb()
  
        await api
          .post('/api/bookmarks')
          .set('Authorization', 'Bearer ' + auth.token)
          .send(newBookmark)
          .expect(400)
  
        const bookmarksAtEnd = await helper.bookmarksInDb()
  
        expect(bookmarksAtEnd).toHaveLength(bookmarksAtStart.length)
      })
//    })

    describe('deletion of a bookmark', () => {
      test('Fails with 401 "Unauthorized" when token is missing', async () => {
        const bookmarksAtStart = await helper.bookmarksInDb()
        const bookmarkToDelete = bookmarksAtStart[0]
  
        await api
          .delete(`/api/bookmarks/${bookmarkToDelete.id}`)
          .expect(401)
  
        const bookmarksAtEnd = await helper.bookmarksInDb()
  
        expect(bookmarksAtEnd).toHaveLength( bookmarksAtStart.length)
      })

      test('succeeds with status code 204 if id is valid', async () => {
        const bookmarksAtStart = await helper.bookmarksInDb()
        const bookmarkToDelete = bookmarksAtStart[0]

        console.log( "Nr of bookmarks : ", bookmarksAtStart.length )
  
        await api
          .delete(`/api/bookmarks/${bookmarkToDelete.id}`)
          .set('Authorization', 'Bearer ' + auth.token)
          .expect(200)

        const bookmarksAtEnd = await helper.bookmarksInDb()

        expect(bookmarksAtEnd).toHaveLength( bookmarksAtStart.length - 1 )

        const descriptions = bookmarksAtEnd.map(r => r.description)

        expect(descriptions).not.toContain(bookmarkToDelete.description)
      })
  })
})

afterAll( () => {
    mongoose.connection.close()
})
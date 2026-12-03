//const Note = require('../models/note')
const User = require('../models/user')
const Bookmark = require('../models/bookmark')

const initialBookmarks = [
  {
    title: 'CNN',
    url: 'https://cnn.com',
    description: 'Website of CNN tv news channel',
    public: false,
    tags: ['cnn','news','tv']
  },
  {
    title: 'Slashdot',
    url: 'https://slashdot.org',
    description: 'Tech and science news',
    public: false,
    tags: ['blog','news','technology']
  },
]

const nonExistingId = async () => {
  const bm = new Bookmark({ title: 'willremovethissoon', url:'http://example.com', description:'' })
  await bm.save()
  await bm.remove()
  console.log( "nonExistingId : returning " + bm._id.toString() )
  return bm._id.toString()
}

const bookmarksInDb = async () => {
  const bookmarks = await Bookmark.find({})
  return bookmarks.map(bookmark => bookmark.toJSON())
}

const usersInDb = async () => {
  const users = await User.find({})
  return users.map(u => u.toJSON())
}

module.exports = {
  initialBookmarks,
  nonExistingId,
  bookmarksInDb,
  usersInDb,
}
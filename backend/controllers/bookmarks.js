

import express from 'express'
import Bookmark from '../models/bookmark.js'
import Tag from '../models/tag.js'
import User from '../models/user.js'
import jwt from 'jsonwebtoken'
import response from 'express/lib/response.js'

const bookmarksRouter = express.Router();

function datetimeToDate(datetime_str, use_utc) {
  // Return a JS Date object from the given python datetime_str string.
  // if the optional boolean use_utc argument is given, the datetime_str
  // will be treated as a UTC datetime_str
  "use strict";
  var datetime_parts = datetime_str.split("T", 2),
    date_parts = datetime_parts[0].split("-"),
    time_parts = datetime_parts[1].split(":"),
    second_parts = time_parts[2].split('.'),
    mkdate,
    s2i,
    smu2ims;
  use_utc = use_utc === undefined ? false : use_utc;

  // The Date constructors don't work with .apply(), so lambdas
  if (use_utc) {
    mkdate = function (y, m, d, hr, min, sec, ms) {
      return new Date(Date.UTC(y, m, d, hr, min, sec, ms));
    };
  } else {
    mkdate = function (y, m, d, hr, min, sec, ms) {
      return new Date(y, m, d, hr, min, sec, ms);
    };
  }
	
  // string to int with radix 10
  s2i = function (i_str) { return parseInt(i_str, 10); };
	
  // string microsecond (aka mu) to int millisecond (aka ms)
  smu2ims = function (f_str) {
    return Math.round(parseFloat(f_str) * 1000);
  };
	
  if( second_parts[1] === '' || second_parts[1] === undefined )
    second_parts[1] = '0'

  return mkdate(s2i(date_parts[0]), // year
                s2i(date_parts[1]) - 1, // month 
                s2i(date_parts[2]), // day
                s2i(time_parts[0]), // hour
                s2i(time_parts[1]), // minute
                s2i(second_parts[0]), // second
                smu2ims("." + second_parts[1])); // millisecond
}

bookmarksRouter.post( '/',  async (request, response, next ) => {
  const body = request.body

  try {

    if( !body.title || !body.url ) {
      return response.status(400).json({error: 'Missing Field !'  })
    }

    const decodedToken = jwt.verify( request.token, process.env.SECRET)

    if ( !request.token || !decodedToken.id) {
      return response.status(401).json({ error: 'token missing or invalid' })
    }
    //console.log( decodedToken )

    // Check if this user already saved this URL
    var userSameUrl = await Bookmark.find({ user: decodedToken.id, url: body.url } ).exec()
    console.log( userSameUrl )
    if( userSameUrl.length > 0 )
    {
      console.log( 'ERROR: User already saved this URL !!')
      throw 'ERROR: User already saved this URL !!'
    }

    const user = await User.findById(decodedToken.id)
    let creationDate = Date()
    if( body.created )
    {
      console.log( "Using incoming creation date ", body.created )
      creationDate = datetimeToDate( body.created )
    }

    const bookmark = new Bookmark({
      title : body.title,
      url: body.url,
      description: body.description,
      public: body.public,
      tags: body.tags,
      created: creationDate,
      user: user._id,
    })

    const savedBookmark = await bookmark.save()
    user.bookmarks = user.bookmarks.concat( savedBookmark._id )
    await user.save()

    // Save tags
    // Iterate through Tags array. Should be an array of strings
    body.tags.forEach( async (tagIn) => {
      const savedTag = await Tag.find( {name : tagIn} )

      if( savedTag.length === 0 )
      {
        //console.log("Creating new tag: ", tagIn )
        const tg = new Tag({name:tagIn , bookmarks: [ savedBookmark._id ] }) 
        const newTag = await tg.save()
        //newTag.bookmarks = savedBookmark._id
        //newTag.bookmarks = newTag.bookmarks.concat( savedBookmark._id)
        //await newTag.save()
      }
      else 
      {
        //console.log( savedTag )
        if( savedTag.length > 1 )
          console.log( "ERROR : Tag ", tagIn, " is in the database ", savedTag.length, ' times !!')

        //console.log( "Saved tag = ", savedTag )

        savedTag[0].bookmarks = savedTag[0].bookmarks.concat( savedBookmark._id)
        //console.log( savedTag )
        await savedTag[0].save()
      }
    })

    response.json( savedBookmark.toJSON() )
  }
  catch( exception ) {
    next( exception )
  }
})

function escapeRegex(str) 
{
  return str.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
}

/**
 * Return current user's bookmarks
 *  .../?sort=inc|dec&search=news,online&case=y&tags=news,online&maxcnt=44
 * 
 *  Supported options
 *   tags=... Search for certain tags, comma separated
 *   search=... word search, comma separated
 *   sort=inc[reasing] or dec[reasing]
 *   maxcnt=33
 * 
 */
bookmarksRouter.get('/', async (request, response) => {
  	var onlyPublic = false
  	var decodedToken 

  	if ( !request.token ) {
    	console.log( "Missing access token ! Returning  public records only.")
    	onlyPublic = true
  	}
  	else
  	{
    	decodedToken = jwt.verify( request.token, process.env.SECRET)

    	if ( !decodedToken.id ) {
      	console.log( "Unable to decode token ! Returning  public records only.")
      	onlyPublic = true
    	}
  	}

  	var sort = request.query.sort
    var page = 0;

    var maxcnt = 50
    if( request.query.maxcnt )
     maxcnt = parseInt( request.query.maxcnt )
    if( request.query.page )
      page = parseInt( request.query.page )

  	console.log( "Sort order =", sort, ", limit =", maxcnt, ", words =", request.query.search )

  	var bookmarks = []

  	var searchCrit = {};
  	var sortCrit = {};

	// TODO : flag 'case=y' or 'case=n'

  const startRec = page * maxcnt

	if( request.query.search ) {
  		var searchWords = request.query.search.split(",")

		// TODO take case into account
      searchCrit.$or = [ 
        {title:{ $regex: escapeRegex(searchWords[0])} }, 
        {description:{$regex: escapeRegex(searchWords[0]) } } 
      ]
	}

  if( request.query.tags) {
		var searchTags = request.query.tags.split(",");
    //console.log("tags =", decodeURIComponent(searchTags[0]) )
		searchCrit.tags = decodeURIComponent(searchTags[0]);
	}

	if( onlyPublic )
	{
		searchCrit.public = true;
	}
	else
	{
		searchCrit.user = decodedToken.id;
		if( sort === 'inc' )
			sortCrit.created = 1;
		else
			sortCrit.created = -1;
	}

	// This is how you get full count of search result and return it in response
	//var allCnt = await Bookmark.count( searchCrit );
	//resp = { count: allCnt, bm_list : bookmarks.map( bookmark => bookmark.toJSON()) }
	//response.json( resp )
	
	bookmarks = await Bookmark.find( searchCrit ).sort(sortCrit).limit(maxcnt).skip(startRec)
	//console.log( bookmarks )
 	response.json( bookmarks.map( bookmark => bookmark.toJSON()))
})

/**
 * Return bookmarks added after a certain date
 * User has to be logged in
 * /after/2021-05-01
 */
bookmarksRouter.get('/after/:from', async (request, response) => {
  var onlyPublic = false
  var decodedToken 

  if ( !request.token ) {
    console.log( "Missing access token ! Returning  public records only.")
    onlyPublic = true
  }
  else
  {
    decodedToken = jwt.verify( request.token, process.env.SECRET)

    if ( !decodedToken.id ) {
      console.log( "Unable to decode token ! Returning  public records only.")
      onlyPublic = true
    }
  }

  console.log( request.params )

  var parts = request.params.from.split("-")
  var fromDate = new Date( parts[0], parts[1], parts[2] )
  console.log( "Returning stuff after ", fromDate )

  var bookmarks = []
  if( onlyPublic )
  {
    //  Public bookmarks only
    bookmarks = await Bookmark.find({ public: true }).
      where( 'created' ).gt( fromDate ).
      populate( 'user', { username:1, name:1, id:1 } )
  }
  else 
  {
    // User's own bookmarks
    console.log( "Returning user's own bookmarks. id='"+decodedToken.id+"'" )
    bookmarks = await Bookmark.find( {user: decodedToken.id } ).
        where( 'created' ).gt( fromDate)
    //console.log( bookmarks )
  }

  response.json( bookmarks.map( bookmark => bookmark.toJSON()))
})


bookmarksRouter.get('/:id', async (request, response, next) => {
  try {
    const bookmark = await Bookmark.findById( request.params.id )
    //console.log( "Getting id " + request.params.id)
    if( bookmark )
      response.json( bookmark.toJSON() )
    else
      response.status( 404 ).end()
  }
  catch( exception) {
    next( exception )
  }
})


bookmarksRouter.put('/:id',  async (request, response, next) => {
    const body = request.body

    const bookmark = new Bookmark({
      title : body.title,
      url: body.url,
      description: body.description,
      tags: body.tags,
      public: body.public ,
      _id: request.params.id
    })

    try{
      const savedBookmark = await Bookmark.findByIdAndUpdate(request.params.id, bookmark, { new: true })
      response.json( savedBookmark.toJSON() )
    }
    catch(exception ) {
      next(exception)
    }
})

bookmarksRouter.delete('/', async (request, response, next ) => {
	try {

		const decodedToken = jwt.verify( request.token, process.env.SECRET)

		if ( !request.token || !decodedToken.id) {
			return response.status(401).json({ error: 'token missing or invalid' })
		}
		const bmID = request.body.id;
		if( bmID == undefined || bmID == '' )
		{
			console.log("Using bookmark id from request parameter!!" );
			bmID = request.params.id;
		}

		const bookmark = await Bookmark.findById( request.body.id ); //request.params.id )

		if( bookmark.user.toString() === decodedToken.id ) {

			try {
				// Disconnect tags first
				bookmark.tags.forEach( async (tagIn) => {
					console.log( "disonnecting tag "+tagIn )

					// Updating bookmarks array associated with this tag
					// using pull MongoDB operator. Described here
					// https://joyan.hashnode.dev/how-to-add-remove-and-update-items-in-a-mongodb-array-using-mongoose
					const savedTag = await Tag.findOneAndUpdate( {name : tagIn}, {
						$pull: { bookmarks: request.body.id }
					} )
   				//console.log( savedTag )
        		})

				await Bookmark.findByIdAndDelete( request.body.id )
				response.json( 204).end()
			}
			catch( error )
			{
				console.log( error )
			}
		}
		else {
			return response.status(401).json({ error: 'Can\'t delete other user\'s bookmark!' })
		}
	} catch( exception ) {
		next( exception )
	}
})
  
export default bookmarksRouter

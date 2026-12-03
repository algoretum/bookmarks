import config from './utils/config.js'
import express from 'express'
import mongoose from 'mongoose'
const app = express()
import cors from 'cors'
import Bookmark from './models/bookmark.js'
import bookmarksRouter from './controllers/bookmarks.js'
import usersRouter from './controllers/users.js'
import loginRouter from './controllers/login.js'
import tagsRouter from './controllers/tags.js'
import infoRouter from './controllers/pageinfo.js'
import middleware from './utils/middleware.js'
import logger from './utils/logger.js'
import morgan from 'morgan'

logger.info('connecting to', config.MONGODB_URI)

mongoose.connect(config.MONGODB_URI)
  .then(() => {
    logger.info('connected to MongoDB')
  })
  .catch((error) => {
    logger.error('error connection to MongoDB:', error.message)
  })

logger.info("Accepting requests from" , config.FRONTEND_URI )
app.use( cors( { origin: config.FRONTEND_URI, } ) )

app.use(express.static('build'))
app.use(express.json())
app.use( middleware.requestLogger)
app.use( middleware.tokenExtractor )

morgan.token( 'postbody', (req) => {
  return req.method === 'POST' ? JSON.stringify(req.body) : ''
})

app.use( morgan( ':method :url :status :res[content-length] - :response-time ms :postbody') ) 

app.use( '/api/bookmarks', bookmarksRouter)
app.use( '/api/users', usersRouter )
app.use( '/api/tags', tagsRouter )
app.use( '/api/login', loginRouter )
app.use( '/api/pageinfo', infoRouter )

app.get('/', (req, res) => {
  res.send('<h1>Bookmarks Database</h1>')
})

app.get('/info', (req, res) => {
  Bookmark.countDocuments({}).exec( ( err, count) => {
    const current = new Date()
    res.send(`<p>Bookmark store has info for ${ count } bookmarks</p><p>${current.toString()}</p>`)
  })
})

app.use(middleware.unknownEndpoint)
app.use(middleware.errorHandler)

export default app

//const PORT = process.env.PORT || 3003
//app.listen(PORT, () => {
//  console.log(`Server running on port ${PORT}`)
//})


import bcrypt from 'bcryptjs'
import express from 'express'
import Tag from '../models/tag.js'

const tagsRouter = express.Router()

tagsRouter.get('/', async (request, response) => {
  const tags = await Tag.find({})
  // Return just the names as string array
  response.json( tags.map( val => val.name ) );
})

//module.exports = tagsRouter
export default tagsRouter

import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/user.js'
import express from 'express'

const usersRouter = express.Router()

const checkValidPassword = function(request, response, next) {
  const body = request.body

  if( body.password === undefined ) {
    response.status( 400 ).send( {message: 'password missing !' } );
    return;
  }
  if( body.password.length < 3 ) {
    response.status( 400 ).send( { message: 'password has to be at least 3 characters !' } );
    return;
  }

  next();
}

const checkDuplicateUsername = function(request, response, next) {
  User.find({'username': request.body.username})
    .then(users => {
      if( users.length > 0 ) {
        console.log("Duplicate Username!!")
        response.status(400).send({ message: "Failed! Username is already taken!" });
      }
      else
        console.log( users )
      return
    })
    .catch(err => {
      response.status(500).send({ message: "User find error!" });
      return
    })
    next()
}

const signup = function( req, res ) {
  const saltRounds = 10
  const passwordHash = bcrypt.hashSync(req.body.password, saltRounds)

  const user = new User({
    username: req.body.username,
    name: req.body.name,
    passwordHash,
  })
  user.save( user ) 
    .then( savedUser => { console.log("Saved user:", savedUser);
      res.status(201).send({message: savedUser});
     })
    .catch( err => {
      res.status(500).send({ message: err });
    } )
}

usersRouter.post( '/', [  checkValidPassword, checkDuplicateUsername ], signup );

/**
 * interface to modify existing user data
 */
usersRouter.put('/', async (request, response, next) => {

  try {

    const body = request.body

    // Current password check
    if( body.password === undefined ) {
      return response.status( 400 ).json( { error: 'old password missing !' } )
    }
    else if( body.password.length < 3 ) {
      return response.status( 400 ).json( { error: 'password has to be at least 3 characters !' } )
    }    

    // New password check
    if( body.newpassword === undefined ) {
      return response.status( 400 ).json( { error: 'new password missing !' } )
    }
    else if( body.newpassword.length < 3 ) {
      return response.status( 400 ).json( { error: 'new password has to be at least 3 characters !' } )
    }

    // auth
    const saltRounds = 10
    const passwordHash = await bcrypt.hash(body.password, saltRounds)
    const foundusr = await User.findById( body.id )

    if(foundusr)
      console.log("Update: found user",body.id)
    else
      return response.status(401).json( { error: 'invalid userid' } )

    const passwordCorrect = await bcrypt.compare(body.password, foundusr.passwordHash)
 
    if( !passwordCorrect)
      return response.status(401).json( { error: 'invalid username or password' } )

    const newPasswordHash = await bcrypt.hash(body.newpassword, saltRounds)

    foundusr.name=body.name;
    foundusr.username=body.username;
    foundusr.passwordHash = newPasswordHash;
    const savedUser = await User.findByIdAndUpdate(body.id, foundusr, { new: true })
    response.json( savedUser.toJSON() )
    console.log("updated user:", savedUser)

  } catch (exception) {
    next(exception)
  }
})

export default usersRouter

import mongoose from 'mongoose'
import uniqueValidator from 'mongoose-unique-validator'

// Make Mongoose use `findOneAndUpdate()`. Note that this option is `true`
// by default, you need to set it to false.
//mongoose.set('useFindAndModify', false);

const bookmarkSchema = new mongoose.Schema({
  
  url: {
    type: String,
    minlength: 3,
    required: true,
  },
  title: {
    type: String,
    minlength: 3,
    required: true
  },
  description: {
    type: String,
    minlength: 0,
    required: false
  },
  created: Date,
  tags: {
    type: [String],
    required: false
  },
  public : Boolean,
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
},{timestamp: true })

bookmarkSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString()
    delete returnedObject._id
    delete returnedObject.__v
  }
})

// Apply the uniqueValidator plugin to bookmarkSchema.
bookmarkSchema.plugin(uniqueValidator)

export default mongoose.model( "Bookmark", bookmarkSchema )


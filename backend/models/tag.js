import mongoose from 'mongoose'
import uniqueValidator from 'mongoose-unique-validator'

const tagSchema = new mongoose.Schema({
  name: {
    type: String,
    unique: true,
    minlength: 2,
    required: true
  },
  bookmarks: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bookmark'
    }
  ],
})

tagSchema.plugin(uniqueValidator)

export default mongoose.model('Tag', tagSchema)

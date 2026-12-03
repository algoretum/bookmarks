
import dotenv from 'dotenv'
dotenv.config()

let PORT = process.env.PORT || 3003
let MONGODB_URI = process.env.MONGODB_URI
let FRONTEND_URI = process.env.FRONTEND_URI

if( process.env.NODE_ENV === 'test' || process.env.NODE_ENV === 'development' ) {
	MONGODB_URI = process.env.TEST_MONGODB_URI
}

export default {
	MONGODB_URI,
	FRONTEND_URI,
	PORT
}

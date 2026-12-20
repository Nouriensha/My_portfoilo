import mongoose from 'mongoose'

let gridFsBucket = null

export async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is missing in backend/.env')
  }

  await mongoose.connect(uri)
  const db = mongoose.connection.db
  gridFsBucket = new mongoose.mongo.GridFSBucket(db, {
    bucketName: 'media',
  })

  return { mongoose, gridFsBucket }
}

export function getMediaBucket() {
  if (!gridFsBucket) {
    throw new Error('GridFS media bucket is not initialized')
  }
  return gridFsBucket
}

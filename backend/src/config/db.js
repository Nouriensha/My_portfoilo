import mongoose from 'mongoose'

let gridFsBucket = null
let connectPromise = null

export async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is missing in environment variables')
  }

  if (mongoose.connection.readyState === 1 && gridFsBucket) {
    return { mongoose, gridFsBucket }
  }

  if (!connectPromise) {
    connectPromise = mongoose.connect(uri).then((m) => {
      const db = m.connection.db
      gridFsBucket = new mongoose.mongo.GridFSBucket(db, {
        bucketName: 'media',
      })
      return { mongoose: m, gridFsBucket }
    })
  }

  try {
    return await connectPromise
  } catch (err) {
    connectPromise = null
    throw err
  }
}

export function getMediaBucket() {
  if (!gridFsBucket && mongoose.connection.readyState === 1 && mongoose.connection.db) {
    gridFsBucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
      bucketName: 'media',
    })
  }
  if (!gridFsBucket) {
    throw new Error('GridFS media bucket is not initialized')
  }
  return gridFsBucket
}

import { MongoClient } from 'mongodb'
import type { Config } from './catalog'
let client: MongoClient | undefined
export function db() {
  if (!process.env.MONGODB_URI) throw Error('Missing database')
  client ??= new MongoClient(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 3000,
    maxPoolSize: 5,
  })
  return client.db('funverse')
}
export async function settings(): Promise<Config> {
  const doc = await db()
    .collection<{ _id: string; value: Config }>('configuration')
    .findOne({ _id: 'site' })
  return doc?.value || {}
}
export async function config() {
  if (!process.env.MONGODB_URI) return {}
  try {
    return await settings()
  } catch {
    return { ads: false }
  }
}

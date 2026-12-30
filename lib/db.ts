import { MongoClient, ObjectId } from 'mongodb'
import { getStore } from '@netlify/blobs'
import type { Config } from './catalog'

let client: MongoClient | undefined
const blobsEnabled = () => process.env.FUNVERSE_BLOBS === 'true'
export const storageEnabled = () => blobsEnabled() || !!process.env.MONGODB_URI
function store() {
  return getStore({ name: 'funverse', consistency: 'strong' })
}
function db() {
  if (!process.env.MONGODB_URI) throw Error('Missing database')
  client ??= new MongoClient(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 3000,
    maxPoolSize: 5,
  })
  return client.db('funverse')
}
const configuration = () => db().collection<{ _id: string; value: Config }>('configuration')
export async function settings(): Promise<Config> {
  if (blobsEnabled()) return (await store().get('configuration', { type: 'json' })) ?? {}
  const doc = await configuration().findOne({ _id: 'site' })
  return doc?.value || {}
}
export async function saveSettings(value: Config) {
  if (blobsEnabled()) return store().setJSON('configuration', value)
  return configuration().updateOne({ _id: 'site' }, { $set: { value } }, { upsert: true })
}
export async function submitFeedback(message: string) {
  const created = new Date()
  if (blobsEnabled()) {
    // Descending timestamps sort the newest messages first in a prefix listing.
    const _id = 9999999999999 - created.getTime() + '-' + crypto.randomUUID()
    return store().setJSON('feedback/' + _id, { _id, message, created })
  }
  return db().collection('feedback').insertOne({ message, created })
}
export async function recentFeedback() {
  if (!blobsEnabled())
    return db().collection('feedback').find().sort({ created: -1 }).limit(50).toArray()
  const bucket = store()
  const keys: string[] = []
  for await (const page of bucket.list({ prefix: 'feedback/', paginate: true })) {
    keys.push(...page.blobs.map((b) => b.key))
    if (keys.length >= 50) break
  }
  const entries = await Promise.all(keys.slice(0, 50).map((k) => bucket.get(k, { type: 'json' })))
  return entries.filter(Boolean)
}
export async function deleteFeedback(id: string) {
  if (blobsEnabled()) {
    if (!/^\d{13}-[a-f0-9-]{36}$/.test(id)) return false
    await store().delete('feedback/' + id)
  } else {
    if (!ObjectId.isValid(id)) return false
    await db()
      .collection('feedback')
      .deleteOne({ _id: new ObjectId(id) })
  }
  return true
}
export async function config() {
  if (!storageEnabled()) return {}
  try {
    return await settings()
  } catch {
    return { ads: false }
  }
}

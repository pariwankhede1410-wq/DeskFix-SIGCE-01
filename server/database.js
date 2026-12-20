import { existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { MongoClient } from 'mongodb'
import { MongoMemoryServer } from 'mongodb-memory-server-core'

// Run a real local MongoDB process by default. Only tests use temporary storage.
export async function openDatabase(testing = false) {
  if (!testing && existsSync('.env')) process.loadEnvFile()
  let local
  let uri = testing ? null : process.env.MONGODB_URI
  if (!uri) {
    const bundled = resolve('runtime/mongo/mongod.exe')
    const binary = process.platform === 'win32' && existsSync(bundled)
      ? { systemBinary: bundled, version: '7.0.24' } : {}
    console.log(binary.systemBinary ? 'Starting bundled MongoDB...' : 'Starting local MongoDB...')
    const instance = { storageEngine: 'wiredTiger', ip: '127.0.0.1' }
    if (!testing) {
      instance.dbPath = resolve(process.env.DESKFIX_DATA || '.deskfix-data')
      mkdirSync(instance.dbPath, { recursive: true })
    }
    local = await MongoMemoryServer.create({ instance, binary })
    uri = local.getUri(testing ? 'deskfix_test' : 'deskfix')
  }
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 6000 })
  async function close() {
    try {
      await client.close()
    } finally {
      if (local) await local.stop({ doCleanup: testing, force: false })
    }
  }
  try {
    await client.connect()
    const tickets = client.db().collection('tickets')
    await tickets.createIndex({ createdAt: -1 })
    const users = client.db().collection('users')
    await users.createIndex({ email: 1 }, { unique: true })
    await tickets.createIndex({ ownerId: 1, createdAt: -1 })
    const demos = client.db().collection('demo_tickets')
    await demos.createIndex({ createdAt: 1 }, { expireAfterSeconds: 86400 })
    return { tickets, users, demos, close }
  } catch (error) {
    await close()
    throw error
  }
}

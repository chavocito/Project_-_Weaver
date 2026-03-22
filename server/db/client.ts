import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import { initSchema } from './init'

let cachedDb: ReturnType<typeof drizzle> | null = null

export const getDb = async () => {
  if (cachedDb) {
    return cachedDb
  }

  const config = useRuntimeConfig()
  const client = createClient({
    url: config.databaseUrl,
    authToken: config.databaseAuthToken || undefined
  })

  cachedDb = drizzle(client)
  await initSchema(client)
  return cachedDb
}

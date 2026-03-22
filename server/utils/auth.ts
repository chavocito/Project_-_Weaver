import { randomBytes, createHash } from 'node:crypto'
import { eq } from 'drizzle-orm'
import { createError, deleteCookie, getCookie, setCookie } from 'h3'
import { getDb } from '../db/client'
import { loginTokens, sessions, users } from '../db/schema'

const SESSION_COOKIE = 'giftwind_session'

export const hashToken = (token: string) =>
  createHash('sha256').update(token).digest('hex')

export const createLoginToken = async (email: string, expiresInMinutes = 15) => {
  const db = await getDb()
  const now = new Date()
  const [existingUser] = await db.select().from(users).where(eq(users.email, email))
  const user =
    existingUser ??
    (await db
      .insert(users)
      .values({ email, createdAt: now })
      .returning())[0]

  const token = randomBytes(32).toString('hex')
  const tokenHash = hashToken(token)
  const expiresAt = new Date(now.getTime() + expiresInMinutes * 60_000)

  await db.insert(loginTokens).values({
    userId: user.id,
    tokenHash,
    expiresAt,
    createdAt: now
  })

  return { token, user }
}

export const verifyLoginToken = async (token: string) => {
  const db = await getDb()
  const tokenHash = hashToken(token)
  const now = new Date()
  const [record] = await db
    .select()
    .from(loginTokens)
    .where(eq(loginTokens.tokenHash, tokenHash))

  if (!record || record.expiresAt < now) {
    return null
  }

  await db.delete(loginTokens).where(eq(loginTokens.id, record.id))
  return record.userId
}

export const createSession = async (userId: number, days = 7) => {
  const db = await getDb()
  const token = randomBytes(32).toString('hex')
  const now = new Date()
  const expiresAt = new Date(now.getTime() + days * 24 * 60 * 60_000)

  await db.insert(sessions).values({
    userId,
    sessionToken: token,
    expiresAt,
    createdAt: now
  })

  return { token, expiresAt }
}

export const getUserFromEvent = async (event: any) => {
  const cookie = getCookie(event, SESSION_COOKIE)
  if (!cookie) return null
  const db = await getDb()
  const now = new Date()
  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.sessionToken, cookie))

  if (!session || session.expiresAt < now) return null

  const [user] = await db.select().from(users).where(eq(users.id, session.userId))
  return user ?? null
}

export const requireUser = async (event: any) => {
  const user = await getUserFromEvent(event)
  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }
  return user
}

export const setSessionCookie = (event: any, token: string, expiresAt: Date) => {
  setCookie(event, SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt
  })
}

export const clearSessionCookie = (event: any) => {
  deleteCookie(event, SESSION_COOKIE, { path: '/' })
}

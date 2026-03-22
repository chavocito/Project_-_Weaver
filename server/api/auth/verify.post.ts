import { z } from 'zod'
import { createError } from 'h3'
import { createSession, setSessionCookie, verifyLoginToken } from '../../utils/auth'

const bodySchema = z.object({
  token: z.string().min(10)
})

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { token } = bodySchema.parse(body)

  const userId = await verifyLoginToken(token)
  if (!userId) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid or expired token' })
  }

  const session = await createSession(userId)
  setSessionCookie(event, session.token, session.expiresAt)

  return { ok: true }
})

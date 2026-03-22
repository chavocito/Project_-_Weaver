import { mkdir, writeFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { randomBytes } from 'node:crypto'
import { eq } from 'drizzle-orm'
import { createError, readMultipartFormData } from 'h3'
import { put } from '@vercel/blob'
import { getDb } from '../db/client'
import { cards, uploads } from '../db/schema'
import { requireUser } from '../utils/auth'

const MAX_UPLOAD_BYTES = 3 * 1024 * 1024

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const form = await readMultipartFormData(event)
  if (!form) {
    throw createError({ statusCode: 400, statusMessage: 'Missing form data' })
  }

  const cardIdField = form.find((item) => item.name === 'cardId')
  const fileField = form.find((item) => item.name === 'file')

  if (!cardIdField || !fileField || !fileField.data) {
    throw createError({ statusCode: 400, statusMessage: 'cardId and file required' })
  }

  const cardId = Number(cardIdField.data.toString())
  if (!cardId) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid card id' })
  }

  const db = await getDb()
  const [card] = await db.select().from(cards).where(eq(cards.id, cardId))
  if (!card || card.userId !== user.id) {
    throw createError({ statusCode: 404, statusMessage: 'Card not found' })
  }

  if (!['birthday', 'valentine'].includes(card.templateType)) {
    throw createError({ statusCode: 400, statusMessage: 'Uploads only for birthday or valentine cards.' })
  }

  const existingUpload = await db.select().from(uploads).where(eq(uploads.cardId, cardId))
  if (existingUpload.length) {
    throw createError({ statusCode: 400, statusMessage: 'Only one upload allowed per card.' })
  }

  if (fileField.data.length > MAX_UPLOAD_BYTES) {
    throw createError({ statusCode: 400, statusMessage: 'File too large.' })
  }

  const config = useRuntimeConfig()
  const ext = extname(fileField.filename || '') || '.png'
  const filename = `${cardId}-${randomBytes(8).toString('hex')}${ext}`
  let url = ''

  if (config.blob.readWriteToken) {
    const blob = await put(filename, fileField.data, {
      access: 'public',
      token: config.blob.readWriteToken,
      contentType: fileField.type || 'image/png'
    })
    url = blob.url
  } else {
    await mkdir('./public/uploads', { recursive: true })
    const localPath = `./public/uploads/${filename}`
    await writeFile(localPath, fileField.data)
    url = `/uploads/${filename}`
  }

  const [upload] = await db
    .insert(uploads)
    .values({
      userId: user.id,
      cardId,
      blobUrl: url,
      mimeType: fileField.type || 'image/png',
      sizeBytes: fileField.data.length,
      createdAt: new Date()
    })
    .returning()

  return { upload }
})

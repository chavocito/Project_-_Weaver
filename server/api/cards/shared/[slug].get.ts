import { eq } from 'drizzle-orm'
import { createError, getRouterParam } from 'h3'
import { getDb } from '../../../db/client'
import { cardAssets, cards, gameConfigs, uploads } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Missing slug' })
  }
  const db = await getDb()
  const [card] = await db.select().from(cards).where(eq(cards.slug, slug))
  if (!card || card.status !== 'published') {
    throw createError({ statusCode: 404, statusMessage: 'Card not found' })
  }
  const [game] = await db.select().from(gameConfigs).where(eq(gameConfigs.cardId, card.id))
  const assets = await db.select().from(cardAssets).where(eq(cardAssets.cardId, card.id))
  const upload = await db.select().from(uploads).where(eq(uploads.cardId, card.id))

  return { card, game, assets, upload: upload[0] ?? null }
})

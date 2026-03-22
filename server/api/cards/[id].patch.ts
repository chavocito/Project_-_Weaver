import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { createError, getRouterParam } from 'h3'
import { getDb } from '../../db/client'
import { cardAssets, cards, gameConfigs } from '../../db/schema'
import { requireUser } from '../../utils/auth'

const bodySchema = z.object({
  title: z.string().max(120).optional(),
  message: z.string().max(1000).optional(),
  orientation: z.enum(['portrait', 'landscape']).optional(),
  templateType: z.enum(['birthday', 'valentine', 'christmas', 'generic']).optional(),
  game: z
    .object({
      answer: z.string().min(1),
      hint1: z.string().optional(),
      hint2: z.string().optional(),
      successTitle: z.string().optional(),
      successMessage: z.string().optional()
    })
    .optional(),
  assets: z
    .array(
      z.object({
        assetType: z.enum(['built_in', 'upload']),
        assetKey: z.string(),
        positionX: z.number().optional(),
        positionY: z.number().optional(),
        scale: z.number().optional(),
        rotation: z.number().optional(),
        layer: z.number().optional()
      })
    )
    .optional()
})

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  }

  const body = await readBody(event)
  const payload = bodySchema.parse(body ?? {})
  const db = await getDb()

  const [card] = await db.select().from(cards).where(eq(cards.id, id))
  if (!card || card.userId !== user.id) {
    throw createError({ statusCode: 404, statusMessage: 'Card not found' })
  }
  if (card.status === 'published') {
    throw createError({ statusCode: 400, statusMessage: 'Published cards are locked.' })
  }

  if (Object.keys(payload).length) {
    await db
      .update(cards)
      .set({
        title: payload.title ?? card.title,
        message: payload.message ?? card.message,
        orientation: payload.orientation ?? card.orientation,
        templateType: payload.templateType ?? card.templateType,
        updatedAt: new Date()
      })
      .where(eq(cards.id, card.id))
  }

  if (payload.game) {
    await db
      .update(gameConfigs)
      .set({
        answer: payload.game.answer,
        hint1: payload.game.hint1 ?? '',
        hint2: payload.game.hint2 ?? '',
        successTitle: payload.game.successTitle ?? 'You got it!',
        successMessage: payload.game.successMessage ?? 'Surprise!'
      })
      .where(eq(gameConfigs.cardId, card.id))
  }

  if (payload.assets) {
    await db.delete(cardAssets).where(eq(cardAssets.cardId, card.id))
    if (payload.assets.length) {
      await db.insert(cardAssets).values(
        payload.assets.map((asset) => ({
          cardId: card.id,
          assetType: asset.assetType,
          assetKey: asset.assetKey,
          positionX: asset.positionX ?? 0,
          positionY: asset.positionY ?? 0,
          scale: asset.scale ?? 1,
          rotation: asset.rotation ?? 0,
          layer: asset.layer ?? 0
        }))
      )
    }
  }

  return { ok: true }
})

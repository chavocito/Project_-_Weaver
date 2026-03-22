import { nanoid } from 'nanoid'
import { eq } from 'drizzle-orm'
import { createError, getRouterParam } from 'h3'
import { getDb } from '../../../db/client'
import { cards } from '../../../db/schema'
import { requireUser } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  }

  const db = await getDb()
  const [card] = await db.select().from(cards).where(eq(cards.id, id))
  if (!card || card.userId !== user.id) {
    throw createError({ statusCode: 404, statusMessage: 'Card not found' })
  }

  if (card.status === 'published' && card.slug) {
    return { slug: card.slug }
  }

  const slug = nanoid(12)
  await db
    .update(cards)
    .set({
      status: 'published',
      slug,
      publishedAt: new Date(),
      updatedAt: new Date()
    })
    .where(eq(cards.id, card.id))

  return { slug }
})

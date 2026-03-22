import { z } from 'zod'
import { getDb } from '../../db/client'
import { cards, gameConfigs } from '../../db/schema'
import { requireUser } from '../../utils/auth'

const bodySchema = z.object({
  templateType: z.enum(['birthday', 'valentine', 'christmas', 'generic']).default('generic'),
  orientation: z.enum(['portrait', 'landscape']).default('portrait'),
  title: z.string().max(120).optional(),
  message: z.string().max(1000).optional()
})

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody(event)
  const payload = bodySchema.parse(body ?? {})
  const now = new Date()

  const db = await getDb()
  const [card] = await db
    .insert(cards)
    .values({
      userId: user.id,
      templateType: payload.templateType,
      orientation: payload.orientation,
      title: payload.title ?? '',
      message: payload.message ?? '',
      createdAt: now,
      updatedAt: now
    })
    .returning()

  await db.insert(gameConfigs).values({
    cardId: card.id,
    answer: 'surprise',
    hint1: '',
    hint2: '',
    successTitle: 'You got it!',
    successMessage: 'Surprise!'
  })

  return { card }
})

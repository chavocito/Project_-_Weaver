import { desc, eq } from 'drizzle-orm'
import { getDb } from '../../db/client'
import { cards } from '../../db/schema'
import { requireUser } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const db = await getDb()
  const items = await db
    .select()
    .from(cards)
    .where(eq(cards.userId, user.id))
    .orderBy(desc(cards.updatedAt))
  return { cards: items }
})

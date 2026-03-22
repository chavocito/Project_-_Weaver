import { getUserFromEvent } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const user = await getUserFromEvent(event)
  if (!user) {
    return { user: null }
  }
  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name
    }
  }
})

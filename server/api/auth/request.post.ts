import { z } from 'zod'
import { Resend } from 'resend'
import { getRequestHost, getRequestProtocol } from 'h3'
import { createLoginToken } from '../../utils/auth'

const bodySchema = z.object({
  email: z.string().email()
})

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { email } = bodySchema.parse(body)

  const { token } = await createLoginToken(email)
  const config = useRuntimeConfig()
  const baseUrl =
    config.public.baseUrl || `${getRequestProtocol(event)}://${getRequestHost(event)}`

  const link = `${baseUrl}/auth?token=${token}`

  if (config.resendApiKey) {
    const resend = new Resend(config.resendApiKey)
    await resend.emails.send({
      from: config.resendFrom,
      to: email,
      subject: 'Your Giftwind magic link',
      html: `<p>Here is your magic link:</p><p><a href="${link}">${link}</a></p>`
    })
  }

  return {
    ok: true,
    link: config.resendApiKey ? undefined : link
  }
})

 // https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      title: 'Giftwind',
      meta: [
        { name: 'description', content: 'Create and send seasonal gift cards with playful surprises.' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' }
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Fraunces:wght@300;500;700&family=Archivo:wght@400;600&display=swap'
        }
      ]
    }
  },
  runtimeConfig: {
    databaseUrl: process.env.DATABASE_URL || 'file:./data.db',
    databaseAuthToken: process.env.DATABASE_AUTH_TOKEN || '',
    resendApiKey: process.env.RESEND_API_KEY || '',
    resendFrom: process.env.RESEND_FROM || 'Giftwind <hello@giftwind.local>',
    public: {
      baseUrl: process.env.PUBLIC_BASE_URL || ''
    },
    blob: {
      readWriteToken: process.env.BLOB_READ_WRITE_TOKEN || ''
    }
  }
})

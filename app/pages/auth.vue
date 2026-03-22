<template>
  <section class="card-panel auth-panel">
    <h1 class="page-title">Sign in to Giftwind</h1>
    <p class="page-subtitle">
      We will send a magic link to your inbox. Click it to unlock your card studio.
    </p>

    <form class="auth-form" @submit.prevent="requestLink">
      <label class="label" for="email">Email address</label>
      <input id="email" v-model="email" type="email" class="input" required />
      <button class="button" type="submit" :disabled="loading">
        {{ loading ? 'Sending...' : 'Send magic link' }}
      </button>
    </form>

    <p v-if="devLink" class="dev-link">
      Dev link: <a :href="devLink">{{ devLink }}</a>
    </p>

    <p v-if="status" class="status">{{ status }}</p>
  </section>
</template>

<script setup lang="ts">
const email = ref('')
const loading = ref(false)
const status = ref('')
const devLink = ref('')
const route = useRoute()

const requestLink = async () => {
  loading.value = true
  status.value = ''
  devLink.value = ''
  const { data, error } = await useFetch('/api/auth/request', {
    method: 'POST',
    body: { email: email.value }
  })
  loading.value = false
  if (error.value) {
    status.value = 'Unable to send magic link. Try again.'
    return
  }
  if (data.value?.link) {
    devLink.value = data.value.link
  }
  status.value = 'Magic link sent. Check your inbox.'
}

const verifyToken = async (token: string) => {
  status.value = 'Verifying link...'
  const { error } = await useFetch('/api/auth/verify', {
    method: 'POST',
    body: { token }
  })
  if (error.value) {
    status.value = 'Magic link invalid or expired.'
    return
  }
  await navigateTo('/dashboard')
}

onMounted(() => {
  const token = route.query.token
  if (token && typeof token === 'string') {
    verifyToken(token)
  }
})
</script>

<style scoped>
.auth-panel {
  max-width: 520px;
  margin: 0 auto;
}

.auth-form {
  display: grid;
  gap: 16px;
}

.status {
  margin-top: 16px;
  color: #6a5b4f;
}

.dev-link {
  margin-top: 16px;
  font-size: 0.9rem;
}
</style>

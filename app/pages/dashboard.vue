<template>
  <section>
    <div class="dashboard-header">
      <div>
        <h1 class="page-title">Your Card Studio</h1>
        <p class="page-subtitle">Drafts, published surprises, and quick links.</p>
      </div>
      <button class="button outline" @click="logout">Log out</button>
    </div>

    <div class="card-panel">
      <div class="dashboard-actions">
        <NuxtLink to="/cards/new" class="button">Create new card</NuxtLink>
      </div>

      <div class="grid two" v-if="cards.length">
        <article v-for="card in cards" :key="card.id" class="dashboard-card">
          <p class="tag">{{ card.templateType }}</p>
          <h3>{{ card.title || 'Untitled card' }}</h3>
          <p class="muted">{{ card.status }}</p>
          <div class="dashboard-links">
            <NuxtLink :to="`/cards/${card.id}/edit`" class="button outline">
              Edit
            </NuxtLink>
            <NuxtLink
              v-if="card.slug"
              :to="`/c/${card.slug}`"
              class="button"
              target="_blank"
            >
              View
            </NuxtLink>
          </div>
        </article>
      </div>

      <p v-else class="muted">No cards yet. Start your first one.</p>
    </div>
  </section>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const { data } = await useFetch('/api/cards')
const cards = computed(() => data.value?.cards ?? [])

const logout = async () => {
  await useFetch('/api/auth/logout', { method: 'POST' })
  await navigateTo('/')
}
</script>

<style scoped>
.dashboard-header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  margin-bottom: 24px;
}

.dashboard-actions {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 16px;
}

.dashboard-card {
  background: #fffaf2;
  border-radius: 20px;
  padding: 20px;
  display: grid;
  gap: 8px;
}

.dashboard-links {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.muted {
  color: #7b6b5c;
}
</style>

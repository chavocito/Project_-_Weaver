<template>
  <section class="card-panel">
    <h1 class="page-title">Choose a card vibe</h1>
    <p class="page-subtitle">Pick a template to start, then customize every detail.</p>

    <div class="grid two">
      <label v-for="template in templates" :key="template.value" class="template-card">
        <input v-model="selectedTemplate" type="radio" :value="template.value" />
        <div>
          <h3>{{ template.label }}</h3>
          <p>{{ template.description }}</p>
        </div>
      </label>
    </div>

    <div class="orientation">
      <span class="label">Orientation</span>
      <select v-model="orientation" class="select">
        <option value="portrait">Portrait</option>
        <option value="landscape">Landscape</option>
      </select>
    </div>

    <button class="button" @click="createCard" :disabled="loading">
      {{ loading ? 'Creating...' : 'Start editing' }}
    </button>
  </section>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const templates = [
  {
    value: 'birthday',
    label: 'Birthday glow',
    description: 'Bright and playful, perfect for candle wishes.'
  },
  {
    value: 'valentine',
    label: 'Valentine blush',
    description: 'Soft romance with warm highlights.'
  },
  {
    value: 'christmas',
    label: 'Holiday sparkle',
    description: 'Evergreen nights and winter lights.'
  },
  {
    value: 'generic',
    label: 'Anytime joy',
    description: 'Flexible enough for any occasion.'
  }
]

const selectedTemplate = ref('birthday')
const orientation = ref('portrait')
const loading = ref(false)

const createCard = async () => {
  loading.value = true
  const { data, error } = await useFetch('/api/cards', {
    method: 'POST',
    body: {
      templateType: selectedTemplate.value,
      orientation: orientation.value
    }
  })
  loading.value = false
  if (error.value) {
    return
  }
  if (data.value?.card?.id) {
    await navigateTo(`/cards/${data.value.card.id}/edit`)
  }
}
</script>

<style scoped>
.template-card {
  display: flex;
  gap: 16px;
  padding: 20px;
  border-radius: 18px;
  background: #fff;
  border: 1px solid #f0d9b5;
  cursor: pointer;
}

.template-card input {
  accent-color: #ff4d6d;
  transform: scale(1.2);
}

.orientation {
  margin: 24px 0;
  max-width: 220px;
}
</style>

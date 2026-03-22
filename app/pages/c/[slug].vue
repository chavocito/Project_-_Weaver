<template>
  <section v-if="card" class="recipient-wrapper">
    <div class="card-panel recipient-card">
      <p class="tag">{{ card.templateType }}</p>
      <h1 class="page-title">{{ card.title || 'A surprise for you' }}</h1>
      <p class="message">{{ card.message }}</p>

      <div class="asset-row" v-if="decorations.length">
        <img v-for="asset in decorations" :key="asset.assetKey" :src="resolveAsset(asset)" />
      </div>

      <div class="game-panel">
        <h2>Guess the gift</h2>
        <p v-if="game?.hint1">{{ game.hint1 }}</p>
        <p v-if="game?.hint2">{{ game.hint2 }}</p>
        <input v-model="guess" class="input" placeholder="Enter your guess" />
        <button class="button" @click="checkGuess">Check</button>
        <p class="status" v-if="status">{{ status }}</p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const route = useRoute()
const slug = route.params.slug as string
const { data } = await useFetch(`/api/cards/shared/${slug}`)

const card = computed(() => data.value?.card)
const game = computed(() => data.value?.game)
const decorations = computed(() => data.value?.assets ?? [])
const guess = ref('')
const status = ref('')

const resolveAsset = (asset: any) => {
  if (asset.assetType === 'upload') {
    return asset.assetKey
  }
  return `/assets/${asset.assetKey}.svg`
}

const checkGuess = () => {
  if (!game.value?.answer) return
  const answer = game.value.answer.toLowerCase()
  const tokens = answer
    .split(' ')
    .map((word: string) => word.trim())
    .filter(Boolean)
  const guessValue = guess.value.toLowerCase()

  const success = tokens.every((token: string) => guessValue.includes(token))
  if (success) {
    status.value = `${game.value.successTitle} ${game.value.successMessage}`
  } else {
    status.value = 'Not quite! Try again.'
  }
}
</script>

<style scoped>
.recipient-wrapper {
  display: flex;
  justify-content: center;
}

.recipient-card {
  max-width: 620px;
  width: 100%;
  text-align: center;
}

.message {
  font-size: 1.1rem;
  margin-bottom: 16px;
}

.asset-row {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.asset-row img {
  width: 90px;
  border-radius: 18px;
}

.game-panel {
  background: #fff6e8;
  padding: 20px;
  border-radius: 20px;
  display: grid;
  gap: 12px;
}

.status {
  color: #7b2c2c;
}
</style>

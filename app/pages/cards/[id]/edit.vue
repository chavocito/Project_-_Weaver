<template>
  <section v-if="card" class="grid two editor-grid">
    <div class="card-panel">
      <h1 class="page-title">Edit your card</h1>
      <p class="page-subtitle">Shape the message and the surprise.</p>

      <div class="field">
        <label class="label">Title</label>
        <input v-model="form.title" class="input" />
      </div>

      <div class="field">
        <label class="label">Message</label>
        <textarea v-model="form.message" class="textarea" rows="4" />
      </div>

      <div class="field">
        <label class="label">Template</label>
        <select v-model="form.templateType" class="select">
          <option value="birthday">Birthday</option>
          <option value="valentine">Valentine</option>
          <option value="christmas">Christmas</option>
          <option value="generic">Generic</option>
        </select>
      </div>

      <div class="field">
        <label class="label">Orientation</label>
        <select v-model="form.orientation" class="select">
          <option value="portrait">Portrait</option>
          <option value="landscape">Landscape</option>
        </select>
      </div>
    </div>

    <div class="card-panel">
      <h2>Guess-the-gift</h2>
      <div class="field">
        <label class="label">Answer</label>
        <input v-model="form.game.answer" class="input" />
      </div>
      <div class="field">
        <label class="label">Hint 1</label>
        <input v-model="form.game.hint1" class="input" />
      </div>
      <div class="field">
        <label class="label">Hint 2</label>
        <input v-model="form.game.hint2" class="input" />
      </div>
      <div class="field">
        <label class="label">Success title</label>
        <input v-model="form.game.successTitle" class="input" />
      </div>
      <div class="field">
        <label class="label">Success message</label>
        <textarea v-model="form.game.successMessage" class="textarea" rows="3" />
      </div>
    </div>

    <div class="card-panel">
      <h2>Assets</h2>
      <p class="page-subtitle">Pick a few accents to decorate the card.</p>
      <div class="asset-grid">
        <button
          v-for="asset in assetsLibrary"
          :key="asset.key"
          class="asset-tile"
          @click="toggleAsset(asset)"
        >
          <img :src="asset.url" :alt="asset.name" />
          <span>{{ asset.name }}</span>
        </button>
      </div>

      <div class="selected-assets">
        <p class="label">Selected assets</p>
        <div class="asset-row" v-if="selectedAssets.length">
          <span v-for="asset in selectedAssets" :key="asset.assetKey" class="tag">
            {{ asset.assetKey }}
          </span>
        </div>
        <p v-else class="muted">No assets selected yet.</p>
      </div>

      <div v-if="canUpload" class="upload">
        <label class="label">Birthday/Valentine upload (1 max)</label>
        <input type="file" @change="handleUpload" />
        <p v-if="uploadUrl" class="muted">Uploaded: {{ uploadUrl }}</p>
      </div>
    </div>

    <div class="card-panel">
      <h2>Publish</h2>
      <p class="page-subtitle">Lock and share your card instantly.</p>
      <button class="button" @click="saveCard" :disabled="saving">
        {{ saving ? 'Saving...' : 'Save changes' }}
      </button>
      <button class="button outline" @click="publishCard" :disabled="publishing">
        {{ publishing ? 'Publishing...' : 'Publish & get link' }}
      </button>
      <div v-if="shareLink" class="share-link">
        Share link: <a :href="shareLink" target="_blank">{{ shareLink }}</a>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const route = useRoute()
const id = route.params.id as string
const { data, refresh } = await useFetch(`/api/cards/${id}`)

const card = computed(() => data.value?.card)
const assetsLibrary = ref<{ key: string; name: string; url: string }[]>([])
const selectedAssets = ref<any[]>([])
const uploadUrl = ref('')
const saving = ref(false)
const publishing = ref(false)

const form = reactive({
  title: '',
  message: '',
  templateType: 'generic',
  orientation: 'portrait',
  game: {
    answer: '',
    hint1: '',
    hint2: '',
    successTitle: '',
    successMessage: ''
  }
})

const config = useRuntimeConfig()
const shareLink = computed(() => {
  if (!card.value?.slug) return ''
  const base = config.public.baseUrl || (process.client ? window.location.origin : '')
  return `${base}/c/${card.value.slug}`
})

const canUpload = computed(
  () => form.templateType === 'birthday' || form.templateType === 'valentine'
)

const hydrate = () => {
  if (!card.value) return
  form.title = card.value.title
  form.message = card.value.message
  form.templateType = card.value.templateType
  form.orientation = card.value.orientation
  form.game = {
    answer: data.value?.game?.answer ?? '',
    hint1: data.value?.game?.hint1 ?? '',
    hint2: data.value?.game?.hint2 ?? '',
    successTitle: data.value?.game?.successTitle ?? 'You got it!',
    successMessage: data.value?.game?.successMessage ?? 'Surprise!'
  }
  selectedAssets.value = data.value?.assets ?? []
  uploadUrl.value = data.value?.upload?.blobUrl ?? ''
}

watchEffect(hydrate)

const loadAssets = async () => {
  const { data } = await useFetch('/api/assets')
  assetsLibrary.value = data.value?.assets ?? []
}

const toggleAsset = (asset: any) => {
  const index = selectedAssets.value.findIndex(
    (item) => item.assetKey === asset.key && item.assetType === 'built_in'
  )
  if (index >= 0) {
    selectedAssets.value.splice(index, 1)
  } else {
    selectedAssets.value.push({
      assetType: 'built_in',
      assetKey: asset.key,
      positionX: 0,
      positionY: 0,
      scale: 1,
      rotation: 0,
      layer: selectedAssets.value.length
    })
  }
}

const handleUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  const formData = new FormData()
  formData.append('file', file)
  formData.append('cardId', id)
  const { data, error } = await useFetch('/api/upload', {
    method: 'POST',
    body: formData
  })
  if (error.value) return
  uploadUrl.value = data.value?.upload?.blobUrl ?? ''
  if (uploadUrl.value) {
    selectedAssets.value.push({
      assetType: 'upload',
      assetKey: uploadUrl.value,
      positionX: 0,
      positionY: 0,
      scale: 1,
      rotation: 0,
      layer: selectedAssets.value.length
    })
  }
}

const saveCard = async () => {
  saving.value = true
  await useFetch(`/api/cards/${id}`, {
    method: 'PATCH',
    body: {
      title: form.title,
      message: form.message,
      templateType: form.templateType,
      orientation: form.orientation,
      game: form.game,
      assets: selectedAssets.value
    }
  })
  saving.value = false
  await refresh()
}

const publishCard = async () => {
  publishing.value = true
  const { data } = await useFetch(`/api/cards/${id}/publish`, { method: 'POST' })
  publishing.value = false
  if (data.value?.slug) {
    await refresh()
  }
}

onMounted(loadAssets)
</script>

<style scoped>
.editor-grid {
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
}

.field {
  margin-bottom: 16px;
}

.asset-grid {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
}

.asset-tile {
  border: 1px solid #f0d9b5;
  background: #fff;
  border-radius: 16px;
  padding: 12px;
  display: grid;
  gap: 8px;
  cursor: pointer;
}

.asset-tile img {
  width: 100%;
  border-radius: 12px;
}

.selected-assets {
  margin-top: 16px;
}

.asset-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.upload {
  margin-top: 20px;
}

.share-link {
  margin-top: 16px;
  font-size: 0.9rem;
}

.muted {
  color: #7b6b5c;
}
</style>

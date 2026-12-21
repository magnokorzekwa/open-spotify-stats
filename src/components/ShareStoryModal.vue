<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSettingsStore } from '@/stores/settings'
import {
  generateStoryDataUrl,
  type StoryFormat,
  type StorySecondBlock,
  type StoryTheme,
} from '@/services/StoryImageGenerator'
import type {
  ListeningHabits,
  TopAlbum,
  TopArtist,
  TopSongs,
  YearSummary,
} from '@/types/DataManipulation'

const props = defineProps<{
  year: string
  summary?: YearSummary
  topArtists: TopArtist[]
  topSongs: TopSongs[]
  topAlbums?: TopAlbum[]
  hoursData: number[]
  habits?: ListeningHabits
}>()

const { t, locale } = useI18n()
const settingsStore = useSettingsStore()

const dialog = ref(false)
const imageUrl = ref('')
const selectedTheme = ref<StoryTheme>('spotify')
const selectedFormat = ref<StoryFormat>('story')
const selectedSecondBlock = ref<StorySecondBlock>('songs')
const showCriteria = ref(true)

const canWebShare = computed(
  () => typeof navigator !== 'undefined' && typeof navigator.share === 'function'
)

const themes: { value: StoryTheme; labelKey: string }[] = [
  { value: 'spotify', labelKey: 'share_story.themes.spotify' },
  { value: 'cosmic', labelKey: 'share_story.themes.cosmic' },
  { value: 'sunset', labelKey: 'share_story.themes.sunset' },
  { value: 'minimal', labelKey: 'share_story.themes.minimal' },
]

const renderImage = () => {
  imageUrl.value = generateStoryDataUrl({
    year: props.year,
    locale: locale?.value ?? 'pt',
    minStreamDuration: settingsStore.minStreamDuration,
    timezone: settingsStore.timezone,
    summary: props.summary,
    topArtists: props.topArtists,
    topSongs: props.topSongs,
    topAlbums: props.topAlbums,
    hoursData: props.hoursData,
    habits: props.habits,
    theme: selectedTheme.value,
    format: selectedFormat.value,
    secondBlock: selectedSecondBlock.value,
    showCriteria: showCriteria.value,
  })
}

watch([selectedTheme, selectedFormat, selectedSecondBlock, showCriteria], () => {
  if (dialog.value) {
    renderImage()
  }
})

const openShareModal = () => {
  renderImage()
  dialog.value = true
}

const downloadImage = () => {
  if (!imageUrl.value) return
  const link = document.createElement('a')
  link.href = imageUrl.value
  link.download = `open-spotify-stats-${props.year}-${selectedFormat.value}.png`
  link.click()
}

const shareNative = async () => {
  if (!imageUrl.value || !canWebShare.value) return
  try {
    const res = await fetch(imageUrl.value)
    const blob = await res.blob()
    const file = new File([blob], `open-spotify-stats-${props.year}.png`, {
      type: 'image/png',
    })
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: `Open Spotify Stats ${props.year}`,
        files: [file],
      })
    } else {
      downloadImage()
    }
  } catch (err) {
    if ((err as Error).name !== 'AbortError') {
      downloadImage()
    }
  }
}
</script>

<template>
  <v-btn
    color="success"
    variant="flat"
    prepend-icon="mdi-share-variant"
    class="share-btn"
    @click="openShareModal"
  >
    {{ t('share_story.button') }}
  </v-btn>

  <v-dialog v-model="dialog" max-width="560">
    <v-card class="share-modal" theme="dark">
      <v-card-title class="d-flex justify-space-between align-center">
        <span>{{ t('share_story.modal_title', { year: year === 'all' ? t('dashboard.all_time') : year }) }}</span>
        <v-btn icon="mdi-close" variant="text" @click="dialog = false" />
      </v-card-title>

      <v-card-text class="modal-body">
        <div class="controls-panel">
          <div class="control-group">
            <span class="control-label">{{ t('share_story.theme_label') }}</span>
            <div class="chip-row">
              <button
                v-for="th in themes"
                :key="th.value"
                type="button"
                class="option-chip"
                :class="{ active: selectedTheme === th.value }"
                @click="selectedTheme = th.value"
              >
                {{ t(th.labelKey) }}
              </button>
            </div>
          </div>

          <div class="control-row">
            <div class="control-group">
              <span class="control-label">{{ t('share_story.format_label') }}</span>
              <div class="chip-row">
                <button
                  type="button"
                  class="option-chip"
                  :class="{ active: selectedFormat === 'story' }"
                  @click="selectedFormat = 'story'"
                >
                  Story (9:16)
                </button>
                <button
                  type="button"
                  class="option-chip"
                  :class="{ active: selectedFormat === 'square' }"
                  @click="selectedFormat = 'square'"
                >
                  Feed (1:1)
                </button>
              </div>
            </div>

            <div class="control-group">
              <span class="control-label">{{ t('share_story.block_label') }}</span>
              <div class="chip-row">
                <button
                  type="button"
                  class="option-chip"
                  :class="{ active: selectedSecondBlock === 'songs' }"
                  @click="selectedSecondBlock = 'songs'"
                >
                  {{ t('share_story.block_songs') }}
                </button>
                <button
                  type="button"
                  class="option-chip"
                  :class="{ active: selectedSecondBlock === 'albums' }"
                  @click="selectedSecondBlock = 'albums'"
                >
                  {{ t('share_story.block_albums') }}
                </button>
              </div>
            </div>
          </div>

          <label class="criteria-toggle">
            <input v-model="showCriteria" type="checkbox" />
            <span>{{ t('share_story.show_criteria') }}</span>
          </label>
        </div>

        <div class="preview-container">
          <img
            v-if="imageUrl"
            :src="imageUrl"
            :alt="t('share_story.preview_alt')"
            class="story-preview"
            :class="{ square: selectedFormat === 'square' }"
          />
        </div>
      </v-card-text>

      <v-card-actions class="actions-bar">
        <v-btn
          color="success"
          variant="flat"
          prepend-icon="mdi-download"
          @click="downloadImage"
        >
          {{ t('share_story.download') }}
        </v-btn>
        <v-btn
          v-if="canWebShare"
          color="primary"
          variant="tonal"
          prepend-icon="mdi-share-variant"
          @click="shareNative"
        >
          {{ t('share_story.share_native') }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style lang="scss" scoped>
@use '@/styles/colors' as *;

.share-btn {
  font-weight: 700;
  text-transform: none;
  letter-spacing: 0.02em;
}

.share-modal {
  background-color: $primaryBackground !important;
  border: 1px solid $borderColor;
  border-radius: 16px !important;
}

.modal-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 8px 20px;
}

.controls-panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  border-radius: 12px;
  background-color: $secondaryBackground;
  border: 1px solid $borderColor;
}

.control-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: space-between;
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.control-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: $secondaryTypograhyColor;
  text-transform: uppercase;
}

.chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.option-chip {
  border: 1px solid $borderColor;
  background-color: $primaryBackground;
  color: $secondaryTypograhyColor;
  padding: 5px 10px;
  border-radius: 8px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;

  &.active {
    background-color: $contrastColor;
    border-color: $contrastColor;
    color: #020617;
  }
}

.criteria-toggle {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.82rem;
  color: $primaryTypograhyColor;
  cursor: pointer;
}

.preview-container {
  display: flex;
  justify-content: center;
}

.story-preview {
  width: 100%;
  max-width: 260px;
  aspect-ratio: 9 / 16;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.5);
  object-fit: contain;

  &.square {
    max-width: 300px;
    aspect-ratio: 1 / 1;
  }
}

.actions-bar {
  display: flex;
  justify-content: center;
  gap: 12px;
  padding: 8px 20px 20px;
}
</style>

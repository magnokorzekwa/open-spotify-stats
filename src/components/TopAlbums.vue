<script setup lang="ts">
import { computed } from 'vue'
import type { TopAlbum } from '@/types/DataManipulation'
import { useI18n } from 'vue-i18n'
import { formatDuration, formatNumber } from '@/utils/formatters'

const props = defineProps<{
  albums: TopAlbum[]
}>()

const { t, locale } = useI18n()

const maxPlays = computed(() => props.albums[0]?.timesPlayed || 1)
</script>

<template>
  <section v-if="albums.length > 0" class="albums-section">
    <div class="section-header">
      <h2>{{ t('top_albums.title') }}</h2>
    </div>

    <div class="albums-grid">
      <div
        v-for="(item, idx) in albums"
        :key="`${item.artist}-${item.album}`"
        class="album-card"
      >
        <div class="album-rank">#{{ idx + 1 }}</div>
        <div class="album-info">
          <div class="album-title" :title="item.album">{{ item.album }}</div>
          <div class="album-artist" :title="item.artist">{{ item.artist }}</div>
          <div class="progress-track">
            <div
              class="progress-fill"
              :style="{ width: `${Math.max(8, (item.timesPlayed / maxPlays) * 100)}%` }"
            />
          </div>
        </div>
        <div class="album-metrics">
          <span class="plays">{{ formatNumber(item.timesPlayed, locale) }} {{ t('top_albums.plays') }}</span>
          <span class="duration">{{ formatDuration(item.msPlayed) }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
@use '@/styles/colors' as *;

.albums-section {
  width: 100%;
}

.section-header {
  margin-bottom: 16px;

  h2 {
    font-size: 1.5rem;
    font-weight: 700;
    color: #ffffff;
    margin: 0;
  }
}

.albums-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.album-card {
  display: grid;
  grid-template-columns: 44px 1fr auto;
  align-items: center;
  gap: 14px;
  padding: 14px 18px;
  border-radius: 12px;
  border: 1px solid $borderColor;
  background-color: $primaryBackground;
  transition: transform 0.2s ease, border-color 0.2s ease;

  &:hover {
    transform: translateX(4px);
    border-color: $primaryColorHover;
  }

  @media (max-width: 600px) {
    grid-template-columns: 36px 1fr;
    .album-metrics {
      grid-column: 2;
      justify-self: start;
      flex-direction: row;
      gap: 12px;
    }
  }
}

.album-rank {
  font-size: 1.1rem;
  font-weight: 800;
  color: $contrastColor;
  text-align: center;
}

.album-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.album-title {
  font-size: 1rem;
  font-weight: 600;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.album-artist {
  font-size: 0.85rem;
  color: $secondaryTypograhyColor;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.progress-track {
  height: 4px;
  width: 100%;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 999px;
  overflow: hidden;
  margin-top: 4px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, $primaryColor, $contrastColor);
  border-radius: 999px;
}

.album-metrics {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;

  .plays {
    font-size: 0.9rem;
    font-weight: 600;
    color: #ffffff;
  }

  .duration {
    font-size: 0.78rem;
    color: $secondaryTypograhyColor;
  }
}
</style>

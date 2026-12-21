<script setup lang="ts">
import { computed, ref } from 'vue'
import type SpotifyModel from '@/models/SpotifyModel'
import { useSettingsStore } from '@/stores/settings'
import { useI18n } from 'vue-i18n'
import { formatDateLabel, formatDuration, formatNumber } from '@/utils/formatters'

const props = defineProps<{
  streams: SpotifyModel[]
}>()

const { t, locale } = useI18n()
const settingsStore = useSettingsStore()
const query = ref('')

const currentLocale = computed(() => locale?.value ?? 'pt')

const searchResult = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (q.length < 2) return null

  const thresholdMs = settingsStore.minStreamDuration * 1000
  const yearFormatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: settingsStore.timezone || 'UTC',
    year: 'numeric',
  })
  const dateFormatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: settingsStore.timezone || 'UTC',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })

  let totalPlays = 0
  let totalMs = 0
  let firstDate = ''
  let lastDate = ''
  const byYear = new Map<string, number>()
  const trackCounts = new Map<string, { title: string; artist: string; plays: number }>()

  for (const item of props.streams) {
    if (item.ms_played < thresholdMs) continue
    const artist = item.master_metadata_album_artist_name || ''
    const track = item.master_metadata_track_name || item.episode_name || ''
    const show = item.episode_show_name || ''

    if (
      !artist.toLowerCase().includes(q) &&
      !track.toLowerCase().includes(q) &&
      !show.toLowerCase().includes(q)
    ) {
      continue
    }

    totalPlays++
    totalMs += item.ms_played || 0

    if (item.ts) {
      const d = new Date(item.ts)
      const y = yearFormatter.format(d)
      byYear.set(y, (byYear.get(y) ?? 0) + 1)

      const dateStr = dateFormatter.format(d)
      if (!firstDate || dateStr < firstDate) firstDate = dateStr
      if (!lastDate || dateStr > lastDate) lastDate = dateStr
    }

    const displayArtist = artist || show
    if (track && displayArtist) {
      const key = `${displayArtist}::${track}`
      const existing = trackCounts.get(key)
      if (existing) existing.plays++
      else trackCounts.set(key, { title: track, artist: displayArtist, plays: 1 })
    }
  }

  return {
    totalPlays,
    totalMs,
    firstDate,
    lastDate,
    years: Array.from(byYear.entries()).sort((a, b) => a[0].localeCompare(b[0])),
    topTracks: Array.from(trackCounts.values())
      .sort((a, b) => b.plays - a.plays)
      .slice(0, 5),
  }
})
</script>

<template>
  <section class="search-card">
    <div class="search-input-row">
      <iconify-icon icon="mdi:magnify" width="22" height="22" class="search-icon" />
      <input
        v-model="query"
        type="text"
        class="search-input"
        :placeholder="t('search_stats.placeholder')"
        :aria-label="t('search_stats.placeholder')"
      />
      <button
        v-if="query"
        type="button"
        class="clear-btn"
        @click="query = ''"
      >
        ✕
      </button>
    </div>

    <div v-if="searchResult" class="search-results">
      <div v-if="searchResult.totalPlays === 0" class="no-results">
        {{ t('search_stats.empty') }}
      </div>

      <template v-else>
        <div class="result-kpis">
          <div class="mini-stat">
            <span class="label">{{ t('search_stats.total_plays') }}</span>
            <span class="value">{{ formatNumber(searchResult.totalPlays, currentLocale) }}</span>
          </div>
          <div class="mini-stat">
            <span class="label">{{ t('search_stats.total_time') }}</span>
            <span class="value">{{ formatDuration(searchResult.totalMs) }}</span>
          </div>
          <div v-if="searchResult.firstDate" class="mini-stat">
            <span class="label">{{ t('search_stats.first_play') }}</span>
            <span class="value">{{ formatDateLabel(searchResult.firstDate, currentLocale) }}</span>
          </div>
          <div v-if="searchResult.lastDate" class="mini-stat">
            <span class="label">{{ t('search_stats.last_play') }}</span>
            <span class="value">{{ formatDateLabel(searchResult.lastDate, currentLocale) }}</span>
          </div>
        </div>

        <div v-if="searchResult.years.length > 0" class="year-pills">
          <span v-for="[y, count] in searchResult.years" :key="y" class="year-pill">
            <strong>{{ y }}</strong>: {{ formatNumber(count, currentLocale) }}
          </span>
        </div>

        <div v-if="searchResult.topTracks.length > 0" class="matched-tracks">
          <div
            v-for="(track, idx) in searchResult.topTracks"
            :key="`${track.artist}-${track.title}`"
            class="matched-row"
          >
            <span>{{ idx + 1 }}. {{ track.title }} — <em>{{ track.artist }}</em></span>
            <span class="plays">{{ formatNumber(track.plays, currentLocale) }}x</span>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>

<style lang="scss" scoped>
@use '@/styles/colors' as *;

.search-card {
  width: 100%;
  background-color: $secondaryBackground;
  border: 1px solid $borderColor;
  border-radius: 12px;
  padding: 14px 18px;
}

.search-input-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.search-icon {
  color: $secondaryTypograhyColor;
  flex-shrink: 0;
}

.search-input {
  width: 100%;
  background: transparent;
  border: none;
  outline: none;
  color: #ffffff;
  font-size: 0.98rem;

  &::placeholder {
    color: $disabledTypograhyColor;
  }
}

.clear-btn {
  background: transparent;
  border: none;
  color: $secondaryTypograhyColor;
  cursor: pointer;
  font-size: 0.9rem;
  padding: 4px;
}

.search-results {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid $borderColor;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.no-results {
  color: $secondaryTypograhyColor;
  font-size: 0.9rem;
}

.result-kpis {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 10px;
}

.mini-stat {
  background-color: $primaryBackground;
  border: 1px solid $borderColor;
  border-radius: 8px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 2px;

  .label {
    font-size: 0.75rem;
    color: $secondaryTypograhyColor;
  }

  .value {
    font-size: 1.05rem;
    font-weight: 700;
    color: #ffffff;
  }
}

.year-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.year-pill {
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(30, 215, 96, 0.12);
  border: 1px solid rgba(30, 215, 96, 0.3);
  color: #4ade80;
  font-size: 0.82rem;
}

.matched-tracks {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.matched-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 0.88rem;
  color: $primaryTypograhyColor;

  em {
    color: $secondaryTypograhyColor;
    font-style: normal;
  }

  .plays {
    font-weight: 700;
    color: $contrastColorHover;
    flex-shrink: 0;
  }
}
</style>

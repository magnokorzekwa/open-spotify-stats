<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { TopArtist, TopSongs, YearSummary } from '@/types/DataManipulation'
import { useI18n } from 'vue-i18n'
import { formatDuration, formatNumber } from '@/utils/formatters'

const props = defineProps<{
  years: string[]
  summaries: Record<string, YearSummary>
  topArtists: Record<string, TopArtist[]>
  topSongs: Record<string, TopSongs[]>
}>()

const { t, locale } = useI18n()
const currentLocale = computed(() => locale?.value ?? 'pt')

const yearA = ref('')
const yearB = ref('')

watch(
  () => props.years,
  (list) => {
    if (list.length >= 2) {
      yearA.value = list[list.length - 2] ?? ''
      yearB.value = list[list.length - 1] ?? ''
    }
  },
  { immediate: true }
)

const summaryA = computed(() => props.summaries[yearA.value])
const summaryB = computed(() => props.summaries[yearB.value])

function calcDelta(a: number, b: number): string {
  if (!a && !b) return '0%'
  if (!a) return '+100%'
  const pct = Math.round(((b - a) / a) * 100)
  return pct > 0 ? `+${pct}%` : `${pct}%`
}

const comparisons = computed(() => {
  if (!summaryA.value || !summaryB.value) return []
  const a = summaryA.value
  const b = summaryB.value
  return [
    {
      label: t('year_comparison.streams'),
      valA: formatNumber(a.totalStreams, currentLocale.value),
      valB: formatNumber(b.totalStreams, currentLocale.value),
      delta: calcDelta(a.totalStreams, b.totalStreams),
      positive: b.totalStreams >= a.totalStreams,
    },
    {
      label: t('year_comparison.time'),
      valA: formatDuration(a.totalMs),
      valB: formatDuration(b.totalMs),
      delta: calcDelta(a.totalMs, b.totalMs),
      positive: b.totalMs >= a.totalMs,
    },
    {
      label: t('year_comparison.artists'),
      valA: formatNumber(a.uniqueArtists, currentLocale.value),
      valB: formatNumber(b.uniqueArtists, currentLocale.value),
      delta: calcDelta(a.uniqueArtists, b.uniqueArtists),
      positive: b.uniqueArtists >= a.uniqueArtists,
    },
    {
      label: t('year_comparison.streak'),
      valA: `${a.longestStreak}d`,
      valB: `${b.longestStreak}d`,
      delta: calcDelta(a.longestStreak, b.longestStreak),
      positive: b.longestStreak >= a.longestStreak,
    },
  ]
})

const topArtistA = computed(() => props.topArtists[yearA.value]?.[0]?.artist ?? '—')
const topArtistB = computed(() => props.topArtists[yearB.value]?.[0]?.artist ?? '—')
const topSongA = computed(() => {
  const s = props.topSongs[yearA.value]?.[0]
  return s ? `${s.title} — ${s.artist}` : '—'
})
const topSongB = computed(() => {
  const s = props.topSongs[yearB.value]?.[0]
  return s ? `${s.title} — ${s.artist}` : '—'
})
</script>

<template>
  <section v-if="years.length >= 2" class="comparison-card">
    <div class="comparison-header">
      <h2>{{ t('year_comparison.title') }}</h2>
      <div class="selectors">
        <select v-model="yearA" class="year-select" :aria-label="t('year_comparison.year_a')">
          <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
        </select>
        <span class="vs-badge">vs</span>
        <select v-model="yearB" class="year-select" :aria-label="t('year_comparison.year_b')">
          <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
        </select>
      </div>
    </div>

    <div class="comparison-grid">
      <div v-for="item in comparisons" :key="item.label" class="comp-row">
        <span class="comp-label">{{ item.label }}</span>
        <div class="comp-values">
          <span class="val-a">{{ item.valA }}</span>
          <span class="delta" :class="{ up: item.positive, down: !item.positive }">
            {{ item.delta }}
          </span>
          <span class="val-b">{{ item.valB }}</span>
        </div>
      </div>

      <div class="comp-row highlight">
        <span class="comp-label">{{ t('year_comparison.top_artist') }}</span>
        <div class="comp-values">
          <span class="val-a">{{ topArtistA }}</span>
          <span class="arrow">→</span>
          <span class="val-b">{{ topArtistB }}</span>
        </div>
      </div>

      <div class="comp-row highlight">
        <span class="comp-label">{{ t('year_comparison.top_song') }}</span>
        <div class="comp-values">
          <span class="val-a">{{ topSongA }}</span>
          <span class="arrow">→</span>
          <span class="val-b">{{ topSongB }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
@use '@/styles/colors' as *;

.comparison-card {
  width: 100%;
  background-color: $secondaryBackground;
  border: 1px solid $borderColor;
  border-radius: 12px;
  padding: 20px 24px;
}

.comparison-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 18px;

  h2 {
    margin: 0;
    font-size: 1.35rem;
    font-weight: 700;
    color: #ffffff;
  }
}

.selectors {
  display: flex;
  align-items: center;
  gap: 10px;
}

.year-select {
  background-color: $primaryBackground;
  color: #ffffff;
  border: 1px solid $borderColor;
  border-radius: 8px;
  padding: 6px 12px;
  font-weight: 600;
  cursor: pointer;
}

.vs-badge {
  font-size: 0.85rem;
  font-weight: 700;
  color: $secondaryTypograhyColor;
  text-transform: uppercase;
}

.comparison-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.comp-row {
  display: grid;
  grid-template-columns: 180px 1fr;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 10px;
  background-color: $primaryBackground;
  border: 1px solid $borderColor;

  @media (max-width: 650px) {
    grid-template-columns: 1fr;
    gap: 6px;
  }
}

.comp-label {
  font-size: 0.88rem;
  color: $secondaryTypograhyColor;
  font-weight: 600;
}

.comp-values {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 12px;
  text-align: center;

  .val-a,
  .val-b {
    font-size: 0.98rem;
    font-weight: 700;
    color: #ffffff;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .delta {
    padding: 3px 10px;
    border-radius: 999px;
    font-size: 0.78rem;
    font-weight: 700;

    &.up {
      background: rgba(34, 197, 94, 0.16);
      color: #4ade80;
    }

    &.down {
      background: rgba(239, 68, 68, 0.16);
      color: #f87171;
    }
  }

  .arrow {
    color: $secondaryTypograhyColor;
    font-weight: 700;
  }
}
</style>

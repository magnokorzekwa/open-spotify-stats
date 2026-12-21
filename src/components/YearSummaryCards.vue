<script setup lang="ts">
import { computed } from 'vue'
import type { YearSummary } from '@/types/DataManipulation'
import { useI18n } from 'vue-i18n'
import { formatDateLabel, formatDuration, formatNumber } from '@/utils/formatters'

const props = defineProps<{
  summary?: YearSummary
  year: string
}>()

const { t, locale } = useI18n()

const kpis = computed(() => {
  if (!props.summary) return []
  const s = props.summary
  return [
    {
      key: 'time',
      icon: 'mdi:clock-outline',
      label: t('year_summary.total_time'),
      value: formatDuration(s.totalMs),
      sub: t('year_summary.active_days', { count: s.activeDays }),
      accent: '#1ed760',
    },
    {
      key: 'streams',
      icon: 'mdi:play-circle-outline',
      label: t('year_summary.total_streams'),
      value: formatNumber(s.totalStreams, locale.value),
      sub: s.activeDays > 0
        ? t('year_summary.avg_per_day', { avg: Math.round(s.totalStreams / s.activeDays) })
        : '',
      accent: '#6366f1',
    },
    {
      key: 'diversity',
      icon: 'mdi:account-music-outline',
      label: t('year_summary.unique_artists'),
      value: formatNumber(s.uniqueArtists, locale.value),
      sub: t('year_summary.unique_tracks_sub', {
        tracks: formatNumber(s.uniqueTracks, locale.value),
      }),
      accent: '#a855f7',
    },
    {
      key: 'streak',
      icon: 'mdi:fire',
      label: t('year_summary.longest_streak'),
      value: t('year_summary.streak_days', { count: s.longestStreak }),
      sub: s.mostActiveDay
        ? t('year_summary.record_day', {
            date: formatDateLabel(s.mostActiveDay.date, locale.value),
            count: formatNumber(s.mostActiveDay.streams, locale.value),
          })
        : '',
      accent: '#f59e0b',
    },
  ]
})
</script>

<template>
  <div v-if="summary && summary.totalStreams > 0" class="summary-grid">
    <div
      v-for="kpi in kpis"
      :key="kpi.key"
      class="kpi-card"
      :style="{ '--accent': kpi.accent }"
    >
      <div class="kpi-header">
        <span class="kpi-label">{{ kpi.label }}</span>
        <iconify-icon :icon="kpi.icon" width="22" height="22" class="kpi-icon" />
      </div>
      <div class="kpi-value">{{ kpi.value }}</div>
      <div v-if="kpi.sub" class="kpi-sub">{{ kpi.sub }}</div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use '@/styles/colors' as *;

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  width: 100%;

  @media (max-width: 1100px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
}

.kpi-card {
  background: linear-gradient(145deg, rgba(15, 23, 42, 0.9), rgba(2, 6, 23, 0.95));
  border: 1px solid $borderColor;
  border-top: 3px solid var(--accent, $contrastColor);
  border-radius: 12px;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: transform 0.2s ease, border-color 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    border-color: var(--accent, $contrastColor);
  }
}

.kpi-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.kpi-label {
  font-size: 0.85rem;
  color: $secondaryTypograhyColor;
  font-weight: 500;
}

.kpi-icon {
  color: var(--accent, $contrastColor);
  flex-shrink: 0;
}

.kpi-value {
  font-size: 1.75rem;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.2;
}

.kpi-sub {
  font-size: 0.8rem;
  color: $secondaryTypograhyColor;
}
</style>

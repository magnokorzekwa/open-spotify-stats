<script setup lang="ts">
import type { ListeningHabits, TopPodcast } from '@/types/DataManipulation'
import { useI18n } from 'vue-i18n'
import { formatDuration, formatNumber } from '@/utils/formatters'

defineProps<{
  habits?: ListeningHabits
  podcasts: TopPodcast[]
}>()

const { t, locale } = useI18n()
</script>

<template>
  <section v-if="habits" class="habits-section">
    <div class="section-header">
      <h2>{{ t('listening_habits.title') }}</h2>
    </div>

    <div class="habits-grid">
      <div class="habit-card">
        <iconify-icon icon="mdi:shuffle-variant" width="28" height="28" class="habit-icon shuffle" />
        <div class="habit-body">
          <span class="habit-value">{{ habits.shuffleRate }}%</span>
          <span class="habit-label">{{ t('listening_habits.shuffle_rate') }}</span>
        </div>
      </div>

      <div class="habit-card">
        <iconify-icon icon="mdi:check-decagram-outline" width="28" height="28" class="habit-icon completion" />
        <div class="habit-body">
          <span class="habit-value">{{ habits.completionRate }}%</span>
          <span class="habit-label">{{ t('listening_habits.completion_rate') }}</span>
        </div>
      </div>

      <div class="habit-card">
        <iconify-icon icon="mdi:cloud-off-outline" width="28" height="28" class="habit-icon offline" />
        <div class="habit-body">
          <span class="habit-value">{{ habits.offlineRate }}%</span>
          <span class="habit-label">{{ t('listening_habits.offline_rate') }}</span>
        </div>
      </div>

      <div class="habit-card">
        <iconify-icon icon="mdi:incognito" width="28" height="28" class="habit-icon incognito" />
        <div class="habit-body">
          <span class="habit-value">{{ formatNumber(habits.incognitoCount, locale) }}</span>
          <span class="habit-label">{{ t('listening_habits.incognito_streams') }}</span>
        </div>
      </div>
    </div>

    <div v-if="habits.countries.length > 0 || podcasts.length > 0" class="extras-grid">
      <div v-if="podcasts.length > 0" class="extra-box">
        <h3>
          <iconify-icon icon="mdi:podcast" width="20" height="20" />
          {{ t('listening_habits.top_podcasts') }}
          <span class="badge">{{ formatDuration(habits.podcastMs) }}</span>
        </h3>
        <ul class="extra-list">
          <li v-for="(pod, i) in podcasts" :key="pod.show">
            <span class="name">{{ i + 1 }}. {{ pod.show }}</span>
            <span class="meta">{{ formatDuration(pod.msPlayed) }} ({{ pod.timesPlayed }})</span>
          </li>
        </ul>
      </div>

      <div v-if="habits.countries.length > 0" class="extra-box">
        <h3>
          <iconify-icon icon="mdi:earth" width="20" height="20" />
          {{ t('listening_habits.countries') }}
        </h3>
        <div class="country-chips">
          <span v-for="c in habits.countries" :key="c.country" class="country-chip">
            <strong>{{ c.country }}</strong> · {{ formatNumber(c.count, locale) }}
          </span>
        </div>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
@use '@/styles/colors' as *;

.habits-section {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.section-header h2 {
  font-size: 1.5rem;
  font-weight: 700;
  color: #ffffff;
  margin: 0;
}

.habits-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;

  @media (max-width: 1000px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 550px) {
    grid-template-columns: 1fr;
  }
}

.habit-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  border-radius: 12px;
  border: 1px solid $borderColor;
  background-color: $primaryBackground;

  .habit-icon {
    flex-shrink: 0;
    &.shuffle { color: #1ed760; }
    &.completion { color: #38bdf8; }
    &.offline { color: #a855f7; }
    &.incognito { color: #f59e0b; }
  }

  .habit-body {
    display: flex;
    flex-direction: column;
  }

  .habit-value {
    font-size: 1.4rem;
    font-weight: 700;
    color: #ffffff;
    line-height: 1.1;
  }

  .habit-label {
    font-size: 0.8rem;
    color: $secondaryTypograhyColor;
    margin-top: 2px;
  }
}

.extras-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.extra-box {
  background-color: $primaryBackground;
  border: 1px solid $borderColor;
  border-radius: 12px;
  padding: 18px 20px;

  h3 {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 1rem;
    font-weight: 700;
    color: #ffffff;
    margin: 0 0 12px;

    .badge {
      margin-left: auto;
      font-size: 0.78rem;
      padding: 2px 8px;
      border-radius: 999px;
      background: rgba(34, 197, 94, 0.15);
      color: $contrastColorHover;
    }
  }
}

.extra-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;

  li {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    font-size: 0.88rem;

    .name {
      color: $primaryTypograhyColor;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .meta {
      color: $secondaryTypograhyColor;
      flex-shrink: 0;
    }
  }
}

.country-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.country-chip {
  padding: 6px 12px;
  border-radius: 999px;
  background-color: $secondaryBackground;
  border: 1px solid $borderColor;
  font-size: 0.85rem;
  color: $primaryTypograhyColor;
}
</style>

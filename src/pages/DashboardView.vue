<script setup lang="ts">
import { computed, onMounted, ref, toRaw, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useSpotifyStore } from '@/stores/spotify';
import { useUiStore } from '@/stores/ui';
import { processSpotifyData } from '@/services/SpotifyContentManager';
import FunStats from '@/components/FunStats.vue';
import YearResume from '@/components/YearHeatmap.vue';
import YearMostPlayedArtists from '@/components/YearMostPlayedArtists.vue';
import YearlyMostPlayedSongs from '@/components/YearlyMostPlayedSongs.vue';
import YearDashboard from '@/components/YearlyStreams.vue';
import YearSummaryCards from '@/components/YearSummaryCards.vue';
import MonthlyBreakdown from '@/components/MonthlyBreakdown.vue';
import TopAlbums from '@/components/TopAlbums.vue';
import ListeningHabitsSection from '@/components/ListeningHabits.vue';
import ShareStoryModal from '@/components/ShareStoryModal.vue';
import SearchStats from '@/components/SearchStats.vue';
import YearComparison from '@/components/YearComparison.vue';
import type SpotifyModel from '@/models/SpotifyModel';
import type {
  ContentFilter,
  ListeningHabits,
  MonthlyStat,
  MostSkipped,
  TopAlbum,
  TopArtist,
  TopPodcast,
  TopSongs,
  YearData,
  YearSummary,
} from '@/types/DataManipulation';
import YearMostListenedHours from '@/components/YearMostListenedHours.vue';
import { useSettingsStore } from '@/stores/settings';
import SettingsModal from '@/components/SettingsModal.vue';

const { t } = useI18n();
const router = useRouter();
const spotifyStore = useSpotifyStore();
const uiStore = useUiStore();
const settingsStore = useSettingsStore();

const tab = ref<string | null>(null);
const contentFilter = ref<ContentFilter>('all');
const data = ref<Map<string, SpotifyModel[]>>(new Map());
const dataTotal = ref<YearData[]>([]);

const mostListenedByYear = ref<Record<string, TopArtist[]>>({});
const songsMostListened = ref<Record<string, TopSongs[]>>({});
const albumsMostListened = ref<Record<string, TopAlbum[]>>({});
const podcastsMostListened = ref<Record<string, TopPodcast[]>>({});
const mostSkippedRef = ref<Record<string, MostSkipped>>({});
const listeningPeriodRef = ref<Record<string, string>>({});
const mostUsedPlatformRef = ref<Record<string, string>>({});
const mostListenedHours = ref<Record<string, number[]>>({});
const monthlyBreakdownRef = ref<Record<string, MonthlyStat[]>>({});
const yearSummariesRef = ref<Record<string, YearSummary>>({});
const listeningHabitsRef = ref<Record<string, ListeningHabits>>({});

const sortedYearEntries = computed(() => {
  return Array.from(data.value.entries()).sort(([yearA], [yearB]) =>
    yearA.localeCompare(yearB)
  );
});

const yearKeys = computed(() => sortedYearEntries.value.map(([y]) => y));
const hasAllTime = computed(() => Boolean(yearSummariesRef.value['all']));

const generateDashboardData = async () => {
  if (!spotifyStore.data || spotifyStore.data.length === 0) return;

  try {
    uiStore.loading = true;
    const rawData = toRaw(spotifyStore.data);

    const {
      actionsPerYear,
      artistsMostListened,
      songsMostListened: songsMostListenedResult,
      albumsMostListened: albumsMostListenedResult,
      podcastsMostListened: podcastsMostListenedResult,
      latestYear,
      mostSkipped,
      listeningPeriod,
      mostUsedPlatform,
      hoursMostListened,
      monthlyBreakdown,
      yearSummaries,
      listeningHabits,
    } = await processSpotifyData(
      rawData,
      5,
      10,
      settingsStore.minStreamDuration,
      settingsStore.timezone,
      contentFilter.value
    );

    data.value = new Map(actionsPerYear);

    dataTotal.value = actionsPerYear
      .map(([year, actions]) => ({
        year,
        total: actions.length,
        totalMs: yearSummaries?.[year]?.totalMs ?? 0,
      }))
      .sort((a, b) => a.year.localeCompare(b.year));

    mostListenedByYear.value = artistsMostListened;
    songsMostListened.value = songsMostListenedResult;
    albumsMostListened.value = albumsMostListenedResult ?? {};
    podcastsMostListened.value = podcastsMostListenedResult ?? {};
    mostSkippedRef.value = mostSkipped;
    listeningPeriodRef.value = listeningPeriod;
    mostUsedPlatformRef.value = mostUsedPlatform;
    mostListenedHours.value = hoursMostListened;
    monthlyBreakdownRef.value = monthlyBreakdown ?? {};
    yearSummariesRef.value = yearSummaries ?? {};
    listeningHabitsRef.value = listeningHabits ?? {};

    if (!tab.value || (tab.value !== 'all' && !data.value.has(tab.value))) {
      tab.value = latestYear !== '0' ? latestYear : 'all';
    }
  } catch (error) {
    console.error(error);
  } finally {
    uiStore.loading = false;
  }
};

watch(
  () => [settingsStore.minStreamDuration, settingsStore.timezone, contentFilter.value],
  async () => {
    await generateDashboardData();
  }
);

onMounted(async () => {
  if (!spotifyStore.data || spotifyStore.data.length === 0) {
    router.push({ name: 'Main' });
    return;
  }

  await generateDashboardData();
});
</script>

<template>
  <div class="dashboard-container">
    <div class="settings-section">
      <div class="content-filter-group" role="group">
        <button
          type="button"
          class="filter-btn"
          :class="{ active: contentFilter === 'all' }"
          @click="contentFilter = 'all'"
        >
          {{ t('dashboard.filter_all') }}
        </button>
        <button
          type="button"
          class="filter-btn"
          :class="{ active: contentFilter === 'music' }"
          @click="contentFilter = 'music'"
        >
          {{ t('dashboard.filter_music') }}
        </button>
        <button
          type="button"
          class="filter-btn"
          :class="{ active: contentFilter === 'podcasts' }"
          @click="contentFilter = 'podcasts'"
        >
          {{ t('dashboard.filter_podcasts') }}
        </button>
      </div>

      <div class="settings-actions">
        <ShareStoryModal
          v-if="tab && yearSummariesRef[tab]"
          :year="tab"
          :summary="yearSummariesRef[tab]"
          :top-artists="mostListenedByYear[tab] ?? []"
          :top-songs="songsMostListened[tab] ?? []"
          :top-albums="albumsMostListened[tab] ?? []"
          :hours-data="mostListenedHours[tab] ?? []"
          :habits="listeningHabitsRef[tab]"
        />
        <SettingsModal />
      </div>
    </div>

    <SearchStats :streams="spotifyStore.data ?? []" />

    <div class="section main-dashboard">
      <YearDashboard :data="dataTotal" />
    </div>

    <div class="section detail-dashboard">
      <v-sheet elevation="4" rounded="lg" class="tabs-sheet">
        <v-tabs
          v-model="tab"
          show-arrows
          center-active
          align-tabs="center"
          bg-color="transparent"
          class="year-tabs"
        >
          <v-tab v-if="hasAllTime" value="all">
            {{ t('dashboard.all_time') }}
          </v-tab>
          <v-tab
            v-for="[year] in sortedYearEntries"
            :key="year"
            :value="year"
          >
            {{ year }}
          </v-tab>
        </v-tabs>

        <v-divider />

        <v-tabs-window v-model="tab">
          <v-tabs-window-item
            v-if="hasAllTime"
            value="all"
            class="tab-content"
          >
            <div class="content-grid">
              <YearSummaryCards
                year="all"
                :summary="yearSummariesRef['all']"
              />

              <YearComparison
                :years="yearKeys"
                :summaries="yearSummariesRef"
                :top-artists="mostListenedByYear"
                :top-songs="songsMostListened"
              />

              <MonthlyBreakdown
                :monthly-data="monthlyBreakdownRef['all'] ?? []"
              />

              <YearMostPlayedArtists
                :dados="mostListenedByYear['all'] ?? []"
              />

              <YearlyMostPlayedSongs
                :dados="songsMostListened['all'] ?? []"
              />

              <TopAlbums
                :albums="albumsMostListened['all'] ?? []"
              />

              <FunStats
                :most-skipped="mostSkippedRef['all'] ?? {} as MostSkipped"
                :listening-period="listeningPeriodRef['all'] ?? ''"
                :most-used-platform="mostUsedPlatformRef['all'] ?? ''"
              />

              <ListeningHabitsSection
                :habits="listeningHabitsRef['all']"
                :podcasts="podcastsMostListened['all'] ?? []"
              />

              <YearMostListenedHours :hours-data="mostListenedHours['all'] ?? []" />
            </div>
          </v-tabs-window-item>

          <v-tabs-window-item
            v-for="[year, streams] in sortedYearEntries"
            :key="year"
            :value="year"
            class="tab-content"
          >
            <div class="content-grid">
              <YearSummaryCards
                :year="year"
                :summary="yearSummariesRef[year]"
              />

              <YearResume
                :year="Number(year)"
                :streams="streams"
              />

              <MonthlyBreakdown
                :monthly-data="monthlyBreakdownRef[year] ?? []"
              />

              <YearMostPlayedArtists
                :dados="mostListenedByYear[year] ?? []"
              />

              <YearlyMostPlayedSongs
                :dados="songsMostListened[year] ?? []"
              />

              <TopAlbums
                :albums="albumsMostListened[year] ?? []"
              />

              <FunStats
                :most-skipped="mostSkippedRef[year] ?? {} as MostSkipped"
                :listening-period="listeningPeriodRef[year] ?? ''"
                :most-used-platform="mostUsedPlatformRef[year] ?? ''"
              />

              <ListeningHabitsSection
                :habits="listeningHabitsRef[year]"
                :podcasts="podcastsMostListened[year] ?? []"
              />

              <YearMostListenedHours :hours-data="mostListenedHours[year] ?? []" />
            </div>
          </v-tabs-window-item>
        </v-tabs-window>
      </v-sheet>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use '../styles/colors' as *;

.dashboard-container {
  display: flex;
  flex-direction: column;
  gap: 28px;
  padding: 40px 5%;
  width: 100%;
  max-width: 1600px;
  margin: 0 auto;

  @media (max-width: 768px) {
    padding: 20px 16px;
    gap: 20px;
  }
}

.settings-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.content-filter-group {
  display: inline-flex;
  background-color: $secondaryBackground;
  border: 1px solid $borderColor;
  border-radius: 10px;
  padding: 4px;
  gap: 4px;
}

.filter-btn {
  border: none;
  background: transparent;
  color: $secondaryTypograhyColor;
  padding: 6px 14px;
  border-radius: 7px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;

  &.active {
    background-color: $primaryColor;
    color: #ffffff;
  }
}

.settings-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  flex-wrap: wrap;
}

.section {
  width: 100%;
}

.main-dashboard {
  border: 2px solid $borderColor;
  border-radius: 12px;
  padding: 20px;

  @media (max-width: 768px) {
    padding: 12px;
  }
}

.tabs-sheet {
  overflow: hidden;

  .year-tabs {
    :deep(.v-slide-group__prev),
    :deep(.v-slide-group__next) {
      display: flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      background: transparent !important;
      min-width: 48px;
    }

    :deep(.v-slide-group__prev--disabled),
    :deep(.v-slide-group__next--disabled) {
      opacity: 0.3 !important;
      pointer-events: none;
      display: flex !important;
    }

    :deep(.v-icon) {
      color: #ffffff !important;
      font-size: 2rem !important;
      opacity: 1 !important;
    }

    :deep(.mdi-chevron-right),
    :deep(.mdi-chevron-left) {
      color: #ffffff !important;
    }
  }
}

.tab-content {
  padding: 20px;

  @media (max-width: 768px) {
    padding: 16px;
  }
}

.content-grid {
  display: flex;
  flex-direction: column;
  gap: 32px;
}
</style>

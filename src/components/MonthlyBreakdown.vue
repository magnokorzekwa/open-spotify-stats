<script setup lang="ts">
import { computed, ref } from 'vue'
import VueApexCharts from 'vue3-apexcharts'
import type { ApexOptions } from 'apexcharts'
import type { MonthlyStat } from '@/types/DataManipulation'
import { useI18n } from 'vue-i18n'
import { formatHoursDecimal, formatNumber } from '@/utils/formatters'

const props = defineProps<{
  monthlyData: MonthlyStat[]
}>()

const { t, locale } = useI18n()
const metricMode = ref<'streams' | 'hours'>('streams')

const monthLabels = computed(() => {
  const formatter = new Intl.DateTimeFormat(locale.value === 'en' ? 'en-US' : 'pt-BR', {
    month: 'short',
    timeZone: 'UTC',
  })
  return Array.from({ length: 12 }, (_, idx) => {
    const label = formatter.format(new Date(Date.UTC(2024, idx, 15)))
    return label.charAt(0).toUpperCase() + label.slice(1).replace('.', '')
  })
})

const hasData = computed(() => props.monthlyData.some((m) => m.streams > 0))

const series = computed(() => [
  {
    name: metricMode.value === 'streams' ? t('monthly_chart.streams') : t('monthly_chart.hours'),
    data: props.monthlyData.map((m) =>
      metricMode.value === 'streams' ? m.streams : formatHoursDecimal(m.msPlayed)
    ),
  },
])

const chartOptions = computed<ApexOptions>(() => ({
  chart: {
    type: 'bar',
    fontFamily: 'Inter, system-ui, sans-serif',
    toolbar: { show: false },
    background: 'transparent',
    animations: { enabled: true, speed: 600 },
  },
  plotOptions: {
    bar: {
      borderRadius: 6,
      columnWidth: '55%',
      borderRadiusApplication: 'end',
    },
  },
  dataLabels: { enabled: false },
  xaxis: {
    categories: monthLabels.value,
    labels: {
      style: { colors: '#a1a1aa', fontSize: '12px' },
    },
    axisBorder: { show: false },
    axisTicks: { show: false },
  },
  yaxis: {
    labels: {
      style: { colors: '#a1a1aa', fontSize: '12px' },
      formatter: (val: number) =>
        metricMode.value === 'streams'
          ? formatNumber(Math.round(val), locale.value)
          : `${val}h`,
    },
  },
  grid: {
    borderColor: '#1e293b',
    strokeDashArray: 4,
    xaxis: { lines: { show: false } },
    yaxis: { lines: { show: true } },
  },
  fill: {
    type: 'gradient',
    gradient: {
      shade: 'dark',
      type: 'vertical',
      shadeIntensity: 0.4,
      gradientToColors: ['#1DB954'],
      opacityFrom: 1,
      opacityTo: 0.75,
      stops: [0, 100],
    },
  },
  colors: ['#4ade80'],
  tooltip: {
    theme: 'dark',
    y: {
      formatter: (val: number) =>
        metricMode.value === 'streams'
          ? `${formatNumber(val, locale.value)} ${t('year_stats.tooltip_suffix')}`
          : `${val}h`,
    },
  },
}))
</script>

<template>
  <div v-if="hasData" class="monthly-card">
    <div class="monthly-header">
      <h2>{{ t('monthly_chart.title') }}</h2>
      <div class="mode-toggle" role="group">
        <button
          type="button"
          class="toggle-btn"
          :class="{ active: metricMode === 'streams' }"
          @click="metricMode = 'streams'"
        >
          {{ t('monthly_chart.streams') }}
        </button>
        <button
          type="button"
          class="toggle-btn"
          :class="{ active: metricMode === 'hours' }"
          @click="metricMode = 'hours'"
        >
          {{ t('monthly_chart.hours') }}
        </button>
      </div>
    </div>

    <VueApexCharts
      type="bar"
      height="280"
      width="100%"
      :options="chartOptions"
      :series="series"
    />
  </div>
</template>

<style lang="scss" scoped>
@use '@/styles/colors' as *;

.monthly-card {
  width: 100%;
  background-color: $secondaryBackground;
  border: 1px solid $borderColor;
  border-radius: 12px;
  padding: 20px 24px;
}

.monthly-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 12px;

  h2 {
    font-size: 1.35rem;
    font-weight: 700;
    color: #ffffff;
    margin: 0;
  }
}

.mode-toggle {
  display: inline-flex;
  background-color: $primaryBackground;
  border: 1px solid $borderColor;
  border-radius: 8px;
  padding: 3px;
  gap: 4px;
}

.toggle-btn {
  border: none;
  background: transparent;
  color: $secondaryTypograhyColor;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;

  &.active {
    background-color: $contrastColor;
    color: #020617;
  }
}
</style>

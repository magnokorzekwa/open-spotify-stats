import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import YearSummaryCards from '@/components/YearSummaryCards.vue'

vi.mock('vue-i18n', () => ({
  useI18n: () => ({
    t: (key: string) => key,
    locale: { value: 'pt' },
  }),
}))

describe('YearSummaryCards.vue', () => {
  it('renders 4 KPI cards when summary has streams', () => {
    const wrapper = mount(YearSummaryCards, {
      props: {
        year: '2026',
        summary: {
          totalStreams: 500,
          totalMs: 18000000,
          uniqueArtists: 40,
          uniqueTracks: 120,
          uniqueAlbums: 55,
          activeDays: 100,
          longestStreak: 14,
          mostActiveDay: { date: '2026-05-01', streams: 25, msPlayed: 1500000 },
        },
      },
      global: {
        stubs: {
          'iconify-icon': true,
        },
      },
    })

    const cards = wrapper.findAll('.kpi-card')
    expect(cards).toHaveLength(4)
    expect(cards[0]?.text()).toContain('5h')
    expect(cards[1]?.text()).toContain('500')
  })

  it('does not render when summary is missing or empty', () => {
    const wrapper = mount(YearSummaryCards, {
      props: {
        year: '2026',
      },
    })
    expect(wrapper.find('.summary-grid').exists()).toBe(false)
  })
})

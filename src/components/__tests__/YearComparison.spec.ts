import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import YearComparison from '@/components/YearComparison.vue'

vi.mock('vue-i18n', () => ({
  useI18n: () => ({
    t: (key: string) => key,
    locale: { value: 'pt' },
  }),
}))

describe('YearComparison.vue', () => {
  it('compares two years and calculates deltas', () => {
    const wrapper = mount(YearComparison, {
      props: {
        years: ['2025', '2026'],
        summaries: {
          '2025': {
            totalStreams: 100,
            totalMs: 3600000,
            uniqueArtists: 20,
            uniqueTracks: 50,
            uniqueAlbums: 15,
            activeDays: 40,
            longestStreak: 5,
            mostActiveDay: null,
          },
          '2026': {
            totalStreams: 150,
            totalMs: 7200000,
            uniqueArtists: 30,
            uniqueTracks: 80,
            uniqueAlbums: 25,
            activeDays: 60,
            longestStreak: 10,
            mostActiveDay: null,
          },
        },
        topArtists: {
          '2025': [{ artist: 'Artist A', timesPlayed: 20 }],
          '2026': [{ artist: 'Artist B', timesPlayed: 35 }],
        },
        topSongs: {
          '2025': [{ title: 'Song A', artist: 'Artist A', timesPlayed: 10 }],
          '2026': [{ title: 'Song B', artist: 'Artist B', timesPlayed: 15 }],
        },
      },
    })

    expect(wrapper.find('.comparison-card').exists()).toBe(true)
    expect(wrapper.text()).toContain('+50%')
    expect(wrapper.text()).toContain('Artist A')
    expect(wrapper.text()).toContain('Artist B')
  })

  it('does not render when fewer than 2 years exist', () => {
    const wrapper = mount(YearComparison, {
      props: {
        years: ['2026'],
        summaries: {},
        topArtists: {},
        topSongs: {},
      },
    })
    expect(wrapper.find('.comparison-card').exists()).toBe(false)
  })
})

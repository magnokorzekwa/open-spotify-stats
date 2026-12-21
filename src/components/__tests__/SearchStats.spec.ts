import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import SearchStats from '@/components/SearchStats.vue'
import type SpotifyModel from '@/models/SpotifyModel'

vi.mock('vue-i18n', () => ({
  useI18n: () => ({
    t: (key: string) => key,
    locale: { value: 'pt' },
  }),
  createI18n: () => ({
    global: { t: (key: string) => key, locale: { value: 'pt' } },
  }),
}))

describe('SearchStats.vue', () => {
  const streams = [
    {
      ts: '2025-05-01T10:00:00Z',
      ms_played: 180000,
      master_metadata_album_artist_name: 'Arctic Monkeys',
      master_metadata_track_name: '505',
    },
    {
      ts: '2026-06-15T12:00:00Z',
      ms_played: 180000,
      master_metadata_album_artist_name: 'Arctic Monkeys',
      master_metadata_track_name: 'Do I Wanna Know?',
    },
  ] as SpotifyModel[]

  it('filters streams when user types a query', async () => {
    const wrapper = mount(SearchStats, {
      props: { streams },
      global: {
        plugins: [createTestingPinia({ createSpy: vi.fn })],
      },
    })

    expect(wrapper.find('.search-results').exists()).toBe(false)
    await wrapper.find('.search-input').setValue('Arctic')

    expect(wrapper.find('.search-results').exists()).toBe(true)
    expect(wrapper.text()).toContain('2025: 1')
    expect(wrapper.text()).toContain('2026: 1')
    expect(wrapper.text()).toContain('505')
  })
})

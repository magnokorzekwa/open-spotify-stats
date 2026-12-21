import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import TopAlbums from '@/components/TopAlbums.vue'

vi.mock('vue-i18n', () => ({
  useI18n: () => ({
    t: (key: string) => key,
    locale: 'pt',
  }),
}))

describe('TopAlbums.vue', () => {
  it('renders top albums with plays and duration', () => {
    const wrapper = mount(TopAlbums, {
      props: {
        albums: [
          { album: 'AM', artist: 'Arctic Monkeys', timesPlayed: 100, msPlayed: 18000000 },
          { album: 'Currents', artist: 'Tame Impala', timesPlayed: 50, msPlayed: 9000000 },
        ],
      },
    })

    const cards = wrapper.findAll('.album-card')
    expect(cards).toHaveLength(2)
    expect(cards[0]?.text()).toContain('AM')
    expect(cards[0]?.text()).toContain('Arctic Monkeys')
    expect(cards[0]?.text()).toContain('5h')
  })

  it('does not render when albums list is empty', () => {
    const wrapper = mount(TopAlbums, { props: { albums: [] } })
    expect(wrapper.find('.albums-section').exists()).toBe(false)
  })
})

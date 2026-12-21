import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import ListeningHabits from '@/components/ListeningHabits.vue'

vi.mock('vue-i18n', () => ({
  useI18n: () => ({
    t: (key: string) => key,
    locale: 'pt',
  }),
}))

describe('ListeningHabits.vue', () => {
  it('renders habit cards, podcasts, and countries', () => {
    const wrapper = mount(ListeningHabits, {
      props: {
        habits: {
          shuffleRate: 62,
          offlineRate: 15,
          incognitoCount: 4,
          completionRate: 85,
          skipCount: 20,
          podcastStreams: 3,
          podcastMs: 3600000,
          countries: [{ country: 'BR', count: 100 }],
        },
        podcasts: [{ show: 'Café Dev', timesPlayed: 3, msPlayed: 3600000 }],
      },
    })

    expect(wrapper.findAll('.habit-card')).toHaveLength(4)
    expect(wrapper.text()).toContain('62%')
    expect(wrapper.text()).toContain('Café Dev')
    expect(wrapper.text()).toContain('BR')
  })

  it('does not render when habits is undefined', () => {
    const wrapper = mount(ListeningHabits, {
      props: { podcasts: [] },
    })
    expect(wrapper.find('.habits-section').exists()).toBe(false)
  })
})

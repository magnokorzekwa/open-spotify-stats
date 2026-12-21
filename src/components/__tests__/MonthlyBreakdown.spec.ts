import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import MonthlyBreakdown from '@/components/MonthlyBreakdown.vue'

vi.mock('vue-i18n', () => ({
  useI18n: () => ({
    t: (key: string) => key,
    locale: { value: 'pt' },
  }),
}))

vi.mock('vue3-apexcharts', () => ({
  default: {
    name: 'VueApexCharts',
    props: ['options', 'series', 'height', 'width', 'type'],
    template: '<div class="apex-mock" />',
  },
}))

describe('MonthlyBreakdown.vue', () => {
  const sampleMonthly = Array.from({ length: 12 }, (_, month) => ({
    month,
    streams: month === 0 ? 120 : 10,
    msPlayed: month === 0 ? 7200000 : 600000,
  }))

  it('renders chart and toggles between streams and hours', async () => {
    const wrapper = mount(MonthlyBreakdown, {
      props: { monthlyData: sampleMonthly },
    })

    expect(wrapper.find('.apex-mock').exists()).toBe(true)
    const buttons = wrapper.findAll('.toggle-btn')
    expect(buttons).toHaveLength(2)
    expect(buttons[0]?.classes()).toContain('active')

    await buttons[1]?.trigger('click')
    expect(buttons[1]?.classes()).toContain('active')
  })

  it('hides chart when all months have zero streams', () => {
    const emptyMonthly = Array.from({ length: 12 }, (_, month) => ({
      month,
      streams: 0,
      msPlayed: 0,
    }))
    const wrapper = mount(MonthlyBreakdown, {
      props: { monthlyData: emptyMonthly },
    })
    expect(wrapper.find('.monthly-card').exists()).toBe(false)
  })
})

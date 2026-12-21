import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import ShareStoryModal from '@/components/ShareStoryModal.vue'
import { generateStoryDataUrl } from '@/services/StoryImageGenerator'

vi.mock('@/services/StoryImageGenerator', () => ({
  generateStoryDataUrl: vi.fn(() => 'data:image/png;base64,TEST'),
}))

vi.mock('vue-i18n', () => ({
  useI18n: () => ({
    t: (key: string) => key,
    locale: { value: 'pt' },
  }),
  createI18n: () => ({
    global: { t: (key: string) => key, locale: { value: 'pt' } },
  }),
}))

describe('ShareStoryModal.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('opens the modal and generates story image on button click', async () => {
    const wrapper = mount(ShareStoryModal, {
      props: {
        year: '2026',
        topArtists: [{ artist: 'Artist A', timesPlayed: 10 }],
        topSongs: [{ title: 'Song A', artist: 'Artist A', timesPlayed: 5 }],
        hoursData: Array(24).fill(1),
      },
      global: {
        plugins: [createTestingPinia({ createSpy: vi.fn })],
        stubs: {
          'v-btn': {
            template: '<button><slot /></button>',
          },
          'v-dialog': {
            props: ['modelValue'],
            template: '<div v-if="modelValue" class="dialog-stub"><slot /></div>',
          },
          'v-card': { template: '<div><slot /></div>' },
          'v-card-title': { template: '<div><slot /></div>' },
          'v-card-text': { template: '<div><slot /></div>' },
          'v-card-actions': { template: '<div><slot /></div>' },
        },
      },
    })

    expect(wrapper.find('.dialog-stub').exists()).toBe(false)
    await wrapper.find('.share-btn').trigger('click')

    expect(generateStoryDataUrl).toHaveBeenCalledTimes(1)
    expect(wrapper.find('.dialog-stub').exists()).toBe(true)
    expect(wrapper.find('img.story-preview').attributes('src')).toBe('data:image/png;base64,TEST')
  })
})

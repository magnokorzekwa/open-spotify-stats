import { describe, it, expect } from 'vitest'
import { generateDemoSpotifyData } from '@/services/DemoDataGenerator'

describe('DemoDataGenerator', () => {
  it('generates sorted multi-year demo streams including podcasts', () => {
    const data = generateDemoSpotifyData()
    expect(data.length).toBeGreaterThan(500)
    expect(data.some((d) => Boolean(d.episode_show_name))).toBe(true)
    expect(data.some((d) => d.skipped)).toBe(true)

    const firstTs = Date.parse(data[0]!.ts)
    const lastTs = Date.parse(data[data.length - 1]!.ts)
    expect(firstTs).toBeLessThan(lastTs)
  })
})

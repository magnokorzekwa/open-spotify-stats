import { describe, it, expect, vi, beforeEach } from 'vitest'
import { generateStoryDataUrl } from '@/services/StoryImageGenerator'

describe('StoryImageGenerator', () => {
  const mockCtx = {
    createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    arcTo: vi.fn(),
    closePath: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillText: vi.fn(),
    measureText: vi.fn((text: string) => ({ width: text.length * 10 })),
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    font: '',
    textAlign: 'left',
  }

  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      if (tag === 'canvas') {
        return {
          width: 0,
          height: 0,
          getContext: () => mockCtx,
          toDataURL: () => 'data:image/png;base64,MOCK_STORY',
        } as unknown as HTMLCanvasElement
      }
      return document.createElement(tag)
    })
  })

  it('generates a 1080x1920 PNG data URL in Portuguese', () => {
    const result = generateStoryDataUrl({
      year: '2026',
      locale: 'pt',
      minStreamDuration: 30,
      timezone: 'America/Sao_Paulo',
      summary: {
        totalStreams: 1200,
        totalMs: 36000000,
        uniqueArtists: 85,
        uniqueTracks: 310,
        uniqueAlbums: 120,
        activeDays: 200,
        longestStreak: 18,
        mostActiveDay: { date: '2026-06-10', streams: 45, msPlayed: 5400000 },
      },
      topArtists: [
        { artist: 'Artist One with a very very long name to test truncation', timesPlayed: 150, msPlayed: 1800000 },
        { artist: 'Artist Two', timesPlayed: 90, msPlayed: 900000 },
      ],
      topSongs: [
        { title: 'Song One', artist: 'Artist One', timesPlayed: 60, msPlayed: 720000 },
      ],
      hoursData: Array.from({ length: 24 }, (_, i) => (i === 21 ? 80 : 5)),
      habits: {
        shuffleRate: 55,
        offlineRate: 10,
        incognitoCount: 2,
        completionRate: 88,
        skipCount: 40,
        podcastStreams: 0,
        podcastMs: 0,
        countries: [{ country: 'BR', count: 1200 }],
      },
    })

    expect(result).toBe('data:image/png;base64,MOCK_STORY')
    expect(mockCtx.fillText).toHaveBeenCalledWith('OPEN SPOTIFY STATS', 72, 118)
    expect(mockCtx.fillText).toHaveBeenCalledWith('2026', expect.any(Number), 139)
  })

  it('generates a PNG data URL in English with empty hoursData', () => {
    const result = generateStoryDataUrl({
      year: '2025',
      locale: 'en',
      minStreamDuration: 15,
      timezone: 'UTC',
      topArtists: [],
      topSongs: [],
      hoursData: [],
    })

    expect(result).toBe('data:image/png;base64,MOCK_STORY')
    expect(mockCtx.fillText).toHaveBeenCalledWith('MY YEAR IN MUSIC', 72, 158)
  })

  it('generates a 1080x1080 square feed image with cosmic theme and albums block', () => {
    const result = generateStoryDataUrl({
      year: 'all',
      locale: 'pt',
      minStreamDuration: 30,
      timezone: 'UTC',
      format: 'square',
      theme: 'cosmic',
      secondBlock: 'albums',
      showCriteria: false,
      topArtists: [{ artist: 'Artist A', timesPlayed: 10 }],
      topSongs: [],
      topAlbums: [{ album: 'Album A', artist: 'Artist A', timesPlayed: 10, msPlayed: 600000 }],
      hoursData: Array(24).fill(2),
    })

    expect(result).toBe('data:image/png;base64,MOCK_STORY')
    expect(mockCtx.fillText).toHaveBeenCalledWith('TOP 5 ÁLBUNS', expect.any(Number), expect.any(Number))
  })
})

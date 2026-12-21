import type {
  ListeningHabits,
  TopAlbum,
  TopArtist,
  TopSongs,
  YearSummary,
} from '@/types/DataManipulation'
import { formatDuration, formatNumber } from '@/utils/formatters'

export type StoryTheme = 'spotify' | 'cosmic' | 'sunset' | 'minimal'
export type StoryFormat = 'story' | 'square'
export type StorySecondBlock = 'songs' | 'albums'

export type StoryImagePayload = {
  year: string
  locale: 'pt' | 'en' | string
  minStreamDuration: number
  timezone: string
  summary?: YearSummary
  topArtists: TopArtist[]
  topSongs: TopSongs[]
  topAlbums?: TopAlbum[]
  topAlbum?: TopAlbum
  hoursData: number[]
  habits?: ListeningHabits
  theme?: StoryTheme
  format?: StoryFormat
  secondBlock?: StorySecondBlock
  showCriteria?: boolean
}

type ThemePalette = {
  bgStart: string
  bgMid: string
  bgEnd: string
  orbPrimary: string
  orbSecondary: string
  accentPrimary: string
  accentSecondary: string
  cardBg: string
}

const THEMES: Record<StoryTheme, ThemePalette> = {
  spotify: {
    bgStart: '#020617',
    bgMid: '#0f172a',
    bgEnd: '#020617',
    orbPrimary: 'rgba(30, 215, 96, 0.24)',
    orbSecondary: 'rgba(147, 51, 234, 0.22)',
    accentPrimary: '#1ed760',
    accentSecondary: '#a855f7',
    cardBg: 'rgba(15, 23, 42, 0.84)',
  },
  cosmic: {
    bgStart: '#090418',
    bgMid: '#1e1b4b',
    bgEnd: '#090418',
    orbPrimary: 'rgba(129, 140, 248, 0.28)',
    orbSecondary: 'rgba(236, 72, 153, 0.22)',
    accentPrimary: '#818cf8',
    accentSecondary: '#f472b6',
    cardBg: 'rgba(17, 24, 39, 0.82)',
  },
  sunset: {
    bgStart: '#18090f',
    bgMid: '#2a1215',
    bgEnd: '#0f0714',
    orbPrimary: 'rgba(245, 158, 11, 0.25)',
    orbSecondary: 'rgba(244, 63, 94, 0.24)',
    accentPrimary: '#fbbf24',
    accentSecondary: '#fb7185',
    cardBg: 'rgba(24, 15, 20, 0.84)',
  },
  minimal: {
    bgStart: '#09090b',
    bgMid: '#18181b',
    bgEnd: '#09090b',
    orbPrimary: 'rgba(255, 255, 255, 0.08)',
    orbSecondary: 'rgba(255, 255, 255, 0.06)',
    accentPrimary: '#e4e4e7',
    accentSecondary: '#a1a1aa',
    cardBg: 'rgba(24, 24, 27, 0.9)',
  },
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text
  let trimmed = text
  while (trimmed.length > 0 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1)
  }
  return `${trimmed}…`
}

function getPeakHourLabel(hours: number[]): string {
  if (!hours || hours.length === 0) return '--'
  let maxIdx = 0
  let maxVal = 0
  for (let i = 0; i < hours.length; i++) {
    const val = hours[i] ?? 0
    if (val > maxVal) {
      maxVal = val
      maxIdx = i
    }
  }
  return maxVal > 0 ? `${String(maxIdx).padStart(2, '0')}h` : '--'
}

export function generateStoryDataUrl(payload: StoryImagePayload): string {
  const format: StoryFormat = payload.format ?? 'story'
  const theme: StoryTheme = payload.theme ?? 'spotify'
  const secondBlock: StorySecondBlock = payload.secondBlock ?? 'songs'
  const showCriteria = payload.showCriteria ?? true
  const palette = THEMES[theme]

  const width = 1080
  const height = format === 'square' ? 1080 : 1920
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context is not available')

  const isEn = payload.locale === 'en'
  const yearDisplay = payload.year === 'all' ? (isEn ? 'ALL' : 'GERAL') : payload.year
  const labels = isEn
    ? {
        subtitle: payload.year === 'all' ? 'MY ALL-TIME MUSIC RECAP' : 'MY YEAR IN MUSIC',
        time: 'TIME LISTENED',
        streams: 'STREAMS',
        streak: 'BEST STREAK',
        days: 'days',
        topArtists: 'TOP 5 ARTISTS',
        topSongs: 'TOP 5 SONGS',
        topAlbums: 'TOP 5 ALBUMS',
        peakHour: 'PEAK HOUR',
        shuffle: 'SHUFFLE',
        uniqueArtists: 'ARTISTS',
        plays: 'plays',
        criteria: `Criteria: ≥ ${payload.minStreamDuration}s · ${payload.timezone}`,
      }
    : {
        subtitle: payload.year === 'all' ? 'MINHA RETROSPECTIVA GERAL' : 'MEU ANO EM MÚSICA',
        time: 'TEMPO OUVIDO',
        streams: 'STREAMS',
        streak: 'MAIOR SEQUÊNCIA',
        days: 'dias',
        topArtists: 'TOP 5 ARTISTAS',
        topSongs: 'TOP 5 MÚSICAS',
        topAlbums: 'TOP 5 ÁLBUNS',
        peakHour: 'HORÁRIO PICO',
        shuffle: 'ALEATÓRIO',
        uniqueArtists: 'ARTISTAS',
        plays: 'plays',
        criteria: `Critério: ≥ ${payload.minStreamDuration}s · ${payload.timezone}`,
      }

  // Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, width, height)
  bgGrad.addColorStop(0, palette.bgStart)
  bgGrad.addColorStop(0.5, palette.bgMid)
  bgGrad.addColorStop(1, palette.bgEnd)
  ctx.fillStyle = bgGrad
  ctx.fillRect(0, 0, width, height)

  // Ambient glow orbs
  const orb1 = ctx.createRadialGradient(180, 260, 20, 180, 260, 440)
  orb1.addColorStop(0, palette.orbPrimary)
  orb1.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = orb1
  ctx.fillRect(0, 0, width, height)

  const orb2Y = format === 'square' ? 880 : 1480
  const orb2 = ctx.createRadialGradient(900, orb2Y, 20, 900, orb2Y, 480)
  orb2.addColorStop(0, palette.orbSecondary)
  orb2.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = orb2
  ctx.fillRect(0, 0, width, height)

  const padX = 72
  const contentW = width - padX * 2

  // Header
  ctx.fillStyle = palette.accentPrimary
  ctx.font = '700 26px Inter, system-ui, sans-serif'
  ctx.fillText('OPEN SPOTIFY STATS', padX, format === 'square' ? 84 : 118)

  ctx.fillStyle = '#94a3b8'
  ctx.font = '600 24px Inter, system-ui, sans-serif'
  ctx.fillText(labels.subtitle, padX, format === 'square' ? 120 : 158)

  // Year pill
  const pillY = format === 'square' ? 50 : 82
  drawRoundedRect(ctx, width - padX - 220, pillY, 220, 84, 22)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)'
  ctx.fill()
  ctx.lineWidth = 2
  ctx.strokeStyle = palette.accentPrimary
  ctx.stroke()

  ctx.fillStyle = '#ffffff'
  ctx.font = '800 44px Inter, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(yearDisplay, width - padX - 110, pillY + 57)
  ctx.textAlign = 'left'

  // KPI Row (3 cards)
  const kpiY = format === 'square' ? 165 : 215
  const kpiGap = 20
  const kpiW = (contentW - kpiGap * 2) / 3
  const kpiH = format === 'square' ? 130 : 152

  const kpis = [
    {
      label: labels.time,
      value: formatDuration(payload.summary?.totalMs ?? 0),
      color: palette.accentPrimary,
    },
    {
      label: labels.streams,
      value: formatNumber(payload.summary?.totalStreams ?? 0, payload.locale),
      color: '#6366f1',
    },
    {
      label: labels.streak,
      value: `${payload.summary?.longestStreak ?? 0} ${labels.days}`,
      color: '#f59e0b',
    },
  ]

  kpis.forEach((kpi, idx) => {
    const x = padX + idx * (kpiW + kpiGap)
    drawRoundedRect(ctx, x, kpiY, kpiW, kpiH, 20)
    ctx.fillStyle = palette.cardBg
    ctx.fill()
    ctx.lineWidth = 2
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
    ctx.stroke()

    ctx.fillStyle = kpi.color
    ctx.font = '700 20px Inter, system-ui, sans-serif'
    ctx.fillText(kpi.label, x + 22, kpiY + 44)

    ctx.fillStyle = '#ffffff'
    ctx.font = '800 38px Inter, system-ui, sans-serif'
    ctx.fillText(truncateText(ctx, kpi.value, kpiW - 44), x + 22, kpiY + (format === 'square' ? 98 : 112))
  })

  if (format === 'square') {
    // Side-by-side Top 5 Artists and Top 5 Songs/Albums for 1:1 Feed
    const boxY = 326
    const boxH = 580
    const boxW = (contentW - 24) / 2

    // Artists box
    drawRoundedRect(ctx, padX, boxY, boxW, boxH, 24)
    ctx.fillStyle = palette.cardBg
    ctx.fill()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
    ctx.stroke()

    ctx.fillStyle = palette.accentPrimary
    ctx.font = '800 22px Inter, system-ui, sans-serif'
    ctx.fillText(labels.topArtists, padX + 26, boxY + 48)

    payload.topArtists.slice(0, 5).forEach((artist, i) => {
      const rowY = boxY + 115 + i * 92
      ctx.fillStyle = i === 0 ? palette.accentPrimary : '#94a3b8'
      ctx.font = '800 26px Inter, system-ui, sans-serif'
      ctx.fillText(`${i + 1}`, padX + 26, rowY)

      ctx.fillStyle = '#ffffff'
      ctx.font = '700 25px Inter, system-ui, sans-serif'
      ctx.fillText(truncateText(ctx, artist.artist, boxW - 90), padX + 66, rowY)

      ctx.fillStyle = '#94a3b8'
      ctx.font = '500 20px Inter, system-ui, sans-serif'
      ctx.fillText(`${formatNumber(artist.timesPlayed, payload.locale)} ${labels.plays}`, padX + 66, rowY + 30)
    })

    // Second block box
    const rightX = padX + boxW + 24
    drawRoundedRect(ctx, rightX, boxY, boxW, boxH, 24)
    ctx.fillStyle = palette.cardBg
    ctx.fill()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
    ctx.stroke()

    const useAlbums = secondBlock === 'albums' && (payload.topAlbums?.length ?? 0) > 0
    ctx.fillStyle = palette.accentSecondary
    ctx.font = '800 22px Inter, system-ui, sans-serif'
    ctx.fillText(useAlbums ? labels.topAlbums : labels.topSongs, rightX + 26, boxY + 48)

    const items = useAlbums
      ? (payload.topAlbums ?? []).slice(0, 5).map((a) => ({ title: a.album, sub: a.artist, plays: a.timesPlayed }))
      : payload.topSongs.slice(0, 5).map((s) => ({ title: s.title, sub: s.artist, plays: s.timesPlayed }))

    items.forEach((item, i) => {
      const rowY = boxY + 115 + i * 92
      ctx.fillStyle = i === 0 ? palette.accentSecondary : '#94a3b8'
      ctx.font = '800 26px Inter, system-ui, sans-serif'
      ctx.fillText(`${i + 1}`, rightX + 26, rowY)

      ctx.fillStyle = '#ffffff'
      ctx.font = '700 24px Inter, system-ui, sans-serif'
      ctx.fillText(truncateText(ctx, item.title, boxW - 90), rightX + 66, rowY)

      ctx.fillStyle = '#94a3b8'
      ctx.font = '500 20px Inter, system-ui, sans-serif'
      ctx.fillText(truncateText(ctx, `${item.sub} · ${item.plays}x`, boxW - 90), rightX + 66, rowY + 30)
    })

    if (showCriteria) {
      ctx.fillStyle = '#64748b'
      ctx.font = '500 20px Inter, system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(labels.criteria, width / 2, 985)
    }

    ctx.fillStyle = '#94a3b8'
    ctx.font = '700 22px Inter, system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('open-spotify-stats · 100% Client-Side', width / 2, 1028)
    return canvas.toDataURL('image/png')
  }

  // Story 9:16 layout
  const artistsY = 408
  const artistsH = 510
  drawRoundedRect(ctx, padX, artistsY, contentW, artistsH, 24)
  ctx.fillStyle = palette.cardBg
  ctx.fill()
  ctx.lineWidth = 2
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
  ctx.stroke()

  ctx.fillStyle = palette.accentPrimary
  ctx.font = '800 24px Inter, system-ui, sans-serif'
  ctx.fillText(labels.topArtists, padX + 34, artistsY + 54)

  payload.topArtists.slice(0, 5).forEach((artist, i) => {
    const rowY = artistsY + 124 + i * 78
    ctx.fillStyle = i === 0 ? palette.accentPrimary : '#94a3b8'
    ctx.font = '800 32px Inter, system-ui, sans-serif'
    ctx.fillText(`${i + 1}`, padX + 36, rowY)

    ctx.fillStyle = '#ffffff'
    ctx.font = i === 0 ? '800 34px Inter, system-ui, sans-serif' : '600 30px Inter, system-ui, sans-serif'
    ctx.fillText(truncateText(ctx, artist.artist, contentW - 290), padX + 86, rowY)

    const meta = `${formatNumber(artist.timesPlayed, payload.locale)} ${labels.plays}`
    ctx.fillStyle = '#94a3b8'
    ctx.font = '600 24px Inter, system-ui, sans-serif'
    ctx.textAlign = 'right'
    ctx.fillText(meta, padX + contentW - 34, rowY)
    ctx.textAlign = 'left'
  })

  // Second Card (Top 5 Songs or Top 5 Albums)
  const songsY = 954
  const songsH = 560
  drawRoundedRect(ctx, padX, songsY, contentW, songsH, 24)
  ctx.fillStyle = palette.cardBg
  ctx.fill()
  ctx.lineWidth = 2
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
  ctx.stroke()

  const useAlbums = secondBlock === 'albums' && (payload.topAlbums?.length ?? 0) > 0
  ctx.fillStyle = palette.accentSecondary
  ctx.font = '800 24px Inter, system-ui, sans-serif'
  ctx.fillText(useAlbums ? labels.topAlbums : labels.topSongs, padX + 34, songsY + 54)

  const secondItems = useAlbums
    ? (payload.topAlbums ?? []).slice(0, 5).map((a) => ({ title: a.album, sub: a.artist, plays: a.timesPlayed }))
    : payload.topSongs.slice(0, 5).map((s) => ({ title: s.title, sub: s.artist, plays: s.timesPlayed }))

  secondItems.forEach((item, i) => {
    const rowY = songsY + 124 + i * 88
    ctx.fillStyle = i === 0 ? palette.accentSecondary : '#94a3b8'
    ctx.font = '800 30px Inter, system-ui, sans-serif'
    ctx.fillText(`${i + 1}`, padX + 36, rowY)

    ctx.fillStyle = '#ffffff'
    ctx.font = '700 29px Inter, system-ui, sans-serif'
    ctx.fillText(truncateText(ctx, item.title, contentW - 250), padX + 86, rowY - 4)

    ctx.fillStyle = '#94a3b8'
    ctx.font = '500 22px Inter, system-ui, sans-serif'
    ctx.fillText(truncateText(ctx, item.sub, contentW - 250), padX + 86, rowY + 28)

    ctx.fillStyle = '#cbd5e1'
    ctx.font = '600 24px Inter, system-ui, sans-serif'
    ctx.textAlign = 'right'
    ctx.fillText(`${formatNumber(item.plays, payload.locale)}x`, padX + contentW - 34, rowY + 6)
    ctx.textAlign = 'left'
  })

  // Bottom mini highlights
  const miniY = 1550
  const miniH = 148
  const minis = [
    { label: labels.peakHour, value: getPeakHourLabel(payload.hoursData) },
    { label: labels.shuffle, value: `${payload.habits?.shuffleRate ?? 0}%` },
    {
      label: labels.uniqueArtists,
      value: formatNumber(payload.summary?.uniqueArtists ?? 0, payload.locale),
    },
  ]

  minis.forEach((m, idx) => {
    const x = padX + idx * (kpiW + kpiGap)
    drawRoundedRect(ctx, x, miniY, kpiW, miniH, 20)
    ctx.fillStyle = palette.cardBg
    ctx.fill()
    ctx.lineWidth = 2
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
    ctx.stroke()

    ctx.fillStyle = '#94a3b8'
    ctx.font = '700 20px Inter, system-ui, sans-serif'
    ctx.fillText(m.label, x + 22, miniY + 46)

    ctx.fillStyle = '#ffffff'
    ctx.font = '800 38px Inter, system-ui, sans-serif'
    ctx.fillText(m.value, x + 22, miniY + 108)
  })

  if (showCriteria) {
    ctx.fillStyle = '#64748b'
    ctx.font = '500 22px Inter, system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(labels.criteria, width / 2, 1790)
  }

  ctx.fillStyle = '#94a3b8'
  ctx.font = '700 24px Inter, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('open-spotify-stats · 100% Client-Side', width / 2, 1838)

  return canvas.toDataURL('image/png')
}

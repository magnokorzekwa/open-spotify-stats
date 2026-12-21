/// <reference lib="webworker" />

import type SpotifyModel from '@/models/SpotifyModel'
import type {
  ContentFilter,
  ListeningHabits,
  MonthlyStat,
  MostSkipped,
  TopAlbum,
  TopArtist,
  TopPodcast,
  TopSongs,
  YearSummary,
} from '@/types/DataManipulation'

type WorkerInput = {
  data: SpotifyModel[]
  topArtistsQty: number
  topSongsQtd: number
  minStreamDuration: number
  timezone: string
  contentFilter?: ContentFilter
}

type WorkerOutput = {
  actionsPerYear: [string, SpotifyModel[]][]
  artistsMostListened: Record<string, TopArtist[]>
  songsMostListened: Record<string, TopSongs[]>
  albumsMostListened: Record<string, TopAlbum[]>
  podcastsMostListened: Record<string, TopPodcast[]>
  latestYear: string
  mostSkipped: Record<string, MostSkipped>
  mostUsedPlatform: Record<string, string>
  listeningPeriod: Record<string, string>
  hoursMostListened: Record<string, number[]>
  monthlyBreakdown: Record<string, MonthlyStat[]>
  yearSummaries: Record<string, YearSummary>
  listeningHabits: Record<string, ListeningHabits>
}

type YearBucket = {
  valid: SpotifyModel[]
  skipped: SpotifyModel[]
}

function getYearFromTs(ts: string, formatter: Intl.DateTimeFormat): string {
  return formatter.format(new Date(ts))
}

function getHourFromTs(ts: string, formatter: Intl.DateTimeFormat): number {
  const hourStr = formatter.format(new Date(ts))
  return parseInt(hourStr, 10) % 24
}

function groupDataByYear(
  data: SpotifyModel[],
  thresholdMs: number,
  yearFormatter: Intl.DateTimeFormat
): Map<string, YearBucket> {
  const grouped = new Map<string, YearBucket>()

  for (let i = 0; i < data.length; i++) {
    const entry = data[i] as SpotifyModel
    if (!entry.ts) continue

    const year = getYearFromTs(entry.ts, yearFormatter)

    let bucket = grouped.get(year)
    if (!bucket) {
      bucket = { valid: [], skipped: [] }
      grouped.set(year, bucket)
    }

    if (entry.ms_played >= thresholdMs) {
      bucket.valid.push(entry)
    } else {
      bucket.skipped.push(entry)
    }
  }

  return grouped
}

function getMostListenedArtists(data: SpotifyModel[], qtd: number): TopArtist[] {
  const artistMap = new Map<string, { timesPlayed: number; msPlayed: number }>()

  for (const entry of data) {
    const artist = entry.master_metadata_album_artist_name
    if (!artist) continue
    const existing = artistMap.get(artist)
    if (existing) {
      existing.timesPlayed++
      existing.msPlayed += entry.ms_played || 0
    } else {
      artistMap.set(artist, { timesPlayed: 1, msPlayed: entry.ms_played || 0 })
    }
  }

  return Array.from(artistMap.entries())
    .sort((a, b) => b[1].timesPlayed - a[1].timesPlayed)
    .slice(0, qtd)
    .map(([artist, stats]) => ({
      artist,
      timesPlayed: stats.timesPlayed,
      msPlayed: stats.msPlayed,
    }))
}

function getMostListenedSongs(data: SpotifyModel[], qtd: number): TopSongs[] {
  const map = new Map<string, TopSongs>()

  for (const entry of data) {
    const track = entry.master_metadata_track_name
    const artist = entry.master_metadata_album_artist_name

    if (!track || !artist) continue

    const key = `${artist}::${track}`
    const existing = map.get(key)

    if (existing) {
      existing.timesPlayed++
      existing.msPlayed = (existing.msPlayed ?? 0) + (entry.ms_played || 0)
    } else {
      map.set(key, {
        artist,
        title: track,
        timesPlayed: 1,
        msPlayed: entry.ms_played || 0,
      })
    }
  }

  return Array.from(map.values())
    .sort((a, b) => b.timesPlayed - a.timesPlayed)
    .slice(0, qtd)
}

function getMostListenedAlbums(data: SpotifyModel[], qtd = 5): TopAlbum[] {
  const map = new Map<string, TopAlbum>()

  for (const entry of data) {
    const album = entry.master_metadata_album_name
    const artist = entry.master_metadata_album_artist_name
    if (!album || !artist) continue

    const key = `${artist}::${album}`
    const existing = map.get(key)
    if (existing) {
      existing.timesPlayed++
      existing.msPlayed += entry.ms_played || 0
    } else {
      map.set(key, {
        album,
        artist,
        timesPlayed: 1,
        msPlayed: entry.ms_played || 0,
      })
    }
  }

  return Array.from(map.values())
    .sort((a, b) => b.timesPlayed - a.timesPlayed)
    .slice(0, qtd)
}

function getMostListenedPodcasts(data: SpotifyModel[], qtd = 5): TopPodcast[] {
  const map = new Map<string, TopPodcast>()

  for (const entry of data) {
    const show = entry.episode_show_name
    if (!show) continue

    const existing = map.get(show)
    if (existing) {
      existing.timesPlayed++
      existing.msPlayed += entry.ms_played || 0
    } else {
      map.set(show, {
        show,
        timesPlayed: 1,
        msPlayed: entry.ms_played || 0,
      })
    }
  }

  return Array.from(map.values())
    .sort((a, b) => b.msPlayed - a.msPlayed)
    .slice(0, qtd)
}

function getMostSkipped(data: SpotifyModel[]): MostSkipped {
  const skipCount = new Map<string, number>()

  for (const item of data) {
    if (!item.skipped && item.reason_end !== 'fwdbtn') continue

    const track = item.master_metadata_track_name
    const artist = item.master_metadata_album_artist_name

    if (!track || !artist) continue

    const key = `${artist} — ${track}`
    skipCount.set(key, (skipCount.get(key) ?? 0) + 1)
  }

  let maxKey = ''
  let maxCount = 0

  for (const [key, count] of skipCount) {
    if (count > maxCount) {
      maxCount = count
      maxKey = key
    }
  }

  const [mostSkippedArtist, mostSkippedTrack] = maxKey.split(' — ')

  return {
    mostSkippedTrack: mostSkippedTrack ?? '',
    mostSkippedArtist: mostSkippedArtist ?? '',
    mostSkippedCount: maxCount,
  }
}

function getListeningPeriod(
  data: SpotifyModel[],
  thresholdMs: number,
  hourFormatter: Intl.DateTimeFormat
): string {
  const periods = { morning: 0, afternoon: 0, night: 0 }

  for (const item of data) {
    if (!item.ts) continue
    if (item.ms_played < thresholdMs) continue

    const hour = getHourFromTs(item.ts, hourFormatter)

    if (hour >= 5 && hour < 12) periods.morning += item.ms_played
    else if (hour >= 12 && hour < 18) periods.afternoon += item.ms_played
    else periods.night += item.ms_played
  }

  if (periods.afternoon > periods.morning && periods.afternoon > periods.night) return 'afternoon'
  if (periods.night > periods.morning && periods.night > periods.afternoon) return 'night'
  return 'morning'
}

function normalizePlatform(platform: string): string {
  const p = platform.toLowerCase()
  if (p.includes('android') || p.includes('ios') || p.includes('iphone')) return 'mobile'
  if (p.includes('windows') || p.includes('mac') || p.includes('linux')) return 'desktop'
  if (p.includes('web')) return 'web'
  if (p.includes('tv') || p.includes('cast')) return 'tv'
  return 'other'
}

function getMostUsedPlatform(data: SpotifyModel[]): string {
  const platformCount = new Map<string, number>()

  for (const item of data) {
    if (!item.platform) continue
    const normalized = normalizePlatform(item.platform)
    platformCount.set(normalized, (platformCount.get(normalized) ?? 0) + 1)
  }

  let maxPlatform = ''
  let maxCount = 0

  for (const [platform, count] of platformCount) {
    if (count > maxCount) {
      maxCount = count
      maxPlatform = platform
    }
  }

  return maxPlatform
}

function getHoursListened(data: SpotifyModel[], hourFormatter: Intl.DateTimeFormat): number[] {
  const hours = new Array(24).fill(0)

  for (const item of data) {
    if (!item.ts) continue

    const hour = getHourFromTs(item.ts, hourFormatter)

    if (hour >= 0 && hour < 24) {
      hours[hour]++
    }
  }

  return hours
}

function computeStreakAndMonthly(
  valid: SpotifyModel[],
  dateFormatter: Intl.DateTimeFormat
): {
  summary: YearSummary
  monthly: MonthlyStat[]
} {
  const uniqueArtists = new Set<string>()
  const uniqueTracks = new Set<string>()
  const uniqueAlbums = new Set<string>()
  const dayStats = new Map<string, { streams: number; msPlayed: number }>()
  const monthly: MonthlyStat[] = Array.from({ length: 12 }, (_, month) => ({
    month,
    streams: 0,
    msPlayed: 0,
  }))

  let totalMs = 0

  for (const item of valid) {
    const ms = item.ms_played || 0
    totalMs += ms

    if (item.master_metadata_album_artist_name) {
      uniqueArtists.add(item.master_metadata_album_artist_name)
    }
    if (item.master_metadata_track_name && item.master_metadata_album_artist_name) {
      uniqueTracks.add(`${item.master_metadata_album_artist_name}::${item.master_metadata_track_name}`)
    }
    if (item.master_metadata_album_name && item.master_metadata_album_artist_name) {
      uniqueAlbums.add(`${item.master_metadata_album_artist_name}::${item.master_metadata_album_name}`)
    }

    if (item.ts) {
      const dateStr = dateFormatter.format(new Date(item.ts)) // YYYY-MM-DD
      const monthIdx = parseInt(dateStr.slice(5, 7), 10) - 1
      if (monthIdx >= 0 && monthIdx < 12) {
        monthly[monthIdx]!.streams++
        monthly[monthIdx]!.msPlayed += ms
      }

      const existingDay = dayStats.get(dateStr)
      if (existingDay) {
        existingDay.streams++
        existingDay.msPlayed += ms
      } else {
        dayStats.set(dateStr, { streams: 1, msPlayed: ms })
      }
    }
  }

  let mostActiveDay: YearSummary['mostActiveDay'] = null
  for (const [date, stats] of dayStats) {
    if (!mostActiveDay || stats.streams > mostActiveDay.streams) {
      mostActiveDay = { date, streams: stats.streams, msPlayed: stats.msPlayed }
    }
  }

  const sortedDates = Array.from(dayStats.keys()).sort()
  let longestStreak = 0
  let currentStreak = 0
  let prevDayMs: number | null = null

  for (const dateStr of sortedDates) {
    const [y, m, d] = dateStr.split('-').map(Number)
    const dayMs = Date.UTC(y!, m! - 1, d!)
    if (prevDayMs !== null && dayMs - prevDayMs === 86400000) {
      currentStreak++
    } else {
      currentStreak = 1
    }
    if (currentStreak > longestStreak) {
      longestStreak = currentStreak
    }
    prevDayMs = dayMs
  }

  return {
    summary: {
      totalStreams: valid.length,
      totalMs,
      uniqueArtists: uniqueArtists.size,
      uniqueTracks: uniqueTracks.size,
      uniqueAlbums: uniqueAlbums.size,
      activeDays: dayStats.size,
      longestStreak,
      mostActiveDay,
    },
    monthly,
  }
}

function computeListeningHabits(valid: SpotifyModel[], skipped: SpotifyModel[]): ListeningHabits {
  let shuffleCount = 0
  let offlineCount = 0
  let incognitoCount = 0
  let trackDoneCount = 0
  let reasonEndKnownCount = 0
  let podcastStreams = 0
  let podcastMs = 0
  const countryMap = new Map<string, number>()

  for (const item of valid) {
    if (item.shuffle) shuffleCount++
    if (item.offline) offlineCount++
    if (item.incognito_mode) incognitoCount++

    if (item.reason_end) {
      reasonEndKnownCount++
      if (item.reason_end === 'trackdone') trackDoneCount++
    }

    if (item.episode_show_name || item.spotify_episode_uri) {
      podcastStreams++
      podcastMs += item.ms_played || 0
    }

    if (item.conn_country) {
      countryMap.set(item.conn_country, (countryMap.get(item.conn_country) ?? 0) + 1)
    }
  }

  const totalValid = valid.length || 1
  const countries = Array.from(countryMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([country, count]) => ({ country, count }))

  return {
    shuffleRate: Math.round((shuffleCount / totalValid) * 100),
    offlineRate: Math.round((offlineCount / totalValid) * 100),
    incognitoCount,
    completionRate: reasonEndKnownCount > 0 ? Math.round((trackDoneCount / reasonEndKnownCount) * 100) : 0,
    skipCount: skipped.length,
    podcastStreams,
    podcastMs,
    countries,
  }
}

function filterByContentType(data: SpotifyModel[], filter: ContentFilter): SpotifyModel[] {
  if (filter === 'all') return data
  if (filter === 'podcasts') {
    return data.filter((entry) => Boolean(entry.episode_show_name || entry.spotify_episode_uri))
  }
  return data.filter((entry) => !entry.episode_show_name && !entry.spotify_episode_uri)
}

self.onmessage = (event: MessageEvent<WorkerInput>) => {
  const {
    data,
    topArtistsQty,
    topSongsQtd,
    minStreamDuration,
    timezone,
    contentFilter = 'all',
  } = event.data

  const filteredData = filterByContentType(data, contentFilter)
  const thresholdMs = minStreamDuration * 1000
  const validTimezone = timezone || 'UTC'

  const yearFormatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: validTimezone,
    year: 'numeric',
  })

  const hourFormatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: validTimezone,
    hour: 'numeric',
    hour12: false,
  })

  const dateFormatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: validTimezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })

  const groupedData = groupDataByYear(filteredData, thresholdMs, yearFormatter)

  const output: WorkerOutput = {
    actionsPerYear: [],
    artistsMostListened: {},
    songsMostListened: {},
    albumsMostListened: {},
    podcastsMostListened: {},
    mostSkipped: {},
    listeningPeriod: {},
    mostUsedPlatform: {},
    hoursMostListened: {},
    monthlyBreakdown: {},
    yearSummaries: {},
    listeningHabits: {},
    latestYear: '0',
  }

  let maxYear = 0
  const allValid: SpotifyModel[] = []
  const allSkipped: SpotifyModel[] = []

  for (const [year, bucket] of groupedData) {
    const yearNum = parseInt(year, 10)
    if (yearNum > maxYear) maxYear = yearNum

    allValid.push(...bucket.valid)
    allSkipped.push(...bucket.skipped)

    output.actionsPerYear.push([year, bucket.valid])

    output.artistsMostListened[year] = getMostListenedArtists(bucket.valid, topArtistsQty)
    output.songsMostListened[year] = getMostListenedSongs(bucket.valid, topSongsQtd)
    output.albumsMostListened[year] = getMostListenedAlbums(bucket.valid, 5)
    output.podcastsMostListened[year] = getMostListenedPodcasts(bucket.valid, 5)
    output.listeningPeriod[year] = getListeningPeriod(bucket.valid, thresholdMs, hourFormatter)
    output.mostUsedPlatform[year] = getMostUsedPlatform(bucket.valid)
    output.hoursMostListened[year] = getHoursListened(bucket.valid, hourFormatter)
    output.mostSkipped[year] = getMostSkipped(bucket.skipped)

    const { summary, monthly } = computeStreakAndMonthly(bucket.valid, dateFormatter)
    output.yearSummaries[year] = summary
    output.monthlyBreakdown[year] = monthly
    output.listeningHabits[year] = computeListeningHabits(bucket.valid, bucket.skipped)
  }

  if (allValid.length > 0 || allSkipped.length > 0) {
    output.artistsMostListened['all'] = getMostListenedArtists(allValid, topArtistsQty)
    output.songsMostListened['all'] = getMostListenedSongs(allValid, topSongsQtd)
    output.albumsMostListened['all'] = getMostListenedAlbums(allValid, 5)
    output.podcastsMostListened['all'] = getMostListenedPodcasts(allValid, 5)
    output.listeningPeriod['all'] = getListeningPeriod(allValid, thresholdMs, hourFormatter)
    output.mostUsedPlatform['all'] = getMostUsedPlatform(allValid)
    output.hoursMostListened['all'] = getHoursListened(allValid, hourFormatter)
    output.mostSkipped['all'] = getMostSkipped(allSkipped)

    const { summary: allSummary, monthly: allMonthly } = computeStreakAndMonthly(allValid, dateFormatter)
    output.yearSummaries['all'] = allSummary
    output.monthlyBreakdown['all'] = allMonthly
    output.listeningHabits['all'] = computeListeningHabits(allValid, allSkipped)
  }

  output.latestYear = maxYear.toString()
  output.actionsPerYear.sort((a, b) => b[0].localeCompare(a[0]))

  self.postMessage(output)
}

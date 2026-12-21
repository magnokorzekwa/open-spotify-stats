export type ContentFilter = 'all' | 'music' | 'podcasts'

export type YearData = {
    year: string
    total: number
    totalMs?: number
}

export type TopArtist = {
    artist: string
    timesPlayed: number
    msPlayed?: number
}

export type TopSongs = {
    artist: string
    title: string
    timesPlayed: number
    msPlayed?: number
}

export type TopAlbum = {
    album: string
    artist: string
    timesPlayed: number
    msPlayed: number
}

export type TopPodcast = {
    show: string
    timesPlayed: number
    msPlayed: number
}

export type MonthlyStat = {
    month: number
    streams: number
    msPlayed: number
}

export type YearSummary = {
    totalStreams: number
    totalMs: number
    uniqueArtists: number
    uniqueTracks: number
    uniqueAlbums: number
    activeDays: number
    longestStreak: number
    mostActiveDay: {
        date: string
        streams: number
        msPlayed: number
    } | null
}

export type ListeningHabits = {
    shuffleRate: number
    offlineRate: number
    incognitoCount: number
    completionRate: number
    skipCount: number
    podcastStreams: number
    podcastMs: number
    countries: { country: string; count: number }[]
}

export type FunStats = {
    mostSkipped: MostSkipped
    timeOfTheDay: string
    mostUsedPlatform: string
}

export type MostSkipped = {
    mostSkippedArtist: string
    mostSkippedTrack: string
    mostSkippedCount: number
}

export type HeatmapPoint = {
    x: string
    y: number
}

export type WeekDay = 0 | 1 | 2 | 3 | 4 | 5 | 6

export type HeatmapSeries = {
    name: string
    data: HeatmapPoint[]
}

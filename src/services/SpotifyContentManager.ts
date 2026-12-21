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
import SpotifyWorker from '@/workers/spotify.worker?worker'

export type SpotifyWorkerResult = {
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

export function processSpotifyData(
  data: SpotifyModel[],
  topArtistsQty = 5,
  topSongsQtd = 10,
  minStreamDuration: number,
  userTimezone: string,
  contentFilter: ContentFilter = 'all',
): Promise<SpotifyWorkerResult> {
  return new Promise((resolve, reject) => {
    const worker = new SpotifyWorker()

    worker.postMessage({
      data,
      topArtistsQty,
      topSongsQtd,
      minStreamDuration,
      timezone: userTimezone,
      contentFilter,
    })

    worker.onmessage = (event) => {
      resolve(event.data)
      worker.terminate()
    }

    worker.onerror = (err) => {
      reject(err)
      worker.terminate()
    }
  })
}

import type SpotifyModel from '@/models/SpotifyModel'

const DEMO_TRACKS = [
  { artist: 'Arctic Monkeys', track: 'Do I Wanna Know?', album: 'AM' },
  { artist: 'Arctic Monkeys', track: '505', album: 'Favourite Worst Nightmare' },
  { artist: 'The Weeknd', track: 'Blinding Lights', album: 'After Hours' },
  { artist: 'The Weeknd', track: 'Starboy', album: 'Starboy' },
  { artist: 'Daft Punk', track: 'Instant Crush', album: 'Random Access Memories' },
  { artist: 'Daft Punk', track: 'Get Lucky', album: 'Random Access Memories' },
  { artist: 'Tame Impala', track: 'The Less I Know The Better', album: 'Currents' },
  { artist: 'Tame Impala', track: 'Borderline', album: 'The Slow Rush' },
  { artist: 'Gorillaz', track: 'Feel Good Inc.', album: 'Demon Days' },
  { artist: 'Tim Maia', track: 'Gostava Tanto De Você', album: 'Tim Maia 1973' },
  { artist: 'Legião Urbana', track: 'Tempo Perdido', album: 'Dois' },
  { artist: 'Billie Eilish', track: 'BIRDS OF A FEATHER', album: 'HIT ME HARD AND SOFT' },
]

const DEMO_PLATFORMS = ['Android', 'Windows', 'iOS', 'web_player']

export function generateDemoSpotifyData(): SpotifyModel[] {
  const entries: SpotifyModel[] = []
  const years = [2024, 2025, 2026]

  years.forEach((year, yIdx) => {
    const count = 160 + yIdx * 45
    for (let i = 0; i < count; i++) {
      const month = (i * 7 + yIdx) % 12
      const day = ((i * 3) % 28) + 1
      const hour = (8 + (i * 5 + yIdx * 3)) % 24
      const trackInfo = DEMO_TRACKS[(i + yIdx * 2) % DEMO_TRACKS.length]!
      const isSkip = i % 11 === 0
      const msPlayed = isSkip ? 8000 : 140000 + ((i * 13000) % 120000)

      entries.push({
        ts: new Date(Date.UTC(year, month, day, hour, (i * 7) % 60, 0)).toISOString(),
        platform: DEMO_PLATFORMS[i % DEMO_PLATFORMS.length]!,
        ms_played: msPlayed,
        conn_country: 'BR',
        ip_addr_decrypted: '127.0.0.1',
        master_metadata_track_name: trackInfo.track,
        master_metadata_album_artist_name: trackInfo.artist,
        master_metadata_album_name: trackInfo.album,
        spotify_track_uri: `spotify:track:demo-${i}`,
        episode_name: null,
        episode_show_name: null,
        spotify_episode_uri: null,
        audiobook_title: null,
        audiobook_uri: null,
        audiobook_chapter_uri: null,
        audiobook_chapter_title: null,
        reason_start: 'clickrow',
        reason_end: isSkip ? 'fwdbtn' : 'trackdone',
        shuffle: i % 2 === 0,
        skipped: isSkip,
        offline: i % 6 === 0,
        offline_timestamp: null,
        incognito_mode: i % 25 === 0,
      })
    }

    // Add a few podcast episodes per year
    for (let p = 0; p < 8; p++) {
      entries.push({
        ts: new Date(Date.UTC(year, (p * 2) % 12, 10 + p, 19, 0, 0)).toISOString(),
        platform: 'Android',
        ms_played: 1200000 + p * 180000,
        conn_country: 'BR',
        ip_addr_decrypted: '127.0.0.1',
        master_metadata_track_name: '',
        master_metadata_album_artist_name: '',
        master_metadata_album_name: '',
        spotify_track_uri: '',
        episode_name: `Episódio #${p + 1}`,
        episode_show_name: p % 2 === 0 ? 'Café Dev' : 'NerdCast',
        spotify_episode_uri: `spotify:episode:demo-${year}-${p}`,
        audiobook_title: null,
        audiobook_uri: null,
        audiobook_chapter_uri: null,
        audiobook_chapter_title: null,
        reason_start: 'clickrow',
        reason_end: 'trackdone',
        shuffle: false,
        skipped: false,
        offline: true,
        offline_timestamp: null,
        incognito_mode: false,
      })
    }
  })

  return entries.sort((a, b) => Date.parse(a.ts) - Date.parse(b.ts))
}

/// <reference lib="webworker" />

import type { HeatmapSeries, WeekDay } from '@/types/DataManipulation'

type HeatmapInput = {
  year: number
  streams: (string | Date)[]
  timezone?: string
  locale?: string
}

function getDaysOfYear(year: number): Date[] {
  const start = new Date(Date.UTC(year, 0, 1, 12, 0, 0))
  const end = new Date(Date.UTC(year, 11, 31, 12, 0, 0))
  const days: Date[] = []
  const current = new Date(start)

  while (current <= end) {
    days.push(new Date(current))
    current.setUTCDate(current.getUTCDate() + 1)
  }

  return days
}

function getWeekNumber(year: number, month: number, day: number): number {
  const firstDay = new Date(Date.UTC(year, 0, 1))
  const target = new Date(Date.UTC(year, month - 1, day))
  const pastDays = Math.floor((target.getTime() - firstDay.getTime()) / 86400000)
  return Math.ceil((pastDays + firstDay.getUTCDay() + 1) / 7)
}

self.onmessage = (e: MessageEvent<HeatmapInput>) => {
  const { year, streams, timezone, locale } = e.data
  const validTimezone = timezone || 'UTC'
  const isEn = locale === 'en'

  const dayNames: Record<WeekDay, string> = isEn
    ? { 0: 'Sun', 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri', 6: 'Sat' }
    : { 0: 'Dom', 1: 'Seg', 2: 'Ter', 3: 'Qua', 4: 'Qui', 5: 'Sex', 6: 'Sab' }

  const weekSeries: Record<WeekDay, HeatmapSeries> = {
    0: { name: dayNames[0], data: [] },
    1: { name: dayNames[1], data: [] },
    2: { name: dayNames[2], data: [] },
    3: { name: dayNames[3], data: [] },
    4: { name: dayNames[4], data: [] },
    5: { name: dayNames[5], data: [] },
    6: { name: dayNames[6], data: [] },
  }

  const dateFormatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: validTimezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })

  // O(N) single-pass counting by YYYY-MM-DD in the target timezone
  const countsByDate = new Map<string, number>()
  for (let i = 0; i < streams.length; i++) {
    const raw = streams[i]
    if (!raw) continue
    const d = raw instanceof Date ? raw : new Date(raw)
    if (Number.isNaN(d.getTime())) continue
    const key = dateFormatter.format(d)
    countsByDate.set(key, (countsByDate.get(key) ?? 0) + 1)
  }

  const days = getDaysOfYear(year)
  for (let i = 0; i < days.length; i++) {
    const date = days[i]!
    const m = date.getUTCMonth() + 1
    const day = date.getUTCDate()
    const dayIndex = date.getUTCDay() as WeekDay
    const week = getWeekNumber(year, m, day)
    const key = `${year}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    const count = countsByDate.get(key) ?? 0

    const label = isEn
      ? `Week ${week} (${String(m).padStart(2, '0')}/${String(day).padStart(2, '0')})`
      : `${week}ª semana do ano.`

    weekSeries[dayIndex].data.push({
      x: label,
      y: count,
    })
  }

  postMessage(Object.values(weekSeries))
}

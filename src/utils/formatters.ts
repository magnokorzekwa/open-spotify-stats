export function formatNumber(value: number, locale = 'pt'): string {
  return new Intl.NumberFormat(locale === 'en' ? 'en-US' : 'pt-BR').format(value)
}

export function formatDuration(ms: number): string {
  if (!ms || ms <= 0) return '0m'
  const totalMinutes = Math.floor(ms / 60000)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours === 0) return `${minutes}m`
  if (minutes === 0) return `${hours}h`
  return `${hours}h ${minutes}m`
}

export function formatHoursDecimal(ms: number): number {
  return Math.round((ms / 3600000) * 10) / 10
}

export function formatDateLabel(dateStr: string, locale = 'pt'): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  if (!y || !m || !d) return dateStr
  const date = new Date(Date.UTC(y, m - 1, d, 12, 0, 0))
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'pt-BR', {
    timeZone: 'UTC',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

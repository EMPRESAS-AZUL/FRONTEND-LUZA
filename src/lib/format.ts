const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const num = new Intl.NumberFormat('pt-BR')

export const formatCurrency = (v: number) => brl.format(v)
export const formatNumber = (v: number) => num.format(v)
export const formatCode = (prefix: string, n: number) => `${prefix}-${n}`

/** Data local de hoje em AAAA-MM-DD (nunca toISOString, que usa UTC). */
export const todayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** "AAAA-MM-DD" lido como data local. */
export const parseDateOnly = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const formatDate = (iso: string) => new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '')
export const formatDateOnly = (s: string) => parseDateOnly(s).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '')
export const formatTime = (iso: string) => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

export function relativeDay(iso: string) {
  const d = new Date(iso)
  const diff = Math.round((new Date(todayKey(d)).getTime() - new Date(todayKey()).getTime()) / 86_400_000)
  if (diff === 0) return 'Hoje'
  if (diff === 1) return 'Amanhã'
  if (diff === -1) return 'Ontem'
  if (diff < 0 && diff > -7) return `Há ${-diff} dias`
  if (diff > 0 && diff < 7) return `Em ${diff} dias`
  return formatDate(iso)
}

export function daysSince(iso: string) {
  return Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000))
}

export const initials = (name: string) =>
  name
    .replace(/^(Dra?\.)\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('')

export const onlyDigits = (s: string) => s.replace(/\D/g, '')
export const formatDocument = (doc: string | null) => {
  if (!doc) return '—'
  if (doc.length === 11) return doc.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
  if (doc.length === 14) return doc.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5')
  return doc
}

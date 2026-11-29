export type Audience = 'posrednicy' | 'wlasciciele'

export interface Criteria {
  city: string
  radiusKm: number
  what: string // np. "grunt pod 1–3 budynki dwu- lub czterolokalowe"
  areaMin: number | null
  areaMax: number | null
  budgetMax: number | null
  media: string[]
  extra: string
  name: string
  role: string
  company: string
  phone: string
  email: string
  audience: Audience
}

export interface Post {
  label: string
  headline: string
  body: string
}

export const MEDIA = ['woda', 'prąd', 'gaz', 'kanalizacja'] as const

export const DEFAULT_CRITERIA: Criteria = {
  city: 'Poznań',
  radiusKm: 30,
  what: 'grunt pod 1–3 budynki dwu- lub czterolokalowe',
  areaMin: 1500,
  areaMax: null,
  budgetMax: null,
  media: ['woda', 'prąd', 'gaz', 'kanalizacja'],
  extra: 'dobra infrastruktura i komunikacja',
  name: 'Wiktor Bernat',
  role: 'Młodszy Specjalista ds. Nieruchomości',
  company: 'NOVE-M Nieruchomości',
  phone: '',
  email: 'biuro@nove-m.pl',
  audience: 'posrednicy',
}

const fmt = (n: number) => n.toLocaleString('pl-PL')

export function areaText(c: Criteria): string {
  if (c.areaMin && c.areaMax) return `${fmt(c.areaMin)}–${fmt(c.areaMax)} m²`
  if (c.areaMin) return `od ${fmt(c.areaMin)} m²`
  if (c.areaMax) return `do ${fmt(c.areaMax)} m²`
  return ''
}

export function signature(c: Criteria): string {
  return [c.name, c.role, c.company, c.email, c.phone ? `tel. ${c.phone}` : ''].filter(Boolean).join('\n')
}

export function headlineFor(c: Criteria): string {
  return c.audience === 'posrednicy'
    ? `POSZUKUJĘ OFF-MARKET | GRUNT INWESTYCYJNY`
    : `KUPIĘ GRUNT | ${c.city.toUpperCase()} + ${c.radiusKm} KM`
}

/** Szablony bez AI: działają zawsze i są punktem odniesienia dla wersji z modelu. */
export function templatePosts(c: Criteria): Post[] {
  const area = areaText(c)
  const media = c.media.length === 4 ? 'pełne media: woda, prąd, gaz, kanalizacja' : c.media.length ? `media: ${c.media.join(', ')}` : ''
  const ticks = [media, area && `powierzchnia ${area}`, c.extra, c.budgetMax ? `budżet do ${fmt(c.budgetMax)} zł` : ''].filter(Boolean)
  const list = ticks.map((t) => `✓ ${t}`).join('\n')
  const sig = signature(c)

  if (c.audience === 'posrednicy') {
    return [
      {
        label: 'Rzeczowo',
        headline: headlineFor(c),
        body: `Dla konkretnego klienta inwestycyjnego szukam: ${c.what}, ${c.city} lub do ${c.radiusKm} km.\n\n${list}\n\nInteresują mnie też grunty przygotowywane dopiero do sprzedaży. Chętnie podzielę się prowizją.\n\n${sig}`,
      },
      {
        label: 'Krótko',
        headline: headlineFor(c),
        body: `${c.what[0].toUpperCase() + c.what.slice(1)}, ${c.city} + ${c.radiusKm} km. Klient gotowy do rozmów.\n${list}\nMasz coś poza portalami? Napisz.\n\n${sig}`,
      },
      {
        label: 'Współpraca',
        headline: 'SZUKAM WSPÓŁPRACY | GRUNTY POD ZABUDOWĘ',
        body: `Prowadzę aktywne poszukiwanie dla inwestora: ${c.what}, ${c.city} i okolice do ${c.radiusKm} km.\n\n${list}\n\nJeśli masz takie grunty w ofercie albo wiesz, że właściciel myśli o sprzedaży, odezwij się. Współpraca na jasnych zasadach.\n\n${sig}`,
      },
    ]
  }
  return [
    {
      label: 'Rzeczowo',
      headline: headlineFor(c),
      body: `Dla inwestora kupię ${c.what}. Lokalizacja: ${c.city} lub do ${c.radiusKm} km.\n\n${list}\n\nSzczególnie interesują nas działki, które nie są wystawione na portalach.\n\n${sig}`,
    },
    {
      label: 'Krótko',
      headline: headlineFor(c),
      body: `Masz działkę pod zabudowę w okolicy ${c.city}? Inwestor szuka gruntu (${c.what}).\n${list}\nSzybka decyzja, bez zbędnych formalności po naszej stronie.\n\n${sig}`,
    },
    {
      label: 'Osobiście',
      headline: 'SPRZEDAJESZ DZIAŁKĘ? POROZMAWIAJMY',
      body: `Szukam gruntu dla konkretnego klienta, nie do bazy. ${c.what[0].toUpperCase() + c.what.slice(1)}, ${c.city} i okolice do ${c.radiusKm} km.\n\n${list}\n\nJeśli myślisz o sprzedaży, nawet za kilka miesięcy, napisz albo zadzwoń.\n\n${sig}`,
    },
  ]
}

const clip = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[<>`]/g, '').trim().slice(0, max) : '')

export function sanitizePosts(raw: unknown): Post[] {
  const arr = (raw as { posts?: unknown })?.posts
  if (!Array.isArray(arr)) return []
  return arr
    .slice(0, 3)
    .map((p) => {
      const o = (p ?? {}) as Record<string, unknown>
      return { label: clip(o.label, 30) || 'Wersja', headline: clip(o.headline, 80), body: clip(o.body, 1500) }
    })
    .filter((p) => p.body.length > 20)
}

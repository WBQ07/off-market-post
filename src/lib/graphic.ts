import { areaText } from './post'
import type { Criteria } from './post'

/** Rysuje grafikę 1080×1080 do posta. Czysty canvas, bez zewnętrznych usług. */
export function drawGraphic(canvas: HTMLCanvasElement, c: Criteria, headline: string) {
  const S = 1080
  canvas.width = S
  canvas.height = S
  const g = canvas.getContext('2d')!
  const serif = 'Fraunces, Georgia, serif'
  const sans = 'Inter, system-ui, sans-serif'

  // tło
  g.fillStyle = '#14213d'
  g.fillRect(0, 0, S, S)
  // siatka działki
  g.strokeStyle = 'rgba(233,196,106,0.12)'
  g.lineWidth = 2
  for (let i = 0; i <= 4; i++) {
    g.beginPath()
    g.moveTo(760 + i * 80, 0)
    g.lineTo(760 + i * 80, 320)
    g.stroke()
    g.beginPath()
    g.moveTo(760, i * 80)
    g.lineTo(S, i * 80)
    g.stroke()
  }
  g.setLineDash([14, 10])
  g.strokeStyle = '#e9c46a'
  g.lineWidth = 4
  g.strokeRect(830, 70, 170, 170)
  g.setLineDash([])

  // etykieta
  g.fillStyle = '#e9c46a'
  g.font = `600 30px ${sans}`
  g.fillText(c.audience === 'posrednicy' ? 'TYLKO DLA POŚREDNIKÓW' : 'OFF-MARKET', 90, 140)

  // nagłówek
  g.fillStyle = '#f7f5f0'
  g.font = `600 72px ${serif}`
  const words = (headline || 'POSZUKUJĘ GRUNTU').replace(/\|/g, '·').split(/\s+/)
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (g.measureText(test).width > 900 && line) {
      lines.push(line)
      line = w
    } else line = test
  }
  if (line) lines.push(line)
  lines.slice(0, 4).forEach((l, i) => g.fillText(l, 90, 380 + i * 82))

  // kryteria
  const y0 = 380 + Math.min(lines.length, 4) * 82 + 30
  const area = areaText(c)
  const items = [
    `${c.city} + ${c.radiusKm} km`,
    c.what,
    area,
    c.media.length === 4 ? 'pełne media' : c.media.length ? c.media.join(', ') : '',
  ].filter(Boolean)
  g.font = `400 34px ${sans}`
  items.slice(0, 4).forEach((t, i) => {
    g.fillStyle = '#e9c46a'
    g.fillText('✓', 90, y0 + i * 54)
    g.fillStyle = 'rgba(247,245,240,0.9)'
    const txt = t.length > 48 ? t.slice(0, 47) + '…' : t
    g.fillText(txt, 140, y0 + i * 54)
  })

  // stopka
  g.fillStyle = 'rgba(247,245,240,0.12)'
  g.fillRect(0, S - 150, S, 150)
  g.fillStyle = '#f7f5f0'
  g.font = `600 36px ${sans}`
  g.fillText(c.name || '', 90, S - 88)
  g.fillStyle = 'rgba(247,245,240,0.7)'
  g.font = `400 28px ${sans}`
  g.fillText([c.company, c.phone || c.email].filter(Boolean).join(' · '), 90, S - 45)
}

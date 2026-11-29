import { useEffect, useRef, useState } from 'react'
import { drawGraphic } from './lib/graphic'
import { DEFAULT_CRITERIA, MEDIA, sanitizePosts, templatePosts } from './lib/post'
import type { Audience, Criteria, Post } from './lib/post'

export default function App() {
  const [c, setC] = useState<Criteria>(DEFAULT_CRITERIA)
  const [posts, setPosts] = useState<Post[]>(() => templatePosts(DEFAULT_CRITERIA))
  const [active, setActive] = useState(0)
  const [state, setState] = useState<'idle' | 'loading' | 'ai' | 'template'>('idle')
  const [copied, setCopied] = useState<number | null>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  const set = (p: Partial<Criteria>) => setC((x) => ({ ...x, ...p }))
  const headline = posts[active]?.headline ?? ''

  useEffect(() => {
    if (!canvas.current) return
    const draw = () => drawGraphic(canvas.current!, c, headline)
    draw()
    document.fonts?.ready.then(draw)
  }, [c, headline])

  async function generate() {
    setState('loading')
    try {
      const ctrl = new AbortController()
      const t = setTimeout(() => ctrl.abort(), 30_000)
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...c, podpis: [c.name, c.role, c.company, c.email, c.phone && `tel. ${c.phone}`].filter(Boolean) }),
        signal: ctrl.signal,
      })
      clearTimeout(t)
      if (!res.ok) throw new Error()
      const p = sanitizePosts(await res.json())
      if (!p.length) throw new Error()
      setPosts(p)
      setState('ai')
    } catch {
      setPosts(templatePosts(c))
      setState('template')
    }
    setActive(0)
  }

  async function copy(i: number) {
    const p = posts[i]
    await navigator.clipboard.writeText(`${p.headline}\n\n${p.body}`)
    setCopied(i)
    setTimeout(() => setCopied(null), 1500)
  }

  function download() {
    const a = document.createElement('a')
    a.download = `off-market-${c.city.toLowerCase().replace(/\s+/g, '-')}.png`
    a.href = canvas.current!.toDataURL('image/png')
    a.click()
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
      <header className="flex items-center justify-between py-6">
        <div className="flex items-center gap-2.5">
          <img src="/favicon.svg" alt="" className="h-7 w-7" />
          <span className="font-serif text-lg font-semibold tracking-tight">Off-Market Post</span>
        </div>
        <a href="https://github.com/WBQ07/off-market-post" className="rounded-full border border-ink/15 px-3 py-1 text-xs text-ink/60 transition hover:border-ink/40 hover:text-ink">
          Kod na GitHubie
        </a>
      </header>

      <section className="pt-6 pb-8 sm:pt-10">
        <p className="mb-3 font-mono text-[11px] tracking-[0.2em] text-gold uppercase">Pozyskiwanie gruntów poza portalami</p>
        <h1 className="max-w-3xl font-serif text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl">
          Najlepsza działka nie wisi na Otodomie.
        </h1>
        <p className="mt-4 max-w-2xl text-base text-ink/65">
          Wpisz, czego szuka Twój klient. AI napisze trzy wersje posta do grup na Facebooku, osobno dla pośredników i dla
          właścicieli, a obok dostaniesz gotową grafikę 1080×1080.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="card space-y-4">
          <div>
            <span className="label">Do kogo piszesz</span>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-sand p-1">
              {(
                [
                  ['posrednicy', 'Grupy pośredników'],
                  ['wlasciciele', 'Właściciele działek'],
                ] as [Audience, string][]
              ).map(([v, l]) => (
                <button key={v} onClick={() => set({ audience: v })} className={`rounded-lg px-2 py-2 text-sm transition ${c.audience === v ? 'bg-white font-medium shadow-sm' : 'text-ink/60 hover:text-ink'}`}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Text l="Miasto" v={c.city} on={(v) => set({ city: v })} />
            <NumF l="Promień (km)" v={c.radiusKm} on={(v) => set({ radiusKm: v ?? 0 })} />
            <label className="col-span-2 block">
              <span className="label">Czego szukasz</span>
              <input value={c.what} maxLength={120} onChange={(e) => set({ what: e.target.value })} className="field" />
            </label>
            <NumF l="Powierzchnia od (m²)" v={c.areaMin} on={(v) => set({ areaMin: v })} />
            <NumF l="Powierzchnia do (m²)" v={c.areaMax} on={(v) => set({ areaMax: v })} />
            <NumF l="Budżet do (zł, opcjonalnie)" v={c.budgetMax} on={(v) => set({ budgetMax: v })} />
            <Text l="Dodatkowo" v={c.extra} on={(v) => set({ extra: v })} />
          </div>
          <div>
            <span className="label">Media</span>
            <div className="flex flex-wrap gap-2">
              {MEDIA.map((m) => {
                const on = c.media.includes(m)
                return (
                  <button
                    key={m}
                    onClick={() => set({ media: on ? c.media.filter((x) => x !== m) : [...c.media, m] })}
                    className={`rounded-full border px-3 py-1.5 text-xs transition ${on ? 'border-navy bg-navy text-paper' : 'border-ink/15 text-ink/55'}`}
                  >
                    {on ? '✓ ' : ''}
                    {m}
                  </button>
                )
              })}
            </div>
          </div>
          <details>
            <summary className="cursor-pointer text-sm text-ink/60 select-none">Podpis</summary>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Text l="Imię i nazwisko" v={c.name} on={(v) => set({ name: v })} />
              <Text l="Stanowisko" v={c.role} on={(v) => set({ role: v })} />
              <Text l="Firma" v={c.company} on={(v) => set({ company: v })} />
              <Text l="E-mail" v={c.email} on={(v) => set({ email: v })} />
              <Text l="Telefon" v={c.phone} on={(v) => set({ phone: v })} />
            </div>
          </details>
          <button
            onClick={generate}
            disabled={state === 'loading'}
            className="w-full rounded-full bg-navy px-5 py-3 text-sm font-medium text-paper transition hover:bg-teal disabled:opacity-50"
          >
            {state === 'loading' ? 'Gemini pisze…' : 'Napisz posty (AI)'}
          </button>
          {state === 'template' && <p className="text-xs text-ink/50">AI niedostępne, użyto szablonów.</p>}
        </div>

        <div className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <div className="card">
            <canvas ref={canvas} className="aspect-square w-full rounded-xl" aria-label="Podgląd grafiki do posta" />
            <button onClick={download} className="mt-3 rounded-full border border-ink/20 px-4 py-2 text-sm transition hover:border-ink">
              Pobierz grafikę PNG
            </button>
          </div>
          <div className="space-y-3">
            {posts.map((p, i) => (
              <div key={i} onClick={() => setActive(i)} className={`card cursor-pointer transition ${i === active ? 'ring-2 ring-gold' : 'hover:border-ink/25'}`}>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] tracking-widest text-gold uppercase">{p.label}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      copy(i)
                    }}
                    className="rounded-full border border-ink/15 px-3 py-1 text-xs hover:border-ink"
                  >
                    {copied === i ? 'Skopiowano' : 'Kopiuj'}
                  </button>
                </div>
                <p className="font-semibold">{p.headline}</p>
                <p className="mt-2 text-sm whitespace-pre-line text-ink/75">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <footer className="mt-16 border-t border-ink/10 pt-6 text-xs text-ink/45">
        Kliknij wersję posta, żeby jej nagłówek trafił na grafikę. Dane nie są nigdzie zapisywane.
      </footer>
    </div>
  )
}

function Text({ l, v, on }: { l: string; v: string; on: (v: string) => void }) {
  return (
    <label className="block">
      <span className="label">{l}</span>
      <input value={v} maxLength={80} onChange={(e) => on(e.target.value)} className="field" />
    </label>
  )
}

function NumF({ l, v, on }: { l: string; v: number | null; on: (v: number | null) => void }) {
  return (
    <label className="block">
      <span className="label">{l}</span>
      <input
        type="number"
        min={0}
        value={v ?? ''}
        onChange={(e) => {
          const n = e.target.value === '' ? null : Number(e.target.value)
          on(n != null && Number.isFinite(n) && n >= 0 ? n : null)
        }}
        className="field"
      />
    </label>
  )
}

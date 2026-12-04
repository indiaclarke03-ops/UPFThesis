/**
 * The loop hub: after the four findings, the whole argument as one circle with
 * public money on both sides. Each part of the circle is a door: clicking it
 * zooms into that part and opens the acts (charts and evidence) behind it.
 * "Zoom out" reverses the zoom and returns to the circle.
 */
import { motion as m } from 'framer-motion'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { SiteData } from '../lib/data'
import { pct, usdBn } from '../lib/format'
import { useReducedMotion } from '../lib/hooks'
import './loophub.css'

export type PartId = 'lenders' | 'firms' | 'regulate' | 'push' | 'again' | 'centre'

interface Part {
  id: PartId
  n: string
  title: string
  short: string
  acts: string[]
  /** angle on the ring in degrees (screen coordinates: 0 = right, 90 = down) */
  deg: number
  tone: { bg: string; edge: string; ink: string }
  teaser: (d: SiteData) => ReactNode
}

const MONEY = { bg: '#F3E4D8', edge: '#B05A2B', ink: '#7A3A17' }
export const PARTS: Part[] = [
  {
    id: 'lenders',
    n: '1',
    title: 'Public lenders fund UPF makers',
    short: 'Lenders fund',
    acts: ['act-1', 'act-2'],
    deg: 180,
    tone: MONEY,
    teaser: (d) => <>At least {usdBn(d.results.computed.t1_core_usd_m)} from the IFC, EBRD, EIB and IDB Invest, 2010–2025. Most of it is hard to see.</>,
  },
  {
    id: 'firms',
    n: '2',
    title: 'Firms expand',
    short: 'Firms expand',
    acts: ['act-6'],
    deg: 270,
    tone: { bg: '#FFFDF9', edge: '#14213D', ink: '#14213D' },
    teaser: (d) => <>{d.results.computed.n_parent_groups} parent groups funded, many of them national champions. Up close: Turkey and Mexico.</>,
  },
  {
    id: 'regulate',
    n: '3',
    title: 'Governments regulate',
    short: 'Governments regulate',
    acts: ['act-4'],
    deg: 0,
    tone: { bg: '#E3F1EF', edge: '#0F6E6E', ink: '#0B5454' },
    teaser: (d) => {
      const ci = d.results.h3_did_main.ci
      return (
        <>
          Taxes, warning labels, marketing limits. No clear change in lending after binding rules (95% CI −{Math.abs(ci[0]).toFixed(2)} to +{ci[1].toFixed(2)}).
        </>
      )
    },
  },
  {
    id: 'push',
    n: '4',
    title: 'Industry pushes back',
    short: 'Industry pushes back',
    acts: ['act-5'],
    deg: 60,
    tone: { bg: '#F6E3DF', edge: '#A4483A', ink: '#7E2F24' },
    teaser: (d) => (
      <>
        {pct(d.results.computed.coi_share)} went to groups with evidence of lobbying or litigation against health rules ({pct(d.results.computed.coi_share_cc_own)} if Coca-Cola
        bottlers are graded on their own).
      </>
    ),
  },
  {
    id: 'again',
    n: '5',
    title: 'Lending continues',
    short: 'Lending continues',
    acts: ['act-3'],
    deg: 120,
    tone: MONEY,
    teaser: () => <>0 of 10 lender exclusion lists screen out ultra-processed food. All 10 exclude tobacco.</>,
  },
  {
    id: 'centre',
    n: '◎',
    title: 'Public money on both sides',
    short: 'What it means',
    acts: ['act-7'],
    deg: 0,
    tone: { bg: '#14213D', edge: '#14213D', ink: '#F7F5F1' },
    teaser: () => <>It supports the firms whose growth creates the need for regulation, and whose resources are used to challenge it.</>,
  },
]
export const partById = (id: PartId) => PARTS.find((p) => p.id === id)!
export const partOfAct = (act: string): PartId | null => PARTS.find((p) => p.acts.includes(act))?.id ?? null

/** Ring geometry for a stage of W×H units (the stage keeps that aspect ratio). */
function useGeom() {
  const small = useMedia('(max-width: 640px)')
  // short laptop windows: cards show titles only, the detail goes in a line below
  const compact = useMedia('(max-width: 640px), (max-height: 820px)')
  const g = small ? { W: 100, H: 128, rx: 33, ry: 46 } : { W: 160, H: 90, rx: 58, ry: 32 }
  const at = (deg: number) => {
    const a = (deg * Math.PI) / 180
    return { x: g.W / 2 + g.rx * Math.cos(a), y: g.H / 2 + g.ry * Math.sin(a) }
  }
  return { ...g, small, compact, at }
}
function useMedia(q: string) {
  const [on, setOn] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const f = () => setOn(mq.matches)
    f()
    mq.addEventListener('change', f)
    return () => mq.removeEventListener('change', f)
  }, [q])
  return on
}

export function LoopHub({ data, from, onOpen, onReadAll }: { data: SiteData; from: PartId | null; onOpen: (id: PartId) => void; onReadAll: () => void }) {
  const reduce = useReducedMotion()
  const G = useGeom()
  const ring = PARTS.filter((p) => p.id !== 'centre')
  const [zoom, setZoom] = useState<PartId | null>(null)
  const [hover, setHover] = useState<PartId | null>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const btns = useRef(new Map<PartId, HTMLButtonElement>())

  const origin = (id: PartId | null) => {
    if (!id || id === 'centre') return '50% 50%'
    const p = G.at(partById(id).deg)
    return `${(p.x / G.W) * 100}% ${(p.y / G.H) * 100}%`
  }
  // Coming back from a chapter: land on the circle and return focus to the part.
  useLayoutEffect(() => {
    if (!from) return
    const el = sectionRef.current
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 56, behavior: 'auto' })
    btns.current.get(from)?.focus({ preventScroll: true })
  }, [from])

  const open = (id: PartId) => {
    if (zoom) return
    if (reduce) return onOpen(id)
    setZoom(id)
  }

  // arcs between consecutive ring parts, each ending in an arrow just before the next card
  const arcs = ring.map((p, i) => {
    const q = ring[(i + 1) % ring.length]
    let a0 = p.deg
    let a1 = q.deg
    if (a1 <= a0) a1 += 360
    const pad = G.small ? 17 : 15
    const s = G.at(a0 + pad)
    const e = G.at(a1 - pad)
    const large = a1 - a0 - 2 * pad > 180 ? 1 : 0
    return { id: p.id, d: `M${s.x},${s.y} A${G.rx},${G.ry} 0 ${large} 1 ${e.x},${e.y}` }
  })
  const focusPart = hover ?? null

  return (
    <section ref={sectionRef} className="hub" id="loop" aria-labelledby="hub-title">
      <div className="hub-inner">
        <div className="hub-head">
          <span className="hub-kicker">How it fits together</span>
          <h2 id="hub-title" className="hub-title">One loop, public money on both sides</h2>
          <p className="hub-lede">Click a part of the circle to zoom into its charts and evidence, then zoom back out.</p>
        </div>

        <m.div
          className="hub-stage"
          style={{ aspectRatio: `${G.W} / ${G.H}`, transformOrigin: origin(zoom ?? from) }}
          initial={from && !reduce ? { scale: 2.6, opacity: 0 } : false}
          animate={zoom ? { scale: 2.8, opacity: 0 } : { scale: 1, opacity: 1 }}
          transition={{ duration: zoom ? 0.65 : 0.55, ease: [0.4, 0, 0.2, 1] }}
          onAnimationComplete={() => zoom && onOpen(zoom)}
        >
          <svg className="hub-svg" viewBox={`0 0 ${G.W} ${G.H}`} aria-hidden="true">
            <defs>
              <marker id="hub-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto">
                <path d="M0,0 L10,5 L0,10 z" fill="#B05A2B" />
              </marker>
            </defs>
            <ellipse cx={G.W / 2} cy={G.H / 2} rx={G.rx} ry={G.ry} className="hub-track" />
            {arcs.map((a, i) => (
              <m.path
                key={a.id}
                d={a.d}
                className={`hub-arc ${focusPart === a.id ? 'is-on' : ''}`}
                markerEnd="url(#hub-arrow)"
                initial={reduce || from ? false : { pathLength: 0, opacity: 0 }}
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.45, delay: 0.2 + i * 0.25 }}
              />
            ))}
            {/* the two sides: dashed leaders from the side captions to parts 1 and 3 */}
            {!G.small &&
              (['lenders', 'regulate'] as PartId[]).map((id) => {
                const p = G.at(partById(id).deg)
                return <path key={id} d={`M${p.x},${G.H * 0.19} L${p.x},${p.y - (G.compact ? 8 : 13)}`} className="hub-lead" />
              })}
          </svg>

          <div className="hub-side hub-side-l">
            <span className="hub-side-k">Public money · side 1</span>
            Governments’ development banks finance UPF makers
          </div>
          <div className="hub-side hub-side-r">
            <span className="hub-side-k">Public money · side 2</span>
            The same governments regulate those firms
          </div>

          {ring.map((p) => {
            const pos = G.at(p.deg)
            return (
              <button
                key={p.id}
                ref={(el) => {
                  if (el) btns.current.set(p.id, el)
                }}
                type="button"
                className={`hub-node ${zoom === p.id ? 'is-zoom' : ''}`}
                style={{ left: `${(pos.x / G.W) * 100}%`, top: `${(pos.y / G.H) * 100}%`, background: p.tone.bg, borderColor: p.tone.edge }}
                onClick={() => open(p.id)}
                onMouseEnter={() => setHover(p.id)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(p.id)}
                onBlur={() => setHover(null)}
              >
                <span className="hub-n" style={{ background: p.tone.edge }} aria-hidden="true">
                  {p.n}
                </span>
                <strong style={{ color: p.tone.ink }}>{G.small ? p.short : p.title}</strong>
                {!G.compact && <span className="hub-teaser">{p.teaser(data)}</span>}
                <span className="hub-zoom">
                  Zoom in <span className="hub-zoom-i" aria-hidden="true">⊕</span>
                </span>
              </button>
            )
          })}

          <button
            type="button"
            className={`hub-centre ${zoom === 'centre' ? 'is-zoom' : ''}`}
            ref={(el) => {
              if (el) btns.current.set('centre', el)
            }}
            onClick={() => open('centre')}
            onMouseEnter={() => setHover('centre')}
            onMouseLeave={() => setHover(null)}
          >
            <span className="hub-centre-t">Public money on both sides</span>
            {!G.compact && <span className="hub-centre-b">{partById('centre').teaser(data)}</span>}
            <span className="hub-zoom">
              What it means <span className="hub-zoom-i" aria-hidden="true">⊕</span>
            </span>
          </button>
        </m.div>

        {G.compact && (
          <p className="hub-small-note" aria-live="polite">
            {focusPart ? partById(focusPart).teaser(data) : G.small ? 'Tap a part of the circle to zoom in.' : 'Point at a part of the circle for a preview; click to zoom in.'}
          </p>
        )}

        <div className="hub-foot">
          <button type="button" className="hub-readall" onClick={onReadAll}>
            Or read the whole story start to finish <span aria-hidden="true">↓</span>
          </button>
        </div>
      </div>
    </section>
  )
}

/** Mini ring used as navigation inside a chapter. */
function MiniRing({ current, onGo }: { current: PartId; onGo: (id: PartId) => void }) {
  const ring = PARTS.filter((p) => p.id !== 'centre')
  const at = (deg: number) => ({ x: 50 + 34 * Math.cos((deg * Math.PI) / 180), y: 50 + 34 * Math.sin((deg * Math.PI) / 180) })
  return (
    <div className="hub-mini" role="group" aria-label="Parts of the loop">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx={50} cy={50} r={34} className="hub-mini-track" />
      </svg>
      {[...ring, partById('centre')].map((p) => {
        const pos = p.id === 'centre' ? { x: 50, y: 50 } : at(p.deg)
        const on = p.id === current
        return (
          <button
            key={p.id}
            type="button"
            className={`hub-mini-dot ${on ? 'is-on' : ''}`}
            style={{ left: `${pos.x}%`, top: `${pos.y}%`, background: on ? p.tone.edge : '#fff', borderColor: p.tone.edge, color: on ? '#fff' : p.tone.edge }}
            onClick={() => onGo(p.id)}
            aria-current={on ? 'step' : undefined}
            title={p.title}
          >
            <span aria-hidden="true">{p.n}</span>
            <span className="sr-only">{`${p.id === 'centre' ? 'Centre' : `Part ${p.n}`}: ${p.title}`}</span>
          </button>
        )
      })}
    </div>
  )
}

const ORDER: PartId[] = ['lenders', 'firms', 'regulate', 'push', 'again', 'centre']

export function ChapterHead({ data, id, onOut, onGo }: { data: SiteData; id: PartId; onOut: () => void; onGo: (id: PartId) => void }) {
  const p = partById(id)
  const reduce = useReducedMotion()
  const h = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    h.current?.focus({ preventScroll: true })
  }, [id])
  return (
    <m.section
      key={id}
      className={`chap ${id === 'centre' ? 'is-dark' : ''}`}
      id="chapter"
      aria-labelledby="chap-title"
      style={{ ['--chap-edge' as string]: p.tone.edge, ['--chap-bg' as string]: p.tone.bg }}
      initial={reduce ? false : { opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
    >
      <div className="chap-inner">
        <div>
          <button type="button" className="chap-out" onClick={onOut}>
            <span aria-hidden="true">⊖</span> Zoom out to the whole loop
          </button>
          <div className="chap-kicker">{id === 'centre' ? 'The centre of the loop' : `Part ${p.n} of 5 in the loop`}</div>
          <h2 id="chap-title" className="chap-title" tabIndex={-1} ref={h}>
            {p.title}
          </h2>
          <p className="chap-teaser">{p.teaser(data)}</p>
        </div>
        <MiniRing current={id} onGo={onGo} />
      </div>
    </m.section>
  )
}

export function ChapterEnd({ id, onOut, onGo }: { id: PartId; onOut: () => void; onGo: (id: PartId) => void }) {
  const i = ORDER.indexOf(id)
  const next = ORDER[i + 1] ? partById(ORDER[i + 1]) : null
  const prev = i > 0 ? partById(ORDER[i - 1]) : null
  return (
    <nav className="chap-end" aria-label="Move around the loop">
      {prev ? (
        <button type="button" className="chap-step" onClick={() => onGo(prev.id)}>
          <span className="chap-step-k">← Previous</span>
          {prev.title}
        </button>
      ) : (
        <span />
      )}
      <button type="button" className="chap-out chap-out-big" onClick={onOut}>
        <span aria-hidden="true">⊖</span> Zoom out to the loop
      </button>
      {next ? (
        <button type="button" className="chap-step chap-step-next" onClick={() => onGo(next.id)}>
          <span className="chap-step-k">{next.id === 'centre' ? 'Finally →' : 'Next →'}</span>
          {next.id === 'centre' ? 'What it means' : next.title}
        </button>
      ) : (
        <span />
      )}
    </nav>
  )
}

/** Always-available way out while reading a chapter. */
export function ZoomDock({ id, onOut }: { id: PartId; onOut: () => void }) {
  const p = partById(id)
  return (
    <button type="button" className="hub-dock" onClick={onOut} style={{ borderColor: p.tone.edge }}>
      <span aria-hidden="true">⊖</span>
      <span className="hub-dock-t">
        Zoom out <span className="hub-dock-p">· {id === 'centre' ? 'Centre' : `Part ${p.n}`}</span>
      </span>
    </button>
  )
}

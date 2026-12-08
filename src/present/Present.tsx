/**
 * Present: the thesis as a full-screen slide deck.
 * Title (map) → what I tested → research design → the loop. Each part of the
 * loop opens its own slide and returns to the loop; then limitations and
 * future research. Slides are laid out on a fixed 1600×900 canvas scaled to
 * the screen, so they look the same on any projector.
 *
 * Keys: → / Space / PageDown next, ← / PageUp back, Esc back to the loop, F full screen.
 * On the loop, → opens the next part not yet shown; once all are shown, → goes on.
 */
import { AnimatePresence, motion as m } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useData, type SiteData } from '../lib/data'
import { useReducedMotion, useSize } from '../lib/hooks'
import './present.css'
import {
  AgainSlide,
  CentreSlide,
  CloseSlide,
  DesignSlide,
  FirmsSlide,
  LendersSlide,
  LOOP,
  MAIN,
  ORDER,
  partTitle,
  PushSlide,
  QuestionSlide,
  RegulateSlide,
  TitleSlide,
  type PartId,
  type SlideId,
} from './slides'

const W = 1600
const H = 900
const ALL: SlideId[] = ['title', 'question', 'design', 'loop', ...ORDER, 'close']
const isPart = (s: SlideId): s is PartId => (ORDER as string[]).includes(s)

/* ring geometry on the canvas */
const CX = 800
const CY = 520
const RX = 520
const RY = 255
const at = (deg: number) => ({ x: CX + RX * Math.cos((deg * Math.PI) / 180), y: CY + RY * Math.sin((deg * Math.PI) / 180) })
const originOf = (id: PartId | null) => {
  if (!id || id === 'centre') return `${(CX / W) * 100}% ${(CY / H) * 100}%`
  const p = at(LOOP.find((x) => x.id === id)!.deg)
  return `${(p.x / W) * 100}% ${(p.y / H) * 100}%`
}

function LoopSlide({ data, seen, from, onOpen }: { data: SiteData; seen: Set<PartId>; from: PartId | null; onOpen: (id: PartId) => void }) {
  const reduce = useReducedMotion()
  const btns = useRef(new Map<PartId, HTMLButtonElement>())
  useEffect(() => {
    if (from) btns.current.get(from)?.focus({ preventScroll: true })
  }, [from])
  const arcs = LOOP.map((p, i) => {
    const q = LOOP[(i + 1) % LOOP.length]
    const a0 = p.deg
    let a1 = q.deg
    if (a1 <= a0) a1 += 360
    const pad = 19
    const s = at(a0 + pad)
    const e = at(a1 - pad)
    return { id: p.id, d: `M${s.x},${s.y} A${RX},${RY} 0 0 1 ${e.x},${e.y}` }
  })
  const next = ORDER.find((id) => !seen.has(id))
  return (
    <div className="pv-slide pv-dark pv-loop">
      <header className="pv-head pv-loop-head">
        <span className="pv-kicker">What I found · click any part</span>
        <h2 className="pv-h" tabIndex={-1} data-slide-h>
          A reinforcing loop, with public money on both sides
        </h2>
      </header>
      <svg className="pv-loop-svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <defs>
          <marker id="pv-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill="#E9B48F" />
          </marker>
        </defs>
        <ellipse cx={CX} cy={CY} rx={RX} ry={RY} fill="none" stroke="rgba(233,228,218,0.08)" strokeWidth={30} />
        {arcs.map((a, i) => (
          <m.path
            key={a.id}
            d={a.d}
            fill="none"
            stroke="#E9B48F"
            strokeWidth={3}
            markerEnd="url(#pv-arrow)"
            initial={reduce || from ? false : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.9 }}
            transition={{ duration: 0.5, delay: 0.25 + i * 0.22 }}
          />
        ))}
      </svg>
      <div className="pv-side pv-side-l">
        <span>Public money · side 1</span>Governments’ development banks finance UPF makers
      </div>
      <div className="pv-side pv-side-r">
        <span>Public money · side 2</span>The same governments regulate those firms
      </div>
      {LOOP.map((p) => {
        const pos = at(p.deg)
        const done = seen.has(p.id)
        return (
          <button
            key={p.id}
            ref={(el) => {
              if (el) btns.current.set(p.id, el)
            }}
            type="button"
            className={`pv-node ${done ? 'is-done' : ''} ${next === p.id ? 'is-next' : ''}`}
            style={{ left: pos.x, top: pos.y, borderColor: p.edge }}
            onClick={() => onOpen(p.id)}
          >
            <span className="pv-node-n" style={{ background: p.edge }} aria-hidden="true">
              {done ? '✓' : p.n}
            </span>
            <strong>{p.title}</strong>
            <span className="pv-node-s">{p.stat(data)}</span>
            <span className="pv-node-p">
              {p.part} <span aria-hidden="true">⊕</span>
            </span>
          </button>
        )
      })}
      <button
        type="button"
        ref={(el) => {
          if (el) btns.current.set('centre', el)
        }}
        className={`pv-hubc ${seen.has('centre') ? 'is-done' : ''} ${next === 'centre' ? 'is-next' : ''}`}
        style={{ left: CX, top: CY }}
        onClick={() => onOpen('centre')}
      >
        <strong>Public money on both sides</strong>
        <span>What it means {seen.has('centre') ? '✓' : '⊕'}</span>
      </button>
    </div>
  )
}

export default function Present() {
  const data = useData()
  const reduce = useReducedMotion()
  const nav = useNavigate()
  const { slide } = useParams()
  const cur: SlideId = ALL.includes(slide as SlideId) ? (slide as SlideId) : 'title'
  const [seen, setSeen] = useState<Set<PartId>>(() => new Set())
  const [from, setFrom] = useState<PartId | null>(null)
  const prev = useRef<SlideId>(cur)
  const stage = useRef<HTMLDivElement>(null)
  const root = useRef<HTMLDivElement>(null)

  // scale the 1600×900 canvas to fit the space between the top bar and the slide dots
  const [vpRef, vp] = useSize<HTMLElement>()
  const k = vp.width ? Math.min(vp.width / W, vp.height / H) : 0.5

  const go = useCallback((s: SlideId) => nav(`/present/${s}`, { replace: false }), [nav])
  useEffect(() => {
    const p = prev.current
    if (isPart(cur)) setSeen((x) => (x.has(cur) ? x : new Set(x).add(cur)))
    setFrom(cur === 'loop' && isPart(p) ? p : null)
    prev.current = cur
    // move focus to the new slide's heading for screen readers and keyboard users
    const t = setTimeout(() => {
      if (cur !== 'loop' || !isPart(p)) stage.current?.querySelector<HTMLElement>('[data-slide-h]')?.focus({ preventScroll: true })
    }, 60)
    return () => clearTimeout(t)
  }, [cur])

  const next = useCallback(() => {
    if (isPart(cur)) return go('loop')
    if (cur === 'loop') return go(ORDER.find((id) => !seen.has(id)) ?? 'close')
    const i = MAIN.findIndex((x) => x.id === cur)
    if (i < MAIN.length - 1) go(MAIN[i + 1].id)
  }, [cur, seen, go])
  const back = useCallback(() => {
    if (isPart(cur)) return go('loop')
    const i = MAIN.findIndex((x) => x.id === cur)
    if (i > 0) go(MAIN[i - 1].id)
  }, [cur, go])

  const [full, setFull] = useState(false)
  useEffect(() => {
    const on = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])
  const toggleFull = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else root.current?.requestFullscreen?.().catch(() => {})
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, select')) return
      if (['ArrowRight', 'PageDown'].includes(e.key) || (e.key === ' ' && !t.closest('button, a'))) {
        e.preventDefault()
        next()
      } else if (['ArrowLeft', 'PageUp'].includes(e.key)) {
        e.preventDefault()
        back()
      } else if (e.key === 'Escape' && isPart(cur)) go('loop')
      else if (e.key === 'f' || e.key === 'F') toggleFull()
      else if (e.key === 'Home') go('title')
      else if (e.key === 'End') go('close')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, back, go, cur, toggleFull])

  // swipe on touch screens
  const touch = useRef<number | null>(null)

  const body = useMemo((): ReactNode => {
    if (!data) return null
    switch (cur) {
      case 'title':
        return <TitleSlide data={data} />
      case 'question':
        return <QuestionSlide />
      case 'design':
        return <DesignSlide data={data} />
      case 'loop':
        return <LoopSlide data={data} seen={seen} from={from} onOpen={go} />
      case 'lenders':
        return <LendersSlide data={data} />
      case 'firms':
        return <FirmsSlide data={data} />
      case 'regulate':
        return <RegulateSlide data={data} />
      case 'push':
        return <PushSlide data={data} />
      case 'again':
        return <AgainSlide data={data} />
      case 'centre':
        return <CentreSlide data={data} />
      case 'close':
        return <CloseSlide />
    }
  }, [data, cur, seen, from, go])

  // zoom into a loop part from its node, and back out to it
  const part = isPart(cur) ? cur : null
  const zoomFrom = part ?? from
  const variants = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : part
      ? { initial: { opacity: 0, scale: 0.25 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.25 } }
      : cur === 'loop' && from
        ? { initial: { opacity: 0, scale: 2.4 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 2.4 } }
        : { initial: { opacity: 0, x: 40 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -40 } }

  const mainIdx = MAIN.findIndex((x) => x.id === (part ? 'loop' : cur))

  return (
    <div
      ref={root}
      className={`pv ${full ? 'is-full' : ''}`}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current == null) return
        const dx = e.changedTouches[0].clientX - touch.current
        touch.current = null
        if (Math.abs(dx) > 60) (dx < 0 ? next : back)()
      }}
    >
      <div className="pv-bar-top">
        <Link to="/" className="pv-exit">
          <span aria-hidden="true">←</span> Back to the site
        </Link>
        <div className="pv-crumb" aria-live="polite">
          {part ? (
            <>
              <button type="button" className="pv-crumb-loop" onClick={() => go('loop')}>
                The loop
              </button>{' '}
              / {partTitle(part)}
            </>
          ) : (
            MAIN[mainIdx]?.label
          )}
        </div>
        <button type="button" className="pv-fs" onClick={toggleFull}>
          {full ? 'Exit full screen' : 'Full screen (F)'}
        </button>
      </div>

      <main id="main" className="pv-viewport" ref={vpRef}>
        <div className="pv-canvas" ref={stage} style={{ width: W, height: H, transform: `scale(${k})` }}>
          {!data ? (
            <div className="pv-slide pv-dark" aria-busy="true" />
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              <m.section
                key={cur}
                className="pv-frame"
                aria-roledescription="slide"
                aria-label={part ? partTitle(part) : MAIN[mainIdx]?.label}
                style={{ transformOrigin: originOf(zoomFrom) }}
                {...variants}
                transition={{ duration: reduce ? 0.15 : part || from ? 0.5 : 0.35, ease: [0.4, 0, 0.2, 1] }}
              >
                {body}
                {part && (
                  <button type="button" className="pv-back" onClick={() => go('loop')}>
                    <span aria-hidden="true">⟲</span> Back to the loop
                  </button>
                )}
              </m.section>
            </AnimatePresence>
          )}
        </div>
      </main>

      <nav className="pv-nav" aria-label="Slides">
        <button type="button" className="pv-arrow" onClick={back} disabled={cur === 'title'} aria-label="Previous slide">
          ‹
        </button>
        <ol className="pv-dots">
          {MAIN.map((s, i) => (
            <li key={s.id}>
              <button type="button" className={`pv-dotbtn ${i === mainIdx ? 'is-on' : ''}`} aria-current={i === mainIdx ? 'step' : undefined} onClick={() => go(s.id)}>
                <span className="pv-dotbtn-i" aria-hidden="true" />
                <span className="pv-dotbtn-l">{s.label}</span>
              </button>
              {s.id === 'loop' && (
                <span className="pv-subdots" aria-hidden="true">
                  {ORDER.map((id) => (
                    <i key={id} className={`${seen.has(id) ? 'is-seen' : ''} ${cur === id ? 'is-on' : ''}`} />
                  ))}
                </span>
              )}
            </li>
          ))}
        </ol>
        <button type="button" className="pv-arrow" onClick={next} disabled={cur === 'close'} aria-label="Next slide">
          ›
        </button>
      </nav>
    </div>
  )
}

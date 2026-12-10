/**
 * Present: the thesis as one page of full-screen sections, inside the normal
 * site (same nav). Scroll, or use the arrow keys, and each section snaps into
 * place and fits on one screen. Order: title map → research question →
 * background → research design → the loop → its five parts and centre → limitations and future research.
 * Clicking a part of the loop scrolls to its section; each part has a button
 * back up to the loop. A side index jumps to any section.
 *
 * Each section is laid out once on a 1600×900 design grid and scaled to the
 * screen, so it fits a laptop or a projector without scrolling inside it.
 * Narrow or portrait screens get a plain stacked layout instead.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { useData } from '../lib/data'
import { useInView, useReducedMotion } from '../lib/hooks'
import './present.css'
import {
  AgainSlide,
  CentreSlide,
  CloseSlide,
  DesignSlide,
  FirmsSlide,
  GapSlide,
  LendersSlide,
  LoopSlide,
  MiniLoop,
  ORDER,
  PushSlide,
  QuestionSlide,
  REVEALS,
  RegulateSlide,
  TitleSlide,
  type PartId,
  type SlideId,
} from './slides'

const W = 1600
const H = 900
const NAV_H = 56

const SECTIONS: { id: SlideId; label: string; dark?: boolean }[] = [
  { id: 'title', label: 'Title', dark: true },
  { id: 'question', label: 'Research question' },
  { id: 'gap', label: 'Background' },
  { id: 'design', label: 'Research design' },
  { id: 'loop', label: 'The loop', dark: true },
  { id: 'lenders', label: '1 · Lenders fund' },
  { id: 'firms', label: '2 · Money concentrates' },
  { id: 'regulate', label: '3 · Governments regulate' },
  { id: 'push', label: '4 · Industry pushes back' },
  { id: 'again', label: '5 · Lending continues' },
  { id: 'centre', label: 'What it means', dark: true },
  { id: 'close', label: 'Limitations and future research' },
]
const isPart = (s: SlideId): s is PartId => (ORDER as string[]).includes(s)

function fitNow() {
  const w = window.innerWidth
  const h = window.innerHeight - NAV_H
  // stacked layout where a 16:9 grid would be too small to read
  const free = w < 900 || h < 460 || w / h < 1.15
  return { free, k: Math.min(w / W, h / H) }
}
function useFit() {
  const [fit, setFit] = useState(fitNow)
  useEffect(() => {
    const on = () => setFit(fitNow())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return fit
}

function Section({ id, label, dark, fit, children }: { id: SlideId; label: string; dark?: boolean; fit: { free: boolean; k: number }; children: ReactNode }) {
  // mount content as the section first comes into view, so its charts animate in then
  const [ref, seen] = useInView<HTMLElement>(0.25)
  return (
    <section ref={ref} id={`p-${id}`} className={`ps-sec ${dark ? 'ps-dark' : ''} ${fit.free ? 'is-free' : ''}`} aria-label={label} data-sec={id}>
      {fit.free ? (
        <div className="ps-free">{seen && children}</div>
      ) : (
        <div className="ps-canvas" style={{ width: W, height: H, transform: `translate(-50%, -50%) scale(${fit.k})` }}>
          {seen && children}
        </div>
      )}
    </section>
  )
}

export default function Present() {
  const data = useData()
  const reduce = useReducedMotion()
  const fit = useFit()
  const { slide } = useParams()
  const [active, setActive] = useState<SlideId>('title')
  const [shown, setShown] = useState<Set<PartId>>(() => new Set())

  // findings already revealed (see REVEALS in slides.tsx)
  const [opened, setOpened] = useState<Set<SlideId>>(() => new Set())
  const openedRef = useRef(opened)
  openedRef.current = opened
  const reveal = useCallback((id: SlideId, on = true) => {
    setOpened((s) => {
      const n = new Set(s)
      if (on) n.add(id)
      else n.delete(id)
      return n
    })
  }, [])

  // snap scrolling on this page only
  useEffect(() => {
    if (fit.free) return
    document.documentElement.classList.add('ps-snap')
    return () => document.documentElement.classList.remove('ps-snap')
  }, [fit.free])

  // where a jump is heading, so a key pressed mid-scroll acts on that section
  const heading = useRef<SlideId | null>(null)
  const go = useCallback(
    (id: SlideId) => {
      const el = document.getElementById(`p-${id}`)
      if (!el) return
      heading.current = id
      window.setTimeout(() => {
        if (heading.current === id) heading.current = null
      }, 1500)
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
      // move focus with the reader (keyboard and screen-reader users)
      window.setTimeout(() => el.querySelector<HTMLElement>('[data-slide-h]')?.focus({ preventScroll: true }), reduce ? 0 : 650)
    },
    [reduce],
  )

  // deep link: #/present/regulate opens on that section
  useEffect(() => {
    if (!data || !slide) return
    const t = window.setTimeout(() => document.getElementById(`p-${slide}`)?.scrollIntoView({ block: 'start' }), 50)
    return () => window.clearTimeout(t)
  }, [data, slide])

  // which section is on screen; a part counts as shown once it has been on screen for a moment
  useEffect(() => {
    if (!data) return
    const els = [...document.querySelectorAll<HTMLElement>('[data-sec]')]
    let timer = 0
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          const id = e.target.getAttribute('data-sec') as SlideId
          setActive(id)
          if (heading.current === id) heading.current = null
          window.clearTimeout(timer)
          if (isPart(id)) timer = window.setTimeout(() => setShown((s) => (s.has(id) ? s : new Set(s).add(id))), 700)
        }
      },
      { threshold: 0.6 },
    )
    els.forEach((el) => io.observe(el))
    return () => {
      io.disconnect()
      window.clearTimeout(timer)
    }
  }, [data, fit.free])

  // → / ← (and a clicker's PageDown / PageUp) reveal or hide a finding, then step through sections; Esc from a part goes back to the loop (↓ and Space scroll natively)
  const activeRef = useRef(active)
  activeRef.current = active
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, select, [role="tab"]')) return
      const id = heading.current ?? activeRef.current
      const i = SECTIONS.findIndex((s) => s.id === id)
      const fwd = e.key === 'ArrowRight' || e.key === 'PageDown'
      const back = e.key === 'ArrowLeft' || e.key === 'PageUp'
      if (fwd && REVEALS.includes(id) && !openedRef.current.has(id)) {
        e.preventDefault()
        reveal(id)
      } else if (back && openedRef.current.has(id)) {
        e.preventDefault()
        reveal(id, false)
      } else if (fwd && i < SECTIONS.length - 1) {
        e.preventDefault()
        go(SECTIONS[i + 1].id)
      } else if (back && i > 0) {
        e.preventDefault()
        go(SECTIONS[i - 1].id)
      } else if (e.key === 'Escape' && isPart(id)) go('loop')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, reveal])

  if (!data) return <div className="ps-sec ps-dark" aria-busy="true" />

  const body = (id: SlideId): ReactNode => {
    const step = { open: opened.has(id), onOpen: () => reveal(id) }
    switch (id) {
      case 'title':
        return <TitleSlide data={data} />
      case 'question':
        return <QuestionSlide />
      case 'gap':
        return <GapSlide />
      case 'design':
        return <DesignSlide />
      case 'loop':
        return <LoopSlide seen={shown} onOpen={go} />
      case 'lenders':
        return <LendersSlide data={data} {...step} />
      case 'firms':
        return <FirmsSlide data={data} {...step} />
      case 'regulate':
        return <RegulateSlide data={data} {...step} />
      case 'push':
        return <PushSlide data={data} {...step} />
      case 'again':
        return <AgainSlide data={data} {...step} />
      case 'centre':
        return <CentreSlide data={data} />
      case 'close':
        return <CloseSlide />
    }
  }

  return (
    <div className="ps">
      {SECTIONS.map((s) => (
        <Section key={s.id} id={s.id} label={s.label} dark={s.dark} fit={fit}>
          {body(s.id)}
          {isPart(s.id) && (
            <button type="button" className="pv-back" title="Back to the loop" onClick={() => go('loop')}>
              <MiniLoop part={s.id} />
              <span className="sr-only">Back to the loop</span>
            </button>
          )}
        </Section>
      ))}

      {!fit.free && (
        <nav className="ps-rail" aria-label="Sections">
          <ol>
            {SECTIONS.map((s) => (
              <li key={s.id} className={`${isPart(s.id) ? 'is-part' : ''} ${active === s.id ? 'is-on' : ''}`}>
                <button type="button" onClick={() => go(s.id)} aria-current={active === s.id ? 'step' : undefined}>
                  <span className="ps-rail-l">{s.label}</span>
                  <span className={`ps-rail-d ${isPart(s.id) && shown.has(s.id) ? 'is-shown' : ''}`} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ol>
        </nav>
      )}
    </div>
  )
}

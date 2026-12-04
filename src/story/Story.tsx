import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ComponentType } from 'react'
import { ACTS, ProgressRail } from '../components/Layout'
import { Skeleton } from '../components/ui'
import { useData, type SiteData } from '../lib/data'
import Act0Hero from './Act0Hero'
import { jumpToAct, Summary } from './a012_Summary'
import { FollowSection } from './FollowSection'
import { ChapterEnd, ChapterHead, LoopHub, partById, partOfAct, ZoomDock, type PartId } from './LoopHub'

// Acts 1–7 are split into their own chunks and mounted as the reader approaches,
// so the hero paints fast on phones. Deep links (#act-n) still work: the
// placeholder carries the act id and mounts immediately when targeted.
const LAZY: { id: string; C: React.LazyExoticComponent<ComponentType<{ data: SiteData }>> }[] = [
  { id: 'act-1', C: lazy(() => import('./Act1Context')) },
  { id: 'act-2', C: lazy(() => import('./Act2Scale')) },
  { id: 'act-3', C: lazy(() => import('./Act3BlindSpot')) },
  { id: 'act-4', C: lazy(() => import('./Act4Regulation')) },
  { id: 'act-5', C: lazy(() => import('./Act5Conflict')) },
  { id: 'act-6', C: lazy(() => import('./Act6Cases')) },
  { id: 'act-7', C: lazy(() => import('./Act7Close')) },
]

function Placeholder({ id }: { id: string }) {
  const title = ACTS.find((a) => a.id === id)?.title
  return (
    <section className="act" id={id} style={{ minHeight: '120vh' }} aria-busy="true">
      <div className="act-header">
        <span className="act-num">{title}</span>
        <Skeleton height={48} style={{ maxWidth: 420 }} />
      </div>
    </section>
  )
}

function LazyAct({ id, C, data, eager }: { id: string; C: (typeof LAZY)[number]['C']; data: SiteData; eager: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [show, setShow] = useState(eager || window.location.hash.includes(id))
  useEffect(() => {
    if (show) return
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setShow(true), { rootMargin: '150% 0px' })
    io.observe(el)
    // "Jump to act" requests mount every act up to the target so the layout is final before scrolling.
    const onJump = (e: Event) => {
      const target = LAZY.findIndex((a) => a.id === (e as CustomEvent<string>).detail)
      if (LAZY.findIndex((a) => a.id === id) <= target) setShow(true)
    }
    window.addEventListener('act-jump', onJump)
    return () => {
      io.disconnect()
      window.removeEventListener('act-jump', onJump)
    }
  }, [show, id])
  return (
    <div ref={ref}>
      {show ? (
        <Suspense fallback={<Placeholder id={id} />}>
          <C data={data} />
        </Suspense>
      ) : (
        <Placeholder id={id} />
      )}
    </div>
  )
}

/**
 * The story page: hero, the four findings, then the loop hub. Clicking a part
 * of the loop zooms into a chapter holding the acts behind it; "zoom out"
 * returns to the loop. Readers can also read every act in order.
 */
export default function Story() {
  const data = useData()
  const [part, setPart] = useState<PartId | null>(null)
  const [from, setFrom] = useState<PartId | null>(null)
  const [all, setAll] = useState(false)
  const allRef = useRef(all)
  allRef.current = all
  // Once the hero is up, warm the act chunks in idle time.
  const [warm, setWarm] = useState(false)
  useEffect(() => {
    if (!data) return
    const t = window.setTimeout(() => {
      Promise.all([import('./Act1Context'), import('./Act2Scale')]).then(() => setWarm(true))
    }, 1500)
    return () => window.clearTimeout(t)
  }, [data])
  // A jump to an act (deep link, findings card, other pages) opens the chapter that holds it.
  useEffect(() => {
    const on = (e: Event) => {
      if (allRef.current) return
      const p = partOfAct((e as CustomEvent<string>).detail)
      if (p) setPart(p)
    }
    window.addEventListener('act-jump', on)
    return () => window.removeEventListener('act-jump', on)
  }, [])
  // Deep links such as #/#act-4 (from Methods or a country page).
  useEffect(() => {
    if (!data) return
    const m = window.location.hash.match(/act-([1-7])/)
    if (m) jumpToAct(`act-${m[1]}`)
  }, [data])

  const open = useCallback((id: PartId) => {
    setFrom(null)
    setPart(id)
    requestAnimationFrame(() => {
      const el = document.getElementById('chapter')
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: 'auto' })
    })
  }, [])
  const out = useCallback(() => {
    setPart((p) => {
      setFrom(p)
      return null
    })
  }, [])
  const readAll = useCallback(() => {
    setAll(true)
    setPart(null)
    setFrom(null)
    requestAnimationFrame(() => jumpToAct('act-1'))
  }, [])

  if (!data)
    return (
      <div style={{ background: 'var(--night)', minHeight: '100vh', paddingTop: '30vh' }}>
        <div className="narrow">
          <Skeleton height={90} style={{ opacity: 0.15 }} />
        </div>
      </div>
    )
  const acts = part ? LAZY.filter((a) => partById(part).acts.includes(a.id)) : all ? LAZY : []
  return (
    <>
      {all && !part && <ProgressRail />}
      <Act0Hero data={data} />
      <Summary data={data} />
      {part ? <ChapterHead data={data} id={part} onOut={out} onGo={open} /> : <LoopHub data={data} from={from} onOpen={open} onReadAll={readAll} />}
      {!part && <FollowSection data={data} />}
      {acts.map((a, i) => (
        <LazyAct key={(part ?? 'all') + a.id} id={a.id} C={a.C} data={data} eager={!!part || (warm && i < 1)} />
      ))}
      {part && <ChapterEnd id={part} onOut={out} onGo={open} />}
      {part && <ZoomDock id={part} onOut={out} />}
    </>
  )
}

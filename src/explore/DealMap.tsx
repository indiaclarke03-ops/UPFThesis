/**
 * The home-page map, full width at the foot of the explorer: every deal in the
 * current view as a dot. Click (or Enter on) a dot for its coding card in a
 * floating panel; zoom with the buttons, pinch or ctrl/⌘ + scroll; full screen
 * on request.
 */
import { AnimatePresence, motion as m } from 'framer-motion'
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { money } from '../lib/aggregate'
import { countryName, type Deal, type SiteData } from '../lib/data'
import { usdM } from '../lib/format'
import { useReducedMotion } from '../lib/hooks'
import { gradeColor, gradeLabel, LENDERS, lenderColor } from '../lib/tokens'
import { DealCard } from './DealDrawer'

const HeroMap = lazy(() => import('../charts/a012_HeroMap').then((x) => ({ default: x.HeroMap })))

type ColourBy = 'money' | 'lender' | 'grade'

export function DealMap({ data, deals, scope }: { data: SiteData; deals: Deal[]; scope: 't1' | 'food' }) {
  const reduce = useReducedMotion()
  const box = useRef<HTMLElement>(null)
  const panel = useRef<HTMLElement>(null)
  const [sel, setSel] = useState<Deal | null>(null)
  const [by, setBy] = useState<ColourBy>('money')
  const [full, setFull] = useState(false)

  const value = useCallback((d: Deal) => (scope === 't1' ? d.t1 || d.sc_t1 || 0 : d.food || 0), [scope])
  const fill = useMemo(() => {
    if (by === 'lender') return (d: Deal) => lenderColor[d.lender]
    if (by === 'grade')
      return (d: Deal) => {
        const g = d.parent ? data.firmByParent.get(d.parent)?.grade : undefined
        return g == null ? '#7D8597' : gradeColor[g]
      }
    return undefined
  }, [by, data.firmByParent])

  // the selected deal leaves the map if the filters drop it
  useEffect(() => {
    if (sel && !deals.some((d) => d.id === sel.id)) setSel(null)
  }, [deals, sel])

  // full screen (falls back to a fixed overlay where the API is missing, e.g. iPhone Safari)
  useEffect(() => {
    const on = () => setFull(document.fullscreenElement === box.current)
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])
  const [overlay, setOverlay] = useState(false)
  const toggleFull = () => {
    const el = box.current
    if (!el) return
    if (full) return void document.exitFullscreen()
    if (overlay) return setOverlay(false)
    if (el.requestFullscreen) el.requestFullscreen().catch(() => setOverlay(true))
    else setOverlay(true)
  }
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (sel) setSel(null)
      else if (overlay) setOverlay(false)
    }
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [sel, overlay])
  useEffect(() => {
    if (sel) panel.current?.focus({ preventScroll: true })
  }, [sel])

  // the explorer's sticky filter bar sits over the top of the map: start overlays below it
  const [barH, setBarH] = useState(0)
  useEffect(() => {
    const bar = document.querySelector<HTMLElement>('.fbar')
    if (!bar) return
    const ro = new ResizeObserver(() => setBarH(getComputedStyle(bar).position === 'sticky' ? bar.offsetHeight : 0))
    ro.observe(bar)
    return () => ro.disconnect()
  }, [])
  const top = full || overlay ? 0 : barH

  const here = sel ? deals.filter((d) => d.id !== sel.id && (sel.iso3 ? d.iso3 === sel.iso3 : d.country === sel.country)).sort((a, b) => value(b) - value(a)) : []
  // headline total: core money only, as everywhere else on the site
  const total = deals.reduce((s, d) => s + money(d, scope), 0)

  return (
    <section ref={box} className={`dm ${full || overlay ? 'is-full' : ''} ${overlay ? 'is-overlay' : ''}`} aria-labelledby="dm-title" style={{ ['--dm-top' as string]: `${top}px` }}>
      <div className="dm-head">
        <div className="dm-head-t">
        <h2 id="dm-title">The map</h2>
        <p>
          {deals.length.toLocaleString('en-US')} deals in this view, {usdM(total)} of core {scope === 't1' ? 'Tier 1' : 'food-manufacturing'} money. The filters above apply. Click a dot for its details.
        </p>
        </div>
        <div className="dm-tools">
          <div className="dm-seg" role="group" aria-label="Colour dots by">
            {(
              [
                ['money', 'Money'],
                ['lender', 'Lender'],
                ['grade', 'COI grade'],
              ] as const
            ).map(([k, l]) => (
              <button key={k} type="button" aria-pressed={by === k} onClick={() => setBy(k)}>
                {l}
              </button>
            ))}
          </div>
          <button type="button" className="dm-full" onClick={toggleFull}>
            {full || overlay ? '✕ Exit full screen' : '⛶ Full screen'}
          </button>
        </div>
        {(
          <div className="dm-key" role="note" aria-label="Map key">
            <span>
              <svg width="30" height="16" aria-hidden="true" style={{ flex: 'none' }}>
                <circle cx="5" cy="11" r="3.5" fill="#DC7638" />
                <circle cx="20" cy="8" r="7" fill="#DC7638" />
              </svg>
              One dot = one deal; size = money committed
            </span>
            <span>
              <svg width="16" height="16" aria-hidden="true" style={{ flex: 'none' }}>
                <circle cx="8" cy="8" r="6" fill="none" stroke="#F0C7A6" strokeWidth="1.4" strokeDasharray="3 2.5" />
              </svg>
              Regional or multi-country deal
            </span>
            {by === 'money' ? null : by === 'lender'
              ? LENDERS.map((l) => (
                  <span key={l}>
                    <i style={{ background: lenderColor[l] }} />
                    {l}
                  </span>
                ))
              : [0, 1, 2, 3].map((g) => (
                  <span key={g}>
                    <i style={{ background: gradeColor[g] }} />
                    {g}: {gradeLabel[g]}
                  </span>
                ))}
            {by === 'grade' && (
              <span>
                <i style={{ background: '#7D8597' }} />
                not graded
              </span>
            )}
          </div>
        )}
      </div>

      <div className="dm-stage">
      <Suspense fallback={null}>
        <HeroMap data={data} deals={deals} value={value} fill={fill} onSelect={setSel} selectedId={sel?.id ?? null} zoomable className="dm-map" />
      </Suspense>
      <p className="dm-hint">
        <span className="dm-hint-wide">Zoom with + / −, a pinch, or Ctrl/⌘ + scroll. Drag to pan.</span>
        <span className="dm-hint-phone">Drag sideways for the Americas and Asia.</span>
      </p>

      <AnimatePresence>
        {sel && (
          <m.aside
            key="panel"
            ref={panel}
            tabIndex={-1}
            className="dm-panel"
            aria-label={`Deal details: ${sel.company}`}
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: 40 }}
            transition={{ duration: 0.3, ease: [0.22, 0.61, 0.36, 1] }}
          >
            <button type="button" className="drawer-close dm-close" onClick={() => setSel(null)} aria-label="Close deal details">
              ×
            </button>
            <div className="dm-card">
              <DealCard data={data} d={sel} />
            </div>
            {here.length > 0 && (
              <div className="dm-here">
                <div className="card-k">
                  Other deals in {sel.iso3 ? countryName(data.countryByIso.get(sel.iso3)?.name ?? sel.country) : sel.country} in this view ({here.length})
                </div>
                <ul>
                  {here.slice(0, 12).map((d) => (
                    <li key={d.id}>
                      <button type="button" onClick={() => setSel(d)}>
                        <span>{d.company}</span>
                        <span className="dm-here-m">
                          {d.lender} {d.year} · {usdM(value(d))}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                {here.length > 12 && <p className="small muted">…and {here.length - 12} more: filter by this country above to see them all.</p>}
              </div>
            )}
          </m.aside>
        )}
      </AnimatePresence>
      </div>
    </section>
  )
}

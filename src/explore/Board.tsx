/**
 * The answer board: everything a question needs, on one screen directly under
 * the search box. Left: the answer, the headline numbers and close questions.
 * Right: one chart panel with tabs; asking a question opens the most relevant
 * chart, and every other chart is one click away.
 */
import { AnimatePresence, motion as m } from 'framer-motion'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { LenderStream } from '../charts/LenderStream'
import { FollowTheMoney } from '../charts/Sankey'
import { Toggle } from '../components/ui'
import { DEFAULT_FILTERS, filterDeals, type Filters, type kpis } from '../lib/aggregate'
import type { Deal, SiteData } from '../lib/data'
import { useReducedMotion, useSize } from '../lib/hooks'
import type { Lender } from '../lib/tokens'
import type { AskResult } from './ask'
import type { BankQ } from './askBank'
import { MapView } from './MapView'
import { GradeKey, Kpis, ParentBars, RegKey, RegStrip } from './views'

export type Tab = 'map' | 'who' | 'time' | 'law' | 'flow'
export const TABS: { id: Tab; label: string; title: string }[] = [
  { id: 'map', label: 'Where', title: 'Where the money goes' },
  { id: 'who', label: 'Who gets it', title: 'Who gets it' },
  { id: 'time', label: 'Over time', title: 'When, and from whom' },
  { id: 'law', label: 'Under the law', title: 'Lending under the law' },
  { id: 'flow', label: 'Follow the money', title: 'Follow the money' },
]

/** Which chart best shows the answer to a question. */
export function tabFor(q: BankQ, r?: AskResult): Tab | null {
  const t = `${q.q} ${q.id}`.toLowerCase()
  // narrowed to one firm: a one-bar ranking says little; the flow shows its lenders, markets and grade
  if (r?.filters.parent) return /where|countr/.test(t) ? 'map' : 'flow'
  // firm and conflict-of-interest questions first: "Did Nestlé lobby against health rules?" is about the firm
  if (/lobb|litig|grade|conflict|coi|firm|compan|group|recipient|who |nestl|coca|parent|named|^f-/.test(t)) return 'who'
  if (/regulat|binding|\brules?\b|\blaw|\btax|label|warning|marketing|after|did-result/.test(t)) return 'law'
  if (/\byear|over time|trend|grow|since|period|decade|\b20[12]\d\b|^ly-|^y-/.test(t)) return 'time'
  if (/where|countr|region|income|map/.test(t)) return 'map'
  if (/lender|lend|bank|ifc|ebrd|eib|idb/.test(t)) return 'time'
  if (q.group === 'About the research') return null
  return 'map'
}

interface Props {
  data: SiteData
  deals: Deal[]
  f: Filters
  scopeTotal: ReturnType<typeof kpis>
  tab: Tab
  setTab: (t: Tab) => void
  askQ: BankQ | null
  askText: string
  answer: AskResult | null
  others: { q: BankQ }[]
  onAsk: (q: BankQ) => void
  onChange: (patch: Partial<Filters>) => void
  highlightLender: Lender | null
}

export function Board({ data, deals, f, scopeTotal, tab, setTab, askQ, askText, answer, others, onAsk, onChange, highlightLender }: Props) {
  const reduce = useReducedMotion()
  const [perCapita, setPerCapita] = useState(false)
  const boardRef = useRef<HTMLDivElement>(null)
  const [bodyRef, body] = useSize<HTMLDivElement>()
  const [fit, setFit] = useState<number | null>(null)

  // Fill the rest of the first screen (desktop only); phones stack and scroll.
  useLayoutEffect(() => {
    const on = () => {
      const el = boardRef.current
      if (!el) return
      if (window.innerWidth < 900) return setFit(null)
      const top = el.getBoundingClientRect().top + window.scrollY
      setFit(Math.max(400, window.innerHeight - top - 14))
    }
    on()
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  useEffect(() => {
    // the header above can change height (e.g. the answer wraps); re-measure once things settle
    const t = setTimeout(() => window.dispatchEvent(new Event('resize')), 50)
    return () => clearTimeout(t)
  }, [askQ])

  const h = body.height || 420
  // the time chart always spans 2010–2025, so a one-year question still shows its context
  const narrowYears = f.y0 !== DEFAULT_FILTERS.y0 || f.y1 !== DEFAULT_FILTERS.y1
  const timeDeals = useMemo(() => (narrowYears ? filterDeals(data.deals, { ...f, y0: DEFAULT_FILTERS.y0, y1: DEFAULT_FILTERS.y1 }, data.firmByParent) : deals), [narrowYears, data, f, deals])
  const tabInfo = TABS.find((t) => t.id === tab)!
  // legend: always visible under the panel heading, outside the chart's scroll area
  const panels: Record<Tab, { sub: ReactNode; tools?: ReactNode; legend?: ReactNode; chart: ReactNode }> = {
    map: {
      sub: 'Click a country to filter. Descriptive only: where lending lands, not what it causes.',
      tools: (
        <Toggle
          label="Map measure"
          value={perCapita ? 'pc' : 'abs'}
          onChange={(v) => setPerCapita(v === 'pc')}
          options={[
            { value: 'abs', label: 'Total' },
            { value: 'pc', label: 'Per 1,000 people' },
          ]}
        />
      ),
      chart: (
        <MapView
          data={data}
          deals={deals}
          scope={f.scope}
          selected={f.iso3s}
          perCapita={perCapita}
          maxHeight={body.height ? body.height - 34 : undefined}
          onToggle={(iso) => onChange({ iso3s: f.iso3s.includes(iso) ? f.iso3s.filter((x) => x !== iso) : [...f.iso3s, iso] })}
        />
      ),
    },
    who: {
      sub: `Parent groups by ${f.scope === 't1' ? 'core Tier 1' : 'food-manufacturing'} money in this view (US$m, 2024 prices) · number of deals. Click to filter.`,
      legend: <GradeKey />,
      chart: <ParentBars data={data} deals={deals} scope={f.scope} active={f.parent} highlight={answer?.highlight?.parents} onPick={(p) => onChange({ parent: p })} />,
    },
    time: {
      sub: `${f.scope === 't1' ? 'Core Tier 1' : 'Core food-manufacturing'} commitments by approval year and lender, US$ at 2024 prices.${
        narrowYears ? ` Every year is shown for context; the filter covers ${f.y0 === f.y1 ? f.y0 : `${f.y0}–${f.y1}`}.` : ''
      }`,
      chart: (
        <LenderStream
          deals={f.scope === 't1' ? timeDeals : timeDeals.map((d) => ({ ...d, t1: d.food }))}
          mode="lenders"
          height={Math.max(260, Math.min(h - 30, 460))}
          highlight={highlightLender}
        />
      ),
    },
    law: {
      sub: 'Each country’s UPF rules, 2005–2025, with its deals on top. Top 30 countries by money.',
      legend: <RegKey />,
      chart: <RegStrip data={data} deals={deals} scope={f.scope} />,
    },
    flow: {
      sub: 'Lender → income group at approval → parent group → conflict-of-interest grade, for the deals in this view.',
      chart: <FollowTheMoney deals={deals} firmByParent={data.firmByParent} height={Math.max(220, h - 140)} />,
    },
  }
  const p = panels[tab]

  return (
    <div ref={boardRef} className="board" style={fit ? { height: fit } : undefined}>
      <aside className="board-side" aria-label="Answer and key numbers">
        <AnimatePresence mode="wait">
          {answer && askQ ? (
            <m.div
              key={askQ.id}
              className="board-answer"
              role="status"
              initial={{ opacity: 0, y: reduce ? 0 : 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="ask-answer-q">
                {askText && askText.trim().toLowerCase() !== askQ.q.toLowerCase() ? 'Closest question: ' : ''}
                <strong>{askQ.q}</strong>
              </div>
              <p className="board-answer-a">{answer.answer}</p>
            </m.div>
          ) : (
            <m.div key="intro" className="board-answer is-intro" initial={false}>
              <p className="board-answer-a">Ask a question above and the answer appears here, with the chart that shows it on the right.</p>
              <p className="small muted" style={{ margin: 0 }}>
                Or use the tabs and filters to explore the deals directly.
              </p>
            </m.div>
          )}
        </AnimatePresence>

        <Kpis deals={deals} scope={f.scope} total={scopeTotal} />

        {others.length > 0 && (
          <div className="board-others">
            <div className="board-k">Not what you meant?</div>
            {others.map((o) => (
              <button key={o.q.id} type="button" className="ask-chip" onClick={() => onAsk(o.q)}>
                {o.q.q}
              </button>
            ))}
          </div>
        )}
      </aside>

      <section className="board-main" aria-label="Charts">
        <div className="board-tabs" role="tablist" aria-label="Charts">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`board-tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls="board-panel"
              tabIndex={tab === t.id ? 0 : -1}
              className="board-tab"
              onClick={() => setTab(t.id)}
              onKeyDown={(e) => {
                const i = TABS.findIndex((x) => x.id === tab)
                const j = e.key === 'ArrowRight' ? (i + 1) % TABS.length : e.key === 'ArrowLeft' ? (i - 1 + TABS.length) % TABS.length : -1
                if (j < 0) return
                e.preventDefault()
                setTab(TABS[j].id)
                document.getElementById(`board-tab-${TABS[j].id}`)?.focus()
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="board-panel" id="board-panel" role="tabpanel" aria-labelledby={`board-tab-${tab}`}>
          <div className="board-panel-head">
            <div>
              <h2>{tabInfo.title}</h2>
              <div className="panel-sub">{p.sub}</div>
            </div>
            {p.tools}
          </div>
          {p.legend && <div className="board-legend">{p.legend}</div>}
          <div className="board-chart" ref={bodyRef}>
            <AnimatePresence mode="wait" initial={false}>
              <m.div key={tab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.18 }}>
                {p.chart}
              </m.div>
            </AnimatePresence>
          </div>
        </div>
      </section>
    </div>
  )
}

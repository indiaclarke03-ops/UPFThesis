/**
 * /explore: the dashboard. Filters live in the URL so any view can be shared
 * or cited. All views are linked to the same filtered deal set.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { Info } from '../components/Info'
import { Skeleton } from '../components/ui'
import { DEFAULT_FILTERS, filterDeals, filtersToParams, kpis, paramsToFilters, type Filters } from '../lib/aggregate'
import { countryName, parentName, useData, type Deal, type SiteData } from '../lib/data'
import type { Lender } from '../lib/tokens'
import type { AskResult } from './ask'
import type { BankQ } from './askBank'
import { searchQuestions } from './askMatch'
import { AskSearch } from './AskSearch'
import { DealDrawer } from './DealDrawer'
import { DealMap } from './DealMap'
import { DealTable, toCSV } from './DealTable'
import { FilterBar } from './FilterBar'
import { Board, tabFor, type Tab } from './Board'
import './explore.css'

export default function Explore() {
  const data = useData()
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const f = useMemo(() => paramsToFilters(params), [params])
  const [sel, setSel] = useState<Deal | null>(null)
  const [askQ, setAskQ] = useState<BankQ | null>(null)
  const [askText, setAskText] = useState('')
  const [answer, setAnswer] = useState<AskResult | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [tab, setTab] = useState<Tab>('map')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const fpopRef = useRef<HTMLDivElement>(null)
  // the filters drop-down closes on Escape or a click elsewhere
  useEffect(() => {
    if (!filtersOpen) return
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setFiltersOpen(false)
    const click = (e: MouseEvent) => fpopRef.current && !fpopRef.current.contains(e.target as Node) && setFiltersOpen(false)
    document.addEventListener('keydown', key)
    document.addEventListener('mousedown', click)
    return () => {
      document.removeEventListener('keydown', key)
      document.removeEventListener('mousedown', click)
    }
  }, [filtersOpen])

  const onChange = useCallback(
    (patch: Partial<Filters>) => {
      setParams((p) => filtersToParams({ ...paramsToFilters(p), ...patch }), { replace: true })
      setAskQ(null)
      setAnswer(null)
    },
    [setParams],
  )
  const reset = useCallback(() => {
    setParams(new URLSearchParams(), { replace: true })
    setAskQ(null)
    setAnswer(null)
  }, [setParams])

  const deals = useMemo(() => (data ? filterDeals(data.deals, f, data.firmByParent) : []), [data, f])
  const scopeTotal = useMemo(() => (data ? kpis(filterDeals(data.deals, { ...DEFAULT_FILTERS, scope: f.scope }), f.scope) : null), [data, f.scope])

  const flash = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2200)
  }

  if (!data || !scopeTotal)
    return (
      <div className="container ex-page" aria-busy="true">
        {/* Same header as the loaded page, so the heading paints before the data arrives. */}
        <div className="ex-head">
          <div>
            <Link to="/" className="ex-back">
              ← Back to the story
            </Link>
            <div className="kicker" style={{ marginTop: '0.75rem' }}>
              Explorer
            </div>
            <h1>Every deal behind the numbers</h1>
            <Skeleton height={44} style={{ maxWidth: 660 }} />
          </div>
        </div>
        <Skeleton height={90} style={{ marginBottom: 16 }} />
        <div className="kpis">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} height={96} />
          ))}
        </div>
        <Skeleton height={420} />
      </div>
    )

  const runAsk = (q: BankQ, typed: string) => {
    const r = q.run(data)
    setParams(filtersToParams({ ...DEFAULT_FILTERS, ...r.filters }), { replace: true })
    setAskQ(q)
    setAskText(typed)
    setAnswer(r)
    const t = tabFor(q, r)
    if (t) setTab(t)
  }
  const active = activeFilters(f, data)
  const nActive = active.length + (f.scope !== DEFAULT_FILTERS.scope ? 1 : 0) + f.lenders.length + f.income.length + f.bands.length + f.grades.length + (f.binding !== 'any' ? 1 : 0) + (f.y0 !== 2010 || f.y1 !== 2025 ? 1 : 0)
  // other close questions for the same typed words ("Not what you meant?")
  const others = askQ && askText.trim().length >= 2 ? searchQuestions(askText, data, 4).filter((m) => m.q.id !== askQ.id).slice(0, 3) : []

  const shareUrl = `${window.location.origin}${window.location.pathname}#${location.pathname}${location.search}`
  const copy = (text: string, ok: string) =>
    navigator.clipboard
      ? navigator.clipboard.writeText(text).then(
          () => flash(ok),
          () => window.prompt('Copy:', text),
        )
      : window.prompt('Copy:', text)
  const cite = () => {
    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    copy(
      `Clarke, India. 2026. “Public Money, Corporate Power, and the Ultra-Processed Food Transition.” MS thesis, NYU Center for Global Affairs. Interactive data explorer, filtered view. Data version: ${data.meta.data_version}. Accessed ${today}. ${shareUrl}.`,
      'Citation copied (Chicago)',
    )
  }
  const download = () => {
    const blob = new Blob([toCSV(deals)], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `upf-public-finance-deals_${f.scope}_${deals.length}rows.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const highlightLender: Lender | null = f.lenders.length === 1 ? f.lenders[0] : ((answer?.highlight?.lender as Lender | undefined) ?? null)

  return (
    <div className="container ex-page">
      <div className="ex-head ex-head-compact">
        <div>
          <div className="ex-crumb">
            <Link to="/" className="ex-back">
              ← Story
            </Link>
            <span className="kicker">Explorer</span>
          </div>
          <h1>Every deal behind the numbers</h1>
          <p className="muted" style={{ margin: 0 }}>
            {f.scope === 't1' ? 'The 153 Tier 1 deals' : 'All 663 food-manufacturing deals'} from the IFC, EBRD, EIB and IDB Invest, 2010–2025. The URL updates, so any view can be shared or cited.
            <Info id="t1_deals" />
          </p>
        </div>
        <div className="ex-actions">
          <button type="button" className="btn" onClick={download}>
            ↓ CSV
          </button>
          <button type="button" className="btn" onClick={cite}>
            “ Cite this view
          </button>
          <button type="button" className="btn" onClick={() => copy(shareUrl, 'Link copied')}>
            Copy link
          </button>
        </div>
      </div>

      <section className="ask" aria-label="Ask the data">
        <AskSearch data={data} active={askQ} onPick={runAsk} onClear={reset} />
        <div className="ask-filters">
          <span className="ask-filters-l">Showing</span>
          <span className="ask-filters-sum">{filterSummary(f, data)}</span>
          {active.map((a) => (
            <button key={a.label} type="button" className="pill" onClick={() => onChange(a.clear)} aria-label={`Remove filter ${a.label}`}>
              {a.label} <span aria-hidden="true">×</span>
            </button>
          ))}
          <span className="ask-filters-sp" />
          <div className="ask-fpop-wrap" ref={fpopRef}>
            <button type="button" className="btn ask-fbtn" aria-expanded={filtersOpen} aria-controls="ex-filters" onClick={() => setFiltersOpen((o) => !o)}>
              Filters{nActive ? ` (${nActive})` : ''} <span aria-hidden="true">{filtersOpen ? '▴' : '▾'}</span>
            </button>
            {filtersOpen && (
              <div className="ask-fpop" id="ex-filters">
                <FilterBar data={data} f={f} onChange={onChange} onReset={reset} />
              </div>
            )}
          </div>
          {nActive > 0 && (
            <button type="button" className="btn ask-fbtn" onClick={reset}>
              Reset
            </button>
          )}
        </div>
      </section>

      <Board
        data={data}
        deals={deals}
        f={f}
        scopeTotal={scopeTotal}
        tab={tab}
        setTab={setTab}
        askQ={askQ}
        askText={askText}
        answer={answer}
        others={others}
        onAsk={(q) => runAsk(q, askText)}
        onChange={onChange}
        highlightLender={highlightLender}
      />

      <div className="panel">
        <div className="dt-tools">
          <div>
            <h2>The deals</h2>
            <div className="panel-sub" style={{ margin: 0 }}>
              {deals.length.toLocaleString('en-US')} rows · click a row for its coding card · every row links to the lender’s own disclosure
            </div>
          </div>
          <button type="button" className="btn" onClick={download}>
            ↓ CSV of these {deals.length} rows
          </button>
        </div>
        <DealTable deals={deals} selected={sel?.id ?? null} onSelect={setSel} />
      </div>

      <p className="small muted" style={{ marginTop: '1.25rem' }}>
        Commitments, not disbursements. US$ millions at 2024 prices. Grade 0 means no evidence was found, not that a group did not obstruct regulation.{' '}
        <Link to="/methods">Methods &amp; data</Link> · <Link to="/">Back to the story</Link>
      </p>

      <DealMap data={data} deals={deals} scope={f.scope} />

      <DealDrawer data={data} deal={sel} onClose={() => setSel(null)} />
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  )
}

/** Filters a reader can remove one by one (shown as pills next to the summary). */
function activeFilters(f: Filters, data: SiteData): { label: string; clear: Partial<Filters> }[] {
  const out: { label: string; clear: Partial<Filters> }[] = []
  f.iso3s.forEach((i) => out.push({ label: i === 'REGIONAL' ? 'Regional deals' : countryName(data.countryByIso.get(i)?.name ?? i), clear: { iso3s: f.iso3s.filter((x) => x !== i) } }))
  if (f.parent) out.push({ label: parentName(f.parent), clear: { parent: null } })
  if (f.q) out.push({ label: `“${f.q}”`, clear: { q: '' } })
  return out
}

/** One line describing the rest of the view: scope, lenders, years and any other filters. */
function filterSummary(f: Filters, _data: SiteData) {
  const parts = [f.scope === 't1' ? 'Tier 1 deals' : 'all food-manufacturing deals']
  parts.push(f.lenders.length ? f.lenders.join(', ') : 'all lenders')
  parts.push(f.y0 === f.y1 ? String(f.y0) : `${f.y0}–${f.y1}`)
  if (f.income.length) parts.push(`${f.income.join('/')} income`)
  if (f.grades.length) parts.push(`COI grade ${f.grades.join(', ')}`)
  if (f.bands.length) parts.push(`band ${f.bands.join(', ')}`)
  if (f.binding !== 'any') parts.push(f.binding === 'yes' ? 'binding rule in force' : 'no binding rule')
  return parts.join(' · ')
}

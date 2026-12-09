/**
 * Section content for the Present tab. Deal, test and grading figures are read
 * from the site's data files (the same numbers the build checks against the
 * thesis); background figures and wording follow the thesis, Parts I–VIII.
 *
 * Text is deliberately sparse: nothing on the 1600×900 grid is set below 38px
 * (about 22pt on a widescreen slide). Sources and caveats are spoken.
 */
import { motion as m } from 'framer-motion'
import { lazy, Suspense, type ReactNode } from 'react'
import { parentName, type SiteData } from '../lib/data'
import { pct, usdBn, usdM } from '../lib/format'
import { gradeColor } from '../lib/tokens'
import { useReducedMotion } from '../lib/hooks'
import { CiBar, DidLines, ExclDots, HBars, StackBar } from './viz'

const HeroMap = lazy(() => import('../charts/a012_HeroMap').then((x) => ({ default: x.HeroMap })))

export type PartId = 'lenders' | 'firms' | 'regulate' | 'push' | 'again' | 'centre'
export type SlideId = 'title' | 'question' | 'gap' | 'design' | 'loop' | 'close' | PartId

interface LoopPart {
  id: PartId
  n: string
  title: string
  /** angle on the ring: 0 = right, 90 = down */
  deg: number
  edge: string
  stat: (d: SiteData) => ReactNode
}
const LOOP: LoopPart[] = [
  { id: 'lenders', n: '1', title: 'Public lenders fund UPF makers', deg: 190, edge: '#E9B48F', stat: (d) => <>at least {usdBn(d.results.computed.t1_core_usd_m)}</> },
  { id: 'firms', n: '2', title: 'Money concentrates in a few firms', deg: 270, edge: '#E9E4DA', stat: (d) => <>top 10 get {pct(d.results.computed.top10_share)}</> },
  { id: 'regulate', n: '3', title: 'Governments regulate', deg: 350, edge: '#7FC8C1', stat: () => <>no clear effect found</> },
  { id: 'push', n: '4', title: 'Industry pushes back', deg: 53, edge: '#E29A8C', stat: (d) => <>{pct(d.results.computed.coi_share)} (or {pct(d.results.computed.coi_share_cc_own)}) to opponents</> },
  { id: 'again', n: '5', title: 'Lending continues', deg: 127, edge: '#E9B48F', stat: () => <>0 of 10 exclude UPFs</> },
]
export const ORDER: PartId[] = ['lenders', 'firms', 'regulate', 'push', 'again', 'centre']

/* ---------------------------------------------------------------- pieces */
function Head({ kicker, title, sub }: { kicker?: string; title: ReactNode; sub?: ReactNode }) {
  return (
    <header className="pv-head">
      {kicker && <span className="pv-kicker">{kicker}</span>}
      <h2 className="pv-h" tabIndex={-1} data-slide-h>
        {title}
      </h2>
      {sub && <p className="pv-sub">{sub}</p>}
    </header>
  )
}
function Big({ n, children, tone, xl }: { n: ReactNode; children: ReactNode; tone?: string; xl?: boolean }) {
  return (
    <div className={`pv-big ${xl ? 'is-xl' : ''}`}>
      <div className="pv-big-n" style={tone ? { color: tone } : undefined}>
        {n}
      </div>
      <div className="pv-big-l">{children}</div>
    </div>
  )
}
/** two-decimal p-value, rounded half up as in the thesis (0.205 → 0.21) */
const p2 = (p: number) => (Math.round(p * 100 + 1e-9) / 100).toFixed(2)
const COPPER = '#9A4A1F'

/* ---------------------------------------------------------------- title */
export function TitleSlide({ data }: { data: SiteData }) {
  return (
    <div className="pv-slide pv-dark pv-title">
      <div className="pv-title-map">
        <Suspense fallback={null}>
          <HeroMap data={data} />
        </Suspense>
      </div>
      <div className="pv-title-shade" aria-hidden="true" />
      <div className="pv-title-text">
        <h1 className="pv-title-h" tabIndex={-1} data-slide-h>
          Funding What We Regulate
        </h1>
        <p className="pv-title-sub">{data.meta.title}</p>
        <div className="pv-title-num">
          <span>at least</span> {usdBn(data.results.computed.t1_core_usd_m)}
        </div>
        <p className="pv-title-lede">of public development money to ultra-processed food (UPF) makers, 2010–2025</p>
        <p className="pv-title-by">
          <strong>{data.meta.author}</strong> · Global Economy · Data Analysis
          <br />
          Advisor: {data.meta.advisor}
          <br />
          NYU Center for Global Affairs, {data.meta.submitted}
        </p>
      </div>
      <ul className="pv-title-key" aria-label="Map key">
        <li>
          <i className="pv-dot" aria-hidden="true" /> Dot = deal, size = money
        </li>
        <li>
          <i className="pv-dot pv-dot-ring" aria-hidden="true" /> Dashed = regional deal
        </li>
      </ul>
    </div>
  )
}

/* ---------------------------------------------------------------- question */
const QS = [
  { n: 'Q1', q: 'How much public money, and how visible is it?', test: 'Every deal vs the big names' },
  { n: 'Q2', q: 'Do lenders screen out UPFs as they do tobacco?', test: '10 lender exclusion lists' },
  { n: 'Q3', q: 'Does binding regulation change lending?', test: 'Null hypothesis: no change' },
  { n: 'Q4', q: 'Do the funded firms oppose regulation?', test: 'Lawsuits and lobbying' },
]
export function QuestionSlide() {
  return (
    <div className="pv-slide">
      <Head
        kicker="What I tested"
        title="Where, how much, and how visibly does public development finance reach UPF manufacturers, and does it respond to national regulation?"
      />
      <div className="pv-qgrid">
        {QS.map((q) => (
          <article key={q.n} className="pv-q">
            <span className="pv-q-n">{q.n}</span>
            <div>
              <p className="pv-q-q">{q.q}</p>
              <p className="pv-q-test">{q.test}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- what we know / the gap */
const KNOWN = [
  { k: 'Health', n: '32', l: 'health measures linked to eating more UPFs', s: 'Lane et al. 2024' },
  { k: 'Transition', n: '$1.9tn', l: 'global UPF sales in 2023, up from $1.5tn in 2009', s: 'Baker et al. 2025' },
  { k: 'Corporate power', n: '42%', l: 'of industry assets held by just eight firms', s: 'Baker et al. 2025' },
]
export function GapSlide() {
  return (
    <div className="pv-slide">
      <Head title="What we know, and the gap" />
      <div className="pv-know">
        {KNOWN.map((x) => (
          <article key={x.k}>
            <h3>{x.k}</h3>
            <div className="pv-big-n">{x.n}</div>
            <p>{x.l}</p>
            <cite>{x.s}</cite>
          </article>
        ))}
      </div>
      <p className="pv-gap">
        <strong>The gap:</strong> finance research covers private FDI only — no study has measured public money to UPF firms.
      </p>
    </div>
  )
}

/* ---------------------------------------------------------------- design */
export function DesignSlide({ data }: { data: SiteData }) {
  const c = data.results.computed
  const g = data.results.h3_did_main.groups
  const steps = [
    { n: '4', l: 'public lenders, 2010–2025' },
    { n: '663', l: 'loans and stakes in food makers' },
    { n: '≥20%', l: 'of sales must be ultra-processed' },
    { n: String(c.t1_deals), l: `UPF deals in ${c.n_countries} countries` },
  ]
  const methods = [
    { k: 'Q1', m: 'Mapping', s: 'by lender, country, firm and visibility' },
    { k: 'Q2', m: 'Document analysis', s: '10 exclusion lists' },
    { k: 'Q3', m: 'Difference-in-differences', s: `${g.binding} countries with rules, ${g.none} without` },
    { k: 'Q4', m: 'Conflict-of-interest grades', s: '0–3 for each parent group' },
  ]
  return (
    <div className="pv-slide">
      <Head kicker="Research design" title="One hand-built dataset, four methods, two case studies" />
      <ol className="pv-funnel">
        {steps.map((s) => (
          <li key={s.n}>
            <div className="pv-funnel-n">{s.n}</div>
            <div className="pv-funnel-l">{s.l}</div>
          </li>
        ))}
      </ol>
      <ul className="pv-methods">
        {methods.map((x) => (
          <li key={x.k}>
            <span className="pv-q-n">{x.k}</span>
            <span>
              <strong>{x.m}:</strong> {x.s}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ---------------------------------------------------------------- 1 lenders */
export function LendersSlide({ data }: { data: SiteData }) {
  const c = data.results.computed
  const named = c.h1.All.m1
  return (
    <div className="pv-slide">
      <Head kicker="1 · Public lenders fund UPF makers" title={<>At least {usdBn(c.t1_core_usd_m)}, but only about 1 in 7 dollars is easy to see</>} />
      <StackBar
        title="Does the lender’s own disclosure name a top-30 food company?"
        segs={[
          { key: 'named', label: 'Yes: a famous name', value: named, color: '#B05A2B', inner: usdM(named, 0) },
          { key: 'other', label: 'No: found only by checking every borrower', value: c.t1_core_usd_m - named, color: '#E3D3C3', ink: '#14213D', inner: usdM(c.t1_core_usd_m - named, 0) },
        ]}
      />
      <div className="pv-cols pv-end">
        <Big xl n={`${c.h1.All.gap}×`} tone={COPPER}>
          more money than a search for the big names would find
        </Big>
        <Big xl n="2 in 3">dollars go to middle-income countries</Big>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- 2 firms */
export function FirmsSlide({ data }: { data: SiteData }) {
  const c = data.results.computed
  const t = c.turkiye
  return (
    <div className="pv-slide">
      <Head kicker="2 · Money concentrates in a few firms" title={<>Ten groups get {pct(c.top10_share)}, and many are national champions</>} />
      <div className="pv-cols pv-mid">
        <HBars
          title="Top recipients, % of UPF money"
          color="#B05A2B"
          rows={c.top_parents.slice(0, 6).map((p) => ({ label: parentName(p.parent).replace(/\s*\(.*\)$/, '').replace(/ Group$/, ''), value: p.usd_m, text: pct(p.share, 0) }))}
        />
        <div className="pv-case">
          <span className="pv-case-k">Case study: Turkey</span>
          <div className="pv-big-n" style={{ color: COPPER }}>
            {usdBn(t.usd_m)}
          </div>
          <ul className="pv-points">
            <li>Largest recipient: {t.deals} deals</li>
            <li>{c.turkiye_after_2018.deals} came after its 2017 soda tax and 2018 ad rules</li>
            <li>Part-owner of the EBRD, its main lender</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- 3 regulate */
export function RegulateSlide({ data }: { data: SiteData }) {
  const r = data.results.h3_did_main
  const g = data.results.h3_did_gdp
  const lv = data.results.h3_did_levels
  const p = (v: number) => p2(v).replace(/^0/, '')
  return (
    <div className="pv-slide pv-tight">
      <Head kicker="3 · Governments regulate" title="No evidence that binding rules change lending, but a change can’t be ruled out" />
      <div className="pv-cols">
        <DidLines means={data.did.means} groups={r.groups} />
        <CiBar b={r.value} lo={r.ci[0]} hi={r.ci[1]} p={p2(r.p)} />
      </div>
      <p className="pv-line">
        <strong>Robust?</strong> +GDP control: {g.value.toFixed(2)} (p = {p(g.p)}) · dollar levels: −${Math.abs(lv.value).toFixed(0)} (p = {p(lv.p)})
      </p>
      <p className="pv-line is-teal">
        <strong>Mexico:</strong> soda tax 2014, warning labels 2020, yet funding rose
      </p>
    </div>
  )
}

/* ---------------------------------------------------------------- 4 push */
export function PushSlide({ data }: { data: SiteData }) {
  const c = data.results.computed
  const gm = c.grade_money
  const cc = data.firmByParent.get('Coca-Cola system')
  const ne = data.firmByParent.get('Nestle')
  const name = { 3: 'Grade 3: lawsuits', 2: 'Grade 2: lobbying', 0: 'Grade 0: no evidence found' } as const
  return (
    <div className="pv-slide pv-tight">
      <Head
        kicker="4 · Industry pushes back"
        title={<>{pct(c.coi_share, 0)} of the money went to groups that opposed health rules</>}
        sub={<>{pct(c.coi_share_cc_own)} if Coca-Cola bottlers are graded individually</>}
      />
      <StackBar
        title="UPF money by conflict-of-interest grade"
        segs={([3, 2, 0] as const).map((g) => ({
          key: String(g),
          label: name[g],
          value: gm[g],
          color: gradeColor[g],
          ink: g === 0 ? '#14213D' : '#fff',
          inner: usdBn(gm[g]),
        }))}
      />
      <div className="pv-cols pv-cols-3 pv-end">
        <div className="pv-firm">
          <strong>Flagged groups</strong>
          {usdM(c.coi_mean_ge2_usd_m, 0)} each on average, vs {usdM(c.coi_mean_g0_usd_m, 0)} for grade 0
        </div>
        {cc && (
          <div className="pv-firm">
            <strong>Coca-Cola system</strong>
            {usdBn(cc.t1)} received; party to {c.mexico_lawsuits_coca_cola} lawsuits in Mexico
          </div>
        )}
        {ne && (
          <div className="pv-firm">
            <strong>Nestlé</strong>
            {usdM(ne.t1, 0)} received; sued over Mexico’s labels
          </div>
        )}
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- 5 again */
export function AgainSlide({ data }: { data: SiteData }) {
  const lists = data.exclusion.filter((x) => x.kind === 'lender')
  return (
    <div className="pv-slide pv-tight">
      <Head kicker="5 · Lending continues" title="All ten lenders screen out tobacco. None screens out UPFs." />
      <ExclDots
        rows={[
          { label: 'Tobacco', cells: lists.map((x) => x.excludes_tobacco === 1) },
          { label: 'Ultra-processed food', cells: lists.map((x) => x.excludes_UPF_or_unhealthy_food === 1) },
          { label: 'Sugary drinks', cells: lists.map((x) => x.excludes_sugary_drinks === 1) },
          { label: 'Nutrition criteria', cells: lists.map((x) => x.nutrition_criteria === 1) },
        ]}
      />
      <div className="pv-cols pv-end">
        <div className="pv-case">
          <strong>The precedent:</strong> the World Bank dropped tobacco in 1991, citing health and economic costs
        </div>
        <div className="pv-case">
          <strong>The reach:</strong> a UPF rule at the IFC’s 20% threshold would catch all {usdBn(data.results.computed.screen_20)}
        </div>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- centre */
export function CentreSlide({ data }: { data: SiteData }) {
  const c = data.results.computed
  const tone = '#E9B48F'
  return (
    <div className="pv-slide pv-dark pv-centre">
      <Head kicker="What it means" title="Public money on both sides of the same fight" />
      <p className="pv-centre-lede">Through the banks they own, governments fund an industry they regulate, including firms that fight their rules.</p>
      <div className="pv-cols pv-cols-3">
        <Big n="1 in 7" tone={tone}>
          dollars easy to see
        </Big>
        <Big n="0 of 10" tone={tone}>
          lenders screen out UPFs
        </Big>
        <Big n={pct(c.coi_share)} tone={tone}>
          to flagged groups ({pct(c.coi_share_cc_own)} with bottlers graded alone)
        </Big>
      </div>
      <div className="pv-asks">
        <h3>What I argue for</h3>
        <ul>
          <li>Not a ban</li>
          <li>Visible UPF lending</li>
          <li>Nutrition criteria for lenders</li>
        </ul>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- close */
export function CloseSlide() {
  return (
    <div className="pv-slide">
      <Head title="Limitations and future research" />
      <div className="pv-cols">
        <div className="pv-list">
          <h3>Limitations</h3>
          <ul>
            <li>Commitments, not money paid out</li>
            <li>25–56% of lending goes through banks and funds I can’t trace</li>
            <li>Judging what counts as UPF</li>
            <li>Regional firms are less documented</li>
            <li>Short pre-period, 52 countries: association, not causation</li>
          </ul>
        </div>
        <div className="pv-list is-next">
          <h3>Future research</h3>
          <ul>
            <li>Data from before 2010</li>
            <li>More low-income countries</li>
            <li>Do firms that fight rules get more public money?</li>
            <li>Other sectors: the gap is unlikely to be unique to food</li>
          </ul>
        </div>
      </div>
      <p className="pv-final">Thank you. Questions?</p>
    </div>
  )
}

/* ---------------------------------------------------------------- loop */
const C = { x: 800, y: 545, rx: 505, ry: 258 }
/** half-size of a node card, for stopping the arrows at its edge (three-line cards are taller) */
const NODE = { w: 240, h: 72, tall: 96 }
const TALL = [190, 270, 350, 53]
const at = (deg: number) => ({ x: C.x + C.rx * Math.cos((deg * Math.PI) / 180), y: C.y + C.ry * Math.sin((deg * Math.PI) / 180) })
const clear = (deg: number, of: number) => {
  const a = at(deg)
  const b = at(of)
  return Math.abs(a.x - b.x) > NODE.w + 14 || Math.abs(a.y - b.y) > (TALL.includes(of) ? NODE.tall : NODE.h) + 14
}

export function LoopSlide({ data, seen, onOpen }: { data: SiteData; seen: Set<PartId>; onOpen: (id: PartId) => void }) {
  const reduce = useReducedMotion()
  // each arrow follows the ring from the edge of one card to the edge of the next
  const arcs = LOOP.map((p, i) => {
    const q = LOOP[(i + 1) % LOOP.length]
    let a = p.deg
    let b = q.deg <= p.deg ? q.deg + 360 : q.deg
    while (!clear(a, p.deg) && a < b) a += 0.5
    while (!clear(b, q.deg) && b > a) b -= 0.5
    const s = at(a)
    const e = at(b)
    return { id: p.id, d: `M${s.x},${s.y} A${C.rx},${C.ry} 0 0 1 ${e.x},${e.y}` }
  })
  const next = ORDER.find((id) => !seen.has(id))
  return (
    <div className="pv-slide pv-dark pv-loop">
      <header className="pv-head pv-loop-head">
        <span className="pv-kicker">What I found: click any part</span>
        <h2 className="pv-h" tabIndex={-1} data-slide-h>
          A reinforcing loop: public money on both sides
        </h2>
      </header>
      <svg className="pv-loop-svg" viewBox="0 0 1600 900" aria-hidden="true">
        <defs>
          <marker id="pv-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill="#E9B48F" />
          </marker>
        </defs>
        {arcs.map((a, i) => (
          <m.path
            key={a.id}
            d={a.d}
            fill="none"
            stroke="#E9B48F"
            strokeWidth={5}
            markerEnd="url(#pv-arrow)"
            initial={reduce ? false : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.25 + i * 0.22 }}
          />
        ))}
      </svg>
      <div className="pv-nodes">
        {LOOP.map((p) => {
          const pos = at(p.deg)
          const done = seen.has(p.id)
          return (
            <button
              key={p.id}
              type="button"
              className={`pv-node ${done ? 'is-done' : ''} ${next === p.id ? 'is-next' : ''}`}
              style={{ left: pos.x, top: pos.y, borderColor: p.edge }}
              onClick={() => onOpen(p.id)}
            >
              <span className="pv-node-n" style={{ background: p.edge }} aria-hidden="true">
                {done ? '✓' : p.n}
              </span>
              <strong>{p.title}</strong>
              <span>{p.stat(data)}</span>
            </button>
          )
        })}
        <button type="button" className={`pv-hubc ${next === 'centre' ? 'is-next' : ''}`} style={{ left: C.x, top: C.y }} onClick={() => onOpen('centre')}>
          What it means {seen.has('centre') ? '✓' : ''}
        </button>
      </div>
    </div>
  )
}

/**
 * Section content for the Present tab. Deal, test and grading figures are read
 * from the site's data files (the same numbers the build checks against the
 * thesis); background figures and wording follow the thesis, Parts I–VIII.
 *
 * Each section is one idea and one picture. Detail is spoken, not printed.
 */
import { lazy, Suspense, type ReactNode } from 'react'
import { parentName, type SiteData } from '../lib/data'
import { pct, usdBn, usdM } from '../lib/format'
import { gradeColor } from '../lib/tokens'
import { useReducedMotion } from '../lib/hooks'
import { CiBar, DidLines, MoneyGrid, Tiles } from './viz'

const HeroMap = lazy(() => import('../charts/a012_HeroMap').then((x) => ({ default: x.HeroMap })))

export type PartId = 'lenders' | 'firms' | 'regulate' | 'push' | 'again' | 'centre'
export type SlideId = 'title' | 'question' | 'gap' | 'design' | 'loop' | 'close' | PartId

const LOOP: { id: PartId; title: string; deg: number; tone: string }[] = [
  { id: 'lenders', title: 'Public lenders fund UPF makers', deg: 270, tone: 'is-money' },
  { id: 'firms', title: 'Money concentrates in a few firms', deg: 342, tone: 'is-money' },
  { id: 'regulate', title: 'Governments regulate', deg: 54, tone: 'is-rule' },
  { id: 'push', title: 'Industry pushes back', deg: 126, tone: 'is-push' },
  { id: 'again', title: 'Lending continues', deg: 198, tone: 'is-money' },
]
export const ORDER: PartId[] = ['lenders', 'firms', 'regulate', 'push', 'again', 'centre']

/* ---------------------------------------------------------------- pieces */
function Head({ title, sub }: { title: ReactNode; sub?: ReactNode }) {
  return (
    <header className="pv-head">
      <h2 className="pv-h" tabIndex={-1} data-slide-h>
        {title}
      </h2>
      {sub && <p className="pv-sub">{sub}</p>}
    </header>
  )
}
/** a colour swatch, an amount and what it stands for */
function Amount({ color, n, children }: { color: string; n: string; children: ReactNode }) {
  return (
    <li>
      <i style={{ background: color }} aria-hidden="true" />
      <div>
        <strong>{n}</strong>
        <p>{children}</p>
      </div>
    </li>
  )
}
/** two-decimal p-value, rounded half up as in the thesis (0.205 → 0.21) */
const p2 = (p: number) => (Math.round(p * 100 + 1e-9) / 100).toFixed(2)
const COPPER = '#B05A2B'
const SAND = '#E0D3C2'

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
        <p className="pv-title-by">
          <strong>{data.meta.author}</strong>
          <br />
          Advisor: {data.meta.advisor}
          <br />
          NYU Center for Global Affairs, {data.meta.submitted}
        </p>
      </div>
      <p className="pv-title-key">
        <i className="pv-dot" aria-hidden="true" /> One deal, sized by amount
        <i className="pv-dot pv-dot-ring" aria-hidden="true" /> Regional deal
      </p>
    </div>
  )
}

/* ---------------------------------------------------------------- question */
const QS = [
  'How much public money do UPF manufacturers receive, and how visible is it?',
  'Do lenders screen out UPFs?',
  'Does binding regulation change lending?',
  'Do the funded firms oppose regulation?',
]
export function QuestionSlide() {
  return (
    <div className="pv-slide pv-question">
      <h2 className="pv-ask" tabIndex={-1} data-slide-h>
        Where, how much, and how visibly does public development finance reach ultra-processed food (UPF) manufacturers, and does it respond to national regulation?
      </h2>
      <ol className="pv-qs">
        {QS.map((q, i) => (
          <li key={q}>
            <span>Q{i + 1}</span>
            {q}
          </li>
        ))}
      </ol>
    </div>
  )
}

/* ---------------------------------------------------------------- background (thesis Part II) */
export function GapSlide() {
  return (
    <div className="pv-slide pv-split">
      <div className="pv-split-a">
        <Head title="Background" />
        <h3>What is already known</h3>
        <dl className="pv-known">
          <dt>Health</dt>
          <dd>
            Ultra-processed foods (UPFs), such as soft drinks and packaged snacks, are associated with 32 health outcomes. <cite>Lane et al. 2024</cite>
          </dd>
          <dt>Markets</dt>
          <dd>
            Global sales grew from $1.5 trillion in 2009 to $1.9 trillion in 2023. <cite>Baker et al. 2025</cite>
          </dd>
          <dt>Corporate power</dt>
          <dd>
            Eight companies held 42% of the industry’s assets in 2021. <cite>Baker et al. 2025</cite>
          </dd>
          <dt>Governments</dt>
          <dd>They regulate UPFs, but also own development banks that finance UPF companies.</dd>
        </dl>
      </div>
      <div className="pv-split-b">
        <h3>Where research is limited</h3>
        <ul>
          <li>Research on the money behind UPFs is limited to private finance.</li>
          <li>
            Development banks are “insufficiently transparent” about their investments. <cite>Publish What You Fund 2023</cite>
          </li>
          <li>No existing dataset has linked development finance to UPF firms.</li>
        </ul>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- design (thesis Part III) */
const METHODS = [
  { q: 'Q1', m: 'Descriptive mapping', d: ['IFC, EBRD, EIB and IDB Invest project databases', 'ATNi list of the 30 largest food companies'] },
  { q: 'Q2', m: 'Document analysis', d: ['Ten lender exclusion lists'] },
  { q: 'Q3', m: 'Difference-in-differences', d: ['Regulation: GFRP, WHO and NOURISHING', 'Population and GDP: World Bank'] },
  { q: 'Q4', m: 'Grading firms’ opposition, 0 to 3', d: ['Lighthouse Reports lawsuit data', 'Lobbying and trade association records'] },
]
export function DesignSlide({ data }: { data: SiteData }) {
  return (
    <div className="pv-slide pv-design">
      <Head title="Research design" sub="A new dataset of development bank deals, 2010–2025, with case studies of Turkey and Mexico" />
      <ol className="pv-methods">
        {METHODS.map((x) => (
          <li key={x.q}>
            <span className="pv-qn">{x.q}</span>
            <h3>{x.m}</h3>
            <p className="pv-src">Data</p>
            <ul>
              {x.d.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <section className="pv-coding">
        <div>
          <h3>How I coded UPF manufacturers</h3>
          <p>I estimated how much of each firm’s sales come from ultra-processed products, using Euromonitor, company product lists and lender descriptions.</p>
        </div>
        <div>
          <div className="pv-scale" aria-hidden="true">
            <span>Under 20%</span>
            <span>20% of sales or more</span>
          </div>
          <div className="pv-scale-l">
            <span>
              <span className="sr-only">Under 20% of sales: </span>Not counted
            </span>
            <span>
              <span className="sr-only">20% of sales or more: </span>Counted: {data.results.computed.t1_deals} of 663 deals
            </span>
          </div>
        </div>
      </section>
    </div>
  )
}

/* ---------------------------------------------------------------- 1 lenders */
export function LendersSlide({ data }: { data: SiteData }) {
  const c = data.results.computed
  const named = c.h1.All.m1
  const rest = c.t1_core_usd_m - named
  return (
    <div className="pv-slide">
      <Head
        title={<>Four public lenders committed at least {usdBn(c.t1_core_usd_m)} to UPF manufacturers</>}
        sub={
          <>
            {c.t1_deals} deals in {c.n_countries} countries, 2010–2025. Each square is US$10 million.
          </>
        }
      />
      <MoneyGrid
        label={`${usdM(named, 0)} of ${usdBn(c.t1_core_usd_m)} went to companies on the top-30 list.`}
        parts={[
          { key: 'named', value: named, color: COPPER },
          { key: 'rest', value: rest, color: SAND },
        ]}
      />
      <ul className="pv-amounts" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <Amount color={COPPER} n={usdM(named, 0)}>
          About one in seven dollars: the borrower is one of the 30 largest food companies
        </Amount>
        <Amount color={SAND} n={usdBn(rest)}>
          Found only by classifying every borrower, mostly national and regional firms
        </Amount>
      </ul>
    </div>
  )
}

/* ---------------------------------------------------------------- 2 firms */
const SHORT: Record<string, string> = { 'Yildiz Holding (Ulker/pladis)': 'Yıldız (Ülker)', FrieslandCampina: 'Friesland­Campina' }
const short = (p: string) => SHORT[p] ?? parentName(p).replace(/\s*\(.*\)$/, '').replace(/(-RFL)? Group$/, '')
export function FirmsSlide({ data }: { data: SiteData }) {
  const c = data.results.computed
  const firms = [...data.firms].sort((a, b) => b.t1 - a.t1)
  const top = firms.slice(0, 10)
  const rest = firms.slice(10)
  return (
    <div className="pv-slide">
      <Head title={<>Ten company groups received {pct(c.top10_share)} of the money</>} />
      <div className="pv-tree">
        <figure style={{ flexGrow: c.top10_share }}>
          <figcaption>The ten largest</figcaption>
          <Tiles color={COPPER} ink="#fff" tiles={top.map((f) => ({ key: f.parent, name: short(f.parent), value: f.t1 }))} />
        </figure>
        <figure style={{ flexGrow: 1 - c.top10_share }}>
          <figcaption>{rest.length} other groups</figcaption>
          <Tiles color={SAND} tiles={rest.map((f) => ({ key: f.parent, value: f.t1 }))} />
        </figure>
      </div>
      <p className="pv-note">
        <strong>Turkey</strong> is the largest recipient country: {usdBn(c.turkiye.usd_m)} across {c.turkiye.deals} deals. {c.turkiye_after_2018.deals} of them came after its 2017 soft drinks tax and 2018 advertising limits.
      </p>
    </div>
  )
}

/* ---------------------------------------------------------------- 3 regulate */
export function RegulateSlide({ data }: { data: SiteData }) {
  const r = data.results.h3_did_main
  const g = data.results.h3_did_gdp
  const lv = data.results.h3_did_levels
  return (
    <div className="pv-slide">
      <Head title="No evidence that lending changes after binding regulation" sub="The test cannot rule out a change either." />
      <div className="pv-charts">
        <DidLines means={data.did.means} groups={r.groups} />
        <CiBar b={r.value} lo={r.ci[0]} hi={r.ci[1]} p={p2(r.p)} />
      </div>
      <p className="pv-note">
        <strong>Robustness checks</strong> With GDP per capita: {g.value.toFixed(2)} (p = {p2(g.p)}). In dollar levels: −${Math.abs(lv.value).toFixed(0)} (p = {p2(lv.p)}).
      </p>
    </div>
  )
}

/* ---------------------------------------------------------------- 4 push */
export function PushSlide({ data }: { data: SiteData }) {
  const c = data.results.computed
  const gm = c.grade_money
  const n = (g: number) => data.firms.filter((f) => f.grade === g).length
  return (
    <div className="pv-slide">
      <Head
        title={<>{pct(c.coi_share, 0)} of the money went to groups that opposed health rules</>}
        sub={<>{pct(c.coi_share_cc_own)} if Coca-Cola bottlers are graded individually</>}
      />
      <MoneyGrid
        label={`Grade 3, ${usdBn(gm[3])}. Grade 2, ${usdBn(gm[2])}. Grade 0, ${usdBn(gm[0])}.`}
        parts={([3, 2, 0] as const).map((g) => ({ key: String(g), value: gm[g], color: g === 0 ? SAND : gradeColor[g] }))}
      />
      <ul className="pv-amounts" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
        <Amount color={gradeColor[3]} n={usdBn(gm[3])}>
          Took legal action: the Coca-Cola system and Nestlé, both in Mexico
        </Amount>
        <Amount color={gradeColor[2]} n={usdBn(gm[2])}>
          Lobbied, directly or through a trade association: {n(2)} groups
        </Amount>
        <Amount color={SAND} n={usdBn(gm[0])}>
          No evidence of opposition found: {n(0)} groups
        </Amount>
      </ul>
    </div>
  )
}

/* ---------------------------------------------------------------- 5 again */
export function AgainSlide({ data }: { data: SiteData }) {
  const lists = data.exclusion.filter((x) => x.kind === 'lender')
  const rows = [
    { label: 'Tobacco', on: lists.map((x) => x.excludes_tobacco === 1) },
    { label: 'Ultra-processed food', on: lists.map((x) => x.excludes_UPF_or_unhealthy_food === 1) },
    { label: 'Sugary drinks', on: lists.map((x) => x.excludes_sugary_drinks === 1) },
    { label: 'Any nutrition criteria', on: lists.map((x) => x.nutrition_criteria === 1) },
  ]
  return (
    <div className="pv-slide">
      <Head title="All ten lenders exclude tobacco. None excludes ultra-processed food." />
      <div className="pv-lists-wrap">
        <table className="pv-lists">
          <caption className="sr-only">What each lender’s exclusion list covers</caption>
          <thead>
            <tr>
              <td />
              {lists.map((x) => (
                <th key={x.institution} scope="col">
                  {x.institution.replace(/ (members|Group)?\s*\(.*\)$/, '').replace(/ members$/, '')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label}>
                <th scope="row">{r.label}</th>
                {r.on.map((on, i) => (
                  <td key={i}>
                    <i className={on ? 'is-yes' : 'is-no'} aria-hidden="true" />
                    <span className="sr-only">{on ? 'Yes' : 'No'}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="pv-dotkey" aria-hidden="true">
        <i className="is-yes" /> On the exclusion list <i className="is-no" /> Not on the list
      </p>
      <p className="pv-note">
        <strong>Precedent</strong> The World Bank Group stopped lending for tobacco in 1991.
      </p>
    </div>
  )
}

/* ---------------------------------------------------------------- centre (thesis Part VIII) */
export function CentreSlide({ data }: { data: SiteData }) {
  return (
    <div className="pv-slide pv-dark pv-centre">
      <div className="pv-centre-map" aria-hidden="true">
        <Suspense fallback={null}>
          <HeroMap data={data} />
        </Suspense>
      </div>
      <Head title="What it means" />
      <p className="pv-state">Governments should be aware when the institutions that they own are financing an industry that they regulate.</p>
      <dl className="pv-means">
        <div>
          <dt>More visibility</dt>
          <dd>across the UPF industry and its funding sources</dd>
        </div>
        <div>
          <dt>Nutrition criteria</dt>
          <dd>in development banks’ lending frameworks</dd>
        </div>
        <div>
          <dt>Not a ban</dt>
          <dd>these loans also support jobs, food security and environmental goals</dd>
        </div>
      </dl>
    </div>
  )
}

/* ---------------------------------------------------------------- close */
export function CloseSlide() {
  return (
    <div className="pv-slide pv-split pv-close">
      <div className="pv-split-a">
        <h2 className="pv-h" tabIndex={-1} data-slide-h>
          Limitations
        </h2>
        <ul>
          <li>Amounts are commitments, not money paid out</li>
          <li>25–56% of each lender’s commitments go through banks and funds that do not name the final borrower</li>
          <li>Deciding which firms count as UPF manufacturers involved judgement</li>
          <li>Regional firms’ lobbying is less well documented</li>
          <li>The test covers 52 countries and shows association, not causation</li>
        </ul>
      </div>
      <div className="pv-split-b">
        <h2 className="pv-h">Future research</h2>
        <ul>
          <li>Repeat the test with data from before 2010 and more low-income countries</li>
          <li>Test whether firms that oppose regulation receive more public money</li>
          <li>Apply the approach to other sectors</li>
        </ul>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- loop */
const C = { x: 800, y: 478, rx: 570, ry: 300 }
const at = (deg: number) => ({ x: C.x + C.rx * Math.cos((deg * Math.PI) / 180), y: C.y + C.ry * Math.sin((deg * Math.PI) / 180) })
const RING = `M${C.x},${C.y - C.ry} A${C.rx},${C.ry} 0 1 1 ${C.x - 0.01},${C.y - C.ry}`
const COINS = Array.from({ length: 44 }, (_, i) => ({ r: 4 + ((i * 7) % 5) * 1.5, off: ((i * 13) % 11) - 5, t: i / 44 }))

export function LoopSlide({ seen, onOpen }: { seen: Set<PartId>; onOpen: (id: PartId) => void }) {
  const reduce = useReducedMotion()
  return (
    <div className="pv-slide pv-dark pv-loop">
      <Head title="A reinforcing loop" />
      <svg className="pv-loop-svg" viewBox="0 0 1600 900" aria-hidden="true">
        <defs>
          <radialGradient id="pv-coin" cx="35%" cy="35%">
            <stop offset="0" stopColor="#FBE0C8" />
            <stop offset="0.55" stopColor="#DC7638" />
            <stop offset="1" stopColor="#A9501F" />
          </radialGradient>
        </defs>
        <path d={RING} fill="none" stroke="#DC7638" strokeOpacity={0.1} strokeWidth={46} />
        <path d={RING} fill="none" stroke="#E9B48F" strokeOpacity={0.4} strokeWidth={2} />
        {COINS.map((c, i) => {
          // money circulating clockwise; parked around the ring when motion is reduced
          const p = at(-90 + c.t * 360)
          return reduce ? (
            <circle key={i} cx={p.x} cy={p.y + c.off} r={c.r} fill="url(#pv-coin)" />
          ) : (
            <circle key={i} cy={c.off} r={c.r} fill="url(#pv-coin)">
              <animateMotion dur="36s" begin={`${-c.t * 36}s`} repeatCount="indefinite" path={RING} />
            </circle>
          )
        })}
        {/* direction of travel, halfway between each pair */}
        {LOOP.map((p) => {
          const a = at(p.deg + 36)
          const b = at(p.deg + 37)
          const r = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
          return <path key={p.id} d="M-13,-20 L13,0 L-13,20" transform={`translate(${a.x},${a.y}) rotate(${r})`} fill="none" stroke="#FBE0C8" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        })}
      </svg>
      <div className="pv-nodes">
        {LOOP.map((p) => {
          const pos = at(p.deg)
          return (
            <button key={p.id} type="button" className={`pv-node ${p.tone} ${seen.has(p.id) ? 'is-done' : ''}`} style={{ left: pos.x, top: pos.y }} onClick={() => onOpen(p.id)}>
              {p.title}
            </button>
          )
        })}
        <button type="button" className={`pv-node is-centre ${seen.has('centre') ? 'is-done' : ''}`} style={{ left: C.x, top: C.y }} onClick={() => onOpen('centre')}>
          What it means
        </button>
      </div>
    </div>
  )
}

/** Small picture of the loop with the current part lit, for the button back to it. */
export function MiniLoop({ part }: { part: PartId }) {
  return (
    <svg viewBox="0 0 60 44" aria-hidden="true">
      <ellipse cx={30} cy={22} rx={23} ry={15} fill="none" stroke="currentColor" strokeOpacity={0.45} strokeWidth={1.5} />
      {[...LOOP.map((p) => ({ id: p.id, x: 30 + 23 * Math.cos((p.deg * Math.PI) / 180), y: 22 + 15 * Math.sin((p.deg * Math.PI) / 180) })), { id: 'centre', x: 30, y: 22 }].map((p) => (
        <circle key={p.id} cx={p.x} cy={p.y} r={p.id === part ? 6 : 3} fill={p.id === part ? '#DC7638' : 'currentColor'} />
      ))}
    </svg>
  )
}

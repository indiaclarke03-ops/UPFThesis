/**
 * Section content for the Present tab. Deal, test and grading figures are read
 * from the site's data files (the same numbers the build checks against the
 * thesis); background figures and wording follow the thesis, Parts I–VIII.
 *
 * Each section is one idea and one picture. Detail is spoken, not printed.
 */
import { Fragment, lazy, Suspense, useState, type ReactNode } from 'react'
import { countryName, parentName, type SiteData } from '../lib/data'
import { pct, usdBn, usdM } from '../lib/format'
import { gradeColor } from '../lib/tokens'
import { useReducedMotion } from '../lib/hooks'
import { CiBar, DidLines, MoneyGrid, Tiles } from './viz'

const HeroMap = lazy(() => import('../charts/a012_HeroMap').then((x) => ({ default: x.HeroMap })))

export type PartId = 'lenders' | 'firms' | 'regulate' | 'push' | 'again' | 'centre'
export type SlideId = 'title' | 'question' | 'gap' | 'design' | 'loop' | 'close' | PartId

const LOOP: { id: PartId; title: string; deg: number; color: string }[] = [
  { id: 'lenders', title: 'Public lenders fund UPF makers', deg: 270, color: '#B05A2B' },
  { id: 'firms', title: 'Money concentrates in a few firms', deg: 342, color: '#8F6A0E' },
  { id: 'regulate', title: 'Governments regulate', deg: 54, color: '#0F6E6E' },
  { id: 'push', title: 'Industry pushes back', deg: 126, color: '#9C3B3F' },
  { id: 'again', title: 'Lending continues', deg: 198, color: '#5E4B9E' },
]
export const ORDER: PartId[] = ['lenders', 'firms', 'regulate', 'push', 'again', 'centre']

/* ---------------------------------------------------------------- pieces */
function Head({ title, sub }: { title: ReactNode; sub?: ReactNode }) {
  return (
    <header className="pv-head">
      <h2 className="pv-h" tabIndex={-1} data-slide-h aria-live="polite">
        {title}
      </h2>
      {sub && <p className="pv-sub">{sub}</p>}
    </header>
  )
}
/**
 * Sections that open on a question or a first look and reveal the finding on a
 * click (or the → key). Present.tsx holds the step, so a clicker works too.
 */
export const REVEALS: SlideId[] = ['lenders', 'firms', 'regulate', 'push', 'again']
export interface Step {
  open: boolean
  onOpen: () => void
}
/** the button, then what it reveals, in the same space so nothing jumps */
function Reveal({ open, onOpen, label, children }: Step & { label: string; children: ReactNode }) {
  return (
    <div className={`pv-reveal ${open ? 'is-open' : ''}`}>
      <button type="button" className="pv-show" onClick={onOpen} disabled={open} aria-hidden={open}>
        {label}
      </button>
      <div className="pv-reveal-body">{children}</div>
    </div>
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
          {/* break after each comma, so no phrase is split */}
          {data.meta.title.split(/(?<=,) /).map((line) => (
            <span key={line}>{line} </span>
          ))}
        </h1>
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

/* ---------------------------------------------------------------- background (thesis Part II; claims keep their thesis citations; the last limit is the thesis's own) */
const KNOWN = [
  { k: 'NOVA system', t: 'Groups foods by the extent and purpose of industrial processing. UPFs, such as soft drinks, are group 4.', c: 'Monteiro et al. 2019' },
  { k: 'Health', t: 'UPF consumption is associated with higher risks of multiple chronic diseases.', c: 'Liu et al. 2026' },
  { k: 'UPF transition', t: 'Global UPF sales rose from $1.5 trillion in 2009 to $1.9 trillion in 2023.', c: 'Baker et al. 2025' },
  { k: 'Corporate power', t: 'The eight largest manufacturers held 42% of the industry’s assets in 2021.', c: 'Baker et al. 2025' },
  { k: 'Regulation', t: 'Warning labels, sugary drink taxes and limits on marketing to children are increasing. Binding rules are considered more effective than voluntary ones.', c: 'Scrinis et al. 2025' },
]
const LIMITS: { t: string; c?: string }[] = [
  { t: 'There is a gap in research on financial actors, including development banks.', c: 'Slater et al. 2024' },
  { t: 'Development finance institutions are “insufficiently transparent”.', c: 'Publish What You Fund 2023' },
  { t: 'No existing dataset has linked development finance to UPF firms.' },
]
export function GapSlide() {
  return (
    <div className="pv-slide pv-split pv-back2">
      <div className="pv-split-a">
        <Head title="Background" />
        <h3>What is already known</h3>
        <dl className="pv-known">
          {KNOWN.map((x) => (
            <Fragment key={x.k}>
              <dt>{x.k}</dt>
              <dd>
                {x.t} <cite>{x.c}</cite>
              </dd>
            </Fragment>
          ))}
        </dl>
      </div>
      <div className="pv-split-b">
        <h3>Where research is limited</h3>
        <ul>
          {LIMITS.map((x) => (
            <li key={x.t}>
              {x.t} {x.c && <cite>{x.c}</cite>}
            </li>
          ))}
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
export function DesignSlide() {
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
          <p>By the share of their sales that is ultra-processed (Euromonitor, product lists, lender descriptions)</p>
        </div>
        <div className="pv-scale">
          <span>Under 20%: not counted</span>
          <span>20% or more: counted</span>
        </div>
      </section>
    </div>
  )
}

/* ---------------------------------------------------------------- 1 lenders */
export function LendersSlide({ data, open, onOpen }: { data: SiteData } & Step) {
  const c = data.results.computed
  const named = c.h1.All.m1
  const rest = c.t1_core_usd_m - named
  return (
    <div className="pv-slide">
      <Head
        title={open ? <>Classifying every borrower finds at least {usdBn(c.t1_core_usd_m)}, almost seven times the amount</> : <>Searching lender disclosures for the 30 largest food companies finds {usdM(named, 0)}</>}
        sub={
          <>
            {open ? `${c.t1_deals} deals by four lenders in ${c.n_countries} countries` : `${c.h1.All.deals_named} deals by four lenders`}, 2010–2025. Each square is US$10 million.
          </>
        }
      />
      <MoneyGrid
        label={open ? `${usdM(named, 0)} of ${usdBn(c.t1_core_usd_m)} went to companies on the top-30 list.` : `${usdM(named, 0)} went to companies on the top-30 list.`}
        parts={[
          { key: 'named', value: named, color: COPPER },
          { key: 'rest', value: rest, color: SAND, hidden: !open },
        ]}
      />
      <Reveal open={open} onOpen={onOpen} label="Classify every borrower">
        <ul className="pv-amounts" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <Amount color={COPPER} n={usdM(named, 0)}>
            About one in seven dollars: the borrower is one of the 30 largest food companies
          </Amount>
          <Amount color={SAND} n={usdBn(rest)}>
            Found only by classifying every borrower, mostly national and regional firms
          </Amount>
        </ul>
      </Reveal>
    </div>
  )
}

/* ---------------------------------------------------------------- 2 firms */
const SHORT: Record<string, string> = { 'Yildiz Holding (Ulker/pladis)': 'Yıldız (Ülker)', FrieslandCampina: 'Friesland\u00adCampina' }
const short = (p: string) => SHORT[p] ?? parentName(p).replace(/\s*\(.*\)$/, '').replace(/(-RFL)? Group$/, '')
export function FirmsSlide({ data, open, onOpen }: { data: SiteData } & Step) {
  const [picked, setPicked] = useState<string | null>(null)
  const c = data.results.computed
  const firms = [...data.firms].sort((a, b) => b.t1 - a.t1)
  const top = firms.slice(0, 10)
  const rest = firms.slice(10)
  const f = open && picked ? data.firmByParent.get(picked) : undefined
  const pick = (k: string) => setPicked((p) => (p === k ? null : k))
  const tile = (x: (typeof firms)[number]) => ({ key: x.parent, label: parentName(x.parent), value: x.t1 })
  return (
    <div className="pv-slide">
      <Head title={open ? <>Ten of the {firms.length} company groups received {pct(c.top10_share)} of the money</> : <>{firms.length} company groups received the money. How concentrated is it?</>} />
      <div className="pv-tree">
        <figure style={{ flexGrow: c.top10_share }}>
          <figcaption>{open ? 'The ten largest' : 'Each box is a company group, sized by money'}</figcaption>
          <Tiles live={open} picked={picked} onPick={pick} color={open ? COPPER : SAND} ink="#fff" tiles={top.map((x) => ({ ...tile(x), name: open ? short(x.parent) : undefined }))} />
        </figure>
        <figure style={{ flexGrow: 1 - c.top10_share }}>
          <figcaption>{open ? `${rest.length} other groups` : '\u00a0'}</figcaption>
          <Tiles live={open} picked={picked} onPick={pick} color={SAND} tiles={rest.map(tile)} />
        </figure>
      </div>
      <Reveal open={open} onOpen={onOpen} label="Show the ten largest">
        <p className="pv-note is-two" aria-live="polite">
          {f ? (
            <>
              <strong>{parentName(f.parent)}</strong> {f.t1 >= 1000 ? usdBn(f.t1) : usdM(f.t1, 0)} across {f.n_t1} {f.n_t1 === 1 ? 'deal' : 'deals'}
              {f.countries.length === 0 ? '' : f.countries.length <= 3 ? `, in ${f.countries.map(countryName).join(', ')}` : `, in ${f.countries.length} countries`}. Lent by {Object.entries(f.lenders).filter(([, v]) => v).map(([k]) => k).join(', ')}.
            </>
          ) : (
            <>
              <strong>Turkey</strong> is the largest recipient country: {usdBn(c.turkiye.usd_m)} across {c.turkiye.deals} deals. {c.turkiye_after_2018.deals} of them came after its 2017 soft drinks tax and 2018 advertising limits.
            </>
          )}
        </p>
      </Reveal>
    </div>
  )
}

/* ---------------------------------------------------------------- 3 regulate */
export function RegulateSlide({ data, open, onOpen }: { data: SiteData } & Step) {
  const r = data.results.h3_did_main
  const g = data.results.h3_did_gdp
  const lv = data.results.h3_did_levels
  return (
    <div className="pv-slide">
      <Head
        title={open ? 'No evidence that lending changes after binding regulation' : 'Does lending change after a country brings in binding regulation?'}
        sub={open ? 'The test cannot rule out a change either.' : 'Countries whose first binding rule came in 2013–2019, against countries with none'}
      />
      <div className="pv-charts">
        <DidLines means={data.did.means} groups={r.groups} />
        <Reveal open={open} onOpen={onOpen} label="Show the test result">
          {open && <CiBar b={r.value} lo={r.ci[0]} hi={r.ci[1]} p={p2(r.p)} />}
        </Reveal>
      </div>
      <p className={`pv-note ${open ? '' : 'is-waiting'}`}>
        <strong>Robustness checks</strong> With GDP per capita: {g.value.toFixed(2)} (p = {p2(g.p)}). In dollar levels: −${Math.abs(lv.value).toFixed(0)} (p = {p2(lv.p)}).
      </p>
    </div>
  )
}

/* ---------------------------------------------------------------- 4 push */
export function PushSlide({ data, open, onOpen }: { data: SiteData } & Step) {
  const c = data.results.computed
  const gm = c.grade_money
  const n = (g: number) => data.firms.filter((f) => f.grade === g).length
  return (
    <div className="pv-slide">
      <Head
        title={open ? <>{pct(c.coi_share, 0)} of the money went to groups that opposed health rules</> : <>How much of the {usdBn(c.t1_core_usd_m)} went to groups that opposed health rules?</>}
        sub={open ? <>{pct(c.coi_share_cc_own)} if Coca-Cola bottlers are graded individually</> : 'Each square is US$10 million.'}
      />
      <MoneyGrid
        label={open ? `Grade 3, ${usdBn(gm[3])}. Grade 2, ${usdBn(gm[2])}. Grade 0, ${usdBn(gm[0])}.` : `${usdBn(c.t1_core_usd_m)} in squares of US$10 million.`}
        parts={([3, 2, 0] as const).map((g) => ({ key: String(g), value: gm[g], color: g === 0 || !open ? SAND : gradeColor[g] }))}
      />
      <Reveal open={open} onOpen={onOpen} label="Show who opposed regulation">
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
      </Reveal>
    </div>
  )
}

/* ---------------------------------------------------------------- 5 again */
export function AgainSlide({ data, open, onOpen }: { data: SiteData } & Step) {
  const lists = data.exclusion.filter((x) => x.kind === 'lender')
  const rows = [
    { label: 'Tobacco', on: lists.map((x) => x.excludes_tobacco === 1) },
    { label: 'Ultra-processed food', on: lists.map((x) => x.excludes_UPF_or_unhealthy_food === 1) },
    { label: 'Sugary drinks', on: lists.map((x) => x.excludes_sugary_drinks === 1) },
    { label: 'Any nutrition criteria', on: lists.map((x) => x.nutrition_criteria === 1) },
  ]
  return (
    <div className="pv-slide">
      <Head title={open ? 'All ten lenders exclude tobacco. None excludes ultra-processed food.' : 'All ten lenders exclude tobacco. Do they exclude ultra-processed food?'} />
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
            {rows.map((row, j) => {
              const shown = open || j === 0
              return (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  {row.on.map((on, i) => (
                    <td key={i}>
                      <i className={`${on ? 'is-yes' : 'is-no'} ${shown ? '' : 'is-waiting'}`} style={{ transitionDelay: `${(j - 1) * 260 + i * 45}ms` }} aria-hidden="true" />
                      <span className="sr-only">{shown ? (on ? 'Yes' : 'No') : 'Not shown yet'}</span>
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <Reveal open={open} onOpen={onOpen} label="Show the other products">
        <p className="pv-dotkey" aria-hidden="true">
          <i className="is-yes" /> On the exclusion list <i className="is-no" /> Not on the list
        </p>
        <p className="pv-note">
          <strong>Precedent</strong> The World Bank Group stopped lending for tobacco in 1991.
        </p>
      </Reveal>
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
const LIMITATIONS = [
  ['Commitments only', 'Amounts agreed, not amounts paid out'],
  ['Hidden lending', '25–56% of each lender’s money goes through banks and funds that do not name borrowers'],
  ['Classification', 'The 20% of sales cut-off sometimes took judgement'],
  ['Uneven evidence', 'Regional firms’ lobbying is less well documented'],
  ['Association, not causation', '52 countries and a short period before regulation'],
]
const FUTURE = [
  ['Longer time period', 'Repeat the test with data from before 2010'],
  ['Low-income countries', 'Include more, as UPF markets are still growing there'],
  ['Opposition and funding', 'Do firms that oppose regulation receive more?'],
  ['Other sectors', 'Test for the same gap outside food'],
]
const Points = ({ items }: { items: string[][] }) => (
  <ul className="pv-pts">
    {items.map(([k, t]) => (
      <li key={k}>
        <strong>{k}</strong>
        {t}
      </li>
    ))}
  </ul>
)
export function CloseSlide() {
  return (
    <div className="pv-slide pv-split pv-close">
      <div className="pv-split-a">
        <h2 className="pv-h" tabIndex={-1} data-slide-h>
          Limitations
        </h2>
        <Points items={LIMITATIONS} />
      </div>
      <div className="pv-split-b">
        <h2 className="pv-h">Future research</h2>
        <Points items={FUTURE} />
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
            <button key={p.id} type="button" className={`pv-node ${seen.has(p.id) ? 'is-done' : ''}`} style={{ left: pos.x, top: pos.y, backgroundColor: p.color }} onClick={() => onOpen(p.id)}>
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
      {[...LOOP.map((p) => ({ id: p.id, x: 30 + 23 * Math.cos((p.deg * Math.PI) / 180), y: 22 + 15 * Math.sin((p.deg * Math.PI) / 180), color: p.color })), { id: 'centre', x: 30, y: 22, color: '#DC7638' }].map((p) => (
        <circle key={p.id} cx={p.x} cy={p.y} r={p.id === part ? 6 : 3} fill={p.id === part ? p.color : 'currentColor'} />
      ))}
    </svg>
  )
}

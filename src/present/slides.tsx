/**
 * Slide content for the Present tab. Every figure is read from the site's data
 * files (the same numbers the build checks against the thesis); the wording
 * follows the final thesis (Parts III–VIII).
 */
import { motion as m } from 'framer-motion'
import { lazy, Suspense, type ReactNode } from 'react'
import { CiPlot } from '../charts/a34_Did'
import { parentName, type SiteData } from '../lib/data'
import { pct, usdBn, usdM } from '../lib/format'
import { gradeColor, gradeLabel, incomeColor, LENDERS, lenderColor } from '../lib/tokens'
import { useReducedMotion } from '../lib/hooks'
import { DidLines, ExclGrid, HBars, StackBar } from './viz'

const HeroMap = lazy(() => import('../charts/a012_HeroMap').then((x) => ({ default: x.HeroMap })))

export type PartId = 'lenders' | 'firms' | 'regulate' | 'push' | 'again' | 'centre'
export type SlideId = 'title' | 'question' | 'design' | 'loop' | 'close' | PartId


export interface LoopPart {
  id: PartId
  n: string
  title: string
  part: string
  deg: number
  edge: string
  stat: (d: SiteData) => ReactNode
}
export const LOOP: LoopPart[] = [
  { id: 'lenders', n: '1', title: 'Public lenders fund UPF makers', part: 'Part IV', deg: 180, edge: '#E9B48F', stat: (d) => <>at least {usdBn(d.results.computed.t1_core_usd_m)} · {d.results.computed.t1_deals} deals</> },
  { id: 'firms', n: '2', title: 'Firms expand', part: 'Part IV · Turkey', deg: 270, edge: '#E9E4DA', stat: (d) => <>top 10 groups get {pct(d.results.computed.top10_share)}</> },
  { id: 'regulate', n: '3', title: 'Governments regulate', part: 'Part VI · Mexico', deg: 0, edge: '#7FC8C1', stat: () => <>no clear change in lending after binding rules</> },
  { id: 'push', n: '4', title: 'Industry pushes back', part: 'Part VII', deg: 60, edge: '#E29A8C', stat: (d) => <>{pct(d.results.computed.coi_share)} (or {pct(d.results.computed.coi_share_cc_own)}) to groups opposing rules</> },
  { id: 'again', n: '5', title: 'Lending continues', part: 'Part V', deg: 120, edge: '#E9B48F', stat: () => <>0 of 10 exclusion lists screen UPF</> },
]
export const ORDER: PartId[] = ['lenders', 'firms', 'regulate', 'push', 'again', 'centre']
export const partTitle = (id: PartId) => (id === 'centre' ? 'Public money on both sides' : LOOP.find((p) => p.id === id)!.title)

/* ---------------------------------------------------------------- pieces */
function Head({ kicker, title, sub }: { kicker: string; title: ReactNode; sub?: ReactNode }) {
  return (
    <header className="pv-head">
      <span className="pv-kicker">{kicker}</span>
      <h2 className="pv-h" tabIndex={-1} data-slide-h>
        {title}
      </h2>
      {sub && <p className="pv-sub">{sub}</p>}
    </header>
  )
}
function Big({ n, label, tone }: { n: ReactNode; label: ReactNode; tone?: string }) {
  return (
    <div className="pv-big">
      <div className="pv-big-n" style={tone ? { color: tone } : undefined}>
        {n}
      </div>
      <div className="pv-big-l">{label}</div>
    </div>
  )
}
/** two-decimal p-value, rounded half up as in the thesis (0.205 → 0.21) */
const p2 = (p: number) => (Math.round(p * 100 + 1e-9) / 100).toFixed(2)
const Src = ({ children }: { children: ReactNode }) => <p className="pv-src">{children}</p>

/* ---------------------------------------------------------------- 1. title */
export function TitleSlide({ data }: { data: SiteData }) {
  const c = data.results.computed
  return (
    <div className="pv-slide pv-dark pv-title">
      <div className="pv-title-map">
        <Suspense fallback={null}>
          <HeroMap data={data} />
        </Suspense>
      </div>
      <div className="pv-title-shade" aria-hidden="true" />
      <div className="pv-title-text">
        <span className="pv-kicker">MS thesis · NYU Center for Global Affairs · {data.meta.submitted}</span>
        <h1 className="pv-title-h" tabIndex={-1} data-slide-h>
          Funding What We Regulate
        </h1>
        <p className="pv-title-sub">{data.meta.title}</p>
        <div className="pv-title-num">
          <span className="pv-title-atleast">at least</span> {usdBn(c.t1_core_usd_m)}
        </div>
        <p className="pv-title-lede">
          of public development money to ultra-processed food (UPF) manufacturers, 2010–2025: {c.t1_deals} deals in {c.n_countries} countries from the IFC, EBRD, EIB and
          IDB Invest.
        </p>
        <p className="pv-title-by">
          {data.meta.author} · Advisor: {data.meta.advisor}
        </p>
      </div>
      <ul className="pv-title-key" aria-label="Map key">
        <li>
          <i className="pv-dot" aria-hidden="true" /> One dot = one Tier 1 deal; size = money committed
        </li>
        <li>
          <i className="pv-dot pv-dot-ring" aria-hidden="true" /> Dashed ring = regional or multi-country deal
        </li>
      </ul>
    </div>
  )
}

/* ---------------------------------------------------------------- 2. question */
const QS = [
  { n: 'Q1', part: 'Part IV', q: 'How much public money reaches UPF manufacturers, and how much of it is visible?', test: 'Map every deal; compare it with what a search for the 30 largest food firms in lender disclosures would find.' },
  { n: 'Q2', part: 'Part V', q: 'Do lenders screen out UPFs as they do other harmful products?', test: 'Read 10 lender exclusion lists, using tobacco as the precedent for excluding a legal consumer good.' },
  { n: 'Q3', part: 'Part VI', q: 'Does binding national UPF regulation change how much is lent?', test: 'Difference-in-differences: countries with first binding rules in 2013–19 vs countries with none. Null: no change.' },
  { n: 'Q4', part: 'Part VII', q: 'Are the funded firms the same corporations that oppose regulation?', test: 'Grade every funded parent group 0–3 for litigation, lobbying and interest-group membership (WHO conflict-of-interest lens).' },
]
export function QuestionSlide() {
  return (
    <div className="pv-slide">
      <Head kicker="The question" title="Where, how much, and how visibly does public development finance reach UPF manufacturers, and does it respond to national regulation?" />
      <div className="pv-qgrid">
        {QS.map((q) => (
          <article key={q.n} className="pv-q">
            <div className="pv-q-top">
              <span className="pv-q-n">{q.n}</span>
              <span className="pv-q-part">{q.part}</span>
            </div>
            <p className="pv-q-q">{q.q}</p>
            <div className="pv-q-test">
              <span>What I tested</span>
              {q.test}
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- 3. design */
export function DesignSlide({ data }: { data: SiteData }) {
  const c = data.results.computed
  const steps = [
    { n: '4', l: 'public lenders', s: 'IFC, EBRD, EIB, IDB Invest: project disclosures, 2010–2025' },
    { n: '663', l: 'food-manufacturing commitments', s: 'in 95 countries, every borrower read and coded' },
    { n: 'A + B', l: 'NOVA bands = Tier 1', s: 'at least 20% of sales ultra-processed (the IFC’s “substantial activity” line)' },
    { n: String(c.t1_deals), l: 'Tier 1 deals', s: `${c.n_countries} countries · at least ${usdBn(c.t1_core_usd_m)} at 2024 prices` },
  ]
  const methods = [
    { k: 'Q1', m: 'Descriptive mapping', s: 'by lender, year, income group, country and parent group; visibility gap test' },
    { k: 'Q2', m: 'Document analysis', s: '10 exclusion lists against the tobacco precedent' },
    { k: 'Q3', m: 'Difference-in-differences', s: '52 countries: 18 with binding rules in 2013–19, 34 with none' },
    { k: 'Q4', m: 'Conflict-of-interest grading', s: 'grade 0–3 per parent group (Mialon, Swinburn & Sacks; WHO)' },
  ]
  return (
    <div className="pv-slide">
      <Head kicker="Research design" title="Mixed methods on one hand-built deal dataset" />
      <ol className="pv-funnel">
        {steps.map((s, i) => (
          <li key={i} style={{ ['--i' as string]: i }}>
            <div className="pv-funnel-n">{s.n}</div>
            <div className="pv-funnel-l">{s.l}</div>
            <div className="pv-funnel-s">{s.s}</div>
          </li>
        ))}
      </ol>
      <div className="pv-methods">
        {methods.map((x) => (
          <div key={x.k} className="pv-method">
            <span className="pv-q-n">{x.k}</span>
            <strong>{x.m}</strong>
            <span>{x.s}</span>
          </div>
        ))}
      </div>
      <dl className="pv-defs">
        <div>
          <dt>UPF</dt>
          <dd>NOVA group 4: industrial formulations such as soft drinks, packaged snacks, confectionery and instant foods</dd>
        </div>
        <div>
          <dt>Tier 1 manufacturer</dt>
          <dd>Band A (at least 50% of sales NOVA 4) or Band B (20–49%)</dd>
        </div>
        <div>
          <dt>Money</dt>
          <dd>Board-approved commitments, constant US$ at 2024 prices</dd>
        </div>
        <div>
          <dt>Period</dt>
          <dd>2010–2025, by year of approval</dd>
        </div>
      </dl>
      <Src>
        Sources: lender disclosure portals; Euromonitor (licensed, used only for banding; not shown); GFRP, WHO and NOURISHING policy databases; lender exclusion lists; World Bank
        WDI; Lighthouse Reports lawsuit data. Commitments, not disbursements. The Coca-Cola bottlers are reported both as one “Coca-Cola system” and separately.
      </Src>
    </div>
  )
}

/* ---------------------------------------------------------------- 4a. lenders */
export function LendersSlide({ data }: { data: SiteData }) {
  const c = data.results.computed
  const inc = c.by_income_at_approval
  const named = c.h1.All.m1
  return (
    <div className="pv-slide">
      <Head kicker="1 · Public lenders fund UPF makers · Part IV" title={<>At least {usdBn(c.t1_core_usd_m)}, and only about 1 in 7 dollars is easy to see</>} />
      <div className="pv-cols">
        <div className="pv-col">
          <HBars
            title="Tier 1 money by lender"
            width={680}
            labelW={150}
            rows={LENDERS.map((l) => ({ label: l, value: c.by_lender[l].usd_m, color: lenderColor[l], text: `${usdM(c.by_lender[l].usd_m, 0)} · ${c.by_lender[l].deals} deals` }))}
            axis="US$m committed, 2024 prices. The IFC and EBRD give 77% of the total."
          />
          <StackBar
            title="Who receives it: income group of the borrowing country at approval"
            width={680}
            keyCols={2}
            segs={(['Middle', 'High', 'Regional', 'Low'] as const).map((k) => ({
              key: k,
              label: `${k === 'Regional' ? 'Regional / multi-country' : `${k} income`}: ${usdBn(inc[k].usd_m)} (${inc[k].deals} deals)`,
              value: inc[k].usd_m,
              color: incomeColor[k],
              inner: k === 'Middle' ? 'two-thirds' : undefined,
            }))}
            axis="Share of Tier 1 money, 100% = at least US$6.43bn"
          />
        </div>
        <div className="pv-col">
          <StackBar
            title="Visible in disclosure: deals whose named borrower is one of the 30 largest food firms"
            width={640}
            segs={[
              { key: 'named', label: `Named large firm: ${usdM(named, 0)} (${c.h1.All.deals_named} deals)`, value: named, color: '#B05A2B', inner: '1 in 7' },
              { key: 'other', label: `Found only by classifying every borrower: ${usdM(c.t1_core_usd_m - named, 0)}`, value: c.t1_core_usd_m - named, color: '#E3D3C3', ink: '#14213D' },
            ]}
            axis="Share of Tier 1 money"
          />
          <div className="pv-bigrow">
            <Big n={`${c.h1.All.gap}×`} label="more money than a search of lender disclosures for the big brands would find" tone="#9A4A1F" />
            <Big n={pct(c.top10_share)} label="goes to just 10 parent groups, many national champions (PRAN, Maspex, CMI)" />
          </div>
          <p className="pv-note">
            A lower bound: it excludes firms on the NOVA 3/4 line (about {usdBn(c.band_c_mfg_usd_m, 1)} more) and lending through financial intermediaries, which is
            25–56% of each lender’s commitments and cannot be traced.
          </p>
        </div>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- 4b. firms */
export function FirmsSlide({ data }: { data: SiteData }) {
  const c = data.results.computed
  const t = c.turkiye
  const top = c.top_parents.slice(0, 8)
  return (
    <div className="pv-slide">
      <Head kicker="2 · Firms expand · Part IV and the Turkey case" title="The money concentrates in a few groups, often national champions" />
      <div className="pv-cols">
        <div className="pv-col">
          <HBars
            title="The eight largest recipients (parent groups), coloured by conflict-of-interest grade"
            width={720}
            labelW={250}
            rowH={44}
            rows={top.map((p) => {
              const g = data.firmByParent.get(p.parent)?.grade ?? 0
              return { label: parentName(p.parent).replace(/\s*\(.*\)$/, ''), value: p.usd_m, color: gradeColor[g], text: `${usdM(p.usd_m, 0)} · ${pct(p.share, 0)}` }
            })}
            axis="US$m of Tier 1 money and share of the total"
          />
          <ul className="pv-key" aria-label="Grade key">
            {[0, 2, 3].map((g) => (
              <li key={g}>
                <i style={{ background: gradeColor[g] }} aria-hidden="true" />
                Grade {g}: {gradeLabel[g]}
              </li>
            ))}
          </ul>
        </div>
        <div className="pv-col pv-case pv-case-tur">
          <span className="pv-case-k">Case study · Turkey</span>
          <div className="pv-bigrow">
            <Big n={usdBn(t.usd_m, 2)} label={`${t.deals} deals (${t.by_lender.EBRD} EBRD, ${t.by_lender.IFC} IFC): the largest single recipient`} tone="#9A4A1F" />
            <Big n={usdM(t.yildiz_in_tur, 0)} label="to Ülker (Yildiz Holding), Turkey’s snack market leader" />
          </div>
          <ul className="pv-points">
            <li>
              <strong>
                {c.turkiye_after_2018.deals} deals, {usdM(c.turkiye_after_2018.usd_m, 0)}
              </strong>{' '}
              came after the 2017 widening of the soft-drink tax and the 2018 limits on advertising to children.
            </li>
            <li>Ülker’s sustainability-linked loans target emissions, water and waste. No lender document mentions nutrition.</li>
            <li>Turkey is an EBRD shareholder: a part-owner of the bank financing the products it taxes.</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- 4c. regulate */
export function RegulateSlide({ data }: { data: SiteData }) {
  const r = data.results.h3_did_main
  const g = data.results.h3_did_gdp
  const lv = data.results.h3_did_levels
  return (
    <div className="pv-slide">
      <Head
        kicker="3 · Governments regulate · Part VI"
        title="No evidence that binding UPF rules change lending, and no way to rule a change out"
        sub={`Difference-in-differences, ${r.groups.binding} countries whose first binding rule came in 2013–19 vs ${r.groups.none} with none. Outcome: Tier 1 money per 1,000 people (log).`}
      />
      <div className="pv-cols">
        <div className="pv-col">
          <DidLines means={data.did.means} width={700} height={330} />
        </div>
        <div className="pv-col">
          <figure className="pv-fig">
            <figcaption className="pv-fig-t">The estimate and its 95% confidence interval</figcaption>
            <div className="pv-ci">
              <CiPlot b={r.value} lo={r.ci[0]} hi={r.ci[1]} p={r.p} n={r.n} play />
            </div>
          </figure>
          <p className="pv-note">
            Estimate +{r.value.toFixed(2)} log points, p = {p2(r.p)}, 95% CI −{Math.abs(r.ci[0]).toFixed(2)} to +{r.ci[1].toFixed(2)}: we fail to reject the null. Robustness:
            adding log GDP per capita gives +{g.value.toFixed(2)} (p = {p2(g.p)}); in dollar levels the sign flips to −US${Math.abs(lv.value).toFixed(1)} per 1,000 people (p = {p2(lv.p)}). No robust effect in either direction.
          </p>
        </div>
      </div>
      <div className="pv-strip">
        <span className="pv-case-k">Case study · Mexico</span>
        Sugary-drink tax 2014, mandatory warning labels 2020 (calories sold fell 15% below trend). Funding to Mexico still rose after the rules, and Nestlé, Kellogg and Coca-Cola resisted
        them.
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- 4d. push */
export function PushSlide({ data }: { data: SiteData }) {
  const c = data.results.computed
  const gm = c.grade_money
  const cc = data.firmByParent.get('Coca-Cola system')
  const ne = data.firmByParent.get('Nestle')
  return (
    <div className="pv-slide">
      <Head
        kicker="4 · Industry pushes back · Part VII"
        title={
          <>
            {pct(c.coi_share)} of the money went to groups with documented opposition to health rules ({pct(c.coi_share_cc_own)} if Coca-Cola bottlers are graded on their own)
          </>
        }
      />
      <StackBar
        title="Tier 1 money by the parent group’s conflict-of-interest grade"
        width={1400}
        height={78}
        segs={([3, 2, 0] as const).map((g) => ({
          key: String(g),
          label: `Grade ${g}: ${gradeLabel[g]}${g === 0 ? ' (not proof of none)' : ''}: ${usdBn(gm[g])}, ${c.grade_n[g]} groups`,
          value: gm[g],
          color: gradeColor[g],
          ink: g === 0 ? '#14213D' : '#fff',
          inner: usdBn(gm[g]),
        }))}
        axis="Share of at least US$6.43bn. Grades 2 and 3 raise a WHO-style conflict-of-interest flag; no group was graded 1."
      />
      <div className="pv-cols pv-cols-3">
        <Big n={usdM(c.coi_mean_ge2_usd_m, 0)} label={`average per flagged group (${c.coi_groups_ge2.length} groups) vs ${usdM(c.coi_mean_g0_usd_m, 0)} per grade-0 group`} tone="#A4483A" />
        <div className="pv-firm">
          <strong>Coca-Cola system · grade 3</strong>
          {cc && (
            <span>
              {usdBn(cc.t1, 2)} across {cc.n_t1} deals, while companies in the system are party to {c.mexico_lawsuits_coca_cola} lawsuits against Mexico’s warning labels and soda tax.
            </span>
          )}
        </div>
        <div className="pv-firm">
          <strong>Nestlé · grade 3</strong>
          {ne && (
            <span>
              {usdM(ne.t1)} across {ne.n_t1} deals; filed suit in 2020 against Mexico’s labelling and marketing rules, and its CEO urged suppliers to lobby against the labels.
            </span>
          )}
        </div>
      </div>
      <Src>A flag marks a risk to the independence of health policy, as the WHO defines it, not proof of improper conduct.</Src>
    </div>
  )
}

/* ---------------------------------------------------------------- 4e. again */
export function AgainSlide({ data }: { data: SiteData }) {
  const lists = data.exclusion.filter((x) => x.kind === 'lender')
  const short = (s: string) => s.replace(/\s*\(.*\)$/, '').replace(/ members$/, '')
  return (
    <div className="pv-slide">
      <Head kicker="5 · Lending continues · Part V" title="No lender screens out ultra-processed food. Every one screens out tobacco." />
      <div className="pv-cols">
        <div className="pv-col">
          <ExclGrid
            cols={['Tobacco', 'UPF / unhealthy food', 'Sugary drinks', 'Any nutrition criteria']}
            rows={lists.map((x) => ({ name: short(x.institution), cells: [x.excludes_tobacco, x.excludes_UPF_or_unhealthy_food, x.excludes_sugary_drinks, x.nutrition_criteria] }))}
          />
        </div>
        <div className="pv-col">
          <div className="pv-case">
            <span className="pv-case-k">The tobacco precedent</span>
            <p className="pv-lead">
              The World Bank kept financing tobacco for decades after the health evidence, then excluded it in <strong>1991</strong> once its cost-benefit work showed a net global
              economic loss.
            </p>
          </div>
          <Big n={usdBn(data.results.computed.screen_20)} label="of Tier 1 lending would be caught by a UPF exclusion at the IFC’s own 20% “substantial involvement” threshold: all of it" tone="#9A4A1F" />
          <div className="pv-why">
            <span className="pv-case-k">Why the money keeps flowing</span>
            <ol>
              <li>Impact metrics count people fed and sales, not what the product is.</li>
              <li>Lenders protect returns and credit ratings: large, established food firms are safe clients.</li>
              <li>No organised pressure on lenders, unlike tobacco or fossil fuels.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- 4f. centre */
export function CentreSlide({ data }: { data: SiteData }) {
  const c = data.results.computed
  return (
    <div className="pv-slide pv-dark pv-centre">
      <Head kicker="Closing the loop · Part VII and the Conclusion" title="Public money on both sides of the same fight" />
      <p className="pv-centre-lede">
        Governments, through the development banks they own, fund the firms whose growth creates the need for regulation, and whose resources are used to challenge it. Lending
        continued, including to the companies most active against the rules.
      </p>
      <div className="pv-cols pv-cols-3">
        <Big n={<>≥{usdBn(c.t1_core_usd_m)}</>} label="largely out of sight: disclosed by deal, but not recognisable as UPF finance" tone="#E9B48F" />
        <Big n="0 / 10" label="exclusion lists with any category for it" tone="#E9B48F" />
        <Big n={pct(c.coi_share)} label={<>to groups flagged for opposing regulation ({pct(c.coi_share_cc_own)} with bottlers graded on their own)</>} tone="#E9B48F" />
      </div>
      <ol className="pv-chain" aria-label="The loop, in order">
        {LOOP.map((p) => (
          <li key={p.id} style={{ borderColor: p.edge }}>
            <span style={{ background: p.edge }}>{p.n}</span>
            {p.title}
          </li>
        ))}
        <li className="pv-chain-again" aria-label="and back to 1">↺</li>
      </ol>
      <div className="pv-asks">
        <span className="pv-case-k">What the thesis argues for</span>
        <ul>
          <li>Not a ban: development loans also support jobs, food security and environmental goals.</li>
          <li>Visibility across the UPF industry and its funding sources.</li>
          <li>Governments should know when the banks they own finance an industry they regulate.</li>
          <li>Nutrition criteria in lenders’ frameworks.</li>
        </ul>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- 5. close */
export function CloseSlide() {
  return (
    <div className="pv-slide">
      <Head kicker="Limitations and future research" title="What this study cannot show, and what comes next" />
      <div className="pv-cols">
        <div className="pv-col pv-list">
          <h3>Limitations</h3>
          <ul>
            <li>
              <strong>Commitments, not disbursements:</strong> what lenders approved, not what was paid out.
            </li>
            <li>
              <strong>Intermediated lending is invisible:</strong> 25–56% of each lender’s commitments flow through banks and funds that are not disclosed, so the total is a floor.
            </li>
            <li>
              <strong>Tier 1 coding involves judgement:</strong> the NOVA line between processed and ultra-processed is hard to draw for some firms.
            </li>
            <li>
              <strong>Uneven firm evidence:</strong> multinationals are better documented than regional firms, so grade 0 means “no evidence found”.
            </li>
            <li>
              <strong>The DiD is weak by design:</strong> a three-year pre-period, 52 countries and little power; it measures association, not causation.
            </li>
            <li>It does not show that DFI finance raises UPF consumption; the loop makes that link plausible and worth testing.</li>
          </ul>
        </div>
        <div className="pv-col pv-list pv-list-next">
          <h3>Future research</h3>
          <ul>
            <li>Repeat the difference-in-differences test with a longer pre-period (data before 2010).</li>
            <li>Include more low-income countries, where markets are still forming and regulation may matter most.</li>
            <li>Test whether firms that oppose regulation receive more public money than firms that do not.</li>
            <li>Extend the approach to other sectors: the transparency gap is unlikely to be unique to food.</li>
            <li>Bring public development banks into research on UPF corporate power, while change is still early.</li>
          </ul>
        </div>
      </div>
      <p className="pv-final">
        Public money has been reaching UPF manufacturers largely unnoticed, including firms that oppose the rules their lenders’ shareholder governments adopt.{' '}
        <strong>Thank you. Questions?</strong>
      </p>
    </div>
  )
}

/* ---------------------------------------------------------------- 4. loop */
const CX = 800
const CY = 520
const RX = 520
const RY = 255
const at = (deg: number) => ({ x: CX + RX * Math.cos((deg * Math.PI) / 180), y: CY + RY * Math.sin((deg * Math.PI) / 180) })

export function LoopSlide({ data, seen, onOpen }: { data: SiteData; seen: Set<PartId>; onOpen: (id: PartId) => void }) {
  const reduce = useReducedMotion()
  const arcs = LOOP.map((p, i) => {
    const q = LOOP[(i + 1) % LOOP.length]
    let a1 = q.deg
    if (a1 <= p.deg) a1 += 360
    const s = at(p.deg + 19)
    const e = at(a1 - 19)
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
      <svg className="pv-loop-svg" viewBox="0 0 1600 900" aria-hidden="true">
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
            initial={reduce ? false : { pathLength: 0, opacity: 0 }}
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
              <span className="pv-node-s">{p.stat(data)}</span>
              <span className="pv-node-p">
                {p.part} <span aria-hidden="true">↓</span>
              </span>
            </button>
          )
        })}
        <button type="button" className={`pv-hubc ${seen.has('centre') ? 'is-done' : ''} ${next === 'centre' ? 'is-next' : ''}`} style={{ left: CX, top: CY }} onClick={() => onOpen('centre')}>
          <strong>Public money on both sides</strong>
          <span>What it means {seen.has('centre') ? '✓' : '↓'}</span>
        </button>
      </div>
    </div>
  )
}

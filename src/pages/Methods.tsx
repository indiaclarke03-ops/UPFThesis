/**
 * /methods: follows Part III of the final thesis (Dec 2026): research design,
 * data and sources, coding rules, the regulation test, conflict-of-interest
 * grades, limitations, AI disclosure (Appendix A), data sources (Appendix B),
 * bibliography, where every number comes from, licence notes and downloads.
 */
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Term } from '../components/Term'
import { Skeleton } from '../components/ui'
import { useData } from '../lib/data'
import { PROVENANCE } from '../lib/provenance'
import { bandColor } from '../lib/tokens'
import { BIBLIOGRAPHY, DATA_SOURCES, type Source } from './x_sources'
import './x_methods.css'

const SECTIONS = [
  ['design', 'Research design'],
  ['sources-table', 'Data and sources'],
  ['counting', 'How deals were coded'],
  ['definition', 'What counts as a UPF firm'],
  ['regulation', 'How regulation was coded'],
  ['did-notes', 'The regulation test'],
  ['coi', 'Conflict-of-interest grades'],
  ['limitations', 'Limitations'],
  ['provenance', 'Where every number comes from'],
  ['version', 'Data version & downloads'],
  ['licence', 'Licensed data'],
  ['ai', 'AI disclosure'],
  ['data-sources', 'Data sources (Appendix B)'],
  ['references', 'Bibliography'],
] as const

const FILES = [
  ['deals.json', 'Food-manufacturing deals (663), whitelisted columns, sanitised coding reasons'],
  ['countries.json', 'Per-country totals, income group, regulation timing, regulation-test group'],
  ['country_year.json', 'Country × year Tier 1 and food money, per 1,000 people'],
  ['regulation.json', 'Core regulation events used in the regulation test'],
  ['firms.json', 'Funded parent groups with grades and evidence links'],
  ['lawsuits.json', 'Litigation cases (Lighthouse Reports)'],
  ['exclusion_lists.json', 'Exclusion-list coding (Question 2)'],
  ['did.json', 'Regulation-test group means and country pre/post values (display only)'],
  ['results.json', 'Hand-entered Stata results and headline aggregates'],
  ['meta.json', 'Data version and citation'],
]

const QUESTIONS = [
  ['1', 'Part IV', 'How much public money reaches UPF manufacturers, and how much of it is visible in lenders’ published disclosure?', 'Descriptive mapping and a disclosure-gap test', 'act-2'],
  ['2', 'Part V', 'Do any lenders screen out UPFs, as they do other products harmful to health?', 'Document analysis of 10 exclusion lists, with tobacco as the precedent', 'act-3'],
  ['3', 'Part VI', 'Does UPF regulation change how much lending UPF manufacturers receive?', 'Difference-in-differences test across 52 countries, plus the Mexico case study', 'act-4'],
  ['4', 'Part VII', 'Are the funded firms the same corporations that work against regulation?', 'Grading each funded parent group on its opposition to health rules', 'act-5'],
] as const

const DATA_TABLE = [
  ['Lender deals', 'IFC Project Information Portal, EBRD Investments, EIB Project List, IDB Invest (IATI) project files', 'Every commitment: company, country, year and amount'],
  ['UPF firm evidence', 'Euromonitor Passport 2024, company product lists and lender project descriptions', 'Share of each firm’s sales classified as NOVA 4 (Euromonitor values are licensed and not shown here)'],
  ['Regulation', 'GFRP (UNC), WHO Global Health Observatory, NOURISHING (WCRF), WHO sodium report 2023', 'Country-level UPF regulation, binding or voluntary'],
  ['Exclusion lists', 'DFI policy documents, Norway GPFG, ATNi', 'Are UPFs on any exclusion list? Which other products are screened out?'],
  ['Country-level data', 'World Bank WDI and income classifications, ECB exchange rates, US GDP deflator', 'Population, GDP per person, income group, constant 2024 US$'],
  ['Conflict of interest', 'Lighthouse Reports food-industry litigation data, Lancet series interest-group memberships, lobbying and trade-association evidence', 'An opposition grade for each parent group'],
] as const

function Ref({ s }: { s: Source }) {
  return (
    <li>
      {s.author}. {s.year === 'n.d.' ? '' : `${s.year}. `}
      {s.book ? <em>{s.title}</em> : <>“{s.title}.”</>} {s.container && <>{s.book ? s.container : <em>{s.container}</em>}.</>}{' '}
      {s.url && (
        <a href={s.url} target="_blank" rel="noopener noreferrer">
          {s.url.replace(/^https?:\/\//, '')}
        </a>
      )}
    </li>
  )
}

export default function Methods() {
  const data = useData()
  const { hash } = useLocation()
  const [active, setActive] = useState<string>('version')

  useEffect(() => {
    const on = () => {
      let cur: string = SECTIONS[0][0]
      for (const [id] of SECTIONS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top < 140) cur = id
      }
      setActive(cur)
    }
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    // support /methods#did-notes style anchors inside the hash route
    const id = hash.replace('#', '')
    if (id && data) setTimeout(() => document.getElementById(id)?.scrollIntoView(), 50)
  }, [hash, data])

  const regSources = useMemo(() => {
    if (!data) return []
    const byDomain = new Map<string, Map<string, number>>()
    for (const r of data.regulation) {
      const m = byDomain.get(r.domain) ?? new Map<string, number>()
      const src = (r.source ?? 'Unspecified').split(/[(;]/)[0].trim()
      m.set(src, (m.get(src) ?? 0) + 1)
      byDomain.set(r.domain, m)
    }
    return [...byDomain.entries()]
      .map(([domain, m]) => {
        const sorted = [...m.entries()].sort((a, b) => b[1] - a[1])
        const n = sorted.reduce((s, x) => s + x[1], 0)
        return { domain, main: sorted[0][0], mainN: sorted[0][1], n, others: sorted.length - 1 }
      })
      .sort((a, b) => b.n - a.n)
  }, [data])

  const [refQ, setRefQ] = useState('')
  const refs = useMemo(() => {
    const q = refQ.trim().toLowerCase()
    return q ? BIBLIOGRAPHY.filter((b) => `${b.author} ${b.year} ${b.title} ${b.container ?? ''}`.toLowerCase().includes(q)) : BIBLIOGRAPHY
  }, [refQ])

  if (!data)
    return (
      <div className="container" style={{ paddingTop: 110 }}>
        <Skeleton height={60} style={{ maxWidth: 520, marginBottom: 24 }} />
        <Skeleton height={600} />
      </div>
    )

  const r = data.results
  const c = r.computed
  const base = `${import.meta.env.BASE_URL}data/`
  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="xm-page">
      <header className="xm-hero">
        <div className="container">
          <div className="kicker">Methods &amp; data</div>
          <h1>How the numbers were made</h1>
          <p className="lede" style={{ maxWidth: 760 }}>
            This page follows Part III of the thesis, <em>{data.meta.title}</em>. Every figure on this site comes from the thesis dataset and
            its Stata do-file. The site only adds, counts and divides; it never estimates a statistic of its own.
          </p>
          <p className="small muted" style={{ maxWidth: 760 }}>
            {data.meta.author} · MS in Global Affairs, Center for Global Affairs, NYU · {data.meta.submitted} · Advisor: {data.meta.advisor}
          </p>
        </div>
      </header>

      <div className="container xm-layout">
        <nav className="xm-toc" aria-label="On this page">
          <div className="xm-toc-head">On this page</div>
          <ol>
            {SECTIONS.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} onClick={go(id)} className={active === id ? 'on' : ''} aria-current={active === id ? 'location' : undefined}>
                  {label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <article className="xm-body">
          <section id="design">
            <h2>Research design</h2>
            <p>
              The thesis asks: <strong>where, how much, and how visibly does public development finance flow to the UPF industry, and does it
              respond to national regulation?</strong> It builds a new deal-level dataset of every commitment that four{' '}
              <Term id="dfi">development finance institutions</Term> (the IFC, EBRD, EIB and IDB Invest) made to food manufacturers from 2010
              to 2025: {c.t1_deals} deals to UPF manufacturers in {c.n_countries} countries, drawn from 663 commitments to food manufacturers
              in 95 countries. Four sub-questions, answered with four methods, build the answer.
            </p>
            <ol className="xm-qs">
              {QUESTIONS.map(([n, part, q, how, act]) => (
                <li key={n}>
                  <span className="xm-q-n" aria-hidden="true">
                    {n}
                  </span>
                  <div>
                    <div className="xm-q-part">
                      Question {n} · {part}
                    </div>
                    <p className="xm-q-text">{q}</p>
                    <p className="small muted">
                      {how}. <Link to={`/#${act}`}>See it in the story</Link>
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="small muted">
              Most of the analysis is descriptive. The one statistical test (Question 3) measures association, not cause and effect.
            </p>
          </section>

          <section id="sources-table">
            <h2>Data and sources</h2>
            <div className="xm-prov">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Data</th>
                    <th>Source</th>
                    <th>What it gives</th>
                  </tr>
                </thead>
                <tbody>
                  {DATA_TABLE.map(([d, src, what]) => (
                    <tr key={d}>
                      <td>
                        <strong>{d}</strong>
                      </td>
                      <td>{src}</td>
                      <td>{what}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="small muted">
              Links to every source are under <a href="#data-sources" onClick={go('data-sources')}>Data sources</a> and the{' '}
              <a href="#references" onClick={go('references')}>bibliography</a>.
            </p>
          </section>

          <section id="counting">
            <h2>How deals were coded</h2>
            <ol className="xm-list">
              <li>
                <strong>One deal = one loan or equity investment</strong> by a lender between 2010 and 2025, dated by the year it was approved or
                signed, and converted into <strong>constant 2024 US dollars</strong> using annual average exchange rates (ECB) and the US GDP
                deflator.
              </li>
              <li>
                <strong>Each deal is coded by the borrower’s role:</strong> manufacturer, ingredient processor, or excluded (retail, farming,
                finance, packaging). Only manufacturers of UPFs are reported.
              </li>
              <li>
                <strong>Each firm gets a band</strong> for the share of its sales that are NOVA 4 (see below), from the best available evidence:
                Euromonitor company shares, the firm’s product list, the lender’s project description or, as a last resort, a search of the
                company name.
              </li>
              <li>
                <strong>A deal is <Term id="tier1">Tier 1</Term></strong> when the borrower is a manufacturer in band A or B. Unclear or missing
                evidence means the firm is not counted, so the totals are conservative.
              </li>
              <li>
                <strong>Each Tier 1 firm is linked to its <Term id="parent">parent group</Term></strong> using annual reports, company websites
                and the lenders’ own disclosure.
              </li>
            </ol>
            <h3>Counting rules</h3>
            <ul className="xm-list">
              <li>
                <strong><Term id="commitment">Commitments</Term>, not disbursements.</strong> Each deal is the amount the lender agreed to
                provide. Money actually paid out may be lower, later, or cancelled.
              </li>
              <li>
                <strong>Own account only.</strong> Syndicated and mobilised third-party money is not counted, and neither is{' '}
                <Term id="intermediated">lending through financial intermediaries</Term>, which cannot be traced.
              </li>
              <li>
                <strong>Supply-chain finance</strong> to Tier 1 firms (2 deals, US$135.3m) is a separate measure and is not in the US$6.43bn. The
                thesis’s deal counts by lender, period and income group (for example EIB 13, IDB Invest 10) include these two deals.
              </li>
              <li>
                <strong>Regional deals</strong> (5 deals, US$424.6m) have no single country. They count in totals but not in country maps or
                country-level tests.
              </li>
              <li>
                <strong>Income groups</strong> use the World Bank classification for each year. Lower-middle and upper-middle are combined as
                “Middle”.
              </li>
            </ul>
          </section>

          <section id="definition">
            <h2>What counts as a UPF firm</h2>
            <p>
              Products follow the <Term id="nova">NOVA classification</Term> (Monteiro et al. 2019). NOVA group 4,{' '}
              <Term id="upf">ultra-processed foods</Term>, are industrial formulations such as soft drinks, packaged snacks, sweets,
              mass-produced bread, breakfast cereals, ready meals and instant soups. A practical test: the ingredient list contains at least one
              substance never or rarely used in home kitchens.
            </p>
            <p>
              Each manufacturer gets a band for the share of its sales that come from NOVA 4 products. A deal counts as Tier 1 when the firm is in
              band A or B, that is, <strong>at least 20% of sales</strong>. This follows the IFC’s own threshold for a firm being “substantially
              involved” in an activity.
            </p>
            <table className="data-table xm-bands">
              <thead>
                <tr>
                  <th>Band</th>
                  <th>NOVA 4 share of sales</th>
                  <th>Counted as Tier 1?</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['A', '50% or more', 'Yes'],
                  ['B', '20–49%', 'Yes'],
                  ['C', 'Unclear (NOVA 3 vs 4 could not be confidently drawn)', 'No'],
                  ['D', 'Under 20%', 'No'],
                  ['E', 'Unknown (products could not be identified)', 'No'],
                ].map(([b, s, t]) => (
                  <tr key={b}>
                    <td>
                      <span className="chip" style={{ background: bandColor[b], color: b === 'A' ? '#fff' : 'var(--ink)', borderColor: 'transparent' }}>
                        {b}
                      </span>
                    </td>
                    <td>{s}</td>
                    <td>{t}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="small muted">
              The public data also uses a borderline “C/D” code for firms between C and D; neither counts. Ingredient processors, traders and
              retailers are not Tier 1 even when they supply UPF makers. Every deal in the explorer shows its band and the coding reason; reasons
              that quote licensed market-share data are replaced with “Coded from licensed market-share data (value not shown)”.
            </p>
            <p>
              <strong>That is why the total is “at least” US$6.43bn.</strong> Band C manufacturers, where the line between NOVA 3 and NOVA 4
              could not be drawn, would add about a further US${(c.band_c_mfg_usd_m / 1000).toFixed(1)}bn. Lending through intermediaries is also
              left out.
            </p>
          </section>

          <section id="regulation">
            <h2>How regulation was coded</h2>
            <ol className="xm-list">
              <li>
                <strong>Each type of regulation has one designated source:</strong> front-of-pack labels and sugary-drink and food taxes (GFRP),
                trans-fat limits (WHO GHO and NOURISHING), salt (WHO sodium report), marketing restrictions (NOURISHING and the GFRP marketing
                map).
              </li>
              <li>Every regulation event has a country, a type and the year it came into force.</li>
              <li>
                Each is coded <Term id="binding">binding or voluntary</Term>. Announced, future or unimplemented rules are not counted as binding.
              </li>
            </ol>
            <p>The regulation test uses {data.regulation.length} core events:</p>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Main source</th>
                  <th className="n">Events</th>
                </tr>
              </thead>
              <tbody>
                {regSources.map((s) => (
                  <tr key={s.domain}>
                    <td>{s.domain}</td>
                    <td>
                      {s.main}
                      {s.others > 0 && <span className="muted small"> (+{s.others} supplementary)</span>}
                    </td>
                    <td className="n">{s.n}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section id="did-notes">
            <h2>The regulation test (Part VI): does binding regulation change the flow?</h2>
            <p>
              A <Term id="did">difference-in-differences</Term> test compares two groups of countries in two periods. The{' '}
              <strong>treatment group</strong> is {r.h3_did_main.groups.binding} countries whose first binding UPF rule came into force in{' '}
              <strong>2013–2019</strong>. The <strong>comparison group</strong> is {r.h3_did_main.groups.none} countries with no binding or
              voluntary measure at any point 2010–2025. The before period is 2010–2012 and the after period 2020–2025. Countries already bound by
              2012, or first bound in 2020 or later, are left out.
            </p>
            <div className="xm-model">
              <code>{r.h3_did_main.model}</code>
              <span>
                Y = ln(1 + Tier 1 US$ per 1,000 people), averaged per country and period. Logs keep countries with zero funding in the sample
                and stop a few very large deals dominating. N = {r.h3_did_main.n}.
              </span>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Model</th>
                  <th className="n">Estimate</th>
                  <th className="n">p</th>
                  <th className="n">N</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Main (log points)</td>
                  <td className="n">
                    +{r.h3_did_main.value.toFixed(2)} (95% CI −{Math.abs(r.h3_did_main.ci[0]).toFixed(2)} to {r.h3_did_main.ci[1].toFixed(2)})
                  </td>
                  <td className="n">{r.h3_did_main.p.toFixed(2)}</td>
                  <td className="n">{r.h3_did_main.n}</td>
                </tr>
                <tr>
                  <td>Robustness: + log GDP per person</td>
                  <td className="n">+{r.h3_did_gdp.value.toFixed(2)}</td>
                  <td className="n">{r.h3_did_gdp.p.toFixed(2)}</td>
                  <td className="n">{r.h3_did_gdp.n}</td>
                </tr>
                <tr>
                  <td>Robustness: dollars per 1,000 people, not logs</td>
                  <td className="n">−{Math.abs(r.h3_did_levels.value).toFixed(2)}</td>
                  <td className="n">{r.h3_did_levels.p.toFixed(2)}</td>
                  <td className="n">104</td>
                </tr>
              </tbody>
            </table>
            <p>
              <strong>Reading.</strong> The test finds no evidence of a fall in public money to UPF manufacturers after binding regulation. The
              estimate is not statistically significant, and the <Term id="ci">95% confidence interval</Term> runs from below zero to well above
              it, so the null hypothesis of no change cannot be rejected. The robustness checks do not agree on direction and none is
              significant. The coefficient is not turned into a percentage.
            </p>
            <h3>Methods notes</h3>
            <ul className="xm-list">
              <li>
                <strong>Logs with zeros.</strong> Most country-years have no Tier 1 deal. With many zeros, the size and even the sign of a
                log-points estimate depend on the units of Y (Chen and Roth 2024), which is why the levels check flips sign. The finding is the
                null, not its size.
              </li>
              <li>
                <strong>Two periods.</strong> Averaging each country to one before and one after value avoids serial-correlation bias (Bertrand,
                Duflo and Mullainathan 2004); a single treatment window avoids the bias of staggered adoption (Goodman-Bacon 2021).
              </li>
              <li>
                <strong>Clustered errors.</strong> Each country is observed twice, so standard errors are clustered by country (Cameron and Miller
                2015).
              </li>
              <li>
                <strong>Why a null matters.</strong> A non-significant estimate still says something (Abadie 2020): even binding national rules
                show no visible redirection of public lending.
              </li>
            </ul>
            <p className="small muted">
              Methods references used only on this page: Abadie (2020) <em>AER: Insights</em> 2 (2): 193–208; Bertrand, Duflo and Mullainathan
              (2004) <em>QJE</em> 119 (1): 249–75; Cameron and Miller (2015) <em>J. Human Resources</em> 50 (2): 317–72; Chen and Roth (2024){' '}
              <em>QJE</em> 139 (2): 891–936; Goodman-Bacon (2021) <em>J. Econometrics</em> 225 (2): 254–77.
            </p>
          </section>

          <section id="coi">
            <h2>Conflict-of-interest grades</h2>
            <p>
              Each funded parent group is graded on how strongly it opposes health regulation, using categories from Mialon, Swinburn and Sacks’s
              framework for the corporate political activity of the food industry (interest-group membership, lobbying, litigation). The grade
              records the strongest form of opposition, not how many strategies a group uses.
            </p>
            <ol start={0} className="xm-list xm-grades">
              <li>
                <strong>0, no documented opposition found.</strong> Not proof of no opposition: regional and national firms have a thinner public
                record.
              </li>
              <li>
                <strong>1, membership</strong> of industry interest groups, without opposition to a specific rule.
              </li>
              <li>
                <strong>2, lobbying</strong> for an exemption, or public opposition to a label or tax, directly or through a trade association
                the group belongs to.
              </li>
              <li>
                <strong>3, litigation:</strong> at least one company in the group has taken legal action against a health regulation.
              </li>
            </ol>
            <p>
              A group graded 2 or 3 gets a <Term id="coi">conflict-of-interest</Term> flag, following the WHO’s approach to institutional
              conflicts of interest in nutrition (EB142/23): a flag signals risk, not proof of improper conduct.{' '}
              {(c.coi_share * 100).toFixed(1)}% of Tier 1 money went to flagged groups ({(c.coi_share_cc_own * 100).toFixed(1)}% if Coca-Cola
              bottlers are graded on their own conduct rather than as one Coca-Cola system; the thesis reports both).
            </p>
          </section>

          <section id="limitations">
            <h2>Limitations: what this data cannot see</h2>
            <p className="small muted">Where a limitation changed the design, the more conservative option was chosen, so the findings are more likely to understate than overstate the links.</p>
            <ul className="xm-list">
              <li>
                <strong>Commitments, not disbursements.</strong> The amounts are what lenders agreed to provide, not what was paid out.
              </li>
              <li>
                <strong>Intermediated lending is missing.</strong> 25–56% of each lender’s commitments went through banks and funds that do not
                disclose their end borrowers, so UPF manufacturers financed that way cannot be identified.
              </li>
              <li>
                <strong>Tier 1 involves judgement.</strong> Where evidence on the 20% threshold was unclear, firms were left out (band C, about a
                further US${(c.band_c_mfg_usd_m / 1000).toFixed(1)}bn). This reflects known difficulties in applying NOVA consistently.
              </li>
              <li>
                <strong>Uneven evidence on opposition.</strong> Lobbying and litigation by multinationals are far better documented than by
                regional and national firms, so regional firms may be graded lower than their real political activity.
              </li>
              <li>
                <strong>A small test.</strong> Funding data start in 2010, so the before period is only three years, and the test relies on 52
                countries, which limits its statistical power.
              </li>
              <li>
                <strong>Association, not causation.</strong> Neither the test nor the thesis measures causal effects. Where the money goes is not
                evidence that it causes UPF growth.
              </li>
            </ul>
          </section>

          <section id="provenance">
            <h2>Where every number comes from</h2>
            <p className="small muted">The same entries open from every ⓘ on the site.</p>
            <div className="xm-prov">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Figure</th>
                    <th>Value</th>
                    <th>Source</th>
                    <th>Dataset and filter</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(PROVENANCE).map(([id, p]) => (
                    <tr key={id}>
                      <td>
                        <strong>{p.label}</strong>
                        {p.thesis && <div className="muted small">Thesis: {p.thesis}</div>}
                      </td>
                      <td>{p.value}</td>
                      <td>
                        {p.source}
                        {p.decision && <div className="muted">{p.decision}</div>}
                      </td>
                      <td className="small">
                        <code>{p.dataset}</code>
                        <div className="muted">{p.filter}</div>
                        {p.caveat && <div className="xm-caveat">{p.caveat}</div>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section id="version">
            <h2>Data version &amp; downloads</h2>
            <dl className="xm-facts">
              <dt>Thesis</dt>
              <dd>
                <em>{data.meta.title}</em> (final draft, {data.meta.submitted})
              </dd>
              <dt>Data version</dt>
              <dd>{data.meta.data_version}</dd>
              <dt>Site build</dt>
              <dd>{data.meta.build_date}</dd>
              <dt>Lenders</dt>
              <dd>IFC, EBRD, EIB and IDB Invest, own-account commitments 2010–2025</dd>
              <dt>Stata do-file</dt>
              <dd>
                <code>Data/Stata/do/UPF_Thesis_Master_2026-11-21.do</code> (Part A builds the data, Part B runs the analysis)
              </dd>
              <dt>Checks</dt>
              <dd>
                The build fails unless every canonical number reproduces from the public files (±0.1 US$m, ±0.1 percentage points) and a
                licence scan finds no restricted columns.
              </dd>
            </dl>
            <h3>Download the public data</h3>
            <ul className="xm-files">
              {FILES.map(([f, d]) => (
                <li key={f}>
                  <a href={base + f} download>
                    {f}
                  </a>
                  <span className="muted small">{d}</span>
                </li>
              ))}
            </ul>
            <p className="small muted">
              A CSV of any filtered table is available from the <Link to="/explore">explorer</Link>.
            </p>
          </section>

          <section id="licence">
            <h2>Licensed data</h2>
            <ul className="xm-list">
              <li>Euromonitor Passport values (accessed through NYU’s licence) are used in the thesis only for coding and group summaries, and are not on this site.</li>
              <li>No ATNi-derived row-level data and no PitchBook data are published.</li>
              <li>
                Which individual deals carry a name on the list of the 30 largest food and beverage manufacturers is not published. Only totals
                and ratios are shown, and the disclosure-gap grid does not identify those deals.
              </li>
              <li>The deal-level notes columns are not published, and coding reasons that quote market shares are replaced.</li>
              <li>A build check fails if any restricted column or file name appears in the public data.</li>
            </ul>
          </section>

          <section id="ai">
            <h2>AI disclosure</h2>
            <p>
              As set out in Appendix A of the thesis: Claude (Anthropic) was used as a research assistant in the data collection, organisation and
              coding stages, to help manage a large multi-source dataset. It extracted information from lenders’ public project disclosures,
              helped organise spreadsheets, and applied coding rules that the author defined for classifying UPF firms and regulation. The author
              checked samples of this coding to verify it. Claude Code was used to build this website and its data pipeline.
            </p>
            <p>
              No text of the thesis was written by AI. The research questions, hypotheses, methodological choices and interpretation of the
              results are the author’s own, and the author ran the Stata analysis. Every number on this site is checked against the Stata output
              before the site can build.
            </p>
          </section>

          <section id="data-sources">
            <h2>Data sources (Appendix B)</h2>
            {DATA_SOURCES.map((g) => (
              <div key={g.group}>
                <h3>{g.group}</h3>
                <ul className="xm-srcs">
                  {g.items.map((it) => (
                    <li key={it.name + (it.url ?? '')}>
                      {it.url ? (
                        <a href={it.url} target="_blank" rel="noopener noreferrer">
                          {it.name}
                        </a>
                      ) : (
                        <strong>{it.name}</strong>
                      )}
                      <span className="muted small"> · {it.what}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <h3>Exclusion-list documents as coded</h3>
            <ul className="xm-refs">
              {data.exclusion.map((e) => (
                <li key={e.institution + e.document}>
                  {e.institution.replace(/^(Benchmark|Comparator): /, '')}. {e.version}. <em>{e.document}</em>.{' '}
                  {e.url.split(' ; ').map((u, i) => (
                    <span key={u}>
                      {i > 0 && '; '}
                      <a href={u.trim()} target="_blank" rel="noopener noreferrer">
                        {u.trim().replace(/^https?:\/\//, '').slice(0, 60)}
                        {u.trim().length > 68 ? '…' : ''}
                      </a>
                    </span>
                  ))}
                  . Downloaded 15 November 2026.
                </li>
              ))}
            </ul>
            <p className="small muted">Lawsuit data: Lighthouse Reports food-industry litigation dataset, coded by parent group for this thesis.</p>
          </section>

          <section id="references">
            <h2>Bibliography</h2>
            <p className="small muted">
              The {BIBLIOGRAPHY.length} works cited in the thesis. Links open the DOI or source page in a new tab.
            </p>
            <label className="xm-filter">
              <span className="sr-only">Filter the bibliography</span>
              <input type="search" value={refQ} onChange={(e) => setRefQ(e.target.value)} placeholder="Filter by author, year or word (e.g. Lancet, tobacco, Mexico)" />
            </label>
            <p className="small muted" aria-live="polite">
              {refQ ? `${refs.length} of ${BIBLIOGRAPHY.length} sources` : ''}
            </p>
            <ul className="xm-refs">
              {refs.map((b) => (
                <Ref key={b.author + b.year + b.title} s={b} />
              ))}
            </ul>
            <h3>How to cite</h3>
            <p className="xm-cite">{data.meta.citation}</p>
            <p className="small muted">
              This site: Clarke, India. 2026. <em>{data.meta.site_title}</em>: interactive companion to the thesis. Data version:{' '}
              {data.meta.data_version}.
            </p>
          </section>
        </article>
      </div>
    </div>
  )
}

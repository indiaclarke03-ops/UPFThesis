import * as d3 from 'd3'
import { CiPlot, DidExplainer } from '../charts/a34_Did'
import { RegPanel } from '../charts/a34_RegPanel'
import { statusIn } from '../charts/a34_RegSpread'
import { SwimlaneSet } from '../charts/a34_Swimlane'
import { Info } from '../components/Info'
import { Term } from '../components/Term'
import { ScrollStory } from '../components/ScrollStory'
import { ActEnd, ChartFrame, CountUp } from '../components/ui'
import { exploreHref } from '../lib/aggregate'
import type { SiteData } from '../lib/data'
import { useInView, useIsPhone, useSize } from '../lib/hooks'
import { Link } from 'react-router-dom'
import './a34.css'

const SPREAD_YEARS = [2005, 2012, 2019, 2025]

/** Act 4 · Question 3 (thesis Part VI): does binding regulation change public lending? */
export default function Act4Regulation({ data }: { data: SiteData }) {
  const c = data.results.computed
  const r = data.results.h3_did_main
  const gdp = data.results.h3_did_gdp
  const lev = data.results.h3_did_levels
  const nBind = (y: number) => data.countries.filter((k) => statusIn(k.first_binding, k.first_voluntary, y) === 'binding').length
  const sampleNew = data.countries.filter((k) => k.h4_group === '2 binding').length
  const [ciRef, ciSeen] = useInView<HTMLDivElement>(0.45)
  const phone = useIsPhone()

  const spreadSteps = [
    <p key="0">
      Governments have plenty of tools: <strong>sugary-drink taxes, front-of-pack warning labels, limits on marketing to children, salt and
      trans-fat limits</strong>. In 2005, {nBind(2005)} countries had a <Term id="binding">binding</Term> one.
    </p>,
    <p key="1">
      By 2012 the number reached <strong>{nBind(2012)}</strong>. Mexico’s soda tax and Chile’s warning labels were still to come.
    </p>,
    <p key="2">
      2013–2019 is the wave the test uses: <strong>{sampleNew} countries</strong> where lenders made food deals brought in their first binding
      rule in these years.
    </p>,
    <p key="3">
      By 2025, <strong>{nBind(2025)} countries</strong> had at least one binding UPF rule. Regulating these products is now ordinary policy.
    </p>,
  ]

  const didSteps = [
    <p key="0">
      The test asks one question: <strong>after a country brought in binding rules, did public lending to UPF manufacturers change</strong>,
      compared with countries that never regulated? It takes two snapshots per country, one before and one after, and leaves out the years
      in between, when the rules arrived.
    </p>,
    <p key="1">
      Two groups. <strong>{c.did_groups.binding} countries</strong> brought in their first binding rule in 2013–19;{' '}
      <strong>{c.did_groups.none}</strong> had no binding or voluntary measure at any point from 2010 to 2025.
      <Info id="did_main" />
    </p>,
    <p key="2">
      The averages. In countries with no rules, lending stayed flat at about 0.8. In countries that regulated, it <strong>rose</strong>,
      from about 1.6 to 2.8. Each faint line is one country; many sit at zero.
    </p>,
    <p key="3">
      If regulation steered lenders away, the teal line would bend down, below the dashed “no difference” path. It ends above it. That gap is
      the estimate: <strong>+{r.value.toFixed(2)} log points</strong>. But the shaded bar shows how uncertain it is: it stretches across the
      no-difference point, so the gap cannot be told apart from chance.
    </p>,
  ]

  return (
    <section className="act" id="act-4" aria-labelledby="act-4-title">
      <div className="act-header">
        <span className="act-num">Act 4 · Question 3 · Thesis Part VI</span>
        <h2 id="act-4-title">Does regulation change the flow?</h2>
        <p className="lede">
          Does public lending to ultra-processed food manufacturers fall once a country brings in binding health rules? Either answer matters: a
          fall would show national rules reach public lenders; no fall would show they do not.
        </p>
      </div>

      {/* ---------------------------------------------------- 1. spread */}
      <ScrollStory
        id="act-4-spread"
        steps={spreadSteps}
        stepLabels={['2005', '2012', 'The 2013–19 wave', '2025']}
        graphic={(step, progress) => {
          const i = Math.min(step, SPREAD_YEARS.length - 1)
          const year = i < SPREAD_YEARS.length - 1 ? Math.round(SPREAD_YEARS[i] + (SPREAD_YEARS[i + 1] - SPREAD_YEARS[i]) * Math.min(1, progress * 1.15)) : 2025
          return (
            <ChartFrame
              title="Regulation spreads"
              sub={phone ? undefined : 'UPF rules in force each year. Scroll to move through time, or take the controls: play, pick a measure, overlay the money.'}
              summary={`Countries with a binding UPF rule in force: ${nBind(2005)} in 2005, ${nBind(2012)} in 2012, ${nBind(2019)} in 2019 and ${nBind(2025)} in 2025.`}
              table={{ head: ['Year', 'Countries with a binding rule'], rows: d3.range(2000, 2026).map((y) => [y, nBind(y)]) }}
              source={phone ? 'Core regulation measures (GFRP, WHO, NOURISHING).' : 'Core regulation measures, one designated source per type: GFRP (labels, taxes), WHO GHO and NOURISHING (trans fat, marketing), WHO sodium report (salt).'}
            >
              <RegPanel data={data} scrollYear={year} />
            </ChartFrame>
          )
        }}
      />

      {/* ---------------------------------------------------- 2. swimlanes */}
      <div className="a34-block">
        <div className="a34-block-head">
          <div className="kicker">Lending under the law</div>
          <h3 className="a34-subhead">
            <span className="copper">
              <CountUp value={c.binding_share * 100} format={(v) => `${Math.round(v)}%`} />
            </span>{' '}
            of Tier 1 deals with a country were approved where a binding UPF rule was already in force.
            <Info id="binding_share" />
          </h3>
          <p>
            {c.binding_share_n.binding} of {c.binding_share_n.deals} core deals. Each lane is one country: its rules, and the public money that
            kept arriving. Hover a circle for the deal; add any country.
          </p>
        </div>
        <SwimlaneSet data={data} />
      </div>

      {/* ---------------------------------------------------- 3. the test */}
      <div className="a34-block" style={{ marginBottom: 0 }}>
        <div className="a34-block-head">
          <div className="kicker">The test, step by step</div>
          <h3 className="a34-subhead">
            A <Term id="did">difference-in-differences</Term> test
          </h3>
          <p>Compare how lending changed in countries that regulated with how it changed, over the same years, in countries that did not.</p>
        </div>
        <div className="a34-design">
          <div>
            <span className="k">Who</span>
            <h4>Two groups of countries</h4>
            <p>
              {c.did_groups.binding} whose first binding rule came into force in 2013–2019, and {c.did_groups.none} with no binding or voluntary
              measure, 2010–2025. Countries already regulating by 2012, or starting in 2020 or later, are left out.
            </p>
          </div>
          <div>
            <span className="k">When</span>
            <h4>Two periods</h4>
            <p>Before: 2010–12. After: 2020–25. The years 2013–19, when the rules arrived, sit in between.</p>
          </div>
          <div>
            <span className="k">What is measured</span>
            <h4>Tier 1 money per 1,000 people</h4>
            <p>
              Averaged over each period and logged as ln(1 + Y), so countries with no money stay in and a few very large deals do not dominate.
              Errors are clustered by country.
            </p>
          </div>
        </div>
      </div>
      <ScrollStory
        id="act-4-did"
        steps={didSteps}
        stepLabels={['The question', 'Two groups', 'The averages', 'The gap']}
        graphic={(step) => (
          <ChartFrame
            title="Tier 1 money per 1,000 people, before and after"
            sub={phone ? undefined : 'Group means of ln(1 + US$ per 1,000 people), 52 countries'}
            summary={`Group means of the logged outcome. Binding-rule countries: ${data.did.means.find((m) => m.binding === 1 && m.post === 0)!.ln_y.toFixed(2)} before, ${data.did.means.find((m) => m.binding === 1 && m.post === 1)!.ln_y.toFixed(2)} after. No-rule countries: ${data.did.means.find((m) => m.binding === 0 && m.post === 0)!.ln_y.toFixed(2)} before, ${data.did.means.find((m) => m.binding === 0 && m.post === 1)!.ln_y.toFixed(2)} after.`}
            table={{
              head: ['Country', 'Group', 'Before ln(1+Y)', 'After ln(1+Y)'],
              rows: data.did.countries.map((k) => [k.name, k.binding ? 'Binding' : 'None', k.pre.toFixed(2), k.post.toFixed(2)]),
            }}
            source="Group means match the thesis’s predicted values (Figure 6.2). The estimate and interval are from the Stata regression (Table 6.1); the site does not estimate them."
          >
            <DidExplainer did={data.did} step={step} estimate={r.value} ci={r.ci} />
          </ChartFrame>
        )}
      />

      {/* ---------------------------------------------------- 4. the result */}
      <div className="result-hero" id="act-4-result">
        <div className="kicker">The result</div>
        <p className="result-statement">
          No evidence that public lending to UPF manufacturers changed after binding regulation. The estimate is positive but not
          statistically significant, so the test fails to reject the null of no effect. It cannot rule out a change either: the result is inconclusive.
          <Info id="did_main" />
        </p>
        <div className="result-stats tabular">
          <span>Estimate <b>+{r.value.toFixed(2)}</b> log points</span>
          <span><Term id="ci">95% CI</Term> <b>−{Math.abs(r.ci[0]).toFixed(2)} to +{r.ci[1].toFixed(2)}</b></span>
          <span>p = <b>{r.p.toFixed(2)}</b></span>
          <span>N = <b>{r.n}</b> ({r.groups.binding} binding, {r.groups.none} none; errors clustered by country)</span>
        </div>
        <div ref={ciRef}>
        <ChartFrame
          summary={`Difference-in-differences estimate +${r.value} log points with a 95% confidence interval from ${r.ci[0]} to ${r.ci[1]}. The interval includes zero.`}
          source={`Thesis Table 6.1 · ${r.model}`}
        >
          <CiPlot b={r.value} lo={r.ci[0]} hi={r.ci[1]} p={r.p} n={r.n} play={ciSeen} />
        </ChartFrame>
        </div>

        <div className="a34-takeaway" role="note" style={{ margin: '1.5rem 0 0' }}>
          <span className="a34-takeaway-k">In plain terms</span>
          <p>
            Countries that brought in binding rules did not see public lending to these firms fall. If anything it rose, but the result is too
            uncertain to say it rose either. Binding rules and public lending appear to run on separate tracks.
          </p>
        </div>

        <h3 className="a34-subhead" style={{ fontSize: '1.35rem', margin: '2.2rem 0 0.9rem' }}>
          Why lending might not respond
        </h3>
        <ul className="a34-why">
          <li>
            <b>Rules target shoppers, not lenders</b>
            Warning labels and taxes change what consumers buy, not how manufacturers are financed. Lenders use their own criteria unless they
            choose to align with national rules.
          </li>
          <li>
            <b>The markets are already mature</b>
            Many countries in the sample are far along the shift to ultra-processed diets. Demand is established and profitable, and rules from
            2013 onwards may have come too late to change lending incentives.
          </li>
          <li>
            <b>Too few low-income countries</b>
            Regulation might matter most where the industry is still growing. Low-income countries are too small a share of the sample to test
            separately, a question for future research.
          </li>
        </ul>

        <details className="a34-drawer">
          <summary>Robustness checks and methods notes</summary>
          <div className="a34-drawer-body">
            <table className="data-table" style={{ marginBottom: '1rem' }}>
              <thead>
                <tr>
                  <th scope="col">Model</th>
                  <th scope="col" className="n">Estimate</th>
                  <th scope="col" className="n">p</th>
                  <th scope="col" className="n">N</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Main: ln(1 + Y), errors clustered by country <Info id="did_main" /></td>
                  <td className="n">+{r.value.toFixed(3)} log points</td>
                  <td className="n">{r.p.toFixed(3)}</td>
                  <td className="n">{r.n}</td>
                </tr>
                <tr>
                  <td>Adding log GDP per person <Info id="did_gdp" /></td>
                  <td className="n">+{gdp.value.toFixed(3)} log points</td>
                  <td className="n">{gdp.p.toFixed(3)}</td>
                  <td className="n">{gdp.n}</td>
                </tr>
                <tr>
                  <td>Money in dollars, not logs (US$ per 1,000 people) <Info id="did_levels" /></td>
                  <td className="n">−{Math.abs(lev.value).toFixed(2)} US$ per 1,000</td>
                  <td className="n">{lev.p.toFixed(3)}</td>
                  <td className="n">{r.n}</td>
                </tr>
              </tbody>
            </table>
            <p>
              Adding national income barely moves the estimate, so income differences between the groups do not explain the result. Measuring
              money in dollars rather than logs reverses its direction. The checks disagree on direction and none is significant: there is no
              robust evidence of an effect either way. That is why the site reports the null and its interval, not a size.
            </p>
            <ul>
              <li><b>A short “before”.</b> The lending data start in 2010, so the pre-period is only three years, and the binding group’s average is driven by a spike in 2012.</li>
              <li><b>52 countries.</b> Countries that regulated before the window are left out, which limits the test’s power.</li>
              <li><b>Association, not cause.</b> The test, like the thesis, measures association, not causal effects.</li>
              <li><b>Read the sign and the interval, never a percentage.</b> Most country-periods have no Tier 1 money, so the size of a log effect depends on the units chosen.</li>
            </ul>
            <TrendMini data={data} />
            <p className="small muted" style={{ marginTop: '0.75rem' }}>
              Full methods, sources and references: <Link to="/methods">Methods &amp; data</Link>.
            </p>
          </div>
        </details>
      </div>

      <ActEnd to={exploreHref({ binding: 'yes' })} label="Explore this: deals approved where binding rules were already in force" />
    </section>
  )
}

/** Yearly group means (thesis Figure 6.1). Noisy: most country-years are zero. */
function TrendMini({ data }: { data: SiteData }) {
  const [ref, { width }] = useSize<HTMLDivElement>()
  const H = 200
  const mg = { t: 14, r: 92, b: 24, l: 34 }
  const x = d3.scaleLinear().domain([2010, 2025]).range([mg.l, Math.max(mg.l + 10, width - mg.r)])
  const yMax = d3.max(data.did.trend, (d) => d.ln_y) ?? 1
  const y = d3.scaleLinear().domain([0, yMax]).nice().range([H - mg.b, mg.t])
  const line = d3.line<{ year: number; ln_y: number }>().x((d) => x(d.year)).y((d) => y(d.ln_y))
  const series = [0, 1].map((b) => data.did.trend.filter((d) => d.binding === b))
  return (
    <div ref={ref}>
      <div className="small" style={{ fontWeight: 650 }}>Yearly averages by group (thesis Figure 6.1)</div>
      <div className="small muted">
        Mean ln(1 + US$ per 1,000 people); shaded years are the 2013–19 window when rules arrived. Both groups start at a similar level in 2010;
        the binding group then swings between 0 and 1.8 before the window. Noisy: most country-years are zero.
      </div>
      {width > 0 && (
        <svg width={width} height={H} role="img" aria-label="Yearly mean of logged Tier 1 money per 1,000 people for binding and no-rule countries, 2010 to 2025">
          <rect x={x(2012.5)} width={x(2019.5) - x(2012.5)} y={mg.t} height={H - mg.t - mg.b} fill="#EFEBE3" />
          {y.ticks(3).map((v) => (
            <g key={v}>
              <line x1={mg.l} x2={width - mg.r} y1={y(v)} y2={y(v)} stroke="#E7E1D6" strokeDasharray="2 3" />
              <text x={mg.l - 6} y={y(v)} dy="0.32em" textAnchor="end" fontSize={10} fill="#5E6472">{v}</text>
            </g>
          ))}
          {series.map((s, b) => (
            <g key={b}>
              <path d={line(s) ?? ''} fill="none" stroke={b ? '#0F6E6E' : '#6B7485'} strokeWidth={2} />
              <text x={width - mg.r + 6} y={y(s[s.length - 1].ln_y)} dy="0.32em" fontSize={11} fontWeight={650} fill={b ? '#0F6E6E' : '#6B7485'}>
                {b ? 'Binding' : 'No rule'}
              </text>
            </g>
          ))}
          {[2010, 2013, 2016, 2019, 2022, 2025].map((yr) => (
            <text key={yr} x={x(yr)} y={H - 6} fontSize={10} textAnchor="middle" fill="#5E6472">{yr}</text>
          ))}
        </svg>
      )}
    </div>
  )
}

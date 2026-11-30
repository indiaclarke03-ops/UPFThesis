import { useState } from 'react'
import { FogBars, GapGrid, NamedShareBar, ParentPack, TopTenParents } from '../charts/a012_Act2'
import { ConditionMap } from '../charts/a012_ConditionMap'
import { LenderStream } from '../charts/LenderStream'
import { Info } from '../components/Info'
import { Term } from '../components/Term'
import { ScrollStory } from '../components/ScrollStory'
import { ActEnd, ChartFrame } from '../components/ui'
import { exploreHref, filterDeals, DEFAULT_FILTERS, byYearLender } from '../lib/aggregate'
import type { SiteData } from '../lib/data'
import { countryName, parentName } from '../lib/data'
import { pct, usdBn, usdM } from '../lib/format'
import { LENDERS } from '../lib/tokens'
import './a012_acts.css'

/** Act 2 · Question 1 (thesis Part IV): how much, and how visible. */
export default function Act2Scale({ data }: { data: SiteData }) {
  const c = data.results.computed
  const t1 = filterDeals(data.deals, DEFAULT_FILTERS)
  const rows = byYearLender(t1)
  const [parents, setParents] = useState(false)
  const h1 = c.h1

  /* ---------------------------------------------------------------- 1 scale */
  const lenderShare = (l: keyof typeof c.by_lender) => c.by_lender[l].usd_m / c.t1_core_usd_m
  const scaleSteps = [
    <p key="0">
      Between 2010 and 2025, four public <Term id="dfi">development lenders</Term> committed <strong>at least {usdBn(c.t1_core_usd_m)}</strong>
      <Info id="t1_total" /> to ultra-processed food manufacturers: <strong>{c.t1_deals} deals</strong> in <strong>{c.n_countries} countries</strong>, picked
      out of {data.deals.length} <Term id="commitment">commitments</Term> to food manufacturers in 95 countries.
    </p>,
    <p key="1">
      Two lenders dominate. The World Bank’s <strong>IFC ({usdBn(c.by_lender.IFC.usd_m)})</strong> and the <strong>EBRD ({usdBn(c.by_lender.EBRD.usd_m)})</strong>{' '}
      together gave <strong>{pct(lenderShare('IFC') + lenderShare('EBRD'), 0)}</strong>. The EIB ({pct(lenderShare('EIB'), 0)}) and IDB Invest (
      {pct(lenderShare('IDB Invest'), 0)}) made far fewer deals: {c.by_lender.EIB.deals} and {c.by_lender['IDB Invest'].deals}.
      <Info id="by_lender" />
    </p>,
    <p key="2">
      Lending grew overall, but <strong>not in a straight line</strong>: {usdBn(c.by_period['2010-13'].usd_m)} in 2010–13 ({c.by_period['2010-13'].deals} deals),{' '}
      {usdBn(c.by_period['2014-17'].usd_m)} in 2014–17, a dip in 2018–21 (mostly in 2021, possibly the pandemic), then{' '}
      <strong>{usdBn(c.by_period['2022-25'].usd_m)}</strong> in 2022–25 ({c.by_period['2022-25'].deals} deals).
      <Info id="by_period" />
    </p>,
    <p key="3">
      Why “at least”? The total leaves out manufacturers where the line between processed and ultra-processed could not be drawn with
      confidence: about a further <strong>{usdBn(c.band_c_mfg_usd_m, 1)}</strong>
      <Info id="band_c" />. It also leaves out <Term id="intermediated">money lent through banks and funds</Term> that do not name their borrowers.
      <span className="a012-plain">In plain terms: the true figure is probably higher.</span>
    </p>,
  ]

  /* ------------------------------------------------------------- 2 gap reveal */
  const gapSteps = [
    <p key="0">
      Could the public see this money? Each borrower’s name, as the lender published it, was checked against the{' '}
      <strong>30 largest food and beverage manufacturers</strong> in the ATNi Global Index 2024. Only <strong>{h1.All.deals_named}</strong> of{' '}
      {c.t1_deals} Tier 1 deals matched.
      <Info id="named_deals" />
    </p>,
    <p key="1">
      The other {c.t1_deals - h1.All.deals_named} are ultra-processed food manufacturers too. They just do not carry a famous name, so a reader of the
      lenders’ disclosures would not recognise them.
    </p>,
    <p key="2">
      In money: <strong>{usdM(h1.All.m1, 0)}</strong> went to recognisable names, out of <strong>{usdM(h1.All.m2, 0)}</strong>. So only{' '}
      <strong>about one dollar in seven</strong> is visible this way. The real scale is almost seven times what it appears (
      <Term id="disclosure">disclosure gap</Term> {h1.All.gap?.toFixed(2)}).
      <Info id="h1_gap" />
    </p>,
    <p key="3">
      The pattern holds at each lender with a named borrower, and is largest at the EBRD. IDB Invest named none at all. Even counting researched
      parent companies, the overall gap is still <strong>{h1.All.gap_parent?.toFixed(1)}</strong>.
      <Info id="h1_gap_lender" />
      <span className="a012-plain">In plain terms: most of this public money is hard to see from what lenders publish.</span>
    </p>,
  ]

  /* ---------------------------------------------------------------- 4 parents */
  const top3 = c.top_parents.slice(0, 3)
  const packSteps = [
    <p key="0">
      The money went to <strong>{c.n_parent_groups} <Term id="parent">parent groups</Term></strong>. Each circle is one, sized by its Tier 1 money. Hover
      or tap to see who they are.
    </p>,
    <p key="1">
      The largest is the <strong>{parentName(top3[0].parent)}</strong>: {usdBn(top3[0].usd_m)}, or <strong>{pct(top3[0].share, 0)}</strong> of the
      total. Next come <strong>{parentName(top3[1].parent)}</strong> ({usdM(top3[1].usd_m, 0)}) and <strong>{parentName(top3[2].parent)}</strong> (
      {usdM(top3[2].usd_m, 0)}).
      <Info id="top_parents" />
    </p>,
    <p key="2">
      It is concentrated. The top five groups received <strong>{pct(c.top5_share)}</strong> of the money; the top ten received{' '}
      <strong>{pct(c.top10_share)}</strong>.
    </p>,
    <p key="3">
      But most of the top ten are not global giants. They are <strong>national and regional champions</strong> such as PRAN in Bangladesh, Maspex in
      Poland and CMI in Central America: market leaders at home, often missing from the global lists used to track the industry.
      <span className="a012-plain">In plain terms: blaming only multinationals misses much of where the money goes.</span>
    </p>,
  ]

  const inc = c.by_income_at_approval
  const located = c.money_with_country.usd_m
  const [tur, egy] = c.top_countries

  return (
    <section className="act" id="act-2" aria-labelledby="act-2-title">
      <div className="act-header">
        <span className="act-num">Act 2 · Question 1 · Thesis Part IV</span>
        <h2 id="act-2-title">How much, and how visible</h2>
        <p className="lede">
          How much public money reaches ultra-processed food manufacturers, and how much of it can you actually see in what lenders publish? The
          answer: billions, and very little of it.
        </p>
      </div>

      {/* 1 · Scale */}
      <ScrollStory
        id="act-2-scale"
        steps={scaleSteps}
        stepLabels={['Total', 'By lender', 'The trend', 'Why “at least”']}
        graphic={(step) => (
          <ChartFrame
            title="Public money to ultra-processed food manufacturers"
            sub="Core Tier 1 commitments by approval year and lender, US$ at 2024 prices"
            summary={`Core Tier 1 money by year, 2010–2025, stacked by lender. Total at least ${usdBn(c.t1_core_usd_m)}. Four-year totals: 2010–13 ${usdBn(c.by_period['2010-13'].usd_m)}, 2014–17 ${usdBn(c.by_period['2014-17'].usd_m)}, 2018–21 ${usdBn(c.by_period['2018-21'].usd_m)}, 2022–25 ${usdBn(c.by_period['2022-25'].usd_m)}.`}
            table={{ head: ['Year', ...LENDERS, 'Total'], rows: rows.map((r) => [r.year, ...LENDERS.map((l) => r[l].toFixed(1)), LENDERS.reduce((s, l) => s + r[l], 0).toFixed(1)]) }}
            explore={{ to: exploreHref({}), label: 'Explore every deal' }}
          >
            <LenderStream deals={t1} mode={step === 0 ? 'total' : step === 1 ? 'lenders' : 'periods'} trend={step === 2} peaks={step === 0} />
            {step === 3 && (
              <div className="a012-atleast" aria-hidden="true">
                <div className="a012-atleast-bar">
                  <span className="counted" style={{ flex: c.t1_core_usd_m }}>
                    Counted: {usdBn(c.t1_core_usd_m)}
                  </span>
                  <span className="bandc" style={{ flex: c.band_c_mfg_usd_m }}>
                    + ~{usdBn(c.band_c_mfg_usd_m, 1)} unclear
                  </span>
                  <span className="fog">+ ?</span>
                </div>
                <div className="a012-atleast-key small muted">
                  <span>Tier 1 total</span>
                  <span>NOVA 3 or 4 unclear (band C)</span>
                  <span>Lent through intermediaries: unknown</span>
                </div>
              </div>
            )}
          </ChartFrame>
        )}
      />

      {/* 2 · Disclosure gap */}
      <div className="a012-section-break">
        <div className="kicker">The disclosure gap</div>
        <h3>Most of the money goes to firms nobody would recognise</h3>
      </div>
      <ScrollStory
        id="act-2-gap"
        steps={gapSteps}
        stepLabels={['Named', 'All deals', 'In money', 'By lender']}
        graphic={(step) => (
          <ChartFrame
            title={step < 2 ? 'The 153 Tier 1 deals, by lender' : 'Named versus all Tier 1 money, by lender'}
            sub={step < 1 ? 'Lit: deals whose published borrower name is on the ATNi list of the 30 largest food and beverage manufacturers' : 'Every square is one Tier 1 deal'}
            summary={`Unit grid of ${c.t1_deals} Tier 1 deals by lender. ${h1.All.deals_named} carry a listed name. Gap ratio (all Tier 1 money ÷ money to named borrowers): pooled ${h1.All.gap}, IFC ${h1.IFC.gap}, EBRD ${h1.EBRD.gap}, EIB ${h1.EIB.gap}, IDB Invest undefined. With parent companies: pooled ${h1.All.gap_parent}.`}
            table={{
              head: ['Lender', 'Tier 1 deals', 'Named deals', 'Named US$m', 'All US$m', 'Gap', 'Gap with parents'],
              rows: [...LENDERS, 'All' as const].map((l) => [l, h1[l].deals, h1[l].deals_named, h1[l].m1.toFixed(1), h1[l].m2.toFixed(1), h1[l].gap?.toFixed(2) ?? 'n/a', h1[l].gap_parent?.toFixed(2) ?? 'n/a']),
            }}
            source="Which deals are lit is not identified: the row-level list matches use licensed data. Counts and sums only."
          >
            <div className="a012-hide-stacked" style={{ minHeight: 120 }}>
              {step >= 2 && (
                <p className="a012-bigtype" style={{ margin: '0 0 1rem' }}>
                  About <em>one dollar in seven</em> went to a firm you would recognise from the lender’s disclosure. The other six went to UPF
                  manufacturers that are not visible by name.
                </p>
              )}
              {step === 1 && (
                <p className="a012-bigtype" style={{ margin: '0 0 1rem', color: 'var(--muted)' }}>
                  {c.t1_deals - h1.All.deals_named} more deals develop into view.
                </p>
              )}
              {step === 0 && (
                <p className="a012-bigtype" style={{ margin: '0 0 1rem' }}>
                  <em>{h1.All.deals_named}</em> of {c.t1_deals} deals are visible by name.
                </p>
              )}
            </div>
            <GapGrid data={data} step={step} parents={parents} onParents={setParents} />
            {step >= 3 && (
              <p className="small" style={{ marginTop: 8 }}>
                Pooled gap: <b className="num">{(parents ? h1.All.gap_parent : h1.All.gap)?.toFixed(2)}</b>{' '}
                {parents ? '(counting researched parent companies)' : '(names as published)'}. A gap above 1 means money is going to firms you cannot recognise by
                name.
              </p>
            )}
          </ChartFrame>
        )}
      />

      {/* 3 · Fog */}
      <div className="a012-section-break">
        <div className="kicker">The money you cannot see at all</div>
        <h3>Between 25% and 56% of each lender’s commitments go through intermediaries</h3>
        <p className="muted">
          Loans to banks and investment funds are lent on to firms the lenders do not name. The IFC’s own accountability office says it “knows very
          little” about where that money ends up. Whatever reaches UPF manufacturers this way cannot be traced, so it is not in the US$6.43bn.
        </p>
      </div>
      <div className="narrow" style={{ maxWidth: 900, marginTop: '2rem' }}>
        <ChartFrame
          summary={`Share of each lender's commitments through financial intermediaries: ${c.intermediated.map((r) => `${r.lender} ${Math.round(r.share * 100)}%`).join(', ')}.`}
          table={{ head: ['Lender', 'Currency', 'Intermediated bn', 'All lending bn', 'Share'], rows: c.intermediated.map((r) => [r.lender, r.currency, r.intermediated_bn, r.all_bn, `${Math.round(r.share * 100)}%`]) }}
          source="Master workbook, sheet H1_Intermediated; lenders’ own portfolio files, 2010–2025, nominal."
        >
          <FogBars data={data} />
        </ChartFrame>
      </div>

      {/* 4 · Who gets it */}
      <div className="a012-section-break">
        <div className="kicker">Who gets it</div>
        <h3>Eighty-two groups, a handful of giants, and many regional champions</h3>
      </div>
      <ScrollStory
        id="act-2-parents"
        side="right"
        steps={packSteps}
        stepLabels={['82 groups', 'Top three', 'Concentration', 'Home champions']}
        graphic={(step) => (
          <ChartFrame
            title="Parent groups receiving Tier 1 money"
            sub="Circle area = core Tier 1 money, 2010–2025"
            summary={`Circle pack of ${c.n_parent_groups} parent groups. Largest: ${c.top_parents.slice(0, 5).map((p) => `${parentName(p.parent)} ${usdM(p.usd_m)}`).join('; ')}. Top 5 share ${pct(c.top5_share)}, top 10 ${pct(c.top10_share)}.`}
            table={{ head: ['Parent group', 'US$m', 'Deals', 'Share'], rows: data.firms.map((f) => [parentName(f.parent), f.t1.toFixed(1), f.n_t1, pct(f.t1 / c.t1_core_usd_m)]) }}
            explore={{ to: exploreHref({}), label: 'Explore the groups' }}
          >
            {step >= 3 ? (
              <div style={{ padding: '0.5rem 0' }}>
                <TopTenParents data={data} />
                <details className="a012-more">
                  <summary>Counting parent companies, how much reaches groups on the top-30 list?</summary>
                  <div style={{ marginTop: '0.6rem' }}>
                    <NamedShareBar data={data} />
                    <p className="small muted" style={{ marginTop: '0.6rem' }}>
                      About {pct(c.named_list_share, 0)} ({usdM(h1.All.m1b, 0)} of {usdM(h1.All.m2, 0)}) once each borrower is traced to its owner. That
                      takes research the lenders’ disclosures do not provide.
                      <Info id="named_share" />
                    </p>
                  </div>
                </details>
              </div>
            ) : (
              <>
                <ParentPack data={data} step={step} />
                {step === 2 && (
                  <div className="a012-stat-row a012-hide-stacked">
                    <div className="a012-stat">
                      <b>{pct(c.top5_share)}</b>
                      <span>to the top 5 groups</span>
                    </div>
                    <div className="a012-stat">
                      <b>{pct(c.top10_share)}</b>
                      <span>to the top 10</span>
                    </div>
                    <div className="a012-stat">
                      <b>{usdM(c.median_deal)}</b>
                      <span>
                        median deal <Info id="median_deal" />
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}
          </ChartFrame>
        )}
      />

      {/* 5 · Where it goes */}
      <div className="a012-section-break">
        <div className="kicker">Where it goes</div>
        <h3>Two-thirds went to middle-income countries</h3>
        <p className="muted">
          {c.n_countries} countries received Tier 1 money, plus {c.regional.deals} regional deals. Most went to middle-income markets, where
          ultra-processed food sales are rising fastest and traditional diets have not yet been displaced. The patterns below describe where the money
          went, not what it caused.
        </p>
        <div className="a012-geo-stats">
          <div className="a012-stat">
            <b>{pct(inc.Middle.usd_m / c.t1_core_usd_m, 0)}</b>
            <span>
              to middle-income countries ({usdBn(inc.Middle.usd_m)}, {inc.Middle.deals} deals), by income group at approval
            </span>
          </div>
          <div className="a012-stat">
            <b>{usdM(inc.Low.usd_m, 0)}</b>
            <span>to low-income countries, against {usdBn(inc.High.usd_m)} to high-income ones</span>
          </div>
          <div className="a012-stat">
            <b>{(tur.usd_m / egy.usd_m).toFixed(1)}×</b>
            <span>
              {countryName(tur.name)} ({usdBn(tur.usd_m)}) received more than twice the next country, {countryName(egy.name)}
            </span>
          </div>
          <div className="a012-stat">
            <b>{pct(c.top_countries.slice(0, 5).reduce((s, x) => s + x.usd_m, 0) / c.t1_core_usd_m, 0)}</b>
            <span>
              of all Tier 1 money went to the top five countries ({pct(c.top5_countries_share_of_located, 0)} of the {usdBn(located)} that can be placed in a single country)
              <Info id="top_countries" />
            </span>
          </div>
        </div>
        <p className="small" style={{ marginTop: '1rem' }}>
          <strong>Why Germany and the Netherlands?</strong> They make the top ten because of EIB loans to Müller and FrieslandCampina for research and
          production inside the EU: shareholder governments of the EIB financing UPF manufacturers within their own borders.
        </p>
      </div>
      <div className="container" style={{ marginTop: '2rem' }}>
        <ChartFrame
          title="Tier 1 money by country, 2010–2025"
          sub="Use the buttons to change the conditions; hover a country for its total, deals and income group"
          summary={`Choropleth of Tier 1 money. Top five: ${c.top_countries.slice(0, 5).map((t) => `${countryName(t.name)} ${usdM(t.usd_m)}`).join('; ')}. Middle-income countries took ${pct(inc.Middle.usd_m / c.t1_core_usd_m, 0)} of all Tier 1 money (income group at approval).`}
          table={{
            head: ['Country', 'Tier 1 US$m', 'Deals', 'Per 1,000 people (US$)', 'Income 2010'],
            rows: data.countries
              .filter((k) => k.t1 > 0)
              .sort((a, b) => b.t1 - a.t1)
              .map((k) => [countryName(k.name), k.t1.toFixed(1), k.n_t1, k.t1_per1000?.toFixed(0) ?? '—', k.income2010 ?? '—']),
          }}
          explore={{ to: exploreHref({}), label: 'Explore by country' }}
        >
          <ConditionMap data={data} />
        </ChartFrame>
      </div>

      <ActEnd to={exploreHref({})} label="Explore this: all 153 Tier 1 deals" />
    </section>
  )
}

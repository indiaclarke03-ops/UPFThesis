import * as d3 from 'd3'
import { useState } from 'react'
import { MexicoTimeline } from '../charts/a567_MexicoTimeline'
import { TurkiyeFlow, type TurView } from '../charts/a567_TurkiyeFlow'
import { Info } from '../components/Info'
import { ScrollStory } from '../components/ScrollStory'
import { Term } from '../components/Term'
import { ActEnd, ChartFrame, Toggle } from '../components/ui'
import { exploreHref } from '../lib/aggregate'
import { parentName, type SiteData } from '../lib/data'
import { pct, usdM } from '../lib/format'
import { useIsPhone } from '../lib/hooks'
import { lenderColor } from '../lib/tokens'
import './a567_acts.css'

const YILDIZ = 'Yildiz Holding (Ulker/pladis)'

/** Act 6 · Two case studies, each chosen by a stated rule. */
export default function Act6Cases({ data }: { data: SiteData }) {
  const c = data.results.computed
  // Buttons can override the scroll-driven view; scrolling to a new step resets it.
  const [turView, setTurView] = useState<TurView | null>(null)
  const [mexStage, setMexStage] = useState<number | null>(null)
  const phone = useIsPhone()

  /* ---------------------------------------------------------------- Turkey */
  const tur = data.deals.filter((d) => d.iso3 === 'TUR' && d.tier1)
  const turReg = data.regulation.filter((e) => e.iso3 === 'TUR')
  const yDeals = tur.filter((d) => d.parent === YILDIZ)
  const cci = data.deals.find((d) => d.regional && d.tier1 && /Coca-Cola Icecek/i.test(d.company ?? '')) ?? null
  const turTotal = d3.sum(tur, (d) => d.t1 ?? 0)
  const yTotal = d3.sum(yDeals, (d) => d.t1 ?? 0)
  const ebrdTotal = d3.sum(tur.filter((d) => d.lender === 'EBRD'), (d) => d.t1 ?? 0)
  const stepView = (step: number): TurView => (step === 0 ? 'lenders' : step === 2 ? 'time' : 'firms')
  const trOthers = ['Uludag', 'Kervan']
    .map((p) => ({ p, v: d3.sum(tur.filter((d) => d.parent === p), (d) => d.t1 ?? 0), n: tur.filter((d) => d.parent === p).length }))
    .filter((o) => o.n)
  const trLine = trOthers.map((o) => `${parentName(o.p)} (${usdM(o.v, 0)}, ${o.n} deals)`).join(' and ')
  const coke = data.firms.find((f) => f.parent === 'Coca-Cola system')
  const nestle = data.firms.find((f) => f.parent === 'Nestle')
  const cokeMx = c.mexico_lawsuits_coca_cola ?? 0
  const TUR_TITLES: Record<TurView, [string, string]> = {
    lenders: ['Turkey: who lent to whom', 'Line thickness = core Tier 1 money. Hover a lender or firm to isolate its flows.'],
    firms: ['Turkey: where the money went', 'Core Tier 1 money by parent group, 2010–2025, split by lender (2024 US$)'],
    time: ['Turkey: the money kept coming as rules arrived', 'Running total of core Tier 1 money; each dot is a deal. Bars below show rules in force.'],
  }

  const turSteps = [
    <p key="0">
      Turkey is the largest single recipient: <strong>{c.turkiye.deals} Tier 1 deals, {usdM(c.turkiye.usd_m)}</strong>
      <Info id="turkiye" />, {pct(c.turkiye.usd_m / c.t1_core_usd_m, 0)} of all Tier 1 money. The EBRD made {c.turkiye.by_lender.EBRD} of the deals; the IFC
      made {c.turkiye.by_lender.IFC}.
    </p>,
    <p key="1">
      Most of it went to home-grown groups, not global brands. <strong>Ülker</strong>, the flagship brand of Yıldız Holding, received{' '}
      <strong>{usdM(c.turkiye.yildiz_in_tur)}</strong> across {yDeals.length} deals. Next came {trLine}.
    </p>,
    <p key="2">
      The money kept coming under some of the strongest rules any government has passed: a 25% tax on sweetened soft drinks (on colas since 2002, widened in
      2017) and, from 2018, limits on advertising such foods around children’s programmes. <strong>{c.turkiye_after_2018.deals} deals worth{' '}
      {usdM(c.turkiye_after_2018.usd_m)}</strong> came from 2018 on.
    </p>,
    <p key="3">
      Since 2023 Ülker has received four <strong>sustainability-linked</strong> deals from the EBRD and the IFC, tied to cutting emissions, water use and waste.
      None of the lender documents mentions nutrition: the loans target how Ülker operates, not what it sells.
    </p>,
  ]

  /* ----------------------------------------------------------------- Mexico */
  const mex = data.deals.filter((d) => d.iso3 === 'MEX')
  const mexReg = data.regulation.filter((e) => e.iso3 === 'MEX')
  const mexLaw = data.lawsuits.filter((l) => l.country === 'Mexico')
  const funded = new Set(mex.filter((d) => d.tier1 && d.parent).map((d) => d.parent!))
  const litigants = Array.from(funded).filter((p) => mexLaw.some((l) => l.parent === p))
  const litCount = (p: string) => mexLaw.filter((l) => l.parent === p).length
  const naturasol = d3.sum(mex.filter((d) => d.parent === 'Naturasol'), (d) => d.t1 ?? 0)
  const sc = mex.filter((d) => d.measure === 'supply-chain')
  const labels2020 = mexLaw.filter((l) => l.filed === 2020).length

  const mexSteps = [
    <p key="0">
      Around 75% of Mexican adults and 40% of children and adolescents are overweight or obese, in what has been called the world’s largest soft-drink market.
      Mexico regulates hard: a sugary-drink tax from 2014 (raised in 2026), an 8% tax on energy-dense “non-essential” foods, and from October 2020 mandatory black
      warning labels. After the labels, calories sold were 15% below the pre-policy trend while sales volume held steady: firms reformulated.
    </p>,
    <p key="1">
      Mexico had <Term id="binding">binding rules</Term> in the test window, yet public lending there rose after them: <strong>{usdM(naturasol)}</strong> of core
      Tier 1 money to Naturasol, plus <strong>{usdM(d3.sum(sc, (d) => d.amount ?? 0))}</strong> of supply-chain finance (dashed circles).
    </p>,
    <p key="2">
      Industry fought back. Lighthouse Reports records <strong>{c.mexico_lawsuits} lawsuits</strong>
      <Info id="mexico_lawsuits" /> against health rules in Mexico; {labels2020} were filed in 2020 alone, the year the labels arrived. Firms also warned of lost
      jobs, pushed their own voluntary labels through the trade body ConMexico, and in November 2019 Nestlé’s chief executive wrote to suppliers urging them to
      lobby against the labels.
    </p>,
    <p key="3">
      Some litigants also received public money: {litigants.map((p) => `${parentName(p).replace(' (Alfa)', '')} (${litCount(p)} case${litCount(p) === 1 ? '' : 's'})`).join(' and ')}{' '}
      in Mexico itself. Beyond Mexico, the Coca-Cola system ({cokeMx} cases here) received {usdM(coke?.t1 ?? 0, 0)} and Nestlé {usdM(nestle?.t1 ?? 0, 1)} in
      Tier 1 deals elsewhere.
    </p>,
  ]

  return (
    <section className="act" id="act-6" aria-labelledby="act-6-title">
      <div className="act-header">
        <span className="act-num">Act 6 · Case studies · Thesis Parts IV and VI</span>
        <h2 id="act-6-title">Two countries, up close</h2>
        <p className="lede">
          Turkey is the largest single recipient of Tier 1 money. Mexico is a standout case of firms fighting regulation that is already in force. In both, the
          money kept flowing as the rules arrived.
        </p>
      </div>

      {/* ------------------------------------------------------ Turkey */}
      <div className="a567-case-head">
        <div className="a567-case-no" aria-hidden="true">
          I
        </div>
        <div>
          <span className="a567-rule-tag">The largest recipient · Thesis Part IV</span>
          <h3 style={{ marginBottom: '0.3rem' }}>Turkey: national champions with public money</h3>
          <p className="muted" style={{ margin: 0 }}>
            Turkey has been an EBRD shareholder since the bank was founded. Its government taxes sugary drinks and limits advertising to children, and so part-owns a
            bank that finances the firms making those products.
          </p>
        </div>
      </div>
      <ScrollStory
        id="act-6-turkiye"
        steps={turSteps}
        onStep={() => setTurView(null)}
        graphic={(step) => {
          const v = turView ?? stepView(step)
          return (
          <ChartFrame
            title={TUR_TITLES[v][0]}
            sub={TUR_TITLES[v][1]}
            summary={`Turkey received ${c.turkiye.deals} Tier 1 deals worth ${usdM(c.turkiye.usd_m)}: EBRD ${c.turkiye.by_lender.EBRD} deals, IFC ${c.turkiye.by_lender.IFC}. Ülker (Yıldız Holding) received ${usdM(c.turkiye.yildiz_in_tur)} in Turkey. ${c.turkiye_after_2018.deals} deals worth ${usdM(c.turkiye_after_2018.usd_m)} came from 2018, after the drinks tax was widened and advertising limits began.`}
            table={{
              head: ['Year', 'Lender', 'Company', 'Parent group', 'US$m'],
              rows: [...tur].sort((a, b) => (a.year ?? 0) - (b.year ?? 0)).map((d) => [d.year ?? '', d.lender, d.company ?? '', parentName(d.parent), (d.t1 ?? 0).toFixed(1)]),
            }}
            explore={{ to: exploreHref({ iso3s: ['TUR'] }), label: 'Explore Turkey’s deals' }}
            source="Commitments, US$m at 2024 prices. Regulation: the thesis’s national-rule dataset (GFRP, NOURISHING, WHO); one designated source per type of rule."
          >
            <div className="a567-takeaway">
              <span className="a567-takeaway-num">{pct(yTotal / turTotal, 0)}</span>
              <span>
                <strong>Ülker alone took {usdM(yTotal)}</strong>, {pct(yTotal / turTotal, 0)} of all Tier 1 money in Turkey. The EBRD supplied{' '}
                {pct(ebrdTotal / turTotal, 0)} of the country total, in {c.turkiye.by_lender.EBRD} of {c.turkiye.deals} deals.
              </span>
            </div>
            <div className="a567-viewbar">
              <Toggle
                label="Turkey chart view"
                value={v}
                onChange={(x) => setTurView(x)}
                options={[
                  { value: 'lenders', label: 'By lender' },
                  { value: 'firms', label: 'By firm' },
                  { value: 'time', label: 'Over time' },
                ]}
              />
            </div>
            <div className="a567-legend">
              <span><i style={{ background: lenderColor.EBRD }} />EBRD</span>
              <span><i style={{ background: lenderColor.IFC }} />IFC</span>
              {v === 'time' && (
                <>
                  <span><i style={{ background: '#0F6E6E', borderRadius: 2 }} />Binding</span>
                  <span><i style={{ background: '#9ED3CF', borderRadius: 2 }} />Voluntary</span>
                </>
              )}
            </div>
            <TurkiyeFlow
              deals={tur}
              regulation={turReg}
              view={v}
              highlight={!turView && (step === 1 || step === 3) ? YILDIZ : null}
              showAbroad={false}
              regionalCci={cci}
            />
          </ChartFrame>
          )
        }}
      />

      {/* ------------------------------------------------------- Mexico */}
      <div className="a567-case-head" style={{ marginTop: '10vh' }}>
        <div className="a567-case-no" aria-hidden="true">
          II
        </div>
        <div>
          <span className="a567-rule-tag">Fighting rules in force · Thesis Part VI</span>
          <h3 style={{ marginBottom: '0.3rem' }}>Mexico: lending alongside litigation</h3>
          <p className="muted" style={{ margin: 0 }}>
            One axis, three records: what the state required, what public lenders financed, and who sued.
          </p>
        </div>
      </div>
      <ScrollStory
        id="act-6-mexico"
        side="right"
        steps={mexSteps}
        onStep={() => setMexStage(null)}
        graphic={(step) => {
          const st = mexStage ?? step
          return (
          <ChartFrame
            title="Mexico: regulation, public money and lawsuits, 2010–2025"
            sub="Money in US$m at 2024 prices; each small dot is one lawsuit, stacked by year filed"
            summary={`Mexico: binding rules from 2014 and warning labels from 2020. Public money to food manufacturers includes ${usdM(naturasol)} core Tier 1 to Naturasol and supply-chain finance to ${sc.map((d) => parentName(d.parent)).join(' and ')}. ${c.mexico_lawsuits} lawsuits against health rules, ${labels2020} filed in 2020. Funded litigants: ${litigants.map(parentName).join(', ')}.`}
            table={{
              head: ['Year filed', 'Lawsuits', 'of which funded litigants'],
              rows: Array.from(d3.rollup(mexLaw, (v) => [v.length, v.filter((l) => litigants.includes(l.parent ?? '')).length], (l) => l.filed ?? 0))
                .sort((a, b) => a[0] - b[0])
                .map(([y, [n, f]]) => [y, n, f]),
            }}
            explore={{ to: exploreHref({ iso3s: ['MEX'], scope: 'food' }), label: 'Explore Mexico’s deals' }}
            source="Lawsuits: Lighthouse Reports (public dataset). Regulation: the thesis’s national-rule dataset. Money: commitments, US$m at 2024 prices."
          >
            <div className="a567-viewbar">
              <Toggle
                label="Mexico chart layers"
                value={st}
                onChange={(x) => setMexStage(x)}
                options={[
                  { value: 0, label: phone ? 'Rules' : 'Rules only' },
                  { value: 1, label: phone ? '+ Money' : '+ Public money' },
                  { value: 2, label: '+ Lawsuits' },
                  { value: 3, label: phone ? 'Litigants' : 'Funded litigants' },
                ]}
              />
            </div>
            <div className="a567-legend">
              <span><i style={{ background: '#0F6E6E', borderRadius: 2, width: 14, height: 8 }} />Binding rule in force</span>
              <span><i style={{ background: '#9ED3CF', borderRadius: 2, width: 14, height: 8 }} />Voluntary rule</span>
              {st >= 1 && (
                <>
                  <span><i style={{ background: lenderColor['IDB Invest'] }} />IDB Invest deal</span>
                  <span><i style={{ background: lenderColor.IFC }} />IFC deal</span>
                  <span><i style={{ background: 'none', border: '1.5px dashed #6B7280' }} />Supply-chain finance (separate measure)</span>
                  <span>Circle size = money</span>
                </>
              )}
              {st >= 2 && (
                <>
                  <span><i style={{ background: '#A4483A' }} />Lawsuit, parent identified</span>
                  <span><i style={{ background: '#9AA0A6' }} />Lawsuit, other plaintiff</span>
                </>
              )}
              {st >= 3 && <span><i style={{ background: '#B05A2B' }} />Funded litigant</span>}
            </div>
            <MexicoTimeline deals={mex} regulation={mexReg} lawsuits={mexLaw} stage={st} fundedLitigants={litigants} />
          </ChartFrame>
          )
        }}
      />
      <div className="container" style={{ maxWidth: 900, marginTop: '4vh' }}>
        <div className="a567-dossier">
          <div className="kicker" style={{ color: '#E9B48F' }}>Case file · Mexico</div>
          <dl>
            <dt>Context</dt>
            <dd>About 75% of adults and 40% of children and adolescents overweight or obese; called the world’s largest soft-drink market</dd>
            <dt>Rules in force</dt>
            <dd>Sugary-drink tax (2014, raised 2026) and 8% tax on energy-dense “non-essential” foods (2014); children’s TV ad limits (2014); mandatory warning labels (October 2020); trans-fat limit (2023)</dd>
            <dt>Effect of the labels</dt>
            <dd>Calories sold 15% below the pre-policy trend, with sales volume unchanged: a sign of reformulation</dd>
            <dt>Public money</dt>
            <dd>
              Naturasol {usdM(naturasol)} core Tier 1 (IDB Invest, IFC); supply-chain finance {sc.map((d) => `${parentName(d.parent)} ${usdM(d.amount, 1)} (${d.lender}, ${d.year})`).join('; ')}
            </dd>
            <dt>Lawsuits</dt>
            <dd>
              {c.mexico_lawsuits} of {c.lawsuits_total} in the Lighthouse Reports dataset are Mexican; {labels2020} filed in 2020
            </dd>
            <dt>Funded litigants</dt>
            <dd>
              In Mexico: {litigants.map((p) => `${parentName(p)}: ${litCount(p)} case${litCount(p) === 1 ? '' : 's'}`).join('; ')}. Funded elsewhere: Coca-Cola system,{' '}
              {cokeMx} cases; Nestlé, filed 2020
            </dd>
            <dt>Industry tactics</dt>
            <dd>Job-loss claims; voluntary “Guideline Daily Amount” labels via ConMexico; Nestlé’s CEO urged suppliers to lobby against labels (Nov 2019)</dd>
          </dl>
        </div>
      </div>
      <ActEnd to={exploreHref({ iso3s: ['MEX', 'TUR'], scope: 'food' })} label="Explore this: Turkey and Mexico deals" />
    </section>
  )
}

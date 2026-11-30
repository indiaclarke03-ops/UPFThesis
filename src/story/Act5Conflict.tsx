import { motion as m } from 'framer-motion'
import { useState } from 'react'
import { CoiCards } from '../charts/a567_CoiCards'
import { ConflictDiagram } from '../charts/a567_ConflictDiagram'
import { ReinforcingLoop } from '../charts/a567_Loop'
import { GradeLadder, SENS } from '../charts/a567_GradeLadder'
import { Info } from '../components/Info'
import { ScrollStory } from '../components/ScrollStory'
import { Term } from '../components/Term'
import { ActEnd, ChartFrame, Toggle } from '../components/ui'
import { exploreHref } from '../lib/aggregate'
import { parentName, type SiteData } from '../lib/data'
import { pct, usdBn, usdM } from '../lib/format'
import { useReducedMotion } from '../lib/hooks'
import { gradeColor, gradeLabel, motion } from '../lib/tokens'
import './a567_acts.css'

/** Act 5 · Question 4 (thesis Part VII): the same firms (conflict of interest). */
export default function Act5Conflict({ data }: { data: SiteData }) {
  const c = data.results.computed
  const [noY, setNoY] = useState(false) // true = Coca-Cola bottlers graded on their own conduct
  const firms = data.firms
  const nine = firms.filter((f) => f.grade >= 2).sort((a, b) => b.t1 - a.t1)
  const g0 = firms.filter((f) => f.grade === 0)
  const ccMoney = c.top_parents.find((p) => p.parent === SENS)?.usd_m ?? 0
  const top10 = [...firms].sort((a, b) => b.t1 - a.t1).slice(0, 10)
  const flaggedInTop10 = top10.filter((f) => f.grade >= 2).length
  const coke = firms.find((f) => f.parent === 'Coca-Cola system')
  const nestle = firms.find((f) => f.parent === 'Nestle')
  const cokeMx = c.mexico_lawsuits_coca_cola ?? data.lawsuits.filter((l) => l.country === 'Mexico' && l.parent === 'Coca-Cola system').length

  const steps = [
    <p key="0">
      Each circle is one of the <strong>{c.n_parent_groups} <Term id="parent">parent groups</Term></strong> that received Tier 1 money, sized by how much. Each
      was searched for evidence of opposing health regulation and given a <Term id="grade">grade from 0 to 3</Term>.
    </p>,
    <p key="1">
      For {g0.length} groups ({usdBn(c.grade_money['0'])}, about {usdM(c.coi_mean_g0_usd_m, 0)} each), <strong>no evidence was found</strong>. That is not
      proof they do not oppose regulation: many are regional firms whose lobbying is far less documented than that of multinationals.
    </p>,
    <p key="2">
      Only nine groups are graded 2 or 3, but they are among the biggest recipients: together <strong>{usdM(data.results.h4_coi.nine_groups_usd_m)}</strong>
      <Info id="coi_nine" />, about <strong>{usdM(c.coi_mean_ge2_usd_m, 0)} each</strong>. {flaggedInTop10 === 5 ? 'Five' : flaggedInTop10} of the ten largest
      recipients are flagged.
    </p>,
    <p key="3">
      One grouping needs care. Coca-Cola bottlers are separately owned but work under franchise from The Coca-Cola Company and share trade associations, so
      the thesis treats them as one <strong>Coca-Cola system</strong>. Grade each funded bottler on its own conduct instead, and the share falls from{' '}
      {pct(c.coi_share)} to <strong>{pct(c.coi_share_cc_own)}</strong>.
    </p>,
  ]

  return (
    <section className="act" id="act-5" aria-labelledby="act-5-title">
      <div className="act-header">
        <span className="act-num">Act 5 · Question 4 · Thesis Part VII</span>
        <h2 id="act-5-title">The same firms</h2>
        <p className="lede">
          Are the firms receiving public money the same ones working against the health rules that the lenders’ owner governments adopt? For a large share of the
          money, yes.
        </p>
        <ul className="a567-gradekey" aria-label="How groups were graded">
          {([0, 1, 2, 3] as const).map((g) => (
            <li key={g}>
              <b style={{ background: gradeColor[g], color: g >= 2 ? '#FFFDF9' : '#14213D' }}>{g}</b>
              {GRADE_TEXT[g]}
              {g >= 2 && <span className="flag">⚑ conflict-of-interest flag</span>}
            </li>
          ))}
        </ul>
      </div>

      <ScrollStory
        id="act-5-ladder"
        steps={steps}
        stepLabels={steps.length === 4 ? ['All groups', 'Grade 0', 'Grades 2–3', 'Coca-Cola'] : undefined}
        graphic={(step) => (
          <ChartFrame
            title="Funded parent groups, by evidence of opposing health regulation"
            sub="Circle size = core Tier 1 money, 2010–2025 (2024 US$). Hover or tap a circle."
            summary={`${c.n_parent_groups} funded parent groups on a 0–3 grade ladder. Grade 0 (no evidence found): ${c.grade_n['0']} groups, ${usdM(c.grade_money['0'])}. Grade 2: ${c.grade_n['2']} groups, ${usdM(c.grade_money['2'])}. Grade 3: ${c.grade_n['3']} groups, ${usdM(c.grade_money['3'])}. Share to groups graded 2 or 3: ${pct(c.coi_share)}; ${pct(c.coi_share_cc_own)} if Coca-Cola bottlers are graded on their own.`}
            table={{
              head: ['Parent group', 'Grade', 'Tier 1 US$m', 'Deals', 'Lawsuits'],
              rows: firms.map((f) => [parentName(f.parent), `${f.grade}: ${gradeLabel[f.grade]}`, f.t1.toFixed(1), f.n_t1, f.n_lawsuits]),
            }}
            explore={{ to: exploreHref({ grades: [2, 3] }), label: 'Explore deals to groups graded 2–3' }}
            source="Grades: thesis coding (after Mialon, Swinburn and Sacks 2015) of interest-group, trade-association, lobbying and litigation evidence; litigation from Lighthouse Reports."
          >
            <ShareBar total={c.t1_core_usd_m} coi={c.coi_share} noY={c.coi_share_cc_own} emphasiseNoY={step >= 3} />
            <GradeLadder firms={firms} focus={step >= 3 ? 'sens' : step === 2 ? 'coi' : 'all'} withoutSens={step >= 3} />
          </ChartFrame>
        )}
      />

      {/* headline + nine cards */}
      <div className="container" style={{ marginTop: '6vh' }}>
        <div className="a567-headline">
          <div>
            <div className="kicker">The headline, with its sensitivity</div>
            <p className="a567-big serif">
              <span className={noY ? 'a567-faded' : ''}>
                <span className="num">{pct(c.coi_share)}</span>
              </span>
              <span className="a567-slash"> / </span>
              <span className={noY ? '' : 'a567-faded'}>
                <span className="num">{pct(c.coi_share_cc_own)}</span>
              </span>
              <Info id="coi_share" />
            </p>
            <p className="lede" style={{ maxWidth: 640 }}>
              of Tier 1 money went to parent groups with evidence of lobbying or litigation against health regulation: {pct(c.coi_share)} counting the Coca-Cola system as one group,{' '}
              {pct(c.coi_share_cc_own)} if Coca-Cola bottlers are graded on their own conduct. The thesis reports both.
            </p>
          </div>
          <div style={{ maxWidth: 380 }}>
            <Toggle
              label="How to count Coca-Cola bottlers"
              value={noY ? 'no' : 'yes'}
              onChange={(v) => setNoY(v === 'no')}
              options={[
                { value: 'yes', label: 'One Coca-Cola system' },
                { value: 'no', label: 'Each bottler on its own' },
              ]}
            />
            <p className="small muted" style={{ marginTop: '0.6rem' }} aria-live="polite">
              {noY
                ? `Graded on their own conduct, the funded bottlers have no documented opposition, so their ${usdM(ccMoney, 0)} drops out of the flagged share: ${pct(c.coi_share_cc_own)}.`
                : `The thesis groups bottlers as one Coca-Cola system, because they work under franchise from The Coca-Cola Company and act through shared trade associations: ${pct(c.coi_share)}.`}
            </p>
          </div>
        </div>

        <h3 style={{ marginTop: '3rem' }}>
          The nine groups graded 2 or 3 <span className="muted" style={{ fontWeight: 400 }}>· {usdM(data.results.h4_coi.nine_groups_usd_m)} in total</span>
        </h3>
        <p className="small muted" style={{ maxWidth: 680 }}>
          Grade 3 = legal action against a health regulation; grade 2 = lobbying for an exemption, or public opposition to a label or tax, directly or through a
          trade association. Each card describes a public lender’s commitment as what it is, not as wrongdoing.
        </p>
        {coke && nestle && (
          <div className="a567-plain">
            <div className="kicker">The two groups graded 3</div>
            <p>
              <strong>Coca-Cola</strong> received {usdM(coke.t1)} across {coke.n_t1} deals, while companies in the Coca-Cola system, including many Mexican bottlers,
              are party to {cokeMx} cases in Mexico against front-of-pack warning labels and the sugary-drink tax. <strong>Nestlé</strong> secured{' '}
              {usdM(nestle.t1)} across {nestle.n_t1} deals; it filed against Mexico’s labelling and marketing rules in 2020.
            </p>
          </div>
        )}

        <CoiCards firms={nine} withoutSens={noY} />
      </div>

      {/* the conflict */}
      <div className="narrow" style={{ marginTop: '10vh' }}>
        <div className="kicker">The conflict, defined</div>
        <h3>One shareholder, two roles</h3>
        <p>
          The governments that own the development banks are the same governments that tax sugary drinks and require warning labels. With one hand they regulate these
          firms; through their banks, they finance them. The WHO calls this kind of situation an <Term id="coi">institutional conflict of interest</Term>: a risk that
          a government’s interest in protecting health is unduly influenced by a company’s interests. It signals a risk, not proof that anyone acted improperly.
        </p>
      </div>
      <div className="container">
        <ConflictDiagram />
      </div>

      <div className="narrow" style={{ marginTop: '10vh' }}>
        <div className="kicker">Putting Questions 3 and 4 together</div>
        <h3>A reinforcing loop</h3>
        <p>
          Lending did not change after countries brought in binding rules, and a large share of it goes to the groups most active against those rules. Read together,
          the thesis argues, the two findings describe a cycle.
        </p>
      </div>
      <div className="container">
        <ReinforcingLoop
          centre={
            <>
              <span className="serif">Public money on both sides</span>
              <p>It supports the firms whose growth creates the need for regulation, and whose resources are used to challenge it.</p>
            </>
          }
          stages={[
            { tone: 'money', title: 'Public lenders fund UPF makers', body: <>At least {usdBn(c.t1_core_usd_m)} from IFC, EBRD, EIB and IDB Invest, 2010–2025.</> },
            { tone: 'firm', title: 'Firms expand', body: <>More production and distribution; people keep eating cheap, highly palatable products.</> },
            { tone: 'state', title: 'Governments regulate', body: <>Sugary-drink taxes, warning labels and limits on marketing to children.</> },
            { tone: 'push', title: 'Industry pushes back', body: <>Lobbying and lawsuits against the rules, e.g. {cokeMx} Mexican cases involving the Coca-Cola system.</> },
            {
              tone: 'again',
              title: 'Lending continues',
              body: (
                <>
                  No significant change after binding rules; {pct(c.coi_share)} ({pct(c.coi_share_cc_own)} if Coca-Cola bottlers are graded on their own) goes to groups graded 2–3.
                </>
              ),
            },
          ]}
        />
        <div className="narrow">
          <div className="a567-plain">
            <div className="kicker">In plain terms</div>
            <p>
              The thesis does not show that this lending causes more ultra-processed food to be eaten. It shows the loop is plausible, and that no part of the system
              currently checks it.
            </p>
          </div>
        </div>
      </div>

      <ActEnd to={exploreHref({ grades: [2, 3] })} label="Explore this: deals to groups graded 2–3" />
    </section>
  )
}

const GRADE_TEXT = [
  'No documented opposition found',
  'Member of an industry interest group, no specific rule opposed',
  'Lobbied for an exemption, or opposed a label or tax (directly or via a trade association)',
  'Took legal action against a health regulation',
] as const

/** Stacked bar of all Tier 1 money: graded 2–3 without the Coca-Cola system, plus Coca-Cola, plus the rest. Both shares always labelled. */
function ShareBar({ total, coi, noY, emphasiseNoY }: { total: number; coi: number; noY: number; emphasiseNoY: boolean }) {
  const reduce = useReducedMotion()
  const yShare = coi - noY
  const t = { duration: reduce ? 0 : motion.base / 1000, ease: motion.ease }
  return (
    <div className="a567-sharebar" aria-hidden="true">
      <div className="a567-sharebar-track">
        <m.div className="seg" style={{ background: gradeColor[2] }} initial={{ width: 0 }} animate={{ width: `${noY * 100}%` }} transition={t} />
        <m.div
          className="seg"
          style={{
            background: emphasiseNoY ? 'repeating-linear-gradient(135deg,#FFFDF9 0 3px,#A4483A 3px 6px)' : gradeColor[2],
            borderLeft: '1px solid #FFFDF9',
          }}
          initial={{ width: 0 }}
          animate={{ width: `${yShare * 100}%` }}
          transition={t}
        />
        <div className="seg" style={{ flex: 1 }} />
      </div>
      <div className="a567-sharebar-labels small">
        <span>
          <b className="num" style={{ opacity: emphasiseNoY ? 0.55 : 1 }}>{pct(coi)}</b> to groups graded 2–3 ·{' '}
          <b className="num" style={{ opacity: emphasiseNoY ? 1 : 0.7 }}>{pct(noY)}</b> if Coca-Cola bottlers are graded on their own{emphasiseNoY ? ' (Coca-Cola hatched)' : ''}
        </span>
        <span className="muted">of {usdBn(total)}</span>
      </div>
    </div>
  )
}

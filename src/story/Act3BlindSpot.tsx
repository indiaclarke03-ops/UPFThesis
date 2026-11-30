import { ExclusionMatrix, XM_COLS, shortInstitution, type XmKey } from '../charts/a34_ExclusionMatrix'
import { ScreenSim } from '../charts/a34_ScreenSim'
import { TobaccoTimeline } from '../charts/a34_TobaccoTimeline'
import { Info } from '../components/Info'
import { Term } from '../components/Term'
import { ScrollStory } from '../components/ScrollStory'
import { ActEnd, ChartFrame } from '../components/ui'
import { exploreHref } from '../lib/aggregate'
import type { SiteData } from '../lib/data'
import { useIsPhone } from '../lib/hooks'
import './a34.css'

/** Act 3 · Question 2 (thesis Part V): no lender screens ultra-processed food. */
export default function Act3BlindSpot({ data }: { data: SiteData }) {
  const rows = data.exclusion
  const phone = useIsPhone()
  const lenders = rows.filter((r) => r.kind === 'lender')
  const n = (k: XmKey) => lenders.filter((r) => r[k] === 1).length

  // step → [columns revealed, show comparators, focus column]
  const plan: [number, boolean, XmKey | null][] = [
    [0, false, null],
    [1, false, 'excludes_tobacco'],
    [3, false, null],
    [4, false, 'excludes_UPF_or_unhealthy_food'],
    [7, false, null],
    [7, true, null],
  ]

  const steps = [
    <p key="0">
      Every public lender publishes an <Term id="exclusion">exclusion list</Term>: activities it will not finance, whatever the return. The
      IFC’s list applies to any firm “substantially involved” in an activity, which it sets at <strong>20% of revenue</strong>. We read the
      current list of ten lenders, word by word.
    </p>,
    <p key="1">
      <strong>Tobacco: {n('excludes_tobacco')} of 10.</strong> Every list names it. A legal consumer product that harms health became a line no
      lender crosses.
      <Info id="h2_lists" />
    </p>,
    <p key="2">
      Most also name alcohol ({n('excludes_alcohol')} of 10) and weapons ({n('excludes_weapons')} of 10). Excluding whole products is a
      normal, well-used tool.
    </p>,
    <p key="3">
      <strong>
        <Term id="upf">Ultra-processed</Term> or unhealthy food: {n('excludes_UPF_or_unhealthy_food')} of 10.
      </strong>{' '}
      The column stays empty for every lender.
    </p>,
    <p key="4">
      None names sugary drinks or foods high in fat, sugar and salt. None applies <strong>any nutrition criteria</strong> at all.
    </p>,
    <p key="5">
      Nutrition-based screens do exist on paper. ATNi’s <em>Impact Investing for Nutrition</em> principles tell investors to exclude firms
      whose core products are sugary drinks or highly processed foods. They are voluntary, and no lender list has adopted them.
    </p>,
  ]

  const reasons = [
    {
      icon: '📊',
      title: 'Impact is counted in people fed',
      text: 'The IFC’s agribusiness impact framework counts outcomes such as people fed and sales to underserved consumers. It does not ask what the products are.',
    },
    {
      icon: '🏦',
      title: 'Lenders must stay profitable',
      text: 'Development banks reinvest their returns and protect their credit ratings. That favours large, established manufacturers, and UPF firms are among them.',
    },
    {
      icon: '🛒',
      title: 'Safe bets have built-in buyers',
      text: 'Their de-risking logic favours projects with a “built-in set of users who are willing to pay”. A growing UPF market fits that exactly.',
    },
    {
      icon: '📣',
      title: 'No one is pushing yet',
      text: 'Unlike tobacco or fossil fuels, there is no organised pressure on public lenders over UPF, and little research to base it on.',
    },
  ]

  return (
    <section className="act" id="act-3" aria-labelledby="act-3-title">
      <div className="act-header">
        <span className="act-num">Act 3 · Question 2 · Thesis Part V</span>
        <h2 id="act-3-title">No screen for ultra-processed food</h2>
        <p className="lede">
          Do any lenders screen out ultra-processed food, as they do with other products that harm health? Public lenders already refuse to
          finance some health harms. Ultra-processed food is not one of them.
        </p>
      </div>

      <ScrollStory
        id="act-3-matrix"
        steps={steps}
        stepLabels={['The lists', 'Tobacco', 'Alcohol, weapons', 'UPF', 'Nutrition criteria', 'A screen on paper']}
        graphic={(step) => {
          const [cols, comp, focus] = plan[Math.min(step, plan.length - 1)]
          return (
            <ChartFrame
              title="What public lenders refuse to finance"
              sub={phone ? undefined : 'Products named on each lender’s current exclusion list. Click any cell for the source document.'}
              summary={`Of 10 lender exclusion lists, ${n('excludes_tobacco')} name tobacco, ${n('excludes_alcohol')} alcohol, ${n('excludes_weapons')} weapons, and ${n('excludes_UPF_or_unhealthy_food')} name ultra-processed or unhealthy food. The two ATNi benchmark documents include nutrition criteria.`}
              table={{
                head: ['List', ...XM_COLS.map((c) => c.short), 'Version'],
                rows: rows.map((r) => [
                  shortInstitution(r.institution),
                  ...XM_COLS.map((c) => (r[c.key] === 1 ? 'Yes' : r[c.key] === 0 ? 'No' : 'n/a')),
                  r.version,
                ]),
              }}
              source="Each lender’s current list, downloaded 15 Nov 2026 (thesis Appendix B). Keyword search, then read by hand."
            >
              <ExclusionMatrix rows={rows} revealCols={cols} showComparators={comp} focus={focus} />
            </ChartFrame>
          )
        }}
      />

      <div className="a34-takeaway" role="note">
        <span className="a34-takeaway-k">In plain terms</span>
        <p>
          Public lenders already have a tool for refusing to fund harmful products. Ten of ten use it for tobacco. None uses it, or any
          nutrition test, for ultra-processed food.
        </p>
      </div>

      <div className="a34-block">
        <div className="a34-block-head">
          <div className="kicker">A precedent</div>
          <h3 className="a34-subhead">How tobacco came off the table</h3>
          <p>
            Tobacco shows how a lender can stop financing a <em>legal</em> consumer good. The thesis does not claim ultra-processed food is as
            harmful as tobacco, or that lenders should simply add it to their lists. It uses tobacco to show how that decision was made.
          </p>
        </div>
        <TobaccoTimeline />
        <p className="small muted a34-note">
          The World Bank funded tobacco production until the early 1990s, decades after smoking was shown to cause disease. Its 1991 policy
          rested on economics as well as medicine: the health and social costs of tobacco far exceeded what producers gained.
        </p>
      </div>

      <div className="a34-block">
        <div className="a34-block-head">
          <div className="kicker">Try it</div>
          <h3 className="a34-subhead">What would a tobacco-style screen have caught?</h3>
          <p>
            Apply the IFC’s own 20% test to ultra-processed food: exclude any manufacturer that gets at least 20% of its sales from
            ultra-processed products. Every <Term id="tier1">Tier 1</Term> firm passes that line by definition, so a screen from 2010 would
            have caught all of it. Move the start year or pick lenders to see what a later screen would have stopped.
          </p>
        </div>
        <ScreenSim deals={data.deals} />
      </div>

      <div className="a34-block">
        <div className="a34-block-head">
          <div className="kicker">Why the money keeps flowing</div>
          <h3 className="a34-subhead">Four reasons lenders do not screen</h3>
          <p>Development finance is meant to fund projects that would not otherwise get money, and to grow economies. Within that purpose, four features of how lenders work keep ultra-processed food off their lists.</p>
        </div>
        <ol className="a34-reasons">
          {reasons.map((r, i) => (
            <li key={r.title} className="a34-reason">
              <span className="a34-reason-icon" aria-hidden="true">
                {r.icon}
              </span>
              <span className="a34-reason-n" aria-hidden="true">
                {i + 1}
              </span>
              <h4>{r.title}</h4>
              <p>{r.text}</p>
            </li>
          ))}
        </ol>
      </div>

      <ActEnd to={exploreHref({})} label="Explore this: every Tier 1 deal a 20% screen would have caught" />
    </section>
  )
}

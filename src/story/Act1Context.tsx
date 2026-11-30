import { BakerPanel, BandSorter, HealthCards, LenderCards, NovaStrip, TransitionPanel } from '../charts/a012_Context'
import { Term } from '../components/Term'
import { ActEnd } from '../components/ui'
import { exploreHref } from '../lib/aggregate'
import type { SiteData } from '../lib/data'
import './a012_acts.css'

/** Act 1 · Context (thesis Part II): the food, the harm, the market, the lenders, and which deals count. */
export default function Act1Context({ data }: { data: SiteData }) {
  return (
    <section className="act" id="act-1" aria-labelledby="act-1-title">
      <div className="act-header">
        <span className="act-num">Act 1 · Context · Thesis Part II</span>
        <h2 id="act-1-title">What counts as ultra-processed, and why it matters</h2>
        <p className="lede">
          Governments increasingly regulate <Term id="upf">ultra-processed food</Term>. Yet the same governments own banks that lend to the firms that make
          it. Six short steps set the scene.
        </p>
      </div>

      <div className="a012-sub">
        <div className="kicker">1 · The food</div>
        <h3>Four groups of food, by how much they are processed</h3>
        <p className="muted" style={{ maxWidth: '44rem' }}>
          The <Term id="nova">NOVA system</Term> sorts every food by how far, and why, it is processed. Click any group to see examples. Group 4 is the
          one this thesis follows.
        </p>
        <NovaStrip />
      </div>

      <div className="a012-sub" style={{ marginTop: '9vh' }}>
        <div className="kicker">2 · The harm</div>
        <h3>A growing body of evidence links ultra-processed diets to chronic disease</h3>
        <HealthCards />
      </div>

      <div className="a012-sub" style={{ marginTop: '9vh' }}>
        <div className="kicker">3 · The market</div>
        <h3>Rich countries eat the most. Middle-income markets are where it is growing.</h3>
        <div className="a012-two-col" style={{ alignItems: 'start' }}>
          <TransitionPanel />
          <BakerPanel />
        </div>
        <p className="a012-plain" style={{ maxWidth: '46rem' }}>
          In plain terms: ultra-processed food already dominates diets in rich countries, and middle-income countries are catching up fast. That is the
          market the money in this story flows into.
        </p>
      </div>

      <div className="a012-sub" style={{ marginTop: '9vh' }}>
        <div className="kicker">4 · Power and pushback</div>
        <h3>A few large firms, and a fight over every rule</h3>
        <div className="a012-power">
          <div className="a012-power-big">
            <b className="num">42%</b>
            <span>of the UPF industry’s assets were held by its eight largest firms in 2021 (Baker et al. 2025).</span>
          </div>
          <ol className="a012-reg-steps">
            <li>
              <b>2014</b> Brazil becomes the first country to base its dietary guidelines on NOVA. Today 14 countries advise people to avoid or limit
              UPF, but guidelines are <Term id="binding">voluntary</Term>.
            </li>
            <li>
              <b>2016</b> Chile’s binding labelling and advertising law adds warning labels, limits marketing to children and bans “high-in” products
              from schools. Calories bought from “high-in” drinks fell 27.5% (Taillie et al. 2020).
            </li>
            <li>
              <b>Pushback</b> In Chile, Mexico and Colombia, the influence of transnational firms was a major obstacle to new rules (Carriedo et al.
              2020). Chile’s labels did not cost jobs, as industry had claimed (Paraje et al. 2022).
            </li>
          </ol>
        </div>
      </div>

      <div className="a012-sub" style={{ marginTop: '9vh' }}>
        <div className="kicker">5 · The lenders</div>
        <h3>Four public banks, owned by the governments that regulate</h3>
        <p className="muted" style={{ maxWidth: '46rem' }}>
          <Term id="dfi">Development finance institutions</Term> lend to private firms where commercial banks see too much risk, aiming for jobs and
          growth while still earning a return. The thesis studies the four below. Studies of private investment in UPF exist; public lenders had barely
          been studied.
        </p>
        <LenderCards />
      </div>

      <div className="a012-sub" style={{ marginTop: '9vh' }}>
        <div className="kicker">6 · Which deals count</div>
        <h3>How a borrower becomes “Tier 1”</h3>
        <p className="muted" style={{ maxWidth: '44rem' }}>
          Each borrower was placed in a <Term id="band">band</Term> by the share of its sales that are NOVA 4. A manufacturer counts as{' '}
          <Term id="tier1">Tier 1</Term> when that share is at least 20%. Where the evidence was unclear, the firm was left out, so every total is
          cautious. Watch four real deals being sorted.
        </p>
        <BandSorter data={data} />
      </div>
      <ActEnd to={exploreHref({ bands: ['A', 'B'] })} label="Explore the banded deals" />
    </section>
  )
}

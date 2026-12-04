/** "Follow the money" on the story page, directly under the loop hub. */
import { Link } from 'react-router-dom'
import { FollowTheMoney } from '../charts/Sankey'
import { DEFAULT_FILTERS, exploreHref, filterDeals } from '../lib/aggregate'
import type { SiteData } from '../lib/data'

export function FollowSection({ data }: { data: SiteData }) {
  const t1 = filterDeals(data.deals, DEFAULT_FILTERS)
  return (
    <section className="follow" id="follow-the-money" aria-labelledby="follow-title">
      <div className="container">
        <div className="kicker">Real data · all Tier 1 deals</div>
        <h2 id="follow-title">Follow the money</h2>
        <p className="muted" style={{ maxWidth: 680 }}>
          Every Tier 1 dollar from lender, to the income group of the country at approval, to the parent group, to that group’s documented record on health
          regulation. Hover a flow to trace one lender.
        </p>
        <div className="card" style={{ padding: '1.25rem' }}>
          <FollowTheMoney deals={t1} firmByParent={data.firmByParent} />
        </div>
        <p className="small muted" style={{ marginTop: '0.6rem' }}>
          Core Tier 1 commitments, US$ at 2024 prices. Grade 0 means no documented opposition found, not proof of none.{' '}
          <Link to={exploreHref({})}>Filter it in the explorer →</Link>
        </p>
      </div>
    </section>
  )
}

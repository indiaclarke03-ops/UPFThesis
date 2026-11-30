import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Info } from '../components/Info'
import { Term } from '../components/Term'
import type { SiteData } from '../lib/data'
import { pct, usdBn } from '../lib/format'
import './a567_acts.css'

/** Act 7 · Conclusion (thesis Part VIII): what it means, what is missing, what next. */
export default function Act7Close({ data }: { data: SiteData }) {
  const c = data.results.computed
  const base = import.meta.env.BASE_URL
  const meta = data.meta
  const shares = c.intermediated.map((i) => i.share * 100)
  const lo = Math.round(Math.min(...shares))
  const hi = Math.round(Math.max(...shares))

  const limits: { tag: string; title: string; text: ReactNode; info?: string }[] = [
    {
      tag: 'Promises, not payments',
      title: 'Commitments, not disbursements',
      text: (
        <>
          The figures are what lenders agreed to provide (<Term id="commitment">commitments</Term>), not what was actually paid out.
        </>
      ),
    },
    {
      tag: 'Out of sight',
      title: 'Lending through intermediaries is missing',
      text: (
        <>
          Between {lo}% and {hi}% of each lender’s commitments went through <Term id="intermediated">banks and funds that do not name their borrowers</Term>. Any
          UPF maker financed that way could not be found.
        </>
      ),
    },
    {
      tag: 'A floor',
      title: 'Judgement near the 20% line',
      text: (
        <>
          Deciding whether a firm passes 20% of sales from ultra-processed products sometimes took judgement. Unclear cases were left out: about a further{' '}
          {usdBn(c.band_c_mfg_usd_m)} of manufacturers where NOVA 3 vs 4 could not be settled.
        </>
      ),
      info: 'band_c',
    },
    {
      tag: 'Thin records',
      title: 'Opposition evidence is uneven',
      text: 'Multinationals’ lobbying and lawsuits are far better documented than those of regional and national firms, which may therefore be graded lower than their real activity.',
    },
    {
      tag: 'Association, not cause',
      title: 'A short, small regulation test',
      text: 'Funding data start in 2010, so the test has only a three-year “before” period and 52 countries, which limits its power. Like the whole thesis, it measures association, not cause and effect.',
    },
  ]

  const checks = [
    { icon: '?', title: 'Hard to see', text: 'Only about one dollar in seven goes to one of the 30 largest global food companies. The rest is disclosed deal by deal, but hard to spot.' },
    { icon: '∅', title: 'No screening category', text: 'None of the ten exclusion lists screens out ultra-processed food or applies any nutrition test.' },
    { icon: '≈', title: 'Unmoved by national rules', text: 'Binding regulation, which targets what consumers buy, shows no significant link to how lenders choose investments.' },
  ]

  return (
    <section className="act" id="act-7" aria-labelledby="act-7-title" style={{ paddingBottom: 0 }}>
      <div className="act-header">
        <span className="act-num">Act 7 · Conclusion · Thesis Part VIII</span>
        <h2 id="act-7-title">What it means, and what is missing</h2>
      </div>

      <div className="narrow">
        <ol className="a567-takeaways">
          <li>
            From 2010 to 2025 the IFC, EBRD, EIB and IDB Invest committed at least {usdBn(c.t1_core_usd_m)} to UPF manufacturers across {c.t1_deals} deals in{' '}
            {c.n_countries} countries. Only around one dollar in seven went to a firm among the 30 largest global food and beverage manufacturers; most went to
            national and regional companies. The deals are disclosed, but they are hard to recognise as UPF funding without classifying each borrower.
          </li>
          <li>None of the ten lender exclusion lists screens out UPFs or applies any nutrition criteria.</li>
          <li>Binding national regulation showed no significant effect on lending to UPF manufacturers. The test cannot rule out a change either.</li>
          <li>
            Governments that regulate UPFs are, as shareholders of these lenders, also funding firms that challenge those rules: between {pct(c.coi_share_cc_own)} and {pct(c.coi_share)} of
            the money went to groups graded 2–3<Info id="coi_share" />. By the WHO’s definition, that is an institutional
            conflict of interest: a risk to the independence of health policy.
          </li>
        </ol>
      </div>

      <div className="dark" style={{ padding: '12vh 0', marginTop: '8vh' }}>
        <div className="container">
          <div className="narrow" style={{ padding: 0 }}>
            <div className="kicker">The big picture</div>
            <p className="a567-contribution">
              Public money reaches the UPF industry <em>largely out of sight</em> of every check that could act on it.
            </p>
          </div>
          <div className="a567-checks">
            {checks.map((k) => (
              <div className="a567-check" key={k.title}>
                <span className="a567-check-icon" aria-hidden="true">
                  {k.icon}
                </span>
                <h4>{k.title}</h4>
                <p>{k.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="narrow" style={{ paddingTop: '10vh' }}>
        <div className="kicker">What should change</div>
        <h3>Visibility, not a ban</h3>
        <p>
          Development lenders also advance jobs, food security and environmental goals, and they put money where private investors will not. Excluding UPF makers
          would involve trade-offs, so the thesis does not argue for a ban. It argues for:
        </p>
        <ul className="a567-recs">
          <li>
            <strong>More visibility</strong> across the UPF industry and where its money comes from.
          </li>
          <li>
            <strong>Governments that know</strong> when banks they own are financing an industry they regulate.
          </li>
          <li>
            <strong>Nutrition criteria</strong> in lenders’ frameworks, so it is clear how their money relates to food and health.
          </li>
        </ul>
        <div className="a567-plain">
          <div className="kicker">Why now</div>
          <p>
            UPF consumption is still rising towards high-income levels, and many countries are only beginning to regulate. The thesis does not show that this
            lending causes more UPF to be eaten, but the loop it identifies makes that link plausible. Bringing public finance into the debate now is early enough for
            change.
          </p>
        </div>
      </div>

      <div className="container" style={{ padding: '8vh var(--gutter) 4vh' }}>
        <div className="kicker">Honest limits</div>
        <h3>What this data cannot see</h3>
        <p className="muted" style={{ maxWidth: 640 }}>
          Where a limit forced a choice, the more cautious option was taken, so the findings are more likely to understate than overstate the link between public money
          and the UPF industry.
        </p>
        <div className="a567-limits">
          {limits.map((l) => (
            <div className="a567-limit" key={l.title}>
              <span className="chip">{l.tag}</span>
              <h4>
                {l.title}
                {l.info && <Info id={l.info} />}
              </h4>
              <p>{l.text}</p>
            </div>
          ))}
        </div>

        <h3 style={{ marginTop: '3rem' }}>Questions for future research</h3>
        <ul className="a567-recs">
          <li>Repeat the regulation test with a longer “before” period, using lending data from before 2010.</li>
          <li>Include more low-income countries, where UPF markets are still young and rules may matter most.</li>
          <li>Test whether firms that oppose regulation receive more public money than firms that do not.</li>
          <li>Apply the same approach to other sectors: the transparency gap is unlikely to be unique to food.</li>
        </ul>
      </div>

      <div className="container" style={{ padding: '4vh var(--gutter) 10vh' }}>
        <div className="kicker">Go further</div>
        <div className="a567-links">
          <Link to="/explore" className="a567-linkcard">
            <strong>Explorer →</strong>
            <span className="small muted">Every deal, country and firm behind each number, with filters you can share.</span>
          </Link>
          <Link to="/methods" className="a567-linkcard">
            <strong>Methods &amp; sources →</strong>
            <span className="small muted">How deals, firms and rules were coded, the data sources and the full bibliography.</span>
          </Link>
          <a href={`${base}data/deals.json`} className="a567-linkcard" download>
            <strong>Download the data ↓</strong>
            <span className="small muted">
              Public deal file (JSON). Also: <span>countries, firms, regulation, lawsuits</span>. Licensed data is not included.
            </span>
          </a>
          <Link to="/methods" className="a567-linkcard">
            <strong>The thesis →</strong>
            <span className="small muted a567-cite">
              {meta.author}, “{meta.title}.” MS thesis, Center for Global Affairs, New York University, {meta.submitted}. Advisor: {meta.advisor}.
            </span>
          </Link>
        </div>
        <p className="small muted" style={{ marginTop: '1rem' }}>
          Other files:{' '}
          {['countries', 'firms', 'regulation', 'lawsuits', 'exclusion_lists', 'results'].map((f, i) => (
            <span key={f}>
              {i > 0 && ' · '}
              <a href={`${base}data/${f}.json`} download>
                {f}.json
              </a>
            </span>
          ))}
        </p>
      </div>
    </section>
  )
}

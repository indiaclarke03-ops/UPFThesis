/**
 * Presentation mode (?present=1 or #/present): full-screen, keyboard-driven
 * slides for the December presentation. ←/→/space/PageUp/PageDown, Home/End,
 * Esc exits to the story. Large type, no scroll.
 */
import { AnimatePresence, motion as m } from 'framer-motion'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { LenderStream } from '../charts/LenderStream'
import { CiPlot, CoiBar, FogBars, GapGrid, MatrixMini, NovaStrip } from '../charts/x_slides'
import { CountUp } from '../components/ui'
import { DEFAULT_FILTERS, filterDeals } from '../lib/aggregate'
import { useData, type SiteData } from '../lib/data'
import { usdBn, usdM } from '../lib/format'
import { useReducedMotion } from '../lib/hooks'
import './x_present.css'

interface Slide {
  kicker?: string
  render: (d: SiteData, sub: number) => ReactNode
  /** number of in-slide build steps (default 1) */
  builds?: number
}

const SLIDES: Slide[] = [
  {
    render: (d) => (
      <div className="xp-title">
        <div className="xp-kicker">MS thesis · Center for Global Affairs, NYU · {d.meta.submitted}</div>
        <h1 className="xp-thesis-title">{d.meta.title}</h1>
        <p className="xp-author">{d.meta.author}</p>
        <p className="xp-note">Advisor: {d.meta.advisor}</p>
      </div>
    ),
  },
  {
    kicker: 'The question',
    render: (d) => (
      <div className="xp-center">
        <div className="xp-mega copper">
          at least <CountUp value={d.results.computed.t1_core_usd_m / 1000} format={(v) => `US$${v.toFixed(2)}bn`} />
        </div>
        <p className="xp-lede">of public development money to ultra-processed food (UPF) manufacturers, 2010–2025.</p>
        <p className="xp-note">IFC · EBRD · EIB · IDB Invest · 153 Tier 1 deals · 82 parent groups · 45 countries</p>
        <p className="xp-quote">Governments regulate these foods. Through the development banks they own, they also finance the firms that make them.</p>
      </div>
    ),
  },
  {
    kicker: 'Background · What counts as ultra-processed',
    render: () => (
      <div className="xp-split">
        <div>
          <h2>A deal is “Tier 1” when the manufacturer gets at least 20% of its sales from NOVA 4 food</h2>
          <p className="xp-lede">
            The <strong className="copper">20%</strong> line is the IFC’s own test for a firm being “substantially involved” in an activity.
          </p>
          <ul className="xp-bands">
            <li>
              <b style={{ background: '#E08A55' }}>A</b> 50% or more of sales
            </li>
            <li>
              <b style={{ background: '#D98A55', opacity: 0.75 }}>B</b> 20–49%
            </li>
            <li className="dim">
              <b>C</b> unclear · not counted (about a further US$2.7bn)
            </li>
            <li className="dim">
              <b>D/E</b> under 20% · unknown
            </li>
          </ul>
        </div>
        <NovaStrip />
      </div>
    ),
  },
  {
    kicker: 'Question 1 · Part IV · Scale',
    render: (d) => {
      const c = d.results.computed
      return (
        <div className="xp-chart">
          <h2>
            Lending grew overall, but not in a straight line: {usdBn(c.by_period['2010-13'].usd_m)} in 2010–13 → {usdBn(c.by_period['2022-25'].usd_m)} in 2022–25
          </h2>
          <div className="xp-chart-body">
            <LenderStream deals={filterDeals(d.deals, DEFAULT_FILTERS)} mode="periods" dark height={Math.min(520, window.innerHeight * 0.5)} />
          </div>
          <p className="xp-note">
            Core Tier 1 commitments, US$ at 2024 prices. A dip in 2018–21 is concentrated in 2021 (COVID). The IFC and EBRD account for 77% of the money.
          </p>
        </div>
      )
    },
  },
  {
    kicker: 'Question 1 · Part IV · Where it goes',
    render: (d) => {
      const c = d.results.computed
      const mid = c.by_income_at_approval['Middle']
      return (
        <div className="xp-cases">
          <div className="xp-case">
            <div className="xp-kicker">Middle-income countries</div>
            <div className="xp-stat">{usdBn(mid?.usd_m ?? 0)}</div>
            <p>About two-thirds of the money, where UPF consumption is rising fastest and traditional diets have not yet been displaced.</p>
          </div>
          <div className="xp-case">
            <div className="xp-kicker">National and regional champions</div>
            <div className="xp-stat">{(c.top10_share * 100).toFixed(1)}%</div>
            <p>
              to the ten largest parent groups. Coca-Cola leads ({usdBn(c.top_parents[0].usd_m)}), but most of the top ten are national and regional firms such as PRAN
              (Bangladesh), Maspex (Poland) and CMI (Central America).
            </p>
          </div>
        </div>
      )
    },
  },
  {
    kicker: 'Question 1 · Part IV · The disclosure gap',
    builds: 2,
    render: (d, sub) => {
      const h = d.results.computed.h1
      return (
        <div className="xp-split">
          <div>
            <h2>
              {sub === 0 ? (
                <>
                  Only <span className="copper">12 of 153</span> deals name a borrower on the list of the 30 largest food and beverage manufacturers
                </>
              ) : (
                <>
                  Only about <span className="copper">one dollar in seven</span> goes to a firm you would recognise from the lender’s own disclosure
                </>
              )}
            </h2>
            {sub === 1 && (
              <m.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <div className="xp-stats">
                  <div>
                    <span className="xp-stat">{h.All.gap?.toFixed(2)}</span>disclosure gap: real exposure is almost 7× what appears
                  </div>
                </div>
                <p className="xp-note">All Tier 1 money (US$6.43bn) ÷ Tier 1 money in those 12 deals (US$925m). Source list: ATNi Global Index 2024.</p>
              </m.div>
            )}
          </div>
          <GapGrid data={d} reveal={sub === 1} />
        </div>
      )
    },
  },
  {
    kicker: 'Question 1 · Part IV · The money you cannot see at all',
    render: (d) => (
      <div className="xp-chart">
        <h2>25–56% of each lender’s commitments go through banks and funds that do not name their borrowers</h2>
        <FogBars data={d} />
        <p className="xp-note">Share of all commitments through financial intermediaries and funds, 2010–2025. Not claimed to reach UPF firms: it is the part that cannot be checked.</p>
      </div>
    ),
  },
  {
    kicker: 'Question 2 · Part V · Exclusion lists',
    render: () => null,
  },
  {
    kicker: 'Question 3 · Part VI · Does regulation change the flow?',
    render: (d) => {
      const r = d.results.h3_did_main
      return (
        <div className="xp-chart">
          <h2>No significant effect of binding regulation on public lending to UPF firms</h2>
          <CiPlot b={r.value} lo={r.ci[0]} hi={r.ci[1]} />
          <p className="xp-lede" style={{ fontSize: '1.3rem' }}>
            +{r.value.toFixed(2)} log points · 95% CI −{Math.abs(r.ci[0]).toFixed(2)} to +{r.ci[1].toFixed(2)} · p = {r.p.toFixed(2)} · {r.groups.binding} countries with
            new binding rules vs {r.groups.none} with none
          </p>
          <p className="xp-note">
            The interval includes zero, so we cannot reject “no change”. Robustness checks disagree on direction and none is significant. Rules target what
            consumers buy, not how manufacturers are financed.
          </p>
        </div>
      )
    },
  },
  {
    kicker: 'Question 4 · Part VII · The same firms',
    render: (d) => {
      const c = d.results.computed
      return (
        <div className="xp-chart">
          <h2>
            <span className="copper">{(c.coi_share * 100).toFixed(1)}%</span> of Tier 1 money went to parent groups, such as Coca-Cola and Nestlé, with evidence of
            lobbying or litigation against health regulation <span className="xp-alt">({(c.coi_share_cc_own * 100).toFixed(1)}% if Coca-Cola bottlers are graded on their own)</span>
          </h2>
          <CoiBar share={c.coi_share} noY={c.coi_share_cc_own} />
          <p className="xp-note">
            Nine flagged groups received {usdM(c.coi_groups_ge2_usd_m)}, about {usdM(c.coi_mean_ge2_usd_m, 0)} each, against about {usdM(c.coi_mean_g0_usd_m, 0)} for
            each group graded 0. Following the WHO, a flag signals risk, not proof of misconduct. Grade 0 means no evidence found.
          </p>
        </div>
      )
    },
  },
  {
    kicker: 'Case studies · Turkey (Part IV) and Mexico (Part VI)',
    render: (d) => {
      const c = d.results.computed
      return (
        <div className="xp-cases">
          <div className="xp-case">
            <div className="xp-kicker">Turkey · the largest recipient</div>
            <div className="xp-stat">{usdM(c.turkiye.usd_m, 1)}</div>
            <p>
              {c.turkiye.deals} deals (EBRD {c.turkiye.by_lender.EBRD}, IFC {c.turkiye.by_lender.IFC}); Ülker alone {usdM(c.turkiye.yildiz_in_tur)}.{' '}
              {c.turkiye_after_2018.deals} deals worth {usdM(c.turkiye_after_2018.usd_m)} came after the 2017 sugary-drink tax and 2018 advertising limits.
            </p>
          </div>
          <div className="xp-case">
            <div className="xp-kicker">Mexico · funded firms fighting regulation</div>
            <div className="xp-stat">
              {c.mexico_lawsuits_coca_cola ?? 13} <span style={{ fontSize: '0.45em', fontWeight: 500 }}>Mexican cases involving the Coca-Cola system</span>
            </div>
            <p>
              Sugary-drink tax 2014, warning labels 2020. The Coca-Cola group received US$1.03bn in Tier 1 lending; Nestlé, which filed against the labelling rules in
              2020, received US$61.3m.
            </p>
          </div>
        </div>
      )
    },
  },
  {
    kicker: 'Conclusion · Part VIII',
    render: () => (
      <div className="xp-center" style={{ textAlign: 'left', maxWidth: 1100 }}>
        <ol className="xp-take">
          <li>Public lenders committed at least US$6.43bn to UPF manufacturers; only about one dollar in seven is visible from their disclosures.</li>
          <li>No exclusion list screens UPF or applies any nutrition test, and binding national rules show no significant effect on lending.</li>
          <li>42.8% went to firms with evidence of opposing the regulation their own shareholder governments adopt: an institutional conflict of interest.</li>
        </ol>
        <p className="xp-quote">Not a ban: more visibility. Governments should know when the banks they own finance an industry they regulate.</p>
      </div>
    ),
  },
  {
    render: (d) => (
      <div className="xp-title">
        <div className="xp-kicker">Thank you</div>
        <h1 className="xp-thesis-title">{d.meta.title}</h1>
        <p className="xp-cite">{d.meta.citation}</p>
        <p className="xp-note">
          Data version: {d.meta.data_version}. Commitments, not disbursements. Explore every deal at the companion site, {d.meta.site_title}.
        </p>
      </div>
    ),
  },
]

// Question 2 slide uses the matrix
SLIDES[7].render = (d) => (
  <div className="xp-split wide-right">
    <div>
      <h2>Tobacco is excluded everywhere. UPF is excluded nowhere.</h2>
      <p className="xp-lede">
        <strong>10 of 10</strong> lender exclusion lists exclude tobacco. <strong className="copper">0 of 10</strong> screen ultra-processed food or apply any nutrition
        criteria.
      </p>
      <p className="xp-note">
        The World Bank stopped financing tobacco in 1991, once the evidence of harm and net economic cost was strong. A UPF screen at the IFC’s 20% threshold would have
        caught all US$6.43bn.
      </p>
    </div>
    <MatrixMini data={d} />
  </div>
)

export default function Present() {
  const data = useData()
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)
  const [sub, setSub] = useState(0)

  const go = useCallback(
    (dir: 1 | -1) => {
      const builds = SLIDES[i].builds ?? 1
      if (dir === 1) {
        if (sub < builds - 1) setSub(sub + 1)
        else if (i < SLIDES.length - 1) {
          setI(i + 1)
          setSub(0)
        }
      } else {
        if (sub > 0) setSub(sub - 1)
        else if (i > 0) {
          setI(i - 1)
          setSub((SLIDES[i - 1].builds ?? 1) - 1)
        }
      }
    },
    [i, sub],
  )

  useEffect(() => {
    const exit = () => {
      window.location.href = window.location.pathname + '#/'
    }
    const on = (e: KeyboardEvent) => {
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) {
        e.preventDefault()
        go(1)
      } else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) {
        e.preventDefault()
        go(-1)
      } else if (e.key === 'Home') {
        setI(0)
        setSub(0)
      } else if (e.key === 'End') {
        setI(SLIDES.length - 1)
        setSub(0)
      } else if (e.key === 'Escape') exit()
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [go])

  // touch: swipe left/right to move
  useEffect(() => {
    let x0: number | null = null
    let y0 = 0
    const start = (e: TouchEvent) => {
      x0 = e.touches[0].clientX
      y0 = e.touches[0].clientY
    }
    const end = (e: TouchEvent) => {
      if (x0 == null) return
      const dx = e.changedTouches[0].clientX - x0
      const dy = e.changedTouches[0].clientY - y0
      x0 = null
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1)
    }
    window.addEventListener('touchstart', start, { passive: true })
    window.addEventListener('touchend', end, { passive: true })
    return () => {
      window.removeEventListener('touchstart', start)
      window.removeEventListener('touchend', end)
    }
  }, [go])

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  const slide = SLIDES[i]
  return (
    <div className="xp" role="region" aria-roledescription="presentation" aria-label={`${data?.meta.site_title ?? 'Funding What We Regulate'}: presentation`}>
      <div className="xp-progress" style={{ transform: `scaleX(${(i + 1) / SLIDES.length})` }} aria-hidden="true" />
      <main className="xp-stage" onClick={(e) => (e.clientX > window.innerWidth / 3 ? go(1) : go(-1))}>
        {!data ? (
          <div className="xp-center xp-note">Loading…</div>
        ) : (
          <AnimatePresence mode="wait">
            <m.section
              key={i}
              className="xp-slide"
              aria-live="polite"
              initial={reduce ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: 0.45, ease: [0.22, 0.61, 0.36, 1] }}
            >
              {slide.kicker && <div className="xp-kicker">{slide.kicker}</div>}
              {slide.render(data, sub)}
            </m.section>
          </AnimatePresence>
        )}
      </main>
      <footer className="xp-foot">
        <span className="xp-foot-title">{data?.meta.site_title ?? 'Funding What We Regulate'} · India Clarke</span>
        <span className="xp-keys" aria-hidden="true">
          ← → to move · Esc to exit
        </span>
        <span className="xp-nav">
          <button type="button" className="xp-navbtn" onClick={() => go(-1)} aria-label="Previous slide" disabled={i === 0 && sub === 0}>
            ‹
          </button>
          <span className="num">
            {i + 1} / {SLIDES.length}
          </span>
          <button type="button" className="xp-navbtn" onClick={() => go(1)} aria-label="Next slide" disabled={i === SLIDES.length - 1}>
            ›
          </button>
        </span>
      </footer>
    </div>
  )
}

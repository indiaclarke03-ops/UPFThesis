/**
 * Act 1 pieces: NOVA strip, deal-card band sorter, Baker et al. 2020 panel.
 */
import { AnimatePresence, LayoutGroup, motion as m } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import type { Deal, SiteData } from '../lib/data'
import { countryName } from '../lib/data'
import { usdBn, usdM } from '../lib/format'
import { useInView, useReducedMotion } from '../lib/hooks'
import { bandColor, lenderColor, lenderText, motion } from '../lib/tokens'
import { Info } from '../components/Info'

/* ------------------------------------------------------------- NOVA strip */
const NOVA = [
  {
    n: 1,
    name: 'Unprocessed or minimally processed',
    desc: 'Foods altered only to make them last longer or to remove the parts you cannot eat.',
    ex: ['Fresh fruit', 'Vegetables', 'Rice', 'Milk', 'Eggs', 'Plain meat'],
  },
  {
    n: 2,
    name: 'Processed culinary ingredients',
    desc: 'Ingredients made from group 1 foods and used in cooking, such as oils, sugar and salt.',
    ex: ['Vegetable oil', 'Butter', 'Sugar', 'Salt'],
  },
  {
    n: 3,
    name: 'Processed foods',
    desc: 'Group 1 foods with group 2 ingredients such as salt or sugar added, so they last longer or taste better.',
    ex: ['Cheese', 'Fresh bread', 'Canned vegetables', 'Salted nuts'],
  },
  {
    n: 4,
    name: 'Ultra-processed foods',
    desc: 'Made through a series of industrial processes to be cheap, convenient, very tasty and highly profitable. A practical test: the ingredient list includes at least one substance never or rarely used in home kitchens.',
    ex: ['Soft drinks', 'Packaged snacks', 'Sweets', 'Mass-produced bread', 'Breakfast cereals', 'Ready meals', 'Sausages', 'Instant soups'],
  },
]

export function NovaStrip() {
  const [sel, setSel] = useState(4)
  const reduce = useReducedMotion()
  const g = NOVA.find((x) => x.n === sel)!
  return (
    <div>
      <div className="a012-nova" role="group" aria-label="The four NOVA food groups: choose one to see examples">
        {NOVA.map((x) => (
          <button
            key={x.n}
            type="button"
            className={`a012-nova-g ${x.n === 4 ? 'g4' : ''}`}
            aria-pressed={sel === x.n}
            aria-controls="a012-nova-detail"
            onClick={() => setSel(x.n)}
          >
            <span className="a012-nova-n">{x.n}</span>
            <span className="a012-nova-name">{x.name}</span>
            {x.n === 4 && <span className="a012-nova-desc">The group this thesis follows.</span>}
            <span className="a012-nova-ex" aria-hidden="true">
              {x.ex.slice(0, x.n === 4 ? 4 : 3).map((e) => (
                <span key={e}>{e}</span>
              ))}
            </span>
            <span className="a012-nova-cta" aria-hidden="true">
              {sel === x.n ? 'Selected' : 'See examples'}
            </span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <m.div
          key={g.n}
          id="a012-nova-detail"
          className={`a012-nova-detail ${g.n === 4 ? 'g4' : ''}`}
          aria-live="polite"
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: reduce ? 0 : motion.fast / 1000, ease: motion.ease }}
        >
          <div className="a012-nova-detail-n" aria-hidden="true">
            {g.n}
          </div>
          <div>
            <div className="a012-nova-detail-title">
              NOVA {g.n}: {g.name}
            </div>
            <p>{g.desc}</p>
            <div className="a012-nova-chips">
              {g.ex.map((e) => (
                <span key={e}>{e}</span>
              ))}
            </div>
            {g.n === 4 && (
              <p className="small" style={{ marginTop: '0.6rem', marginBottom: 0 }}>
                A manufacturer counts as <strong>Tier 1</strong> when products like these make up at least 20% of its sales.
              </p>
            )}
          </div>
        </m.div>
      </AnimatePresence>
      <p className="small muted">Classification: Monteiro et al. 2019. NOVA is the most widely used system, though critics say borderline foods can be hard to place (Braesco et al. 2022).</p>
    </div>
  )
}

/* ------------------------------------------------------------ band sorter */
const EXAMPLES: { id: string; band: 'A' | 'B' | 'C' | 'D' }[] = [
  { id: 'IFC-40929', band: 'A' },
  { id: 'IFC-39589', band: 'B' },
  { id: 'EBRD-N0018', band: 'C' },
  { id: 'EBRD-N0133', band: 'D' },
]
const BINS = [
  { b: 'A', head: '50% +', sub: 'At least half of sales are NOVA 4' },
  { b: 'B', head: '20–49%', sub: 'A substantial share of sales' },
  { b: 'C', head: 'Unclear', sub: 'Could not tell NOVA 3 from 4' },
  { b: 'D', head: '< 20%', sub: 'Under the 20% line' },
] as const

export function BandSorter({ data }: { data: SiteData }) {
  const reduce = useReducedMotion()
  const [ref, seen] = useInView<HTMLDivElement>(0.35)
  const deals = useMemo(
    () => EXAMPLES.map((e) => ({ ...e, d: data.deals.find((x) => x.id === e.id) })).filter((e): e is { id: string; band: 'A' | 'B' | 'C' | 'D'; d: Deal } => !!e.d),
    [data.deals],
  )
  // i = index of the card currently on the table; sorted = cards already in bins
  const [i, setI] = useState(0)
  const [sorted, setSorted] = useState<number[]>([])
  const [auto, setAuto] = useState(true)

  const next = () => {
    if (sorted.length >= deals.length) {
      setSorted([])
      setI(0)
      return
    }
    setSorted((s) => [...s, i])
    setI((x) => x + 1)
  }
  useEffect(() => {
    if (!seen || !auto || reduce) return
    if (sorted.length >= deals.length) return
    const t = setTimeout(next, sorted.length === 0 ? 2600 : 3600)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen, auto, sorted.length, reduce])

  const current = i < deals.length ? deals[i] : null
  const done = sorted.length >= deals.length
  const t = { duration: motion.slow / 1000, ease: motion.ease }

  const card = (e: (typeof deals)[number], full: boolean) => (
    <m.div layoutId={reduce ? undefined : `a012-card-${e.id}`} transition={t} className={full ? 'a012-deal-card' : 'a012-bin-chip'} style={!full ? { borderLeft: `3px solid ${bandColor[e.band]}` } : undefined}>
      {full ? (
        <>
          <div className="a012-dc-top">
            <span>
              {e.d.lender} · {e.d.year}
            </span>
            <span style={{ textTransform: 'none' }}>{usdM(e.d.amount)}</span>
          </div>
          <div className="a012-dc-co">{e.d.company}</div>
          <div className="small muted">
            {countryName(e.d.country)} · {e.d.sector ?? 'Food manufacturing'}
          </div>
          <blockquote>
            <span className="small" style={{ fontWeight: 650 }}>Coding reason: </span>
            {e.d.reason}
          </blockquote>
          <div className="small" style={{ marginTop: '0.6rem' }}>
            Band <b style={{ color: e.band === 'A' || e.band === 'B' ? 'var(--copper-text)' : 'var(--muted)' }}>{e.band}</b>
            {e.band === 'A' || e.band === 'B' ? ' → counts as Tier 1' : ' → not Tier 1 (not counted)'}
          </div>
        </>
      ) : (
        <>
          <b>{e.d.company}</b>
          <div className="muted">{e.d.lender} {e.d.year}</div>
        </>
      )}
    </m.div>
  )

  return (
    <div ref={ref} className="a012-sorter">
      <div>
        <div style={{ minHeight: 300 }}>
          <LayoutGroup>
            <AnimatePresence mode="popLayout">
              {current ? (
                <m.div key={current.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={t}>
                  {card(current, true)}
                </m.div>
              ) : (
                <m.div key="done" className="card" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <p style={{ margin: 0 }}>
                    Only bands <b className="copper">A</b> and <b className="copper">B</b> count. Each of the 663 food-manufacturing deals was read and
                    coded this way; 153 manufacturer deals ended up as Tier 1.
                  </p>
                </m.div>
              )}
            </AnimatePresence>
          </LayoutGroup>
        </div>
        <div className="a012-sorter-controls">
          <button type="button" className="btn primary" onClick={() => { setAuto(false); next() }}>
            {done ? 'Start again' : sorted.length === 0 ? 'Sort this deal' : 'Sort the next deal'}
          </button>
          <span className="small muted" aria-live="polite">
            {done ? 'All four sorted.' : `Deal ${i + 1} of ${deals.length}: real coding from the dataset.`}
          </span>
        </div>
      </div>
      <div>
        <div className="a012-bins">
          {BINS.map((bin) => (
            <div key={bin.b} className={`a012-bin ${bin.b === 'A' || bin.b === 'B' ? 't1' : ''}`}>
              <div className="a012-bin-head">
                <b style={{ color: bin.b === 'A' || bin.b === 'B' ? 'var(--copper-text)' : 'var(--muted)' }}>Band {bin.b}</b>
                <span className="num" style={{ fontWeight: 650 }}>{bin.head}</span>
                <div className="muted">{bin.sub}</div>
              </div>
              <LayoutGroup>
                {sorted
                  .map((k) => deals[k])
                  .filter((e) => e && e.band === bin.b)
                  .map((e) => (
                    <div key={e.id}>{card(e, false)}</div>
                  ))}
              </LayoutGroup>
            </div>
          ))}
          <div className="a012-t1-bracket">Tier 1 = NOVA 4 at least 20% of sales</div>
          <div style={{ gridColumn: '3 / span 2', textAlign: 'center', fontSize: '0.72rem', color: 'var(--muted)', borderTop: '2px solid var(--rule)', paddingTop: '0.3rem', marginTop: 4, fontWeight: 650, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Not counted
          </div>
        </div>
        <p className="small muted" style={{ marginTop: '0.8rem' }}>
          The 20% line follows the IFC’s own test for a firm being “substantially involved” in an activity. Unclear firms (band C, about a further{' '}
          {usdBn(data.results.computed.band_c_mfg_usd_m, 1)}
          <Info id="band_c" />) and firms with too little information (band E) are left out, so the total is a lower bound.
        </p>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------ Baker panel */
const BAKER = [
  { g: 'High income', kg: 109.3, gr: 0.4 },
  { g: 'Upper-middle income', kg: 32.3, gr: 2.8 },
  { g: 'Lower-middle income', kg: 9.7, gr: 4.4 },
]
export function BakerPanel() {
  const reduce = useReducedMotion()
  const [ref, seen] = useInView<HTMLDivElement>(0.4)
  const max = 109.3
  return (
    <div ref={ref}>
      <div className="a012-baker" role="img" aria-label="UPF sales per person in 2019: high-income 109.3 kg, upper-middle 32.3 kg, lower-middle 9.7 kg. Annual growth 2009–19: 0.4%, 2.8%, 4.4%.">
        {BAKER.map((b, i) => (
          <div className="a012-baker-col" key={b.g}>
            <div className="a012-baker-bar-wrap">
              <m.div
                className="a012-baker-bar"
                style={{ background: i === 0 ? '#9AA0A6' : i === 1 ? '#D98A55' : '#B05A2B' }}
                initial={{ height: reduce ? `${(b.kg / max) * 100}%` : 0 }}
                animate={{ height: seen || reduce ? `${(b.kg / max) * 100}%` : 0 }}
                transition={{ duration: 0.7, delay: i * 0.12, ease: motion.ease }}
              />
            </div>
            <div className="a012-baker-kg num">{b.kg} kg</div>
            <div className="small">{b.g}</div>
            <div className="a012-baker-growth">
              {i === 2 ? '▲▲▲' : i === 1 ? '▲▲' : '▲'} +{b.gr}% a year
            </div>
          </div>
        ))}
      </div>
      <p className="small muted" style={{ marginTop: '0.8rem' }}>
        UPF sales per person, 2019, and average yearly growth 2009–19: high-income countries bought 3.4 times as much as upper-middle and 11.3 times as
        much as lower-middle-income countries. Source: Baker et al. 2020, <em>Obesity Reviews</em>
        <Info id="baker" />. Context from the literature, not thesis data.
      </p>
    </div>
  )
}

/* ----------------------------------------------------- health evidence */
const HEALTH = [
  { big: '45', unit: 'pooled analyses', text: 'An umbrella review of almost 10 million people linked UPF to 32 health outcomes, from heart and gut health to mental health, cancer and early death.', src: 'Lane et al. 2024, BMJ' },
  { big: '100+', unit: 'studies', text: 'The 2025 Lancet series reviewed over 100 studies and concluded that UPF is displacing traditional diets and driving diet-related chronic disease.', src: 'Monteiro et al. 2025, Lancet' },
  { big: '1', unit: 'controlled trial', text: 'In a randomised inpatient trial, people on an ultra-processed diet ate more calories and gained weight.', src: 'Hall et al. 2019, Cell Metabolism' },
]
export function HealthCards() {
  return (
    <div>
      <ul className="a012-cards3">
        {HEALTH.map((h) => (
          <li key={h.unit} className="a012-fact">
            <span className="a012-fact-big">
              {h.big} <span>{h.unit}</span>
            </span>
            <p>{h.text}</p>
            <span className="a012-fact-src">{h.src}</span>
          </li>
        ))}
      </ul>
      <p className="small muted" style={{ marginTop: '0.8rem', maxWidth: '46rem' }}>
        Most of this evidence is observational: long trials of what people eat for years would not be ethical. The Lancet authors argue the results are
        consistent enough to infer harm; either way, they give governments reason to act.
      </p>
    </div>
  )
}

/* ------------------------------------------------- the UPF transition */
const SHIFTS = [
  { place: 'Canada', a: 24.4, b: 54.9, ya: 1938, yb: 2001, note: 'share of purchased calories' },
  { place: 'Brazil', a: 18.7, b: 26.1, ya: 1987, yb: 2003, note: 'share of purchased calories' },
]
export function TransitionPanel() {
  const reduce = useReducedMotion()
  const [ref, seen] = useInView<HTMLDivElement>(0.4)
  return (
    <div ref={ref} className="a012-transition">
      <div className="a012-trans-hero">
        <span className="a012-trans-from num">US$1.5tn</span>
        <span className="a012-trans-arrow" aria-hidden="true">
          →
        </span>
        <span className="a012-trans-to num">US$1.9tn</span>
        <span className="a012-trans-cap">global UPF sales, 2009 → 2023 (Baker et al. 2025)</span>
      </div>
      <div className="a012-shifts" role="img" aria-label="UPF share of purchased calories: Canada 24.4% in 1938 to 54.9% in 2001; Brazil 18.7% in 1987 to 26.1% in 2003.">
        {SHIFTS.map((sh, i) => (
          <div key={sh.place} className="a012-shift">
            <div className="a012-shift-head">
              <b>{sh.place}</b> <span className="muted small">{sh.note}</span>
            </div>
            <div className="a012-shift-track">
              <m.span className="a012-shift-b" initial={{ width: reduce ? `${sh.b}%` : `${sh.a}%` }} animate={{ width: seen || reduce ? `${sh.b}%` : `${sh.a}%` }} transition={{ duration: 1.1, delay: 0.2 + i * 0.2, ease: motion.ease }} />
              <span className="a012-shift-a" style={{ width: `${sh.a}%` }} />
            </div>
            <div className="a012-shift-lab small">
              <span>
                {sh.ya}: <b className="num">{sh.a}%</b>
              </span>
              <span>
                {sh.yb}: <b className="num">{sh.b}%</b>
              </span>
            </div>
          </div>
        ))}
      </div>
      <ul className="a012-mini-facts small">
        <li>
          <b>+60%</b> UPF sales per person in Uganda, 2007–2022
        </li>
        <li>
          <b>60% vs 9%</b> of daily energy from UPF: USA vs Iran
        </li>
      </ul>
      <p className="small muted" style={{ marginTop: '0.5rem' }}>
        Sources: Monteiro et al. 2013 (Canada, Brazil); Monteiro et al. 2025 (Uganda, USA, Iran).
      </p>
    </div>
  )
}

/* ------------------------------------------- the four lenders (DFIs) */
const LENDER_CARDS = [
  { k: 'IFC', name: 'International Finance Corporation', text: 'Part of the World Bank Group since 1956; lends to private firms in developing countries.' },
  { k: 'EBRD', name: 'European Bank for Reconstruction and Development', text: 'Founded to help Central and Eastern Europe after the Cold War; now invests across three continents.' },
  { k: 'EIB', name: 'European Investment Bank', text: 'Founded in 1958; the “financial arm of the European Union”, owned by EU member states.' },
  { k: 'IDB Invest', name: 'IDB Invest', text: 'The private-sector arm of the Inter-American Development Bank, in Latin America and the Caribbean.' },
] as const
export function LenderCards() {
  return (
    <div>
      <ul className="a012-lenders">
        {LENDER_CARDS.map((l) => (
          <li key={l.k} style={{ borderTopColor: lenderColor[l.k] }}>
            <b style={{ color: lenderText[l.k] }}>{l.k}</b>
            <span className="a012-lender-name">{l.name}</span>
            <p>{l.text}</p>
          </li>
        ))}
      </ul>
      <div className="a012-contradiction">
        <div className="a012-contra-col">
          <span className="a012-contra-kicker">As regulators</span>
          <p>Governments tax sugary drinks, require warning labels and limit marketing to children.</p>
        </div>
        <div className="a012-contra-mid" aria-hidden="true">
          ⇄
        </div>
        <div className="a012-contra-col">
          <span className="a012-contra-kicker">As shareholders</span>
          <p>The same governments own the lenders that finance the firms making these products.</p>
        </div>
      </div>
      <ul className="a012-examples small">
        <li>
          <b>Egypt</b> is a founding shareholder of the EBRD, which approved a US$130m loan to Coca-Cola HBC Egypt in 2023.
        </li>
        <li>
          <b>The IFC</b> committed US$250m in 2024 to Coca-Cola İçecek, which bottles Coca-Cola products across Turkey and Central Asia.
        </li>
      </ul>
    </div>
  )
}

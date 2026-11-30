/** Act 3 · How tobacco came off the table (thesis Part V, ‘The Tobacco Example’). */
import { motion as m } from 'framer-motion'
import { useInView, useReducedMotion } from '../lib/hooks'

const EVENTS = [
  { year: '1991', text: <>World Bank tobacco policy: no more lending for tobacco production, processing, imports or marketing.<span className="muted">Policy on Tobacco, R91-225</span></> },
  { year: '1999', text: <><em>Curbing the Epidemic</em>: tobacco control would cause no net job losses; the industry had overstated the harm.<span className="muted">World Bank</span></> },
  { year: '2007', text: <>The IFC Exclusion List names tobacco for any firm “substantially involved”: 20% of revenue.<span className="muted">IFC</span></> },
  { year: '2012', text: <>Other investors did not follow, and governments kept tobacco taxes low.<span className="muted">Lal 2012</span></> },
  { year: '2025', text: <>ATNi principles urge investors to exclude sugary drinks and highly processed foods. Voluntary.<span className="muted">Jimoh et al. 2025</span></> },
  { year: 'Today', text: '10 of 10 lender lists exclude tobacco. None screens ultra-processed food.', empty: true },
]

export function TobaccoTimeline() {
  const reduce = useReducedMotion()
  const [ref, seen] = useInView<HTMLDivElement>(0.3)
  return (
    <div className="tl" ref={ref} role="list" aria-label="Timeline of health screens in development finance">
      <m.div
        className="tl-progress"
        aria-hidden="true"
        initial={reduce ? false : { scaleX: 0, scaleY: 0 }}
        animate={seen ? { scaleX: 1, scaleY: 1 } : {}}
        transition={{ duration: reduce ? 0 : 2.2, ease: [0.22, 0.61, 0.36, 1] }}
        style={{ right: 'calc(100% / 6 * 1 - 18px)' }}
      />
      {EVENTS.map((e, i) => (
        <m.div
          key={e.year}
          role="listitem"
          className={`tl-item ${e.empty ? 'empty' : ''}`}
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={seen ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : 0.25 + i * 0.35 }}
        >
          <div className="tl-dot" aria-hidden="true" />
          <div className="tl-year">{e.year}</div>
          <div className="tl-text">{e.text}</div>
        </m.div>
      ))}
    </div>
  )
}

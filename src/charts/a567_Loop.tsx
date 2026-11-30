/**
 * Act 5 · The reinforcing loop (thesis Part VII, Discussion).
 * Five stages arranged on a ring; arcs draw and cards appear in order once in
 * view. On phones the ring becomes a vertical sequence that returns to the start.
 * The visible ordered list is the text alternative.
 */
import { motion as m } from 'framer-motion'
import type { ReactNode } from 'react'
import { useInView, useReducedMotion } from '../lib/hooks'

export interface LoopStage {
  title: string
  body: ReactNode
  tone: 'money' | 'firm' | 'state' | 'push' | 'again'
}

const TONE: Record<LoopStage['tone'], { bg: string; edge: string; ink: string }> = {
  money: { bg: '#F3E4D8', edge: '#B05A2B', ink: '#7A3A17' },
  firm: { bg: '#FFFDF9', edge: '#14213D', ink: '#14213D' },
  state: { bg: '#E3F1EF', edge: '#0F6E6E', ink: '#0B5454' },
  push: { bg: '#F6E3DF', edge: '#A4483A', ink: '#7E2F24' },
  again: { bg: '#F3E4D8', edge: '#B05A2B', ink: '#7A3A17' },
}

export function ReinforcingLoop({ stages, centre }: { stages: LoopStage[]; centre: ReactNode }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.25)
  const reduce = useReducedMotion()
  const go = seen || reduce
  const n = stages.length
  // ring geometry in a 100×100 box (percent units for card placement)
  const RX = 34
  const RY = 38
  const pos = stages.map((_, i) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2
    return { x: 50 + RX * Math.cos(a), y: 50 + RY * Math.sin(a), a }
  })
  // Arcs run centre-to-centre under the cards; each is split at its midpoint so the
  // arrowhead sits in the visible gap between two cards.
  const pt = (t: number) => [50 + RX * Math.cos(t), 50 + RY * Math.sin(t)]
  const halves = (i: number) => {
    const a0 = pos[i].a
    const a1 = pos[(i + 1) % n].a + (i === n - 1 ? Math.PI * 2 : 0)
    const am = (a0 + a1) / 2 + 0.06
    const [p0, pm, p1] = [pt(a0), pt(am), pt(a1)]
    return [`M${p0[0]},${p0[1]} A${RX},${RY} 0 0 1 ${pm[0]},${pm[1]}`, `M${pm[0]},${pm[1]} A${RX},${RY} 0 0 1 ${p1[0]},${p1[1]}`]
  }
  const delay = (i: number) => (reduce ? 0 : 0.25 + i * 0.45)

  return (
    <div ref={ref} className="a567-loop">
      <div className="a567-loop-ring" aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="a567-loop-svg">
          <defs>
            <marker id="a567-loop-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="#B05A2B" />
            </marker>
          </defs>
          {pos.map((_, i) =>
            halves(i).map((d, h) => (
              <m.path
                key={`${i}-${h}`}
                d={d}
                fill="none"
                stroke="#B05A2B"
                strokeWidth={0.38}
                strokeLinecap="round"
                markerEnd={h === 0 ? 'url(#a567-loop-arrow)' : undefined}
                initial={{ pathLength: reduce ? 1 : 0, opacity: reduce ? 1 : 0 }}
                animate={go ? { pathLength: 1, opacity: 1 } : {}}
                transition={{ duration: reduce ? 0 : 0.3, delay: reduce ? 0 : delay(i) + 0.3 + h * 0.3 }}
              />
            )),
          )}
        </svg>
        <m.div
          className="a567-loop-centre"
          initial={{ opacity: reduce ? 1 : 0 }}
          animate={go ? { opacity: 1 } : {}}
          transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : delay(n) }}
        >
          {centre}
        </m.div>
        {stages.map((s, i) => (
          <m.div
            key={s.title}
            className="a567-loop-card"
            style={{ left: `${pos[i].x}%`, top: `${pos[i].y}%`, background: TONE[s.tone].bg, borderColor: TONE[s.tone].edge }}
            initial={{ opacity: reduce ? 1 : 0 }}
            animate={go ? { opacity: 1 } : {}}
            transition={{ duration: reduce ? 0 : 0.45, delay: delay(i) }}
          >
            <span className="a567-loop-n" style={{ background: TONE[s.tone].edge }}>
              {i + 1}
            </span>
            <strong style={{ color: TONE[s.tone].ink }}>{s.title}</strong>
            <span className="a567-loop-body">{s.body}</span>
          </m.div>
        ))}
      </div>

      {/* Text alternative, and the phone layout */}
      <ol className="a567-loop-list" aria-label="The reinforcing loop, step by step">
        {stages.map((s, i) => (
          <m.li
            key={s.title}
            style={{ borderColor: TONE[s.tone].edge, background: TONE[s.tone].bg }}
            initial={{ opacity: reduce ? 1 : 0, x: reduce ? 0 : -8 }}
            animate={go ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : 0.1 + i * 0.25 }}
          >
            <span className="a567-loop-n" style={{ background: TONE[s.tone].edge }} aria-hidden="true">
              {i + 1}
            </span>
            <span>
              <strong style={{ color: TONE[s.tone].ink }}>{s.title}.</strong> <span className="a567-loop-body">{s.body}</span>
            </span>
          </m.li>
        ))}
        <li className="a567-loop-back" aria-label="Then back to step 1">
          <span aria-hidden="true">↺</span> …and back to step 1
        </li>
      </ol>
    </div>
  )
}

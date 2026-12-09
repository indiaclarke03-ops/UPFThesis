/**
 * Charts for the Present sections. Drawn on the fixed 1600×900 grid, so sizes
 * are grid pixels: 38px text there is a little over 22pt on a standard
 * widescreen slide, the minimum the presentation guide allows. Everything is
 * labelled directly; nothing relies on hover.
 */
import { motion as m } from 'framer-motion'
import type { ReactNode } from 'react'
import { useReducedMotion, useSize } from '../lib/hooks'

const EASE = [0.22, 0.61, 0.36, 1] as const
const INK = '#14213D'
const MUTED = '#4A5162'
const TEAL = '#0F6E6E'

/** chart text size: projector size on the grid, phone size in the stacked layout */
const textSize = (width: number) => (width < 500 ? 14 : 38)

export interface BarRow {
  label: ReactNode
  value: number
  text: string
}

/** Horizontal bars, label left, value at the bar end. */
export function HBars({ rows, title, color }: { rows: BarRow[]; title: string; color: string }) {
  const reduce = useReducedMotion()
  const top = Math.max(...rows.map((r) => r.value))
  return (
    <figure className="pv-fig">
      <figcaption className="pv-fig-t">{title}</figcaption>
      <div className="pv-bars" role="list">
        {rows.map((r, i) => (
          <div key={i} className="pv-bar" role="listitem">
            <div className="pv-bar-l">{r.label}</div>
            <div className="pv-bar-track">
              <m.div
                className="pv-bar-fill"
                style={{ background: color }}
                initial={reduce ? false : { width: 0 }}
                animate={{ width: `${(r.value / top) * 100}%` }}
                transition={{ duration: 0.9, delay: 0.15 + i * 0.08, ease: EASE }}
              />
            </div>
            <div className="pv-bar-v">{r.text}</div>
          </div>
        ))}
      </div>
    </figure>
  )
}

export interface Seg {
  key: string
  label: string
  value: number
  color: string
  inner: string
  ink?: string
}

/** One 100% bar split into segments, with a key underneath. */
export function StackBar({ segs, title }: { segs: Seg[]; title: string }) {
  const reduce = useReducedMotion()
  const total = segs.reduce((s, x) => s + x.value, 0)
  return (
    <figure className="pv-fig">
      <figcaption className="pv-fig-t">{title}</figcaption>
      <div className="pv-stack">
        {segs.map((s, i) => (
          <m.div
            key={s.key}
            className="pv-stack-seg"
            style={{ width: `${(s.value / total) * 100}%`, background: s.color, color: s.ink ?? '#fff' }}
            initial={reduce ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.7, delay: 0.2 + i * 0.18, ease: EASE }}
          >
            {s.inner}
          </m.div>
        ))}
      </div>
      <ul className="pv-key" aria-label="Key">
        {segs.map((s) => (
          <li key={s.key}>
            <i style={{ background: s.color }} aria-hidden="true" />
            {s.label}
          </li>
        ))}
      </ul>
    </figure>
  )
}

/** One row per product, one circle per lender exclusion list. */
export function ExclDots({ rows }: { rows: { label: string; cells: boolean[] }[] }) {
  const reduce = useReducedMotion()
  return (
    <figure className="pv-fig">
      <figcaption className="pv-fig-t">One circle = one lender’s exclusion list</figcaption>
      <div className="pv-xd" role="list">
        {rows.map((r, i) => {
          const n = r.cells.filter(Boolean).length
          return (
            <div key={r.label} className="pv-xd-row" role="listitem">
              <span className="pv-xd-l">{r.label}</span>
              <span className="pv-xd-dots" aria-hidden="true">
                {[...r.cells].map((on, j) => (
                  <m.i
                    key={j}
                    className={on ? 'is-yes' : 'is-no'}
                    initial={reduce ? false : { scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.25, delay: 0.15 + i * 0.12 + j * 0.03 }}
                  />
                ))}
              </span>
              <span className={`pv-xd-n ${n ? '' : 'is-zero'}`}>
                {n} of {r.cells.length}
              </span>
            </div>
          )
        })}
      </div>
    </figure>
  )
}

/** Pre/post group means of the DiD outcome, two directly labelled lines. */
export function DidLines({ means, groups }: { means: { binding: 0 | 1; post: 0 | 1; ln_y: number }[]; groups: { binding: number; none: number } }) {
  const reduce = useReducedMotion()
  const [ref, box] = useSize<HTMLDivElement>()
  const w = box.width
  const T = textSize(w)
  const h = T * 8.6
  const get = (b: 0 | 1, p: 0 | 1) => means.find((x) => x.binding === b && x.post === p)?.ln_y ?? 0
  const mg = { l: T * 1.1, r: T * 6.6, t: T * 0.6, b: T * 1.6 }
  const X = [mg.l + T * 1.9, w - mg.r - T * 0.4]
  const y = (v: number) => mg.t + (1 - v / 3) * (h - mg.t - mg.b)
  const lines = [
    { b: 1 as const, name: `${groups.binding} with rules`, color: TEAL, ink: TEAL },
    { b: 0 as const, name: `${groups.none} without`, color: '#8A90A0', ink: MUTED },
  ]
  return (
    <figure className="pv-fig">
      <figcaption className="pv-fig-t">Lending per 1,000 people (log)</figcaption>
      <div ref={ref}>
        {w > 0 && (
          <svg
            width={w}
            height={h}
            role="img"
            aria-label={`Average ln(1 + US$ per 1,000 people). Countries with binding rules: ${get(1, 0).toFixed(2)} in 2010–12, ${get(1, 1).toFixed(2)} in 2020–25. Countries without: ${get(0, 0).toFixed(2)} and ${get(0, 1).toFixed(2)}.`}
          >
            {[0, 1, 2, 3].map((t) => (
              <g key={t}>
                <line x1={mg.l} x2={w - mg.r} y1={y(t)} y2={y(t)} stroke="#DDD5C6" strokeWidth={1.5} />
                <text x={mg.l - T * 0.35} y={y(t) + T * 0.35} textAnchor="end" fontSize={T} fill={MUTED}>
                  {t}
                </text>
              </g>
            ))}
            {['2010–12', '2020–25'].map((t, i) => (
              <text key={t} x={X[i]} y={h - T * 0.3} textAnchor="middle" fontSize={T} fill={INK} fontWeight={600}>
                {t}
              </text>
            ))}
            {lines.map((l, i) => (
              <g key={l.b}>
                <m.line
                  x1={X[0]}
                  y1={y(get(l.b, 0))}
                  stroke={l.color}
                  strokeWidth={T * 0.2}
                  strokeLinecap="round"
                  initial={reduce ? false : { x2: X[0], y2: y(get(l.b, 0)) }}
                  animate={{ x2: X[1], y2: y(get(l.b, 1)) }}
                  transition={{ duration: 1, delay: 0.3 + i * 0.3, ease: EASE }}
                />
                {([0, 1] as const).map((p) => (
                  <circle key={p} cx={X[p]} cy={y(get(l.b, p))} r={T * 0.3} fill={l.color} stroke="#fff" strokeWidth={3} />
                ))}
                <text x={X[1] + T * 0.6} y={y(get(l.b, 1)) + T * 0.35} fontSize={T} fontWeight={700} fill={l.ink}>
                  {l.name}
                </text>
              </g>
            ))}
          </svg>
        )}
      </div>
    </figure>
  )
}

/** The DiD estimate and its 95% confidence interval against zero. */
export function CiBar({ b, lo, hi, p }: { b: number; lo: number; hi: number; p: string }) {
  const reduce = useReducedMotion()
  const [ref, box] = useSize<HTMLDivElement>()
  const w = box.width
  const T = textSize(w)
  const h = T * 8.6
  const x = (v: number) => T * 1.4 + ((v + 1) / 4.4) * (w - T * 2.8)
  const cy = h * 0.5
  const sg = (v: number) => `${v < 0 ? '−' : '+'}${Math.abs(v).toFixed(2)}`
  return (
    <figure className="pv-fig">
      <figcaption className="pv-fig-t">Estimated effect, 95% interval</figcaption>
      <div ref={ref}>
        {w > 0 && (
          <svg width={w} height={h} role="img" aria-label={`Estimate ${sg(b)} log points, 95% CI ${sg(lo)} to ${sg(hi)}, which includes zero; p = ${p}.`}>
            <line x1={x(0)} x2={x(0)} y1={T * 1.5} y2={h - T * 1.7} stroke={INK} strokeWidth={3} strokeDasharray="10 8" />
            <text x={x(0)} y={T * 1.05} textAnchor="middle" fontSize={T} fontWeight={600} fill={INK}>
              0 = no effect
            </text>
            <m.line
              y1={cy}
              y2={cy}
              stroke={INK}
              strokeWidth={T * 0.3}
              strokeLinecap="round"
              initial={reduce ? false : { x1: x(b), x2: x(b) }}
              animate={{ x1: x(lo), x2: x(hi) }}
              transition={{ duration: 1.1, delay: 0.3, ease: EASE }}
            />
            <circle cx={x(b)} cy={cy} r={T * 0.5} fill="#B05A2B" stroke="#F7F5F1" strokeWidth={4} />
            <text x={x(b)} y={cy - T * 0.95} textAnchor="middle" fontSize={T * 1.25} fontWeight={700} fill="#9A4A1F">
              {sg(b)}
            </text>
            <text x={x(lo)} y={cy + T * 1.5} textAnchor="middle" fontSize={T} fontWeight={600} fill={INK}>
              {sg(lo)}
            </text>
            <text x={x(hi)} y={cy + T * 1.5} textAnchor="middle" fontSize={T} fontWeight={600} fill={INK}>
              {sg(hi)}
            </text>
            <text x={w / 2} y={h - T * 0.3} textAnchor="middle" fontSize={T} fill={MUTED}>
              log points · p = {p}
            </text>
          </svg>
        )}
      </div>
    </figure>
  )
}

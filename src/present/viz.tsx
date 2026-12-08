/**
 * Small, fully labelled charts for the presentation slides. Each one is drawn
 * on the deck's fixed 1600×900 canvas, so sizes are in canvas pixels.
 * Every encoding has a visible label or key; nothing relies on hover.
 */
import { motion as m } from 'framer-motion'
import type { ReactNode } from 'react'
import { useReducedMotion, useSize } from '../lib/hooks'

const EASE = [0.22, 0.61, 0.36, 1] as const

export interface BarRow {
  label: ReactNode
  value: number
  color: string
  /** right-hand value text */
  text: string
  /** small grey note after the label */
  note?: string
}

/** Horizontal bars, label left, value at the bar end. */
export function HBars({ rows, width: maxW, title, axis, rowH = 46, labelW: labelW0 = 190, max }: { rows: BarRow[]; width: number; title: string; axis: string; rowH?: number; labelW?: number; max?: number }) {
  const reduce = useReducedMotion()
  const [ref, box] = useSize<HTMLElement>()
  const width = Math.min(maxW, box.width || maxW)
  const labelW = width < 500 ? Math.min(labelW0, width * 0.3) : labelW0
  const top = Math.max(...rows.map((r) => r.value), max ?? 0)
  const barW = Math.max(40, width - labelW - (width < 500 ? 140 : 150))
  return (
    <figure className="pv-fig" ref={ref}>
      <figcaption className="pv-fig-t">{title}</figcaption>
      <div className="pv-bars" role="list">
        {rows.map((r, i) => (
          <div key={i} className="pv-bar" role="listitem" style={{ height: rowH }}>
            <div className="pv-bar-l" style={{ width: labelW }}>
              {r.label}
              {r.note && <span className="pv-bar-n">{r.note}</span>}
            </div>
            <div className="pv-bar-track" style={{ width: barW }}>
              <m.div
                className="pv-bar-fill"
                style={{ background: r.color }}
                initial={reduce ? false : { width: 0 }}
                animate={{ width: (r.value / top) * barW }}
                transition={{ duration: 0.9, delay: 0.15 + i * 0.08, ease: EASE }}
              />
              <span className="pv-bar-v" style={{ left: (r.value / top) * barW + 12 }}>
                {r.text}
              </span>
            </div>
          </div>
        ))}
      </div>
      <div className="pv-axis">{axis}</div>
    </figure>
  )
}

export interface Seg {
  key: string
  label: string
  value: number
  color: string
  /** text drawn inside the segment when it is wide enough */
  inner?: string
  ink?: string
}

/** One 100% bar split into segments, with a key underneath. */
export function StackBar({ segs, width, title, axis, height = 64, keyCols }: { segs: Seg[]; width: number; title: string; axis: string; height?: number; keyCols?: number }) {
  const reduce = useReducedMotion()
  const [ref, box] = useSize<HTMLElement>()
  width = Math.min(width, box.width || width)
  const total = segs.reduce((s, x) => s + x.value, 0)
  let x = 0
  return (
    <figure className="pv-fig" ref={ref}>
      <figcaption className="pv-fig-t">{title}</figcaption>
      <div className="pv-stack" style={{ width, height }}>
        {segs.map((s, i) => {
          const w = (s.value / total) * width
          const left = x
          x += w
          return (
            <m.div
              key={s.key}
              className="pv-stack-seg"
              style={{ left, width: w, background: s.color, color: s.ink ?? '#fff' }}
              initial={reduce ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.7, delay: 0.2 + i * 0.18, ease: EASE }}
            >
              {s.inner && w > 90 && <span>{s.inner}</span>}
            </m.div>
          )
        })}
      </div>
      <div className="pv-axis">{axis}</div>
      <ul className="pv-key" style={keyCols ? { gridTemplateColumns: `repeat(${keyCols}, auto)` } : undefined} aria-label="Key">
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

/** Exclusion-list grid: one row per lender, ✓ / ✕ per product. */
export function ExclGrid({ rows, cols }: { rows: { name: string; cells: (number | null)[] }[]; cols: string[] }) {
  const reduce = useReducedMotion()
  return (
    <figure className="pv-fig">
      <figcaption className="pv-fig-t">What the 10 lender exclusion lists name</figcaption>
      <table className="pv-xg">
        <thead>
          <tr>
            <th scope="col">Lender</th>
            {cols.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <m.tr key={r.name} initial={reduce ? false : { opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.05 }}>
              <th scope="row">{r.name}</th>
              {r.cells.map((v, j) => (
                <td key={j} className={v === 1 ? 'is-yes' : 'is-no'}>
                  <span aria-hidden="true">{v === 1 ? '✓' : '✕'}</span>
                  <span className="sr-only">{v === 1 ? 'excluded' : 'not excluded'}</span>
                </td>
              ))}
            </m.tr>
          ))}
        </tbody>
      </table>
      <ul className="pv-key" aria-label="Key">
        <li>
          <i className="pv-key-yes" aria-hidden="true">✓</i> named on the list (not financed)
        </li>
        <li>
          <i className="pv-key-no" aria-hidden="true">✕</i> not named
        </li>
      </ul>
    </figure>
  )
}

/** Pre/post group means of the DiD outcome, two labelled lines. */
export function DidLines({ means, width: maxW, height }: { means: { binding: 0 | 1; post: 0 | 1; ln_y: number }[]; width: number; height: number }) {
  const reduce = useReducedMotion()
  const [ref, box] = useSize<HTMLElement>()
  const width = Math.min(maxW, box.width || maxW)
  const get = (b: 0 | 1, p: 0 | 1) => means.find((x) => x.binding === b && x.post === p)?.ln_y ?? 0
  const vals = means.map((x) => x.ln_y)
  const hi = Math.ceil(Math.max(...vals, 1) * 1.15 * 2) / 2
  const mg = { l: 64, r: width < 500 ? 150 : 210, t: 20, b: 56 }
  const X = [mg.l + 30, width - mg.r - 30]
  const y = (v: number) => mg.t + (1 - v / hi) * (height - mg.t - mg.b)
  const lines = [
    { b: 1 as const, name: 'Binding rules 2013–19', n: '18 countries', color: '#0F6E6E' },
    { b: 0 as const, name: 'No UPF rules', n: '34 countries', color: '#9AA0A6' },
  ]
  const ticks = Array.from({ length: Math.floor(hi / 0.5) + 1 }, (_, i) => i * 0.5)
  return (
    <figure className="pv-fig" ref={ref}>
      <figcaption className="pv-fig-t">Group averages before and after (observed)</figcaption>
      <svg width={width} height={height} role="img" aria-label={`Average log funding per 1,000 people. Binding-rule countries ${get(1, 0).toFixed(2)} before, ${get(1, 1).toFixed(2)} after; no-rule countries ${get(0, 0).toFixed(2)} before, ${get(0, 1).toFixed(2)} after.`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={mg.l} x2={width - mg.r} y1={y(t)} y2={y(t)} stroke="#E7E1D6" />
            <text x={mg.l - 10} y={y(t) + 5} textAnchor="end" fontSize={15} fill="#5E6472">
              {t.toFixed(1)}
            </text>
          </g>
        ))}
        <text transform={`translate(16 ${(height - mg.b + mg.t) / 2}) rotate(-90)`} textAnchor="middle" fontSize={14} fill="#5E6472">
          ln(1 + US$ per 1,000 people)
        </text>
        {(['2010–12 (before)', '2020–25 (after)'] as const).map((t, i) => (
          <text key={t} x={X[i]} y={height - mg.b + 30} textAnchor="middle" fontSize={16} fill="#14213D" fontWeight={600}>
            {t}
          </text>
        ))}
        {lines.map((l, i) => (
          <g key={l.b}>
            <m.line
              x1={X[0]}
              y1={y(get(l.b, 0))}
              stroke={l.color}
              strokeWidth={5}
              strokeLinecap="round"
              initial={reduce ? false : { x2: X[0], y2: y(get(l.b, 0)) }}
              animate={{ x2: X[1], y2: y(get(l.b, 1)) }}
              transition={{ duration: 1, delay: 0.3 + i * 0.3, ease: EASE }}
            />
            {[0, 1].map((p) => (
              <circle key={p} cx={X[p]} cy={y(get(l.b, p as 0 | 1))} r={8} fill={l.color} stroke="#fff" strokeWidth={2.5} />
            ))}
            <text x={X[1] + 18} y={y(get(l.b, 1)) - 3} fontSize={16} fontWeight={700} fill={l.color === '#9AA0A6' ? '#5E6472' : l.color}>
              {l.name}
            </text>
            <text x={X[1] + 18} y={y(get(l.b, 1)) + 17} fontSize={14} fill="#5E6472">
              {l.n}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  )
}

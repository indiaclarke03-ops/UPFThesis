/**
 * Charts for the Present sections. Drawn on the fixed 1600×900 grid, so sizes
 * are grid pixels (30px there is 18pt on a standard widescreen slide).
 * Everything is labelled directly; nothing relies on hover.
 */
import { hierarchy, treemap, treemapSquarify } from 'd3'
import { motion as m } from 'framer-motion'
import { useReducedMotion, useSize } from '../lib/hooks'

const EASE = [0.22, 0.61, 0.36, 1] as const
const INK = '#14213D'
const MUTED = '#4A5162'
const TEAL = '#0F6E6E'

/** chart text size: projector size on the grid, phone size in the stacked layout */
const textSize = (width: number) => (width < 500 ? 14 : 28)

const SQ = { cols: 54, pitch: 30, size: 25 }
export interface Part {
  key: string
  value: number
  color: string
  hidden?: boolean
}

/**
 * The whole US$6.43bn as squares of US$10m, coloured by part. The last part
 * takes the rounding, so the squares always add up to the total. A part can be
 * hidden or recoloured between steps; the change sweeps left to right.
 */
export function MoneyGrid({ parts, label }: { parts: Part[]; label: string }) {
  const total = Math.round(parts.reduce((s, p) => s + p.value, 0) / 10)
  const fills: Part[] = []
  parts.forEach((p, i) => {
    const n = i === parts.length - 1 ? total - fills.length : Math.round(p.value / 10)
    for (let j = 0; j < n; j++) fills.push(p)
  })
  const rows = Math.ceil(total / SQ.cols)
  const cols = Array.from({ length: SQ.cols }, (_, c) => fills.slice(c * rows, (c + 1) * rows))
  return (
    <svg className="pv-squares" viewBox={`0 0 ${SQ.cols * SQ.pitch - (SQ.pitch - SQ.size)} ${rows * SQ.pitch - (SQ.pitch - SQ.size)}`} role="img" aria-label={label}>
      {cols.map((col, c) => (
        <g key={c} className="pv-squares-col">
          {col.map((part, r) => (
            <rect key={r} x={c * SQ.pitch} y={r * SQ.pitch} width={SQ.size} height={SQ.size} rx={2} style={{ fill: part.color, opacity: part.hidden ? 0 : 1, transitionDelay: `${c * 24}ms` }} />
          ))}
        </g>
      ))}
    </svg>
  )
}

export interface Tile {
  key: string
  /** full name, for screen readers */
  label: string
  /** printed on the tile */
  name?: string
  value: number
}

/** Rectangles sized by money, filling their box. */
export function Tiles({ tiles, color, ink, live, picked, onPick }: { tiles: Tile[]; color: string; ink?: string; live: boolean; picked: string | null; onPick: (key: string) => void }) {
  const [ref, box] = useSize<HTMLDivElement>()
  const root = hierarchy<{ children?: Tile[]; value?: number }>({ children: tiles }).sum((d) => (d as Tile).value ?? 0)
  const leaves = box.width > 0 ? treemap<{ children?: Tile[]; value?: number }>().size([box.width, box.height]).tile(treemapSquarify.ratio(1)).paddingInner(5).round(true)(root).leaves() : []
  return (
    <div ref={ref} className="pv-tiles">
      {leaves.map((l, i) => {
        const t = l.data as Tile
        return (
          <button
            key={t.key}
            type="button"
            className={`pv-tile ${t.name ? 'has-name' : ''} ${picked === t.key ? 'is-picked' : ''}`}
            style={{ left: l.x0, top: l.y0, width: l.x1 - l.x0, height: l.y1 - l.y0, background: color, color: ink, transitionDelay: `${Math.min(i, 30) * 40}ms` }}
            disabled={!live}
            aria-label={t.name ? undefined : t.label}
            aria-pressed={picked === t.key}
            onClick={() => onPick(t.key)}
          >
            {t.name}
          </button>
        )
      })}
    </div>
  )
}

/** Pre/post group means of the DiD outcome, two directly labelled lines. */
export function DidLines({ means, groups }: { means: { binding: 0 | 1; post: 0 | 1; ln_y: number }[]; groups: { binding: number; none: number } }) {
  const reduce = useReducedMotion()
  const [ref, box] = useSize<HTMLDivElement>()
  const w = box.width
  const T = textSize(w)
  const h = T * 14
  const get = (b: 0 | 1, p: 0 | 1) => means.find((x) => x.binding === b && x.post === p)?.ln_y ?? 0
  const mg = { l: T * 1.1, r: T * 11.2, t: T * 0.6, b: T * 1.9 }
  const X = [mg.l + T * 1.9, w - mg.r - T * 0.4]
  const y = (v: number) => mg.t + (1 - v / 3) * (h - mg.t - mg.b)
  const lines = [
    { b: 1 as const, name: `${groups.binding} with binding rules`, color: TEAL, ink: TEAL },
    { b: 0 as const, name: `${groups.none} with no rules`, color: '#8A90A0', ink: MUTED },
  ]
  return (
    <figure className="pv-fig">
      <figcaption className="pv-fig-t">Average lending per 1,000 people (log scale)</figcaption>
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
  const h = T * 14
  const x = (v: number) => T * 1.4 + ((v + 1) / 4.4) * (w - T * 2.8)
  const cy = h * 0.47
  const sg = (v: number) => `${v < 0 ? '−' : '+'}${Math.abs(v).toFixed(2)}`
  return (
    <figure className="pv-fig">
      <figcaption className="pv-fig-t">Estimated change, with 95% CI</figcaption>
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

/**
 * Act 2 · Scale. Stacked area of core Tier 1 money by approval year and lender,
 * with four-year period brackets. Sets the visual standard for the site:
 * direct labels, sentence annotations, thin rules, unit on the axis.
 */
import * as d3 from 'd3'
import { motion as m, AnimatePresence } from 'framer-motion'
import { useMemo, useState } from 'react'
import { byYearLender } from '../lib/aggregate'
import type { Deal } from '../lib/data'
import { usdAxis, usdBn, usdM } from '../lib/format'
import { useReducedMotion, useSize } from '../lib/hooks'
import { LENDERS, lenderColor, lenderColorOnDark, lenderText, motion, type Lender } from '../lib/tokens'
import { Tooltip, useTooltip } from '../components/ui'

const PERIODS = [
  { key: '2010–13', y0: 2010, y1: 2013 },
  { key: '2014–17', y0: 2014, y1: 2017 },
  { key: '2018–21', y0: 2018, y1: 2021 },
  { key: '2022–25', y0: 2022, y1: 2025 },
]

export interface LenderStreamProps {
  deals: Deal[] // Tier 1 deals
  /** 'total' = single copper area; 'lenders' = stacked by lender; 'periods' = + period brackets */
  mode?: 'total' | 'lenders' | 'periods'
  highlight?: Lender | null
  /** show the "without Coca-Cola İçecek" note */
  showCci?: boolean
  height?: number
  dark?: boolean
  /** overlay period-average steps, the zig-zag through them and the 2021 dip */
  trend?: boolean
  /** label the two largest years */
  peaks?: boolean
}

export function LenderStream({ deals, mode = 'periods', highlight = null, showCci = false, height: hProp, dark = false, trend = false, peaks = false }: LenderStreamProps) {
  const [ref, { width }] = useSize<HTMLDivElement>()
  const reduce = useReducedMotion()
  const { tip, show, move, hide } = useTooltip()
  const [hoverYear, setHoverYear] = useState<number | null>(null)
  const height = hProp ?? Math.max(300, Math.min(520, width * 0.62))
  const narrow = width < 560
  const margin = { top: trend && narrow ? 50 : 28, right: width < 560 ? 12 : 96, bottom: mode === 'periods' ? 76 : 36, left: 52 }
  const iw = Math.max(0, width - margin.left - margin.right)
  const ih = Math.max(0, height - margin.top - margin.bottom)

  const rows = useMemo(() => byYearLender(deals), [deals])
  const keys = mode === 'total' ? (['total'] as const) : LENDERS
  const series = useMemo(() => {
    const data = rows.map((r) => ({ ...r, total: LENDERS.reduce((s, l) => s + r[l], 0) }))
    return d3.stack<(typeof data)[number], string>().keys(keys as readonly string[]).order(d3.stackOrderNone)(data)
  }, [rows, keys])
  const yMax = d3.max(rows, (r) => LENDERS.reduce((s, l) => s + r[l], 0)) ?? 1

  const x = d3.scaleLinear().domain([2010, 2025]).range([0, iw])
  const y = d3.scaleLinear().domain([0, yMax * 1.08]).nice().range([ih, 0])
  const area = d3
    .area<d3.SeriesPoint<Record<string, number>>>()
    .x((d) => x(d.data.year))
    .y0((d) => y(d[0]))
    .y1((d) => y(d[1]))
    .curve(d3.curveMonotoneX)

  const periodTotals = PERIODS.map((p) => ({
    ...p,
    usd: rows.filter((r) => r.year >= p.y0 && r.year <= p.y1).reduce((s, r) => s + LENDERS.reduce((a, l) => a + r[l], 0), 0),
  }))
  const dur = reduce ? 0 : motion.base / 1000
  const ink = dark ? '#E9E4DA' : '#14213D'
  const muted = dark ? '#A9B0C0' : '#5E6472'
  const rule = dark ? '#26324D' : '#E7E1D6'

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const bx = (e.currentTarget as SVGRectElement).getBoundingClientRect()
    const yr = Math.round(x.invert(e.clientX - bx.left))
    const r = rows.find((d) => d.year === yr)
    if (!r) return
    setHoverYear(yr)
    const tot = LENDERS.reduce((s, l) => s + r[l], 0)
    show(
      e,
      <>
        <div className="tt-title">{yr}: {usdM(tot)}</div>
        {LENDERS.map((l) => (
          <div className="tt-row" key={l}>
            <span>
              <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: lenderColor[l], marginRight: 6 }} />
              {l}
            </span>
            <span>{usdM(r[l])}</span>
          </div>
        ))}
      </>,
    )
    move(e)
  }

  // label positions: at the year where each lender's band is thickest
  const labels =
    mode === 'total'
      ? []
      : series.map((s) => {
          let best = s[0]
          for (const p of s) if (p[1] - p[0] > best[1] - best[0]) best = p
          return { key: s.key as Lender, x: x(best.data.year), y: y((best[0] + best[1]) / 2), thick: best[1] - best[0] }
        })
          // only lenders with money in this view get a label
          .filter((l) => l.thick > 0)
  // end labels sit beside the 2025 edge; spread them at least 14px apart so none overlap
  const endY = new Map<string, number>()
  {
    const want = labels.map((l) => ({ key: l.key, y: y(lastMid(series, l.key)) })).sort((a, b) => a.y - b.y)
    for (let i = 1; i < want.length; i++) if (want[i].y - want[i - 1].y < 14) want[i].y = want[i - 1].y + 14
    const over = want.length ? want[want.length - 1].y - ih : 0
    if (over > 0) for (const w of want) w.y -= over
    for (const w of want) endY.set(w.key, w.y)
  }

  return (
    <div ref={ref} style={{ width: '100%', position: 'relative' }}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label="Core Tier 1 money by approval year and lender, 2010 to 2025, US dollars millions at 2024 prices">
          <g transform={`translate(${margin.left},${margin.top})`}>
            {/* grid + y axis */}
            {y.ticks(5).map((t) => (
              <g key={t} transform={`translate(0,${y(t)})`}>
                <line x1={0} x2={iw} stroke={rule} strokeDasharray={t === 0 ? undefined : '2 3'} />
                <text x={-8} dy="0.32em" textAnchor="end" fontSize={11} fill={muted}>
                  {t === 0 ? '0' : usdAxis(t)}
                </text>
              </g>
            ))}
            <text x={-margin.left} y={-12} fontSize={11} fill={muted}>
              US$ per year, 2024 prices
            </text>
            {/* x axis */}
            {d3.range(2010, 2026, width < 560 ? 3 : 1).map((yr) => (
              <text key={yr} x={x(yr) + (narrow && yr === 2025 ? 6 : 0)} y={ih + 18} textAnchor={narrow && yr === 2025 ? 'end' : 'middle'} fontSize={11} fill={hoverYear === yr ? ink : muted} fontWeight={hoverYear === yr ? 650 : 400}>
                {width < 560 || yr % 5 === 0 || hoverYear === yr ? yr : `’${String(yr).slice(2)}`}
              </text>
            ))}
            {/* areas */}
            <AnimatePresence initial={false}>
              {series.map((s) => {
                const key = s.key as Lender | 'total'
                const fill = key === 'total' ? '#B05A2B' : lenderColor[key]
                const dim = highlight && key !== highlight
                return (
                  <m.path
                    key={key}
                    initial={{ opacity: 0 }}
                    animate={{ d: area(s as never) ?? '', opacity: dim ? 0.18 : 0.92 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: dur, ease: motion.ease }}
                    fill={fill}
                    stroke={dark ? '#0B1426' : '#F7F5F1'}
                    strokeWidth={0.75}
                  />
                )
              })}
            </AnimatePresence>
            {/* direct labels */}
            {labels.map((l) =>
              width >= 560 ? (
                <g key={l.key} opacity={highlight && highlight !== l.key ? 0.35 : 1}>
                  <line x1={iw + 4} x2={iw + 12} y1={y(lastMid(series, l.key))} y2={endY.get(l.key)} stroke={lenderColor[l.key]} />
                  <text x={iw + 16} y={endY.get(l.key)} dy="0.32em" fontSize={12} fontWeight={650} fill={dark ? lenderColorOnDark[l.key] : lenderText[l.key]}>
                    {l.key}
                  </text>
                </g>
              ) : null,
            )}
            {/* hover rule */}
            {hoverYear != null && <line x1={x(hoverYear)} x2={x(hoverYear)} y1={0} y2={ih} stroke={ink} strokeWidth={0.75} strokeDasharray="3 3" />}
            {/* trend: period-average steps + change arrow */}
            {trend &&
              (() => {
                const avgs = periodTotals.map((p) => ({ ...p, avg: p.usd / (p.y1 - p.y0 + 1) }))
                const mids = avgs.map((p) => [(x(p.y0) + x(p.y1)) / 2, y(p.avg)] as const)
                const r21 = rows.find((r) => r.year === 2021)
                const t21 = r21 ? LENDERS.reduce((s2, l) => s2 + r21[l], 0) : 0
                const pillW = narrow ? 214 : 230
                // phones: the pill gets its own row above the axis title so the two never collide
                const pillX = narrow ? iw / 2 - (margin.left - margin.right) / 2 : Math.max(pillW / 2, iw - pillW / 2)
                const pillY = narrow ? -46 : -24
                return (
                  <m.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: dur, delay: reduce ? 0 : 0.25 }} pointerEvents="none">
                    {avgs.map((p) => (
                      <g key={'avg' + p.key}>
                        <line x1={x(p.y0) - (p.y0 === 2010 ? 0 : 10)} x2={x(p.y1) + (p.y1 === 2025 ? 0 : 10)} y1={y(p.avg)} y2={y(p.avg)} stroke={dark ? '#FFFFFF' : '#14213D'} strokeWidth={2.2} strokeDasharray="6 4" opacity={0.95} />
                        <rect x={(x(p.y0) + x(p.y1)) / 2 - 44} y={y(p.avg) - 22} width={88} height={17} rx={3} fill={dark ? 'rgba(11,20,38,0.8)' : 'rgba(255,253,249,0.92)'} />
                        <text x={(x(p.y0) + x(p.y1)) / 2} y={y(p.avg) - 10} textAnchor="middle" fontSize={10.5} fontWeight={650} fill={ink}>
                          avg {usdAxis(p.avg)}/yr
                        </text>
                      </g>
                    ))}
                    {/* zig-zag through the four period averages: up, up, down, up */}
                    <path d={`M${mids.map((q) => `${q[0]},${q[1]}`).join(' L')}`} fill="none" stroke="#B05A2B" strokeWidth={2.5} strokeLinejoin="round" />
                    {mids.map((q, i) => (
                      <circle key={'m' + i} cx={q[0]} cy={q[1]} r={4.5} fill="#B05A2B" stroke={dark ? '#0B1426' : '#fff'} strokeWidth={1.5} />
                    ))}
                    {r21 && (
                      <g>
                        <circle cx={x(2021)} cy={y(t21)} r={6} fill="none" stroke="#B05A2B" strokeWidth={2} />
                        {/* label sits in the empty valley above the dip, haloed so it stays legible over the bands */}
                        <g fill={ink} stroke={dark ? '#0B1426' : '#F7F5F1'} strokeWidth={3} strokeLinejoin="round" paintOrder="stroke">
                          <text x={x(2021)} y={y(t21) - 30} textAnchor="middle" fontSize={11} fontWeight={700}>
                            2021 dip
                          </text>
                          <text x={x(2021)} y={y(t21) - 16} textAnchor="middle" fontSize={10} fill={muted}>
                            {usdAxis(t21)}, likely COVID-19
                          </text>
                        </g>
                      </g>
                    )}
                    <rect x={pillX - pillW / 2} y={pillY} width={pillW} height={22} rx={11} fill="#B05A2B" />
                    <text x={pillX} y={pillY + 15} textAnchor="middle" fontSize={narrow ? 11 : 12} fontWeight={700} fill="#fff">
                      Up overall, but not in a straight line
                    </text>
                  </m.g>
                )
              })()}
            {/* peaks */}
            {peaks &&
              [...rows]
                .map((r) => ({ year: r.year, tot: LENDERS.reduce((s2, l) => s2 + r[l], 0) }))
                .sort((a, b) => b.tot - a.tot)
                .slice(0, 2)
                .map((pk) => (
                  <g key={'pk' + pk.year} pointerEvents="none">
                    <circle cx={x(pk.year)} cy={y(pk.tot)} r={3.5} fill={ink} />
                    <text x={x(pk.year) > iw - 40 ? x(pk.year) + 6 : x(pk.year)} y={y(pk.tot) - 9} textAnchor={x(pk.year) > iw - 40 ? 'end' : 'middle'} fontSize={11} fontWeight={700} fill={ink}>
                      {pk.year}: {usdAxis(pk.tot)}
                    </text>
                  </g>
                ))}
            {/* period brackets */}
            {mode === 'periods' &&
              periodTotals.map((p, i) => {
                const x0 = x(p.y0) + (i === 0 ? 0 : 4)
                const x1 = x(p.y1) - 4
                const first = i === 0
                const last = i === periodTotals.length - 1
                return (
                  <m.g key={p.key} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: dur, delay: reduce ? 0 : i * 0.12 }}>
                    <path d={`M${x0},${ih + 30} v6 H${x1} v-6`} fill="none" stroke={first || last ? '#B05A2B' : muted} strokeWidth={first || last ? 1.5 : 1} />
                    <text x={(x0 + x1) / 2} y={ih + 52} textAnchor="middle" fontSize={width < 560 ? 10.5 : 12.5} fontWeight={first || last ? 700 : 500} fill={first || last ? '#B05A2B' : ink}>
                      {usdBn(p.usd)}
                    </text>
                    <text x={(x0 + x1) / 2} y={ih + 67} textAnchor="middle" fontSize={10.5} fill={muted}>
                      {p.key}
                    </text>
                  </m.g>
                )
              })}
            {/* CCI annotation */}
            {showCci && (
              <m.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: dur }}>
                <circle cx={x(2024)} cy={y(rows.find((r) => r.year === 2024)!.IFC + rows.find((r) => r.year === 2024)!.EBRD + rows.find((r) => r.year === 2024)!.EIB + rows.find((r) => r.year === 2024)!['IDB Invest'])} r={5} fill="none" stroke={ink} />
                <text x={x(2024) - 10} y={y(yMax) - 2} textAnchor="end" fontSize={12} fill={ink}>
                  <tspan x={x(2024) - 10}>Includes a US$250m Coca-Cola İçecek deal.</tspan>
                  <tspan x={x(2024) - 10} dy="1.25em">Without it, 2022–25 is still US$1.96bn.</tspan>
                </text>
              </m.g>
            )}
            {/* hover capture */}
            <rect width={iw} height={ih} fill="transparent" onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => { hide(); setHoverYear(null) }} />
          </g>
        </svg>
      )}
      <Tooltip tip={tip} />
    </div>
  )
}

function lastMid(series: d3.Series<Record<string, number>, string>[], key: string) {
  const s = series.find((x) => x.key === key)
  if (!s) return 0
  // average midpoint over last 3 years to avoid spikes
  const pts = s.slice(-3)
  return d3.mean(pts, (p) => (p[0] + p[1]) / 2) ?? 0
}

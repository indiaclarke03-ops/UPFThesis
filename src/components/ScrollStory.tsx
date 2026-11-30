import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import scrollama from 'scrollama'

/**
 * Sticky graphic + text steps. `graphic` is a render function receiving the
 * active step index (0-based) and progress within that step (0–1).
 * Steps are plain ReactNodes (≤ 40 words each). Works with keyboard: steps
 * are focusable and focusing one activates it.
 *
 * `stepLabels` (optional, one short label per step) adds a button bar above the
 * graphic so readers can jump straight to any view instead of scrolling.
 */
export function ScrollStory({
  steps,
  graphic,
  side = 'left',
  id,
  dark = false,
  onStep,
  stepLabels,
}: {
  steps: ReactNode[]
  graphic: (step: number, progress: number) => ReactNode
  side?: 'left' | 'right'
  id?: string
  dark?: boolean
  onStep?: (i: number) => void
  stepLabels?: string[]
}) {
  const stepsRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [progress, setProgress] = useState(0)
  const boxRef = useRef<HTMLDivElement>(null)
  const fitRef = useRef<HTMLDivElement>(null)

  // The sticky graphic has a fixed height (one screen on desktop, capped on
  // phone/tablet). A chart taller than that would be clipped or spill over the
  // content below the story, so scale it down to fit instead.
  useLayoutEffect(() => {
    const box = boxRef.current
    const fit = fitRef.current
    if (!box || !fit) return
    const mq = window.matchMedia('(max-width: 900px)')
    const apply = () => {
      const small = mq.matches
      const cs = getComputedStyle(box)
      // desktop: the sticky box is one screen tall; phone/tablet: it has a max-height
      const cap = (small ? parseFloat(cs.maxHeight) : box.clientHeight) - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)
      const jumpEl = box.querySelector<HTMLElement>('.step-jump')
      const jumpH = jumpEl ? jumpEl.offsetHeight + parseFloat(getComputedStyle(jumpEl).marginBottom) : 0
      const natural = fit.offsetHeight
      const avail = cap - jumpH
      const k = natural > avail && avail > 0 ? Math.max(small ? 0.7 : 0.6, avail / natural) : 1
      fit.style.transform = k < 1 ? `scale(${k})` : ''
      fit.style.marginBottom = k < 1 ? `${-(natural * (1 - k))}px` : ''
      // still taller than the cap at the smallest scale: fade the bottom edge instead of a hard cut
      box.classList.toggle('is-clipped', natural * k > avail + 1)
    }
    apply()
    const ro = new ResizeObserver(apply)
    ro.observe(fit)
    mq.addEventListener('change', apply)
    window.addEventListener('resize', apply)
    return () => {
      ro.disconnect()
      mq.removeEventListener('change', apply)
      window.removeEventListener('resize', apply)
    }
  }, [])

  useEffect(() => {
    const el = stepsRef.current
    if (!el) return
    const s = scrollama()
    s.setup({
      step: Array.from(el.querySelectorAll<HTMLElement>('.step')),
      offset: 0.6,
      progress: true,
    })
      .onStepEnter(({ index }) => {
        setActive(index)
        onStep?.(index)
      })
      .onStepProgress(({ progress: p }) => setProgress(p))
    const onResize = () => s.resize()
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      s.destroy()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [steps.length])

  const jump = (i: number) => {
    setActive(i)
    onStep?.(i)
    const el = stepsRef.current?.querySelectorAll<HTMLElement>('.step')[i]
    if (!el) return
    // land the step's card just above scrollama's 60% trigger line
    const inner = el.querySelector<HTMLElement>('.step-inner') ?? el
    const y = inner.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.45
    window.scrollTo({ top: y, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  return (
    <div className={`scrolly ${side === 'right' ? 'graphic-right' : ''} ${dark ? 'dark' : ''}`} id={id}>
      <div className="scrolly-graphic" aria-live="polite" ref={boxRef}>
        {stepLabels && stepLabels.length === steps.length && (
          <div className="step-jump" role="group" aria-label="Jump to view">
            {stepLabels.map((l, i) => (
              <button key={l + i} type="button" aria-pressed={i === active} title={l} onClick={() => jump(i)}>
                <span className="step-jump-n" aria-hidden="true">{i + 1}</span>
                <span className="step-jump-l">{l}</span>
              </button>
            ))}
          </div>
        )}
        <div className="scrolly-fit" ref={fitRef}>
          {graphic(active, progress)}
        </div>
      </div>
      <div className="scrolly-steps" ref={stepsRef}>
        {steps.map((s, i) => (
          <div className={`step ${i === active ? 'is-active' : ''}`} key={i} data-step={i}>
            <div className="step-inner" tabIndex={0} onFocus={() => setActive(i)}>
              {s}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

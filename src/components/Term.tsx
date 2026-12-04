import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import './Info.css'

import { GLOSSARY } from '../lib/glossary'

export { GLOSSARY }

export function Term({ id, children, light = false }: { id: string; children: ReactNode; light?: boolean }) {
  const g = GLOSSARY[id]
  const [open, setOpen] = useState(false)
  const [pinned, setPinned] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)
  const popId = useId()

  useEffect(() => {
    if (!pinned) return
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) {
        setPinned(false)
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [pinned])

  if (!g) return <>{children}</>
  const show = open || pinned
  return (
    <span className={`term ${light ? 'term-light' : ''}`} ref={ref} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        className="term-btn"
        aria-expanded={show}
        aria-controls={popId}
        onClick={() => {
          setPinned((v) => !v)
          setOpen(true)
        }}
      >
        {children}
      </button>
      {show && (
        <span className="info-pop term-pop" role="dialog" id={popId} aria-label={g.term}>
          <span className="info-title">{g.term}</span>
          <span className="term-def">{g.def}</span>
        </span>
      )}
    </span>
  )
}

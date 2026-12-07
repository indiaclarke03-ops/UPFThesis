/**
 * "Ask the data" as a search box: type a question in your own words and the
 * closest question in the bank (hand-written + one for every country, group,
 * lender and year) is answered. Suggestions update as you type.
 */
import { useId, useMemo, useRef, useState } from 'react'
import type { SiteData } from '../lib/data'
import { buildBank, type BankQ } from './askBank'
import { CONFIDENT, searchQuestions } from './askMatch'

export function AskSearch({ data, active, onPick, onClear }: { data: SiteData; active: BankQ | null; onPick: (q: BankQ, typed: string) => void; onClear: () => void }) {
  const [text, setText] = useState('')
  const [open, setOpen] = useState(false)
  const [hi, setHi] = useState(0)
  const listId = useId()
  const input = useRef<HTMLInputElement>(null)
  const total = useMemo(() => buildBank(data).length, [data])
  const matches = useMemo(() => (text.trim().length >= 2 ? searchQuestions(text, data, 6) : []), [text, data])
  const sure = matches[0] && matches[0].score >= CONFIDENT

  const choose = (q: BankQ) => {
    onPick(q, text)
    setOpen(false)
    input.current?.blur()
  }
  const submit = () => {
    const m = matches[hi] ?? matches[0]
    if (m) choose(m.q)
  }

  return (
    <div className="asks">
      <form
        className="asks-form"
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <label className="asks-label" htmlFor={listId + '-in'}>
          <span aria-hidden="true">◆</span> Ask the data
        </label>
        <div className="asks-box">
          <input
            ref={input}
            id={listId + '-in'}
            className="asks-input"
            type="search"
            autoComplete="off"
            placeholder={`Ask any question, e.g. How much went to Turkey? (${total.toLocaleString('en-US')} questions in the bank)`}
            value={text}
            role="combobox"
            aria-expanded={open && matches.length > 0}
            aria-controls={listId}
            aria-activedescendant={open && matches[hi] ? `${listId}-${hi}` : undefined}
            onChange={(e) => {
              setText(e.target.value)
              setHi(0)
              setOpen(true)
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setOpen(true)
                setHi((h) => Math.min(h + 1, matches.length - 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setHi((h) => Math.max(h - 1, 0))
              } else if (e.key === 'Escape') setOpen(false)
            }}
          />
          <button type="submit" className="asks-go" disabled={!matches.length}>
            Ask
          </button>
          {(active || text) && (
            <button
              type="button"
              className="asks-clear"
              aria-label="Clear question and filters"
              onClick={() => {
                setText('')
                onClear()
              }}
            >
              ✕
            </button>
          )}
          {open && matches.length > 0 && (
            <ul className="asks-pop" id={listId} role="listbox" aria-label="Closest questions">
              <li className="asks-pop-head" role="presentation">
                {sure ? 'Closest questions' : 'No close match. Nearest questions:'}
              </li>
              {matches.map((m, i) => (
                <li
                  key={m.q.id}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === hi}
                  className={`asks-opt ${i === hi ? 'is-hi' : ''}`}
                  onMouseEnter={() => setHi(i)}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    choose(m.q)
                  }}
                >
                  <span>{m.q.q}</span>
                  <span className="asks-opt-g">{m.q.group}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </form>
    </div>
  )
}

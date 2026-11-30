import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import './Info.css'

/**
 * Plain-English glossary for readers new to the topic. Definitions follow the
 * final thesis (Dec 2026). Usage: <Term id="dfi">development finance institutions</Term>
 */
export const GLOSSARY: Record<string, { term: string; def: string }> = {
  upf: {
    term: 'Ultra-processed food (UPF)',
    def: 'NOVA group 4: industrial formulations made mostly from substances rarely used in home kitchens, such as soft drinks, packaged snacks, sweets, mass-produced bread and instant soups.',
  },
  nova: {
    term: 'NOVA classification',
    def: 'Sorts all food into four groups by how much and why it is processed: 1 unprocessed, 2 culinary ingredients (oil, sugar, salt), 3 processed foods, 4 ultra-processed foods.',
  },
  dfi: {
    term: 'Development finance institution (DFI)',
    def: 'A government-owned bank that lends to and invests in private companies, mostly in developing economies, where private banks see too much risk. This thesis studies four: IFC, EBRD, EIB and IDB Invest.',
  },
  tier1: {
    term: 'Tier 1 deal',
    def: 'A loan or investment to a manufacturer that gets at least 20% of its sales from ultra-processed products (bands A and B). This follows the IFC’s 20% test for being “substantially involved” in an activity.',
  },
  band: {
    term: 'NOVA 4 sales band',
    def: 'Each firm’s share of sales from ultra-processed products: A 50% or more, B 20–49%, C unclear, D under 20%, E unknown. Only A and B count as Tier 1.',
  },
  commitment: {
    term: 'Commitment',
    def: 'The amount a lender agreed to provide when it approved or signed the deal. It is not the same as the money actually paid out. All values are in constant 2024 US dollars.',
  },
  parent: {
    term: 'Parent group',
    def: 'The company that ultimately owns the borrower. Many borrowers are local subsidiaries or bottlers, so money is added up by parent group (82 in total). Coca-Cola bottlers are separately owned but work under franchise, so they are grouped as one ‘Coca-Cola system’.',
  },
  intermediated: {
    term: 'Intermediated lending',
    def: 'Money a lender passes through banks and funds that do not publish who they lend on to. Between 25% and 56% of each lender’s commitments went this way, so it cannot be traced and is left out.',
  },
  disclosure: {
    term: 'Disclosure gap',
    def: 'All Tier 1 money divided by the money going to borrowers whose published name is on a standard list of the 30 largest food and beverage manufacturers. A gap of 6.95 means only about one dollar in seven is visible that way.',
  },
  exclusion: {
    term: 'Exclusion list',
    def: 'A lender’s published list of activities it will not finance at all, such as weapons or tobacco.',
  },
  binding: {
    term: 'Binding regulation',
    def: 'A rule companies must follow by law, such as a sugary-drink tax or mandatory warning labels. Voluntary rules, such as dietary guidelines, are only advice.',
  },
  did: {
    term: 'Difference-in-differences',
    def: 'Compares how lending changed in countries that brought in binding rules with how it changed, over the same years, in countries that did not. If the rules mattered, the two changes should differ.',
  },
  ci: {
    term: '95% confidence interval',
    def: 'The range of values the data are consistent with. If it includes zero, the test cannot tell the effect apart from no effect, but it cannot rule out a real change either.',
  },
  coi: {
    term: 'Institutional conflict of interest',
    def: 'The WHO’s term for a situation where a government’s duty to protect health risks being unduly influenced by a company’s interests. It signals a risk, not proof of wrongdoing.',
  },
  grade: {
    term: 'Opposition grade (0–3)',
    def: '0 no documented opposition found; 1 member of an industry interest group; 2 lobbying, or opposing a label or tax (directly or through a trade association); 3 legal action against a health regulation. Grades 2 and 3 get a conflict-of-interest flag.',
  },
}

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

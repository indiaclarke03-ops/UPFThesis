/**
 * Free-text question → closest question in the bank. Deterministic and local:
 * no network call. Two signals:
 *  - names: countries, parent groups, lenders and years in the typed text must
 *    agree with the names in the candidate question;
 *  - wording: words shared with the question or one of its other phrasings,
 *    after synonyms are folded together, weighted so rare words count more.
 */
import { DEFAULT_FILTERS, filterDeals, sum } from '../lib/aggregate'
import { countryName, parentName, type SiteData } from '../lib/data'
import { usdM } from '../lib/format'
import { LENDERS } from '../lib/tokens'
import { buildBank, type BankQ } from './askBank'

type EntType = 'country' | 'firm' | 'lender' | 'year'
type Ents = Record<EntType, Set<string>>

const strip = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/[’'`]/g, '')
    .replace(/[^a-z0-9%.]+/g, ' ')
    .replace(/(^|\s)\.|\.(\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/* ------------------------------------------------------------ words */

const STOP = new Set(
  'a an the of to in on for and or by is are was were be been being do does did done has have had what which who whom whose when where why how this that these those it its from with at as into than then there their them they any all each per about me my i we our you your can could would should will shall may might much many some just also tell show give me please was'.split(
    ' ',
  ),
)
// keep the few function words that change meaning
STOP.delete('much')
STOP.delete('many')
STOP.delete('where')
STOP.delete('who')
STOP.delete('why')
STOP.delete('when')

const SYN: Record<string, string> = {}
const fold = (canon: string, words: string) => words.split(' ').forEach((w) => (SYN[w] = canon))
fold('money', 'money lending lend lent loan loans funding fund funded funds finance financed financing invest invested investment investments capital commitment commitments committed dollars usd cash credit spend spent spending amount')
fold('receive', 'receive received receiving get got gets getting went go goes gone flow flowed flows take took obtained recipient recipients borrower borrowers beneficiary')
fold('firm', 'firm firms company companies group groups business businesses corporation corporations manufacturer manufacturers maker makers producer producers brand brands multinational multinationals')
fold('country', 'country countries nation nations market markets')
fold('upf', 'upf ultra ultraprocessed processed junk unhealthy')
fold('rule', 'rule rules regulation regulations regulate regulated regulating law laws policy policies binding')
fold('tax', 'tax taxes taxed taxation levy levies')
fold('lobby', 'lobby lobbied lobbying oppose opposed opposition fight fought fighting obstruct obstruction against')
fold('sue', 'sue sued suing lawsuit lawsuits litigation litigate litigated court courts legal')
fold('coi', 'conflict conflicts interest flag flagged grade graded grades')
fold('big', 'big biggest largest large top most highest major leading')
fold('small', 'small smallest least lowest minimum')
fold('total', 'total overall sum altogether combined whole')
fold('year', 'year years annual annually time trend trends')
fold('lender', 'lender lenders bank banks dfi dfis institution institutions')
fold('screen', 'screen screening exclude excluded excludes exclusion exclusions refuse refused ban banned')
fold('visible', 'visible visibility see seen recognise recognize recognisable recognizable named name names disclosure disclosed transparent transparency hidden')
fold('label', 'label labels labelling labeling warning warnings')
fold('sugar', 'sugar sugary soda sodas soft drink drinks beverage beverages ssb')
fold('grow', 'grow grown growing growth increase increased increasing rise rising rose up upward higher')
fold('child', 'child children kids kid advertising advertisement ads marketing')

const stem = (w: string) => {
  if (SYN[w]) return SYN[w]
  if (w.length > 4 && w.endsWith('ies')) return SYN[w.slice(0, -3) + 'y'] ?? w.slice(0, -3) + 'y'
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return SYN[w.slice(0, -1)] ?? w.slice(0, -1)
  return w
}
const words = (s: string) => s.split(' ').filter((w) => w && !STOP.has(w)).map(stem)

/* ------------------------------------------------------------ names */

interface Alias {
  type: EntType
  key: string
  text: string // normalised alias
}

const EXTRA_COUNTRY: Record<string, string[]> = {
  TUR: ['turkiye', 'turkey'],
  CIV: ['ivory coast'],
  GBR: ['uk', 'britain', 'united kingdom', 'england'],
  USA: ['usa', 'united states', 'america'],
  KOR: ['korea', 'south korea'],
  RUS: ['russia'],
  EGY: ['egypt'],
  COD: ['drc', 'congo kinshasa'],
  BIH: ['bosnia'],
  MKD: ['macedonia', 'north macedonia'],
}
const EXTRA_FIRM: Record<string, string[]> = {
  'Coca-Cola system': ['coca cola', 'coca-cola', 'coke', 'coca cola bottlers'],
  'Yildiz Holding (Ulker/pladis)': ['yildiz', 'ulker', 'pladis'],
  Nestle: ['nestle'],
  'PRAN-RFL Group': ['pran', 'rfl'],
  'CMI (Corporacion Multi Inversiones)': ['cmi', 'corporacion multi inversiones', 'pollo campero'],
  'Muller Group': ['muller', 'mueller'],
}
const EXTRA_LENDER: Record<string, string[]> = {
  IFC: ['ifc', 'international finance corporation', 'world bank', 'world bank group'],
  EBRD: ['ebrd', 'european bank for reconstruction', 'european bank'],
  EIB: ['eib', 'european investment bank'],
  'IDB Invest': ['idb invest', 'idb', 'inter american', 'inter-american', 'interamerican'],
}
// first words that do not identify a group on their own
const GENERIC = new Set(['group', 'grupo', 'holding', 'holdings', 'foods', 'food', 'company', 'the', 'industries', 'industrie', 'societe', 'agro', 'national', 'united', 'international', 'global', 'dairy', 'sugar', 'other', 'new', 'golden', 'royal', 'central'])

let aliasCache: { d: SiteData; list: Alias[] } | null = null
function aliases(d: SiteData): Alias[] {
  if (aliasCache?.d === d) return aliasCache.list
  const out: Alias[] = []
  const push = (type: EntType, key: string, t: string) => {
    const n = strip(t)
    if (n.length >= 2) out.push({ type, key, text: n })
  }
  for (const c of d.countries) {
    push('country', c.iso3, c.name)
    push('country', c.iso3, countryName(c.name))
    for (const a of EXTRA_COUNTRY[c.iso3] ?? []) push('country', c.iso3, a)
  }
  for (const f of d.firms) {
    push('firm', f.parent, f.parent)
    push('firm', f.parent, parentName(f.parent))
    push('firm', f.parent, f.parent.replace(/\s*\(.*\)\s*/, ' '))
    for (const a of EXTRA_FIRM[f.parent] ?? []) push('firm', f.parent, a)
    const first = strip(f.parent).split(' ')[0]
    if (first.length >= 4 && !GENERIC.has(first)) push('firm', f.parent, first)
  }
  for (const l of LENDERS) for (const a of EXTRA_LENDER[l] ?? [l]) push('lender', l, a)
  // longest first, so "european investment bank" wins over "european bank"
  out.sort((a, b) => b.text.length - a.text.length)
  aliasCache = { d, list: out }
  return out
}

/** Find names in normalised text; returns the names and the text with them replaced by a type token. */
function findEnts(text: string, d: SiteData): { ents: Ents; rest: string } {
  const ents: Ents = { country: new Set(), firm: new Set(), lender: new Set(), year: new Set() }
  let s = ` ${text} `
  for (const a of aliases(d)) {
    const needle = ` ${a.text} `
    if (s.includes(needle)) {
      ents[a.type].add(a.key)
      s = s.split(needle).join(` @${a.type} `)
    }
  }
  s = s.replace(/\b(20[12]\d)\b/g, (y) => {
    const n = Number(y)
    if (n >= 2010 && n <= 2025) {
      ents.year.add(y)
      return '@year'
    }
    return y
  })
  return { ents, rest: s.trim() }
}

/* ------------------------------------------------------------ index */

interface Phrase {
  toks: string[]
}
interface Entry {
  q: BankQ
  phrases: Phrase[]
  ents: Ents
}

let indexCache: { d: SiteData; entries: Entry[]; idf: Map<string, number>; vocab: Set<string> } | null = null
function index(d: SiteData) {
  if (indexCache?.d === d) return indexCache
  const bank = buildBank(d)
  const entries: Entry[] = bank.map((q) => {
    const all = [q.q, ...q.alts]
    let ents: Ents | null = null
    const phrases = all.map((p) => {
      const r = findEnts(strip(p), d)
      if (!ents) ents = r.ents
      else for (const k of Object.keys(r.ents) as EntType[]) for (const v of r.ents[k]) ents[k].add(v)
      return { toks: [...new Set(words(r.rest))] }
    })
    return { q, phrases, ents: ents! }
  })
  // document frequency over questions (not phrasings)
  const df = new Map<string, number>()
  for (const e of entries) for (const t of new Set(e.phrases.flatMap((p) => p.toks))) df.set(t, (df.get(t) ?? 0) + 1)
  const N = entries.length
  const idf = new Map([...df].map(([t, n]) => [t, Math.log(1 + N / n)]))
  const vocab = new Set<string>()
  for (const q of bank) for (const p of [q.q, ...q.alts]) for (const w of strip(p).split(' ')) vocab.add(w)
  indexCache = { d, entries, idf, vocab }
  return indexCache
}

/* ------------------------------------------------------------ search */

export interface Match {
  q: BankQ
  score: number
}

export function searchQuestions(text: string, d: SiteData, n = 6): Match[] {
  const norm = strip(text)
  if (!norm) return []
  const { entries, idf, vocab } = index(d)
  const { ents, rest } = findEnts(norm, d)
  const qt = [...new Set(words(rest))]
  const w = (t: string) => idf.get(t) ?? 2.5 // unknown words: fairly informative
  const qMass = qt.reduce((s, t) => s + w(t), 0)

  const scored = entries.map((e) => {
    // wording: best phrasing, cosine-like overlap of weighted word sets
    let best = 0
    for (const p of e.phrases) {
      if (!p.toks.length || !qt.length) continue
      const pm = p.toks.reduce((s, t) => s + w(t), 0)
      let shared = 0
      for (const t of qt) if (p.toks.includes(t)) shared += w(t)
      const sim = shared / Math.sqrt(qMass * pm)
      if (sim > best) best = sim
    }
    // names: must agree
    let ent = 0
    for (const k of ['country', 'firm', 'lender', 'year'] as EntType[]) {
      const a = ents[k]
      const b = e.ents[k]
      if (a.size && b.size) {
        const hit = [...a].filter((x) => b.has(x)).length
        ent += hit ? 0.55 * hit : -1.2
        if (hit && b.size > a.size) ent -= 0.15 * (b.size - hit)
      } else if (a.size && !b.size) ent -= 0.3
      // a name the reader did not type: generated questions are *about* that name, so
      // penalise hard; hand-written ones often mention a year or lender only as context
      else if (!a.size && b.size) ent -= e.q.curated ? 0.15 : 0.7
    }
    const score = best + ent + (e.q.curated ? 0.03 : 0)
    return { q: e.q, score }
  })
  scored.sort((a, b) => b.score - a.score)
  // two wordings that give the same answer (e.g. a curated and a generated firm
  // question) are one suggestion, not two
  const out: Match[] = []
  const seen = new Set<string>()
  for (const m of scored) {
    if (out.length >= n) break
    const r = m.q.run(d)
    const fig = /^[^.]*?(US\$[\d.,]+(?:m|bn))/.exec(r.answer)?.[1]
    const key = fig ? JSON.stringify(r.filters ?? {}) + fig : r.answer
    if (seen.has(key)) continue
    seen.add(key)
    out.push(m)
  }

  // A name the bank does not know (e.g. a brand): search the deal table for it.
  const unknown = rest
    .split(' ')
    .filter((w) => w.length >= 3 && !w.startsWith('@') && !STOP.has(w) && !SYN[w] && !vocab.has(w) && !/^\d+$/.test(w))
  if (unknown.length) {
    const term = unknown.sort((a, b) => b.length - a.length)[0]
    const syn = dealSearch(term, d)
    if (syn.found) out.unshift({ q: syn.q, score: Math.max(out[0]?.score ?? 0, CONFIDENT + 0.3) + 0.01 })
    else if ((out[0]?.score ?? 0) < CONFIDENT && qt.length <= 3) out.unshift({ q: syn.q, score: CONFIDENT + 0.01 })
  }
  return out.slice(0, n)
}

/** Text search of the public deal table for a name the bank has no question about. */
function dealSearch(term: string, d: SiteData): { found: boolean; q: BankQ } {
  const hay = (x: (typeof d.deals)[number]) => strip(`${x.company ?? ''} ${x.parent ?? ''} ${x.title ?? ''}`)
  const all = d.deals.filter((x) => hay(x).includes(term))
  const label = term.charAt(0).toUpperCase() + term.slice(1)
  const q: BankQ = {
    id: `search-${term}`,
    group: 'Firms & conflict of interest',
    q: `Which deals name “${label}”?`,
    alts: [],
    curated: false,
    run: (dd) => {
      const t1 = filterDeals(dd.deals, { ...DEFAULT_FILTERS, q: term }, dd.firmByParent).filter((x) => hay(x).includes(term))
      const food = filterDeals(dd.deals, { ...DEFAULT_FILTERS, scope: 'food', q: term }, dd.firmByParent).filter((x) => hay(x).includes(term))
      const groups = [...new Set(t1.map((x) => parentName(x.parent)))]
      return {
        filters: { q: term, scope: t1.length ? 't1' : 'food' },
        answer: !food.length
          ? `No deal in the four lenders’ disclosures (663 food-manufacturing deals, 2010–2025) names “${label}” as borrower, parent group or project. Try a country, a lender or another company name.`
          : t1.length
            ? `${t1.length} Tier 1 deal${t1.length === 1 ? '' : 's'} name “${label}”, worth ${usdM(sum(t1), 1)} (parent group${groups.length === 1 ? '' : 's'}: ${groups.join(', ')}). ${food.length > t1.length ? `${food.length - t1.length} more food-manufacturing deal${food.length - t1.length === 1 ? '' : 's'} also mention it.` : ''}`.trim()
            : `${food.length} food-manufacturing deal${food.length === 1 ? '' : 's'} name “${label}”, worth ${usdM(sum(food, 'food'), 1)}, but none is a Tier 1 deal (a manufacturer with at least 20% of sales from ultra-processed products).`,
      }
    },
  }
  return { found: all.length > 0, q }
}

/** Above this score the top match is shown as the answer; below it, as suggestions. */
export const CONFIDENT = 0.38

/**
 * The question bank behind the Explorer's search box.
 *
 * Two kinds of question:
 *  1. The hand-written questions in ask.ts, each with extra phrasings (ALTS)
 *     so that the way a reader naturally asks still finds them.
 *  2. Questions generated from the public data for every country, parent
 *     group, lender and year (and lender × country, lender × year).
 *
 * Every answer is a sum, count or share of the public deal table, or a lookup
 * in the published regulation / exclusion-list / grade tables. Nothing here
 * estimates a statistic.
 */
import { DEFAULT_FILTERS, filterDeals, sum, sumBy, type Filters } from '../lib/aggregate'
import { countryName, parentName, type Country, type Firm, type SiteData } from '../lib/data'
import { pct, usdBn, usdM } from '../lib/format'
import { GLOSSARY } from '../lib/glossary'
import { gradeLabel, LENDERS, type Lender } from '../lib/tokens'
import { QUESTIONS, type AskGroup, type AskResult } from './ask'

export interface BankQ {
  id: string
  group: AskGroup
  /** the question as shown to the reader */
  q: string
  /** other ways of asking the same thing (used for matching only) */
  alts: string[]
  /** true for hand-written questions (shown as examples, preferred on ties) */
  curated: boolean
  run: (d: SiteData) => AskResult
}

/* ------------------------------------------------------------ phrasings */

const ALTS: Record<string, string[]> = {
  'visible-share': ['how much of the money can you actually see', 'how visible is the lending', 'disclosure gap', 'how much goes to famous brands', 'what fraction is recognisable by name', 'one dollar in seven', 'how much is hidden'],
  'middle-income': ['lending to middle income countries', 'how much went to emerging markets', 'money to developing countries', 'middle income share'],
  'coi-flagged': ['which companies lobbied against health rules', 'which firms are flagged', 'list of conflict of interest groups', 'which groups opposed regulation', 'which firms fought regulation'],
  'turkey-after': ['did lending to turkey stop after its rules', 'turkey sugar tax and lending', 'turkey advertising ban', 'did regulation in turkey change lending'],
  'top-five-countries': ['top five countries', 'do a few countries get most of the money', 'is the money concentrated in a few countries', 'country concentration', 'share of the top five countries'],
  untraceable: ['money through banks and funds', 'intermediated lending', 'financial intermediaries', 'lending through private equity funds', 'money that cannot be traced'],
  'litigated-lender': ['which lender funded the firms that sued', 'lender with most money to litigating firms', 'which bank funded companies that went to court'],
  'ssb-tax': ['lending after soda tax', 'did money go to countries with sugar taxes', 'sugar tax countries lending', 'soft drink tax'],
  'multi-country': ['firms in many countries', 'which companies are funded in several countries', 'multinational recipients'],
  'top-country': ['biggest recipient country', 'which country got the most money', 'largest country', 'where did most money go', 'top country'],
  coi: ['how much went to companies that lobbied', 'money to firms that oppose health rules', 'conflict of interest share', 'how much went to firms fighting regulation', 'same firms that oppose rules', '42.8%'],
  idb: ['idb invest deals', 'what does idb invest fund', 'inter american development bank lending', 'idb named borrowers'],
  'low-income': ['poorest countries', 'how much went to low income countries', 'lending to the poorest'],
  binding: ['money to countries with binding rules', 'lending where rules already existed', 'how much went to regulated countries', 'deals after regulation'],
  'peak-year': ['which year had the most lending', 'busiest year', 'biggest year', 'when was lending highest'],
  'band-a': ['stricter screen', '50% screen', 'what if lenders screened firms with half their sales from upf', 'band a'],
  'by-lender': ['lender breakdown', 'how much from each bank', 'which lender gave the most', 'split by lender', 'which bank lends the most', 'compare the lenders'],
  'biggest-deal': ['largest deal', 'biggest loan', 'largest single investment', 'what is the biggest deal'],
  'median-deal': ['average deal size', 'typical loan', 'how big are the deals', 'median deal'],
  'supply-chain': ['supply chain finance', 'trade finance to upf firms', 'working capital to suppliers'],
  growth: ['is lending increasing', 'trend over time', 'has lending gone up', 'is it growing', 'change over time', 'lending trend'],
  'since-2020': ['recent lending', 'last five years', 'lending since covid', 'since 2020'],
  'region-lac': ['latin america', 'south america', 'central america', 'caribbean', 'lending in latin america'],
  'region-ssa': ['africa', 'sub saharan africa', 'lending in africa', 'how much went to africa'],
  'region-eca': ['europe', 'central asia', 'eastern europe', 'lending in europe'],
  'fop-label': ['warning labels', 'front of pack labelling', 'lending after labelling rules', 'countries with warning labels'],
  marketing: ['marketing restrictions', 'advertising to children', 'lending after marketing bans', 'kids advertising rules'],
  'top-ten': ['top 10 companies', 'biggest recipients', 'largest firms funded', 'who got the most money', 'which companies received the most', 'top firms'],
  'coca-cola': ['coca cola', 'coke bottlers', 'how much did coca-cola get', 'coca cola system lending'],
  'grade-zero': ['firms with no evidence of opposition', 'grade 0', 'companies that did not lobby', 'clean firms'],
  'multi-lender': ['firms funded by several lenders', 'companies with more than one lender', 'repeat borrowers across banks'],
  'named-list': ['big global food companies', 'multinationals', 'top 30 food companies', 'big brands', 'atni list', 'global giants'],
  'screen-2015': ['tobacco style screen', 'what if they excluded upf like tobacco', 'exclusion list scenario', 'what would a screen have caught'],
  'ifc-ebrd': ['ifc and ebrd combined', 'two biggest lenders', 'ifc plus ebrd'],
  'eib-europe': ['why does the eib lend in europe', 'eib inside the eu', 'european investment bank in europe'],
  'at-least': ['why at least', 'is 6.43bn the full amount', 'is the total a lower bound', 'what is missing from the total', 'how complete is the data', 'total amount of money'],
  'band-b': ['band b', 'firms with 20 to 49 percent upf sales', 'partly upf firms'],
  'dip-2021': ['why did lending fall in 2021', 'covid dip', 'drop in 2021', 'pandemic effect on lending'],
  'record-year': ['2022 to 2025', 'last four years', 'recent record', 'latest period'],
  'high-income': ['rich countries', 'high income countries', 'lending to wealthy countries'],
  'region-sa': ['south asia', 'india pakistan bangladesh', 'lending in south asia'],
  'region-eap': ['east asia', 'asia pacific', 'southeast asia', 'lending in asia'],
  egypt: ['egypt', 'who got money in egypt', 'egypt lending'],
  mexico: ['mexico', 'lending to mexico', 'how much went to mexico'],
  'upf-tax': ['junk food tax', 'tax on unhealthy food', 'upf tax countries', 'lending after food taxes'],
  'did-sample': ['regulation test countries', 'which countries are in the difference in differences', 'did sample', 'which countries were compared'],
  'cc-own': ['26.8%', 'bottlers graded separately', 'coca cola bottlers on their own', 'sensitivity check coca cola', 'what changes if bottlers are separate'],
  nestle: ['nestle', 'how much did nestle get', 'nestle deals'],
  yildiz: ['ulker', 'pladis', 'yildiz', 'how much did ulker get'],
  'grade-3': ['which firms sued', 'which companies sued governments', 'litigation against health rules', 'companies that went to court', 'lawsuits against regulation', 'grade 3'],
  'flagged-vs-not': ['do lobbying firms get bigger loans', 'flagged versus unflagged', 'are flagged firms funded more'],
  'one-deal': ['groups with only one deal', 'one off borrowers', 'single deal firms'],
  tobacco: ['tobacco exclusion', 'do lenders exclude tobacco', 'exclusion lists', 'what do lenders refuse to fund', 'do lenders screen out unhealthy food', 'do any lenders exclude upf'],
  'gap-by-lender': ['which lender is least transparent', 'disclosure gap by lender', 'which bank hides upf lending best'],
}

/* ------------------------------------------------------------ helpers */

const T1 = (d: SiteData, f: Partial<Filters> = {}) => filterDeals(d.deals, { ...DEFAULT_FILTERS, ...f }, d.firmByParent)
const FOOD = (d: SiteData, f: Partial<Filters> = {}) => filterDeals(d.deals, { ...DEFAULT_FILTERS, scope: 'food', ...f }, d.firmByParent)
const ranked = <K extends string>(m: Map<K, { usd: number; n: number }>) => [...m.entries()].filter((e) => e[1].usd > 0).sort((a, b) => b[1].usd - a[1].usd)
const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const deals = (n: number) => `${n} deal${n === 1 ? '' : 's'}`
const cName = (c: Country) => countryName(c.name)
const lenderShort = (l: Lender) => l

/** Countries the bank asks about: any with a deal or a recorded rule. */
function bankCountries(d: SiteData): Country[] {
  const withRules = new Set(d.regulation.map((e) => e.iso3))
  return d.countries.filter((c) => c.n_food > 0 || withRules.has(c.iso3))
}

/* ------------------------------------------------------------ answers */

function countryMoney(d: SiteData, c: Country): AskResult {
  const g = T1(d, { iso3s: [c.iso3] })
  const all = sum(T1(d))
  if (!g.length) {
    const food = FOOD(d, { iso3s: [c.iso3] })
    return {
      filters: { iso3s: [c.iso3], scope: 'food' },
      answer: food.length
        ? `No core Tier 1 money went to ${cName(c)}. The four lenders made ${deals(food.length)} with food manufacturers there worth ${usdM(sum(food, 'food'), 1)}, none to a firm that makes mainly ultra-processed food.`
        : `None of the four lenders made a food-manufacturing deal in ${cName(c)} between 2010 and 2025.`,
      highlight: { iso3: c.iso3 },
    }
  }
  const rank = ranked(sumBy(T1(d), (x) => x.iso3)).findIndex((e) => e[0] === c.iso3) + 1
  const byL = ranked(sumBy(g, (x) => x.lender)).map(([l, v]) => `${l} ${usdM(v.usd, 1)}`)
  return {
    filters: { iso3s: [c.iso3] },
    answer: `${usdM(sum(g), 1)} in ${deals(g.length)} of core Tier 1 money, ${pct(sum(g) / all)} of the total, making ${cName(c)} number ${rank} of the 45 recipient countries. By lender: ${list(byL)}.`,
    highlight: { iso3: c.iso3 },
  }
}

function countryFirms(d: SiteData, c: Country): AskResult {
  const g = T1(d, { iso3s: [c.iso3] })
  if (!g.length) return countryMoney(d, c)
  const tops = ranked(sumBy(g, (x) => x.parent)).slice(0, 5)
  return {
    filters: { iso3s: [c.iso3] },
    answer: `In ${cName(c)}, the Tier 1 money went to ${tops.length === 1 ? 'one parent group' : `${ranked(sumBy(g, (x) => x.parent)).length} parent groups`}. Largest: ${list(tops.map(([p, v]) => `${parentName(p)} ${usdM(v.usd, 1)} (${deals(v.n)})`))}.`,
    highlight: { iso3: c.iso3, parents: tops.map((t) => t[0]) },
  }
}

function countryLenders(d: SiteData, c: Country): AskResult {
  const g = T1(d, { iso3s: [c.iso3] })
  if (!g.length) return countryMoney(d, c)
  const byL = ranked(sumBy(g, (x) => x.lender))
  return {
    filters: { iso3s: [c.iso3] },
    answer: `${byL.length === 1 ? 'One lender' : `${byL.length} lenders`} funded UPF manufacturers in ${cName(c)}: ${list(byL.map(([l, v]) => `${l} ${usdM(v.usd, 1)} in ${deals(v.n)}`))}.`,
    highlight: { iso3: c.iso3 },
  }
}

const RULE_LABEL: Record<string, string> = {
  'Front-of-pack label': 'front-of-pack label',
  'Sugary drink tax': 'sugary-drink tax',
  'Unhealthy food / UPF tax': 'unhealthy-food tax',
  'Marketing to children': 'limit on marketing to children',
  'Salt / sodium limits': 'salt limit',
  'Trans-fat limit': 'trans-fat limit',
}

function countryRules(d: SiteData, c: Country): AskResult {
  const ev = d.regulation.filter((e) => e.iso3 === c.iso3)
  const fmt = (strength: string) =>
    ev
      .filter((e) => e.strength === strength)
      .sort((a, b) => (a.year ?? 0) - (b.year ?? 0))
      .map((e) => `${RULE_LABEL[e.domain] ?? e.domain}${e.year ? ` (${e.year})` : ''}`)
  const b = fmt('Binding')
  const v = fmt('Voluntary')
  const other = ev.filter((e) => e.strength !== 'Binding' && e.strength !== 'Voluntary').length
  if (!ev.length)
    return {
      filters: { iso3s: [c.iso3] },
      answer: `No UPF rule was found for ${cName(c)} in the thesis’s regulation dataset (GFRP, NOURISHING and WHO sources; one designated source per type of rule).`,
      highlight: { iso3: c.iso3 },
    }
  return {
    filters: { iso3s: [c.iso3] },
    answer: `${cName(c)}: ${b.length ? `binding ${list(b)}` : 'no binding rule'}${v.length ? `; voluntary ${list(v)}` : ''}${other ? `; ${other} more announced but not yet in force` : ''}. ${c.first_binding ? `The thesis dates its first binding rule to ${c.first_binding}.` : ''} Source: the thesis’s regulation dataset.`.replace(/\s+\./g, '.').trim(),
    highlight: { iso3: c.iso3 },
  }
}

function countryAfter(d: SiteData, c: Country): AskResult {
  const g = T1(d, { iso3s: [c.iso3] })
  if (!c.first_binding) return { ...countryRules(d, c), answer: `${countryRules(d, c).answer} Without a binding rule there is no “after” to compare.` }
  const before = g.filter((x) => (x.year ?? 0) < c.first_binding!)
  const after = g.filter((x) => (x.year ?? 0) >= c.first_binding!)
  return {
    filters: { iso3s: [c.iso3], y0: Math.max(2010, c.first_binding) },
    answer: `${cName(c)}’s first binding UPF rule dates to ${c.first_binding}. Tier 1 money before then: ${usdM(sum(before), 1)} (${deals(before.length)}); from ${c.first_binding} on: ${usdM(sum(after), 1)} (${deals(after.length)}). One country’s pattern is descriptive only; the thesis’s regulation test across 52 countries found no significant change.`,
    highlight: { iso3: c.iso3 },
  }
}

function firmMoney(d: SiteData, f: Firm): AskResult {
  const rank = [...d.firms].sort((a, b) => b.t1 - a.t1).findIndex((x) => x.parent === f.parent) + 1
  return {
    filters: { parent: f.parent },
    answer: `${parentName(f.parent)} received ${usdM(f.t1, 1)} of core Tier 1 money in ${deals(f.n_t1)}, ${pct(f.t1 / sum(T1(d)))} of the total and number ${rank} of the 82 parent groups. Conflict-of-interest grade ${f.grade}: ${gradeLabel[f.grade].toLowerCase()}.`,
    highlight: { parent: f.parent },
  }
}

function firmWhere(d: SiteData, f: Firm): AskResult {
  const g = T1(d, { parent: f.parent })
  const byC = ranked(sumBy(g, (x) => x.iso3 ?? 'REGIONAL'))
  const byL = ranked(sumBy(g, (x) => x.lender))
  return {
    filters: { parent: f.parent },
    answer: `${parentName(f.parent)}’s Tier 1 deals were in ${list(byC.map(([k, v]) => `${k === 'REGIONAL' ? 'regional (multi-country)' : countryName(d.countryByIso.get(k)?.name ?? k)} ${usdM(v.usd, 1)}`))}, from ${list(byL.map(([l, v]) => `${l} (${usdM(v.usd, 1)})`))}.`,
    highlight: { parent: f.parent },
  }
}

function firmCoi(_d: SiteData, f: Firm): AskResult {
  const yes = (v: string | null) => !!v && /^yes/i.test(v.trim())
  const why = [
    f.n_lawsuits ? `a party in ${f.n_lawsuits} lawsuit${f.n_lawsuits === 1 ? '' : 's'} against health regulation (Lighthouse Reports)` : null,
    yes(f.lobbying) ? 'documented lobbying or public opposition' : null,
    yes(f.trade_assoc) ? 'opposition through a trade association' : null,
  ].filter(Boolean) as string[]
  return {
    filters: { parent: f.parent },
    answer:
      f.grade === 0
        ? `${parentName(f.parent)} is graded 0: no evidence was found of lobbying or litigation against health rules. Grade 0 means no evidence found, not proof of no opposition.`
        : `${parentName(f.parent)} is graded ${f.grade} (${gradeLabel[f.grade].toLowerCase()})${why.length ? `, based on ${list(why)}` : ''}. Confidence: ${f.confidence ?? 'not stated'}. ${f.grade >= 2 ? 'Grades 2–3 count as a conflict-of-interest flag.' : 'Grade 1 is not counted as a conflict-of-interest flag.'}`,
    highlight: { parent: f.parent },
  }
}

function lenderMoney(d: SiteData, l: Lender): AskResult {
  const g = T1(d, { lenders: [l] })
  const food = FOOD(d, { lenders: [l] })
  return {
    filters: { lenders: [l] },
    answer: `${lenderShort(l)} committed ${usdM(sum(g), 1)} of core Tier 1 money in ${deals(g.length)}, ${pct(sum(g) / sum(T1(d)))} of the four-lender total (2010–2025, 2024 prices). Across all ${food.length} of its food-manufacturing deals it committed ${usdM(sum(food, 'food'), 1)}.`,
    highlight: { lender: l },
  }
}

function lenderCountries(d: SiteData, l: Lender): AskResult {
  const g = T1(d, { lenders: [l] })
  const top = ranked(sumBy(g, (x) => x.iso3 ?? 'REGIONAL')).slice(0, 5)
  return {
    filters: { lenders: [l] },
    answer: `${l}’s largest Tier 1 destinations: ${list(top.map(([k, v]) => `${k === 'REGIONAL' ? 'regional deals' : countryName(d.countryByIso.get(k)?.name ?? k)} ${usdM(v.usd, 1)}`))}.`,
    highlight: { lender: l },
  }
}

function lenderFirms(d: SiteData, l: Lender): AskResult {
  const g = T1(d, { lenders: [l] })
  const top = ranked(sumBy(g, (x) => x.parent)).slice(0, 5)
  return {
    filters: { lenders: [l] },
    answer: `${l}’s largest Tier 1 recipients: ${list(top.map(([p, v]) => `${parentName(p)} ${usdM(v.usd, 1)} (${deals(v.n)})`))}.`,
    highlight: { lender: l, parents: top.map((t) => t[0]) },
  }
}

function lenderList(d: SiteData, l: Lender): AskResult {
  const e = d.exclusion.find((x) => x.institution === l)
  if (!e) return lenderMoney(d, l)
  const yes = (v: number | null) => v === 1
  return {
    filters: { lenders: [l] },
    answer: `${l}’s exclusion list (${e.document}) ${yes(e.excludes_tobacco) ? 'excludes tobacco' : 'does not exclude tobacco'}${yes(e.excludes_alcohol) ? ', alcohol' : ''}${yes(e.excludes_weapons) ? ' and weapons' : ''}. It names no ultra-processed or unhealthy food, no sugary drinks and no nutrition test: 0 of the 10 lender lists do.`,
    highlight: { lender: l },
  }
}

function lenderCountry(d: SiteData, l: Lender, c: Country): AskResult {
  const g = T1(d, { lenders: [l], iso3s: [c.iso3] })
  const tops = ranked(sumBy(g, (x) => x.parent)).slice(0, 3)
  return {
    filters: { lenders: [l], iso3s: [c.iso3] },
    answer: `${l} committed ${usdM(sum(g), 1)} of core Tier 1 money in ${cName(c)} across ${deals(g.length)}, to ${list(tops.map(([p, v]) => `${parentName(p)} (${usdM(v.usd, 1)})`))}.`,
    highlight: { lender: l, iso3: c.iso3 },
  }
}

function yearMoney(d: SiteData, y: number): AskResult {
  const g = T1(d, { y0: y, y1: y })
  if (!g.length) return { filters: { y0: y, y1: y }, answer: `No core Tier 1 deal was approved in ${y}.` }
  const byL = ranked(sumBy(g, (x) => x.lender)).map(([l, v]) => `${l} ${usdM(v.usd, 1)}`)
  const big = [...g].sort((a, b) => (b.t1 ?? 0) - (a.t1 ?? 0))[0]
  return {
    filters: { y0: y, y1: y },
    answer: `${usdM(sum(g), 1)} in ${deals(g.length)} approved in ${y} (${list(byL)}). Largest: ${big.company ?? big.title} (${parentName(big.parent)}), ${usdM(big.t1 ?? 0, 1)}.`,
  }
}

function lenderYear(d: SiteData, l: Lender, y: number): AskResult {
  const g = T1(d, { lenders: [l], y0: y, y1: y })
  return {
    filters: { lenders: [l], y0: y, y1: y },
    answer: g.length ? `${l} approved ${deals(g.length)} worth ${usdM(sum(g), 1)} of core Tier 1 money in ${y}: ${list(g.map((x) => `${parentName(x.parent)} (${usdM(x.t1 ?? 0, 1)})`))}.` : `${l} approved no core Tier 1 deal in ${y}.`,
    highlight: { lender: l },
  }
}

/* ------------------------------------------------------------ about the research */

// Definitions come straight from the site glossary, which follows the final thesis.
const GLOSS_Q: [string, string, string[]][] = [
  ['upf', 'What is ultra-processed food?', ['define ultra processed food', 'what counts as upf', 'what does upf mean', 'examples of ultra processed food', 'what is junk food']],
  ['nova', 'What is the NOVA classification?', ['nova groups', 'what is nova', 'how is food classified by processing']],
  ['dfi', 'What is a development finance institution?', ['what are these lenders', 'what is a dfi', 'who are the lenders', 'are these banks owned by governments', 'who owns the lenders', 'public development banks']],
  ['tier1', 'What counts as a Tier 1 deal?', ['what is tier 1', 'define tier 1', 'which deals are counted', 'what is a upf manufacturer']],
  ['band', 'What are the sales bands A to E?', ['what are the bands', 'band c', 'band d', 'how much of a firms sales is upf']],
  ['commitment', 'Are these amounts commitments or money actually paid?', ['commitments or disbursements', 'what is a commitment', 'were the loans paid out', 'what prices are used', '2024 dollars']],
  ['parent', 'What is a parent group?', ['parent company', 'why are bottlers grouped', 'how are firms grouped', 'what is the coca cola system']],
  ['intermediated', 'What is intermediated lending?', ['lending through banks and funds', 'what is left out', 'what money is missing']],
  ['disclosure', 'What is the disclosure gap?', ['define disclosure gap', 'what does 6.95 mean', 'gap ratio']],
  ['exclusion', 'What is an exclusion list?', ['exclusion list meaning', 'what do lenders refuse to finance']],
  ['binding', 'What is the difference between binding and voluntary rules?', ['binding versus voluntary', 'what is a binding rule', 'what counts as regulation']],
  ['did', 'How does the regulation test work?', ['difference in differences', 'what is did', 'how was regulation tested', 'method for question 3']],
  ['ci', 'What does the confidence interval mean?', ['confidence interval', 'what is a 95% ci', 'statistically significant']],
  ['coi', 'What is an institutional conflict of interest?', ['conflict of interest meaning', 'what is a conflict of interest', 'why does it matter who gets the money']],
  ['grade', 'What do the opposition grades 0 to 3 mean?', ['grade meaning', 'how are firms graded', 'what is grade 2', 'what does grade 0 mean', 'coi grade scale']],
]

function aboutQuestions(): BankQ[] {
  const out: BankQ[] = GLOSS_Q.map(([k, q, alts]) => ({
    id: `about-${k}`,
    group: 'About the research',
    q,
    alts,
    curated: true,
    run: () => ({ filters: {}, answer: `${GLOSSARY[k].term}: ${GLOSSARY[k].def}` }),
  }))
  out.push(
    {
      id: 'about-did-result',
      group: 'About the research',
      q: 'Did binding rules change how much the lenders lent?',
      alts: ['did regulation work', 'does regulation reduce lending', 'did lending fall after countries regulated', 'effect of regulation on lending', 'result of the regulation test', 'did rules stop the money'],
      curated: true,
      run: (d) => {
        const r = d.results.h3_did_main
        return {
          filters: { binding: 'yes' },
          answer: `No clear change. The thesis compares ${r.groups.binding} countries that brought in a first binding rule in 2013–19 with ${r.groups.none} that had none. The estimate is not statistically significant (95% CI −${Math.abs(r.ci[0]).toFixed(2)} to +${r.ci[1].toFixed(2)} log points): the test cannot tell a change apart from no change, and cannot rule one out either. The filter shows deals approved where a binding rule was already in force.`,
        }
      },
    },
    {
      id: 'about-deals',
      group: 'About the research',
      q: 'How many deals are in the data?',
      alts: ['how many deals are there', 'size of the dataset', 'how many loans', 'number of deals', 'how many countries and firms'],
      curated: true,
      run: (d) => {
        const c = d.results.computed
        const food = FOOD(d)
        return {
          filters: {},
          answer: `${food.length} food-manufacturing deals from the IFC, EBRD, EIB and IDB Invest, 2010–2025. Of these, ${c.t1_deals} are Tier 1 deals (${c.t1_core_deals} core plus ${c.t1_sc_deals} supply-chain finance) worth at least ${usdBn(c.t1_core_usd_m)}, going to ${c.n_parent_groups} parent groups in ${c.n_countries} countries plus regional deals.`,
        }
      },
    },
    {
      id: 'about-sources',
      group: 'About the research',
      q: 'Where do the numbers come from?',
      alts: ['how reliable are the numbers', 'data sources', 'where is the data from', 'how was the data collected', 'methodology', 'can i trust this', 'source of the figures'],
      curated: true,
      run: (d) => ({
        filters: {},
        answer: `From the lenders’ own project disclosures for 2010–2025, coded deal by deal in the thesis dataset; every figure on this site comes from that dataset and the thesis’s Stata do-file (data version ${d.meta.data_version}). Amounts are commitments in constant 2024 US$, so the total is a lower bound. The Methodology page traces each number to its file, filter and variables.`,
      }),
    },
    {
      id: 'about-thesis',
      group: 'About the research',
      q: 'What is this research about?',
      alts: ['what is this site', 'what is the thesis', 'what questions does the thesis ask', 'summary', 'main findings', 'key findings', 'what did the research find'],
      curated: true,
      run: (d) => {
        const c = d.results.computed
        return {
          filters: {},
          answer: `Public development banks lend to ultra-processed food manufacturers while their owner governments regulate those foods. The thesis asks four questions: how much money and how visible it is (at least ${usdBn(c.t1_core_usd_m)}, about one dollar in seven visible by name); whether lenders screen it out (0 of 10 exclusion lists do); whether binding rules changed lending (no clear change); and whether the same firms oppose health rules (${pct(c.coi_share)} of the money, ${pct(c.coi_share_cc_own)} if Coca-Cola bottlers are graded on their own).`,
        }
      },
    },
  )
  return out
}

/* ------------------------------------------------------------ the bank */

let cache: { d: SiteData; bank: BankQ[] } | null = null

export function buildBank(d: SiteData): BankQ[] {
  if (cache?.d === d) return cache.bank
  const bank: BankQ[] = [...QUESTIONS.map((x) => ({ id: x.id, group: x.group, q: x.q, alts: ALTS[x.id] ?? [], curated: true, run: x.run })), ...aboutQuestions()]
  const add = (id: string, group: AskGroup, q: string, alts: string[], run: (d: SiteData) => AskResult) => bank.push({ id, group, q, alts, curated: false, run })

  for (const c of bankCountries(d)) {
    const n = cName(c)
    const k = c.iso3.toLowerCase()
    add(`c-${k}`, 'Countries & regulation', `How much public money went to ${n}?`, [`how much did ${n} receive`, `lending to ${n}`, `how many deals in ${n}`, `${n} funding total`, `money in ${n}`, `${n}`], (dd) => countryMoney(dd, c))
    add(`c-${k}-firms`, 'Countries & regulation', `Which firms received the money in ${n}?`, [`who got the money in ${n}`, `which companies were funded in ${n}`, `biggest recipients in ${n}`, `top firms in ${n}`], (dd) => countryFirms(dd, c))
    add(`c-${k}-lenders`, 'Countries & regulation', `Which lenders funded UPF manufacturers in ${n}?`, [`who lent to ${n}`, `which banks invested in ${n}`, `lenders in ${n}`], (dd) => countryLenders(dd, c))
    add(`c-${k}-rules`, 'Countries & regulation', `What UPF rules does ${n} have?`, [`does ${n} have a sugar tax`, `has ${n} regulated ultra processed food`, `warning labels in ${n}`, `when did ${n} bring in binding rules`, `${n} regulation`, `is ${n} regulated`], (dd) => countryRules(dd, c))
    if (c.first_binding)
      add(`c-${k}-after`, 'Countries & regulation', `Did lending to ${n} continue after its binding rules?`, [`did regulation in ${n} change lending`, `lending to ${n} before and after regulation`, `did the money stop after ${n} regulated`], (dd) => countryAfter(dd, c))
  }
  for (const f of d.firms) {
    const p = parentName(f.parent)
    add(`f-${f.slug}`, 'Firms & conflict of interest', `How much did ${p} receive?`, [`how much money went to ${p}`, `${p} deals`, `how many deals did ${p} get`, `${p} funding`, `${p}`], (dd) => firmMoney(dd, f))
    add(`f-${f.slug}-where`, 'Firms & conflict of interest', `Where and from whom did ${p} receive money?`, [`which countries did ${p} get money in`, `which lenders funded ${p}`, `who lent to ${p}`], (dd) => firmWhere(dd, f))
    add(`f-${f.slug}-coi`, 'Firms & conflict of interest', `Has ${p} lobbied or litigated against health rules?`, [`conflict of interest grade for ${p}`, `did ${p} oppose regulation`, `is ${p} flagged`, `did ${p} lobby`, `${p} lawsuits`], (dd) => firmCoi(dd, f))
  }
  for (const l of LENDERS) {
    const k = l.toLowerCase().replace(/\s+/g, '-')
    add(`l-${k}`, 'Money & lenders', `How much did ${l} lend to UPF manufacturers?`, [`${l} total`, `how much money came from ${l}`, `how much did ${l} give`, `${l}`], (dd) => lenderMoney(dd, l))
    add(`l-${k}-countries`, 'Money & lenders', `Where did ${l} lend the most?`, [`top countries for ${l}`, `which countries did ${l} fund`], (dd) => lenderCountries(dd, l))
    add(`l-${k}-firms`, 'Money & lenders', `Which firms did ${l} fund the most?`, [`${l} biggest borrowers`, `who did ${l} lend to`, `which companies did ${l} finance`], (dd) => lenderFirms(dd, l))
    add(`l-${k}-list`, 'Visibility & screening', `Does ${l} exclude unhealthy food from its lending?`, [`${l} exclusion list`, `does ${l} exclude tobacco`, `does ${l} screen ultra processed food`], (dd) => lenderList(dd, l))
    const pairs = new Set(T1(d, { lenders: [l] }).map((x) => x.iso3).filter(Boolean) as string[])
    for (const iso of pairs) {
      const c = d.countryByIso.get(iso)
      if (!c) continue
      add(`lc-${k}-${iso.toLowerCase()}`, 'Money & lenders', `How much did ${l} lend in ${cName(c)}?`, [`${l} in ${cName(c)}`, `${l} deals in ${cName(c)}`, `${l} lending to ${cName(c)}`], (dd) => lenderCountry(dd, l, c))
    }
    for (let y = 2010; y <= 2025; y++)
      add(`ly-${k}-${y}`, 'Over time', `How much did ${l} commit in ${y}?`, [`${l} in ${y}`, `${l} lending ${y}`, `${l} deals ${y}`], (dd) => lenderYear(dd, l, y))
  }
  for (let y = 2010; y <= 2025; y++)
    add(`y-${y}`, 'Over time', `How much was lent in ${y}?`, [`lending in ${y}`, `${y} deals`, `what happened in ${y}`, `money in ${y}`, `${y}`], (dd) => yearMoney(dd, y))

  cache = { d, bank }
  return bank
}

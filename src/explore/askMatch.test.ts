/** The search box must land on the right question for the ways people ask. */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { Country, Firm, SiteData } from '../lib/data'
import { buildBank } from './askBank'
import { CONFIDENT, searchQuestions } from './askMatch'

const load = <T>(f: string): T => JSON.parse(readFileSync(resolve(__dirname, '../../public/data', f), 'utf8'))
const firms = load<Firm[]>('firms.json')
const countries = load<Country[]>('countries.json')
const data = {
  deals: load('deals.json'),
  countries,
  countryYear: load('country_year.json'),
  regulation: load('regulation.json'),
  firms,
  lawsuits: load('lawsuits.json'),
  exclusion: load('exclusion_lists.json'),
  did: load('did.json'),
  results: load('results.json'),
  meta: load('meta.json'),
  countryByIso: new Map(countries.map((c) => [c.iso3, c])),
  firmBySlug: new Map(firms.map((f) => [f.slug, f])),
  firmByParent: new Map(firms.map((f) => [f.parent, f])),
} as unknown as SiteData

const bank = buildBank(data)

describe('question bank', () => {
  it('ids are unique', () => expect(new Set(bank.map((q) => q.id)).size).toBe(bank.length))
  it('is large', () => expect(bank.length).toBeGreaterThan(600))
  it('every question answers cleanly', () => {
    for (const q of bank) {
      const r = q.run(data)
      if (/NaN|undefined|Infinity|null|\[object/.test(r.answer) || r.answer.length < 15) throw new Error(`${q.id}: ${r.answer}`)
    }
  })
})

// typed text → expected question id
const CASES: [string, string][] = [
  ['how much money went to mexico', 'mexico'],
  ['how much did brazil get', 'c-bra'],
  ['Brazil', 'c-bra'],
  ['lending to türkiye', 'c-tur'],
  ['who got the money in bangladesh', 'c-bgd-firms'],
  ['does chile have a sugar tax', 'c-chl-rules'],
  ['which banks lent to serbia', 'c-srb-lenders'],
  ['how much did coke get', 'coca-cola'],
  ['did nestle lobby against health rules', 'f-nestle-coi'],
  ['how much did maspex receive', 'f-maspex'],
  ['where did almarai get money', 'f-almarai-where'],
  ['how much did the world bank lend', 'l-ifc'],
  ['ebrd lending in turkey', 'lc-ebrd-tur'],
  ['how much was lent in 2019', 'y-2019'],
  ['what did eib commit in 2016', 'ly-eib-2016'],
  ['which lender gave the most', 'by-lender'],
  ['is lending going up over time', 'growth'],
  ['biggest loan', 'biggest-deal'],
  ['which companies sued governments', 'grade-3'],
  ['do lenders exclude junk food', 'tobacco'],
  ['how much is hidden from disclosures', 'visible-share'],
  ['why did lending fall in 2021', 'dip-2021'],
  ['how much went to africa', 'region-ssa'],
  ['which country received the most money', 'top-country'],
  ['top 10 companies', 'top-ten'],
]

describe('search', () => {
  for (const [text, id] of CASES)
    it(`"${text}" → ${id}`, () => {
      const m = searchQuestions(text, data, 5)
      if (process.env.ASK_PRINT) console.log(text, '→', m.slice(0, 3).map((x) => `${x.q.id} ${x.score.toFixed(2)}`).join(' | '))
      expect(m[0].q.id).toBe(id)
      expect(m[0].score).toBeGreaterThan(CONFIDENT)
    })
  it('an unknown brand falls back to a deal-name search', () => {
    const m = searchQuestions('is pepsi funded', data, 3)
    expect(m[0].q.id).toBe('search-pepsi')
    expect(m[0].q.run(data).answer).toMatch(/name “Pepsi”/)
  })
  it('a name nobody lent to says so plainly', () => {
    const m = searchQuestions('xyzzy', data, 3)
    expect(m[0].q.run(data).answer).toMatch(/^No deal/)
  })
  it('concept questions find their definition', () => {
    expect(searchQuestions('what is ultra processed food', data, 1)[0].q.id).toBe('about-upf')
    expect(searchQuestions('did regulation work', data, 1)[0].q.id).toBe('about-did-result')
  })
})

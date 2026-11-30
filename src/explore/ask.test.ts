/** Every pre-written question must return a clean answer from the public data. */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { Country, Firm, SiteData } from '../lib/data'
import { QUESTIONS } from './ask'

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

describe('Ask the data', () => {
  it('ids are unique', () => expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length))
  for (const q of QUESTIONS)
    it(q.id, () => {
      const r = q.run(data)
      if (process.env.ASK_PRINT) console.log(`\n[${q.group}] ${q.q}\n  → ${r.answer}`)
      expect(r.answer).not.toMatch(/NaN|undefined|Infinity|null|\[object/)
      expect(r.answer.length).toBeGreaterThan(15)
    })
})

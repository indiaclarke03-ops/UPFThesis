/**
 * Methods › "Where every number comes from".
 * A plain-language walk from the lenders' websites to each headline figure:
 * the pipeline, one deal traced end to end, the data files and their
 * variables, a recipe for every headline number, the full ⓘ registry, and
 * the checks. Follows Part III of the thesis and the Stata do-file
 * (Data/Stata/do/UPF_Thesis_Master_2026-11-21.do).
 *
 * Licence rules: no Euromonitor values, no row-level list matches, no notes.
 */
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { exploreHref } from '../lib/aggregate'
import { countryName, type SiteData } from '../lib/data'
import { pct, usdBn, usdM } from '../lib/format'
import { PROVENANCE } from '../lib/provenance'

/* ------------------------------------------------------------------ variables */

type FileId = 'deals' | 'countries' | 'panel' | 'did' | 'coi' | 'analysis'

interface Var {
  file: FileId
  meaning: string
  values: string
  made: string
  /** not published on this site (licensed or internal) */
  hidden?: string
}

/** Every variable the headline figures use, in plain words (after the Variables and Code Guide). */
export const VARS: Record<string, Var> = {
  // deals.dta
  deal_id: { file: 'deals', meaning: 'A unique ID for each deal: the lender plus its project number.', values: 'e.g. IFC-48028, EBRD-N0483', made: 'Typed from the lender file' },
  lender: { file: 'deals', meaning: 'Which of the four lenders made the commitment.', values: 'IFC, EBRD, EIB, IDB Invest', made: 'Lender file' },
  company: { file: 'deals', meaning: 'The borrower’s name exactly as the lender published it.', values: 'text', made: 'Lender file' },
  iso3: { file: 'deals', meaning: 'The country of the project. Blank for regional deals that cover several countries.', values: '3-letter code, e.g. TUR', made: 'Lender file' },
  year: { file: 'deals', meaning: 'The year the deal was approved (IFC) or signed (EBRD, EIB, IDB Invest).', values: '2010–2025', made: 'Lender file' },
  amount_orig_m: { file: 'deals', meaning: 'The commitment in the currency the lender reports.', values: 'millions', made: 'Lender file' },
  currency: { file: 'deals', meaning: 'That currency.', values: 'EUR or USD (a few MXN, BRL, HTG)', made: 'Lender file' },
  role: { file: 'deals', meaning: 'What the borrower does. Only manufacturers can be Tier 1.', values: 'Manufacturer 350 · Ingredient processor 171 · Review 142 · Excluded 355', made: 'Coded by rule from the project description' },
  food_mfg: { file: 'deals', meaning: 'A food-manufacturing deal: every role except Excluded (retail, farming, finance, packaging, alcohol).', values: 'Yes 663 · No 355', made: 'Coded' },
  nova4_band: { file: 'deals', meaning: 'The share of the firm’s sales that is ultra-processed (NOVA 4).', values: 'A ≥50% · B 20–49% · C unclear · D <20% · E unknown', made: 'Coded from the best available evidence (see “What counts as a UPF firm”)' },
  upf_firm: { file: 'deals', meaning: 'Is the firm a UPF firm, i.e. band A or B (at least 20% NOVA 4)?', values: 'Yes / No / Review', made: 'Coded' },
  money_measure: { file: 'deals', meaning: 'What kind of money it is: paid to the firm itself (core) or to its suppliers (supply chain).', values: 'core · supply-chain · not counted', made: 'Coded from the deal type' },
  parent_group: { file: 'deals', meaning: 'The company that ultimately owns the borrower. Coca-Cola bottlers are grouped as one “Coca-Cola system”.', values: 'text (82 groups with Tier 1 money)', made: 'Researched from annual reports, company websites and lender disclosure' },
  tier: { file: 'deals', meaning: 'Tier 1 = a manufacturer that is a UPF firm.', values: 'T1 (153) / Not T1', made: 'Stata A2: role=="Manufacturer" & upf_firm=="Yes"' },
  usd_per_eur: { file: 'deals', meaning: 'The ECB’s average US dollars per euro in the deal’s year.', values: 'e.g. 1.1422 in 2020', made: 'Joined from the ECB rate file (Stata A2)' },
  amount_usd_m_nominal: { file: 'deals', meaning: 'The commitment in US dollars at the prices of its own year.', values: 'US$m', made: 'Stata A2: amount × usd_per_eur (EUR deals)' },
  defl_factor: { file: 'deals', meaning: 'How much prices rose between the deal’s year and 2024: the 2024 US GDP deflator ÷ that year’s.', values: 'e.g. 1.19 for 2020', made: 'Stata A1(a), from World Bank WDI' },
  amount_usd_m_2024: { file: 'deals', meaning: 'The commitment in 2024 US dollars, so every year is comparable.', values: 'US$m (2024)', made: 'Stata A2: nominal × defl_factor' },
  core_t1_usd_m_2024: { file: 'deals', meaning: 'THE HEADLINE MEASURE. The deal’s amount if it is Tier 1 and core money, otherwise 0.', values: 'US$m (2024); total 6,432.6', made: 'Stata A2' },
  core_food_usd_m_2024: { file: 'deals', meaning: 'The amount for any core food-manufacturing deal (Tier 1 or not).', values: 'US$m (2024)', made: 'Stata A2' },
  supply_chain_t1_usd_m_2024: { file: 'deals', meaning: 'Supply-chain finance to Tier 1 firms, kept separate from the headline.', values: 'US$m (2024); total 135.3', made: 'Stata A2' },
  income3_at_approval: { file: 'deals', meaning: 'The World Bank income group of the country in the deal’s year.', values: 'Low · Middle · High', made: 'Stata A1(b)+A2, from World Bank historical classes' },
  binding_in_force_at_approval: { file: 'deals', meaning: 'Was a binding UPF rule already in force in the country when the deal was approved?', values: '1 yes · 0 no · blank for regional deals', made: 'Stata A2: first_binding_year ≤ year' },
  h1_list_match_disclosed: {
    file: 'deals',
    meaning: 'Is the published borrower name on the list of the 30 largest food and beverage manufacturers (ATNi Global Index 2024)?',
    values: 'firm name / blank',
    made: 'Coded against the frozen list',
    hidden: 'Used for the disclosure gap, but not published row by row (licensed list).',
  },
  // countries.dta
  first_binding_year: { file: 'countries', meaning: 'The first year a binding UPF rule was in force in the country.', values: 'year; blank = never', made: 'Stata A1(c): earliest year among binding core regulation events' },
  first_voluntary_year: { file: 'countries', meaning: 'The first year a voluntary measure (guideline or industry pledge) was in force.', values: 'year; blank = never', made: 'Stata A1(c)' },
  income3_start: { file: 'countries', meaning: 'The country’s income group in 2010.', values: 'Low · Middle · High', made: 'Stata A3(b)' },
  h4_group: { file: 'countries', meaning: 'The country’s group in the regulation test.', values: 'binding (18) · none (34) · dropped', made: 'Stata A3(c), from first_binding_year and first_voluntary_year' },
  // panel.dta
  pop: { file: 'panel', meaning: 'Population that year.', values: 'people', made: 'World Bank WDI' },
  t1_usd_per_1000_people: { file: 'panel', meaning: 'Tier 1 money that year per 1,000 people, so big and small countries compare.', values: 'US$ per 1,000 people', made: 'Stata A4: core_t1_usd_m_2024 × 1,000,000 ÷ pop × 1,000' },
  // did_long.dta
  post: { file: 'did', meaning: 'Which period the row is: before (2010–12) or after (2020–25).', values: '0 before · 1 after', made: 'Stata A5' },
  binding: { file: 'did', meaning: 'Is the country in the treatment group?', values: '1 binding · 0 none', made: 'Stata A5, from h4_group' },
  ln_y: { file: 'did', meaning: 'THE TEST’S OUTCOME. ln(1 + average Tier 1 US$ per 1,000 people) in that period.', values: 'log', made: 'Stata A5' },
  countryid: { file: 'did', meaning: 'A number for each country, so errors can be clustered by country.', values: 'number', made: 'Stata A5 (encode)' },
  // coi_firms.dta
  n_lawsuits: { file: 'coi', meaning: 'Lawsuits against health regulation that a company in the group was party to.', values: 'count', made: 'Stata A6, from Lighthouse Reports cases' },
  documented_lobbying: { file: 'coi', meaning: 'Documented lobbying against a health rule, or public opposition to a label or tax.', values: 'Yes / No evidence found', made: 'Researched evidence, with sources' },
  trade_assoc_opposed: { file: 'coi', meaning: 'A trade association the group belongs to opposed a named regulation.', values: 'Yes / No evidence found', made: 'Researched evidence, with sources' },
  obstruction_grade_0_3: { file: 'coi', meaning: 'The group’s opposition grade. Each rule overwrites the last, so the group keeps its highest grade.', values: '0 none found · 1 interest group · 2 lobbying · 3 lawsuit', made: 'Stata A6' },
  public_money_t1_core_usd_m_2024: { file: 'coi', meaning: 'Core Tier 1 money to the whole parent group.', values: 'US$m (2024)', made: 'Stata A6: sum of core_t1_usd_m_2024 by parent_group' },
  coi_flag: { file: 'coi', meaning: 'Conflict-of-interest flag: funded by a public lender and graded 2 or 3.', values: '1 / 0', made: 'Stata A6' },
  // created during the analysis
  m1: { file: 'analysis', meaning: 'Measure 1: Tier 1 money to borrowers whose published name is on the top-30 list.', values: 'US$m (2024)', made: 'Stata B2' },
  m2: { file: 'analysis', meaning: 'Measure 2: all Tier 1 money, from the deal-by-deal coding.', values: 'US$m (2024)', made: 'Stata B2' },
  gap: { file: 'analysis', meaning: 'The disclosure gap: measure 2 ÷ measure 1.', values: 'ratio', made: 'Stata B2' },
}

const FILES: { id: FileId; name: string; row: string; rows: string; public: string }[] = [
  { id: 'deals', name: 'deals.dta', row: 'one deal', rows: '1,018 deals (663 food manufacturing)', public: 'deals.json (663 food-manufacturing deals)' },
  { id: 'countries', name: 'countries.dta', row: 'one country', rows: '223 countries (95 with a food deal)', public: 'countries.json' },
  { id: 'panel', name: 'panel.dta', row: 'one country in one year', rows: '3,568 (223 countries × 16 years)', public: 'country_year.json' },
  { id: 'did', name: 'did_long.dta', row: 'one country in one period', rows: '104 in the test (52 countries × 2)', public: 'did.json' },
  { id: 'coi', name: 'coi_firms.dta', row: 'one parent group', rows: '82 groups with Tier 1 money', public: 'firms.json' },
  { id: 'analysis', name: 'Made during the analysis', row: 'not saved', rows: 'Stata Part B', public: 'results.json (totals only)' },
]

function V({ n }: { n: string }) {
  const v = VARS[n]
  return (
    <a className="xp8-var" href={`#var-${n}`} title={v?.meaning} onClick={(e) => {
      e.preventDefault()
      window.dispatchEvent(new CustomEvent('xp8-var', { detail: n }))
    }}>
      {n}
    </a>
  )
}

/* ------------------------------------------------------------------ section */

export function ProvenanceSection({ data }: { data: SiteData }) {
  const c = data.results.computed
  const r = data.results
  const tot = c.t1_core_usd_m
  const h1 = c.h1.All
  const top5 = c.top_countries.slice(0, 5)
  const s5 = top5.reduce((s, x) => s + x.usd_m, 0)
  const mean = (b: 0 | 1, p: 0 | 1) => data.did.means.find((m) => m.binding === b && m.post === p)!.ln_y
  const lenders = data.exclusion.filter((x) => x.kind === 'lender')
  const ex = data.deals.find((d) => d.id === 'EBRD-N0483')
  const tur = data.countryByIso.get('TUR')
  const yild = data.firmByParent.get('Yildiz Holding (Ulker/pladis)')
  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  const recipes: Recipe[] = [
    {
      q: 'Q1 · Part IV',
      value: `at least ${usdBn(tot)}`,
      title: 'Public money to UPF manufacturers, 2010–2025',
      words: 'Add up the 2024-dollar amount of every Tier 1 deal whose money goes to the firm itself.',
      calc: `Sum of ${c.t1_core_deals} core Tier 1 deals = ${usdM(tot)} (IFC ${usdM(c.by_lender.IFC.usd_m)} + EBRD ${usdM(c.by_lender.EBRD.usd_m)} + EIB ${usdM(c.by_lender.EIB.usd_m)} + IDB Invest ${usdM(c.by_lender['IDB Invest'].usd_m)})`,
      vars: ['tier', 'money_measure', 'core_t1_usd_m_2024', 'lender'],
      stata: 'tabstat core_t1_usd_m_2024, by(lender) stat(sum n)',
      explore: exploreHref({}),
    },
    {
      q: 'Q1 · Part IV',
      value: `${c.t1_deals} deals`,
      title: 'Tier 1 deals, in 45 countries',
      words: 'Count every deal to a manufacturer coded as a UPF firm, of either money type.',
      calc: `${c.t1_core_deals} core deals + ${c.t1_sc_deals} supply-chain deals = ${c.t1_deals}. Countries: distinct country codes with Tier 1 money = ${c.n_countries}.`,
      vars: ['role', 'upf_firm', 'tier', 'iso3'],
      stata: 'count if tier=="T1"',
    },
    {
      q: 'Q1 · Part IV',
      value: 'about 1 in 7',
      title: 'Dollars recognisable from lender disclosure',
      words: 'Compare the money that goes to borrowers whose published name is on the top-30 list with all Tier 1 money.',
      calc: `Measure 2 ÷ measure 1 = ${usdM(h1.m2)} ÷ ${usdM(h1.m1)} = ${h1.gap?.toFixed(2)}. So 1 ÷ ${h1.gap?.toFixed(2)} ≈ ${pct(1 / (h1.gap ?? 1), 0)}, about one dollar in seven. Only ${h1.deals_named} of ${h1.deals} deals match.`,
      vars: ['company', 'h1_list_match_disclosed', 'm1', 'm2', 'gap'],
      stata: 'gen m1 = core_t1_usd_m_2024*named\negen M2 = total(core_t1_usd_m_2024)\negen M1 = total(m1)\ngen gap = M2/M1',
      note: 'Which deals match is not shown: the list is licensed. Rule set in advance: supported if the gap is at least 2.',
    },
    {
      q: 'Q1 · Part IV',
      value: pct((c.by_lender.IFC.usd_m + c.by_lender.EBRD.usd_m) / tot, 0),
      title: 'Share from the IFC and EBRD',
      words: 'Add the two largest lenders’ Tier 1 money and divide by the total.',
      calc: `(${usdM(c.by_lender.IFC.usd_m)} + ${usdM(c.by_lender.EBRD.usd_m)}) ÷ ${usdM(tot)} = ${pct((c.by_lender.IFC.usd_m + c.by_lender.EBRD.usd_m) / tot)}`,
      vars: ['lender', 'core_t1_usd_m_2024'],
      stata: 'tabstat core_t1_usd_m_2024, by(lender) stat(sum)',
      explore: exploreHref({ lenders: ['IFC', 'EBRD'] }),
    },
    {
      q: 'Q1 · Part IV',
      value: 'two-thirds',
      title: 'Share to middle-income countries',
      words: 'Group each deal by its country’s income level in the year it was approved.',
      calc: `Middle income: ${usdM(c.by_income_at_approval.Middle.usd_m)} ÷ ${usdM(tot)} = ${pct(c.by_income_at_approval.Middle.usd_m / tot)}. Low income: ${usdM(c.by_income_at_approval.Low.usd_m)}.`,
      vars: ['income3_at_approval', 'core_t1_usd_m_2024'],
      stata: 'tabstat core_t1_usd_m_2024, by(income3_at_approval) stat(sum n)',
      explore: exploreHref({ income: ['Middle'] }),
    },
    {
      q: 'Q1 · Part IV',
      value: pct(s5 / tot, 0),
      title: 'Share to the top five countries',
      words: 'Rank countries by Tier 1 money and add the top five.',
      calc: `${top5.map((x) => countryName(x.name)).join(' + ')} = ${usdM(s5)}. ÷ all Tier 1 money (${usdM(tot)}) = ${pct(s5 / tot)}. ÷ money with a single country (${usdM(c.money_with_country.usd_m)}) = ${pct(c.top5_countries_share_of_located)}.`,
      vars: ['iso3', 'core_t1_usd_m_2024'],
      stata: 'gsort -t1_money\nlist country t1_money in 1/10',
      explore: exploreHref({ iso3s: top5.map((x) => x.iso3) }),
    },
    {
      q: 'Q1 · Part IV',
      value: `+US$${(c.band_c_mfg_usd_m / 1000).toFixed(1)}bn`,
      title: 'Why the total is “at least”',
      words: 'Add up the manufacturers left out because NOVA 3 vs NOVA 4 could not be confidently drawn (band C).',
      calc: `Core food money to band C manufacturers = ${usdM(c.band_c_mfg_usd_m)}, about a further US$2.7bn. Intermediated lending (25–56% of each lender’s commitments) is also missing.`,
      vars: ['role', 'nova4_band', 'core_food_usd_m_2024'],
      stata: 'total core_food_usd_m_2024 if role=="Manufacturer" & nova4_band=="C"',
    },
    {
      q: 'Q2 · Part V',
      value: `0 of ${lenders.length}`,
      title: 'Lender exclusion lists that screen out UPF',
      words: 'Read each lender’s exclusion list and record whether it names UPF, unhealthy food, sugary drinks or any nutrition test, and whether it names tobacco.',
      calc: `UPF or nutrition: ${lenders.filter((x) => x.excludes_UPF_or_unhealthy_food === 1 || x.nutrition_criteria === 1).length} of ${lenders.length}. Tobacco: ${lenders.filter((x) => x.excludes_tobacco === 1).length} of ${lenders.length}.`,
      vars: [],
      fields: ['excludes_UPF_or_unhealthy_food', 'nutrition_criteria', 'excludes_tobacco'],
      stata: 'Document review: no Stata (each list is linked under Data sources).',
    },
    {
      q: 'Q3 · Part VI',
      value: `+${r.h3_did_main.value.toFixed(2)}`,
      title: 'The regulation test (difference-in-differences)',
      words: 'Take the change in the binding countries, then subtract the change in the comparison countries over the same years.',
      calc: `(${mean(1, 1).toFixed(3)} − ${mean(1, 0).toFixed(3)}) − (${mean(0, 1).toFixed(3)} − ${mean(0, 0).toFixed(3)}) = ${r.h3_did_main.value.toFixed(3)} log points. p = ${r.h3_did_main.p.toFixed(2)}, 95% CI ${r.h3_did_main.ci[0]} to ${r.h3_did_main.ci[1]}: not significant.`,
      vars: ['first_binding_year', 'h4_group', 't1_usd_per_1000_people', 'post', 'binding', 'ln_y', 'countryid'],
      stata: r.h3_did_main.model,
      note: 'The four numbers are the group averages of ln_y. Stata’s regression gives the same estimate plus its standard error.',
    },
    {
      q: 'Q3 · Part VI',
      value: pct(c.binding_share, 0),
      title: 'Deals approved where a binding rule was already in force',
      words: 'For each deal with a country, check whether that country’s first binding rule came on or before the approval year.',
      calc: `${c.binding_share_n.binding} of ${c.binding_share_n.deals} core Tier 1 deals with a country = ${pct(c.binding_share)}`,
      vars: ['first_binding_year', 'year', 'binding_in_force_at_approval'],
      stata: 'tab binding_in_force_at_approval if tier=="T1" & money_measure=="core"',
      explore: exploreHref({ binding: 'yes' }),
    },
    {
      q: 'Q4 · Part VII',
      value: pct(c.coi_share),
      title: 'Money to groups graded 2 or 3',
      words: 'Grade each parent group 0–3, flag grades 2 and 3, then take the flagged groups’ share of the money.',
      calc: `Nine flagged groups: ${usdM(c.coi_groups_ge2_usd_m)} ÷ ${usdM(tot)} = ${pct(c.coi_share)}. Graded on their own, Coca-Cola bottlers drop out: (${usdM(c.coi_groups_ge2_usd_m)} − ${usdM(c.top_parents[0].usd_m)}) ÷ ${usdM(tot)} = ${pct(c.coi_share_cc_own)}.`,
      vars: ['parent_group', 'n_lawsuits', 'documented_lobbying', 'trade_assoc_opposed', 'obstruction_grade_0_3', 'coi_flag', 'public_money_t1_core_usd_m_2024'],
      stata: 'mean coi_flag [aweight=public_money_t1_core_usd_m_2024]',
      explore: exploreHref({ grades: [2, 3] }),
    },
    {
      q: 'Case study · Part IV',
      value: pct(c.turkiye.usd_m / tot, 0),
      title: 'Turkey’s share of Tier 1 money',
      words: 'Add up the Tier 1 deals placed in Turkey.',
      calc: `${c.turkiye.deals} deals (EBRD ${c.turkiye.by_lender.EBRD}, IFC ${c.turkiye.by_lender.IFC}) = ${usdM(c.turkiye.usd_m)} ÷ ${usdM(tot)} = ${pct(c.turkiye.usd_m / tot)}. From 2018: ${c.turkiye_after_2018.deals} deals, ${usdM(c.turkiye_after_2018.usd_m)}.`,
      vars: ['iso3', 'year', 'core_t1_usd_m_2024'],
      stata: 'list company lender year core_t1_usd_m_2024 if iso3=="TUR" & tier=="T1"',
      explore: exploreHref({ iso3s: ['TUR'] }),
    },
  ]

  return (
    <section id="provenance">
      <h2>Where every number comes from</h2>
      <p>
        Every figure on this site can be traced back to a public lender record and a written coding rule. This section shows that trail in six
        parts, in plain language. Words in <span className="xp8-var xp8-var-demo">this style</span> are variable names in the thesis dataset;
        click one to see what it means.
      </p>
      <nav className="xp8-mini" aria-label="Parts of this section">
        {[
          ['xp8-pipeline', '1 · From lender websites to the dataset'],
          ['xp8-example', '2 · One deal, start to finish'],
          ['xp8-recipes', '3 · How each headline figure is calculated'],
          ['xp8-files', '4 · The data files and variables'],
          ['xp8-registry', '5 · Every figure on the site'],
          ['xp8-checks', '6 · How the numbers were checked'],
        ].map(([id, l]) => (
          <a key={id} href={`#${id}`} onClick={go(id)}>
            {l}
          </a>
        ))}
      </nav>

      {/* ---------------------------------------------------------- 1. pipeline */}
      <h3 id="xp8-pipeline" className="xp8-h">1 · From lender websites to the dataset</h3>
      <p>Each stage narrows the data with a written rule. Nothing is estimated: deals are only kept, coded, converted or added up.</p>
      <ol className="xp8-funnel" aria-label="How 32,370 project records became 153 Tier 1 deals">
        {[
          ['32,370', 'project records', 'Downloaded from the four lenders: IFC 7,098 · EBRD 6,046 · EIB 17,103 · IDB Invest 2,123.'],
          ['1,018', 'food and agribusiness deals', 'Kept: own-account commitments in the food and agribusiness sectors, 2010–2025 (IFC 191 · EBRD 723 · EIB 54 · IDB Invest 50).'],
          ['663', 'food-manufacturing deals', 'Dropped: retail, farming, trading, finance, packaging and alcohol (355). 95 countries.'],
          ['350', 'manufacturers', 'Dropped: ingredient processors (171) and deals still needing review (142).'],
          [String(c.t1_deals), 'Tier 1 deals', `Kept: firms in band A or B, at least 20% of sales ultra-processed. ${c.t1_core_deals} carry core money = ${usdBn(tot)}.`],
        ].map(([n, what, how], i, a) => (
          <li key={n} style={{ ['--w' as string]: `${100 - i * (60 / (a.length - 1))}%` }}>
            <div className="xp8-funnel-bar">
              <b>{n}</b> {what}
            </div>
            <p className="small">{how}</p>
          </li>
        ))}
      </ol>
      <ol className="xp8-steps">
        <Step n={1} title="Download every project" src="IFC Project Information Portal (filtered to food and beverage industries) · EBRD Investments file (food and agribusiness) · EIB project list (food manufacturing) · IDB Invest IATI activity file" out="Raw lender files, saved unedited with their download date">
          Each lender publishes a list of its projects. Each download is kept as it came; all later changes are made by scripts.
        </Step>
        <Step n={2} title="Code each deal" src="The lender’s project description, the firm’s product list, Euromonitor Passport company shares (licensed)" out={<><V n="role" />, <V n="nova4_band" />, <V n="upf_firm" />, <V n="money_measure" /></>}>
          Each deal gets the borrower’s role and a band for how much of its sales is ultra-processed. Unclear evidence means the firm is not counted.
        </Step>
        <Step n={3} title="Find the owner" src="Annual reports, company websites, lender disclosure" out={<><V n="parent_group" /> (82 groups with Tier 1 money)</>}>
          Many borrowers are local subsidiaries or bottlers, so each is linked to its ultimate owner. Coca-Cola bottlers are grouped as one Coca-Cola system.
        </Step>
        <Step n={4} title="Put all money in 2024 US dollars" src="ECB annual average exchange rates · US GDP deflator (World Bank WDI)" out={<><V n="amount_usd_m_2024" /> → <V n="core_t1_usd_m_2024" /></>}>
          Euro amounts are converted at the rate for the deal’s year, then adjusted for inflation, so a dollar in 2012 and a dollar in 2024 are worth the same.
        </Step>
        <Step n={5} title="Add the country’s context" src="World Bank income classes · regulation events (GFRP, WHO GHO, NOURISHING, WHO sodium report) · World Bank WDI population" out={<><V n="income3_at_approval" />, <V n="binding_in_force_at_approval" />, <V n="h4_group" /></>}>
          Each deal is tagged with its country’s income group and whether a binding UPF rule was in force in the year it was approved.
        </Step>
        <Step n={6} title="Grade each parent group" src="Lighthouse Reports litigation data · Lancet 2025 interest-group data · lobbying and trade-association evidence" out={<><V n="obstruction_grade_0_3" />, <V n="coi_flag" /></>}>
          Each funded group is graded 0–3 on its strongest documented opposition to health regulation.
        </Step>
        <Step n={7} title="Run the analysis in Stata" src="One master do-file: Part A builds every variable from the source columns, Part B produces every result" out="The thesis tables and figures → this site’s data files">
          The site reads the Stata files, keeps only public columns and re-checks every headline number before it publishes.
        </Step>
      </ol>

      {/* ---------------------------------------------------------- 2. one deal */}
      <h3 id="xp8-example" className="xp8-h">2 · One deal, start to finish</h3>
      {ex && tur && yild ? (
        <>
          <p>
            To make the steps concrete, here is one real deal: the EBRD’s 2020 loan to <strong>Ülker Bisküvi</strong> in Turkey.
          </p>
          <ol className="xp8-trace">
            <Trace k="As published" vars={['lender', 'company', 'iso3', 'year', 'amount_orig_m', 'currency']}>
              EBRD · “{ex.company}” · Turkey · signed {ex.year} · <strong>€75.0m</strong>
            </Trace>
            <Trace k="Role" vars={['role']}>
              <strong>Manufacturer</strong>: the project description lists {ex.reason?.toLowerCase()}.
            </Trace>
            <Trace k="Band" vars={['nova4_band', 'upf_firm', 'tier']}>
              <strong>Band {ex.band}</strong> (at least 50% of sales ultra-processed), so it is a UPF firm and the deal is <strong>Tier 1</strong>.
            </Trace>
            <Trace k="Money type" vars={['money_measure']}>
              A loan to the firm itself, so it is <strong>core</strong> money.
            </Trace>
            <Trace k="To dollars" vars={['usd_per_eur', 'amount_usd_m_nominal']}>
              €75.0m × 1.1422 (ECB average, 2020) = <strong>US$85.7m</strong> in 2020 prices.
            </Trace>
            <Trace k="To 2024 prices" vars={['defl_factor', 'amount_usd_m_2024', 'core_t1_usd_m_2024']}>
              US$85.7m × (119.03 ÷ 100.00, the US GDP deflator in 2024 and 2020) = <strong>{usdM(ex.t1 ?? 0)}</strong>.
            </Trace>
            <Trace k="Country context" vars={['income3_at_approval', 'first_binding_year', 'binding_in_force_at_approval', 'h4_group']}>
              Turkey was <strong>middle income</strong> in 2020. Its first binding rule (the cola tax) dates from {tur.first_binding}, so a binding rule
              was <strong>in force</strong>. For the same reason Turkey is left out of the regulation test: it has no clean “before”.
            </Trace>
            <Trace k="Owner and grade" vars={['parent_group', 'obstruction_grade_0_3', 'coi_flag']}>
              Parent group <strong>Yıldız Holding</strong>, graded <strong>{yild.grade}</strong> (its UK arm pladis belongs to a trade association that
              opposed a health rule), so it carries a conflict-of-interest flag.
            </Trace>
            <Trace k="Where it counts" vars={[]}>
              In the {usdBn(tot)} total, in Turkey’s {usdM(c.turkiye.usd_m, 0)}, in middle-income money, in the money approved under binding rules and in
              the {pct(c.coi_share)} to flagged groups.
            </Trace>
          </ol>
          <p className="small">
            <Link to={exploreHref({ q: 'EBRD-N0483' })}>Open this deal in the explorer</Link>. Every deal there shows the same fields.
          </p>
        </>
      ) : null}

      {/* ---------------------------------------------------------- 3. recipes */}
      <h3 id="xp8-recipes" className="xp8-h">3 · How each headline figure is calculated</h3>
      <p>For each headline: what was added up or divided, with the real numbers, the variables used and the Stata command in the do-file.</p>
      <div className="xp8-recipes">
        {recipes.map((rc) => (
          <RecipeCard key={rc.title} r={rc} />
        ))}
      </div>

      {/* ---------------------------------------------------------- 4. files */}
      <FilesAndVars />

      {/* ---------------------------------------------------------- 5. registry */}
      <Registry />

      {/* ---------------------------------------------------------- 6. checks */}
      <h3 id="xp8-checks" className="xp8-h">6 · How the numbers were checked</h3>
      <ul className="xp8-checks">
        <li>
          <b>Back to the raw files.</b> Every Tier 1 amount and year was checked against the IFC, EBRD, EIB and IDB Invest files. All match. The one
          Tier 1 deal reported only in Mexican pesos has no US dollar value and is not counted.
        </li>
        <li>
          <b>Arithmetic recomputed.</b> The exchange-rate and inflation steps were recomputed for every row with no errors, and the lender totals
          reproduce {usdBn(tot)}.
        </li>
        <li>
          <b>One file, one run.</b> Every variable is created in one master do-file from the source columns, so the whole analysis can be rerun
          from the top. Every coding decision is recorded in a decision log.
        </li>
        <li>
          <b>Coding spot checks.</b> Samples of the coding were checked by hand (Appendix A). Dairy and mixed-portfolio firms count as UPF firms
          only when a lender document names a UPF product line, which keeps the totals conservative.
        </li>
        <li>
          <b>This website.</b> Before every publish, a script compares each headline number on the site with the thesis and stops the build if
          any differs. A second check makes sure no licensed data reaches the site. The site only adds, counts and divides; the regression
          results are copied from Stata, not re-estimated.
        </li>
      </ul>
      <h3 className="xp8-h">What is left out, and why</h3>
      <ul className="xm-list">
        <li>
          <strong>Regional deals</strong> (5 deals, {usdM(c.regional.usd_m, 0)}) cover several countries, so they count in the totals but not in
          country maps or the regulation test.
        </li>
        <li>
          <strong>Missing values are not filled in.</strong> A deal or country missing a needed value drops out of that calculation only.
        </li>
        <li>
          <strong>Regulation events without a sourced year or binding status</strong> are left out of the test rather than guessed.
        </li>
        <li>
          <strong>Firms in bands C, D and E</strong> and all intermediated lending are outside Tier 1, so every total is a lower bound.
        </li>
      </ul>
    </section>
  )
}

/* ------------------------------------------------------------------ pieces */

function Step({ n, title, src, out, children }: { n: number; title: string; src: ReactNode; out: ReactNode; children: ReactNode }) {
  return (
    <li className="xp8-step">
      <span className="xp8-step-n" aria-hidden="true">
        {n}
      </span>
      <div>
        <h4>{title}</h4>
        <p>{children}</p>
        <dl>
          <dt>Sources</dt>
          <dd>{src}</dd>
          <dt>Creates</dt>
          <dd>{out}</dd>
        </dl>
      </div>
    </li>
  )
}

function Trace({ k, vars, children }: { k: string; vars: string[]; children: ReactNode }) {
  return (
    <li>
      <span className="xp8-trace-k">{k}</span>
      <div>
        <p>{children}</p>
        {vars.length > 0 && (
          <div className="xp8-vars">
            {vars.map((v) => (
              <V key={v} n={v} />
            ))}
          </div>
        )}
      </div>
    </li>
  )
}

interface Recipe {
  q: string
  value: string
  title: string
  words: string
  calc: string
  vars: string[]
  fields?: string[]
  stata: string
  note?: string
  explore?: string
}

function RecipeCard({ r }: { r: Recipe }) {
  return (
    <article className="xp8-recipe">
      <div className="xp8-recipe-q">{r.q}</div>
      <div className="xp8-recipe-v">{r.value}</div>
      <h4>{r.title}</h4>
      <p>{r.words}</p>
      <p className="xp8-calc">{r.calc}</p>
      {(r.vars.length > 0 || r.fields) && (
        <div className="xp8-vars">
          <span className="xp8-label">Variables</span>
          {r.vars.map((v) => (
            <V key={v} n={v} />
          ))}
          {r.fields?.map((f) => (
            <code key={f}>{f}</code>
          ))}
        </div>
      )}
      <pre className="xp8-stata">
        <code>{r.stata}</code>
      </pre>
      {r.note && <p className="small muted">{r.note}</p>}
      {r.explore && (
        <Link className="small" to={r.explore}>
          See these deals in the explorer →
        </Link>
      )}
    </article>
  )
}

function FilesAndVars() {
  const [tab, setTab] = useState<FileId>('deals')
  const [hl, setHl] = useState<string | null>(null)
  useEffect(() => {
    const on = (e: Event) => {
      const n = (e as CustomEvent<string>).detail
      const v = VARS[n]
      if (!v) return
      setTab(v.file)
      setHl(n)
      setTimeout(() => document.getElementById(`var-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60)
      setTimeout(() => setHl(null), 2600)
    }
    window.addEventListener('xp8-var', on)
    return () => window.removeEventListener('xp8-var', on)
  }, [])
  const f = FILES.find((x) => x.id === tab)!
  const rows = Object.entries(VARS).filter(([, v]) => v.file === tab)
  return (
    <>
      <h3 id="xp8-files" className="xp8-h">4 · The data files and variables</h3>
      <p>
        The analysis uses five Stata files, each built from the one before. Choose a file to see what one row is and what each variable means.
        The public versions on this site are listed under <em>Data version &amp; downloads</em>.
      </p>
      <div className="xp8-tabs" role="tablist" aria-label="Data files">
        {FILES.map((x) => (
          <button key={x.id} role="tab" type="button" aria-selected={tab === x.id} className={tab === x.id ? 'on' : ''} onClick={() => setTab(x.id)}>
            {x.name}
          </button>
        ))}
      </div>
      <div className="xp8-file" role="tabpanel">
        <dl className="xp8-file-meta">
          <div>
            <dt>One row is</dt>
            <dd>{f.row}</dd>
          </div>
          <div>
            <dt>Rows</dt>
            <dd>{f.rows}</dd>
          </div>
          <div>
            <dt>On this site</dt>
            <dd>{f.public}</dd>
          </div>
        </dl>
        <div className="xm-prov">
          <table className="data-table xp8-vartable">
            <thead>
              <tr>
                <th>Variable</th>
                <th>What it means</th>
                <th>Values</th>
                <th>Where it comes from</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([n, v]) => (
                <tr key={n} id={`var-${n}`} className={hl === n ? 'hl' : ''}>
                  <td>
                    <code>{n}</code>
                  </td>
                  <td>
                    {v.meaning}
                    {v.hidden && <div className="xm-caveat small">{v.hidden}</div>}
                  </td>
                  <td className="small">{v.values}</td>
                  <td className="small muted">{v.made}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

const PART_ORDER = ['Part III', 'Part IV', 'Part V', 'Part VI', 'Part VII', 'Part II', 'Site']

function Registry() {
  const [q, setQ] = useState('')
  const groups = useMemo(() => {
    const s = q.trim().toLowerCase()
    const items = Object.entries(PROVENANCE).filter(([, p]) => !s || `${p.label} ${p.value} ${p.filter} ${p.dataset} ${p.caveat ?? ''}`.toLowerCase().includes(s))
    const by = new Map<string, typeof items>()
    for (const it of items) {
      const part = it[1].thesis?.match(/Part [IVX]+/)?.[0] ?? 'Site'
      by.set(part, [...(by.get(part) ?? []), it])
    }
    return [...by.entries()].sort((a, b) => PART_ORDER.indexOf(a[0]) - PART_ORDER.indexOf(b[0]))
  }, [q])
  const partName: Record<string, string> = {
    'Part II': 'Part II · Background',
    'Part III': 'Part III · Methodology',
    'Part IV': 'Part IV · Scale and visibility (Question 1)',
    'Part V': 'Part V · Screening (Question 2)',
    'Part VI': 'Part VI · Regulation (Question 3)',
    'Part VII': 'Part VII · Conflict of interest (Question 4)',
    Site: 'Site-only figures',
  }
  return (
    <>
      <h3 id="xp8-registry" className="xp8-h">5 · Every figure on the site</h3>
      <p>
        The full list behind every ⓘ on the site, grouped by the part of the thesis it comes from. Open any entry to see the file, the filter and
        any caveat.
      </p>
      <div className="xm-filter">
        <input type="search" placeholder="Search figures (e.g. Turkey, gap, lawsuits)" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search figures" />
      </div>
      {groups.map(([part, items]) => (
        <div key={part} className="xp8-reg-group">
          <h4>{partName[part] ?? part}</h4>
          {items.map(([id, p]) => (
            <details key={id} className="xp8-reg">
              <summary>
                <span className="xp8-reg-l">{p.label}</span>
                <span className="xp8-reg-v">{p.value}</span>
              </summary>
              <dl>
                {p.thesis && (
                  <>
                    <dt>In the thesis</dt>
                    <dd>{p.thesis}</dd>
                  </>
                )}
                <dt>Data file</dt>
                <dd>
                  <code>{p.dataset}</code>
                </dd>
                <dt>How it is calculated</dt>
                <dd>{p.filter}</dd>
                <dt>Do-file step</dt>
                <dd>
                  {p.source}
                  {p.decision && <span className="muted"> · {p.decision}</span>}
                </dd>
                {p.caveat && (
                  <>
                    <dt>Caveat</dt>
                    <dd className="xm-caveat">{p.caveat}</dd>
                  </>
                )}
              </dl>
            </details>
          ))}
        </div>
      ))}
      {groups.length === 0 && <p className="muted">No figure matches that search.</p>}
    </>
  )
}

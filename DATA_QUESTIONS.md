# Data questions found while building the site

None of these were "fixed" in the data. Each is either a definitional choice the site had to make, or a small inconsistency to confirm. All 113 canonical checks in `pipeline/check_numbers.py` pass, including the numbers added from the final thesis (Draft 7, 29 Nov 2026).

## Q1. Binding share: three possible denominators
"52% of Tier 1 deals with a country were approved where binding regulation was already in force."

| Denominator | Binding | Deals | Share |
|---|---|---|---|
| Core Tier 1 deals with a country (**used on the site**) | 76 | 146 | **52.1%** |
| Core Tier 1 deals with positive money (H1_Context) | 75 | 145 | 51.7% |
| All Tier 1 deals with a country (incl. 2 Mexico supply-chain deals) | 78 | 148 | 52.7% |

All round to "about 52%" except the last (53%). Please confirm which one the thesis uses. The provenance tooltip shows the site's choice.

## Q2. NOVA band definitions differ between the build prompt and the codebook
- Build prompt: A ≥50%, B 20–49%, **C unclear, D <20%**.
- Codebook (`UPF_Thesis_Variables_and_Code_Guide_2026-11-21.docx`): A ≥ 50%; B 20–50%; **C some NOVA 4 but < 20%; C/D, D little or none; E too little information**.

The site uses the codebook wording. Only bands A and B are Tier 1, so no number changes.

**Settled by the final thesis (29 Nov 2026):** Part III uses A 50% or more, B 20–49%, C unclear, D under 20%, E unknown. The Methods page now uses this wording; the data's extra “C/D” code is described as borderline and not counted.

## Q3. "Screen at 50% (band A)": do-file §1f does not exist
The master do-file has no §1f. The site computes it as core Tier 1 money in band A deals: **US$4,270.6m** ("about 4,270"). The codebook also says "the share of Tier 1 money in band A is not reported as a result" (line 31). The simulator shows it with a caveat. Please confirm you want the 50% figure on a public site.

**Final thesis:** Part V reports only the 20% screen (all US$6.43bn). The site now labels the 50% option as a site illustration, not a thesis result.

## Q4. Disclosure-gap reveal and row-level list matches
The 12 "lit" deals in the Act 2 unit grid come from `h1_list_match_disclosed`, which is a licensed row-level flag (rule 2). The site publishes only the **count per lender** (IFC 6, EBRD 4, EIB 2, IDB Invest 0). The lit units are anonymous and cannot be traced to a deal.

## Q5. Rounding differences within tolerance
- Bangladesh: 403.6 from the data vs 403.5 in the canonical table (float32 storage in `.dta`).
- The nine groups graded ≥2: 2,754.3 from the data vs 2,754.2 in the table.
Both are within ±0.1. The site displays the canonical figure in text and the data figure in charts.

## Q6. Period deal counts
H1_Context gives 35 (2018–21) and 48 (2022–25) deals. The canonical table gives 36 and 50. The difference is that H1_Context counts deals with positive core money, while the canonical table counts all Tier 1 deals, including 2 supply-chain deals and 1 core deal with no amount (IDBI-13882-01, Mexico 2022). The site uses the canonical counts.

## Q7. `em_unresolved` not published
`em_unresolved` was listed among the deal fields in the prompt, but it is a Euromonitor-derived robustness flag (D043). It is left out of `deals.json` to be safe.

## Q8. Free-text sanitising
47 of 1,018 `reason` values (all deals, before the food filter) matched the licensed-text pattern and are replaced with "Coded from licensed market-share data (value not shown); see Methods." The same rule is applied to the firms' `evidence_notes`.

## Q9. ~~"US$1.0bn of band C dairy left out"~~ (superseded)
The final thesis (Part IV) says band C manufacturers would add “a further $2.7bn”. The pipeline now computes this as band C manufacturer money (US$2,672.2m) and `check_numbers.py` asserts it rounds to US$2.7bn. The US$1.0bn dairy figure is no longer used.

## Q10. Mexico lawsuits
193 of the 239 Lighthouse Reports cases are in Mexico. Only 48 cases have a parent group assigned.

## Final thesis check (29 Nov 2026)
Every number stated in Thesis Draft 7 was checked against the public data; all match. A few points for the author to consider:

1. **Top-five countries, “42% of the total”** (Part IV, by country). Türkiye, Egypt, Bangladesh, Serbia and Poland took US$2,531.2m. That is **42.1% of the money that can be placed in a single country**, but **39.3% of all Tier 1 money** (US$6,432.6m, which includes US$424.6m of regional deals). Consider “42% of the money that can be assigned to a country”. The site uses that wording.
2. **Deal counts include the two supply-chain deals.** Table 4.1 and Figure 4.1 counts (EIB 13, IDB Invest 10, 2022–25 50 deals, middle-income 110 deals) count all 153 Tier 1 deals, while the dollar totals are core money only (the 151 core deals). Consider a table note: “Deal counts include two supply-chain finance deals (US$135.3m), which are excluded from the dollar totals.”
3. **Bibliography placeholders.** EBRD, “Shareholders and Board of Governors”: “Accessed [date]” (also in footnote 66). IFC, “Coca-Cola İçecek”: “Accessed [date]”. Liu, “[first name]”. Republic of Türkiye, Presidential Decision: “[Add decision number and date.]”. The site’s bibliography omits the placeholders.
4. **Figures the thesis no longer reports.** The thesis does not give the 32.2% share without Yıldız, or the disclosure gap by lender (IFC 4.9, EBRD 20.4, EIB 3.7) and with parents (4.64). The site still shows them as supporting detail, clearly labelled. Please confirm you are happy with that, or say if they should come off.
5. **“One in seven” vs “22%”.** The abstract’s “one in seven dollars” is the name-based measure (1 ÷ 6.95 = 14%). The site also has a second measure, money to groups on the top-30 list once subsidiaries are traced (US$1,387.4m, 22%). These are different measures. The site leads with one in seven and labels the 22% as “counting parents”.
6. **Turkey case: “All of the nation’s 20 DFI deals came after the government levied a 25% Special Consumption Tax”.** This is true for the original 2002 cola tax. Against the 2017 widening, 16 deals (US$843.5m) came from 2017 and 13 (US$772.6m) from 2018. The thesis’s “13 deals worth $772.6 million” matches deals from 2018 onwards.
7. **Spelling.** The thesis uses “Turkey” and “Yildiz”; the site now uses “Turkey”, but keeps “Yıldız” and “Ülker” with Turkish characters in company names.

## Draft 8 check (30 Nov 2026)
Thesis Draft 8 (`~/Downloads/Thesis Draft-8.pdf`) was compared with Draft 7. Every new or changed number matches the public data.

- **New: 26.8% (Part VII).** “If Coca-Cola bottlers are graded on their own conduct … the flagged share falls to 26.8%.” Data: (US$2,754.2m − US$1,027.7m Coca-Cola system) ÷ US$6,432.6m = 26.8%. Asserted in `check_numbers.py`. The site now pairs 42.8% with 26.8% everywhere (e2e test updated), and the Act 5 toggle switches between “one Coca-Cola system” and “each bottler on its own”. The Yıldız check (32.2%) stays only as a site-only note in the ⓘ caveat.
- **Top five countries, now “39%”.** Matches 39.35% of all Tier 1 money (asserted). Item 1 above is resolved; the site now leads with 39% and gives the 42% (share of located money) second.
- **Resolved in Draft 8:** the “Accessed [date]” placeholders (all access dates removed; the site bibliography follows); Liu’s first name in footnote 21 (Xiao); the Nestlé wording.
- **Still open:**
  1. Bibliography still has “Liu, [first name], et al.” (footnote has Xiao Liu) and “Republic of Türkiye. Presidential Decision … [Add decision number and date.]”.
  2. Turkey: “All of the nation’s 20 DFI deals came after the government levied a 25% Special Consumption Tax” is true only against the 2002 cola tax (item 6 above).
  3. Deal-count table note (item 2 above): not added.
- **New typos in Draft 8:** abstract “do not follow. in No exclusion list” (stray “in”) and “binding regulation on FDI lending, showed” (DFI; stray comma); Methods “Coca-cola is the only exception” and “Therefore, they are therefore grouped”; Part VI “Any imprecise result, encourages”; Part VIII “hard to recognise of UPF funding” (“as UPF funding”); Appendix B MIGA link “application-proces” (missing “s”, link breaks; the site uses the working URL).

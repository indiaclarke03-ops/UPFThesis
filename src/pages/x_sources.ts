/**
 * Bibliography and data sources of the final thesis (Draft 7, 29 Nov 2026):
 * "Public Money, Corporate Power, and the Ultra-Processed Food Transition".
 * Placeholder text in the draft ("Accessed [date]", "[first name]",
 * "[Add decision number and date.]") is deliberately left out.
 */

export interface Source {
  author: string
  year: string
  title: string
  /** journal / publisher / series, already formatted (may contain volume and pages) */
  container?: string
  url?: string
  /** true when the title is a book or report (italic), false for an article or page (quoted) */
  book?: boolean
}

const doi = (d: string) => `https://doi.org/${d}`

export const BIBLIOGRAPHY: Source[] = [
  { author: 'Access to Nutrition Initiative', year: '2024', title: 'Global Access to Nutrition Index 2024', container: 'Utrecht: ATNi', book: true },
  { author: 'Access to Nutrition Initiative', year: '2026', title: 'Impact Investing Guide 2026: A Guide for Investors in Nutrition-Sensitive Investing', container: 'Utrecht: ATNi', book: true },
  { author: 'Baker, Phillip, and Sharon Friel', year: '2016', title: 'Food Systems Transformations, Ultra-Processed Food Markets and the Nutrition Transition in Asia', container: 'Globalization and Health 12: 80', url: doi('10.1186/s12992-016-0223-3') },
  { author: 'Baker, Phillip, et al.', year: '2025', title: 'Towards Unified Global Action on Ultra-Processed Foods: Understanding Commercial Determinants, Countering Corporate Power, and Mobilising a Public Health Response', container: 'Lancet 406: 2703–26', url: doi('10.1016/S0140-6736(25)01567-3') },
  { author: 'Baker, Phillip, et al.', year: '2020', title: 'Ultra-Processed Foods and the Nutrition Transition: Global, Regional and National Trends, Food Systems Transformations and Political Economy Drivers', container: 'Obesity Reviews 21 (12): e13126', url: doi('10.1111/obr.13126') },
  { author: 'Braesco, Véronique, Isabelle Souchon, Patrick Sauvant, Typhaine Haurogné, Matthieu Maillot, Catherine Féart, and Nicole Darmon', year: '2022', title: 'Ultra-Processed Foods: How Functional Is the NOVA System?', container: 'European Journal of Clinical Nutrition 76: 1245–53', url: doi('10.1038/s41430-022-01099-1') },
  { author: 'Carriedo, Angela, et al.', year: '2020', title: 'The Political Economy of Sugar-Sweetened Beverages Taxation in Latin America: Lessons from Mexico, Chile and Colombia', container: 'Preprint, Research Square', url: doi('10.21203/rs.3.rs-36858/v2') },
  { author: 'Carriedo, Angela, Mary Labbé, T. Alafia Samuels, and Kent Buse', year: '2026', title: 'Ultra-Processed Foods: Challenging Corporate Power and Promoting Local Food Systems to Reclaim Health', container: 'Globalization and Health 22: 49', url: doi('10.1186/s12992-026-01212-0') },
  { author: 'Carter, Patrick, Nicolas Van de Sijpe, and Raphael Calel', year: '2021', title: 'The Elusive Quest for Additionality', container: 'World Development 141: 105393', url: doi('10.1016/j.worlddev.2021.105393') },
  { author: 'Crosbie, Eric, Angela Carriedo, and Laura Schmidt', year: '2022', title: 'Hollow Threats: Transnational Food and Beverage Companies’ Use of International Agreements to Fight Front-of-Pack Nutrition Labeling in Mexico and Beyond', container: 'International Journal of Health Policy and Management 11 (6): 722–25', url: doi('10.34172/ijhpm.2020.146') },
  { author: 'Early Warning System', year: 'n.d.', title: 'EBRD-54466: Coca-Cola HBC Egypt', container: 'Accessed November 22, 2026', url: 'https://ews.rightsindevelopment.org/' },
  { author: 'European Bank for Reconstruction and Development', year: '2025', title: 'EBRD Backs Turkish Confectionery Producer in Accelerating Its Green Agenda', container: 'Press release, November 2025', url: 'https://www.ebrd.com' },
  { author: 'European Bank for Reconstruction and Development', year: '2023', title: 'EBRD Grants Loan to Support Sustainability at Turkish Snack Company Ulker', container: 'Press release, March 2023', url: 'https://www.ebrd.com/news/2023/ebrd-grants-loan-to-support-sustainability-at-turkish-snack-company-ulker.html' },
  { author: 'European Bank for Reconstruction and Development', year: '2024', title: 'EBRD Invests in Sustainability-Linked Eurobond for Türkiye’s Ulker', container: 'Press release', url: 'https://www.ebrd.com/news/2024/ebrd-invests-in-sustainabilitylinked-eurobond-for-trkiyes-ulker.html' },
  { author: 'European Bank for Reconstruction and Development', year: '2024', title: 'Environmental and Social Policy', container: 'London: EBRD', book: true },
  { author: 'European Bank for Reconstruction and Development', year: 'n.d.', title: 'History of the EBRD', container: 'Accessed November 29, 2026', url: 'https://www.ebrd.com/home/who-we-are/ebrd-history.html' },
  { author: 'European Bank for Reconstruction and Development', year: 'n.d.', title: 'Shareholders and Board of Governors', url: 'https://www.ebrd.com' },
  { author: 'European Investment Bank', year: 'n.d.', title: 'At a Glance', container: 'Accessed November 28, 2026', url: 'https://www.eib.org/en/about/at-a-glance/index.htm' },
  { author: 'Gabor, Daniela', year: '2021', title: 'The Wall Street Consensus', container: 'Development and Change 52 (3): 429–59', url: doi('10.1111/dech.12645') },
  { author: 'Garduño-Alanis, Adriana, Juan Carlos Salgado, Alejandra Contreras-Manzano, Tania C. Aburto, Luis A. Moreno-Aguilar, Shu Wen Ng, and Simón Barquera', year: '2026', title: 'Changes in Sales of Packaged Food and Beverages, Energy, and Nutrients after the Implementation of Front-of-Pack Warning Labels in Mexico', container: 'Social Science & Medicine 399: 119209', url: doi('10.1016/j.socscimed.2026.119209') },
  { author: 'Global Food Research Program, University of North Carolina at Chapel Hill', year: '2026', title: 'Sweetened Beverage and Food Tax Maps', container: 'March 2026', url: 'https://www.globalfoodresearchprogram.org' },
  { author: 'Hall, Kevin D., et al.', year: '2019', title: 'Ultra-Processed Diets Cause Excess Calorie Intake and Weight Gain: An Inpatient Randomized Controlled Trial of Ad Libitum Food Intake', container: 'Cell Metabolism 30 (1): 67–77', url: doi('10.1016/j.cmet.2019.05.008') },
  { author: 'Hawkes, Corinna', year: '2005', title: 'The Role of Foreign Direct Investment in the Nutrition Transition', container: 'Public Health Nutrition 8 (4): 357–65', url: doi('10.1079/PHN2004706') },
  { author: 'IDB Invest', year: 'n.d.', title: 'About Us', container: 'Accessed November 28, 2026', url: 'https://idbinvest.org/en/about-us' },
  { author: 'International Finance Corporation', year: '2012', title: 'Access to Information Policy', container: 'Washington, DC: IFC', book: true },
  { author: 'International Finance Corporation', year: '2026', title: 'Agribusiness', container: 'AIMM Sector Framework Brief. Washington, DC: IFC' },
  { author: 'International Finance Corporation', year: 'n.d.', title: 'Coca-Cola İçecek', container: 'Project 47931, Summary of Investment Information', url: 'https://disclosures.ifc.org/project-detail/SII/47931' },
  { author: 'International Finance Corporation', year: '2023', title: 'Guidance Note on Financial Intermediaries', container: 'Washington, DC: IFC', book: true },
  { author: 'International Finance Corporation', year: '2007', title: 'IFC Exclusion List (2007)', container: 'Accessed November 15, 2026', url: 'https://www.ifc.org/exclusionlist' },
  { author: 'International Finance Corporation', year: '2024', title: 'IFC Invests in Ülker Bisküvi to Build Resilience, Support Operations in Türkiye and Kazakhstan', container: 'Press release, April 16, 2024', url: 'https://www.ifc.org/en/pressroom/2024/ifc-invests-in-uelker-biskuevi-to-build-resilience-support-opera' },
  { author: 'International Finance Corporation', year: 'n.d.', title: 'Ülker Fin.', container: 'Project 48028, Summary of Investment Information. Accessed November 29, 2026', url: 'https://disclosures.ifc.org/project-detail/SII/48028' },
  { author: 'International Finance Corporation', year: 'n.d.', title: 'Who We Are', container: 'Accessed November 28, 2026', url: 'https://www.ifc.org/en/about' },
  { author: 'Jimoh, Hammed, et al.', year: '2025', title: 'Impact Investing for Nutrition: Principles for Action', container: 'Version 2. Utrecht: Access to Nutrition Initiative', book: true },
  { author: 'Kenny, Charles, Jared Kalow, and Vijaya Ramachandran', year: '2018', title: 'Inside the Portfolio of the International Finance Corporation: Does IFC Do Enough in Low-Income Countries?', container: 'CGD Policy Paper 115. Washington, DC: Center for Global Development' },
  { author: 'Lal, Pranay', year: '2012', title: 'Multilateral Development Banks and Socially Responsible Investments – the Case of Tobacco', container: 'Global Health Promotion 19 (4): 51–55', url: doi('10.1177/1757975912464246') },
  { author: 'Lane, Melissa M., et al.', year: '2024', title: 'Ultra-Processed Food Exposure and Adverse Health Outcomes: Umbrella Review of Epidemiological Meta-Analyses', container: 'BMJ 384: e077310', url: doi('10.1136/bmj-2023-077310') },
  { author: 'Liu, et al.', year: '2026', title: 'Ultra-Processed Food Consumption and Risk of Multiple Chronic Diseases among 8,819,894 Adults from 51 Prospective Cohorts: A Dose–Response Meta-Analysis', container: 'Family Medicine and Community Health 14: e003925' },
  { author: 'Martinez-Steele, Euridice, Neha Khandpur, Carolina Batis, Maira Bes-Rastrollo, Marialaura Bonaccio, Gustavo Cediel, Inge Huybrechts, et al.', year: '2023', title: 'Best Practices for Applying the Nova Food Classification System', container: 'Nature Food 4: 445–48', url: doi('10.1038/s43016-023-00779-w') },
  { author: 'Mialon, M., B. Swinburn, and G. Sacks', year: '2015', title: 'A Proposed Approach to Systematically Identify and Monitor the Corporate Political Activity of the Food Industry with Respect to Public Health Using Publicly Available Information', container: 'Obesity Reviews 16 (7): 519–30', url: doi('10.1111/obr.12289') },
  { author: 'Monteiro, C. A., J.-C. Moubarac, G. Cannon, S. W. Ng, and B. Popkin', year: '2013', title: 'Ultra-Processed Products Are Becoming Dominant in the Global Food System', container: 'Obesity Reviews 14, suppl. 2: 21–28', url: doi('10.1111/obr.12107') },
  { author: 'Monteiro, Carlos A.', year: '2009', title: 'Nutrition and Health: The Issue Is Not Food, nor Nutrients, so Much as Processing', container: 'Public Health Nutrition 12 (5): 729–31', url: doi('10.1017/S1368980009005291') },
  { author: 'Monteiro, Carlos A., et al.', year: '2025', title: 'Ultra-Processed Foods and Human Health: The Main Thesis and the Evidence', container: 'Lancet 406: 2667–84', url: doi('10.1016/S0140-6736(25)01565-X') },
  { author: 'Monteiro, Carlos A., et al.', year: '2019', title: 'Ultra-Processed Foods: What They Are and How to Identify Them', container: 'Public Health Nutrition 22 (5): 936–41', url: doi('10.1017/S1368980018003762') },
  { author: 'Monteiro, Carlos A., Phillip Baker, Camila Corvalan, and Barry M. Popkin', year: '2026', title: 'What Do Nova and the Ultraprocessed Food Concept Offer to Policymakers? From Updating Dietary Guidance to Regulatory Action and Advancing Sustainable Food System Transitions', container: 'American Journal of Public Health 116 (7): 932–39', url: doi('10.2105/AJPH.2026.308509') },
  { author: 'Moran, Alyssa J., Neha Khandpur, and Christina A. Roberto', year: '2026', title: 'Identifying Ultra-Processed Foods for Policy', container: 'Nature Medicine', url: doi('10.1038/s41591-025-04108-5') },
  { author: 'Office of the Compliance Advisor Ombudsman', year: '2012', title: 'CAO Audit of a Sample of IFC Investments in Third-Party Financial Intermediaries', container: 'C-I-R9-Y10-F135. Washington, DC: CAO', book: true },
  { author: 'Ojeda, Enai, Christian Torres, Ángela Carriedo, Mélissa Mialon, Niyati Parekh, and Emanuel Orozco', year: '2020', title: 'The Influence of the Sugar-Sweetened Beverage Industry on Public Policies in Mexico', container: 'International Journal of Public Health 65: 1037–44', url: doi('10.1007/s00038-020-01414-2') },
  { author: 'Oxfam', year: '2015', title: 'The Suffering of Others: The Human Cost of the International Finance Corporation’s Lending through Financial Intermediaries', container: 'Oxfam Issue Briefing. Oxford: Oxfam International', book: true },
  { author: 'Paraje, Guillermo, Daniela Montes de Oca, Juan Marcos Wlasiuk, Mario Canales, and Barry M. Popkin', year: '2022', title: 'Front-of-Pack Labeling in Chile: Effects on Employment, Real Wages, and Firms’ Profits after Three Years of Its Implementation', container: 'Nutrients 14 (2): 295', url: doi('10.3390/nu14020295') },
  { author: 'Pedroza-Tobias, Andrea, Eric Crosbie, Melissa Mialon, Angela Carriedo, and Laura A. Schmidt', year: '2021', title: 'Food and Beverage Industry Interference in Science and Policy: Efforts to Block Soda Tax Implementation in Mexico and Prevent International Diffusion', container: 'BMJ Global Health 6: e005662', url: doi('10.1136/bmjgh-2021-005662') },
  { author: 'Publish What You Fund', year: '2023', title: 'DFI Transparency Index 2023', container: 'London: Publish What You Fund', book: true },
  { author: 'Republic of Türkiye', year: '2020', title: 'Presidential Decision amending Special Consumption Tax (ÖTV) rates', container: 'Resmî Gazete, March 2020' },
  { author: 'Reyes, Marcela, et al.', year: '2020', title: 'Changes in the Amount of Nutrient of Packaged Foods and Beverages after the Initial Implementation of the Chilean Law of Food Labelling and Advertising: A Nonexperimental Prospective Study', container: 'PLOS Medicine 17 (7): e1003220', url: doi('10.1371/journal.pmed.1003220') },
  { author: 'Savoy, Conor M., Paddy Carter, and Alberto Lemma', year: '2016', title: 'Development Finance Institutions Come of Age: Policy Engagement, Impact, and New Directions', container: 'Washington, DC: Center for Strategic and International Studies', book: true },
  { author: 'Scrinis, Gyorgy, et al.', year: '2025', title: 'Policies to Halt and Reverse the Rise in Ultra-Processed Food Production, Marketing, and Consumption', container: 'Lancet 406: 2685–2702', url: doi('10.1016/S0140-6736(25)01566-1') },
  { author: 'Slater, Scott, Mark Lawrence, Benjamin Wood, Paulo Serodio, and Phillip Baker', year: '2024', title: 'Corporate Interest Groups and Their Implications for Global Food Governance: Mapping and Analysing the Global Corporate Influence Network of the Transnational Ultra-Processed Food Industry', container: 'Globalization and Health 20: 16', url: doi('10.1186/s12992-024-01020-4') },
  { author: 'Taillie, Lindsey Smith, Marcela Reyes, M. Arantxa Colchero, Barry Popkin, and Camila Corvalán', year: '2020', title: 'An Evaluation of Chile’s Law of Food Labeling and Advertising on Sugar-Sweetened Beverage Purchases from 2015 to 2017: A Before-and-After Study', container: 'PLOS Medicine 17 (2): e1003015', url: doi('10.1371/journal.pmed.1003015') },
  { author: 'urgewald', year: '2024', title: 'Trading with Our Future: IFC Trade Finance Commitments for Fossil Fuels', container: 'Sassenberg: urgewald', book: true },
  { author: 'White, Mariel, and Simon Barquera', year: '2020', title: 'Mexico Adopts Food Warning Labels, Why Now?', container: 'Health Systems & Reform 6 (1): e1752063', url: doi('10.1080/23288604.2020.1752063') },
  { author: 'Wood, Benjamin, Owain Williams, Vijaya Nagarajan, and Gary Sacks', year: '2021', title: 'Market Strategies Used by Processed Food Manufacturers to Increase and Consolidate Their Power: A Systematic Review and Document Analysis', container: 'Globalization and Health 17: 17', url: doi('10.1186/s12992-021-00667-7') },
  { author: 'World Bank', year: '1999', title: 'Curbing the Epidemic: Governments and the Economics of Tobacco Control', container: 'Washington, DC: World Bank', book: true },
  { author: 'World Bank', year: '1991', title: 'Policy on Tobacco', container: 'R91-225. Washington, DC: World Bank', book: true },
  { author: 'World Cancer Research Fund International', year: 'n.d.', title: 'NOURISHING Policy Database', container: 'Accessed November 15, 2026', url: 'https://policydatabase.wcrf.org' },
  { author: 'World Health Organization', year: '2017', title: 'Safeguarding against Possible Conflicts of Interest in Nutrition Programmes: Draft Approach for the Prevention and Management of Conflicts of Interest in the Policy Development and Implementation of Nutrition Programmes at Country Level', container: 'Report by the Director-General, EB142/23. Geneva: WHO', book: true },
]

/** Appendix B of the thesis: where the data came from. */
export const DATA_SOURCES: { group: string; items: { name: string; what: string; url?: string }[] }[] = [
  {
    group: 'Public lending data',
    items: [
      { name: 'IFC projects', what: 'Project list and disclosure pages from the IFC Investment Services Projects Database, filtered to food and beverage industries.', url: 'https://disclosures.ifc.org/' },
      { name: 'EBRD projects', what: 'Food and agribusiness deals from the EBRD projects overview database.', url: 'https://www.ebrd.com/home/what-we-do/projects.html' },
      { name: 'EIB projects', what: 'Food-related manufacturing projects from the full EIB project list; each deal has an EIB project page.', url: 'https://www.eib.org/en/projects/' },
      { name: 'IDB Invest projects', what: 'Food projects from the IDB Invest IATI activity file; each deal has an IDB Invest project page.', url: 'https://idbinvest.org/en/projects' },
    ],
  },
  {
    group: 'Company shares and market size',
    items: [
      { name: 'Euromonitor Passport', what: 'Accessed through NYU’s licence: market sizes and company shares for NOVA 4 products. Licensed, so no Euromonitor values appear on this site.' },
    ],
  },
  {
    group: 'Exclusion lists',
    items: [
      { name: 'IFC Exclusion List', what: 'IFC', url: 'https://www.ifc.org/content/dam/ifc/doc/mgrt-pub/ifc-exclusion-list.pdf' },
      { name: 'EBRD Environmental and Social Exclusion List', what: 'EBRD (screening procedures)', url: 'https://www.ebrd.com/content/dam/ebrd_dxp/assets/pdfs/financial-institution/sustainable-finance/environmental-and-social-risk-management/portfolio/PR9-ESMS-Policies-and-procedures--screening.pdf' },
      { name: 'EBRD Environmental and Social Policy 2024', what: 'EBRD', url: 'https://www.ebrd.com/content/dam/ebrd_dxp/assets/pdfs/environment---sustainability/environmental-and-social-policy-esp/esp-2024/EBRD-Environmental-and-Social-Policy-2024-high-res.pdf' },
      { name: 'EIB Group Excluded Activities', what: 'EIB', url: 'https://www.eib.org/en/publications/20250132-eib-group-excluded-activities' },
      { name: 'IDB Invest Environmental and Social Exclusion List', what: 'IDB Invest', url: 'https://www.idbinvest.org' },
      { name: 'EDFI Exclusion List', what: 'Association of European Development Finance Institutions', url: 'https://impactfund.dk/wp-content/uploads/2021/09/edfi-exclusion-list.pdf' },
      { name: 'ADB Prohibited Investment Activities List', what: 'Asian Development Bank', url: 'https://www.adb.org/sites/default/files/institutional-document/908561/esf-prohibited-investment-activities-list-draft.pdf' },
      { name: 'AIIB Environmental and Social Exclusion List', what: 'Asian Infrastructure Investment Bank', url: 'https://www.aiib.org/en/policies-strategies/_download/environment-framework/AIIB-Environmental-and-Social-Framework_ESF-June-2024.pdf' },
      { name: 'AFD Group Exclusion List', what: 'Agence Française de Développement', url: 'https://www.afd.fr/en/ressources/afd-group-exclusion-list' },
      { name: 'AfDB Integrated Safeguards System', what: 'African Development Bank Group', url: 'https://www.afdb.org/en/documents/african-development-bank-groups-integrated-safeguards-system-2023' },
      { name: 'MIGA Exclusion List', what: 'Multilateral Investment Guarantee Agency', url: 'https://www.miga.org/application-process' },
    ],
  },
  {
    group: 'National regulation',
    items: [
      { name: 'Front-of-package warning labels', what: 'Global Food Research Program (UNC)', url: 'https://www.globalfoodresearchprogram.org/' },
      { name: 'Food and beverage taxes', what: 'Global Food Research Program (UNC)', url: 'https://www.globalfoodresearchprogram.org/' },
      { name: 'Trans-fat limits', what: 'WHO Global Health Observatory', url: 'https://www.who.int/data/gho' },
      { name: 'Restrictions on marketing to children', what: 'NOURISHING policy database (WCRF)', url: 'https://policydatabase.wcrf.org/' },
    ],
  },
  {
    group: 'Country-level data',
    items: [
      { name: 'Income group', what: 'World Bank income group in each year, 2010–2025', url: 'https://datahelpdesk.worldbank.org/knowledgebase/articles/906519' },
      { name: 'Population and GDP', what: 'World Development Indicators: population, GDP per person, US GDP deflator', url: 'https://databank.worldbank.org/source/world-development-indicators' },
      { name: 'Exchange rates', what: 'ECB euro reference rates', url: 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html' },
    ],
  },
]

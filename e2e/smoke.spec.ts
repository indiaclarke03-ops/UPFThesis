import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const ROUTES = ['#/', '#/explore', '#/country/TUR', '#/firm/coca-cola-system', '#/methods', '#/scenarios']

for (const r of ROUTES) {
  test(`route ${r} renders without errors and has no serious axe issues`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(String(e)))
    await page.goto(r)
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(800)
    expect(errors).toEqual([])
    const res = await new AxeBuilder({ page }).analyze()
    const serious = res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
    expect(serious.map((v) => `${v.id}: ${v.help}`)).toEqual([])
  })
}

test('42.8% never appears without 26.8%', async ({ page }) => {
  for (const r of ['#/', '#/methods']) {
    await page.goto(r)
    await page.waitForLoadState('networkidle')
    const text = await page.evaluate(() => document.body.innerText)
    if (text.includes('42.8%')) expect(text).toContain('26.8%')
  }
})

test('no percentage effect for the DiD', async ({ page }) => {
  await page.goto('#/')
  await page.waitForLoadState('networkidle')
  const text = await page.evaluate(() => document.body.innerText)
  expect(text).not.toMatch(/proves/i)
})

test('story reflects the final thesis', async ({ page }) => {
  await page.goto('#/')
  await page.waitForLoadState('networkidle')
  const text = await page.evaluate(() => document.body.innerText)
  expect(text).toContain('Public Money, Corporate Power, and the Ultra-Processed Food Transition')
  expect(text).not.toMatch(/\bHypothesis \d|κ /)
})

test('loop hub zooms into a part and back out', async ({ page }) => {
  await page.goto('#/')
  await page.waitForLoadState('networkidle')
  await expect(page.locator('#loop')).toBeVisible()
  await expect(page.locator('section.act')).toHaveCount(0)
  await page.locator('.hub-node', { hasText: 'Governments regulate' }).click()
  await expect(page.locator('#chap-title')).toHaveText('Governments regulate')
  await expect(page.locator('#act-4')).toBeVisible()
  await page.locator('.chap-end').getByRole('button', { name: /Next/ }).click()
  await expect(page.locator('#chap-title')).toHaveText('Industry pushes back')
  await expect(page.locator('#act-5')).toBeAttached()
  await page.locator('.hub-dock').click()
  await expect(page.locator('#loop')).toBeVisible()
  await expect(page.locator('section.act')).toHaveCount(0)
})

test('deep links open the chapter holding the act', async ({ page }) => {
  await page.goto('#/#act-3')
  await page.waitForLoadState('networkidle')
  await expect(page.locator('#chap-title')).toHaveText('Lending continues')
  await expect(page.locator('#act-3')).toBeAttached()
})

test('read-all shows every act in order', async ({ page }) => {
  await page.goto('#/')
  await page.waitForLoadState('networkidle')
  await page.getByRole('button', { name: /read the whole story/i }).click()
  for (const n of [1, 2, 3, 4, 5, 6, 7]) await expect(page.locator(`#act-${n}`)).toBeAttached()
})

test('explorer map: clicking a deal opens its details', async ({ page }) => {
  await page.goto('#/explore')
  await page.waitForLoadState('networkidle')
  await page.locator('.dm').scrollIntoViewIfNeeded()
  const dots = page.locator('.dm-map circle[role=button]')
  await expect(dots).toHaveCount(153)
  await expect(page.locator('.dm-head')).toContainText('US$6,432.6m')
  await dots.first().focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('.dm-panel')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.dm-panel')).toHaveCount(0)
})

test('explorer: asking shows the answer and its chart on the first screen', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('#/explore')
  await page.waitForLoadState('networkidle')
  await expect(page.locator('.asks-ex')).toHaveCount(0)
  await page.locator('.asks-input').fill('how much did the ebrd lend in 2019')
  await page.locator('.asks-input').press('Enter')
  await expect(page.locator('.board-answer')).toContainText('EBRD')
  await expect(page.locator('.board-tab[aria-selected=true]')).toHaveText('Over time')
  const bottom = await page.evaluate(() => document.querySelector('.board')!.getBoundingClientRect().bottom)
  expect(bottom).toBeLessThanOrEqual(720)
  expect(await page.evaluate(() => scrollY)).toBe(0)
})

test('present: every section renders, passes axe, and keeps the guardrails', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto('#/present')
  await page.waitForLoadState('networkidle')
  for (const s of ['title', 'question', 'gap', 'design', 'loop', 'lenders', 'firms', 'regulate', 'push', 'again', 'centre', 'close']) {
    await page.locator(`#p-${s}`).scrollIntoViewIfNeeded()
    await page.waitForTimeout(1800) // let entrance animations finish before checking contrast
    await expect(page.locator(`#p-${s} [data-slide-h]`)).toBeVisible()
    // readable from a projector: nothing under 26px on the 900px grid (body text is 30px = 18pt), nothing spilling out
    const check = () => page.locator(`#p-${s} .ps-canvas`).evaluate((root) => {
      const out: string[] = []
      const box = root.getBoundingClientRect()
      const k = box.width / 1600
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      while (walk.nextNode()) {
        const text = walk.currentNode.textContent!.trim()
        const el = walk.currentNode.parentElement!
        if (!text || el.closest('.sr-only')) continue
        const size = parseFloat(getComputedStyle(el).fontSize)
        if (size < 26) out.push(`small (${size}px): ${text}`)
        const range = document.createRange()
        range.selectNodeContents(walk.currentNode)
        const r = range.getBoundingClientRect()
        if (r.left < box.left + 20 * k || r.right > box.right - 20 * k || r.top < box.top + 10 * k || r.bottom > box.bottom - 10 * k) out.push(`outside the section: ${text}`)
      }
      return out
    })
    expect(await check(), s).toEqual([])
    // findings open on a first look; the button reveals the rest
    const show = page.locator(`#p-${s} .pv-show`)
    expect(await show.count(), s).toBe(['lenders', 'firms', 'regulate', 'push', 'again'].includes(s) ? 1 : 0)
    if (await show.count()) {
      const before = await page.locator(`#p-${s} [data-slide-h]`).innerText()
      await show.click()
      await page.waitForTimeout(2200)
      expect(await page.locator(`#p-${s} [data-slide-h]`).innerText()).not.toBe(before)
      expect(await check(), `${s} revealed`).toEqual([])
    }
  }
  const res = await new AxeBuilder({ page }).analyze()
  const serious = res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
  expect(serious.map((v) => `${v.id}: ${v.help}`)).toEqual([])
  const text = await page.evaluate(() => document.body.innerText)
  expect(await page.locator('#p-push').innerText()).toMatch(/43% of the money[\s\S]*26\.8%/)
  expect(text).not.toMatch(/proves/i)
  expect(errors).toEqual([])
})

test('present: a loop part scrolls to its section and back to the loop', async ({ page }) => {
  await page.goto('#/present/loop')
  await page.waitForLoadState('networkidle')
  const loop = page.locator('#p-loop')
  await expect(loop.getByRole('heading', { name: /reinforcing loop/i })).toBeInViewport()
  await page.waitForTimeout(1000) // let the deep-link jump settle
  await loop.getByRole('button', { name: /Governments regulate/ }).click()
  await expect(page.locator('#p-regulate [data-slide-h]')).toBeInViewport({ ratio: 0.99 })
  await page.keyboard.press('ArrowRight') // reveals the result before moving on
  await expect(page.getByRole('img', { name: /95% CI −0\.69 to \+3\.13.*p = 0\.21/ })).toBeVisible()
  await page.locator('#p-regulate').getByRole('button', { name: /Back to the loop/i }).click()
  await expect(loop.getByRole('heading', { name: /reinforcing loop/i })).toBeInViewport()
  // → steps to the next section
  await page.waitForTimeout(800)
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('#p-lenders [data-slide-h]')).toBeInViewport({ ratio: 0.99 })
})

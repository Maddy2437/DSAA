import { expect, test } from '@playwright/test'
import { examples } from '../src/utils/examples'
import { solution, approach } from './sample'

test('Editor, search preferences, expansion, help and missing-key errors', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'How it works' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Generate Solutions' }).click()
  await expect(page.getByRole('alert')).toContainText('5 characters')
  for (const item of examples) {
    const button = page.getByRole('button', { name: item.name, exact: true })
    if (!(await button.count())) await page.getByLabel('Show more examples').click()
    await button.click()
    await expect(page.locator('#problem')).toHaveValue(item.problem)
  }
  await page.getByLabel('Expand editor').click()
  await page.keyboard.press('Escape')
  await expect(page.getByLabel('Expand editor')).toBeVisible()
  await page.getByLabel('Programming language').selectOption('Python')
  await page.getByText('Web search').click()
  await expect(page.getByText('Web search')).toHaveAttribute('aria-pressed', 'false')
  await page.getByText('Add context').click()
  await page.getByLabel('Additional context').fill('Explain why greedy fails')
  await page.keyboard.press('Control+Enter')
  await expect(page.getByRole('alert')).toContainText('OPENAI_API_KEY')
})

for (const width of [390, 1440]) {
  test('Render lesson, navigate, compare, and reopen history at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.route('**/api/solutions', (route) =>
      route.fulfill({
        json: {
          ...solution,
          approaches: [{ ...approach, tier: 'Brute Force', name: 'Linear scan' }, approach],
          research: 'used',
          sources: [{ title: 'Reference', url: 'https://cp-algorithms.com/' }],
        },
      }),
    )
    await page.goto('/')
    await page.getByText('Binary Search', { exact: true }).click()
    await page.getByRole('button', { name: 'Generate Solutions' }).click()
    await expect(page.getByRole('tab')).toHaveCount(2)
    await page.getByRole('tab', { name: 'Brute Force' }).press('ArrowRight')
    await expect(page.getByRole('heading', { name: approach.name })).toBeVisible()
    for (const name of [
      'Intuition',
      'Algorithm',
      'C++ implementation',
      'Line-by-line code explanation',
      'Dry run',
      'Complexity analysis',
      'Edge cases',
    ]) {
      await expect(page.locator('summary', { hasText: name })).toBeVisible()
    }
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.getByRole('button', { name: 'Copy code' }).click()
    await expect(page.getByText('Copied')).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      approach.lines.map((l) => l.code).join('\n'),
    )
    await page.getByText('Line-by-line code explanation').click()
    await expect(page.locator('.walkthrough')).toHaveCount(approach.lines.length)
    await expect(page.locator('pre .token.keyword').first()).toBeVisible()
    await expect(page.locator('.complexity .katex').first()).toBeVisible()
    await expect(page.locator('tbody tr')).toHaveCount(2)
    await expect(page.getByRole('link', { name: 'Reference' })).toHaveAttribute(
      'href',
      'https://cp-algorithms.com/',
    )
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    )
    await page.getByText('Edit problem').click()
    await expect(page.locator('#problem')).toHaveValue(examples[2].problem)
    await page.getByRole('button', { name: 'History', exact: true }).click()
    await page.getByText('Binary Search · C++').click()
    await expect(page.getByRole('tablist')).toBeVisible()
    expect(errors).toEqual([])
  })
}
test('Cancel stops an in-flight request without showing an error', async ({ page }) => {
  let requests = 0
  await page.route('**/api/solutions', async (route) => {
    requests++
    await new Promise((r) => setTimeout(r, 2000))
    await route.abort()
  })
  await page.goto('/')
  await page.getByText('Two Sum', { exact: true }).click()
  await page.getByRole('button', { name: 'Generate Solutions' }).click()
  await page.getByText('Cancel generation').click()
  await expect(page.getByRole('button', { name: 'Generate Solutions' })).toBeEnabled()
  await expect(page.getByRole('alert')).toHaveCount(0)
  expect(requests).toBe(1)
})

import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const tools = [
  'JSON Formatter',
  'JWT Decoder',
  'Base64 Converter',
  'Regex Tester',
  'Hash Generator',
  'UUID Generator',
  'Timestamp Converter',
  'Color Converter',
  'Text Diff',
  'URL Encoder',
]

for (const name of tools) {
  test(`${name} accessibility audit`, async ({ page }, testInfo) => {
    await page.goto('./')

    await page.getByRole('button', {
      name: new RegExp('\\b' + name + '\\b', 'i'),
    }).click()

    await expect(
      page.getByRole('heading', {
        name,
        exact: true,
      })
    ).toBeVisible()

    await page.evaluate(() => document.fonts.ready)

    const results = await new AxeBuilder({ page })
      .withTags([
        'wcag2a',
        'wcag2aa',
        'wcag21a',
        'wcag21aa',
      ])
      .analyze()

    await testInfo.attach('axe-tool.json', {
      body: JSON.stringify(results.violations, null, 2),
      contentType: 'application/json',
    })

    expect(
      results.violations.map(violation => ({
        id: violation.id,
        impact: violation.impact,
        nodes: violation.nodes.map(node => ({
          target: node.target,
          failureSummary: node.failureSummary,
        })),
      }))
    ).toEqual([])
  })
}

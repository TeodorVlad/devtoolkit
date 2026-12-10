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

test.beforeEach(async ({ page }) => {
  await page.goto('./')
})

test('dashboard renders all ten tools', async ({ page }) => {
  await expect(page.locator('.tool-card')).toHaveCount(10)

  for (const name of tools) {
    await expect(
      page.getByRole('button', { name: new RegExp('\\b' + name + '\\b', 'i') })
    ).toBeVisible()
  }
})

test('search filters available tools', async ({ page }) => {
  await page.getByRole('textbox', {
    name: 'Search developer tools',
  }).fill('JSON Formatter')

  await expect(page.locator('.tool-card')).toHaveCount(1)

  await expect(
    page.getByRole('button', {
      name: /\bJSON Formatter\b/i,
    })
  ).toBeVisible()
})

test('category navigation filters tools', async ({ page }) => {
  await page.getByRole('navigation', {
    name: 'Tool categories',
  }).getByRole('button', {
    name: 'Security',
    exact: true,
  }).click()

  await expect(page.locator('.tool-card')).toHaveCount(2)
})

test('empty search can be reset', async ({ page }) => {
  await page.getByRole('textbox', {
    name: 'Search developer tools',
  }).fill('nonexistent-tool-12345')

  await expect(
    page.getByText('No tools found')
  ).toBeVisible()

  await page.getByRole('button', {
    name: 'Clear filters',
  }).click()

  await expect(page.locator('.tool-card')).toHaveCount(10)
})

test('keyboard navigation opens a tool', async ({ page }) => {
  const card = page.getByRole('button', {
    name: /\bJSON Formatter\b/i,
  })

  await card.focus()
  await page.keyboard.press('Enter')

  await expect(
    page.getByRole('heading', {
      name: 'JSON Formatter',
      exact: true,
    })
  ).toBeVisible()
})

test('skip link is keyboard accessible', async ({ page }) => {
  await page.locator('.skip-link').waitFor({ state: 'attached' })
  await page.keyboard.press('Tab')

  await expect(
    page.getByRole('link', {
      name: 'Skip to main content',
    })
  ).toBeFocused()

  await page.keyboard.press('Enter')

  await expect(page.locator('#main-content')).toBeFocused()
})

for (const name of tools) {
  test(`opens ${name} without runtime errors`, async ({ page }) => {
    const errors: string[] = []

    page.on('pageerror', error => {
      errors.push(error.message)
    })

    await page.getByRole('button', {
      name: new RegExp('\\b' + name + '\\b', 'i'),
    }).click()

    await expect(
      page.getByRole('heading', {
        name,
        exact: true,
      })
    ).toBeVisible()

    await expect(
      page.getByRole('button', {
        name: /back to tools/i,
      })
    ).toBeVisible()

    expect(errors).toEqual([])

    await page.getByRole('button', {
      name: /back to tools/i,
    }).click()

    await expect(page.locator('.tool-card')).toHaveCount(10)
  })
}

test('Text Diff compares real browser input', async ({ page }) => {
  await page.getByRole('button', {
    name: /\bText Diff\b/i,
  }).click()

  await page.getByRole('textbox', {
    name: 'Original text',
    exact: true,
  }).fill('hello\nworld')

  await page.getByRole('textbox', {
    name: 'Modified text',
    exact: true,
  }).fill('hello\nDevToolkit')

  await page.getByRole('button', {
    name: 'Compare texts',
  }).click()

  await expect(
    page.getByRole('heading', {
      name: 'Comparison results',
    })
  ).toBeVisible()

  await expect(
    page.getByRole('progressbar', {
      name: 'Text similarity',
    })
  ).toHaveAttribute('aria-valuenow', '50')
})

test('dashboard works at mobile viewport', async ({ page }) => {
  await page.setViewportSize({
    width: 390,
    height: 844,
  })

  await expect(
    page.getByRole('heading', {
      level: 1,
    })
  ).toBeVisible()

  await page.getByRole('button', {
    name: /\bJSON Formatter\b/i,
  }).click()

  await expect(
    page.getByRole('heading', {
      name: 'JSON Formatter',
      exact: true,
    })
  ).toBeVisible()
})

test('dashboard does not request external fonts', async ({ page }) => {
  const requests: string[] = []

  page.on('request', request => {
    if (/fonts\.googleapis\.com|fonts\.gstatic\.com/.test(request.url())) {
      requests.push(request.url())
    }
  })

  await page.reload()
  await page.evaluate(() => document.fonts.ready)

  expect(requests).toEqual([])
})

test('dashboard accessibility audit', async ({ page }, testInfo) => {
  const results = await new AxeBuilder({ page })
    .withTags([
      'wcag2a',
      'wcag2aa',
      'wcag21a',
      'wcag21aa',
    ])
    .analyze()

  await testInfo.attach('axe-dashboard.json', {
    body: JSON.stringify(results.violations, null, 2),
    contentType: 'application/json',
  })

  expect(
    results.violations.map(violation => ({
      id: violation.id,
      impact: violation.impact,
      description: violation.description,
      nodes: violation.nodes.map(node => ({
        target: node.target,
        html: node.html,
        failureSummary: node.failureSummary,
      })),
    }))
  ).toEqual([])
})

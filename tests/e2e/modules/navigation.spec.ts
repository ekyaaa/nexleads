import { test, expect } from '../fixtures/test-base'

test.describe('Module: Navigation & Routing', () => {
  test('navigates through sidebar items and updates URL correctly', async ({
    page,
  }) => {
    await page.goto('/')

    // Default route lands on Executive Campaign Dashboard
    await expect(
      page.getByRole('heading', { name: 'Executive Campaign Dashboard' })
    ).toBeVisible()

    // 1. Navigate to Campaign Builder
    await page.getByRole('button', { name: 'Campaign Builder' }).click()
    await expect(page).toHaveURL(/.*(\/campaigns\/cikarang-precision|\/campaign)/)
    await expect(
      page.getByRole('heading', { name: 'Campaign Builder & ICP Definition' })
    ).toBeVisible()

    // 2. Navigate to Lead Explorer
    await page.getByRole('button', { name: 'Lead Explorer' }).click()
    await expect(page).toHaveURL(/.*\/leads/)
    await expect(
      page.getByRole('heading', { name: 'Lead Explorer — Target Manufaktur' })
    ).toBeVisible()

    // 3. Verify /contacts redirects automatically to /leads
    await page.goto('/campaigns/cikarang-precision/contacts')
    await expect(page).toHaveURL(/.*\/leads/)

    // 4. Navigate to Outreach Studio
    await page.getByRole('button', { name: 'Outreach Studio', exact: true }).click()
    await expect(page).toHaveURL(/.*\/outreach/)
    await expect(
      page.getByRole('heading', { name: 'Outreach Studio & Approval Gating' })
    ).toBeVisible()

    // 5. Verify /sales?tab=inbox redirects to Executive Campaign Dashboard
    await page.goto('/campaigns/cikarang-precision/sales?tab=inbox')
    await expect(page).toHaveURL(/.*(\/campaigns\/cikarang-precision\/sales|\/sales)/)
    await expect(
      page.getByRole('heading', { name: 'Executive Campaign Dashboard' })
    ).toBeVisible()
  })

  test('supports browser Back and Forward navigation (popstate)', async ({
    page,
  }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Campaign Builder' }).click()
    await expect(page).toHaveURL(/.*(\/campaigns\/cikarang-precision|\/campaign)/)

    await page.getByRole('button', { name: 'Lead Explorer' }).click()
    await expect(page).toHaveURL(/.*\/leads/)

    // Browser Back
    await page.goBack()
    await expect(page).toHaveURL(/.*(\/campaigns\/cikarang-precision|\/campaign)/)
    await expect(
      page.getByRole('heading', { name: 'Campaign Builder & ICP Definition' })
    ).toBeVisible()

    // Browser Forward
    await page.goForward()
    await expect(page).toHaveURL(/.*\/leads/)
    await expect(
      page.getByRole('heading', { name: 'Lead Explorer — Target Manufaktur' })
    ).toBeVisible()
  })

  test('preserves direct canonical URL navigation on page refresh', async ({
    page,
  }) => {
    await page.goto('/campaigns/cikarang-precision/leads')
    await expect(
      page.getByRole('heading', { name: 'Lead Explorer — Target Manufaktur' })
    ).toBeVisible()

    // Refresh page
    await page.reload()
    await expect(page).toHaveURL(/.*\/leads/)
    await expect(
      page.getByRole('heading', { name: 'Lead Explorer — Target Manufaktur' })
    ).toBeVisible()
  })

  test('preserves direct canonical URL navigation to worker detail on refresh', async ({
    page,
  }) => {
    await page.goto('/campaigns/cikarang-precision/worker')
    await expect(page).toHaveURL(/.*\/worker/)
    await expect(
      page.getByRole('heading', { name: /Worker Discovery:/ })
    ).toBeVisible()

    // Refresh page
    await page.reload()
    await expect(page).toHaveURL(/.*\/worker/)
    await expect(
      page.getByRole('heading', { name: /Worker Discovery:/ })
    ).toBeVisible()
  })
})

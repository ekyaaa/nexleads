import { test, expect } from '../fixtures/test-base'

test.describe('Module: Navigation & Routing (5 Sidebar Pages)', () => {
  test('navigates across all 5 sidebar destinations and updates URLs cleanly', async ({
    page,
  }) => {
    await page.goto('/')

    await expect(
      page.getByRole('heading', { name: 'Dashboard Pipeline & Workflow' })
    ).toBeVisible()

    // 1. Products
    await page.getByRole('button', { name: 'Products', exact: true }).click()
    await expect(page).toHaveURL(/.*\/products/)
    await expect(
      page.getByRole('heading', { name: 'Katalog Produk', exact: true })
    ).toBeVisible()

    // 2. Campaign Builder
    await page.getByRole('button', { name: 'Campaign Builder', exact: true }).click()
    await expect(page).toHaveURL(/.*\/campaign/)
    await expect(
      page.getByRole('heading', { name: 'Campaign Builder & ICP Definition' })
    ).toBeVisible()

    // 3. Sales Inbox
    await page.getByRole('button', { name: 'Sales Inbox', exact: true }).click()
    await expect(page).toHaveURL(/.*\/inbox/)
    await expect(
      page.getByRole('heading', { name: 'Sales Inbox & Percakapan Leads' })
    ).toBeVisible()

    // 4. Settings
    await page.getByRole('button', { name: 'Settings', exact: true }).click()
    await expect(page).toHaveURL(/.*\/settings/)
    await expect(
      page.getByRole('heading', { name: 'Settings & API Configuration' })
    ).toBeVisible()

    // 5. Overview
    await page.getByRole('button', { name: 'Overview', exact: true }).click()
    await expect(page).toHaveURL(/.*\/dashboard/)
    await expect(
      page.getByRole('heading', { name: 'Dashboard Pipeline & Workflow' })
    ).toBeVisible()
  })

  test('redirects removed legacy/hidden paths back to /dashboard', async ({
    page,
  }) => {
    for (const removedPath of [
      '/leads',
      '/outreach',
      '/worker',
      '/contacts',
      '/companies/comp-01',
    ]) {
      await page.goto(removedPath)
      await expect(page).toHaveURL(/.*\/dashboard/)
      await expect(
        page.getByRole('heading', { name: 'Dashboard Pipeline & Workflow' })
      ).toBeVisible()
    }
  })

  test('supports browser Back and Forward navigation (popstate)', async ({
    page,
  }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Campaign Builder', exact: true }).click()
    await expect(page).toHaveURL(/.*\/campaign/)

    await page.getByRole('button', { name: 'Settings', exact: true }).click()
    await expect(page).toHaveURL(/.*\/settings/)

    await page.goBack()
    await expect(page).toHaveURL(/.*\/campaign/)
    await expect(
      page.getByRole('heading', { name: 'Campaign Builder & ICP Definition' })
    ).toBeVisible()

    await page.goForward()
    await expect(page).toHaveURL(/.*\/settings/)
    await expect(
      page.getByRole('heading', { name: 'Settings & API Configuration' })
    ).toBeVisible()
  })
})

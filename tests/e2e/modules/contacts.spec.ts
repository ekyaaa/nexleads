import { test, expect } from '../fixtures/test-base'

test.describe('Module: Contact Finder & Eligibility', () => {
  test('redirects standalone /contacts URL directly to leads', async ({ page }) => {
    await page.goto('/campaigns/cikarang-precision/contacts')
    await expect(page).toHaveURL(/.*\/leads/)
    await expect(
      page.getByRole('heading', { name: 'Lead Explorer — Target Manufaktur' })
    ).toBeVisible()
  })

  test('displays company decision makers, identified status, and channel eligibility on company dossier', async ({
    page,
  }) => {
    await page.goto('/campaigns/cikarang-precision/companies/comp-01')
    await expect(page.getByText('Daftar Kontak Decision Maker')).toBeVisible()

    // 1. Identified person
    await expect(page.getByText('Bambang Sudiro').first()).toBeVisible()
    await expect(page.getByText('Identified').first()).toBeVisible()

    // 2. Role-only lead
    await expect(page.getByText('Role Only').first()).toBeVisible()

    // 3. Verify WA Eligible chip
    await expect(page.getByText('WA Eligible').first()).toBeVisible()

    // 4. Prepare Outreach button enabled for eligible contact
    const prepareBtn = page.getByRole('button', { name: /Prepare Outreach/ }).first()
    await expect(prepareBtn).toBeEnabled()
  })
})

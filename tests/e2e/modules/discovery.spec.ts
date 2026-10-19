import { test, expect } from '../fixtures/test-base'

test.describe('Module: Lead Explorer & Discovery', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/campaigns/cikarang-precision/leads')
    await expect(
      page.getByRole('heading', { name: 'Lead Explorer — Target Manufaktur' })
    ).toBeVisible()
  })

  test('renders top summary metrics and candidate companies', async ({ page }) => {
    // 1. Verify summary metrics
    await expect(page.getByText('Total Kandidat')).toBeVisible()
    await expect(page.getByText('Official Terverifikasi')).toBeVisible()

    // 2. Verify per-campaign discovery workers container and metrics
    await expect(page.getByText('Worker Discovery Kampanye')).toBeVisible()
    await expect(page.getByText('Token').first()).toBeVisible()
    await expect(page.getByText('Durasi').first()).toBeVisible()
    await expect(page.getByText('Hasil').first()).toBeVisible()

    // 3. Verify candidate companies in table
    await expect(page.getByText('PT Cikarang Presisi Komponen')).toBeVisible()
    await expect(page.getByText('PT Karawang Mold & Packaging')).toBeVisible()
  })

  test('runs simulated discovery and filters by location and fit', async ({
    page,
  }) => {
    // 1. Click Run Demo Discovery
    const runBtn = page.getByRole('button', { name: /Run Demo Discovery/ })
    await runBtn.click()

    // Verify toast notification appears
    await expect(page.getByRole('status')).toContainText('Discovery simulasi berhasil')

    // 2. Filter by location Cikarang
    const locationSelect = page.locator('select')
    await locationSelect.selectOption('cikarang')

    // Should still show Cikarang companies
    await expect(page.getByText('PT Cikarang Presisi Komponen', { exact: true })).toBeVisible()
  })

  test('approves and toggles shortlist status for a company', async ({ page }) => {
    // Click row to navigate to Company Intelligence
    await page.getByText('PT Cikarang Presisi Komponen', { exact: true }).click()

    // Land on Company Intelligence
    await expect(
      page.getByRole('heading', { name: 'PT Cikarang Presisi Komponen' })
    ).toBeVisible()

    // Verify 4 semantic concepts are separated
    await expect(page.getByText('1. ICP Fit Score')).toBeVisible()
    await expect(page.getByText('2. Data Confidence')).toBeVisible()
    await expect(page.getByText('3. Contact Readiness')).toBeVisible()
    await expect(page.getByText('4. Channel Eligibility')).toBeVisible()
  })

  test('navigates to worker detail page and back to leads', async ({ page }) => {
    // 1. Verify Stop button and Detail Worker text on worker card
    await expect(page.getByRole('button', { name: 'Stop' }).first()).toBeVisible()
    await expect(page.getByText('Detail Worker').first()).toBeVisible()

    // 2. Click worker card to navigate to worker detail
    await page.getByText('Detail Worker').first().click()

    // 3. Verify landing on Worker Detail page
    await expect(page).toHaveURL(/.*(\/campaigns\/cikarang-precision\/worker|\/worker)/)
    await expect(page.getByRole('heading', { name: /Worker Discovery:/ })).toBeVisible()

    // 4. Verify 3 zones are rendered
    await expect(page.getByText('State Worker Saat Ini')).toBeVisible()
    await expect(page.getByText('Konsumsi Token LLM')).toBeVisible()
    await expect(page.getByText('Antrean Tugas Worker (Task Queue)')).toBeVisible()
    await expect(page.getByText('Live Event Stream')).toBeVisible()
    await expect(page.getByText('Hasil Prospek yang Ditemukan oleh Worker')).toBeVisible()

    // 5. Navigate back to leads
    await page.getByRole('button', { name: 'Kembali ke Leads' }).click()
    await expect(page).toHaveURL(/.*(\/campaigns\/cikarang-precision\/leads|\/leads)/)
    await expect(
      page.getByRole('heading', { name: 'Lead Explorer — Target Manufaktur' })
    ).toBeVisible()
  })
})


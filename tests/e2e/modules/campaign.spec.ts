import { test, expect } from '../fixtures/test-base'

test.describe('Module: Campaign Builder & ICP Definition', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/campaigns/cikarang-precision')
    await expect(
      page.getByRole('heading', { name: 'Campaign Builder & ICP Definition' })
    ).toBeVisible()
  })

  test('displays campaign brief details and handles AI ICP suggestion', async ({
    page,
  }) => {
    // 1. Verify Brief inputs & active campaign name
    await expect(
      page.getByText('Cikarang & Karawang Industrial Precision').first()
    ).toBeVisible()
    await expect(
      page.getByText('NexFlow Industrial Automation Suite').first()
    ).toBeVisible()

    // 2. Click Suggest ICP
    const suggestBtn = page.getByRole('button', { name: /Suggest ICP/ })
    await expect(suggestBtn).toBeVisible()
    await suggestBtn.click()

    // 3. Verify suggested ICP criteria appear
    await expect(page.getByText('Rekomendasi Kriteria ICP (AI)')).toBeVisible()
  })

  test('validates scoring weights total and enables approval', async ({ page }) => {
    // Verify weight total indicator shows 100%
    await expect(page.getByText('Total: 100%')).toBeVisible()

    // Click Lihat Aktivitas Worker
    const workerBtn = page.getByRole('button', {
      name: 'Lihat Aktivitas Worker',
    })
    await expect(workerBtn).toBeEnabled()
    await workerBtn.click()

    // Navigates to Lead Explorer
    await expect(
      page.getByRole('heading', { name: 'Lead Explorer — Target Manufaktur' })
    ).toBeVisible()
  })

  test('provides Whatsapp and Email channel buttons, cascading region tags, and draft list', async ({
    page,
  }) => {
    // 1. Verify concise channel buttons
    await expect(page.getByRole('button', { name: 'Whatsapp', exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Email', exact: true })).toBeVisible()

    // 2. Verify draft campaigns list is visible in right panel
    await expect(page.getByText('Daftar Campaign')).toBeVisible()
    await expect(page.getByText('Surabaya & Gresik Heavy Machinery & Marine')).toBeVisible()
    await expect(page.getByText('Semarang & Kendal Footwear & Textile Automation')).toBeVisible()

    // 3. Stop running campaign to unlock form editing
    const stopBtn = page.getByRole('button', { name: /Hentikan Campaign/ }).first()
    await expect(stopBtn).toBeVisible()
    await stopBtn.click()

    // 4. Search and select a regency to add a region tag
    const regionSearchInput = page.getByPlaceholder(/Cari kabupaten/i)
    await regionSearchInput.fill('Purwakarta')
    await page.getByRole('button', { name: /Kab\. Purwakarta/ }).click()
    await expect(
      page.getByText('Kab. Purwakarta, Jawa Barat', { exact: true })
    ).toBeVisible()

    // 5. Remove region tag with x button
    const removeBtn = page.locator('button[title="Hapus wilayah"]').first()
    await expect(removeBtn).toBeVisible()
    await removeBtn.click()
  })
})

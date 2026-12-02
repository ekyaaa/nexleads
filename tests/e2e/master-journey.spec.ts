import { test, expect } from './fixtures/test-base'

test.describe('Master Test Suite: End-to-End 5-Page NexLeads Workflow', () => {
  test('executes full workflow: Dashboard -> Settings -> Optional Products -> Campaign (Stage 1 -> Stage 2 + Company Modal -> Stage 3) -> Sales Inbox -> Dashboard', async ({
    page,
  }) => {
    const consoleErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message)
    })

    // 1. Dashboard Overview
    await page.goto('/')
    await expect(page).toHaveTitle(/NexLeads/i)
    await expect(
      page.getByRole('heading', { name: 'Dashboard Pipeline & Workflow' })
    ).toBeVisible()

    // 2. Settings: configure LLM API Key
    await page.getByRole('button', { name: 'Settings', exact: true }).click()
    await expect(page).toHaveURL(/.*\/settings/)
    await page
      .locator('section[aria-labelledby="settings-llm-heading"] input[autocomplete="off"]')
      .fill('sk-master-test-12345678')
    await page.getByRole('button', { name: 'Simpan Pengaturan' }).click()
    await expect(page.getByText('LLM: Siap')).toBeVisible()

    // 3. Optional Products: create one product preset
    await page.getByRole('button', { name: 'Products', exact: true }).click()
    await expect(page).toHaveURL(/.*\/products/)
    await page.evaluate(() => window.localStorage.setItem('nexleads_products_v1', '[]'))
    await page.reload()
    await page.getByRole('button', { name: 'Tambah Produk Pertama' }).click()
    const productDialog = page.getByRole('dialog')
    await productDialog.getByLabel(/Nama Produk/i).fill('NexFlow Vibration Sensor')
    await productDialog
      .getByLabel(/Deskripsi Produk/i)
      .fill('Sensor getaran industri untuk predictive maintenance mesin produksi.')
    await productDialog.getByRole('button', { name: 'Simpan Produk' }).click()
    await expect(productDialog).not.toBeVisible()

    // 4. Campaign Builder Stage 1 -> Stage 2 -> Company Modal -> Stage 3
    await page.getByRole('button', { name: 'Campaign Builder', exact: true }).click()
    await expect(page).toHaveURL(/.*\/campaign/)
    await page.getByRole('button', { name: 'Buka Prospek' }).first().click()
    await expect(
      page.getByText('Stage 2 • Lead Explorer & Qualified Prospects')
    ).toBeVisible()

    await page.getByRole('button', { name: /PT Cikarang Presisi Komponen/ }).click()
    const companyDialog = page.getByRole('dialog')
    await expect(companyDialog).toBeVisible()
    await companyDialog.getByRole('button', { name: 'Lanjut ke Outreach Studio' }).click()
    await expect(
      page.getByText('Stage 3 • Outreach Studio & Message Automation')
    ).toBeVisible()

    // Approve and simulate send in Stage 3
    await page.getByRole('button', { name: 'Setujui Draf Ini' }).click()
    await page.getByRole('button', { name: 'Simulasi Kirim' }).click()

    // 5. Sales Inbox
    await page.getByRole('button', { name: 'Sales Inbox' }).first().click()
    await expect(page).toHaveURL(/.*\/inbox/)
    await expect(
      page.getByRole('heading', { name: 'Sales Inbox & Percakapan Leads' })
    ).toBeVisible()

    // 6. Back to Dashboard: verify bento dashboard displays updated reply & inbox metrics
    await page.getByRole('button', { name: 'Overview', exact: true }).click()
    await expect(page).toHaveURL(/.*\/dashboard/)
    await expect(page.getByText('Qualified Company Rate')).toBeVisible()
    await expect(
      page.getByRole('heading', { name: 'Balasan Masuk di Sales Inbox' })
    ).toBeVisible()
    await expect(
      page.getByRole('heading', { name: 'Daftar Tindak Lanjut' })
    ).toBeVisible()

    expect(consoleErrors).toEqual([])
  })
})

import { test, expect } from '../fixtures/test-base'

test.describe('Module: Outreach Studio & WhatsApp Gating', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/campaigns/cikarang-precision/outreach')
    await expect(
      page.getByRole('heading', { name: 'Outreach Studio & Approval Gating' })
    ).toBeVisible()
  })

  test('displays WhatsApp preview and enforces safety gating before send', async ({
    page,
  }) => {
    // 1. Verify WhatsApp Preview Mock
    await expect(page.getByText('WhatsApp Preview Mock')).toBeVisible()

    // 2. Safety checklist is visible
    await expect(page.getByText('Checklist Kesiapan Pengiriman')).toBeVisible()

    // 3. Simulate Send button is initially enabled since draft-01 is approved
    const sendBtn = page.getByRole('button', { name: /Simulate Send/ })
    await expect(sendBtn).toBeEnabled()
  })

  test('revokes approval when message content is edited', async ({ page }) => {
    const editor = page.locator('textarea')
    await editor.fill('Halo Pak Bambang, ini pesan yang baru saja diedit ulang.')

    // Approval revoked notice or button turns to Approve Draft
    const approveBtn = page.getByRole('button', { name: /Approve Draft/ })
    await expect(approveBtn).toBeVisible()

    // Send button becomes disabled because draft requires re-approval!
    const sendBtn = page.getByRole('button', { name: /Simulate Send/ })
    await expect(sendBtn).toBeDisabled()

    // Re-approve
    await approveBtn.click()
    await expect(sendBtn).toBeEnabled()
  })

  test('displays multi-company batch queue and handles batch approval', async ({ page }) => {
    // 1. Batch queue table and stats
    await expect(page.getByText('Antrean Kampanye Seluruh Perusahaan')).toBeVisible()
    await expect(page.getByText('WA Eligible (Siap Kirim)')).toBeVisible()

    // 2. Batch approve all eligible contacts
    const batchApproveBtn = page.getByRole('button', { name: /Approve Semua|Approve All/ })
    await expect(batchApproveBtn).toBeVisible()
    await batchApproveBtn.click()

    // Toast appears
    await expect(page.getByRole('status')).toContainText('draft kontak eligible berhasil disetujui')

    // 3. Automated sequence start button is available
    const startSequenceBtn = page.getByRole('button', { name: /Mulai Outreach|Start Automated Sequence/ })
    await expect(startSequenceBtn).toBeVisible()
  })

  test('dynamically updates draft message when selecting different target companies and contacts', async ({
    page,
  }) => {
    const editor = page.locator('textarea')

    // 1. Initial selection is PT Cikarang Presisi Komponen (Bambang Sudiro)
    await expect(page.getByText('PT Cikarang Presisi Komponen').first()).toBeVisible()
    await expect(editor).toContainText('PT Cikarang Presisi Komponen')
    await expect(page.getByText('Bambang Sudiro').first()).toBeVisible()

    // 2. Click PT Karawang Mold & Packaging
    const karawangCard = page.getByText('PT Karawang Mold & Packaging').first()
    await karawangCard.click()
    await expect(editor).toContainText('Karawang Mold & Packaging')
    await expect(page.getByText('Hendra Gunawan').first()).toBeVisible()

    // 3. Click PT Bekasi Mandiri Logam
    const bekasiCard = page.getByText('PT Bekasi Mandiri Logam').first()
    await bekasiCard.click()
    await expect(editor).toContainText('Bekasi Mandiri Logam')
    await expect(page.getByText('Rudi Hartono').first()).toBeVisible()

    // 4. Click PT Jababeka Industrial Tooling
    const jababekaCard = page.getByText('PT Jababeka Industrial Tooling').first()
    await jababekaCard.click()
    await expect(editor).toContainText('Jababeka Industrial Tooling')
    await expect(page.getByText('Darmawan Prasetyo').first()).toBeVisible()

    // 5. Switch back to PT Cikarang Presisi Komponen and select specific contact Dewi Kartika
    await page.getByText('PT Cikarang Presisi Komponen').first().click()
    const dewiContact = page.getByText('Dewi Kartika').first()
    await expect(dewiContact).toBeVisible()
    await dewiContact.click()
    await expect(editor).toContainText('Bu Dewi Kartika')
    await expect(page.getByText('Head of Procurement').first()).toBeVisible()
  })
})

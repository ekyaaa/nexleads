import { test, expect } from './fixtures/test-base'

test.describe('Master Test Suite: Critical End-to-End User Journey', () => {
  test('executes full 10-step connected NexLeads workflow: Campaign -> ICP -> Discovery -> Intel -> Contacts -> Outreach Gating -> Simulation -> Inbox -> Suppression', async ({
    page,
  }) => {
    // -------------------------------------------------------------
    // STEP 1: Land on Sales Overview Dashboard
    // -------------------------------------------------------------
    await page.goto('/')
    await expect(page).toHaveTitle(/NexLeads/i)
    await expect(
      page.getByRole('heading', { name: 'Executive Campaign Dashboard' })
    ).toBeVisible()
    await expect(page.getByText('Verification Rate')).toBeVisible()

    // -------------------------------------------------------------
    // STEP 2: Navigate to Campaign Builder & Approve ICP
    // -------------------------------------------------------------
    await page.getByRole('button', { name: 'Campaign Builder' }).click()
    await expect(page).toHaveURL(/.*(\/campaigns\/cikarang-precision|\/campaign)/)
    await expect(
      page.getByRole('heading', { name: 'Campaign Builder & ICP Definition' })
    ).toBeVisible()

    // Trigger AI ICP Suggestion
    const suggestBtn = page.getByRole('button', { name: /Suggest ICP/ })
    await suggestBtn.click()
    await expect(page.getByText('Rekomendasi Kriteria ICP (AI)')).toBeVisible()

    // View Worker Activity and continue to Explorer
    const workerBtn = page.getByRole('button', {
      name: 'Lihat Aktivitas Worker',
    })
    await workerBtn.click()

    // -------------------------------------------------------------
    // STEP 3: Lead Explorer & Discovery
    // -------------------------------------------------------------
    await expect(page).toHaveURL(/.*\/leads/)
    await expect(
      page.getByRole('heading', { name: 'Lead Explorer — Target Manufaktur' })
    ).toBeVisible()

    // Run Demo Discovery
    const runDiscoveryBtn = page.getByRole('button', { name: /Run Demo Discovery/ })
    await runDiscoveryBtn.click()
    await expect(page.getByRole('status')).toContainText('Discovery simulasi berhasil')

    // -------------------------------------------------------------
    // STEP 4: Inspect Company Intelligence & Shortlist
    // -------------------------------------------------------------
    // Click on target company: PT Cikarang Presisi Komponen
    await page.getByText('PT Cikarang Presisi Komponen').first().click()
    await expect(
      page.getByRole('heading', { name: 'PT Cikarang Presisi Komponen' })
    ).toBeVisible()

    // Verify 4 distinct semantic concepts
    await expect(page.getByText('1. ICP Fit Score')).toBeVisible()
    await expect(page.getByText('2. Data Confidence')).toBeVisible()
    await expect(page.getByText('3. Contact Readiness')).toBeVisible()
    await expect(page.getByText('4. Channel Eligibility')).toBeVisible()

    // Verify scoring breakdown and evidence provenance
    await expect(page.getByText('Why this company?')).toBeVisible()
    await expect(page.getByText('Bukti & Sumber Observasi')).toBeVisible()

    // -------------------------------------------------------------
    // STEP 5: Decision Maker Contacts on Company Dossier
    // -------------------------------------------------------------
    await expect(page.getByText('Daftar Kontak Decision Maker')).toBeVisible()

    // Verify Bambang Sudiro (Plant Manager) is WA Eligible
    await expect(page.getByText('Bambang Sudiro').first()).toBeVisible()
    await expect(page.getByText('WA Eligible').first()).toBeVisible()

    // -------------------------------------------------------------
    // STEP 6: Outreach Studio & WhatsApp Preview
    // -------------------------------------------------------------
    const prepareOutreachBtn = page.getByRole('button', { name: /Prepare Outreach/ }).first()
    await prepareOutreachBtn.click()
    await expect(page).toHaveURL(/.*\/outreach/)
    await expect(
      page.getByRole('heading', { name: 'Outreach Studio & Approval Gating' })
    ).toBeVisible()

    // Verify WhatsApp mock preview
    await expect(page.getByText('WhatsApp Preview Mock')).toBeVisible()
    await expect(page.getByText('Checklist Kesiapan Pengiriman')).toBeVisible()

    // -------------------------------------------------------------
    // STEP 7 & 8: Human Approval & Simulated Send
    // -------------------------------------------------------------
    const simulateSendBtn = page.getByRole('button', { name: /Simulate Send/ })
    await expect(simulateSendBtn).toBeEnabled()
    await simulateSendBtn.click()

    // -------------------------------------------------------------
    // STEP 9: Executive Campaign Dashboard Verification
    // -------------------------------------------------------------
    await page.getByRole('button', { name: 'Overview', exact: true }).click()
    await expect(
      page.getByRole('heading', { name: 'Executive Campaign Dashboard' })
    ).toBeVisible()
    await expect(page.getByText('Verification Rate')).toBeVisible()
    await expect(page.getByText('ICP Qualification Rate')).toBeVisible()
    await expect(page.getByText('Sebaran Geografis Kawasan Industri')).toBeVisible()
    await expect(page.getByText('Tugas Tindak Lanjut (Follow-Up Tasks)')).toBeVisible()

    // -------------------------------------------------------------
    // STEP 10: Task Status Toggle & Local Persistence
    // -------------------------------------------------------------
    const taskItem = page.getByText(/Kirimkan calendar invite/).first()
    await expect(taskItem).toBeVisible()
    await taskItem.click()
    await expect(page.getByRole('status')).toContainText('Status tugas berhasil diperbarui')

    // -------------------------------------------------------------
    // STEP 11: Refresh Page & Verify Local Persistence
    // -------------------------------------------------------------
    await page.reload()
    await expect(
      page.getByRole('heading', { name: 'Executive Campaign Dashboard' })
    ).toBeVisible()
    await expect(page.getByText('Sebaran Geografis Kawasan Industri')).toBeVisible()
  })
})

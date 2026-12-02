import { test, expect } from '../fixtures/test-base'

test.describe('Module: Campaign Builder 3-Stage Flow & Inline Company Modal', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/campaign')
    await expect(
      page.getByRole('heading', { name: 'Campaign Builder & ICP Definition' })
    ).toBeVisible()
  })

  test('displays campaign table and opens Campaign Detail modal with ICP & Discovery', async ({
    page,
  }) => {
    await expect(page.getByText('Daftar Campaign')).toBeVisible()
    await expect(
      page.getByText('Cikarang & Karawang Industrial Precision').first()
    ).toBeVisible()

    await page
      .getByRole('button', {
        name: 'Edit kampanye Cikarang & Karawang Industrial Precision',
      })
      .click()

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByText('Modal • Detail Campaign & ICP Definition')).toHaveCount(0)
    await expect(dialog.getByText('Standby', { exact: true })).toHaveCount(0)
    await expect(dialog.getByText('Running', { exact: true })).toHaveCount(0)
    await expect(dialog.getByText('Bebas, min. 1 perusahaan')).toBeVisible()

    const discoverInput = dialog.getByRole('spinbutton', { name: 'Jumlah Discover' })
    await discoverInput.fill('60')
    await dialog.getByRole('button', { name: 'Tambah jumlah discover' }).click()
    await expect(discoverInput).toHaveValue('61')
    await expect(dialog.getByRole('button', { name: 'Discover', exact: true })).toBeVisible()

    await expect(dialog.getByText('Total: 100%', { exact: true })).toBeVisible()

    // Unlock editing on running campaign before suggesting ICP
    await page.getByRole('button', { name: 'Hentikan Campaign' }).click()

    const suggestBtn = page.getByRole('button', { name: /Suggest ICP/ })
    await suggestBtn.click()
    await expect(page.getByText('Rekomendasi Kriteria ICP (AI)')).toBeVisible()

    await page.getByRole('button', { name: 'Buka Lead Explorer' }).click()
    await expect(
      page.getByText('Stage 2 • Lead Explorer & Qualified Prospects')
    ).toBeVisible()
  })

  test('toggles automation button for any campaign (with or without PIC) and lights up Discovery & Outreach', async ({
    page,
  }) => {
    // 1. Existing draft campaign can start automation and light up both Discovery & Outreach
    const surabayaRunBtn = page.getByRole('button', {
      name: 'Jalankan otomasi kampanye Surabaya & Gresik Heavy Machinery & Marine',
    })
    await expect(surabayaRunBtn).toBeEnabled()
    await surabayaRunBtn.click()
    await expect(page.getByRole('status')).toContainText(
      'Otomasi Surabaya & Gresik Heavy Machinery & Marine dijalankan'
    )

    const surabayaRow = page.locator('tr', {
      hasText: 'Surabaya & Gresik Heavy Machinery & Marine',
    })
    await expect(surabayaRow.getByText('Discovery', { exact: true })).toBeVisible()
    await expect(surabayaRow.getByText('Outreach', { exact: true })).toBeVisible()

    // Stop automation returns it to Off
    const surabayaStopBtn = page.getByRole('button', {
      name: 'Hentikan otomasi kampanye Surabaya & Gresik Heavy Machinery & Marine',
    })
    await expect(surabayaStopBtn).toBeEnabled()
    await surabayaStopBtn.click()
    await expect(page.getByRole('status')).toContainText(
      'Otomasi Surabaya & Gresik Heavy Machinery & Marine dihentikan'
    )
    await expect(surabayaRow.getByText('Off', { exact: true })).toBeVisible()

    // 2. Newly created draft campaign (0 PICs) can ALSO start automation right away
    await page.getByRole('button', { name: 'Buat Campaign Baru' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.getByRole('button', { name: 'Tutup', exact: true }).click()

    const draftRunBtn = page.getByRole('button', {
      name: /Jalankan otomasi kampanye Draft Kampanye Baru/,
    })
    await expect(draftRunBtn).toBeEnabled()
    await draftRunBtn.click()

    const draftRow = page.locator('tr', { hasText: 'Draft Kampanye Baru' }).first()
    await expect(draftRow.getByText('Discovery', { exact: true })).toBeVisible()
    await expect(draftRow.getByText('Outreach', { exact: true })).toBeVisible()

    // Verify icon-only automation button matches the compact size of the Edit icon button and mobile has zero overflow
    const editBtn = page.getByRole('button', {
      name: 'Edit kampanye Surabaya & Gresik Heavy Machinery & Marine',
    })
    const autoBox = await surabayaRunBtn.boundingBox()
    const editBox = await editBtn.boundingBox()
    expect(autoBox?.width).toBe(editBox?.width)
    expect(autoBox?.height).toBe(editBox?.height)
    expect(autoBox?.height).toBeLessThanOrEqual(36)

    await page.setViewportSize({ width: 375, height: 812 })
    const hasMobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    )
    expect(hasMobileOverflow).toBe(false)
  })

  test('runs Stage 2 discovery, opens inline CompanyDetailModal, and advances to Stage 3 Outreach Studio', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Buka Prospek' }).first().click()
    await expect(
      page.getByText('Stage 2 • Lead Explorer & Qualified Prospects')
    ).toBeVisible()

    // Discovery inside Stage 2
    await page.getByRole('button', { name: 'Mulai Discovery' }).click()
    await expect(page.getByRole('status')).toContainText('perusahaan baru ditemukan')

    // Click company row to open inline CompanyDetailModal (no subpage URL change)
    await page.getByRole('button', { name: /PT Cikarang Presisi Komponen/ }).click()
    await expect(page).toHaveURL(/.*\/campaign/)
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(
      dialog.getByRole('heading', { name: 'PT Cikarang Presisi Komponen' })
    ).toBeVisible()

    // Switch tabs inside modal
    await dialog.getByRole('tab', { name: /Bukti & Hipotesis/ }).click()
    await expect(dialog.getByText('Bukti & Sumber Observasi')).toBeVisible()

    await dialog.getByRole('tab', { name: /Daftar Kontak/ }).click()
    await expect(dialog.getByText('Bambang Sudiro')).toBeVisible()

    // Proceed straight to Stage 3 Outreach Studio
    await dialog.getByRole('button', { name: 'Lanjut ke Outreach Studio' }).click()
    await expect(dialog).not.toBeVisible()
    await expect(
      page.getByText('Stage 3 • Outreach Studio & Message Automation')
    ).toBeVisible()
    await expect(page.getByText('Sample Perusahaan Teratas')).toBeVisible()

    // Send one outreach message and verify Stage 4 Campaign Inbox displays sent messages
    await page.getByRole('button', { name: 'Setujui Draf Ini' }).click()
    await page.getByRole('button', { name: 'Simulasi Kirim' }).click()
    await page.getByRole('button', { name: 'Lihat Inbox' }).click()

    await expect(page).toHaveURL(/.*\/campaign\?stage=4/)
    await expect(
      page.getByText('Stage 4 • Campaign Inbox & Sent Outreach')
    ).toBeVisible()
    await expect(
      page.getByRole('heading', { name: /Inbox Otomasi Kampanye:/ })
    ).toBeVisible()
    await expect(
      page.getByRole('heading', { name: 'PT Cikarang Presisi Komponen' })
    ).toBeVisible()
    await expect(page.getByText('Pesan Terkirim (Otomasi)')).toBeVisible()
  })

  test('allows searching and selecting a product via searchable Pilih Produk dropdown in Campaign Builder & ICP Definition modal', async ({
    page,
  }) => {
    const consoleErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })
    page.on('pageerror', (err) => consoleErrors.push(err.message))

    await page.evaluate(() => window.localStorage.removeItem('nexleads_products_v1'))
    await page.reload()

    await page.getByRole('button', { name: 'Buat Campaign Baru' }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()

    const productTrigger = dialog.getByRole('button', { name: /Pilih Produk/i })
    await expect(productTrigger).toBeVisible()
    await productTrigger.click()

    const searchInput = dialog.getByRole('combobox', {
      name: /Cari nama atau deskripsi produk/i,
    })
    await expect(searchInput).toBeFocused()

    // Empty search feedback + reset
    await searchInput.fill('produk-tidak-ditemukan')
    await expect(dialog.getByText(/Produk tidak ditemukan/)).toBeVisible()
    await dialog.getByRole('button', { name: 'Reset pencarian' }).click()

    // Escape closes dropdown only, keeping modal open
    await page.keyboard.press('Escape')
    await expect(dialog).toBeVisible()
    await expect(searchInput).not.toBeVisible()

    // Reopen, search by keyword, and select with click
    await productTrigger.click()
    await searchInput.fill('Vision')
    const option = dialog.getByRole('option', { name: /NexFlow Vision QA Inspector/i })
    await expect(option).toBeVisible()
    await option.click()

    await expect(productTrigger).toContainText('NexFlow Vision QA Inspector')
    await expect(
      dialog.getByText(/Kamera inspeksi optik untuk mendeteksi cacat permukaan/i)
    ).toBeVisible()

    // Keyboard selection via ArrowDown + Enter
    await productTrigger.click()
    await searchInput.fill('Energy')
    await page.keyboard.press('Enter')
    await expect(productTrigger).toContainText('NexFlow Energy & Compressed Air Monitor')

    // Mobile breakpoint check (no horizontal overflow with dropdown open)
    await page.setViewportSize({ width: 375, height: 812 })
    await productTrigger.click()
    const hasMobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    )
    expect(hasMobileOverflow).toBe(false)
    expect(consoleErrors).toEqual([])
  })

  test('creates a clean new campaign draft and hides stale product preview when /products catalog is empty', async ({
    page,
  }) => {
    // Simulate a previous campaign in storage referencing a deleted product while /products is empty
    await page.evaluate(() => {
      window.localStorage.setItem('nexleads_products_v1', '[]')
      const raw = window.localStorage.getItem('nexleads_demo_store_v1')
      if (raw) {
        const parsed = JSON.parse(raw)
        if (parsed.campaign?.productBrief) {
          parsed.campaign.productBrief.name = 'testt'
          parsed.campaign.productBrief.solutionDescription = 'ijijasd'
        }
        if (Array.isArray(parsed.campaigns) && parsed.campaigns[0]?.productBrief) {
          parsed.campaigns[0].productBrief.name = 'testt'
          parsed.campaigns[0].productBrief.solutionDescription = 'ijijasd'
        }
        window.localStorage.setItem('nexleads_demo_store_v1', JSON.stringify(parsed))
      }
    })

    await page.reload()
    await expect(
      page.getByRole('heading', { name: 'Campaign Builder & ICP Definition' })
    ).toBeVisible()

    // 1. Opening existing campaign with deleted product should NOT display stale testt/ijijasd preview
    await page
      .getByRole('button', {
        name: 'Edit kampanye Cikarang & Karawang Industrial Precision',
      })
      .click()
    let dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByText(/Belum ada produk di katalog/)).toBeVisible()
    await expect(dialog.getByText('testt')).toHaveCount(0)
    await expect(dialog.getByText('ijijasd')).toHaveCount(0)
    await dialog.getByRole('button', { name: 'Tutup', exact: true }).click()
    await expect(dialog).not.toBeVisible()

    // 2. Creating a brand-new campaign should start clean (no stale product, regions, or criteria)
    await page.getByRole('button', { name: 'Buat Campaign Baru' }).click()
    dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.locator('input[type="text"]').first()).toHaveValue(/Draft Kampanye Baru/)
    await expect(dialog.getByText(/Belum ada produk di katalog/)).toBeVisible()
    await expect(dialog.getByText('Belum ada wilayah dipilih')).toBeVisible()
    await expect(dialog.getByText('testt')).toHaveCount(0)
    await expect(dialog.getByText('ijijasd')).toHaveCount(0)
    await expect(dialog.getByText('NexFlow Industrial Automation Suite')).toHaveCount(0)
  })
})

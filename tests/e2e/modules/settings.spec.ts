import { test, expect } from '../fixtures/test-base'

test.describe('Module: Settings (LLM API Key, Email, WhatsApp)', () => {
  test('configures, validates, persists, and tests LLM, Email, and WhatsApp settings', async ({
    page,
  }) => {
    const consoleErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message)
    })

    await page.goto('/settings')
    await page.evaluate(() => window.localStorage.removeItem('nexleads_settings_v1'))
    await page.reload()

    await expect(
      page.getByRole('heading', { name: 'Settings & API Configuration' })
    ).toBeVisible()
    await expect(page.getByText('Kesiapan Integrasi (0 dari 3 terkonfigurasi)')).toBeVisible()

    // 1. Validation check before filling LLM API Key
    await page.getByRole('button', { name: 'Uji Koneksi LLM' }).click()
    await expect(page.getByRole('alert')).toContainText('Masukkan API Key LLM')

    // 2. Fill LLM settings & toggle secret visibility
    await page.getByLabel('Provider LLM').selectOption('deepseek')
    const llmKeyInput = page.locator(
      'section[aria-labelledby="settings-llm-heading"] input[autocomplete="off"]'
    )
    await expect(llmKeyInput).toHaveAttribute('type', 'password')
    await llmKeyInput.fill('sk-deepseek-test-12345678')

    await page.getByRole('button', { name: 'Tampilkan API Key LLM' }).click()
    await expect(llmKeyInput).toHaveAttribute('type', 'text')
    await page.getByRole('button', { name: 'Uji Koneksi LLM' }).click()
    await expect(page.getByText(/Format API Key DeepSeek/)).toBeVisible()

    // 3. Fill Email settings
    await page.getByLabel('Nama Pengirim').fill('Tim Sales NexLeads')
    await page.getByLabel('Email Pengirim').fill('sales@nexleads.co.id')
    await page
      .locator('section[aria-labelledby="settings-email-heading"] input[autocomplete="off"]')
      .fill('re_test_123456')
    await page.getByRole('button', { name: 'Uji Koneksi Email' }).click()
    await expect(page.getByText(/Konfigurasi Email \(sales@nexleads.co.id\) valid/)).toBeVisible()

    // 4. Fill WhatsApp settings
    await page.getByLabel('Nomor Pengirim WhatsApp').fill('+6281234567890')
    await page.getByLabel('Phone Number ID / WABA ID').fill('1092837465')
    await page
      .locator('section[aria-labelledby="settings-wa-heading"] input[autocomplete="off"]')
      .fill('EAAG_test_token_12345')
    await page.getByRole('button', { name: 'Uji Koneksi WhatsApp' }).click()
    await expect(page.getByText(/Konfigurasi WhatsApp \(\+6281234567890\) valid/)).toBeVisible()

    // 4b. Configure Reachout Schedule Time & Validate Range
    await expect(
      page.getByRole('heading', { name: 'Waktu & Jadwal Reachout' })
    ).toBeVisible()
    await page.getByLabel('Jam Mulai Reachout').fill('18:00')
    await page.getByLabel('Jam Selesai Reachout').fill('09:00')
    await page.getByRole('button', { name: 'Simpan Jadwal Reachout' }).click()
    await expect(page.getByRole('alert')).toContainText(
      'Jam selesai reachout harus lebih akhir dari jam mulai.'
    )

    await page.getByLabel('Jam Mulai Reachout').fill('09:00')
    await page.getByLabel('Jam Selesai Reachout').fill('16:30')
    await page.getByLabel('Zona Waktu').selectOption('Asia/Makassar')
    await page.getByRole('button', { name: 'Sabtu' }).click()
    await page.getByRole('button', { name: 'Simpan Jadwal Reachout' }).click()
    await expect(page.getByText(/Jadwal reachout tersimpan/)).toBeVisible()

    // 5. Save and verify persistence across reload
    await page.getByRole('button', { name: 'Simpan Pengaturan' }).click()
    await expect(page.getByText('Kesiapan Integrasi (3 dari 3 terkonfigurasi)')).toBeVisible()

    await page.reload()
    await expect(page.getByText('Kesiapan Integrasi (3 dari 3 terkonfigurasi)')).toBeVisible()
    await expect(page.getByLabel('Email Pengirim')).toHaveValue('sales@nexleads.co.id')
    await expect(page.getByLabel('Jam Mulai Reachout')).toHaveValue('09:00')
    await expect(page.getByLabel('Jam Selesai Reachout')).toHaveValue('16:30')
    await expect(page.getByLabel('Zona Waktu')).toHaveValue('Asia/Makassar')
    await expect(page.getByRole('button', { name: 'Sabtu' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )

    // Verify mobile layout has zero horizontal overflow and >=44px day tap targets
    await page.setViewportSize({ width: 375, height: 812 })
    const hasMobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    )
    expect(hasMobileOverflow).toBe(false)

    const satBox = await page.getByRole('button', { name: 'Sabtu' }).boundingBox()
    expect(satBox?.width).toBeGreaterThanOrEqual(44)
    expect(satBox?.height).toBeGreaterThanOrEqual(44)

    expect(consoleErrors).toEqual([])
  })
})

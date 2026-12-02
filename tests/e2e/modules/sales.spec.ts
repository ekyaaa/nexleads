import { test, expect } from '../fixtures/test-base'

test.describe('Module: Reworked Bento Dashboard & Sales Inbox', () => {
  test('renders balanced bento grid dashboard with KPIs, Sales Inbox feed, and interactive follow-up tasks', async ({
    page,
  }) => {
    const consoleErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message)
    })

    await page.goto('/dashboard')
    await expect(
      page.getByRole('heading', { name: 'Dashboard Pipeline & Workflow' })
    ).toBeVisible()

    // 1. Removed sections must not appear
    await expect(page.getByText('Alur Kerja Utama')).toHaveCount(0)
    await expect(page.getByText('Kampanye Aktif & Akses Stage')).toHaveCount(0)
    await expect(page.getByText('Antrean Review Draft Outreach')).toHaveCount(0)
    await expect(page.getByText('Perlindungan Opt-Out / Suppression')).toHaveCount(0)

    // 2. 4 KPI Bento tiles + Sales Inbox + Follow-up Tasks
    await expect(page.getByText('Qualified Company Rate')).toBeVisible()
    await expect(page.getByText('Contact Usability Rate')).toBeVisible()
    await expect(page.getByText('Draft Acceptance Rate')).toBeVisible()
    await expect(page.getByText('Reply & Meeting Rate')).toBeVisible()
    await expect(
      page.getByRole('heading', { name: 'Balasan Masuk di Sales Inbox' })
    ).toBeVisible()
    await expect(
      page.getByRole('heading', { name: 'Daftar Tindak Lanjut' })
    ).toBeVisible()

    // 3. Bento Row 2 columns align evenly at bottom edge on desktop
    const bottomDiff = await page.evaluate(() => {
      const inbox = document.querySelector('section[aria-labelledby="dashboard-inbox-heading"]')
      const tasks = document.querySelector('section[aria-labelledby="dashboard-tasks-heading"]')
      if (!inbox || !tasks) return null
      return Math.abs(
        inbox.getBoundingClientRect().bottom - tasks.getBoundingClientRect().bottom
      )
    })
    expect(bottomDiff).not.toBeNull()
    expect(bottomDiff!).toBeLessThanOrEqual(2)

    // 4. Toggle interactive follow-up task
    const firstTask = page
      .locator('section[aria-labelledby="dashboard-tasks-heading"] button')
      .first()
    const initialPressed = await firstTask.getAttribute('aria-pressed')
    await firstTask.click()
    await expect(firstTask).toHaveAttribute(
      'aria-pressed',
      initialPressed === 'true' ? 'false' : 'true'
    )

    // 5. Header CTA jumps to Campaign Builder
    await page.getByRole('button', { name: 'Buka Campaign Builder' }).click()
    await expect(page).toHaveURL(/.*\/campaign/)

    expect(consoleErrors).toEqual([])
  })

  test('navigates to Sales Inbox and displays conversation threads', async ({
    page,
  }) => {
    await page.goto('/dashboard')
    await page.getByRole('button', { name: 'Buka Sales Inbox' }).click()
    await expect(page).toHaveURL(/.*\/inbox/)
    await expect(
      page.getByRole('heading', { name: 'Sales Inbox & Percakapan Leads' })
    ).toBeVisible()

    await expect(page.getByText('Daftar Percakapan WhatsApp')).toBeVisible()
    await expect(page.getByText('PT Cikarang Presisi Komponen').first()).toBeVisible()
    await expect(page.getByText('Bambang Sudiro').first()).toBeVisible()
  })
})

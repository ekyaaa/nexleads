import { test, expect } from '../fixtures/test-base'

test.describe('Module: Executive Campaign Dashboard & Sales Inbox', () => {
  test('renders executive conversion metrics, geographic distribution, and follow-up tasks on Overview', async ({
    page,
  }) => {
    await page.goto('/campaigns/cikarang-precision/sales')
    await expect(
      page.getByRole('heading', { name: 'Executive Campaign Dashboard' })
    ).toBeVisible()

    // 1. Executive conversion metrics
    await expect(page.getByText('Verification Rate')).toBeVisible()
    await expect(page.getByText('ICP Qualification Rate')).toBeVisible()
    await expect(page.getByText('Outreach Readiness')).toBeVisible()
    await expect(page.getByText('Meeting Conversion')).toBeVisible()

    // 2. Geographic distribution & follow-up tasks
    await expect(page.getByText('Sebaran Geografis Kawasan Industri')).toBeVisible()
    await expect(page.getByText('Tugas Tindak Lanjut (Follow-Up Tasks)')).toBeVisible()
  })

  test('navigates to dedicated Sales Inbox and displays WhatsApp leads conversation threads', async ({
    page,
  }) => {
    await page.goto('/campaigns/cikarang-precision/sales')

    // Navigate via sidebar to Sales Inbox
    await page.getByRole('button', { name: 'Sales Inbox' }).click()
    await expect(page).toHaveURL(/.*(\/campaigns\/cikarang-precision\/inbox|\/inbox)/)
    await expect(
      page.getByRole('heading', { name: 'Sales Inbox & Percakapan Leads' })
    ).toBeVisible()

    // WhatsApp conversation threads & lead chats are visible
    await expect(page.getByText('Daftar Percakapan WhatsApp')).toBeVisible()
    await expect(page.getByText('PT Cikarang Presisi Komponen').first()).toBeVisible()
    await expect(page.getByText('Bambang Sudiro').first()).toBeVisible()
    await expect(page.getByText('WhatsApp Active').first()).toBeVisible()
  })
})

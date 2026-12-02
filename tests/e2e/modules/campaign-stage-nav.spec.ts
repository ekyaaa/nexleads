import { test, expect } from '../fixtures/test-base'

test.describe('Module: Campaign Stage Header Navigation', () => {
  test('places concise destination-named Back and Next buttons in header right across Stages 1 to 4', async ({
    page,
  }) => {
    const consoleErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message)
    })

    await page.goto('/campaign')

    const header = page.locator('header')
    await expect(
      header.getByRole('heading', { name: 'Campaign Builder & ICP Definition' })
    ).toBeVisible()

    // Stage 1: neither Campaign nor Lead Explorer button in header right (Lead Explorer is opened via Buka Prospek)
    await expect(
      header.getByRole('button', { name: 'Lead Explorer', exact: true })
    ).toHaveCount(0)
    await expect(
      header.getByRole('button', { name: 'Campaign', exact: true })
    ).toHaveCount(0)

    // Stage 1 -> Stage 2 via Buka Prospek
    await page.getByRole('button', { name: 'Buka Prospek' }).first().click()
    await expect(
      header.getByText('Stage 2 • Lead Explorer & Qualified Prospects')
    ).toBeVisible()
    await expect(
      header.getByRole('button', { name: 'Campaign', exact: true })
    ).toBeVisible()
    await expect(
      header.getByRole('button', { name: 'Outreach Studio', exact: true })
    ).toBeVisible()
    await expect(page.getByText('Kembali ke Stage 1: Campaign')).toHaveCount(0)
    await expect(page.getByText('Lanjut ke Stage 3: Outreach Studio')).toHaveCount(0)

    // Stage 2 -> Stage 3
    await header.getByRole('button', { name: 'Outreach Studio', exact: true }).click()
    await expect(
      header.getByText('Stage 3 • Outreach Studio & Message Automation')
    ).toBeVisible()
    await expect(
      header.getByRole('button', { name: 'Lead Explorer', exact: true })
    ).toBeVisible()
    await expect(
      header.getByRole('button', { name: 'Inbox', exact: true })
    ).toBeVisible()

    // Stage 3 -> Stage 4 (Campaign Inbox)
    await header.getByRole('button', { name: 'Inbox', exact: true }).click()
    await expect(page).toHaveURL(/.*\/campaign\?stage=4/)
    await expect(
      header.getByText('Stage 4 • Campaign Inbox & Sent Outreach')
    ).toBeVisible()
    await expect(
      header.getByRole('button', { name: 'Outreach Studio', exact: true })
    ).toBeVisible()
    await expect(
      header.getByRole('button', { name: 'Sales Inbox', exact: true })
    ).toBeVisible()

    // Stage 4 -> Stage 3 -> Stage 2 -> Stage 1 via destination back buttons
    await header.getByRole('button', { name: 'Outreach Studio', exact: true }).click()
    await expect(
      header.getByText('Stage 3 • Outreach Studio & Message Automation')
    ).toBeVisible()

    await header.getByRole('button', { name: 'Lead Explorer', exact: true }).click()
    await expect(
      header.getByText('Stage 2 • Lead Explorer & Qualified Prospects')
    ).toBeVisible()

    await header.getByRole('button', { name: 'Campaign', exact: true }).click()
    await expect(
      header.getByText('Stage 1 • Campaign Directory & Management')
    ).toBeVisible()
    await expect(
      header.getByRole('button', { name: 'Campaign', exact: true })
    ).toHaveCount(0)

    // Stage 1 -> Stage 2 -> Stage 3 -> Stage 4 -> Sales Inbox
    await page.getByRole('button', { name: 'Buka Prospek' }).first().click()
    await header.getByRole('button', { name: 'Outreach Studio', exact: true }).click()
    await header.getByRole('button', { name: 'Inbox', exact: true }).click()
    await header.getByRole('button', { name: 'Sales Inbox', exact: true }).click()
    await expect(page).toHaveURL(/.*\/inbox/)

    expect(consoleErrors).toEqual([])
  })
})

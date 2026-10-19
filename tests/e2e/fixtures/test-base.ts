import { test as base, expect, type Page } from '@playwright/test'

export class NexLeadsPage {
  constructor(public readonly page: Page) {}

  async gotoHome() {
    await this.page.goto('/')
    await expect(this.page).toHaveTitle(/NexLeads/i)
  }

  async selectNav(label: string) {
    const navBtn = this.page.getByRole('button', { name: label })
    await navBtn.click()
  }

  async expectActiveNav(label: string) {
    const navBtn = this.page.getByRole('button', { name: label })
    await expect(navBtn).toBeVisible()
  }
}

export const test = base.extend<{ nexLeads: NexLeadsPage }>({
  nexLeads: async ({ page }, use) => {
    const nexLeads = new NexLeadsPage(page)
    await use(nexLeads)
  },
})

export { expect }

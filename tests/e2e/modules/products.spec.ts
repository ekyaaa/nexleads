import { test, expect } from '../fixtures/test-base'

test.describe('Module: Products Catalog CRUD', () => {
  test('seeds dummy products on first load without [Demo] badges and supports full CRUD, search, sort, and empty state', async ({
    page,
  }) => {
    const consoleErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text())
      }
    })
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message)
    })

    await page.goto('/')
    await page.evaluate(() => window.localStorage.removeItem('nexleads_products_v1'))

    // 1. Navigate to Products via sidebar
    await page.getByRole('button', { name: 'Products', exact: true }).click()
    await expect(page).toHaveURL(/.*\/products/)
    await expect(
      page.getByText('Product Catalog', { exact: true })
    ).toBeVisible()
    await expect(
      page.getByRole('heading', { name: 'Katalog Produk', exact: true })
    ).toBeVisible()

    // 2. Seeds realistic dummy products on fresh visit with no [Demo] badge
    await expect(page.getByTestId('product-list')).toBeVisible()
    await expect(
      page.getByTestId('product-list').getByText('NexFlow Industrial Automation Suite')
    ).toBeVisible()
    await expect(
      page.getByTestId('product-list').getByText('NexFlow Vision QA Inspector')
    ).toBeVisible()
    await expect(page.getByText('[Demo]')).toHaveCount(0)

    // Switch to empty catalog state to verify empty state and first-product creation
    await page.evaluate(() => window.localStorage.setItem('nexleads_products_v1', '[]'))
    await page.reload()
    await expect(page.getByTestId('products-empty-state')).toBeVisible()
    await expect(page.getByText('Daftar Produk', { exact: true })).toHaveCount(0)

    // 3. Open Create modal from empty state and verify validation + Escape close
    await page.getByRole('button', { name: 'Tambah Produk Pertama' }).click()
    const createDialog = page.getByRole('dialog')
    await expect(createDialog).toBeVisible()

    await createDialog.getByRole('button', { name: 'Simpan Produk' }).click()
    await expect(createDialog.getByText('Nama produk wajib diisi.')).toBeVisible()
    await expect(createDialog.getByText('Deskripsi produk wajib diisi.')).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(createDialog).not.toBeVisible()

    // 4. Create first product and verify toast + selection + reload persistence
    await page.getByRole('button', { name: 'Tambah Produk', exact: true }).click()
    await expect(createDialog).toBeVisible()

    await createDialog.getByLabel(/Nama Produk/i).fill('Venturo Vision QA')
    await createDialog
      .getByLabel(/Deskripsi Produk/i)
      .fill('Sistem inspeksi kamera otomatis untuk mendeteksi cacat komponen logam pada lini conveyor.')
    await createDialog.getByRole('button', { name: 'Simpan Produk' }).click()

    await expect(createDialog).not.toBeVisible()
    await expect(page.getByRole('status')).toContainText(
      'Produk "Venturo Vision QA" berhasil ditambahkan.'
    )
    const detailPanel = page.getByTestId('product-detail-panel')
    await expect(
      detailPanel.getByRole('heading', { name: 'Venturo Vision QA', exact: true })
    ).toBeVisible()
    await expect(page.getByText('[Demo]')).toHaveCount(0)

    // Add second product for sort and search checks
    await page.getByRole('button', { name: 'Tambah Produk', exact: true }).click()
    await createDialog.getByLabel(/Nama Produk/i).fill('Alpha Sensor Line')
    await createDialog
      .getByLabel(/Deskripsi Produk/i)
      .fill('Sensor getaran untuk pemantauan mesin produksi.')
    await createDialog.getByRole('button', { name: 'Simpan Produk' }).click()
    await expect(
      detailPanel.getByRole('heading', { name: 'Alpha Sensor Line', exact: true })
    ).toBeVisible()

    // Verify persistence on page reload
    await page.reload()
    await expect(page).toHaveURL(/.*\/products/)
    await expect(
      page.getByTestId('product-detail-panel').getByRole('heading', {
        name: 'Alpha Sensor Line',
        exact: true,
      })
    ).toBeVisible()

    // 5. Edit selected product and verify updated content
    await page.getByRole('button', { name: 'Edit Produk', exact: true }).click()
    const editDialog = page.getByRole('dialog')
    await expect(editDialog).toBeVisible()
    await editDialog.getByLabel(/Nama Produk/i).fill('Alpha Sensor Pro')
    await editDialog
      .getByLabel(/Deskripsi Produk/i)
      .fill('Sensor getaran dan suhu terintegrasi untuk mesin produksi.')
    await editDialog.getByRole('button', { name: 'Simpan Perubahan' }).click()

    await expect(editDialog).not.toBeVisible()
    await expect(page.getByRole('status')).toContainText(
      'Produk "Alpha Sensor Pro" berhasil diperbarui.'
    )
    await expect(
      page.getByTestId('product-detail-panel').getByRole('heading', {
        name: 'Alpha Sensor Pro',
        exact: true,
      })
    ).toBeVisible()

    // 6. Search products -> no match -> reset search
    const searchInput = page.getByLabel('Cari Produk')
    await searchInput.fill('tidak-ada-produk-ini')
    await expect(page.getByTestId('products-search-empty')).toBeVisible()
    await page.getByRole('button', { name: 'Reset Pencarian' }).click()
    await expect(page.getByTestId('product-list')).toBeVisible()

    // 7. Sort products Z-A
    await page.getByLabel('Urutkan').selectOption('name_desc')
    const firstListItem = page.getByTestId('product-list').locator('button').first()
    await expect(firstListItem).toContainText('Venturo Vision QA')

    // 8. Delete both products (cancel first, then confirm both) -> Empty state
    await firstListItem.click()
    await page.getByRole('button', { name: 'Hapus', exact: true }).click()
    const deleteDialog = page.getByRole('dialog')
    await expect(deleteDialog).toBeVisible()
    await deleteDialog.getByRole('button', { name: 'Batal' }).click()
    await expect(deleteDialog).not.toBeVisible()

    await page.getByRole('button', { name: 'Hapus', exact: true }).click()
    await deleteDialog.getByRole('button', { name: 'Hapus Produk' }).click()
    await expect(page.getByRole('status')).toContainText('berhasil dihapus.')

    await page.getByRole('button', { name: 'Hapus', exact: true }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Hapus Produk' }).click()
    await expect(page.getByTestId('products-empty-state')).toBeVisible()

    expect(consoleErrors).toEqual([])
  })

  test('displays error state for corrupted localStorage and recovers via reset button', async ({
    page,
  }) => {
    await page.goto('/products')
    await page.evaluate(() => {
      window.localStorage.setItem('nexleads_products_v1', '{not-valid-json')
    })

    await page.reload()
    await expect(page.getByTestId('products-error-state')).toBeVisible()

    await page.getByRole('button', { name: 'Reset Penyimpanan' }).click()
    await expect(page.getByTestId('products-empty-state')).toBeVisible()
  })

  test('renders cleanly without horizontal overflow on mobile, tablet, and desktop and aligns header with content', async ({
    page,
  }) => {
    for (const viewport of [
      { width: 375, height: 812 },
      { width: 768, height: 1024 },
      { width: 1920, height: 1080 },
    ]) {
      await page.setViewportSize(viewport)
      await page.goto('/products')
      await expect(
        page.getByRole('heading', { name: 'Katalog Produk', exact: true })
      ).toBeVisible()

      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      )
      expect(hasOverflow).toBe(false)

      const alignmentDiff = await page.evaluate(() => {
        const headerInner = document.querySelector('header > div')
        const contentSection = document.querySelector('main section')
        if (!headerInner || !contentSection) return null
        const h = headerInner.getBoundingClientRect()
        const c = contentSection.getBoundingClientRect()
        return {
          leftDiff: Math.abs(h.left - c.left),
          rightDiff: Math.abs(h.right - c.right),
        }
      })
      expect(alignmentDiff).not.toBeNull()
      expect(alignmentDiff!.leftDiff).toBeLessThanOrEqual(1)
      expect(alignmentDiff!.rightDiff).toBeLessThanOrEqual(1)
    }
  })
})

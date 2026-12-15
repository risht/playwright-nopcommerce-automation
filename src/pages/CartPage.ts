import { Locator, Page, expect } from '@playwright/test'

export class CartPage {
    private page: Page
    private cartTable: Locator
    private proceedToCheckOutButton: Locator

    constructor(page: Page) {
        this.page = page
        this.cartTable = page.locator('#cart_info_table')
        this.proceedToCheckOutButton = page.locator('.check_out')
    }

    async verifyCartItem(
        productName: string,
        price: string,
        quantity: number,
        totalPricing: string
    ) {
        const productRow = this.cartTable
            .locator('tr[id^="product-"]')
            .filter({ hasText: productName })

        await expect(productRow.locator('.cart_description h4')).toHaveText(productName)
        await expect(productRow.locator('.cart_price')).toHaveText(price)
        await expect(productRow.locator('.cart_quantity')).toHaveText(quantity.toString())
        await expect(productRow.locator('.cart_total')).toHaveText(totalPricing)
    }

    async continueShopping() {
        await this.page.getByRole('button', { name: 'Continue Shopping' }).click()
    }

    async removeFromCart(productName: string) {
        const row = this.cartTable
            .locator('tr[id^="product-"]')
            .filter({ hasText: productName })
        const deleteBtn = row.locator('.cart_quantity_delete')

        await expect(deleteBtn).toBeVisible()
        await deleteBtn.scrollIntoViewIfNeeded()

        await expect(async () => {
            if ((await row.count()) > 0) {
                await deleteBtn.click()
            }
            await expect(row).toHaveCount(0, { timeout: 5000 })
        }).toPass({ timeout: 15000 })
    }

    async clearCart() {
        await this.page.goto('/view_cart')
        const rows = this.cartTable.locator('tr[id^="product-"]')

        while ((await rows.count()) > 0) {
            const name = (await rows.first().locator('.cart_description h4').textContent())?.trim()
            if (!name) throw new Error('Cart row has no product name')
            await this.removeFromCart(name)
        }
    }

    async verifyCartIsEmpty() {
        await expect(this.page.locator('#empty_cart')).toBeVisible()
        await expect(this.cartTable.locator('tr[id^="product-"]')).toHaveCount(0)
    }

    async proceedToCheckOut() {
    await expect(async () => {
        if (!this.page.url().includes('/checkout')) {
            await this.proceedToCheckOutButton.click()
        }
        await expect(this.page).toHaveURL(/\/checkout/, { timeout: 5000 })
    }).toPass({ timeout: 20000 })
    
}

}
import { Locator, Page, expect } from '@playwright/test'

export class CheckoutPage {

    private page: Page
    private deliveryAddress: Locator
    private billingAddress: Locator
    private commentTextArea:Locator
    private placeOrderButton:Locator

    constructor(page: Page) {
        this.page = page
        this.deliveryAddress = page.locator('#address_delivery')
        this.billingAddress = page.locator('#address_invoice')
        this.commentTextArea = page.locator('textarea[name="message"]')
        this.placeOrderButton = page.locator('a.check_out[href="/payment"]')

    }

    async verifyDeliveryAddress(fullName: string, address: string,
        cityStateZip: string, country: string, phone: string) {

        await expect(this.deliveryAddress).toContainText(fullName)
        await expect(this.deliveryAddress).toContainText(address)
        await expect(this.deliveryAddress).toContainText(cityStateZip)
        await expect(this.deliveryAddress).toContainText(country)
        await expect(this.deliveryAddress).toContainText(phone)
    }

    async verifyBillingAddress(fullName: string, address: string,
        cityStateZip: string, country: string, phone: string) {

        await expect(this.billingAddress).toContainText(fullName)
        await expect(this.billingAddress).toContainText(address)
        await expect(this.billingAddress).toContainText(cityStateZip)
        await expect(this.billingAddress).toContainText(country)
        await expect(this.billingAddress).toContainText(phone)
    }


    async enterOrderComment(comment:string)
    {
        await this.commentTextArea.fill(comment)
    }

   async clickPlaceOrder() {
        await this.placeOrderButton.click()
         await expect(this.page).toHaveURL(/\/payment/, { timeout: 20000 })
    }

}

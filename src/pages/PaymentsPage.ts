import { Locator, Page, expect } from '@playwright/test'

export class PaymentPage {


    private page: Page
    private nameOnCardInput: Locator
    private cardNumberInput: Locator
    private cvcInput: Locator
    private expiryMonthInput: Locator
    private expiryYearInput: Locator
    private payAndConfirmButton: Locator
    private orderPlacedHeading: Locator
    private confirmationMessage: Locator
    private continueButton: Locator


    constructor(page: Page) {
        this.page = page
        this.nameOnCardInput = page.locator('[data-qa="name-on-card"]')
        this.cardNumberInput = page.locator('[data-qa="card-number"]')
        this.cvcInput = page.locator('[data-qa="cvc"]')
        this.expiryMonthInput = page.locator('[data-qa="expiry-month"]')
        this.expiryYearInput = page.locator('[data-qa="expiry-year"]')
        this.payAndConfirmButton = page.locator('[data-qa="pay-button"]')
        this.orderPlacedHeading = page.locator('[data-qa="order-placed"]')
        this.confirmationMessage = page.getByText('Congratulations! Your order has been confirmed!')
        this.continueButton = page.locator('[data-qa="continue-button"]')
    }

     async fillPaymentDetails(nameOnCard: string, cardNumber: string,
        cvc: string, expiryMonth: string, expiryYear: string) {

        await this.nameOnCardInput.fill(nameOnCard)
        await this.cardNumberInput.fill(cardNumber)
        await this.cvcInput.fill(cvc)
        await this.expiryMonthInput.fill(expiryMonth)
        await this.expiryYearInput.fill(expiryYear)
    }

        async clickPayAndConfirm() {
            await this.payAndConfirmButton.click();

            await expect(
                this.page.locator('[data-qa="order-placed"]')
            ).toBeVisible({ timeout: 15000 });
        }

        async verifyOrderConfirmed() {
        await expect(
            this.page.locator('[data-qa="order-placed"]')
        ).toBeVisible();

        await expect(
            this.page.getByText('Congratulations! Your order has been confirmed!')
        ).toBeVisible();
    }
    
    async clickContinue() {
        await this.continueButton.click({ force: true })
        await expect(this.page).toHaveURL(/automationexercise\.com\/?$/)
    }


}
import { Locator, Page, expect } from '@playwright/test'
import { BasePage } from './BasePage'

export class LoginPage extends BasePage {
    private readonly emailInput: Locator
    private readonly passwordInput: Locator
    private readonly loginButton: Locator
    private readonly signupLoginLink: Locator
    private readonly loggedInText: Locator
    private readonly errorMessage: Locator

    constructor(page: Page) {
        super(page)
        this.emailInput = page.locator('[data-qa="login-email"]')
        this.passwordInput = page.locator('[data-qa="login-password"]')
        this.loginButton = page.locator('[data-qa="login-button"]')
        this.signupLoginLink = page.getByRole('link', { name: 'Signup / Login' })
        this.loggedInText = page.locator('.navbar-nav').getByText(/Logged in as/i)
        this.errorMessage = page.getByText('Your email or password is incorrect!')
    }

    async navigateToSignUpLogin() {
        await this.clickElement(this.signupLoginLink)
        await this.verifyElementVisible(this.emailInput, 15000)
    }

    async login(email: string, password: string) {
        await this.fillInput(this.emailInput, email)
        await this.fillInput(this.passwordInput, password)
        await this.clickElement(this.loginButton)
    }

    async verifyLoggedIn() {
        await this.verifyElementVisible(this.loggedInText, 10000)
    }

    async verifyLoginError() {
        await expect(async () => {
            if (!(await this.errorMessage.isVisible())) {
                await this.loginButton.click()
            }
            await expect(this.errorMessage).toBeVisible({ timeout: 5000 })
        }).toPass({ timeout: 20000 })
    }

    async verifyEmailValidationMessage() {
        const message = await this.emailInput.evaluate(
            (el: HTMLInputElement) => el.validationMessage
        )
        expect(message).not.toBe('')
    }

    async verifyPasswordValidationMessage() {
        const message = await this.passwordInput.evaluate(
            (el: HTMLInputElement) => el.validationMessage
        )
        expect(message).not.toBe('')
    }
}

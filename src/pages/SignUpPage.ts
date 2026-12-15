import { Locator, Page, expect } from '@playwright/test'
import { BasePage } from './BasePage'

export class SignUpPage extends BasePage {
    private readonly nameInput: Locator
    private readonly emailInput: Locator
    private readonly signupLoginLink: Locator
    private readonly signupButton: Locator
    private readonly titleRadio: Locator
    private readonly passwordInput: Locator
    private readonly dayDropdown: Locator
    private readonly monthDropdown: Locator
    private readonly yearDropdown: Locator
    private readonly firstNameInput: Locator
    private readonly lastNameInput: Locator
    private readonly addressInput: Locator
    private readonly countryDropdown: Locator
    private readonly stateInput: Locator
    private readonly cityInput: Locator
    private readonly zipcodeInput: Locator
    private readonly mobileInput: Locator
    private readonly createAccountButton: Locator
    private readonly accountCreatedText: Locator
    private readonly continueButton: Locator
    private readonly loggedInText: Locator

    constructor(page: Page) {
        super(page)
        this.nameInput = page.locator('[data-qa="signup-name"]')
        this.emailInput = page.locator('[data-qa="signup-email"]')
        this.signupLoginLink = page.getByRole('link', { name: 'Signup / Login' })
        this.signupButton = page.locator('[data-qa="signup-button"]')
        this.titleRadio = page.locator('#id_gender1')
        this.passwordInput = page.locator('[data-qa="password"]')
        this.dayDropdown = page.locator('[data-qa="days"]')
        this.monthDropdown = page.locator('[data-qa="months"]')
        this.yearDropdown = page.locator('[data-qa="years"]')
        this.firstNameInput = page.locator('[data-qa="first_name"]')
        this.lastNameInput = page.locator('[data-qa="last_name"]')
        this.addressInput = page.locator('[data-qa="address"]')
        this.countryDropdown = page.locator('[data-qa="country"]')
        this.stateInput = page.locator('[data-qa="state"]')
        this.cityInput = page.locator('[data-qa="city"]')
        this.zipcodeInput = page.locator('[data-qa="zipcode"]')
        this.mobileInput = page.locator('[data-qa="mobile_number"]')
        this.createAccountButton = page.locator('[data-qa="create-account"]')
        this.accountCreatedText = page.locator('[data-qa="account-created"]')
        this.continueButton = page.locator('[data-qa="continue-button"]')
        this.loggedInText = page.locator('.navbar-nav').getByText('Logged in as')
    }

    async navigateToSignUpLogin() {
        await this.clickElement(this.signupLoginLink)
        await expect(this.page).toHaveURL(/\/login(?:[?#].*)?$/, { timeout: 15000 })
        await this.verifyElementVisible(this.nameInput, 10000)
    }

    async signup(name: string, email: string) {
        await this.fillInput(this.nameInput, name)
        await this.fillInput(this.emailInput, email)
        await this.clickElement(this.signupButton)
        await this.verifyElementVisible(this.passwordInput, 15000)
    }

    async fillAccountInformation(password: string, day: string, month: string, year: string) {
        await this.clickElement(this.titleRadio)
        await this.fillInput(this.passwordInput, password)
        await this.dayDropdown.selectOption(day)
        await this.monthDropdown.selectOption(month)
        await this.yearDropdown.selectOption(year)
    }

    async fillAddressInformation(
        firstName: string,
        lastName: string,
        address: string,
        country: string,
        state: string,
        city: string,
        zipcode: string,
        mobile: string
    ) {
        await this.fillInput(this.firstNameInput, firstName)
        await this.fillInput(this.lastNameInput, lastName)
        await this.fillInput(this.addressInput, address)
        await this.countryDropdown.selectOption(country)
        await this.fillInput(this.stateInput, state)
        await this.fillInput(this.cityInput, city)
        await this.fillInput(this.zipcodeInput, zipcode)
        await this.fillInput(this.mobileInput, mobile)
    }

    async clickCreateAccount() {
        await this.createAccountButton.scrollIntoViewIfNeeded()
        await expect(async () => {
            if (!this.page.url().includes('/account_created')) {
                await this.createAccountButton.click()
            }
            await expect(this.page).toHaveURL(/\/account_created/, { timeout: 5000 })
        }).toPass({ timeout: 25000 })
    }

    async clickContinueAfterRegistration() {
        await expect(async () => {
            if (this.page.url().includes('/account_created')) {
                await this.continueButton.click()
            }
            await expect(this.loggedInText).toBeVisible({ timeout: 5000 })
        }).toPass({ timeout: 25000 })
    }

    async verifyAccountCreated() {
        await expect(this.page).toHaveURL(/\/account_created/, { timeout: 10000 })
        await this.verifyElementVisible(this.accountCreatedText, 10000)
    }

    async verifyLoggedInUser(username: string) {
        await this.verifyElementVisible(this.loggedInText, 15000)
        await expect(this.loggedInText).toContainText(`Logged in as ${username}`)
    }
}


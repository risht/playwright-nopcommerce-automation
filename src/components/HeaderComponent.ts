import { Page, Locator } from '@playwright/test'
import { BasePage } from '../pages/BasePage'

export class HeaderComponent {
    private readonly basePage: BasePage
    private readonly homeLink: Locator
    private readonly productsLink: Locator
    private readonly cartLink: Locator
    private readonly loginLink: Locator
    private readonly contactUsLink: Locator

    constructor(page: Page) {
        this.basePage = new BasePage(page)
        this.homeLink = page.getByRole('link', { name: 'Home' })
        this.productsLink = page.getByRole('link', { name: 'Products' })
        this.cartLink = page.getByRole('link', { name: 'Cart' })
        this.loginLink = page.getByRole('link', { name: 'Signup / Login' })
        this.contactUsLink = page.getByRole('link', { name: 'Contact us' })
    }

    async navigateToHome(): Promise<void> {
        await this.basePage.clickElement(this.homeLink)
    }

    async navigateToProducts(): Promise<void> {
        await this.basePage.clickElement(this.productsLink)
    }

    async navigateToCart(): Promise<void> {
        await this.basePage.clickElement(this.cartLink)
    }

    async navigateToLogin(): Promise<void> {
        await this.basePage.clickElement(this.loginLink)
    }

    async navigateToContact(): Promise<void> {
        await this.basePage.clickElement(this.contactUsLink)
    }
}
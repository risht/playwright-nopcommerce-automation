import { Locator, Page, expect } from '@playwright/test'
import { BasePage } from './BasePage'
import { HeaderComponent } from '../components/HeaderComponent'

export class ProductsPage extends BasePage {
    readonly header: HeaderComponent
    private readonly searchInput: Locator
    private readonly searchButton: Locator
    private readonly searchProductsHeading: Locator
    private readonly searchedProduct: Locator
    private readonly viewProduct: Locator
    private readonly productInformation: Locator
    private readonly quantityInput: Locator
    private readonly addToCartButton: Locator
    private readonly cartModal: Locator
    private readonly viewCartLink: Locator
    private readonly continueShoppingButton: Locator

    constructor(page: Page) {
        super(page)
        this.header = new HeaderComponent(page)
        this.searchInput = page.locator('#search_product')
        this.searchButton = page.locator('#submit_search')
        this.searchProductsHeading = page.getByRole('heading', { name: 'Searched Products' })
        this.searchedProduct = page.locator('.productinfo p')
        this.viewProduct = page.getByRole('link', { name: 'View Product' })
        this.productInformation = page.locator('.product-information')
        this.quantityInput = page.locator('#quantity')
        this.addToCartButton = this.productInformation.locator('button.cart')
        this.cartModal = page.locator('#cartModal')
        this.viewCartLink = this.cartModal.getByRole('link', { name: 'View Cart' })
        this.continueShoppingButton = this.cartModal.getByRole('button', { name: 'Continue Shopping' })
    }

    async navigateToProducts() {
        await this.page.goto('/products', {
            waitUntil: 'domcontentloaded'
        })

        await this.verifyElementVisible(this.searchInput, 15000)
    }

    private async submitSearchAndVerifyUrl(productName: string) {
        const encodedName = encodeURIComponent(productName).replace(/%20/g, '(%20|\\+)')
        const expectedUrlPattern = new RegExp(`/products(\\?search=${encodedName})?$`)

        await this.fillInput(this.searchInput, productName)
        await this.clickElement(this.searchButton)

        try {
            await expect(this.searchProductsHeading).toBeVisible({ timeout: 6000 })
        } catch {
            // Re-submit once if Firefox clicked before the form handler attached
            await this.fillInput(this.searchInput, productName)
            await this.clickElement(this.searchButton)
        }

        await expect(this.page).toHaveURL(expectedUrlPattern, { timeout: 25000 })
    }

    async searchProducts(productName: string) {
        if (!(await this.searchInput.isVisible())) {
            await this.navigateToProducts()
        }

        await this.submitSearchAndVerifyUrl(productName)

        await this.verifyElementVisible(this.searchProductsHeading, 20000)

        await this.verifyElementVisible(
            this.searchedProduct.filter({ hasText: productName }).first(),
            15000
        )
    }

    async searchWithNoResults(productName: string) {
        if (!(await this.searchInput.isVisible())) {
            await this.navigateToProducts()
        }

        await this.submitSearchAndVerifyUrl(productName)

        await this.verifyElementVisible(this.searchProductsHeading, 20000)

        await expect(this.searchedProduct).toHaveCount(0, {
            timeout: 15000
        })
    }

    async viewProducts(productName: string) {
        const viewLink = this.page
            .locator('.product-image-wrapper')
            .filter({ hasText: productName })
            .first()
            .locator(this.viewProduct)

        await this.clickElement(viewLink)

        await expect(this.page).toHaveURL(
            /\/product_details\/\d+$/,
            { timeout: 15000 }
        )

        await this.page.waitForLoadState('domcontentloaded')
        await this.verifyElementVisible(this.productInformation, 15000)
    }

    async verifyProductDetails(
        productName: string,
        category: string,
        price: string,
        quantity: number,
        availability: string,
        condition: string,
        brand: string
    ) {
        await expect(this.productInformation.locator('h2')).toHaveText(productName)
        await expect(this.productInformation).toContainText(category)
        await expect(this.productInformation).toContainText(price)
        await expect(this.quantityInput).toHaveValue(quantity.toString())
        await expect(this.productInformation).toContainText(availability)
        await expect(this.productInformation).toContainText(condition)
        await expect(this.productInformation).toContainText(brand)
    }

    async updateQuantity(quantity: number) {
        await this.fillInput(this.quantityInput, quantity.toString())
    }

    async addToCart() {
        await this.clickElement(this.addToCartButton)

        try {
            await expect(this.cartModal).toBeVisible({
                timeout: 4000
            })
        } catch {
            await this.clickElement(this.addToCartButton)
            await expect(this.cartModal).toBeVisible({
                timeout: 15000
            })
        }

        await this.verifyElementVisible(
            this.cartModal.getByText('Added!', { exact: true })
        )
    }

    async continueShopping() {
        await this.clickElement(this.continueShoppingButton)
        await expect(this.cartModal).toBeHidden({ timeout: 10000 })
    }

    async viewCart() {
        await this.clickElement(this.viewCartLink)
        await expect(this.page).toHaveURL(/\/view_cart/, { timeout: 10000 })
        await this.verifyElementVisible(this.page.locator('#cart_info_table'), 10000)
    }
}

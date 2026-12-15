import { Page, Locator, expect } from '@playwright/test'

export class BasePage {
    protected readonly page: Page

    constructor(page: Page) {
        this.page = page
    }

    async clickElement(
        locator: Locator,
        options?: { timeout?: number; force?: boolean; noWaitAfter?: boolean }
    ): Promise<void> {
        const timeout = options?.timeout ?? 30000
        await expect(locator).toBeVisible({ timeout })
        await locator.scrollIntoViewIfNeeded()
        await locator.click({
            timeout,
            ...(options?.force !== undefined && { force: options.force }),
            noWaitAfter: options?.noWaitAfter ?? true,
        })
    }

    async fillInput(
        locator: Locator,
        text: string,
        timeout: number = 15000
    ): Promise<void> {
        await expect(locator).toBeVisible({ timeout })
        await locator.fill(text, { timeout })
        await expect(locator).toHaveValue(text, { timeout })
    }

    async verifyElementVisible(
        locator: Locator,
        timeout: number = 20000
    ): Promise<void> {
        await expect(locator).toBeVisible({ timeout })
    }
}

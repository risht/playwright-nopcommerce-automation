import { test as base } from '@playwright/test'
import { ProductsPage } from '../pages/ProductsPage'

type MyFixtures = {
    productsPage: ProductsPage
}

const ALLOWED_CDNS = [
    'automationexercise.com',
    'googleapis.com',
    'gstatic.com',
    'cloudflare.com',
    'bootstrapcdn.com',
    'jsdelivr.net',
    'jquery.com',
]

export const test = base.extend<MyFixtures>({
    page: async ({ page }, use) => {
        // Block ad/analytics trackers while allowing required jQuery/Bootstrap CDNs
        await page.route('**/*', (route) => {
            const url = route.request().url()
            if (url.startsWith('data:') || url.startsWith('blob:')) {
                return route.continue()
            }

            try {
                const { hostname } = new URL(url)
                const isAllowed = ALLOWED_CDNS.some(
                    (domain) => hostname === domain || hostname.endsWith(`.${domain}`)
                )
                if (isAllowed) {
                    return route.continue()
                }
            } catch {
                return route.continue()
            }

            return route.abort()
        })

        // Hide any ad containers so they never intercept clicks
        await page.addInitScript(() => {
            const injectStyle = () => {
                if (document.getElementById('pw-hide-ads')) return
                const style = document.createElement('style')
                style.id = 'pw-hide-ads'
                style.innerHTML = `
                    ins.adsbygoogle,
                    iframe[id^="aswift_"],
                    div[id^="aswift_"],
                    #google_vignette {
                        display: none !important;
                        pointer-events: none !important;
                    }
                `
                ;(document.head || document.documentElement).appendChild(style)
            }

            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', injectStyle)
            } else {
                injectStyle()
            }
        })

        // Use 'domcontentloaded' so scripts & event handlers are attached before interacting
        const originalGoto = page.goto.bind(page)
        page.goto = async (url, options) => {
            try {
                return await originalGoto(url, {
                    ...options,
                    timeout: options?.timeout ?? 30000,
                    waitUntil: 'domcontentloaded',
                })
            } catch {
                return await originalGoto(url, {
                    ...options,
                    timeout: 45000,
                    waitUntil: 'domcontentloaded',
                })
            }
        }

        await use(page)
    },

    productsPage: async ({ page }, use) => {
        await use(new ProductsPage(page))
    },
})

export { expect } from '@playwright/test'

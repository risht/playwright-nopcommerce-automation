import { test } from '../../src/fixtures/testFixtures'
import { PageFactory } from '../../src/factories/PageFactory'
import { generateUserData } from '../../src/test-data/UserData'

// Override global user.json so all login tests start logged out
test.use({ storageState: { cookies: [], origins: [] } })

test.describe('Positive Login Flow', {
    tag: ['@smoke', '@regression']
}, () => {
    const testUser = generateUserData()

    test.beforeAll(async ({ browser }) => {
        test.setTimeout(180000) // registration on the shared site needs more than the 60s default

        const context = await browser.newContext({ storageState: { cookies: [], origins: [] } })
        try {
            const page = await context.newPage()
            const signupPage = PageFactory.createSignUpPage(page)

            await page.goto('/', { waitUntil: 'domcontentloaded' })
            await signupPage.navigateToSignUpLogin()
            await signupPage.signup(testUser.username, testUser.email)
            await signupPage.fillAccountInformation(
                testUser.password,
                testUser.day,
                testUser.month,
                testUser.year
            )
            await signupPage.fillAddressInformation(
                testUser.firstName,
                testUser.lastName,
                testUser.address,
                testUser.country!,
                testUser.state,
                testUser.city,
                testUser.zipcode,
                testUser.mobile
            )
            await signupPage.clickCreateAccount()
            await signupPage.verifyAccountCreated()
        } finally {
            await context.close()
        }
    })

    test('User can login successfully', async ({ page }) => {
        await page.goto('/', { waitUntil: 'domcontentloaded' })
        const loginPage = PageFactory.createLoginPage(page)

        await loginPage.navigateToSignUpLogin()
        await loginPage.login(testUser.email, testUser.password)
        await loginPage.verifyLoggedIn()
    })
})

test.describe('Negative Login Validations', {
    tag: '@regression'
}, () => {
    test.beforeEach(async ({ page }) => {
        // Block slow third-party ad scripts that stall header rendering
        await page.route('**/*', (route) => {
            const url = route.request().url()
            if (
                url.includes('doubleclick.net') ||
                url.includes('googlesyndication.com') ||
                url.includes('google-analytics.com')
            ) {
                return route.abort()
            }
            return route.continue()
        })

        await page.goto('/login', { waitUntil: 'domcontentloaded' })
    })

    test('Login fails with invalid password', async ({ page }) => {
        const loginPage = PageFactory.createLoginPage(page)

        await loginPage.login('validuser@example.com', 'wrongPassword999')
        await loginPage.verifyLoginError()
    })

    test('Login fails with unregistered email', async ({ page }) => {
        const loginPage = PageFactory.createLoginPage(page)

        await loginPage.login(`unregistered_${Date.now()}@gmail.com`, 'SomePass@123')
        await loginPage.verifyLoginError()
    })

    test('Login fails with empty email and password', async ({ page }) => {
        const loginPage = PageFactory.createLoginPage(page)

        await loginPage.login('', '')
        await loginPage.verifyEmailValidationMessage()
        await loginPage.verifyPasswordValidationMessage()
    })

    test('Login fails with empty password', async ({ page }) => {
        const loginPage = PageFactory.createLoginPage(page)

        await loginPage.login('validuser@example.com', '')
        await loginPage.verifyPasswordValidationMessage()
    })

    test('Login fails with invalid email format', async ({ page }) => {
        const loginPage = PageFactory.createLoginPage(page)

        await loginPage.login('invalid-email-format', 'SomePass@123')
        await loginPage.verifyEmailValidationMessage()
    })
})

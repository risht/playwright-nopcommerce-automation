import { test } from '../../src/fixtures/testFixtures'
import { PageFactory } from '../../src/factories/PageFactory'
import { generateUserData } from '../../src/test-data/UserData'

// Start logged out so the "Signup / Login" link is visible
test.use({ storageState: { cookies: [], origins: [] } })

test(
    'User can signup successfully',
    { tag: ['@smoke', '@regression'] },
    async ({ page }) => {
        test.setTimeout(60000)
        await page.goto('/', { waitUntil: 'domcontentloaded' })

        const signupPage = PageFactory.createSignUpPage(page)
        const userData = generateUserData()

        await signupPage.navigateToSignUpLogin()
        await signupPage.signup(userData.username, userData.email)
        await signupPage.fillAccountInformation(
            userData.password,
            userData.day,
            userData.month,
            userData.year
        )
        await signupPage.fillAddressInformation(
            userData.firstName,
            userData.lastName,
            userData.address,
            userData.country!,
            userData.state,
            userData.city,
            userData.zipcode,
            userData.mobile
        )
        await signupPage.clickCreateAccount()
        await signupPage.verifyAccountCreated()
        await signupPage.clickContinueAfterRegistration()
        await signupPage.verifyLoggedInUser(userData.username)
    }
)

import fs from 'fs';
import { test } from '../../src/fixtures/testFixtures';
import { PageFactory } from '../../src/factories/PageFactory';
import { generateUserData } from '../../src/test-data/UserData';

const authFile = 'playwright/.auth/user.json';

test('create account and save authenticated state', async ({ page }) => {
    // Skip slow UI registration if auth state was already generated
    if (fs.existsSync(authFile)) {
        return;
    }

    const testUser = generateUserData();

    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const signupPage = PageFactory.createSignUpPage(page);

    await signupPage.navigateToSignUpLogin();
    await signupPage.signup(testUser.username, testUser.email);

    await signupPage.fillAccountInformation(
        testUser.password,
        testUser.day,
        testUser.month,
        testUser.year
    );

    await signupPage.fillAddressInformation(
        testUser.firstName,
        testUser.lastName,
        testUser.address,
        testUser.country!,
        testUser.state,
        testUser.city,
        testUser.zipcode,
        testUser.mobile
    );

    await signupPage.clickCreateAccount();
    await signupPage.verifyAccountCreated();

    await signupPage.clickContinueAfterRegistration();
    await signupPage.verifyLoggedInUser(testUser.username);

    await page.context().storageState({
        path: authFile,
    });
});

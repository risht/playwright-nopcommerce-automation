import { expect, test } from '../../src/fixtures/testFixtures'
import { productData } from '../../src/test-data/productData'
import { PageFactory } from '../../src/factories/PageFactory'
import { generateUserData } from '../../src/test-data/UserData'

test(
    'User can add a product to cart, verify cart details and remove the product',
    { tag: ['@smoke', '@regression'] },
    async ({ page, productsPage }) => {
        test.setTimeout(90000)
        await page.goto('/', { waitUntil: 'domcontentloaded' })

        const cartpage = PageFactory.createCartPage(page)
        const { sleevelessDress, menTshirt } = productData

        // Start from an empty cart so earlier runs or retries don't inflate quantities
        await cartpage.clearCart()

        // 1. Search for first product, verify details, update quantity, and add to cart
        await productsPage.navigateToProducts()
        await productsPage.searchProducts(sleevelessDress.searchTerm)
        await productsPage.viewProducts(sleevelessDress.name)
        await productsPage.verifyProductDetails(
            sleevelessDress.name,
            sleevelessDress.category,
            sleevelessDress.price,
            1,
            sleevelessDress.availability,
            sleevelessDress.condition,
            sleevelessDress.brand
        )
        await productsPage.updateQuantity(sleevelessDress.quantity)
        await productsPage.addToCart()
        await productsPage.continueShopping()

        // 2. Search for second product, verify details, update quantity, and add to cart
        await productsPage.navigateToProducts()
        await productsPage.searchProducts(menTshirt.searchTerm)
        await productsPage.viewProducts(menTshirt.name)
        await productsPage.verifyProductDetails(
            menTshirt.name,
            menTshirt.category,
            menTshirt.price,
            1,
            menTshirt.availability,
            menTshirt.condition,
            menTshirt.brand
        )
        await productsPage.updateQuantity(menTshirt.quantity)
        await productsPage.addToCart()

        // 3. View cart, verify both products with updated quantities, and remove them
        await productsPage.viewCart()

        await cartpage.verifyCartItem(
            sleevelessDress.name,
            sleevelessDress.price,
            sleevelessDress.quantity,
            sleevelessDress.total
        )

        await cartpage.verifyCartItem(
            menTshirt.name,
            menTshirt.price,
            menTshirt.quantity,
            menTshirt.total
        )

        await cartpage.removeFromCart(sleevelessDress.name)
        await cartpage.removeFromCart(menTshirt.name)
        await cartpage.verifyCartIsEmpty()
    }
)

test.describe(
    'Guest Registration and Checkout Flow',
    { tag: ['@smoke', '@regression'] },
    () => {
        test.use({ storageState: { cookies: [], origins: [] } })

        test('User can register and place an order successfully', async ({ page, productsPage }) => {
            test.setTimeout(120000)
            await page.goto('/', { waitUntil: 'domcontentloaded' })

            const signupPage = PageFactory.createSignUpPage(page)
            const cartpage = PageFactory.createCartPage(page)
            const checkoutPage = PageFactory.createCheckoutPage(page)
            const paymentPage = PageFactory.createPaymentPage(page)
            const { sleevelessDress, menTshirt } = productData
            const userData = generateUserData()

            // 1. Register new user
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

            // 2. Add first product (Sleeveless Dress)
            await productsPage.navigateToProducts()
            await productsPage.searchProducts(sleevelessDress.searchTerm)
            await productsPage.viewProducts(sleevelessDress.name)
            await productsPage.verifyProductDetails(
                sleevelessDress.name,
                sleevelessDress.category,
                sleevelessDress.price,
                1,
                sleevelessDress.availability,
                sleevelessDress.condition,
                sleevelessDress.brand
            )
            await productsPage.updateQuantity(sleevelessDress.quantity)
            await productsPage.addToCart()
            await productsPage.continueShopping()

            // 3. Add second product (Men Tshirt)
            await productsPage.navigateToProducts()
            await productsPage.searchProducts(menTshirt.searchTerm)
            await productsPage.viewProducts(menTshirt.name)
            await productsPage.verifyProductDetails(
                menTshirt.name,
                menTshirt.category,
                menTshirt.price,
                1,
                menTshirt.availability,
                menTshirt.condition,
                menTshirt.brand
            )
            await productsPage.updateQuantity(menTshirt.quantity)
            await productsPage.addToCart()
            await productsPage.viewCart()

            // 4. Verify cart items and proceed to checkout
            await cartpage.verifyCartItem(
                sleevelessDress.name,
                sleevelessDress.price,
                sleevelessDress.quantity,
                sleevelessDress.total
            )
            await cartpage.verifyCartItem(
                menTshirt.name,
                menTshirt.price,
                menTshirt.quantity,
                menTshirt.total
            )

            await cartpage.proceedToCheckOut()
            await expect(page).toHaveURL(/checkout/, { timeout: 15000 })

            // 5. Verify delivery and billing addresses
            await checkoutPage.verifyDeliveryAddress(
                userData.fullName,
                userData.address,
                userData.cityStateZip,
                userData.country!,
                userData.mobile
            )
            await checkoutPage.verifyBillingAddress(
                userData.fullName,
                userData.address,
                userData.cityStateZip,
                userData.country!,
                userData.mobile
            )

            // 6. Enter order comment and place order
            await checkoutPage.enterOrderComment('Please deliver between 9 AM and 5 PM.')
            await checkoutPage.clickPlaceOrder()

            // 7. Fill payment details and confirm order
            await paymentPage.fillPaymentDetails(
                userData.payment.nameOnCard,
                userData.payment.cardNumber,
                userData.payment.cvc,
                userData.payment.expiryMonth,
                userData.payment.expiryYear
            )
            await paymentPage.clickPayAndConfirm()
            await paymentPage.verifyOrderConfirmed()
            await paymentPage.clickContinue()
        })
    }
)

test(
    'Search with no matching results displays empty product list',
    { tag: '@regression' },
    async ({ productsPage }) => {
        await productsPage.navigateToProducts()
        await productsPage.searchWithNoResults('XYZ12345')
    }
)

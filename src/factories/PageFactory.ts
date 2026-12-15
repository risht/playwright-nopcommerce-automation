import { Page } from '@playwright/test';

import { ProductsPage } from '../pages/ProductsPage';
import { LoginPage } from '../pages/LoginPage';
import { SignUpPage } from '../pages/SignUpPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { PaymentPage } from '../pages/PaymentsPage';

export class PageFactory {

    static createProductsPage(page: Page): ProductsPage {
        return new ProductsPage(page);
    }

    static createSignUpPage(page: Page): SignUpPage {
        return new SignUpPage(page);
    }

    static createLoginPage(page: Page): LoginPage {
        return new LoginPage(page);
    }

    static createCartPage(page: Page): CartPage {
        return new CartPage(page);
    }

    static createCheckoutPage(page: Page): CheckoutPage {
        return new CheckoutPage(page);
    }

    static createPaymentPage(page: Page): PaymentPage {
        return new PaymentPage(page);
    }

}
const { test, expect } = require('@playwright/test');
const path = require('path');

/**
 * SmartCart - Playwright Automated End-to-End Browser Test Suite
 * SDET Challenge: Mini Checkout and Browser Test Suite
 *
 * Verifies core customer journeys, input validation, real-time calculations,
 * and idempotency / duplicate-order prevention.
 */

// Target local index.html using file:// protocol for zero-dependency execution
const CHECKOUT_PAGE_URL = `file://${path.resolve(__dirname, '../index.html').replace(/\\/g, '/')}`;

test.describe('Mini Checkout - Customer Journey & SDET Automation Suite', () => {

  test.beforeEach(async ({ page }) => {
    // Start each check from a clean state as required by the specification
    await page.goto(CHECKOUT_PAGE_URL);
    await page.waitForLoadState('domcontentloaded');
  });

  // =========================================================================
  // CHECK 1: Successful Checkout Produces a Confirmation
  // =========================================================================
  test('Check 1: Successful checkout produces a valid confirmation with unique reference', async ({ page }) => {
    // 1. Arrange & Verify clean initial state
    const customerNameInput = page.locator('#customer-name');
    const placeOrderBtn = page.locator('#place-order-btn');
    const confirmationView = page.locator('#confirmation-view');
    const checkoutView = page.locator('#checkout-view');

    await expect(customerNameInput).toHaveValue('');
    await expect(confirmationView).toBeHidden();
    await expect(checkoutView).toBeVisible();

    // 2. Act: Customer enters name and submits order
    await customerNameInput.fill('Alex Morgan');
    await page.locator('#customer-email').fill('alex.morgan@example.com');

    // Click Place Order
    await placeOrderBtn.click();

    // 3. Assert on customer-visible confirmation details (no fixed waits)
    await expect(confirmationView).toBeVisible();
    await expect(checkoutView).toBeHidden();

    // Verify confirmation content
    const orderRefLocator = page.locator('#conf-order-reference');
    await expect(orderRefLocator).toBeVisible();
    await expect(orderRefLocator).toContainText(/^ORD-[A-Z0-9]+-[A-Z0-9]+$/);

    const confCustomerName = page.locator('#conf-customer-name');
    await expect(confCustomerName).toHaveText('Alex Morgan');

    // Verify total paid reflects default products ($99.00 + $149.00 = $248.00)
    const confTotalPaid = page.locator('#conf-total-paid');
    await expect(confTotalPaid).toHaveText('$248.00');

    // Verify user can start a new order and return to clean state
    await page.locator('#start-new-order-btn').click();
    await expect(checkoutView).toBeVisible();
    await expect(confirmationView).toBeHidden();
    await expect(customerNameInput).toHaveValue('');
  });

  // =========================================================================
  // CHECK 2: Missing Required Field Blocks Checkout & Preserves Input
  // =========================================================================
  test('Check 2: Missing required field blocks checkout, shows clear validation, and preserves input', async ({ page }) => {
    // 1. Arrange: Leave required 'Full Name' blank, but enter optional email
    const customerNameInput = page.locator('#customer-name');
    const customerEmailInput = page.locator('#customer-email');
    const placeOrderBtn = page.locator('#place-order-btn');
    const confirmationView = page.locator('#confirmation-view');
    const validationBanner = page.locator('#validation-banner');
    const nameFieldError = page.locator('#customer-name-error');

    await customerNameInput.fill('');
    await customerEmailInput.fill('preserved_user@example.com');

    // 2. Act: Attempt to place order without name
    await placeOrderBtn.click();

    // 3. Assert: Order confirmation MUST NOT appear
    await expect(confirmationView).toBeHidden();

    // Assert: Visual validation alerts are clearly displayed
    await expect(validationBanner).toBeVisible();
    await expect(validationBanner).toContainText('Missing Information:');
    await expect(nameFieldError).toBeVisible();
    await expect(nameFieldError).toHaveText('Please enter your full name before placing your order.');

    // Assert: Input attribute marks field as invalid for accessibility
    await expect(customerNameInput).toHaveAttribute('aria-invalid', 'true');

    // Assert: Previously entered input is preserved
    await expect(customerEmailInput).toHaveValue('preserved_user@example.com');

    // Assert: Place Order button remains active so the customer can correct the mistake
    await expect(placeOrderBtn).toBeEnabled();
  });

  // =========================================================================
  // CHECK 3: Quantity Change Updates Exact Total
  // =========================================================================
  test('Check 3: Quantity change updates the exact line total and order grand total', async ({ page }) => {
    // 1. Initial State assertions
    // Synthetic Catalog:
    // Headphones: $99.00 (qty 1)
    // Keyboard:   $149.00 (qty 1)
    // Grand Total: $248.00
    const grandTotalLocator = page.locator('#summary-grand-total');
    const headphonesLineTotal = page.locator('[data-line-total-for="prod-headphones"]');
    const keyboardLineTotal = page.locator('[data-line-total-for="prod-keyboard"]');

    await expect(grandTotalLocator).toHaveText('$248.00');
    await expect(headphonesLineTotal).toHaveText('$99.00');
    await expect(keyboardLineTotal).toHaveText('$149.00');

    // 2. Act: Increase Headphones quantity from 1 to 3
    const headphonesPlusBtn = page.locator('.btn-qty-plus[data-product-id="prod-headphones"]');
    await headphonesPlusBtn.click(); // Qty -> 2
    await headphonesPlusBtn.click(); // Qty -> 3

    // 3. Assert exact updated calculations:
    // Headphones (3 * $99.00 = $297.00)
    // Keyboard   (1 * $149.00 = $149.00)
    // New Grand Total = $297.00 + $149.00 = $446.00
    await expect(headphonesLineTotal).toHaveText('$297.00');
    await expect(keyboardLineTotal).toHaveText('$149.00');
    await expect(grandTotalLocator).toHaveText('$446.00');

    // 4. Act: Decrease Keyboard quantity from 1 to 0 (triggers removal)
    const keyboardMinusBtn = page.locator('.btn-qty-minus[data-product-id="prod-keyboard"]');
    await keyboardMinusBtn.click(); // Qty -> 0 -> removes from cart

    // 5. Assert: Keyboard is removed and Grand Total updates to only Headphones ($297.00)
    await expect(page.locator('[data-cart-item-id="prod-keyboard"]')).toHaveCount(0);
    await expect(grandTotalLocator).toHaveText('$297.00');
  });

  // =========================================================================
  // BONUS SDET CHECK 4: Empty Cart Checkout Guard
  // =========================================================================
  test('Check 4: Empty cart blocks checkout and displays clear empty-cart validation', async ({ page }) => {
    // 1. Arrange: Clear all items from the cart
    await page.locator('#clear-cart-btn').click();

    await expect(page.locator('#cart-empty-state')).toBeVisible();
    await expect(page.locator('#summary-grand-total')).toHaveText('$0.00');

    // Customer enters their name
    await page.locator('#customer-name').fill('Alex Morgan');

    // 2. Act: Attempt to place order with empty cart
    await page.locator('#place-order-btn').click();

    // 3. Assert: Order is blocked, confirmation is hidden
    await expect(page.locator('#confirmation-view')).toBeHidden();

    // Assert: Validation banner specifies empty cart condition
    const validationBanner = page.locator('#validation-banner');
    await expect(validationBanner).toBeVisible();
    await expect(validationBanner).toContainText('Cart is Empty:');

    // Assert: Customer entered name is preserved
    await expect(page.locator('#customer-name')).toHaveValue('Alex Morgan');
  });

  // =========================================================================
  // BONUS SDET CHECK 5: Rapid Double-Click Protection (Idempotency)
  // =========================================================================
  test('Check 5: Rapid double-click on Place Order does not produce two confirmations or references', async ({ page }) => {
    // 1. Arrange: Fill required information
    await page.locator('#customer-name').fill('Double Click Tester');

    const placeOrderBtn = page.locator('#place-order-btn');

    // 2. Act: Rapidly trigger double click on Place Order button
    // In browser, dispatch double click event or two immediate clicks
    await placeOrderBtn.click({ delay: 5 });
    // Attempt second click immediately while submission is in-flight
    await placeOrderBtn.click({ force: true }).catch(() => {});

    // 3. Assert: Exactly one confirmation view is displayed
    const confirmationView = page.locator('#confirmation-view');
    await expect(confirmationView).toBeVisible();

    // Assert: Only a single order reference element exists and has valid value
    const orderRefs = page.locator('#conf-order-reference');
    await expect(orderRefs).toHaveCount(1);
    await expect(orderRefs).toContainText(/^ORD-[A-Z0-9]+-[A-Z0-9]+$/);

    // Assert: Customer name matches single order
    await expect(page.locator('#conf-customer-name')).toHaveText('Double Click Tester');
  });

});

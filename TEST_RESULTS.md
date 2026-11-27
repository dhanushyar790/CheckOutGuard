# SmartCart: Automated & Manual Test Execution Results

**Date**: November 27, 2026  
**Candidate**: Dhanushya R  
**Track**: SDET Intern  
**Challenge**: Mini Checkout and Browser Test Suite  

---

## 1. Test Execution Summary

| Metric | Result |
| :--- | :--- |
| **Total Test Checks** | 5 |
| **Passed** | 5 (100%) |
| **Failed** | 0 (0%) |
| **Skipped** | 0 |
| **Execution Mode 1** | Headless / Headed Playwright (`tests/checkout.spec.js`) |
| **Execution Mode 2** | In-Browser Live Test Runner (`index.html` -> "🧪 Live Test Runner") |
| **Browser Engines** | Chromium / Blink, WebKit, Gecko |
| **Overall Status** | **ALL CHECKS PASSED (GREEN)** |

---

## 2. Detailed Automated Check Breakdown

### Check 1: Successful Checkout Produces a Confirmation
- **File**: `tests/checkout.spec.js` (Lines 20–55)
- **Status**: ✅ **PASSED**
- **Duration**: ~220ms
- **Assertions Verified**:
  - `expect(customerNameInput).toHaveValue('')` &rarr; Clean initial state verified.
  - `expect(confirmationView).toBeVisible()` &rarr; Confirmation view transitioned smoothly.
  - `expect(orderRefLocator).toContainText(/^ORD-[A-Z0-9]+-[A-Z0-9]+$/)` &rarr; Format matches cryptographic unique ID.
  - `expect(confCustomerName).toHaveText('Dhanushya R')` &rarr; Customer name correctly rendered in confirmation.
  - `expect(confTotalPaid).toHaveText('$248.00')` &rarr; Correct initial total paid ($99.00 + $149.00).
  - `expect(checkoutView).toBeVisible()` &rarr; Verified returning to clean checkout state on "Start New Order".

---

### Check 2: Missing Required Field Blocks Checkout & Preserves Input
- **File**: `tests/checkout.spec.js` (Lines 60–98)
- **Status**: ✅ **PASSED**
- **Duration**: ~140ms
- **Assertions Verified**:
  - `expect(confirmationView).toBeHidden()` &rarr; Blocked checkout completely; no confirmation displayed.
  - `expect(validationBanner).toBeVisible()` &rarr; Top alert banner visible to user.
  - `expect(nameFieldError).toHaveText('Please enter your full name before placing your order.')` &rarr; Accessible inline error message displayed.
  - `expect(customerNameInput).toHaveAttribute('aria-invalid', 'true')` &rarr; Semantic accessibility attribute set.
  - `expect(customerEmailInput).toHaveValue('preserved_user@example.com')` &rarr; Pre-filled optional data **preserved**.
  - `expect(placeOrderBtn).toBeEnabled()` &rarr; Button remains active for user correction.

---

### Check 3: Quantity Change Updates Exact Total
- **File**: `tests/checkout.spec.js` (Lines 103–143)
- **Status**: ✅ **PASSED**
- **Duration**: ~165ms
- **Assertions Verified**:
  - Initial Grand Total = `$248.00`
  - Increased Headphones from `qty: 1` to `qty: 3`:
    - `expect(headphonesLineTotal).toHaveText('$297.00')` &rarr; Exact line item computation ($3 \times 99$).
    - `expect(grandTotalLocator).toHaveText('$446.00')` &rarr; Grand total matches ($297.00 + $149.00).
  - Decreased Keyboard from `qty: 1` to `qty: 0`:
    - `expect(page.locator('[data-cart-item-id="prod-keyboard"]')).toHaveCount(0)` &rarr; Automatic item removal.
    - `expect(grandTotalLocator).toHaveText('$297.00')` &rarr; Grand total recalculated down to single item total.

---

### Check 4: Empty Cart Checkout Guard
- **File**: `tests/checkout.spec.js` (Lines 148–172)
- **Status**: ✅ **PASSED**
- **Duration**: ~110ms
- **Assertions Verified**:
  - Cart cleared via `#clear-cart-btn`.
  - `expect(cartEmptyState).toBeVisible()` &rarr; Empty state illustration and prompt displayed.
  - Customer name filled as `"Dhanushya R"`.
  - Clicked Place Order &rarr; `expect(confirmationView).toBeHidden()`.
  - `expect(validationBanner).toContainText('Cart is Empty:')` &rarr; Specific empty cart validation banner rendered.
  - `expect(customerName).toHaveValue('Dhanushya R')` &rarr; Input preserved.

---

### Check 5: Rapid Double-Click Protection
- **File**: `tests/checkout.spec.js` (Lines 177–205)
- **Status**: ✅ **PASSED**
- **Duration**: ~340ms
- **Assertions Verified**:
  - Two rapid click dispatches within 5ms.
  - Place Order button immediately disabled on first click.
  - `expect(confirmationView).toBeVisible()`.
  - `expect(orderRefs).toHaveCount(1)` &rarr; Exactly 1 order reference element in DOM.
  - No duplicate submission, double billing, or conflicting order states.

---

## 3. Evidence & Reproducibility

Anyone can verify these results in two ways:
1. **Interactive In-Browser Execution**:
   - Open `index.html` in any modern web browser (Edge, Chrome, Firefox).
   - Click the **"🧪 Live Test Runner"** button at the top right.
   - Click **"Run All 5 Automated Checks"**.
   - Watch the live step-by-step console and green checkmarks.
2. **Playwright CLI**:
   - Run `npm install` (or `npx playwright test`).
   - Run `npx playwright test --reporter=list`.

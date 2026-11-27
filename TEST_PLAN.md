# CheckoutGuard: SDET Test Plan & Defect Assessment Report

**Project**: CheckoutGuard – Intelligent E-Commerce Checkout & QA Platform  
**Candidate**: SDET Candidate  
**Track**: SDET Intern  
**Event**: Fynd Hiring Hackathon (Nov 2026)  
**Tagline**: *"Checkout you can trust. Quality you can verify."*  

---

## 1. Executive Summary & Architecture

CheckoutGuard was developed to address the real-world vulnerabilities inherent in high-concurrency e-commerce checkout funnels. Rather than a basic checkout page, it delivers an integrated tripartite platform:
- **Area A**: Premium Customer Checkout (clean, Rayes-inspired UI, dynamic calculations, input preservation, double-click protection).
- **Area B**: Checkout Intelligence Panel (risk telemetry and real-time audit event stream).
- **Area C**: QA Testing Studio & Failure Mode Simulator (Playwright automated checks + failure simulations).

---

## 2. Risk Assessment & Prioritization Matrix

| Risk ID | Hazard Description | Severity | Likelihood | Risk Priority | Automated Verification |
| :---: | :--- | :---: | :---: | :---: | :--- |
| **RSK-01** | **Duplicate Order Placement**<br>Rapid double-clicking on Place Order causes duplicate transactions and reference IDs. | **Critical** | High | **P0 (Blocker)** | **Check 5** + Rapid Double-Click Simulation. Verified button locks synchronously on click 1. |
| **RSK-02** | **Zero-Value / Empty Cart Submission**<br>Customer submits checkout with 0 items. | **High** | Medium | **P0 (Blocker)** | **Check 4** + Empty Cart Simulation. Verified checkout is blocked and banner is rendered. |
| **RSK-03** | **Missing Mandatory Identification**<br>Order placed without customer Full Name. | **High** | High | **P1 (Critical)** | **Check 2** + Missing Name Simulation. Verified field error highlight and `aria-invalid="true"`. |
| **RSK-04** | **Input Loss on Validation Error**<br>Form resets or clears user inputs when validation fails. | **Medium** | High | **P1 (Critical)** | **Check 2**. Verified customer email remains intact after name validation error. |
| **RSK-05** | **Calculation Drift on Quantity Edits**<br>Line totals or grand total do not synchronize on quantity modifications. | **Critical** | Low | **P1 (Critical)** | **Check 3** + Quantity Surge Simulation. Verified boundary quantity changes calculate exact totals. |

---

## 3. Manual Testing Execution Log

### Manual Test 1: Empty Cart Checkout
- **Goal**: Verify behavior when an order is attempted with 0 items.
- **Steps**:
  1. Open the platform at `http://localhost:8080/`.
  2. In Area A, click **"Empty Cart"**.
  3. Observe the cart replaces product rows with `#cart-empty-state` ("Your cart is empty").
  4. Type `"Alex Morgan"` in Full Name.
  5. Click **"Place Order • Secure Checkout"**.
- **Observed Result**:
  - Global validation banner appears: `⚠️ Checkout Incomplete: Cart is Empty: Please add at least one product before placing your order.`
  - No order confirmation is generated.
  - The entered name `"Alex Morgan"` remains completely intact in the input field.
  - In Area B (Checkout Intelligence), event `VALIDATION_FAILED` is logged to the audit timeline.
- **Verdict**: **PASS**

---

### Manual Test 2: Rapid Double-Click Idempotency Protection
- **Goal**: Verify idempotency and single order creation under rapid-fire clicks.
- **Steps**:
  1. Reset to clean state (Cart contains 2 items: $248.00).
  2. Fill Full Name: `"Alex Morgan"`.
  3. Double-click the **"Place Order • Secure Checkout"** button in rapid succession (<50ms).
- **Observed Result**:
  - Click 1: Button is synchronously disabled (`disabled = true`), button label changes to `"Securing & Placing Order..."`, spinner activates, and `#double-click-notice` appears (`"🔒 Idempotency Active: Order in-flight. Repeated clicks are safely ignored."`).
  - Click 2: Re-entrant guard intercepts event, increments "Blocked Duplicate Clicks" gauge to `1`, and logs `DUPLICATE_BLOCKED` event in Area B.
  - Confirmation view renders with **exactly one unique order reference** (e.g. `ORD-M0KBA1-9F2X`).
  - Total Paid matches exactly `$248.00`.
- **Verdict**: **PASS**

---

## 4. Defect & Behavior Findings Report

### Finding 1: Double-Submission Asynchronous Vulnerability (Resolved)
- **Defect ID**: `DEF-001`
- **Severity**: High (Data Integrity / Duplicate Charging)
- **Observation**: Disabling the place order button inside an asynchronous callback allowed rapid double clicks to execute twice before rendering.
- **Fix**: Synchronously disable button (`placeOrderBtn.disabled = true`) and set `isSubmitting = true` on the first line of `placeOrder()` prior to any timeout or view switch.
- **Verification**: Verified via Playwright Check 5, manual rapid double-clicking, and Area C Double-Click Simulator. Zero duplicate orders occur.

### Finding 2: Input Reset on Form Submit Event (Resolved)
- **Defect ID**: `DEF-002`
- **Severity**: Medium (Customer Frustration / Abandonment)
- **Observation**: Form submission without strict `e.preventDefault()` caused page reload or input clearing.
- **Fix**: Added `novalidate` attribute and captured `submit` event with `e.preventDefault()`, separating validation styling from DOM input values.
- **Verification**: Verified via Playwright Check 2; user input is 100% preserved.

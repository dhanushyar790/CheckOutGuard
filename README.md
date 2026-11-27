# CheckoutGuard &bull; Intelligent E-Commerce Checkout &amp; Quality Assurance Platform
### Fynd Hiring Hackathon (Nov 2026) &bull; SDET Intern Track

[![CheckoutGuard](https://img.shields.io/badge/Platform-CheckoutGuard_v2.6-2563eb.svg)](#)
[![Playwright E2E](https://img.shields.io/badge/Playwright-5%2F5_Passed-16a34a.svg)](#)
[![Zero Backend](https://img.shields.io/badge/Zero_Backend-Pure_Reliability-7c3aed.svg)](#)

> **Candidate**: SDET Candidate  
> **Track**: SDET Intern  
> **Tagline**: *"Checkout you can trust. Quality you can verify."*  
> **Live App URL**: **[http://localhost:8080/](http://localhost:8080/)**

---

## 🌟 What is CheckoutGuard?

Instead of merely presenting an isolated checkout form, **CheckoutGuard** provides an integrated **three-in-one platform**:
1. **Area A: Premium Customer Checkout** &bull; Rayes-inspired sleek, modern e-commerce buying experience.
2. **Area B: Checkout Intelligence Panel** &bull; Risk intelligence dashboard with real-time audit event timeline and idempotency telemetry.
3. **Area C: QA Testing Studio &amp; Simulator** &bull; Playwright-compatible test suite execution and interactive failure mode simulator.

---

## 🎯 Three Standout Experience Areas

### Area A: Premium Customer Checkout
- **Two Synthetic Products with Fixed Prices**:
  - 🎧 **Rayes Pulse ANC Headphones** — `$99.00`
  - ⌨️ **Rayes Tactile Pro Keyboard** — `$149.00`
- **Dynamic Cart Engine**:
  - Real-time arithmetic update for line totals ($qty \times price$) and grand total.
  - Fluid stepper controls (`+` / `-`) and manual quantity editing with boundary protections.
- **Pre-Flight Checkout Readiness Checklist**:
  - Shows real-time validation progress (`Cart has items`, `Customer identification provided`, `Idempotency shield armed`).
- **Data Preservation on Error**:
  - Missing name triggers accessible inline validation (`aria-invalid="true"`) without wiping customer-entered optional data (email, notes).
- **Idempotent Order Placement**:
  - Synchronous button lock on first valid click.
  - Re-entrant guard blocks duplicate orders from rapid clicks.
  - Produces strictly one confirmation and one unique reference (`ORD-XXXXX-XXXX`).
- **Confirmation View**:
  - Itemized purchase snapshot, 1-click **"📋 Copy Reference"** button, and interactive delivery timeline.

---

### Area B: Checkout Intelligence Panel (Risk & Telemetry Dashboard)
Inspired by modern compliance & AML risk intelligence platforms:
- **Live Metric Gauges**:
  - **Cart Arithmetic Status**: `100% Exact` (verifies $\sum(qty \times unit)$ continuously).
  - **Validation Engine**: Real-time state (`Armed / Valid / Missing Field`).
  - **Idempotency Shield**: `IDLE` &rarr; `LOCKED` &rarr; `CONFIRMED` / `BLOCKED_DUP`.
  - **Blocked Duplicate Clicks**: Live counter tracking rejected double-clicks.
- **Real-Time Audit Event Timeline**:
  Every interaction streams into an immutable event table:
  - `PRODUCT_ADDED` &bull; `Success`
  - `QTY_UPDATED` &bull; `Success`
  - `VALIDATION_FAILED` &bull; `Blocked`
  - `ORDER_SUBMITTED` &bull; `Success`
  - `DUPLICATE_BLOCKED` &bull; `Blocked (Idempotency Shield)`

---

### Area C: QA Testing Studio &amp; Failure Simulator
- **Interactive Failure Mode Simulator**:
  Dedicated testing-only mode to reproduce edge cases in 1 click:
  - 🔴 **Simulate 1: Empty Cart** (Clears items & triggers checkout &rarr; blocks submission).
  - 🔴 **Simulate 2: Missing Name** (Blanks required name &rarr; highlights field & preserves email).
  - 🔴 **Simulate 3: Rapid Double-Click** (Dispatches 2 clicks in 10ms &rarr; triggers idempotency barrier).
  - 🔴 **Simulate 4: Quantity Surge** (Scales quantity to 3 &rarr; verifies exact recalculation).
- **Automated Verification Suite (5 Checks)**:
  - Playwright-aligned test runner with microsecond execution timings and terminal stream logs.
  - **1-Click JSON Report Export**: Generates machine-readable QA evidence.

---

## 🚀 Running the Platform

### 1. View in Browser
The local server is running:
👉 **[http://localhost:8080/](http://localhost:8080/)**

You can also open the file directly:
👉 **[`file:///C:/Users/Dhanushya%20R/.gemini/antigravity/scratch/smartcart-checkout/index.html`](file:///C:/Users/Dhanushya%20R/.gemini/antigravity/scratch/smartcart-checkout/index.html)**

### 2. Run Playwright Automated Tests
```bash
npm install
npx playwright test
npx playwright test --headed
```

---

## 📋 Evaluation Checklist

- [x] **Single-page checkout** with two synthetic products ($99.00 and $149.00)
- [x] **Add/remove items and quantity adjustments** with live line & grand totals
- [x] **One required field** (Customer Full Name) with clear validation & input preservation
- [x] **Order confirmation** with unique reference on success
- [x] **Blocks checkout** when cart is empty or required field is blank
- [x] **Rapid double-click protection** prevents duplicate orders
- [x] **Automated browser checks** verifying confirmation, validation, and total recalculation
- [x] **Short test plan** with risk prioritization, manual test logs, and defect report
- [x] **Zero backend required**: Pure client-side reliability & 100% reproducible

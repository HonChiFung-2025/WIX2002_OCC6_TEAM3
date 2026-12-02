# CampusBite Web App (WIX2002 OCC6 Team 3)

**Universiti Malaya Surplus Food Rescue Platform**
Designed for **UM Zero Waste Campaign (UM ZWC)** · Built in compliance with `material/CampusBite Web App Operation Flow.md` using **React 19, TypeScript, Tailwind CSS v4, and shadcn/ui**.

---

## 🌟 Key Features & Operation Flow

### 1. Role / Login Choosing

- Support for **Student**, **Stall Owner**, and **Campus Administrator**.
- Includes a floating **Instant Demo Persona Switcher** for one-tap switching between:
  - 🎓 **Nurul Izzah binti Ahmad** (`25006047@siswa.um.edu.my`) - Student
  - 🏪 **Kak Noor** (`kaknoor@kk12.um.edu.my`) - Stall Operator at KK12 Cafeteria
  - 🛡️ **Dr. Faiz & UM ZWC Admin** (`admin.zwc@um.edu.my`) - University Sustainability Administrator
- Custom login and signup support with `@siswa.um.edu.my` email validation.

### 2. Stall Onboarding & Admin Approval

- New stall operators register their stall with location, operating hours, and pickup instructions.
- Stalls enter a **Pending Approval** state until approved by the Admin in the Admin Console.
- Unapproved stalls cannot post leftovers until verified.

### 3. Surplus Leftover Posting & Quick Repost

- Fast listing form (< 30 seconds): food item, category, dietary tags (Halal, Vegetarian, Vegan), original price, discounted price, available quantity, and closing-time pickup window.
- **"Repost Yesterday's Item" Shortcut**: 1-click repetition of previous leftover dishes to keep posting under 10 seconds during closing clean-up.
- Listing status lifecycle: `active` → `sold_out`, `expired`, or `cancelled`.

### 4. Student Browsing & Live Timers

- Live card grid with:
  - Original price vs. discounted price and percentage savings badge (up to 65% off).
  - Remaining meal count badge.
  - Live real-time countdown timer to the pickup deadline.
- Instant search and multi-filtering by:
  - Food category (Rice & Noodle, Bakery & Pastry, Western & Snacks, Beverages & Desserts).
  - Dietary preferences (Halal, Vegetarian).
  - University location (KK12, FSKTM, Perdanasiswa, KK8).
  - Sorting by highest discount, lowest price, or expiring soonest.

### 5. 3-Tap Atomic Reservation

- **Tap 1**: Select dish from browse feed.
- **Tap 2**: Choose quantity (enforces per-student fair limit of max 2 meals per order).
- **Tap 3**: Tap "Confirm & Reserve Meal".
- **Atomic inventory deduction**: Inventory is safely deducted immediately, preventing race conditions or overselling.
- Generates a **single-use pickup code** (e.g. `CB-8821`) and a **scannable QR Code**.

### 6. On-Site Pickup & Payment (No Online Payments)

- In line with project scope, all payments are made on-site at the stall via **Cash or DuitNow QR**.
- Stall operator verifies the student's code or QR in the **Verify Pickup** screen.
- Upon verification:
  - Reservation status transitions to `picked_up`.
  - Meal is officially recorded as rescued.
  - Confetti celebration and real-time impact tally update.

### 7. Cancellation & Restoral

- Students can cancel reservations prior to cutoff time.
- Cancellation immediately restores the quantity to the stall's active inventory (and revives `sold_out` items to `active`).

### 8. Feedback & Rating (Project Evidence)

- Students can submit a 1 to 5-star rating and comment after picking up their meal.
- Ratings appear on the public **Project Evidence Wall** and stall review dashboard.

### 9. Impact Tracker & CSV Export for UM ZWC

- Real-time university sustainability metrics:
  - **Meals Rescued** (count)
  - **Student Money Saved** (MYR)
  - **Organic Food Waste Diverted** (kg, ~0.40 kg/meal)
  - **GHG Emissions Avoided** (kg CO2e, ~1.05 kg CO2e/meal)
  - **Reservation Claim Rate** (tracked against the proposal's **80% target**)
  - **Water Footprint Saved** (liters)
  - **Tree Seedlings Equivalent**
- **CSV Export Feature**: One-click download of `CampusBite_UM_ZWC_Impact_Report.csv` with full summary metrics, per-stall breakdowns, and verified pickup audit logs for UM Zero Waste Campaign.

### 10. Progressive Web App (PWA) Ready

- Installable PWA web manifest (`manifest.json`) and mobile viewport optimization (`viewport-fit=cover`).
- Mobile bottom navigation bar for thumb-friendly phone navigation.
- Persistent local state (`localStorage`) across browser refreshes with 1-click **Reset Demo Data** button in the header.

---

## 🛠️ Tech Stack & UI Design System

- **Framework**: React 19 + TypeScript + Vite 8
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/) (`@base-ui/react`, Base Nova style)
- **Styling**: Tailwind CSS v4 with semantic CSS variables
- **Icons**: Lucide React
- **QR Generator**: `qrcode.react` (SVG mode)
- **Visual Feedback**: `canvas-confetti`

---

## 🚀 How to Run

Navigate to the `app` directory:

```bash
cd app
```

Install dependencies (if not already installed):

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

Website URL:

```bash
https://honchifung-2025.github.io/WIX2002_OCC6_TEAM3/
```

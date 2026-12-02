# CampusBite Web App Operation Flow

WIX2002 OCC6 Team 3 · Prepared for the build-agent handoff · Based on the CampusBite project proposal (React PWA, Firebase or Supabase, no online payments)

## Roles

- **Student:** browses, reserves, picks up and gives feedback.
- **Stall owner:** posts leftovers and confirms pickups.
- **Admin (project team and campus management):** approves stalls and views the impact data.

## Main Flow
1. **Login Choosing.** Ask the user login in with Student , Stall Owner or Admin
2. **Stall onboarding.** The owner signs up and the admin approves the account. The owner then creates a stall profile: name, location, closing time and pickup instructions.
3. **Stall posts leftovers.** The owner enters the item, original price, discounted price, quantity, pickup window (now until closing) and an optional photo. A "repost yesterday's item" shortcut keeps posting under 30 seconds. The listing status is `active`.
4. **Student browses.** A live list shows items, discounted price, quantity left and a countdown to the pickup deadline. Students can filter by stall. Reserving requires login with a UM email.
5. **Student reserves (about 3 taps).** The student picks the item and the quantity (with a per-student limit), then taps Reserve. The system reduces the quantity in one atomic step so two students cannot claim the last item. A reservation is created with a **pickup code and QR**, and the student gets a confirmation.
6. **Pickup and pay.** The student shows the code at the stall and pays there by cash or QR. The stall owner scans or enters the code, and the reservation becomes `picked_up`. This counts as a meal rescued.
7. **No-show or cancel.** The student can cancel before a cutoff, which restores the quantity. If the pickup window ends, the reservation becomes `expired` and counts as unclaimed.
8. **Feedback.** After pickup, the student can leave a rating and a short comment. This is also project evidence.
9. **Impact tracker.** The dashboard shows meals rescued, money saved (original price minus discounted price), claim rate (target 80%) and active stalls. It breaks these down per stall and overall, with a CSV export that can be shared with UM ZWC.

## Status Lifecycles

- **Listing:** `active` → `sold_out`, `expired` or `cancelled`
- **Reservation:** `reserved` → `picked_up`, `cancelled` or `expired`

## Screens

- **Student:** Browse, Item detail and Reserve, My Reservations (code and QR), Impact and profile.
- **Stall:** Dashboard, New listing, My listings (edit or close), Confirm pickup, Stall impact.
- **Admin:** Approve stalls, overall impact, CSV export.

## Data Model

Four main tables or collections:

- `users`: role, email
- `stalls`: owner, name, location, closing time, approved
- `listings`: stall, item, original price, discounted price, quantity left, pickup window, status
- `reservations`: listing, student, quantity, code, status, timestamps, feedback

## Rules for the Agent

- Reserving must be atomic so items cannot be oversold.
- A stall can only see and confirm its own listings and reservations (use security rules).
- Pickup codes are single-use and expire with the pickup window.
- No online payments, delivery or native apps (out of scope in the proposal).
- Keep everything on free tiers.
- Push notifications on iPhone only work for an installed PWA, so include in-app notices or email as a fallback.

## Build Order

1. Auth, roles and database
2. Stall posting
3. Student browse and reserve
4. Pickup confirmation
5. Impact dashboard and export
6. Notifications and polish

Give the agent one phase at a time and test each before starting the next. This fits the Week 4-6 build stage in the project plan.

## Decision Needed: Firebase or Supabase

Decide before the build starts. Supabase is the recommended choice because the impact tracker is mostly sums and counts, which SQL handles easily, and its row-level security supports the stall-only access rule. Firebase is also workable, but it takes more effort to produce the reports.

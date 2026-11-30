Now implement the complete Database Layer (Cloudflare D1 + Drizzle ORM), Authentication System, and Hybrid Aggregation Backend as defined in `ARCHITECTURE.md`:

1. **Database Schema (`src/db/schema.ts`)**:
   - `users`: `id`, `name`, `email`, `phone`, `city`, `password_hash`, `role` ('SUPER_ADMIN' | 'AGENT'), `status` ('PENDING' | 'APPROVED' | 'REJECTED'), `created_at`.
   - `insurance_plans`: `id`, `source` ('EXCEL' | 'MANUAL'), `company_name`, `plan_name`, `category` ('CAR' | 'BIKE' | 'TERM' | 'HEALTH' | 'SAVINGS' | 'MUTUAL_FUND'), `base_premium`, `tenure_years`, `expected_return_amount`, `interest_rate_percent`, `agent_commission_percent`, `agent_fixed_bonus`, `benefits_en`, `benefits_hi`, `is_active`, `updated_at`.
   - `api_connectors`: `id`, `company_name`, `category`, `api_endpoint`, `api_key`, `api_secret`, `default_commission_percent`, `is_active`, `last_synced_at`.
   - `leads`: `id`, `agent_id` (nullable for public leads), `customer_name`, `customer_phone`, `category`, `selected_plan_name`, `premium_amount`, `estimated_commission`, `status` ('NEW' | 'CONTACTED' | 'CLOSED'), `created_at`.

2. **Auto-Seeding & Demo Readiness**:
   - Create an automatic initialization/seed utility (`src/db/seed.ts`) triggered safely on first load or via a setup endpoint so the app immediately has:
     - 1 Super Admin (`admin@portal.in` / `Admin@123`).
     - 1 Sample Approved Agent (`agent@portal.in` / `Agent@123`) and 1 Pending Agent (`newagent@portal.in` / `Agent@123`) for easy demo testing.
     - 15+ realistic insurance plans across Car, Bike, Term Life, Health, and Savings/Endowment (with realistic 5-year, 10-year, and 15-year maturity returns and varying agent commissions from 12% to 35%) + 2 Mutual Fund preview entries.
     - 3 Mock Live API Connectors pre-configured so the hybrid API + Excel engine works immediately.

3. **API Routes (`src/app/api/...`)**:
   - `/api/auth/signup`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`
   - `/api/plans/compare` (Protected: ONLY accessible if `role === 'SUPER_ADMIN'` OR `status === 'APPROVED'`. Accepts filters: `category`, `minPremium`, `maxPremium`, `tenure`, `minReturnRate`, `sortBy` = `commission_desc | return_desc | premium_asc`. Combines D1 database plans + active API connector quotes, calculates exact `agent_payout_rupees`, and returns sorted results).
   - `/api/admin/agents` (List agents, Approve/Reject toggle).
   - `/api/admin/upload-excel` (Parses uploaded `.xlsx` / `.csv` buffer and bulk-inserts/updates `insurance_plans`).
   - `/api/admin/api-connectors` (CRUD for third-party insurer APIs + toggle Mock/Live mode).
   - `/api/leads` (Submit public or agent leads & view lead analytics).

Build and verify all TypeScript types and API endpoints cleanly before moving to Step 3.
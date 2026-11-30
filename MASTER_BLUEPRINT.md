# MASTER EXECUTION BLUEPRINT: HYBRID INSURANCE COMPARISON & AGENT COMMISSION PORTAL (PWA)

You are an autonomous Principal Full-Stack Architect & DevOps Engineer. Build this complete, production-ready, zero-cost B2B & B2C Hybrid Insurance Comparison & Agent Commission Portal strictly following the sequential phases below. 

**CRITICAL EXECUTION RULES:**
- Do NOT stop between phases or ask for intermediate confirmations. Execute Phase 1 through Phase 6 sequentially and autonomously on this local Windows machine.
- Use a 100% Zero-Cost Tech Stack: **Next.js (App Router) + Tailwind CSS + TypeScript + Drizzle ORM + Cloudflare D1 (SQLite) + Cloudflare Pages (`@cloudflare/next-on-pages`)**.
- Ensure everything works 100% locally first (`http://localhost:3000`) using local Wrangler D1 SQLite emulation without needing external cloud keys during local testing.
- **FINAL HANDOFF RULE**: Only after Phase 6 (Local Build, Seed & Verification) passes with zero errors, stop and ask the user for exactly two credentials to push and deploy live:
  1. **GitHub Personal Access Token (PAT)** (to create/push to the GitHub repository)
  2. **Cloudflare API Token & Account ID** (to create the production D1 database and deploy to Cloudflare Pages at ₹0 cost)

---

## PHASE 1: ARCHITECTURE LOCK & LOCAL ENVIRONMENT SETUP
1. Create `ARCHITECTURE.md` and `KnowledgeGraph.md` in the root directory defining the schema, role-based access control, bilingual dictionary rules, and hybrid API + Excel aggregation flow.
2. Initialize the Next.js App Router project with TypeScript, Tailwind CSS, `lucide-react`, `xlsx` (SheetJS), `jose` (for edge-compatible JWT auth), and `drizzle-orm` + `wrangler`.
3. Configure `wrangler.toml` and `next.config.mjs` with a local Cloudflare D1 binding (`DB`) and add `npm run db:init` and `npm run dev` scripts so local SQLite tables initialize cleanly on Windows.

---

## PHASE 2: DATABASE SCHEMA & AUTO-SEEDING (`src/db/`)
Create `src/db/schema.ts` and `src/db/seed.ts` (auto-triggered safely if database is empty) with these tables:
1. **`users`**:
   - `id`, `name`, `email`, `phone`, `city`, `password_hash`, `role` (`'SUPER_ADMIN' | 'AGENT'`), `status` (`'PENDING' | 'APPROVED' | 'REJECTED'`), `created_at`.
2. **`insurance_plans`**:
   - `id`, `source` (`'EXCEL' | 'MANUAL'`), `company_name`, `claim_settlement_ratio` (e.g., `99.1`), `plan_name`, `category` (`'CAR' | 'BIKE' | 'TERM' | 'HEALTH' | 'SAVINGS' | 'MUTUAL_FUND'`), `base_premium`, `tenure_years`, `expected_return_amount`, `interest_rate_percent`, `base_commission_percent`, `bonus_incentive_percent`, `agent_fixed_bonus`, `benefits_en`, `benefits_hi`, `is_active`, `updated_at`.
3. **`api_connectors`**:
   - `id`, `company_name`, `claim_settlement_ratio`, `category`, `api_endpoint`, `api_key`, `api_secret`, `premium_json_path`, `return_json_path`, `plan_name_json_path`, `base_commission_percent`, `bonus_incentive_percent`, `is_active`, `last_synced_at`.
4. **`leads`**:
   - `id`, `agent_id` (nullable for public leads), `customer_name`, `customer_phone`, `category`, `selected_plan_name`, `premium_amount`, `estimated_commission`, `policy_start_date`, `renewal_due_date`, `status` (`'NEW' | 'CONTACTED' | 'CLOSED'`), `created_at`.

**Mandatory Seed Data (`src/db/seed.ts`)**:
- **Super Admin**: `admin@portal.in` / `Admin@123` (`status: 'APPROVED'`)
- **Demo Approved Agent**: `agent@portal.in` / `Agent@123` (`status: 'APPROVED'`)
- **Demo Pending Agent**: `newagent@portal.in` / `Agent@123` (`status: 'PENDING'`)
- **16+ Realistic Plans** across Car, Bike, Term Life, Health, and Savings/Endowment (with 5, 10, 15, and 20-year maturity values, varying interest/bonus rates, claim settlement ratios, and agent commissions from 12% to 35%) + 2 Mutual Fund preview entries.
- **3 Pre-configured Mock Live API Connectors** (e.g., HDFC Ergo, Tata AIA, ICICI Lombard) that dynamically generate live quotes when queried so the hybrid API + Excel engine works immediately out-of-the-box.

---

## PHASE 3: AUTHENTICATION, APPROVAL GATE & HYBRID AGGREGATION APIs (`src/app/api/`)
1. **Custom JWT Auth (`/api/auth/signup`, `/login`, `/logout`, `/me`)**:
   - Anyone can register as an `AGENT` with Name, Phone, Email, City, and Password.
   - New registrations strictly default to `status = 'PENDING'`.
   - Enforce an **Approval Wall**: If `role === 'AGENT'` and `status !== 'APPROVED'`, block access to `/api/plans/compare` and `/dashboard`, redirecting them to `/pending-approval`.
2. **Hybrid Comparison & Commission Engine (`/api/plans/compare`)**:
   - Protected route (accessible ONLY to `SUPER_ADMIN` or `APPROVED` agents).
   - Accepts filters: `category`, `minPremium`, `maxPremium`, `tenure`, `minReturnRate`, `source` (`ALL | LIVE_API | EXCEL`), and `sortBy` (`commission_desc | return_desc | premium_asc`).
   - Merges D1 database plans with quotes fetched from active `api_connectors` (using dynamic JSON path mapping or built-in mock live simulator).
   - Computes total commission percentage (`base_commission_percent + bonus_incentive_percent`) and exact net rupee payout (`agent_payout_rupees`) for every plan.
3. **Admin Management APIs**:
   - `/api/admin/agents`: List, search, Approve, Reject, or Revoke agent access.
   - `/api/admin/upload-excel`: Parses `.xlsx` / `.csv` files using `xlsx` and bulk upserts plans into `insurance_plans`.
   - `/api/admin/api-connectors`: Full CRUD to add/edit insurer API endpoints, keys, JSON field mappers, and commission rates.
   - `/api/leads`: Create public/agent leads, mark policies `CLOSED` with start date, and auto-compute `renewal_due_date` (+1 year).

---

## PHASE 4: CLEAN BILINGUAL UI, PUBLIC CALCULATORS & MOBILE NAVIGATION
1. **Design System**:
   - Clean, uncluttered modern fintech aesthetic (soft pastel slate/sky/mint backgrounds, crisp white `rounded-2xl` cards, subtle borders, emerald green commission highlights—no Policybazaar-style clutter).
   - **Bilingual Switcher (`src/lib/i18n.ts`)**: Instant `English / हिंदी` toggle in the top header persisted in `localStorage`, translating all navigation, headings, calculators, benefits, filters, and labels seamlessly.
   - **Responsive Navigation**:
     - Desktop: Clean top header with Brand Logo, Categories, Smart Calculators, Language Toggle, and Login/Dashboard button.
     - Mobile (`< 768px`): Sticky bottom app navigation bar (`Home`, `Calculators`, `Categories`, `Login/Account`).
2. **Public Landing Page (`/`)**:
   - Hero section with category pills (`Car`, `Bike`, `Term Life`, `Health`, `Savings Plans`, and secondary `Mutual Funds` preview tab).
   - **Interactive Smart Insurance & Return Calculator**:
     - Mode tabs: `Savings & Maturity Profit Calculator`, `Term Life Cover Estimator`, `Car & Bike Premium Estimator`.
     - Interactive sliders + number inputs for Deposit Amount (₹), Tenure (Years: 5–30), and Expected Return/Interest Rate (%).
     - Live breakdown card showing Total Invested, Estimated Profit/Interest Earned, Total Maturity Benefit, and a "Get Free Callback" lead form.
   - Clean "Insurance Benefits & Why Choose Us" grid.
3. **Auth & Approval Pages (`/login`, `/signup`, `/pending-approval`)**:
   - Include a collapsible **"1-Click Demo Login Helper"** on `/login` (`Login as Admin`, `Login as Approved Agent`, `Login as Pending Agent`) for effortless client demonstrations.
   - `/pending-approval`: Clean status page informing unapproved users that their account awaits Admin verification before internal rates are unlocked.

---

## PHASE 5: APPROVED AGENT DASHBOARD & SUPER ADMIN PANEL
1. **Approved Agent Portal (`/dashboard`)**:
   - **Summary KPIs**: Total Active Plans, Highest Commission Opportunity Today, My Leads & Upcoming 30-Day Renewals.
   - **Multi-Parameter Filter Bar**: Filter by Category, Premium Budget, Tenure, Minimum Return/Interest %, and Data Source (`All`, `Live API`, `Uploaded Sheet`).
   - **One-Click Sort Pills**: **"🔥 Highest Commission First"**, **"📈 Highest Customer Return"**, **"💰 Lowest Premium"**.
   - **Rich Plan Cards**: Shows Company Name, Claim Settlement Ratio badge, Plan Name, Source tag (`Live API` / `Verified Sheet`), Customer Premium, Customer Maturity/Return Benefit, and a prominent **Green Commission Box** (`Total Commission: XX% | Est. Payout: ₹X,XXX`).
   - **Value-Add Agent Tools**:
     - **"Share Quote on WhatsApp"**: Generates a customer-safe bilingual summary (hiding agent commission) and opens `https://wa.me/?text=...`.
     - **"Side-by-Side Compare (Up to 3 Plans)"**: Checkbox on each card opening a clean comparison drawer/modal.
     - **"Save Lead / Mark Closed"**: Logs customer inquiry or closed policy with automatic renewal tracking.
2. **Super Admin Panel (`/admin`)**:
   - **Tab 1 — Agent Approvals**: List all registered employees/freelancers with 1-click `Approve` / `Reject` buttons.
   - **Tab 2 — Excel Bulk Upload & Plan Manager**: Drag-and-drop `.xlsx`/`.csv` uploader, **"Download Sample Excel Template"** button (generates a real `.xlsx` file), and inline table to edit/delete plans or commission rates.
   - **Tab 3 — Company API Connectors**: Form to add/manage third-party insurance APIs (`Endpoint`, `API Key`, `Secret`, `JSON Field Paths`, `Base + Bonus Commission %`, `Active Toggle`).
   - **Tab 4 — Leads & Renewal Pipeline**: Track all public and agent-generated leads and closed policies.
3. **PWA Support**:
   - Configure `public/manifest.json` and app icons so the web app can be installed on Android, iOS, and Desktop like a native app.

---

## PHASE 6: LOCAL VERIFICATION & CREDENTIAL HANDOFF
1. Run `npm run db:init` to create and seed the local SQLite database.
2. Run `npm run build` and fix any TypeScript, ESLint, or Next.js build warnings until the build exits with code `0`.
3. Start the local dev server and verify that `/`, `/login`, `/pending-approval`, `/dashboard`, and `/admin` render cleanly without runtime errors.
4. **STOP AND ASK THE USER FOR DEPLOYMENT CREDENTIALS**:
   Once local verification succeeds, present a clear summary of how to test locally on `http://localhost:3000` (with the 3 demo logins), and ask the user to provide:
   1. **GitHub Personal Access Token (PAT)**
   2. **Cloudflare API Token (with D1 & Pages permissions) & Account ID**
   So you can immediately push the repository to GitHub and deploy the live app with D1 on Cloudflare Pages at ₹0 cost.
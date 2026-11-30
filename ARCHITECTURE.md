# ARCHITECTURE SPECIFICATION
## Hybrid Insurance Comparison & Agent Commission Portal (PWA)
**Target**: Zero-Cost B2B & B2C Platform on Next.js + Tailwind CSS + Cloudflare D1 (SQLite)

---

### 1. Architectural Overview & Zero-Cost Philosophy
The portal is designed to operate 100% on a zero-cost stack with zero external API fees or auth SaaS costs:
- **Frontend & App Engine**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS.
- **Edge Runtime & Hosting**: Cloudflare Pages (`@cloudflare/next-on-pages` compatible) / Node.js dual mode.
- **Database**: Cloudflare D1 (Serverless Distributed SQLite) with Drizzle ORM.
- **Authentication**: Zero-cost Edge-compatible JWT stored in HTTP-Only secure cookies (`jose` + Web Crypto API PBKDF2/SHA-256 password hashing). No Firebase/Auth0/Supabase limits or subscriptions.
- **Excel Ingestion Engine**: Client & edge compatible SheetJS (`xlsx`) for batch plan uploads and instant template generation.
- **Icons & UI**: `lucide-react`, custom modern pastel fintech design tokens, accessible components.

---

### 2. User Roles & Strict RBAC Security Matrix
| Role | Registration | Approval Requirement | Access Permissions |
| :--- | :--- | :--- | :--- |
| **PUBLIC** | None | N/A | Landing page (`/`), Public Calculators, Benefit grids, Category exploration, Lead submission (`/api/leads`). Cannot see internal agent commissions. |
| **AGENT (PENDING)** | `/signup` (Self-serve) | Pending Admin Review | Restricted to `/pending-approval`. Strictly blocked by middleware and API security checks from `/dashboard`, `/api/plans/compare`, and commission figures. |
| **AGENT (APPROVED)** | `/signup` (Self-serve) | Admin Approval Granted | Full access to `/dashboard`, `/api/plans/compare`, Sort by Highest Commission, Rupee Payout calculator, WhatsApp customer quote generator, comparison drawer. |
| **SUPER_ADMIN** | Seeded (`admin@portal.in`) | Root privilege | Full access to `/admin`, `/dashboard`, Agent Approval/Rejection, Excel plan management, API connector CRUD, Leads pipeline analytics. |

---

### 3. Data Ingestion & Hybrid Aggregation Engine
The portal combines two distinct sources of insurance plans into a single unified comparison response:
1. **Source A - Cloudflare D1 Catalog (Excel/Manual)**:
   - Persisted in the `insurance_plans` table.
   - Populated via admin Excel/CSV drag-and-drop or manual entry.
   - Includes full tenure models (5, 10, 15, 20 yrs), claim settlement ratios, return values, and commission splits.
2. **Source B - Live API Connectors (with Mock Simulator)**:
   - Configured in the `api_connectors` table.
   - Allows dynamic endpoint querying with JSON path mapping for company quotes.
   - Integrated with a realistic Built-in Mock Simulator for top providers (HDFC Ergo, ICICI Lombard, Tata AIA) enabling instant dynamic quoting even when third-party servers are offline or unconfigured.
3. **Commission Calculation Formula**:
   - $\text{Total Commission Rate (\%)} = \text{base\_commission\_percent} + \text{bonus\_incentive\_percent}$
   - $\text{Agent Payout (₹)} = \text{ROUND}\left( \frac{\text{base\_premium} \times \text{Total Commission Rate}}{100} + \text{agent\_fixed\_bonus} \right)$

---

### 4. Bilingual Localization Architecture (`src/lib/i18n.ts`)
- Dual-locale support: **English (`en`)** and **Hindi (`hi`)**.
- Stored in browser `localStorage` under `portal_lang` with hydration fallback.
- Context provider (`LanguageContext`) exposing `t(key)` helper and `toggleLanguage()`.
- Covers 100% of the UI: navigation, hero headlines, calculator labels, currency formatting, benefit lists, filter pills, WhatsApp message templates, and admin controls.

---

### 5. Progressive Web App (PWA) Standards
- Web App Manifest: `public/manifest.json`.
- Theme color: `#0284c7` (Sky 600) with soft slate light backgrounds.
- High-resolution SVG and PNG icons for Android, iOS home screen, and Windows desktop standalone mode.

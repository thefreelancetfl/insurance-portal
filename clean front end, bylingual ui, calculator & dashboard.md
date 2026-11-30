Now build the complete Frontend UI, Public Calculators, Bilingual Translation System, Agent Dashboard, and Admin Panel with PWA support:

1. **Bilingual System (`src/lib/i18n.ts`)**:
   - Create a complete English (`en`) and Hindi (`hi`) translation context and toggle button (`English / हिंदी`) in the header.
   - Ensure every menu item, hero headline, insurance category card, calculator label, filter control, commission badge, and button translates smoothly.

2. **Public Landing Page (`/`)**:
   - **Clean Modern Hero**: Soft pastel gradient background, clear value proposition, quick category pills (Car, Bike, Term, Health, Savings, Mutual Funds), and direct CTA buttons ("Calculate Returns" & "Agent Partner Login").
   - **Interactive Smart Insurance & Return Calculator**:
     - Tabs for: `Savings / Maturity Return Calculator`, `Term Life Cover Estimator`, and `Vehicle (Car/Bike) Premium & IDV Estimator`.
     - Smooth range sliders + manual number inputs for: Monthly/Annual Deposit (₹), Policy Tenure (Years, e.g., 5 to 30 yrs), and Expected Return/Bonus Rate (%).
     - Live visual breakdown card showing: Total Amount Paid, Estimated Profit/Interest Earned, Total Maturity Value, and a "Request Free Callback" lead capture modal.
   - **Why Choose Us & Insurance Benefits Grid**: Clean, scannable cards explaining key benefits of each insurance type without visual clutter.
   - **Mobile Bottom Navigation Bar**: Sticky bottom bar on mobile screens (`Home`, `Calculators`, `Categories`, `Login/Dashboard`) with active state icons.

3. **Auth & Pending Approval Gate (`/login`, `/signup`, `/pending-approval`)**:
   - Clean Login & Agent Registration forms.
   - Include a subtle "Quick Demo Fill" helper on the login page (collapsible) so the client can test `Admin`, `Approved Agent`, and `Pending Agent` views with 1 click during presentation.
   - `/pending-approval`: Dedicated clean screen shown automatically to unapproved agents explaining that their KYC/account is under review by the Admin.

4. **Approved Agent Portal (`/dashboard`)**:
   - **Top Summary Strip**: Total Plans Available, Highest Commission Plan Today, My Saved Leads.
   - **Smart Filter & Commission Finder**:
     - Filter bar: Category dropdown, Investment/Premium budget, Policy Tenure (e.g., 5 yrs, 10 yrs), Minimum Return/Interest %, and Source (`All`, `Live API`, `Uploaded Plans`).
     - **Sort Toggle**: Prominent pills for **"🔥 Highest Commission First"**, **"📈 Highest Customer Return"**, and **"💰 Lowest Premium"**.
   - **Comparison Cards**: Each card displays Company Logo/Badge, Plan Name, Source tag (`Live API` or `Verified Sheet`), Customer Premium, Customer Return/Maturity Benefit, and a highlighted **Green Commission Box** showing `Commission: XX% (Est. ₹X,XXX Payout)`. Includes a "Share Quote / Save Lead" button (with WhatsApp share text generator).

5. **Super Admin Panel (`/admin`)**:
   - **Tab 1: Agent Approvals & Team**: Table of all signed-up agents/employees with 1-click **Approve**, **Reject**, or **Revoke** buttons, plus search/filter by Pending vs Approved.
   - **Tab 2: Bulk Excel Upload & Plan Manager**: Drag-and-drop `.xlsx`/`.csv` upload zone, "Download Sample Excel Template" button (generates a real downloadable `.xlsx` file in the browser), and an inline table to edit/delete existing plans or tweak commission %.
   - **Tab 3: Company API Integrations**: Form & cards to add/edit insurance company API endpoints, API keys, secrets, default commission %, and active/inactive status switches.
   - **Tab 4: Customer & Agent Leads**: View all leads submitted from the public calculator and agent dashboard.

6. **PWA & Cloudflare Deployment Files**:
   - Add `manifest.json` and app icons so users can "Install App" on Android/iOS/Desktop.
   - Configure `wrangler.toml` and `next.config.mjs` specifically for zero-cost Cloudflare Pages + D1 deployment, and include a concise `DEPLOY_FREE.md` with the exact 3 commands to push to GitHub and deploy on Cloudflare Pages for ₹0.

Run a full build check (`npm run build`) and fix any lint or type errors until the project builds with zero warnings/errors.
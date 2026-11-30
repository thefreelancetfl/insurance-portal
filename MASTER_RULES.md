# MASTER_RULES.md — Universal Engineering, Apple-Style UI & Browser QA Protocol

> **MANDATORY DIRECTIVE FOR AI AGENT**: You MUST read and obey every rule in this file before writing, editing, or completing any task in this repository.

---

## 1. AUTONOMOUS EXECUTION (NO HALF-BAKED WORK)
- **Complete End-to-End Execution**: Never stop mid-way, never leave placeholder `TODO` comments, and never deliver partial or mock-only features when real logic is expected.
- **Self-Healing Build Loop**: Always run `npm run build` (or the project's build command) and fix every TypeScript, lint, database, and runtime error automatically before reporting completion.
- **Zero-Cost & Local-First Discipline**: Always ensure the application runs 100% locally first without requiring paid third-party subscriptions, while keeping production deployment compatible with zero-cost cloud tiers (Cloudflare Pages/Workers/D1/R2).

---

## 2. APPLE-GRADE CLEAN UI & MICRO-COPY RULES
- **Visual Aesthetic (Apple iOS / macOS Standard)**:
  - Use generous whitespace, clean visual hierarchy, soft pastel backgrounds (`#F5F7FA` / `#FFFFFF`), large rounded corners (`rounded-2xl` / `rounded-3xl`), delicate 1px borders (`border-slate-200/70`), and soft diffused shadows (`shadow-sm`).
  - Strictly avoid cluttered layouts, harsh neon colors, dense walls of text, or cramped tables.
- **Ultra-Short Micro-Copy (NO Explanatory Walls of Text)**:
  - **NEVER** write long paragraphs, instructional tooltips, "How it works" guides, or verbose subtitles inside the app UI.
  - Keep every heading, label, badge, and button ultra-concise (**1 to 3 words maximum**).
  - Let clean icons, clear numbers, and intuitive spacing speak instead of text.
- **Responsive Mobile & Desktop Harmony**:
  - Every screen must adapt seamlessly to mobile viewports (`< 768px`) with thumb-friendly navigation (e.g., clean sticky bottom bar) and large tap targets (`min-h-[44px]`), with zero horizontal overflow.

---

## 3. NO FAKE COMPLETION & MANDATORY BUILT-IN BROWSER QA
- **Strictly Forbidden**: You are **NEVER** allowed to say *"Project is ready"*, *"Everything works"*, or *"I have verified everything"* based solely on code inspection or `npm run build`.
- **Mandatory Real-World Browser Testing**:
  1. Start the local development server (`localhost`).
  2. Open your **Built-in Browser Tool** and physically navigate through the live running application as a real human user.
  3. **Test Every User Role End-to-End**: Log in as every role in the system (e.g., Super Admin, Approved User/Agent, Pending/Restricted User, Guest) and verify role permissions and access walls.
  4. **Click & Submit Everything**: Open every route/page, click every button, fill and submit every form, test search/filters/sorting, verify data persistence after page refresh, and inspect both **Desktop** and **Mobile** viewport sizes.
- **Inspect, Fix & Re-Verify Loop**:
  - Actively inspect browser console logs and network requests for any `4xx`/`5xx` errors, broken images, layout overlaps, or verbose text.
  - If any bug, broken button, or cluttered UI element is found, fix the code immediately and **re-test in the built-in browser** until every single flow works smoothly.

---

## 4. FINAL HANDOFF PROTOCOL (हिन्दी / ENGLISH)
- Speak to the user **ONLY** after:
  1. All features are fully implemented with clean Apple-style UI and minimal text.
  2. `npm run build` exits with `0` errors.
  3. All user roles and features have been physically tested and verified in the **Built-in Browser**.
- In your final response, provide a concise bullet-point report of what was tested in the browser (and if deployment credentials are needed next, ask clearly for them).
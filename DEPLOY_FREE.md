# Zero-Cost Production Deployment (Cloudflare Pages + D1)

This project is built to run 100% free with zero monthly charges using Cloudflare Pages, Cloudflare D1 (SQLite), and GitHub.

### Step 1: Initialize Git and Push to GitHub
```bash
git init
git add .
git commit -m "feat: complete b2b and b2c hybrid insurance portal"
git branch -M main
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/insurance-portal.git
git push -u origin main
```

### Step 2: Create Free Production D1 Database
```bash
npx wrangler d1 create insurance-db
```
*(Copy the `database_id` output and paste it into `wrangler.toml` under `[[d1_databases]]`)*

### Step 3: Run Database Migrations on Production D1
```bash
npx wrangler d1 execute insurance-db --file=./src/db/schema.sql
```

### Step 4: Deploy to Cloudflare Pages (Free Tier)
```bash
npx @cloudflare/next-on-pages
npx wrangler pages deploy .vercel/output/static --project-name=bima-portal
```
Your app is now live with zero server cost, zero database fees, and zero user auth costs!

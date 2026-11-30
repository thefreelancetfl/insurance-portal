CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL,
  city TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'AGENT',
  status TEXT NOT NULL DEFAULT 'PENDING',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS insurance_plans (
  id TEXT PRIMARY KEY,
  source TEXT NOT NULL DEFAULT 'MANUAL',
  company_name TEXT NOT NULL,
  claim_settlement_ratio REAL NOT NULL DEFAULT 98.5,
  plan_name TEXT NOT NULL,
  category TEXT NOT NULL,
  base_premium REAL NOT NULL,
  tenure_years INTEGER NOT NULL,
  expected_return_amount REAL NOT NULL DEFAULT 0,
  interest_rate_percent REAL NOT NULL DEFAULT 0,
  base_commission_percent REAL NOT NULL DEFAULT 0,
  bonus_incentive_percent REAL NOT NULL DEFAULT 0,
  agent_fixed_bonus REAL NOT NULL DEFAULT 0,
  benefits_en TEXT NOT NULL,
  benefits_hi TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS api_connectors (
  id TEXT PRIMARY KEY,
  company_name TEXT NOT NULL,
  claim_settlement_ratio REAL NOT NULL DEFAULT 98.0,
  category TEXT NOT NULL,
  api_endpoint TEXT NOT NULL,
  api_key TEXT DEFAULT '',
  api_secret TEXT DEFAULT '',
  premium_json_path TEXT DEFAULT 'data.premium',
  return_json_path TEXT DEFAULT 'data.maturity_benefit',
  plan_name_json_path TEXT DEFAULT 'data.plan_name',
  base_commission_percent REAL NOT NULL DEFAULT 0,
  bonus_incentive_percent REAL NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  last_synced_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  agent_id TEXT,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  category TEXT NOT NULL,
  selected_plan_name TEXT NOT NULL,
  premium_amount REAL NOT NULL,
  estimated_commission REAL NOT NULL DEFAULT 0,
  policy_start_date TEXT,
  renewal_due_date TEXT,
  status TEXT NOT NULL DEFAULT 'NEW',
  created_at TEXT NOT NULL
);

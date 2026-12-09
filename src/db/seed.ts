import { DatabaseClient, getDb } from "./index";
import { hashPassword } from "../lib/auth";

export async function initTables(db: DatabaseClient) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT NOT NULL,
      city TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'AGENT',
      status TEXT NOT NULL DEFAULT 'PENDING',
      shift_start TEXT NOT NULL DEFAULT '10:30',
      branch_id TEXT NOT NULL DEFAULT 'branch_hq_01',
      failed_attempts INTEGER NOT NULL DEFAULT 0,
      locked_until TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS branches (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      city TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      radius_meters INTEGER NOT NULL DEFAULT 120,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS attendance (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      user_name TEXT NOT NULL,
      user_email TEXT NOT NULL,
      branch_id TEXT NOT NULL,
      branch_name TEXT NOT NULL,
      date_ist TEXT NOT NULL,
      in_time_ist TEXT NOT NULL,
      out_time_ist TEXT,
      in_timestamp TEXT NOT NULL,
      out_timestamp TEXT,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      distance_meters INTEGER NOT NULL DEFAULT 0,
      accuracy_meters INTEGER NOT NULL DEFAULT 25,
      status TEXT NOT NULL DEFAULT 'approved',
      is_late INTEGER NOT NULL DEFAULT 0,
      late_minutes INTEGER NOT NULL DEFAULT 0,
      off_duty INTEGER NOT NULL DEFAULT 0,
      duty_hours REAL NOT NULL DEFAULT 0,
      selfie_url TEXT,
      created_at TEXT NOT NULL,
      UNIQUE(user_id, date_ist)
    );

    CREATE TABLE IF NOT EXISTS attendance_selfies (
      id TEXT PRIMARY KEY,
      image_data TEXT NOT NULL,
      expires_at TEXT NOT NULL,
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
  `);
}

export async function seedDatabase(db: DatabaseClient) {
  await initTables(db);

  // Check if users exist already
  const existingUser = await db.get("SELECT id FROM users LIMIT 1");
  if (existingUser) {
    console.log("Database already initialized and seeded.");
    return;
  }

  console.log("Seeding users...");
  const adminPasswordHash = await hashPassword("Admin@123");
  const agentPasswordHash = await hashPassword("Agent@123");
  const now = new Date().toISOString();

  // 1. Seed Users
  const usersData = [
    {
      id: "usr_admin_001",
      name: "Rajesh Sharma (Admin)",
      email: "admin@portal.in",
      phone: "+91 98765 43210",
      city: "Mumbai",
      password_hash: adminPasswordHash,
      role: "SUPER_ADMIN",
      status: "APPROVED",
      created_at: now
    },
    {
      id: "usr_agent_001",
      name: "Amit Verma (Verified Advisor)",
      email: "agent@portal.in",
      phone: "+91 98111 22334",
      city: "Delhi NCR",
      password_hash: agentPasswordHash,
      role: "AGENT",
      status: "APPROVED",
      created_at: now
    },
    {
      id: "usr_agent_002",
      name: "Pooja Patel (New Partner)",
      email: "newagent@portal.in",
      phone: "+91 98222 33445",
      city: "Ahmedabad",
      password_hash: agentPasswordHash,
      role: "AGENT",
      status: "PENDING",
      created_at: now
    }
  ];

  for (const u of usersData) {
    await db.run(
      `INSERT INTO users (id, name, email, phone, city, password_hash, role, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [u.id, u.name, u.email, u.phone, u.city, u.password_hash, u.role, u.status, u.created_at]
    );
  }

  // 2. Seed 18 Plans across Car, Bike, Term, Health, Savings, and Mutual Funds
  console.log("Seeding plans...");
  const plansData = [
    // SAVINGS & ENDOWMENT (Guaranteed Returns)
    {
      id: "plan_sav_01",
      source: "EXCEL",
      company_name: "Tata AIA Life",
      claim_settlement_ratio: 99.01,
      plan_name: "Fortune Guarantee Plus",
      category: "SAVINGS",
      base_premium: 50000,
      tenure_years: 10,
      expected_return_amount: 1180000,
      interest_rate_percent: 7.8,
      base_commission_percent: 25.0,
      bonus_incentive_percent: 5.0,
      agent_fixed_bonus: 2000,
      benefits_en: "100% Tax-Free Guaranteed Maturity; Life cover up to 10x premium; Critical illness rider included",
      benefits_hi: "100% कर-मुक्त गारंटीकृत मैच्योरिटी; प्रीमियम का 10 गुना जीवन कवर; गंभीर बीमारी राइडर शामिल",
      is_active: 1,
      updated_at: now
    },
    {
      id: "plan_sav_02",
      source: "EXCEL",
      company_name: "HDFC Life",
      claim_settlement_ratio: 99.39,
      plan_name: "Sanchay Plus Guaranteed Return",
      category: "SAVINGS",
      base_premium: 100000,
      tenure_years: 15,
      expected_return_amount: 3250000,
      interest_rate_percent: 8.1,
      base_commission_percent: 28.0,
      bonus_incentive_percent: 7.0,
      agent_fixed_bonus: 5000,
      benefits_en: "Assured lifelong income option; Section 80C & 10(10D) tax benefits; Loan facility after 2 years",
      benefits_hi: "आजीवन सुनिश्चित आय विकल्प; धारा 80C और 10(10D) कर छूट; 2 वर्ष बाद ऋण सुविधा",
      is_active: 1,
      updated_at: now
    },
    {
      id: "plan_sav_03",
      source: "EXCEL",
      company_name: "ICICI Prudential",
      claim_settlement_ratio: 98.87,
      plan_name: "Gift Pro Super Endowment",
      category: "SAVINGS",
      base_premium: 60000,
      tenure_years: 20,
      expected_return_amount: 2850000,
      interest_rate_percent: 7.6,
      base_commission_percent: 22.0,
      bonus_incentive_percent: 4.5,
      agent_fixed_bonus: 1500,
      benefits_en: "Flexible money-back milestone bonuses; Zero market risk; Terminal bonus booster on maturity",
      benefits_hi: "लचीला मनी-बैक माइलस्टोन बोनस; शून्य बाजार जोखिम; मैच्योरिटी पर टर्मिनल बोनस बूस्टर",
      is_active: 1,
      updated_at: now
    },
    {
      id: "plan_sav_04",
      source: "MANUAL",
      company_name: "Max Life",
      claim_settlement_ratio: 99.34,
      plan_name: "Smart Wealth Income Plan",
      category: "SAVINGS",
      base_premium: 75000,
      tenure_years: 5,
      expected_return_amount: 540000,
      interest_rate_percent: 7.2,
      base_commission_percent: 20.0,
      bonus_incentive_percent: 3.0,
      agent_fixed_bonus: 1000,
      benefits_en: "Short 5-year pay tenure; Immediate regular income start from 6th year; Accidental cover included",
      benefits_hi: "कम 5 साल का भुगतान; 6वें वर्ष से तत्काल नियमित आय; दुर्घटना कवर शामिल",
      is_active: 1,
      updated_at: now
    },

    // TERM LIFE INSURANCE
    {
      id: "plan_term_01",
      source: "EXCEL",
      company_name: "HDFC Life",
      claim_settlement_ratio: 99.39,
      plan_name: "Click 2 Protect Super 1Cr Cover",
      category: "TERM",
      base_premium: 12500,
      tenure_years: 30,
      expected_return_amount: 10000000, // 1 Crore sum assured
      interest_rate_percent: 0,
      base_commission_percent: 30.0,
      bonus_incentive_percent: 5.0,
      agent_fixed_bonus: 1000,
      benefits_en: "₹1 Crore Life Protection; 100% payout on terminal illness diagnosis; Waiver of future premium on disability",
      benefits_hi: "₹1 करोड़ का जीवन सुरक्षा कवर; टर्मिनल बीमारी पर 100% भुगतान; विकलांगता पर भविष्य के प्रीमियम की छूट",
      is_active: 1,
      updated_at: now
    },
    {
      id: "plan_term_02",
      source: "EXCEL",
      company_name: "Tata AIA Life",
      claim_settlement_ratio: 99.01,
      plan_name: "Sampoorna Raksha Supreme 2Cr",
      category: "TERM",
      base_premium: 18900,
      tenure_years: 35,
      expected_return_amount: 20000000, // 2 Crore sum assured
      interest_rate_percent: 0,
      base_commission_percent: 32.0,
      bonus_incentive_percent: 3.0,
      agent_fixed_bonus: 1500,
      benefits_en: "₹2 Crore Cover till 85 years; Optional Return of Premium (TROP); 60 critical illnesses covered optionally",
      benefits_hi: "85 वर्ष की आयु तक ₹2 करोड़ कवर; प्रीमियम वापसी (TROP) का विकल्प; 60 गंभीर बीमारियां शामिल",
      is_active: 1,
      updated_at: now
    },
    {
      id: "plan_term_03",
      source: "MANUAL",
      company_name: "Max Life",
      claim_settlement_ratio: 99.34,
      plan_name: "Smart Total Elite Protector",
      category: "TERM",
      base_premium: 10800,
      tenure_years: 25,
      expected_return_amount: 10000000,
      interest_rate_percent: 0,
      base_commission_percent: 27.0,
      bonus_incentive_percent: 3.0,
      agent_fixed_bonus: 800,
      benefits_en: "Instant 1-day claim pass guarantee; Special discounts for non-smokers and female policyholders",
      benefits_hi: "त्वरित 1-दिवसीय क्लेम पास गारंटी; गैर-धूम्रपान करने वालों और महिलाओं के लिए विशेष छूट",
      is_active: 1,
      updated_at: now
    },

    // HEALTH INSURANCE
    {
      id: "plan_hlt_01",
      source: "EXCEL",
      company_name: "Star Health",
      claim_settlement_ratio: 98.2,
      plan_name: "Star Comprehensive 10L Floater",
      category: "HEALTH",
      base_premium: 14500,
      tenure_years: 1,
      expected_return_amount: 1000000, // 10 Lakh sum insured
      interest_rate_percent: 0,
      base_commission_percent: 18.0,
      bonus_incentive_percent: 2.0,
      agent_fixed_bonus: 500,
      benefits_en: "No room rent capping; 14,000+ cashless hospitals; Free annual health check-up for all family members",
      benefits_hi: "रूम रेंट पर कोई सीमा नहीं; 14,000+ कैशलेस अस्पताल; परिवार के सभी सदस्यों के लिए वार्षिक निःशुल्क जांच",
      is_active: 1,
      updated_at: now
    },
    {
      id: "plan_hlt_02",
      source: "EXCEL",
      company_name: "Care Health",
      claim_settlement_ratio: 97.9,
      plan_name: "Care Supreme Unlimited Recharge",
      category: "HEALTH",
      base_premium: 16800,
      tenure_years: 1,
      expected_return_amount: 1500000, // 15 Lakh
      interest_rate_percent: 0,
      base_commission_percent: 20.0,
      bonus_incentive_percent: 4.0,
      agent_fixed_bonus: 750,
      benefits_en: "Unlimited automatic sum recharge; 500% cumulative bonus for claim-free years; AYUSH treatments covered",
      benefits_hi: "असीमित स्वचालित सम रिचार्ज; क्लेम-मुक्त वर्षों के लिए 500% संचयी बोनस; आयुष उपचार शामिल",
      is_active: 1,
      updated_at: now
    },
    {
      id: "plan_hlt_03",
      source: "MANUAL",
      company_name: "HDFC ERGO",
      claim_settlement_ratio: 98.8,
      plan_name: "Optima Secure 20L 4X Benefit",
      category: "HEALTH",
      base_premium: 22000,
      tenure_years: 1,
      expected_return_amount: 2000000,
      interest_rate_percent: 0,
      base_commission_percent: 19.0,
      bonus_incentive_percent: 3.5,
      agent_fixed_bonus: 1000,
      benefits_en: "4X coverage from day 1 without extra cost; Zero deduction on non-medical expenses (consumables paid)",
      benefits_hi: "बिना किसी अतिरिक्त लागत के पहले दिन से 4X कवरेज; गैर-चिकित्सा उपभोग्य सामग्रियों पर शून्य कटौती",
      is_active: 1,
      updated_at: now
    },

    // CAR INSURANCE
    {
      id: "plan_car_01",
      source: "EXCEL",
      company_name: "ICICI Lombard",
      claim_settlement_ratio: 98.6,
      plan_name: "Zero Dep Comprehensive AutoShield",
      category: "CAR",
      base_premium: 9800,
      tenure_years: 1,
      expected_return_amount: 650000, // IDV
      interest_rate_percent: 0,
      base_commission_percent: 15.0,
      bonus_incentive_percent: 2.5,
      agent_fixed_bonus: 400,
      benefits_en: "Nil Depreciation on plastic and metal parts; 24x7 Roadside Assistance; Engine and gearbox protector",
      benefits_hi: "प्लास्टिक और धातु के पुर्जों पर शून्य मूल्यह्रास; 24x7 रोडसाइड सहायता; इंजन और गियरबॉक्स सुरक्षा",
      is_active: 1,
      updated_at: now
    },
    {
      id: "plan_car_02",
      source: "EXCEL",
      company_name: "HDFC ERGO",
      claim_settlement_ratio: 98.9,
      plan_name: "DriveSafe Bumper-to-Bumper Protection",
      category: "CAR",
      base_premium: 11500,
      tenure_years: 1,
      expected_return_amount: 820000, // IDV
      interest_rate_percent: 0,
      base_commission_percent: 16.5,
      bonus_incentive_percent: 3.0,
      agent_fixed_bonus: 500,
      benefits_en: "9,500+ cashless network garages; Overnight repair delivery guarantee; Key replacement & tyre protector",
      benefits_hi: "9,500+ कैशलेस नेटवर्क गैरेज; रातोंरात मरम्मत वितरण गारंटी; चाबी रिप्लेसमेंट और टायर सुरक्षा",
      is_active: 1,
      updated_at: now
    },
    {
      id: "plan_car_03",
      source: "MANUAL",
      company_name: "Bajaj Allianz",
      claim_settlement_ratio: 98.1,
      plan_name: "Drive Smart Drive Protect",
      category: "CAR",
      base_premium: 8900,
      tenure_years: 1,
      expected_return_amount: 550000,
      interest_rate_percent: 0,
      base_commission_percent: 14.0,
      bonus_incentive_percent: 2.0,
      agent_fixed_bonus: 300,
      benefits_en: "Instant spot claim approvals via app; Consumables cover; Return to Invoice (RTI) available",
      benefits_hi: "ऐप के माध्यम से त्वरित स्पॉट क्लेम अनुमोदन; कंज्यूमेबल्स कवर; रिटर्न टू इनवॉइस (RTI) उपलब्ध",
      is_active: 1,
      updated_at: now
    },

    // TWO-WHEELER (BIKE) INSURANCE
    {
      id: "plan_bk_01",
      source: "EXCEL",
      company_name: "HDFC ERGO",
      claim_settlement_ratio: 98.9,
      plan_name: "RideSure Comprehensive Bike Cover",
      category: "BIKE",
      base_premium: 1850,
      tenure_years: 1,
      expected_return_amount: 95000, // IDV
      interest_rate_percent: 0,
      base_commission_percent: 18.0,
      bonus_incentive_percent: 4.0,
      agent_fixed_bonus: 100,
      benefits_en: "Instant digital policy issue; Cashless settlement at 5,000+ bike service centres; Personal accident cover ₹15L",
      benefits_hi: "तत्काल डिजिटल पॉलिसी जारी; 5,000+ बाइक सर्विस सेंटरों पर कैशलेस क्लेम; ₹15 लाख का व्यक्तिगत दुर्घटना कवर",
      is_active: 1,
      updated_at: now
    },
    {
      id: "plan_bk_02",
      source: "EXCEL",
      company_name: "ICICI Lombard",
      claim_settlement_ratio: 98.6,
      plan_name: "Two-Wheeler Multi-Year Protect",
      category: "BIKE",
      base_premium: 4200,
      tenure_years: 3,
      expected_return_amount: 110000, // IDV
      interest_rate_percent: 0,
      base_commission_percent: 22.0,
      bonus_incentive_percent: 5.0,
      agent_fixed_bonus: 250,
      benefits_en: "Hassle-free 3-year lock against annual premium hikes; Zero depreciation included; 24/7 towing assistance",
      benefits_hi: "वार्षिक प्रीमियम वृद्धि से 3 साल का सुरक्षा लॉक; शून्य मूल्यह्रास शामिल; 24/7 टोइंग सहायता",
      is_active: 1,
      updated_at: now
    },
    {
      id: "plan_bk_03",
      source: "MANUAL",
      company_name: "Digit Insurance",
      claim_settlement_ratio: 97.4,
      plan_name: "Super Fast Two-Wheeler Shield",
      category: "BIKE",
      base_premium: 1650,
      tenure_years: 1,
      expected_return_amount: 80000,
      interest_rate_percent: 0,
      base_commission_percent: 16.0,
      bonus_incentive_percent: 3.0,
      agent_fixed_bonus: 100,
      benefits_en: "Paperless smartphone self-inspection; No hidden charges; Fast online claims within hours",
      benefits_hi: "स्मार्टफोन द्वारा पेपरलेस सेल्फ-इंस्पेक्शन; कोई छुपा शुल्क नहीं; कुछ ही घंटों में त्वरित ऑनलाइन क्लेम",
      is_active: 1,
      updated_at: now
    },

    // MUTUAL FUND PREVIEW ENTRIES (Secondary section)
    {
      id: "plan_mf_01",
      source: "MANUAL",
      company_name: "Nippon India MF",
      claim_settlement_ratio: 100,
      plan_name: "Small Cap High Growth Fund (Advisory)",
      category: "MUTUAL_FUND",
      base_premium: 25000,
      tenure_years: 5,
      expected_return_amount: 580000,
      interest_rate_percent: 18.5,
      base_commission_percent: 1.5,
      bonus_incentive_percent: 0.5,
      agent_fixed_bonus: 500,
      benefits_en: "Top-quartile alpha generation; Long-term capital appreciation; SIP and lump-sum advisory available",
      benefits_hi: "शीर्ष प्रदर्शनकारी अल्फा रिटर्न; दीर्घकालिक पूंजी वृद्धि; SIP और एकमुश्त निवेश परामर्श उपलब्ध",
      is_active: 1,
      updated_at: now
    },
    {
      id: "plan_mf_02",
      source: "MANUAL",
      company_name: "HDFC Asset Management",
      claim_settlement_ratio: 100,
      plan_name: "Balanced Advantage Dynamic Fund",
      category: "MUTUAL_FUND",
      base_premium: 30000,
      tenure_years: 5,
      expected_return_amount: 510000,
      interest_rate_percent: 13.8,
      base_commission_percent: 1.2,
      bonus_incentive_percent: 0.3,
      agent_fixed_bonus: 300,
      benefits_en: "Dynamic equity & debt asset allocation; Lower volatility during market drops; Ideal for conservative wealth builders",
      benefits_hi: "डायनामिक इक्विटी और डेट आवंटन; बाजार में गिरावट के दौरान कम अस्थिरता; स्थिर वेल्थ क्रिएशन के लिए उपयुक्त",
      is_active: 1,
      updated_at: now
    }
  ];

  for (const p of plansData) {
    await db.run(
      `INSERT INTO insurance_plans (
        id, source, company_name, claim_settlement_ratio, plan_name, category, 
        base_premium, tenure_years, expected_return_amount, interest_rate_percent, 
        base_commission_percent, bonus_incentive_percent, agent_fixed_bonus, 
        benefits_en, benefits_hi, is_active, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        p.id, p.source, p.company_name, p.claim_settlement_ratio, p.plan_name, p.category,
        p.base_premium, p.tenure_years, p.expected_return_amount, p.interest_rate_percent,
        p.base_commission_percent, p.bonus_incentive_percent, p.agent_fixed_bonus,
        p.benefits_en, p.benefits_hi, p.is_active, p.updated_at
      ]
    );
  }

  // 3. Seed 3 Mock Live API Connectors (HDFC Ergo, Tata AIA, ICICI Lombard)
  console.log("Seeding API connectors...");
  const connectorsData = [
    {
      id: "conn_hdfc_01",
      company_name: "HDFC ERGO API Connector",
      claim_settlement_ratio: 99.1,
      category: "CAR",
      api_endpoint: "https://api-mock.bimagateway.in/v1/hdfc-ergo/quotes",
      api_key: "hdfc_live_mock_key_9921",
      api_secret: "hdfc_live_mock_sec_7781",
      premium_json_path: "quote.final_premium",
      return_json_path: "quote.idv_insured_value",
      plan_name_json_path: "quote.tier_title",
      base_commission_percent: 16.0,
      bonus_incentive_percent: 3.5,
      is_active: 1,
      last_synced_at: now
    },
    {
      id: "conn_tata_02",
      company_name: "Tata AIA Life Direct Gateway",
      claim_settlement_ratio: 99.2,
      category: "SAVINGS",
      api_endpoint: "https://api-mock.bimagateway.in/v1/tata-aia/guaranteed-rates",
      api_key: "tata_live_mock_key_3341",
      api_secret: "tata_live_mock_sec_1109",
      premium_json_path: "product.annual_deposit",
      return_json_path: "product.guaranteed_maturity",
      plan_name_json_path: "product.policy_header",
      base_commission_percent: 26.0,
      bonus_incentive_percent: 6.0,
      is_active: 1,
      last_synced_at: now
    },
    {
      id: "conn_icici_03",
      company_name: "ICICI Lombard Health Bridge",
      claim_settlement_ratio: 98.7,
      category: "HEALTH",
      api_endpoint: "https://api-mock.bimagateway.in/v1/icici-lombard/health-instant",
      api_key: "icici_live_mock_key_8812",
      api_secret: "icici_live_mock_sec_4413",
      premium_json_path: "response.calculated_premium",
      return_json_path: "response.total_sum_insured",
      plan_name_json_path: "response.package_name",
      base_commission_percent: 21.0,
      bonus_incentive_percent: 4.0,
      is_active: 1,
      last_synced_at: now
    }
  ];

  for (const c of connectorsData) {
    await db.run(
      `INSERT INTO api_connectors (
        id, company_name, claim_settlement_ratio, category, api_endpoint,
        api_key, api_secret, premium_json_path, return_json_path, plan_name_json_path,
        base_commission_percent, bonus_incentive_percent, is_active, last_synced_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        c.id, c.company_name, c.claim_settlement_ratio, c.category, c.api_endpoint,
        c.api_key, c.api_secret, c.premium_json_path, c.return_json_path, c.plan_name_json_path,
        c.base_commission_percent, c.bonus_incentive_percent, c.is_active, c.last_synced_at
      ]
    );
  }

  // 4. Seed sample demo leads
  console.log("Seeding initial leads...");
  const sampleLeads = [
    {
      id: "lead_001",
      agent_id: "usr_agent_001",
      customer_name: "Vikram Malhotra",
      customer_phone: "+91 98980 12345",
      category: "SAVINGS",
      selected_plan_name: "Fortune Guarantee Plus",
      premium_amount: 50000,
      estimated_commission: 17000,
      policy_start_date: "2026-01-15",
      renewal_due_date: "2027-01-15",
      status: "CLOSED",
      created_at: now
    },
    {
      id: "lead_002",
      agent_id: "usr_agent_001",
      customer_name: "Sunita Agarwal",
      customer_phone: "+91 97110 54321",
      category: "HEALTH",
      selected_plan_name: "Star Comprehensive 10L Floater",
      premium_amount: 14500,
      estimated_commission: 3400,
      policy_start_date: null,
      renewal_due_date: null,
      status: "NEW",
      created_at: now
    }
  ];

  for (const l of sampleLeads) {
    await db.run(
      `INSERT INTO leads (
        id, agent_id, customer_name, customer_phone, category, selected_plan_name,
        premium_amount, estimated_commission, policy_start_date, renewal_due_date, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        l.id, l.agent_id, l.customer_name, l.customer_phone, l.category, l.selected_plan_name,
        l.premium_amount, l.estimated_commission, l.policy_start_date, l.renewal_due_date, l.status, l.created_at
      ]
    );
  }

  console.log("Database initialized and seeded successfully with demo data!");
}

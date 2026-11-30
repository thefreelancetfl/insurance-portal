import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { extractTokenFromRequest, verifyToken } from "@/lib/auth";
import * as XLSX from "xlsx";

async function verifySuperAdmin(req: Request) {
  const token = extractTokenFromRequest(req);
  if (!token) return null;
  const payload = await verifyToken(token);
  if (!payload || payload.role !== "SUPER_ADMIN") return null;
  return payload;
}

// GET: Download sample Excel template or list all plans
export async function GET(req: Request) {
  const url = new URL(req.url);
  const action = url.searchParams.get("action");

  if (action === "template") {
    // Generate sample Excel template
    const sampleRows = [
      {
        "Company Name": "Tata AIA Life",
        "Claim Settlement Ratio (%)": 99.1,
        "Plan Name": "Guaranteed Returns Premier",
        "Category": "SAVINGS",
        "Base Premium (INR)": 50000,
        "Tenure (Years)": 10,
        "Expected Return (INR)": 1200000,
        "Interest Rate (%)": 7.8,
        "Base Commission (%)": 25.0,
        "Bonus Incentive (%)": 5.0,
        "Agent Fixed Bonus (INR)": 2000,
        "Benefits EN": "Guaranteed tax-free maturity; 10x life cover",
        "Benefits HI": "कर-मुक्त गारंटीकृत मैच्योरिटी; 10 गुना जीवन कवर"
      },
      {
        "Company Name": "HDFC ERGO",
        "Claim Settlement Ratio (%)": 98.9,
        "Plan Name": "Comprehensive Drive Shield",
        "Category": "CAR",
        "Base Premium (INR)": 9800,
        "Tenure (Years)": 1,
        "Expected Return (INR)": 650000,
        "Interest Rate (%)": 0,
        "Base Commission (%)": 16.0,
        "Bonus Incentive (%)": 3.0,
        "Agent Fixed Bonus (INR)": 500,
        "Benefits EN": "Zero dep included; 24x7 roadside assist",
        "Benefits HI": "जीरो डेप्रिसिएशन; 24x7 रोडसाइड सहायता"
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(sampleRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Insurance_Plans");
    const buf = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

    return new Response(buf, {
      status: 200,
      headers: {
        "Content-Disposition": 'attachment; filename="insurance_plans_template.xlsx"',
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      },
    });
  }

  // List all plans for admin manager
  const admin = await verifySuperAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: "Access denied" }, { status: 403 });
  }

  const db = getDb();
  const plans = await db.query("SELECT * FROM insurance_plans ORDER BY updated_at DESC");
  return NextResponse.json({ success: true, plans });
}

// POST: Upload and parse Excel / CSV
export async function POST(req: Request) {
  try {
    const admin = await verifySuperAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json<any>(sheet);

    if (!rows || rows.length === 0) {
      return NextResponse.json({ error: "Uploaded sheet is empty" }, { status: 400 });
    }

    const db = getDb();
    let insertedCount = 0;
    const now = new Date().toISOString();

    for (const row of rows) {
      const company = row["Company Name"] || row["company_name"] || "Generic Insurer";
      const planName = row["Plan Name"] || row["plan_name"];
      if (!planName) continue;

      const category = (row["Category"] || row["category"] || "SAVINGS").toUpperCase();
      const claimRatio = parseFloat(row["Claim Settlement Ratio (%)"] || row["claim_settlement_ratio"] || "98.5");
      const basePremium = parseFloat(row["Base Premium (INR)"] || row["base_premium"] || "10000");
      const tenure = parseInt(row["Tenure (Years)"] || row["tenure_years"] || "1");
      const expectedReturn = parseFloat(row["Expected Return (INR)"] || row["expected_return_amount"] || "0");
      const interestRate = parseFloat(row["Interest Rate (%)"] || row["interest_rate_percent"] || "0");
      const baseCommission = parseFloat(row["Base Commission (%)"] || row["base_commission_percent"] || "15");
      const bonusIncentive = parseFloat(row["Bonus Incentive (%)"] || row["bonus_incentive_percent"] || "2");
      const fixedBonus = parseFloat(row["Agent Fixed Bonus (INR)"] || row["agent_fixed_bonus"] || "0");
      const benEn = row["Benefits EN"] || row["benefits_en"] || "Comprehensive coverage with fast claim settlement";
      const benHi = row["Benefits HI"] || row["benefits_hi"] || "त्वरित क्लेम निपटान के साथ व्यापक बीमा कवरेज";

      const planId = `plan_xl_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

      await db.run(
        `INSERT INTO insurance_plans (
          id, source, company_name, claim_settlement_ratio, plan_name, category,
          base_premium, tenure_years, expected_return_amount, interest_rate_percent,
          base_commission_percent, bonus_incentive_percent, agent_fixed_bonus,
          benefits_en, benefits_hi, is_active, updated_at
        ) VALUES (?, 'EXCEL', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
        [
          planId, company, claimRatio, planName, category,
          basePremium, tenure, expectedReturn, interestRate,
          baseCommission, bonusIncentive, fixedBonus,
          benEn, benHi, now
        ]
      );
      insertedCount++;
    }

    return NextResponse.json({
      success: true,
      message: `Successfully imported ${insertedCount} insurance plans from Excel!`,
      count: insertedCount,
    });
  } catch (error: any) {
    console.error("Excel upload error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE: Delete plan
export async function DELETE(req: Request) {
  try {
    const admin = await verifySuperAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const url = new URL(req.url);
    const planId = url.searchParams.get("id");
    if (!planId) {
      return NextResponse.json({ error: "Plan ID required" }, { status: 400 });
    }

    const db = getDb();
    await db.run("DELETE FROM insurance_plans WHERE id = ?", [planId]);

    return NextResponse.json({ success: true, message: "Plan deleted" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

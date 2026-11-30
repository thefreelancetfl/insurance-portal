import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { extractTokenFromRequest, verifyToken } from "@/lib/auth";

export interface ComparisonPlan {
  id: string;
  source: "EXCEL" | "MANUAL" | "LIVE_API";
  company_name: string;
  claim_settlement_ratio: number;
  plan_name: string;
  category: string;
  base_premium: number;
  tenure_years: number;
  expected_return_amount: number;
  interest_rate_percent: number;
  base_commission_percent: number;
  bonus_incentive_percent: number;
  agent_fixed_bonus: number;
  total_commission_percent: number;
  agent_payout_rupees: number;
  benefits_en: string;
  benefits_hi: string;
  is_active: boolean;
  updated_at: string;
}

export async function GET(req: Request) {
  try {
    // 1. Strict RBAC & Approval Gate
    const token = extractTokenFromRequest(req);
    if (!token) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Authentication required" },
        { status: 401 }
      );
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Invalid session" },
        { status: 401 }
      );
    }

    const db = getDb();
    const user = await db.get(
      "SELECT id, role, status FROM users WHERE id = ?",
      [payload.id]
    );

    if (!user) {
      return NextResponse.json(
        { error: "USER_NOT_FOUND", message: "User not found" },
        { status: 401 }
      );
    }

    // Approval Wall: Only SUPER_ADMIN or APPROVED agents can access
    if (user.role !== "SUPER_ADMIN" && user.status !== "APPROVED") {
      return NextResponse.json(
        {
          error: "APPROVAL_REQUIRED",
          message: "Your agent account is pending admin verification.",
          status: user.status,
        },
        { status: 403 }
      );
    }

    // 2. Parse query parameters
    const url = new URL(req.url);
    const category = url.searchParams.get("category") || "ALL";
    const minPremium = parseFloat(url.searchParams.get("minPremium") || "0");
    const maxPremium = parseFloat(url.searchParams.get("maxPremium") || "999999999");
    const tenure = parseInt(url.searchParams.get("tenure") || "0");
    const minReturnRate = parseFloat(url.searchParams.get("minReturnRate") || "0");
    const sourceFilter = url.searchParams.get("source") || "ALL"; // ALL | LIVE_API | EXCEL | MANUAL
    const sortBy = url.searchParams.get("sortBy") || "commission_desc"; // commission_desc | return_desc | premium_asc

    // 3. Fetch from D1 / SQLite database
    let dbQuery = "SELECT * FROM insurance_plans WHERE is_active = 1";
    const dbParams: any[] = [];

    if (category !== "ALL") {
      dbQuery += " AND category = ?";
      dbParams.push(category);
    }

    if (minPremium > 0) {
      dbQuery += " AND base_premium >= ?";
      dbParams.push(minPremium);
    }

    if (maxPremium < 999999999) {
      dbQuery += " AND base_premium <= ?";
      dbParams.push(maxPremium);
    }

    if (tenure > 0) {
      dbQuery += " AND tenure_years <= ?";
      dbParams.push(tenure);
    }

    if (minReturnRate > 0) {
      dbQuery += " AND interest_rate_percent >= ?";
      dbParams.push(minReturnRate);
    }

    const rawDbPlans = await db.query(dbQuery, dbParams);

    // 4. Fetch from active API Connectors (with Mock Dynamic Simulation)
    let connectorQuery = "SELECT * FROM api_connectors WHERE is_active = 1";
    const connectorParams: any[] = [];
    if (category !== "ALL") {
      connectorQuery += " AND category = ?";
      connectorParams.push(category);
    }

    const activeConnectors = await db.query(connectorQuery, connectorParams);
    const apiPlans: ComparisonPlan[] = [];

    // Dynamically simulate live quotes from connectors if source is not restricted to EXCEL
    if (sourceFilter !== "EXCEL" && sourceFilter !== "MANUAL") {
      for (const connector of activeConnectors) {
        // Built-in Live Quoting Engine
        let simulatedPremium = 12000;
        let simulatedReturn = 0;
        let simulatedTenure = 1;
        let simulatedRate = 0;
        let planTitle = `${connector.company_name} Live Quote`;
        let benEn = "Live API quote; Instant policy delivery via WhatsApp; Priority claim pass";
        let benHi = "लाइव API कोटेशन; व्हाट्सएप द्वारा तुरंत पॉलिसी प्राप्ति; प्राथमिकता क्लेम पास";

        if (connector.category === "CAR") {
          simulatedPremium = 10450;
          simulatedReturn = 720000;
          simulatedTenure = 1;
          planTitle = "Live Smart Drive 0-Dep Shield";
          benEn = "Zero Dep covered; 24x7 Roadside assist; Instant cashless garage approval";
          benHi = "जीरो डेप कवर; 24x7 रोडसाइड सहायता; त्वरित कैशलेस गैरेज क्लेम";
        } else if (connector.category === "SAVINGS") {
          simulatedPremium = 60000;
          simulatedTenure = 10;
          simulatedRate = 8.2;
          simulatedReturn = 1420000;
          planTitle = "Guaranteed Apex Wealth Multiplier";
          benEn = "High 8.2% tax-free IRR; Guaranteed maturity benefit; Section 80C deduction";
          benHi = "8.2% कर-मुक्त रिटर्न; गारंटीकृत मैच्योरिटी लाभ; धारा 80C कर छूट";
        } else if (connector.category === "HEALTH") {
          simulatedPremium = 15200;
          simulatedTenure = 1;
          simulatedReturn = 1000000;
          planTitle = "Optima Shield Platinum 10L";
          benEn = "Zero copay; Restores 100% sum insured unlimited times; No room rent limit";
          benHi = "जीरो कोपे; असीमित बार 100% बीमा राशि रीस्टोर; रूम रेंट पर कोई सीमा नहीं";
        }

        // Apply filters to simulated API plans
        if (minPremium > 0 && simulatedPremium < minPremium) continue;
        if (maxPremium < 999999999 && simulatedPremium > maxPremium) continue;
        if (minReturnRate > 0 && simulatedRate < minReturnRate) continue;

        const totalCommissionPercent =
          (connector.base_commission_percent || 0) +
          (connector.bonus_incentive_percent || 0);

        const agentPayoutRupees = Math.round(
          (simulatedPremium * totalCommissionPercent) / 100
        );

        apiPlans.push({
          id: `live_${connector.id}`,
          source: "LIVE_API",
          company_name: connector.company_name.replace(" API Connector", "").replace(" Direct Gateway", "").replace(" Health Bridge", ""),
          claim_settlement_ratio: connector.claim_settlement_ratio || 99.0,
          plan_name: planTitle,
          category: connector.category,
          base_premium: simulatedPremium,
          tenure_years: simulatedTenure,
          expected_return_amount: simulatedReturn,
          interest_rate_percent: simulatedRate,
          base_commission_percent: connector.base_commission_percent,
          bonus_incentive_percent: connector.bonus_incentive_percent,
          agent_fixed_bonus: 0,
          total_commission_percent: totalCommissionPercent,
          agent_payout_rupees: agentPayoutRupees,
          benefits_en: benEn,
          benefits_hi: benHi,
          is_active: true,
          updated_at: connector.last_synced_at || new Date().toISOString(),
        });
      }
    }

    // 5. Merge DB plans and calculate exact payouts
    const mergedList: ComparisonPlan[] = [];

    if (sourceFilter !== "LIVE_API") {
      for (const p of rawDbPlans) {
        const totalComm =
          (p.base_commission_percent || 0) + (p.bonus_incentive_percent || 0);
        const payout = Math.round(
          (p.base_premium * totalComm) / 100 + (p.agent_fixed_bonus || 0)
        );

        mergedList.push({
          id: p.id,
          source: p.source,
          company_name: p.company_name,
          claim_settlement_ratio: p.claim_settlement_ratio,
          plan_name: p.plan_name,
          category: p.category,
          base_premium: p.base_premium,
          tenure_years: p.tenure_years,
          expected_return_amount: p.expected_return_amount,
          interest_rate_percent: p.interest_rate_percent,
          base_commission_percent: p.base_commission_percent,
          bonus_incentive_percent: p.bonus_incentive_percent,
          agent_fixed_bonus: p.agent_fixed_bonus,
          total_commission_percent: totalComm,
          agent_payout_rupees: payout,
          benefits_en: p.benefits_en,
          benefits_hi: p.benefits_hi,
          is_active: Boolean(p.is_active),
          updated_at: p.updated_at,
        });
      }
    }

    // Add API plans
    mergedList.push(...apiPlans);

    // 6. Sort
    if (sortBy === "commission_desc") {
      mergedList.sort((a, b) => b.agent_payout_rupees - a.agent_payout_rupees);
    } else if (sortBy === "return_desc") {
      mergedList.sort(
        (a, b) => b.expected_return_amount - a.expected_return_amount
      );
    } else if (sortBy === "premium_asc") {
      mergedList.sort((a, b) => a.base_premium - b.base_premium);
    }

    return NextResponse.json({
      success: true,
      count: mergedList.length,
      plans: mergedList,
    });
  } catch (error: any) {
    console.error("Comparison engine error:", error);
    return NextResponse.json(
      { error: "COMPARISON_FAILED", message: error.message },
      { status: 500 }
    );
  }
}

export const runtime = 'edge';

import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { extractTokenFromRequest, verifyToken } from "@/lib/auth";

async function verifySuperAdmin(req: Request) {
  const token = extractTokenFromRequest(req);
  if (!token) return null;
  const payload = await verifyToken(token);
  if (!payload || payload.role !== "SUPER_ADMIN") return null;
  return payload;
}

export async function GET(req: Request) {
  try {
    const admin = await verifySuperAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const db = getDb();
    const connectors = await db.query(
      "SELECT * FROM api_connectors ORDER BY last_synced_at DESC"
    );

    return NextResponse.json({ success: true, connectors });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await verifySuperAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const body = await req.json();
    const {
      company_name,
      claim_settlement_ratio,
      category,
      api_endpoint,
      api_key,
      api_secret,
      premium_json_path,
      return_json_path,
      plan_name_json_path,
      base_commission_percent,
      bonus_incentive_percent,
      is_active,
    } = body;

    if (!company_name || !category || !api_endpoint) {
      return NextResponse.json(
        { error: "Company name, category, and API endpoint are required" },
        { status: 400 }
      );
    }

    const connectorId = `conn_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();
    const db = getDb();

    await db.run(
      `INSERT INTO api_connectors (
        id, company_name, claim_settlement_ratio, category, api_endpoint,
        api_key, api_secret, premium_json_path, return_json_path, plan_name_json_path,
        base_commission_percent, bonus_incentive_percent, is_active, last_synced_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        connectorId,
        company_name,
        parseFloat(claim_settlement_ratio || "98.5"),
        category,
        api_endpoint,
        api_key || "",
        api_secret || "",
        premium_json_path || "data.premium",
        return_json_path || "data.maturity_benefit",
        plan_name_json_path || "data.plan_name",
        parseFloat(base_commission_percent || "15"),
        parseFloat(bonus_incentive_percent || "0"),
        is_active === false ? 0 : 1,
        now,
      ]
    );

    return NextResponse.json({
      success: true,
      message: "API connector added successfully",
      id: connectorId,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await verifySuperAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const body = await req.json();
    const { id, is_active, base_commission_percent, bonus_incentive_percent } = body;

    if (!id) {
      return NextResponse.json({ error: "Connector ID required" }, { status: 400 });
    }

    const db = getDb();

    if (is_active !== undefined) {
      await db.run("UPDATE api_connectors SET is_active = ? WHERE id = ?", [
        is_active ? 1 : 0,
        id,
      ]);
    }

    if (base_commission_percent !== undefined) {
      await db.run(
        "UPDATE api_connectors SET base_commission_percent = ? WHERE id = ?",
        [parseFloat(base_commission_percent), id]
      );
    }

    if (bonus_incentive_percent !== undefined) {
      await db.run(
        "UPDATE api_connectors SET bonus_incentive_percent = ? WHERE id = ?",
        [parseFloat(bonus_incentive_percent), id]
      );
    }

    return NextResponse.json({ success: true, message: "Connector updated" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const admin = await verifySuperAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Connector ID required" }, { status: 400 });
    }

    const db = getDb();
    await db.run("DELETE FROM api_connectors WHERE id = ?", [id]);

    return NextResponse.json({ success: true, message: "Connector deleted" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

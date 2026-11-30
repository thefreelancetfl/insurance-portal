import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { extractTokenFromRequest, verifyToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      customer_name,
      customer_phone,
      category,
      selected_plan_name,
      premium_amount,
      estimated_commission,
      status,
      policy_start_date,
    } = body;

    if (!customer_name || !customer_phone) {
      return NextResponse.json(
        { error: "Customer name and phone are required" },
        { status: 400 }
      );
    }

    // Check optional authenticated agent
    let agentId: string | null = null;
    const token = extractTokenFromRequest(req);
    if (token) {
      const payload = await verifyToken(token);
      if (payload) {
        agentId = payload.id;
      }
    }

    const leadId = `lead_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();
    const leadStatus = status || "NEW";

    // Auto calculate renewal due date if policy is closed
    let renewalDueDate: string | null = null;
    if (leadStatus === "CLOSED" && policy_start_date) {
      const startDate = new Date(policy_start_date);
      startDate.setFullYear(startDate.getFullYear() + 1);
      renewalDueDate = startDate.toISOString().split("T")[0];
    }

    const db = getDb();
    await db.run(
      `INSERT INTO leads (
        id, agent_id, customer_name, customer_phone, category, selected_plan_name,
        premium_amount, estimated_commission, policy_start_date, renewal_due_date, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        leadId,
        agentId,
        customer_name.trim(),
        customer_phone.trim(),
        category || "GENERAL",
        selected_plan_name || "General Inquiry",
        parseFloat(premium_amount || "0"),
        parseFloat(estimated_commission || "0"),
        policy_start_date || null,
        renewalDueDate,
        leadStatus,
        now,
      ]
    );

    return NextResponse.json({
      success: true,
      message: "Lead created successfully",
      id: leadId,
      renewal_due_date: renewalDueDate,
    });
  } catch (error: any) {
    console.error("Create lead error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const token = extractTokenFromRequest(req);
    if (!token) {
      return NextResponse.json({ error: "Access denied" }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Access denied" }, { status: 401 });
    }

    const db = getDb();
    let query = "SELECT * FROM leads";
    const params: any[] = [];

    if (payload.role !== "SUPER_ADMIN") {
      // Agents can view their assigned leads and public leads
      query += " WHERE agent_id = ? OR agent_id IS NULL";
      params.push(payload.id);
    }

    query += " ORDER BY created_at DESC";
    const leads = await db.query(query, params);

    return NextResponse.json({ success: true, leads });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

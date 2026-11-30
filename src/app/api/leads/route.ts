export const runtime = 'edge';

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
      agent_id,
    } = body;

    if (!customer_name || !customer_phone) {
      return NextResponse.json(
        { error: "Customer name and phone are required" },
        { status: 400 }
      );
    }

    // Check authenticated agent
    let assignedAgentId: string | null = agent_id || null;
    const token = extractTokenFromRequest(req);
    if (token) {
      const payload = await verifyToken(token);
      if (payload) {
        if (payload.role === "AGENT") {
          assignedAgentId = payload.id;
        }
      }
    }

    const leadId = `lead_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();
    const leadStatus = status || "NEW";

    let renewalDueDate: string | null = null;
    if (leadStatus === "CLOSED") {
      const startDate = policy_start_date ? new Date(policy_start_date) : new Date();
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
        assignedAgentId,
        customer_name.trim(),
        customer_phone.trim(),
        category || "GENERAL",
        selected_plan_name || "General Inquiry",
        parseFloat(premium_amount || "0"),
        parseFloat(estimated_commission || "0"),
        policy_start_date || (leadStatus === "CLOSED" ? new Date().toISOString().split("T")[0] : null),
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
    let query = `
      SELECT 
        l.id,
        l.agent_id,
        l.customer_name,
        l.customer_phone,
        l.category,
        l.selected_plan_name,
        l.premium_amount,
        l.estimated_commission,
        l.policy_start_date,
        l.renewal_due_date,
        l.status,
        l.created_at,
        u.name as agent_name,
        u.email as agent_email,
        u.phone as agent_phone
      FROM leads l
      LEFT JOIN users u ON l.agent_id = u.id
    `;
    const params: any[] = [];

    if (payload.role !== "SUPER_ADMIN") {
      query += " WHERE l.agent_id = ? OR l.agent_id IS NULL";
      params.push(payload.id);
    }

    query += " ORDER BY l.created_at DESC";
    const leads = await db.query(query, params);

    return NextResponse.json({ success: true, leads });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const token = extractTokenFromRequest(req);
    if (!token) {
      return NextResponse.json({ error: "Access denied" }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Access denied" }, { status: 401 });
    }

    const body = await req.json();
    const { lead_id, agent_id, status, notes } = body;

    if (!lead_id) {
      return NextResponse.json({ error: "Lead ID is required" }, { status: 400 });
    }

    // Agents can only update their own leads; Admins can reassign to any agent
    const db = getDb();
    const existing = await db.get("SELECT * FROM leads WHERE id = ?", [lead_id]);
    if (!existing) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    if (payload.role !== "SUPER_ADMIN" && existing.agent_id !== payload.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const updates: string[] = [];
    const params: any[] = [];

    // Assign agent (Only Admin can reassign)
    if (agent_id !== undefined && payload.role === "SUPER_ADMIN") {
      updates.push("agent_id = ?");
      params.push(agent_id || null);
    }

    // Status update
    if (status) {
      updates.push("status = ?");
      params.push(status);

      if (status === "CLOSED" && !existing.renewal_due_date) {
        const startDate = new Date();
        startDate.setFullYear(startDate.getFullYear() + 1);
        updates.push("renewal_due_date = ?");
        params.push(startDate.toISOString().split("T")[0]);
        if (!existing.policy_start_date) {
          updates.push("policy_start_date = ?");
          params.push(new Date().toISOString().split("T")[0]);
        }
      }
    }

    if (updates.length === 0) {
      return NextResponse.json({ message: "No updates provided" });
    }

    params.push(lead_id);
    await db.run(`UPDATE leads SET ${updates.join(", ")} WHERE id = ?`, params);

    return NextResponse.json({
      success: true,
      message: "Lead updated successfully",
      lead_id,
    });
  } catch (error: any) {
    console.error("Update lead error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

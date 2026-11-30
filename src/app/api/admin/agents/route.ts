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

    const url = new URL(req.url);
    const status = url.searchParams.get("status");

    const db = getDb();
    let query = "SELECT id, name, email, phone, city, role, status, created_at FROM users WHERE role = 'AGENT'";
    const params: any[] = [];

    if (status && ["PENDING", "APPROVED", "REJECTED"].includes(status)) {
      query += " AND status = ?";
      params.push(status);
    }

    query += " ORDER BY created_at DESC";
    const agents = await db.query(query, params);

    return NextResponse.json({ success: true, agents });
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
    const { userId, status } = body;

    if (!userId || !["PENDING", "APPROVED", "REJECTED"].includes(status)) {
      return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
    }

    const db = getDb();
    await db.run("UPDATE users SET status = ? WHERE id = ?", [status, userId]);

    return NextResponse.json({
      success: true,
      message: `Agent status updated to ${status}`,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

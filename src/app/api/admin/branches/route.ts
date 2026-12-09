export const runtime = 'edge';

import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { ensureAttendanceSchema } from "@/db/attendance-schema";
import { extractTokenFromRequest, verifyToken } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const token = extractTokenFromRequest(req);
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload || payload.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const db = getDb();
    await ensureAttendanceSchema(db);
    const branches = await db.query("SELECT * FROM branches ORDER BY name ASC");
    return NextResponse.json({ branches });
  } catch (error) {
    console.error("Branches GET error:", error);
    return NextResponse.json({ error: "Failed to load branches" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const token = extractTokenFromRequest(req);
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload || payload.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { id, latitude, longitude, radius_meters } = body;

    if (!id || typeof latitude !== "number" || typeof longitude !== "number") {
      return NextResponse.json({ error: "Branch ID, latitude and longitude are required" }, { status: 400 });
    }

    const db = getDb();
    await ensureAttendanceSchema(db);

    await db.run(
      "UPDATE branches SET latitude = ?, longitude = ?, radius_meters = ? WHERE id = ?",
      [latitude, longitude, Number(radius_meters) || 120, id]
    );

    const updated = await db.get("SELECT * FROM branches WHERE id = ?", [id]);
    return NextResponse.json({ success: true, branch: updated });
  } catch (error) {
    console.error("Branches PATCH error:", error);
    return NextResponse.json({ error: "Failed to update branch" }, { status: 500 });
  }
}

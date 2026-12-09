export const runtime = 'edge';

import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { ensureAttendanceSchema } from "@/db/attendance-schema";
import { extractTokenFromRequest, verifyToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const token = extractTokenFromRequest(req);
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = await verifyToken(token);
    if (!payload || payload.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const db = getDb();
    await ensureAttendanceSchema(db);

    const nowIso = new Date().toISOString();
    const result = await db.run(
      "DELETE FROM attendance_selfies WHERE expires_at < ?",
      [nowIso]
    );

    return NextResponse.json({
      success: true,
      purgedSelfies: result.changes || 0,
      message: `Purged ${result.changes || 0} expired selfies (60+ days). Attendance records remain intact.`,
    });
  } catch (error) {
    console.error("Purge selfies error:", error);
    return NextResponse.json({ error: "Failed to purge expired selfies" }, { status: 500 });
  }
}

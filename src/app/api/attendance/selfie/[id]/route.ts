export const runtime = 'edge';

import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { ensureAttendanceSchema } from "@/db/attendance-schema";
import { extractTokenFromRequest, verifyToken } from "@/lib/auth";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const token = extractTokenFromRequest(req);
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const db = getDb();
    await ensureAttendanceSchema(db);

    // Strict RBAC ownership check: only SUPER_ADMIN or the selfie's owner can view it
    if (payload.role !== "SUPER_ADMIN") {
      const ownerRow = await db.get(
        "SELECT user_id FROM attendance WHERE selfie_url = ?",
        [`/api/attendance/selfie/${id}`]
      );
      if (!ownerRow || ownerRow.user_id !== payload.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const row = await db.get(
      "SELECT image_data, expires_at FROM attendance_selfies WHERE id = ?",
      [id]
    );
    if (!row || !row.image_data) {
      return NextResponse.json({ error: "Selfie expired or not found" }, { status: 404 });
    }

    const base64Match = String(row.image_data).match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
    if (!base64Match) {
      return NextResponse.json({ error: "Invalid image format" }, { status: 500 });
    }

    const mimeType = base64Match[1];
    const binaryStr = atob(base64Match[2]);
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }

    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": mimeType,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (error) {
    console.error("Selfie GET error:", error);
    return NextResponse.json({ error: "Failed to load selfie" }, { status: 500 });
  }
}

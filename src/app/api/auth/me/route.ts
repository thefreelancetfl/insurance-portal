export const runtime = 'edge';

import { NextResponse } from "next/server";
import { extractTokenFromRequest, verifyToken } from "@/lib/auth";
import { getDb } from "@/db";

export async function GET(req: Request) {
  try {
    const token = extractTokenFromRequest(req);
    if (!token) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    const db = getDb();
    const user = await db.get(
      "SELECT id, name, email, phone, city, role, status FROM users WHERE id = ?",
      [payload.id]
    );

    if (!user) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error("Auth me check error:", error);
    return NextResponse.json({ user: null }, { status: 500 });
  }
}

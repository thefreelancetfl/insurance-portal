export const runtime = 'edge';

import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { hashPassword, createToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, phone, city, password } = body;

    if (!name || !email || !phone || !city || !password) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const db = getDb();

    // Check if user exists
    const existing = await db.get("SELECT id FROM users WHERE LOWER(email) = ?", [cleanEmail]);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const userId = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();

    // New registrations strictly default to role: AGENT and status: PENDING
    await db.run(
      `INSERT INTO users (id, name, email, phone, city, password_hash, role, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'AGENT', 'PENDING', ?)`,
      [userId, name.trim(), cleanEmail, phone.trim(), city.trim(), passwordHash, now]
    );

    const token = await createToken({
      id: userId,
      email: cleanEmail,
      name: name.trim(),
      role: "AGENT",
      status: "PENDING",
    });

    const response = NextResponse.json({
      success: true,
      message: "Registration successful. Awaiting admin approval.",
      user: {
        id: userId,
        name: name.trim(),
        email: cleanEmail,
        phone: phone.trim(),
        city: city.trim(),
        role: "AGENT",
        status: "PENDING",
      },
    });

    response.cookies.set("bima_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error: any) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: "Registration failed. Please try again." },
      { status: 500 }
    );
  }
}

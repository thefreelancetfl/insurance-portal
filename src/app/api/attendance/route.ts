export const runtime = 'edge';

import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { ensureAttendanceSchema } from "@/db/attendance-schema";
import { extractTokenFromRequest, verifyToken } from "@/lib/auth";
import {
  getISTDateString,
  formatISTTime,
  calculateDistanceMeters,
  computeLateStatus,
  computeDutyHours,
  checkGeofenceSecurity,
} from "@/lib/attendance";

export async function GET(req: Request) {
  try {
    const token = extractTokenFromRequest(req);
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = getDb();
    await ensureAttendanceSchema(db);

    const todayIST = getISTDateString();

    if (payload.role === "SUPER_ADMIN") {
      const url = new URL(req.url);
      const dateFilter = url.searchParams.get("date");
      const records = dateFilter
        ? await db.query(
            "SELECT * FROM attendance WHERE date_ist = ? ORDER BY created_at DESC",
            [dateFilter]
          )
        : await db.query("SELECT * FROM attendance ORDER BY date_ist DESC, created_at DESC LIMIT 100");
      const branches = await db.query("SELECT * FROM branches ORDER BY name ASC");
      return NextResponse.json({ records, branches, todayIST });
    }

    // Agent / Branch Manager view
    const userRow = await db.get(
      "SELECT id, name, email, role, status, shift_start, branch_id FROM users WHERE id = ?",
      [payload.id]
    );
    const branchId = userRow?.branch_id || "branch_hq_01";
    const branch =
      (await db.get("SELECT * FROM branches WHERE id = ?", [branchId])) ||
      (await db.get("SELECT * FROM branches LIMIT 1"));

    const todayRecord = await db.get(
      "SELECT * FROM attendance WHERE user_id = ? AND date_ist = ?",
      [payload.id, todayIST]
    );
    const history = await db.query(
      "SELECT * FROM attendance WHERE user_id = ? ORDER BY date_ist DESC LIMIT 30",
      [payload.id]
    );

    return NextResponse.json({
      todayRecord,
      branch,
      shiftStart: userRow?.shift_start || "10:30",
      todayIST,
      history,
    });
  } catch (error) {
    console.error("Attendance GET error:", error);
    return NextResponse.json({ error: "Failed to load attendance" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const token = extractTokenFromRequest(req);
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { action = "punch_in", latitude, longitude, accuracy, selfieBase64 } = body;

    const db = getDb();
    await ensureAttendanceSchema(db);

    const now = new Date();
    const todayIST = getISTDateString(now);
    const inTimeIST = formatISTTime(now);
    const nowIso = now.toISOString();

    if (action === "punch_out") {
      const existing = await db.get(
        "SELECT * FROM attendance WHERE user_id = ? AND date_ist = ?",
        [payload.id, todayIST]
      );
      if (!existing) {
        return NextResponse.json({ error: "No punch-in found for today" }, { status: 400 });
      }
      if (existing.out_timestamp) {
        return NextResponse.json({ error: "Already punched out today" }, { status: 409 });
      }
      const dutyHours =
        existing.off_duty === 1 || existing.status === "rejected"
          ? 0
          : computeDutyHours(existing.in_timestamp, nowIso);

      await db.run(
        "UPDATE attendance SET out_time_ist = ?, out_timestamp = ?, duty_hours = ? WHERE id = ?",
        [inTimeIST, nowIso, dutyHours, existing.id]
      );
      const updated = await db.get("SELECT * FROM attendance WHERE id = ?", [existing.id]);
      return NextResponse.json({ success: true, record: updated });
    }

    // Safety Layer #2: Double-layer Duplicate Punch-In Block (D1 SELECT check)
    const duplicate = await db.get(
      "SELECT id FROM attendance WHERE user_id = ? AND date_ist = ?",
      [payload.id, todayIST]
    );
    if (duplicate) {
      return NextResponse.json(
        { error: "Already punched in for today", duplicate: true },
        { status: 409 }
      );
    }

    const userRow = await db.get(
      "SELECT id, name, email, role, shift_start, branch_id FROM users WHERE id = ?",
      [payload.id]
    );
    const branch =
      (await db.get("SELECT * FROM branches WHERE id = ?", [userRow?.branch_id || "branch_hq_01"])) ||
      (await db.get("SELECT * FROM branches LIMIT 1"));

    if (action === "off_duty") {
      const attId = `att_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      await db.run(
        `INSERT INTO attendance (
          id, user_id, user_name, user_email, branch_id, branch_name,
          date_ist, in_time_ist, in_timestamp, latitude, longitude,
          distance_meters, accuracy_meters, status, is_late, late_minutes,
          off_duty, duty_hours, selfie_url, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'approved', 0, 0, 1, 0, NULL, ?)`,
        [
          attId,
          payload.id,
          userRow?.name || payload.name,
          userRow?.email || payload.email,
          branch?.id || "branch_hq_01",
          branch?.name || "Off-Duty",
          todayIST,
          inTimeIST,
          nowIso,
          Number(latitude) || 0,
          Number(longitude) || 0,
          0,
          0,
          nowIso,
        ]
      );
      const created = await db.get("SELECT * FROM attendance WHERE id = ?", [attId]);
      return NextResponse.json({ success: true, record: created });
    }

    // Standard GPS + Live Watermarked Selfie Punch-In
    if (typeof latitude !== "number" || typeof longitude !== "number") {
      return NextResponse.json({ error: "Valid GPS coordinates are required" }, { status: 400 });
    }
    if (!selfieBase64 || typeof selfieBase64 !== "string" || !selfieBase64.startsWith("data:image/")) {
      return NextResponse.json({ error: "Live camera selfie is required" }, { status: 400 });
    }

    // Safety Layer #3: Server-side Geofence + Indoor Buffer Verification
    const branchLat = Number(branch?.latitude ?? 19.076);
    const branchLng = Number(branch?.longitude ?? 72.8777);
    const radiusMeters = Number(branch?.radius_meters ?? 120);
    const accMeters = Number(accuracy) || 25;
    const distanceMeters = calculateDistanceMeters(latitude, longitude, branchLat, branchLng);
    const geoCheck = checkGeofenceSecurity(distanceMeters, radiusMeters, accMeters);

    if (!geoCheck.allowed) {
      return NextResponse.json(
        {
          error: `Outside branch geofence (${distanceMeters}m away, max allowed ${geoCheck.effectiveRadius}m)`,
          distanceMeters,
          effectiveRadius: geoCheck.effectiveRadius,
        },
        { status: 403 }
      );
    }

    // Safety Layer #8 & #9: Separate Selfie Storage with 60-day TTL
    const selfieId = `selfie_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const expiresAt = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString();
    await db.run(
      "INSERT INTO attendance_selfies (id, image_data, expires_at, created_at) VALUES (?, ?, ?, ?)",
      [selfieId, selfieBase64, expiresAt, nowIso]
    );

    // Lazy cleanup of expired selfies (> 60 days)
    try {
      await db.run("DELETE FROM attendance_selfies WHERE expires_at < ?", [nowIso]);
    } catch {
      // Non-blocking cleanup
    }

    const selfieUrl = `/api/attendance/selfie/${selfieId}`;
    const lateInfo = computeLateStatus(now, userRow?.shift_start || "10:30", 15);
    const attId = `att_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    await db.run(
      `INSERT INTO attendance (
        id, user_id, user_name, user_email, branch_id, branch_name,
        date_ist, in_time_ist, in_timestamp, latitude, longitude,
        distance_meters, accuracy_meters, status, is_late, late_minutes,
        off_duty, duty_hours, selfie_url, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'approved', ?, ?, 0, 0, ?, ?)`,
      [
        attId,
        payload.id,
        userRow?.name || payload.name,
        userRow?.email || payload.email,
        branch?.id || "branch_hq_01",
        branch?.name || "Head Office",
        todayIST,
        inTimeIST,
        nowIso,
        latitude,
        longitude,
        distanceMeters,
        Math.round(accMeters),
        lateInfo.isLate ? 1 : 0,
        lateInfo.lateMinutes,
        selfieUrl,
        nowIso,
      ]
    );

    const created = await db.get("SELECT * FROM attendance WHERE id = ?", [attId]);
    return NextResponse.json({ success: true, record: created });
  } catch (error) {
    console.error("Attendance POST error:", error);
    return NextResponse.json({ error: "Failed to save attendance" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const token = extractTokenFromRequest(req);
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = await verifyToken(token);
    if (!payload || payload.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { id, status } = body;
    if (!id || !["approved", "rejected"].includes(status)) {
      return NextResponse.json({ error: "Invalid attendance status" }, { status: 400 });
    }

    const db = getDb();
    await ensureAttendanceSchema(db);

    if (status === "rejected") {
      await db.run("UPDATE attendance SET status = 'rejected', duty_hours = 0 WHERE id = ?", [id]);
    } else {
      const existing = await db.get("SELECT * FROM attendance WHERE id = ?", [id]);
      const recalculatedHours =
        existing && existing.out_timestamp && existing.off_duty !== 1
          ? computeDutyHours(existing.in_timestamp, existing.out_timestamp)
          : 0;
      await db.run("UPDATE attendance SET status = 'approved', duty_hours = ? WHERE id = ?", [
        recalculatedHours,
        id,
      ]);
    }

    const updated = await db.get("SELECT * FROM attendance WHERE id = ?", [id]);
    return NextResponse.json({ success: true, record: updated });
  } catch (error) {
    console.error("Attendance PATCH error:", error);
    return NextResponse.json({ error: "Failed to update attendance" }, { status: 500 });
  }
}

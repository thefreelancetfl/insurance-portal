export const IST_TIMEZONE = "Asia/Kolkata";

export function getISTDateString(date: Date = new Date()): string {
  // Format as YYYY-MM-DD in Asia/Kolkata
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: IST_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((p) => p.type === "year")?.value || "2026";
  const month = parts.find((p) => p.type === "month")?.value || "01";
  const day = parts.find((p) => p.type === "day")?.value || "01";
  return `${year}-${month}-${day}`;
}

export function formatISTTime(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function formatISTDateTime(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST_TIMEZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

/**
 * Haversine distance between two GPS coordinates in meters.
 */
export function calculateDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000; // Earth radius in meters
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Computes whether a punch-in is late relative to shift_start ("HH:MM", 24h) + graceMinutes (default 15m).
 */
export function computeLateStatus(
  date: Date = new Date(),
  shiftStart: string = "10:30",
  graceMinutes: number = 15
): { isLate: boolean; lateMinutes: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: IST_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const curH = Number(parts.find((p) => p.type === "hour")?.value || 0);
  const curM = Number(parts.find((p) => p.type === "minute")?.value || 0);
  const currentTotalMins = curH * 60 + curM;

  const [shiftHStr, shiftMStr] = (shiftStart || "10:30").split(":");
  const shiftTotalMins = (Number(shiftHStr) || 10) * 60 + (Number(shiftMStr) || 30);
  const diff = currentTotalMins - shiftTotalMins;

  if (diff > graceMinutes) {
    return { isLate: true, lateMinutes: diff };
  }
  return { isLate: false, lateMinutes: 0 };
}

export function computeDutyHours(inTimestamp: string, outTimestamp: string): number {
  const start = new Date(inTimestamp).getTime();
  const end = new Date(outTimestamp).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 0;
  return Math.round(((end - start) / (1000 * 60 * 60)) * 100) / 100;
}

/**
 * Geofence security check with indoor GPS drift buffer (max 50m, default 25m).
 */
export function checkGeofenceSecurity(
  distanceMeters: number,
  radiusMeters: number = 120,
  accuracyMeters: number = 25
): { allowed: boolean; effectiveRadius: number; bufferUsed: number } {
  const safeAccuracy = Number.isFinite(accuracyMeters) && accuracyMeters > 0 ? accuracyMeters : 25;
  const bufferUsed = Math.min(Math.round(safeAccuracy), 50);
  const effectiveRadius = (radiusMeters || 120) + bufferUsed;
  return {
    allowed: distanceMeters <= effectiveRadius,
    effectiveRadius,
    bufferUsed,
  };
}

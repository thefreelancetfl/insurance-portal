"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  MapPin,
  Camera,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  Eye,
  Lock,
  Home,
} from "lucide-react";
import {
  calculateDistanceMeters,
  checkGeofenceSecurity,
  formatISTDateTime,
} from "@/lib/attendance";

export interface BranchInfo {
  id: string;
  name: string;
  city: string;
  latitude: number;
  longitude: number;
  radius_meters: number;
}

interface AttendanceGatekeeperProps {
  userName: string;
  userRole: string;
  branch: BranchInfo | null;
  shiftStart: string;
  onSuccess: (record: any) => void;
}

export default function AttendanceGatekeeper({
  userName,
  userRole,
  branch,
  shiftStart,
  onSuccess,
}: AttendanceGatekeeperProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const analysisCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const prevEyeMeanRef = useRef<number | null>(null);
  const validFrameCountRef = useRef<number>(0);

  const [gpsStatus, setGpsStatus] = useState<"CHECKING" | "OK" | "OUTSIDE" | "ERROR">("CHECKING");
  const [coords, setCoords] = useState<{ lat: number; lng: number; accuracy: number } | null>(null);
  const [distanceMeters, setDistanceMeters] = useState<number | null>(null);
  const [effectiveRadius, setEffectiveRadius] = useState<number>(145);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [livenessReady, setLivenessReady] = useState(false);
  const [livenessMsg, setLivenessMsg] = useState("Camera not started");
  const [blinkDetected, setBlinkDetected] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const checkGPS = () => {
    setGpsStatus("CHECKING");
    setGpsError(null);
    if (!navigator.geolocation) {
      setGpsStatus("ERROR");
      setGpsError("GPS is not supported by this browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const acc = pos.coords.accuracy || 25;
        setCoords({ lat, lng, accuracy: acc });

        const targetLat = Number(branch?.latitude ?? 19.076);
        const targetLng = Number(branch?.longitude ?? 72.8777);
        const radius = Number(branch?.radius_meters ?? 120);

        const dist = calculateDistanceMeters(lat, lng, targetLat, targetLng);
        const check = checkGeofenceSecurity(dist, radius, acc);
        setDistanceMeters(dist);
        setEffectiveRadius(check.effectiveRadius);
        setGpsStatus(check.allowed ? "OK" : "OUTSIDE");
      },
      (err) => {
        setGpsStatus("ERROR");
        setGpsError(err.message || "Location permission denied. Enable GPS to punch in.");
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  useEffect(() => {
    checkGPS();
    return () => stopCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [branch?.id]);

  // Safety Layer #5 & #6: Live Camera + Frame Quality (mean/std) + Blink Detection
  const startCamera = async () => {
    if (gpsStatus !== "OK") return;
    setCapturedImage(null);
    setLivenessReady(false);
    setBlinkDetected(false);
    validFrameCountRef.current = 0;
    prevEyeMeanRef.current = null;
    setLivenessMsg("Starting live camera...");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
      setLivenessMsg("Blink your eyes or hold steady (3.5s)...");
    } catch {
      setLivenessMsg("Camera access denied. Please allow camera permission.");
    }
  };

  useEffect(() => {
    if (!cameraActive || capturedImage) return;

    const interval = setInterval(() => {
      const video = videoRef.current;
      const canvas = analysisCanvasRef.current;
      if (!video || !canvas || video.readyState < 2) return;

      const w = 160;
      const h = 120;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      ctx.drawImage(video, 0, 0, w, h);

      // Analyze upper-center region (face/eye zone)
      const frame = ctx.getImageData(32, 16, 96, 60);
      const data = frame.data;
      let sum = 0;
      let sqSum = 0;
      const count = data.length / 4;

      for (let i = 0; i < data.length; i += 4) {
        const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        sum += lum;
        sqSum += lum * lum;
      }

      const mean = sum / count;
      const variance = Math.max(0, sqSum / count - mean * mean);
      const std = Math.sqrt(variance);

      // Safety Layer #5: Block dark / blank / covered camera lens
      if (mean < 20 || std < 8) {
        validFrameCountRef.current = 0;
        setLivenessReady(false);
        setLivenessMsg(
          mean < 20
            ? "Too dark! Move to a brighter area."
            : "Lens covered or blank frame detected."
        );
        return;
      }

      // Safety Layer #6: Blink / Live movement detection (4.5 < delta < 40)
      if (prevEyeMeanRef.current !== null) {
        const delta = Math.abs(mean - prevEyeMeanRef.current);
        if (delta > 4.5 && delta < 40) {
          setBlinkDetected(true);
          setLivenessReady(true);
          setLivenessMsg("Live human blink verified! Ready to capture.");
        }
      }
      prevEyeMeanRef.current = mean;

      validFrameCountRef.current += 1;
      // 19 frames @ 180ms ≈ 3.5 seconds continuous valid live frames
      if (validFrameCountRef.current >= 19) {
        setLivenessReady(true);
        setLivenessMsg("Live frame verified! Ready to capture.");
      }
    }, 180);

    return () => clearInterval(interval);
  }, [cameraActive, capturedImage]);

  // Step 3: Capture & stamp permanent watermark + compress to 360px / 0.55 JPEG
  const captureWatermarkedSelfie = () => {
    const video = videoRef.current;
    if (!video || !livenessReady || !coords) return;

    const targetWidth = 360;
    const aspect = video.videoHeight > 0 ? video.videoHeight / video.videoWidth : 0.75;
    const targetHeight = Math.round(targetWidth * aspect);

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, targetWidth, targetHeight);

    // Permanent dark translucent watermark bar
    const barHeight = 52;
    ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
    ctx.fillRect(0, targetHeight - barHeight, targetWidth, barHeight);

    const istTime = formatISTDateTime(new Date());
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 10px sans-serif";
    ctx.fillText(
      `${branch?.name || "Branch"} • ${distanceMeters ?? 0}m`,
      8,
      targetHeight - 35
    );
    ctx.font = "10px monospace";
    ctx.fillStyle = "#34C759";
    ctx.fillText(
      `GPS: ${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`,
      8,
      targetHeight - 21
    );
    ctx.fillStyle = "#E5E7EB";
    ctx.fillText(`IST: ${istTime}`, 8, targetHeight - 7);

    const compressed = canvas.toDataURL("image/jpeg", 0.55);
    setCapturedImage(compressed);
    stopCamera();
  };

  // Step 4: Cloud Save with await + 1 auto-retry after 900ms
  const submitPunch = async (action: "punch_in" | "off_duty") => {
    setSubmitting(true);
    setSubmitError(null);

    const payload =
      action === "off_duty"
        ? { action: "off_duty", latitude: coords?.lat || 0, longitude: coords?.lng || 0 }
        : {
            action: "punch_in",
            latitude: coords?.lat,
            longitude: coords?.lng,
            accuracy: coords?.accuracy || 25,
            selfieBase64: capturedImage,
          };

    const doRequest = async () => {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Attendance failed");
      }
      return data;
    };

    try {
      let data;
      try {
        data = await doRequest();
      } catch (firstErr: any) {
        // Retry once after 900ms only on network/transient error (not 4xx validation)
        if (firstErr.message?.includes("fetch") || firstErr.message?.includes("Network")) {
          await new Promise((r) => setTimeout(r, 900));
          data = await doRequest();
        } else {
          throw firstErr;
        }
      }
      onSuccess(data.record);
    } catch (err: any) {
      setSubmitError(err.message || "Failed to save attendance");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <div className="apple-glass-card rounded-4xl p-6 sm:p-8 shadow-apple-pop border border-white/90 space-y-5 specular-top">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-black/[0.06]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-[#1D1D1F]">Daily Attendance Lock</h1>
              <p className="text-[11px] text-[#86868B]">
                {userName} • Shift {shiftStart} IST
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#FF9500]/15 text-[#D97706]">
            Punch-In Required
          </span>
        </div>

        {/* Step 1: GPS Geofencing */}
        <div className="p-4 rounded-2xl bg-white/75 border border-black/[0.06] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#1D1D1F] flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#0071E3]" />
              <span>1. Branch GPS Verification</span>
            </span>
            <button
              type="button"
              onClick={checkGPS}
              className="text-[11px] font-bold text-[#0071E3] flex items-center gap-1 hover:underline"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Recheck</span>
            </button>
          </div>

          <div className="text-xs">
            {gpsStatus === "CHECKING" && (
              <span className="text-[#86868B]">Acquiring high-accuracy GPS...</span>
            )}
            {gpsStatus === "OK" && (
              <div className="flex items-center gap-1.5 text-[#248A3D] font-bold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Inside {branch?.name} ({distanceMeters}m / {effectiveRadius}m max)
                </span>
              </div>
            )}
            {gpsStatus === "OUTSIDE" && (
              <div className="flex items-center gap-1.5 text-rose-600 font-bold">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  Outside {branch?.name}: {distanceMeters}m away (max {effectiveRadius}m allowed)
                </span>
              </div>
            )}
            {gpsStatus === "ERROR" && (
              <div className="flex items-center gap-1.5 text-rose-600 font-semibold">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{gpsError}</span>
              </div>
            )}
          </div>
        </div>

        {/* Step 2: Live Camera & Liveness Verification (Gallery upload blocked) */}
        <div className="p-4 rounded-2xl bg-white/75 border border-black/[0.06] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#1D1D1F] flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-[#0071E3]" />
              <span>2. Live Selfie (Gallery Blocked)</span>
            </span>
            {blinkDetected && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#34C759]/15 text-[#248A3D] flex items-center gap-1">
                <Eye className="w-3 h-3" /> Blink OK
              </span>
            )}
          </div>

          <canvas ref={analysisCanvasRef} className="hidden" />

          {!cameraActive && !capturedImage && (
            <button
              type="button"
              disabled={gpsStatus !== "OK"}
              onClick={startCamera}
              className="w-full py-3 rounded-2xl text-xs font-bold bg-[#0071E3] text-white disabled:opacity-40 transition-all flex items-center justify-center gap-2"
            >
              <Camera className="w-4 h-4" />
              <span>Open Live Camera</span>
            </button>
          )}

          {cameraActive && !capturedImage && (
            <div className="space-y-2.5">
              <div className="relative rounded-2xl overflow-hidden bg-black aspect-[4/3]">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 left-2 right-2 px-3 py-1.5 rounded-xl bg-black/70 text-white text-[11px] font-semibold text-center">
                  {livenessMsg}
                </div>
              </div>

              <button
                type="button"
                disabled={!livenessReady}
                onClick={captureWatermarkedSelfie}
                className="w-full py-2.5 rounded-full text-xs font-bold bg-gradient-to-b from-[#34C759] to-[#28A745] text-white disabled:opacity-40 transition-all"
              >
                {livenessReady ? "Capture Watermarked Selfie" : "Verifying Liveness..."}
              </button>
            </div>
          )}

          {capturedImage && (
            <div className="space-y-2.5">
              <img
                src={capturedImage}
                alt="Watermarked Attendance Selfie"
                className="w-full rounded-2xl border border-black/10"
              />
              <button
                type="button"
                onClick={startCamera}
                className="w-full py-2 rounded-full text-xs font-bold bg-black/[0.05] text-[#1D1D1F]"
              >
                Retake Selfie
              </button>
            </div>
          )}
        </div>

        {submitError && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs font-semibold text-rose-600">
            {submitError}
          </div>
        )}

        {/* Step 3: Submit Punch-In */}
        <button
          type="button"
          disabled={!capturedImage || gpsStatus !== "OK" || submitting}
          onClick={() => submitPunch("punch_in")}
          className="w-full py-3 rounded-full text-xs font-bold bg-gradient-to-b from-[#2C2C2E] to-[#1D1D1F] text-white shadow-apple-dark-btn disabled:opacity-40 flex items-center justify-center gap-2"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{submitting ? "Saving to Cloud..." : "Confirm & Unlock Portal"}</span>
        </button>

        {/* Emergency Off-Duty Option */}
        {(userRole === "BRANCH_MANAGER" || userRole === "AGENT") && (
          <button
            type="button"
            disabled={submitting}
            onClick={() => submitPunch("off_duty")}
            className="w-full py-2 rounded-full text-[11px] font-semibold text-[#86868B] hover:text-[#1D1D1F] hover:bg-black/[0.04] transition-all flex items-center justify-center gap-1.5"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Off-Duty View Only (0 Duty Hours)</span>
          </button>
        )}
      </div>
    </div>
  );
}

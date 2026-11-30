"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shield, Lock, Mail, ArrowRight, Zap, CheckCircle2, AlertCircle, Eye, EyeOff } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useUser } from "@/lib/user-context";

export default function LoginPage() {
  const { t, lang } = useLanguage();
  const { refreshUser } = useUser();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showDemoHelper, setShowDemoHelper] = useState(true);

  const handleLogin = async (loginEmail?: string, loginPassword?: string) => {
    const submitEmail = loginEmail || email;
    const submitPass = loginPassword || password;

    if (!submitEmail || !submitPass) {
      setError("Please enter both email and password");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: submitEmail, password: submitPass }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      await refreshUser();

      const user = data.user;
      if (user.role === "SUPER_ADMIN") {
        router.push("/admin");
      } else if (user.status === "APPROVED") {
        router.push("/dashboard");
      } else {
        router.push("/pending-approval");
      }
    } catch (err: any) {
      setError(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  const setDemoCredentials = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    handleLogin(demoEmail, demoPass);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Flare */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-gradient-to-tr from-[#0071E3]/15 via-[#AF52DE]/15 to-transparent blur-3xl pointer-events-none rounded-full" />

      <div className="max-w-md w-full space-y-6 relative z-10">
        {/* Apple Icon & Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-b from-[#0077ED] to-[#0071E3] text-white flex items-center justify-center mx-auto shadow-apple-btn specular-top">
            <Shield className="w-7 h-7 fill-white/20 stroke-white stroke-[2.2]" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1D1D1F] tracking-tight">
            {t("loginTitle")}
          </h1>
          <p className="text-xs text-[#86868B]">
            Sign in to access partner commissions and comparison
          </p>
        </div>

        {/* 1-Click Demo Login Box (macOS Control Panel style) */}
        <div className="apple-glass rounded-2xl p-4 space-y-2.5 border border-white/80 shadow-apple-card specular-top">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#1D1D1F]">
              <Zap className="w-4 h-4 text-[#0071E3]" />
              <span>{t("quickDemoTitle")}</span>
            </div>
            <button
              type="button"
              onClick={() => setShowDemoHelper(!showDemoHelper)}
              className="text-[11px] font-semibold text-[#0071E3] hover:underline"
            >
              {showDemoHelper ? "Hide" : "Show"}
            </button>
          </div>

          {showDemoHelper && (
            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDemoCredentials("admin@portal.in", "Admin@123")}
                className="p-2.5 rounded-xl bg-white/80 hover:bg-white border border-black/[0.06] text-center text-xs font-semibold text-[#1D1D1F] shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-apple-card transition-all active:scale-[0.98]"
              >
                <span className="block text-[11px] font-bold text-[#FF9500]">👑 Admin</span>
                <span className="text-[10px] text-[#86868B] truncate block">admin@portal.in</span>
                <span className="text-[9px] font-mono text-[#0071E3] block mt-0.5">Admin@123</span>
              </button>

              <button
                type="button"
                onClick={() => setDemoCredentials("agent@portal.in", "Agent@123")}
                className="p-2.5 rounded-xl bg-white/80 hover:bg-white border border-black/[0.06] text-center text-xs font-semibold text-[#1D1D1F] shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-apple-card transition-all active:scale-[0.98]"
              >
                <span className="block text-[11px] font-bold text-[#34C759]">✅ Approved</span>
                <span className="text-[10px] text-[#86868B] truncate block">agent@portal.in</span>
                <span className="text-[9px] font-mono text-[#0071E3] block mt-0.5">Agent@123</span>
              </button>

              <button
                type="button"
                onClick={() => setDemoCredentials("newagent@portal.in", "Agent@123")}
                className="p-2.5 rounded-xl bg-white/80 hover:bg-white border border-black/[0.06] text-center text-xs font-semibold text-[#1D1D1F] shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-apple-card transition-all active:scale-[0.98]"
              >
                <span className="block text-[11px] font-bold text-[#86868B]">⏳ Pending</span>
                <span className="text-[10px] text-[#86868B] truncate block">newagent@portal.in</span>
                <span className="text-[9px] font-mono text-[#0071E3] block mt-0.5">Agent@123</span>
              </button>
            </div>
          )}
        </div>

        {/* Form Card (Apple Frosted Glass) */}
        <div className="apple-glass-card rounded-3xl p-6 sm:p-8 shadow-apple-pop border border-white/90 space-y-4 specular-top">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center gap-2 text-xs text-rose-600 font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleLogin();
            }}
            className="space-y-4"
          >
            <div>
              <label className="text-xs font-bold text-[#1D1D1F] block mb-1.5">
                {t("emailPlaceholder")}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#86868B] absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  placeholder="agent@portal.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-black/[0.1] bg-white/70 focus:outline-hidden focus:ring-2 focus:ring-[#0071E3] transition-all"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1D1D1F] block mb-1.5">
                {t("passwordPlaceholder")}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#86868B] absolute left-3.5 top-3" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 text-xs rounded-xl border border-black/[0.1] bg-white/70 focus:outline-hidden focus:ring-2 focus:ring-[#0071E3] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-[#86868B] hover:text-[#1D1D1F] transition-colors p-0.5"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-full text-xs font-bold bg-gradient-to-b from-[#2C2C2E] to-[#1D1D1F] hover:from-[#3A3A3C] hover:to-[#2C2C2E] text-white shadow-apple-dark-btn transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 active:scale-[0.98]"
            >
              <span>{loading ? "Signing in..." : t("loginTitle")}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center pt-2 text-xs text-[#86868B]">
            {t("noAccount")}{" "}
            <Link href="/signup" className="font-bold text-[#0071E3] hover:underline">
              {t("signupTitle")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

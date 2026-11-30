"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shield, User, Mail, Phone, MapPin, Lock, ArrowRight, AlertCircle, Eye, EyeOff } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useUser } from "@/lib/user-context";

export default function SignupPage() {
  const { t, lang } = useLanguage();
  const { refreshUser } = useUser();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phone || !city || !password) {
      setError("Please fill all required fields");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, city, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Registration failed");
      }

      await refreshUser();
      router.push("/pending-approval");
    } catch (err: any) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-gradient-to-tr from-[#0071E3]/15 via-[#34C759]/15 to-transparent blur-3xl pointer-events-none rounded-full" />

      <div className="max-w-md w-full space-y-6 relative z-10">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-b from-[#0077ED] to-[#0071E3] text-white flex items-center justify-center mx-auto shadow-apple-btn specular-top">
            <Shield className="w-7 h-7 fill-white/20 stroke-white stroke-[2.2]" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1D1D1F] tracking-tight">
            {t("signupTitle")}
          </h1>
          <p className="text-xs text-[#86868B]">
            Join as an authorized insurance advisor & partner
          </p>
        </div>

        <div className="apple-glass-card rounded-3xl p-6 sm:p-8 shadow-apple-pop border border-white/90 space-y-4 specular-top">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center gap-2 text-xs text-rose-600 font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-3.5">
            <div>
              <label className="text-xs font-bold text-[#1D1D1F] block mb-1">
                {t("namePlaceholder")}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#86868B] absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  placeholder="Ramesh Kumar"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-black/[0.1] bg-white/70 focus:outline-hidden focus:ring-2 focus:ring-[#0071E3]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1D1D1F] block mb-1">
                {t("emailPlaceholder")}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#86868B] absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  placeholder="ramesh@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-black/[0.1] bg-white/70 focus:outline-hidden focus:ring-2 focus:ring-[#0071E3]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-xs font-bold text-[#1D1D1F] block mb-1">
                  {t("phonePlaceholder")}
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#86868B] absolute left-3 top-3" />
                  <input
                    type="tel"
                    required
                    placeholder="9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-black/[0.1] bg-white/70 focus:outline-hidden focus:ring-2 focus:ring-[#0071E3]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#1D1D1F] block mb-1">
                  {t("cityPlaceholder")}
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#86868B] absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="Jaipur"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-black/[0.1] bg-white/70 focus:outline-hidden focus:ring-2 focus:ring-[#0071E3]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1D1D1F] block mb-1">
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
                  className="w-full pl-10 pr-10 py-2.5 text-xs rounded-xl border border-black/[0.1] bg-white/70 focus:outline-hidden focus:ring-2 focus:ring-[#0071E3]"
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

            <div>
              <label className="text-xs font-bold text-[#1D1D1F] block mb-1">
                {lang === "hi" ? "पासवर्ड की पुष्टि करें" : "Confirm Password"}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#86868B] absolute left-3.5 top-3" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-black/[0.1] bg-white/70 focus:outline-hidden focus:ring-2 focus:ring-[#0071E3]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-full text-xs font-bold bg-gradient-to-b from-[#0077ED] to-[#0071E3] hover:from-[#0082FB] hover:to-[#0077ED] text-white shadow-apple-btn transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 mt-2 active:scale-[0.98]"
            >
              <span>{loading ? "Registering..." : t("signupTitle")}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center pt-2 text-xs text-[#86868B]">
            {t("haveAccount")}{" "}
            <Link href="/login" className="font-bold text-[#0071E3] hover:underline">
              {t("loginTitle")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

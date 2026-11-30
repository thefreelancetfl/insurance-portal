"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Clock, ShieldAlert, RefreshCw, LogOut, Mail, Phone } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useUser } from "@/lib/user-context";

export default function PendingApprovalPage() {
  const { t } = useLanguage();
  const { user, refreshUser, logout, loading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      if (user.role === "SUPER_ADMIN") {
        router.push("/admin");
      } else if (user.status === "APPROVED") {
        router.push("/dashboard");
      }
    }
  }, [user, loading, router]);

  const handleCheckStatus = async () => {
    await refreshUser();
    if (user?.status === "APPROVED") {
      router.push("/dashboard");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-gradient-to-tr from-[#FF9500]/15 via-[#FFCC00]/10 to-transparent blur-3xl pointer-events-none rounded-full" />

      <div className="max-w-md w-full apple-glass-card rounded-4xl p-6 sm:p-8 shadow-apple-pop border border-white/90 text-center space-y-6 relative z-10 specular-top">
        <div className="w-16 h-16 rounded-3xl bg-[#FF9500]/15 border border-[#FF9500]/30 text-[#D97706] flex items-center justify-center mx-auto shadow-xs">
          <Clock className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold text-[#1D1D1F] tracking-tight">
            {t("pendingTitle")}
          </h1>
          <p className="text-xs text-[#86868B] leading-relaxed max-w-sm mx-auto">
            {t("pendingDesc")}
          </p>
        </div>

        {/* User Profile Card */}
        {user && (
          <div className="p-4 rounded-2xl bg-white/60 border border-black/[0.05] text-left space-y-2 text-xs shadow-xs">
            <div className="flex justify-between">
              <span className="text-[#86868B]">Name</span>
              <span className="font-extrabold text-[#1D1D1F]">{user.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#86868B]">Email</span>
              <span className="font-bold text-[#1D1D1F]">{user.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#86868B]">Status</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FF9500]/15 text-[#D97706] border border-[#FF9500]/30">
                PENDING
              </span>
            </div>
          </div>
        )}

        {/* Admin Desk */}
        <div className="p-4 rounded-2xl bg-[#0071E3]/10 border border-[#0071E3]/20 text-xs text-[#0071E3] space-y-2">
          <div className="font-bold text-[10px] uppercase tracking-wider">
            Verification Support Desk
          </div>
          <div className="flex items-center justify-center gap-4 text-xs font-semibold">
            <div className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" />
              <span>admin@portal.in</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5" />
              <span>+91 98765 43210</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={handleCheckStatus}
            className="px-5 py-2.5 rounded-full text-xs font-bold bg-gradient-to-b from-[#2C2C2E] to-[#1D1D1F] hover:from-[#3A3A3C] hover:to-[#2C2C2E] text-white flex items-center gap-1.5 shadow-apple-dark-btn transition-all active:scale-[0.98]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Check Status</span>
          </button>

          <button
            onClick={logout}
            className="px-5 py-2.5 rounded-full text-xs font-bold bg-black/[0.04] hover:bg-black/[0.08] text-[#1D1D1F] flex items-center gap-1.5 transition-all active:scale-[0.98]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t("logout")}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

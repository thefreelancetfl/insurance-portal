"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, Globe, User, LogOut, LayoutDashboard, Settings, UserPlus, ExternalLink, Clock } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useUser } from "@/lib/user-context";

export default function Header() {
  const { lang, toggleLang, t } = useLanguage();
  const { user, logout } = useUser();
  const pathname = usePathname();

  const workspaceHome = user
    ? user.role === "SUPER_ADMIN"
      ? "/admin"
      : user.status === "APPROVED"
      ? "/dashboard"
      : "/pending-approval"
    : "/";

  return (
    <div className="sticky top-0 z-40 px-3 sm:px-6 pt-3 pb-2 pointer-events-none">
      <header className="max-w-7xl mx-auto h-14 rounded-2xl apple-glass px-4 sm:px-6 flex items-center justify-between pointer-events-auto shadow-apple-card specular-top transition-all">
        {/* Brand — routes to Workspace Home when logged in, Public Home when logged out */}
        <Link href={workspaceHome} className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-b from-[#0077ED] to-[#0071E3] flex items-center justify-center text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_2px_8px_rgba(0,113,227,0.35)] group-hover:scale-105 transition-transform">
            <Shield className="w-4 h-4 fill-white/20 stroke-white stroke-[2.2]" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-[15px] text-[#1D1D1F] tracking-tight leading-none">
              {t("brand")}
            </span>
            <span className="text-[10px] font-semibold text-[#0071E3] tracking-wider uppercase mt-0.5">
              {user ? (user.role === "SUPER_ADMIN" ? t("admin") : t("tagline")) : t("tagline")}
            </span>
          </div>
        </Link>

        {/* Mac Segmented Navigation Control — Adapts intelligently to Auth & Role */}
        <nav className="hidden md:flex items-center gap-0.5 bg-black/[0.04] p-1 rounded-full border border-black/[0.04] backdrop-blur-md">
          {!user ? (
            <>
              <Link
                href="/"
                className={`px-3.5 py-1 rounded-full text-xs font-medium transition-all ${
                  pathname === "/"
                    ? "bg-white text-[#1D1D1F] font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                    : "text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/80"
                }`}
              >
                {t("home")}
              </Link>
              <a
                href="/#calculators"
                className="px-3.5 py-1 rounded-full text-xs font-medium text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/80 transition-all hover:shadow-[0_1px_3px_rgba(0,0,0,0.06)]"
              >
                {t("calculators")}
              </a>
              <a
                href="/#categories"
                className="px-3.5 py-1 rounded-full text-xs font-medium text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/80 transition-all hover:shadow-[0_1px_3px_rgba(0,0,0,0.06)]"
              >
                {t("categories")}
              </a>
            </>
          ) : user.role === "SUPER_ADMIN" ? (
            <>
              <Link
                href="/admin"
                className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  pathname.startsWith("/admin")
                    ? "bg-white text-[#FF9500] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                    : "text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/80"
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                <span>{t("adminConsole")}</span>
              </Link>
              <Link
                href="/dashboard"
                className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  pathname.startsWith("/dashboard")
                    ? "bg-white text-[#0071E3] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                    : "text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/80"
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>{t("agentCatalog")}</span>
              </Link>
              <Link
                href="/?preview=public"
                className={`px-3.5 py-1 rounded-full text-xs font-medium transition-all flex items-center gap-1 ${
                  pathname === "/"
                    ? "bg-white text-[#1D1D1F] font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                    : "text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/80"
                }`}
              >
                <ExternalLink className="w-3 h-3" />
                <span>{t("publicSite")}</span>
              </Link>
            </>
          ) : user.status === "APPROVED" ? (
            <>
              <Link
                href="/dashboard"
                className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  pathname.startsWith("/dashboard")
                    ? "bg-white text-[#0071E3] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                    : "text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/80"
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>{t("agentWorkspace")}</span>
              </Link>
              <Link
                href="/?preview=public"
                className={`px-3.5 py-1 rounded-full text-xs font-medium transition-all flex items-center gap-1 ${
                  pathname === "/"
                    ? "bg-white text-[#1D1D1F] font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                    : "text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/80"
                }`}
              >
                <ExternalLink className="w-3 h-3" />
                <span>{t("publicSite")}</span>
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/pending-approval"
                className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  pathname.startsWith("/pending-approval")
                    ? "bg-white text-[#FF9500] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                    : "text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/80"
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{t("verificationStatus")}</span>
              </Link>
              <Link
                href="/?preview=public"
                className={`px-3.5 py-1 rounded-full text-xs font-medium transition-all flex items-center gap-1 ${
                  pathname === "/"
                    ? "bg-white text-[#1D1D1F] font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                    : "text-[#86868B] hover:text-[#1D1D1F] hover:bg-white/80"
                }`}
              >
                <ExternalLink className="w-3 h-3" />
                <span>{t("publicSite")}</span>
              </Link>
            </>
          )}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Language Switcher Pill */}
          <button
            onClick={toggleLang}
            className="px-2.5 py-1 rounded-full text-xs font-semibold bg-black/[0.04] hover:bg-black/[0.07] text-[#1D1D1F] transition-all flex items-center gap-1 border border-black/[0.04]"
            title="Toggle Language"
          >
            <Globe className="w-3.5 h-3.5 text-[#0071E3]" />
            <span>{lang === "en" ? "हिंदी" : "EN"}</span>
          </button>

          {/* User Status / Login Buttons */}
          {user ? (
            <div className="flex items-center gap-1.5">
              <Link
                href={user.role === "SUPER_ADMIN" ? "/admin" : user.status === "APPROVED" ? "/dashboard" : "/pending-approval"}
                className={`px-3 py-1 rounded-full text-xs font-semibold border flex items-center gap-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all ${
                  user.role === "SUPER_ADMIN"
                    ? "bg-[#FF9500]/10 text-[#D97706] border-[#FF9500]/30"
                    : user.status === "APPROVED"
                    ? "bg-[#34C759]/10 text-[#248A3D] border-[#34C759]/30"
                    : "bg-black/[0.04] text-[#86868B] border-black/[0.08]"
                }`}
              >
                <User className="w-3 h-3" />
                <span className="max-w-[90px] truncate">{user.name.split(" ")[0]}</span>
              </Link>
              <button
                onClick={logout}
                className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 border border-rose-500/20 transition-all flex items-center gap-1"
                title="Logout"
              >
                <LogOut className="w-3 h-3" />
                <span className="hidden sm:inline">{lang === "hi" ? "लॉग आउट" : "Logout"}</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link
                href="/login"
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-b from-[#2C2C2E] to-[#1D1D1F] hover:from-[#3A3A3C] hover:to-[#2C2C2E] text-white shadow-apple-dark-btn transition-all flex items-center gap-1.5 active:scale-[0.98]"
              >
                <User className="w-3.5 h-3.5 text-white/80" />
                <span>{t("login")}</span>
              </Link>
              <Link
                href="/signup"
                className="hidden sm:flex px-3.5 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-b from-[#0077ED] to-[#0071E3] hover:from-[#0082FB] hover:to-[#0077ED] text-white shadow-apple-btn transition-all items-center gap-1.5 active:scale-[0.98]"
              >
                <UserPlus className="w-3.5 h-3.5 text-white/80" />
                <span>{t("signup")}</span>
              </Link>
            </div>
          )}
        </div>
      </header>
    </div>
  );
}

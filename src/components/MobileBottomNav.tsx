"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Calculator, Grid, User, LayoutDashboard, Settings, ExternalLink, Clock } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useUser } from "@/lib/user-context";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const { user } = useUser();

  return (
    <div className="md:hidden fixed bottom-3 left-4 right-4 z-40">
      <div className="apple-glass rounded-3xl border border-white/80 shadow-apple-pop px-3 py-2 max-w-md mx-auto specular-top">
        {!user ? (
          <div className="grid grid-cols-4 items-center gap-1">
            <Link
              href="/"
              className={`flex flex-col items-center justify-center py-1 rounded-2xl transition-all ${
                pathname === "/" ? "text-[#0071E3] font-bold" : "text-[#86868B] hover:text-[#1D1D1F]"
              }`}
            >
              <Home className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">{t("home")}</span>
            </Link>

            <a
              href="/#calculators"
              className="flex flex-col items-center justify-center py-1 rounded-2xl text-[#86868B] hover:text-[#1D1D1F] transition-all"
            >
              <Calculator className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">{t("calculators")}</span>
            </a>

            <a
              href="/#categories"
              className="flex flex-col items-center justify-center py-1 rounded-2xl text-[#86868B] hover:text-[#1D1D1F] transition-all"
            >
              <Grid className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">{t("categories")}</span>
            </a>

            <Link
              href="/login"
              className={`flex flex-col items-center justify-center py-1 rounded-2xl transition-all ${
                pathname.startsWith("/login") || pathname.startsWith("/signup")
                  ? "text-[#0071E3] font-bold"
                  : "text-[#86868B] hover:text-[#1D1D1F]"
              }`}
            >
              <User className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">{t("login")}</span>
            </Link>
          </div>
        ) : user.role === "SUPER_ADMIN" ? (
          <div className="grid grid-cols-3 items-center gap-1">
            <Link
              href="/admin"
              className={`flex flex-col items-center justify-center py-1 rounded-2xl transition-all ${
                pathname.startsWith("/admin") ? "text-[#FF9500] font-bold" : "text-[#86868B] hover:text-[#1D1D1F]"
              }`}
            >
              <Settings className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">{t("admin")}</span>
            </Link>

            <Link
              href="/dashboard"
              className={`flex flex-col items-center justify-center py-1 rounded-2xl transition-all ${
                pathname.startsWith("/dashboard") ? "text-[#0071E3] font-bold" : "text-[#86868B] hover:text-[#1D1D1F]"
              }`}
            >
              <LayoutDashboard className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">{t("agentCatalog")}</span>
            </Link>

            <Link
              href="/?preview=public"
              className={`flex flex-col items-center justify-center py-1 rounded-2xl transition-all ${
                pathname === "/" ? "text-[#0071E3] font-bold" : "text-[#86868B] hover:text-[#1D1D1F]"
              }`}
            >
              <ExternalLink className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">{t("publicSite")}</span>
            </Link>
          </div>
        ) : user.status === "APPROVED" ? (
          <div className="grid grid-cols-3 items-center gap-1">
            <Link
              href="/dashboard"
              className={`flex flex-col items-center justify-center py-1 rounded-2xl transition-all ${
                pathname.startsWith("/dashboard") ? "text-[#0071E3] font-bold" : "text-[#86868B] hover:text-[#1D1D1F]"
              }`}
            >
              <LayoutDashboard className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">{t("dashboard")}</span>
            </Link>

            <Link
              href="/?preview=public#calculators"
              className="flex flex-col items-center justify-center py-1 rounded-2xl text-[#86868B] hover:text-[#1D1D1F] transition-all"
            >
              <Calculator className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">{t("calculators")}</span>
            </Link>

            <Link
              href="/?preview=public"
              className={`flex flex-col items-center justify-center py-1 rounded-2xl transition-all ${
                pathname === "/" ? "text-[#0071E3] font-bold" : "text-[#86868B] hover:text-[#1D1D1F]"
              }`}
            >
              <ExternalLink className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">{t("publicSite")}</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 items-center gap-1">
            <Link
              href="/pending-approval"
              className={`flex flex-col items-center justify-center py-1 rounded-2xl transition-all ${
                pathname.startsWith("/pending-approval") ? "text-[#FF9500] font-bold" : "text-[#86868B] hover:text-[#1D1D1F]"
              }`}
            >
              <Clock className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">{t("verificationStatus")}</span>
            </Link>

            <Link
              href="/?preview=public"
              className={`flex flex-col items-center justify-center py-1 rounded-2xl transition-all ${
                pathname === "/" ? "text-[#0071E3] font-bold" : "text-[#86868B] hover:text-[#1D1D1F]"
              }`}
            >
              <ExternalLink className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">{t("publicSite")}</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

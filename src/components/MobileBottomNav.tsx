"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Calculator, Grid, User } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useUser } from "@/lib/user-context";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const { user } = useUser();

  const userDestination = user
    ? user.role === "SUPER_ADMIN"
      ? "/admin"
      : user.status === "APPROVED"
      ? "/dashboard"
      : "/pending-approval"
    : "/login";

  return (
    <div className="md:hidden fixed bottom-3 left-4 right-4 z-50">
      <div className="apple-glass rounded-3xl border border-white/80 shadow-apple-pop px-3 py-2 max-w-md mx-auto specular-top">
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
            href={userDestination}
            className={`flex flex-col items-center justify-center py-1 rounded-2xl transition-all ${
              pathname.startsWith("/login") || pathname.startsWith("/dashboard") || pathname.startsWith("/admin")
                ? "text-[#0071E3] font-bold"
                : "text-[#86868B] hover:text-[#1D1D1F]"
            }`}
          >
            <User className="w-5 h-5" />
            <span className="text-[10px] mt-0.5">
              {user ? (user.role === "SUPER_ADMIN" ? t("admin") : t("dashboard")) : t("login")}
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}

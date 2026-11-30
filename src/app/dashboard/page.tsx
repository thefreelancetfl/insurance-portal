"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { 
  Sparkles, 
  TrendingUp, 
  ShieldCheck, 
  Filter, 
  Share2, 
  CheckSquare, 
  BookmarkCheck, 
  X, 
  Check, 
  Layers,
  PhoneCall,
  Clock,
  ArrowUpDown
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useUser } from "@/lib/user-context";
import { ComparisonPlan } from "@/app/api/plans/compare/route";

export default function DashboardPage() {
  const { t, lang } = useLanguage();
  const { user, loading: userLoading } = useUser();
  const router = useRouter();

  const [plans, setPlans] = useState<ComparisonPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Sorting
  const [category, setCategory] = useState<string>("ALL");
  const [source, setSource] = useState<string>("ALL");
  const [maxPremium, setMaxPremium] = useState<number>(500000);
  const [sortBy, setSortBy] = useState<"commission_desc" | "return_desc" | "premium_asc">("commission_desc");

  // Value-add features
  const [selectedForCompare, setSelectedForCompare] = useState<ComparisonPlan[]>([]);
  const [showCompareDrawer, setShowCompareDrawer] = useState(false);
  const [leadModalPlan, setLeadModalPlan] = useState<ComparisonPlan | null>(null);
  const [leadCustomerName, setLeadCustomerName] = useState("");
  const [leadCustomerPhone, setLeadCustomerPhone] = useState("");
  const [leadStatus, setLeadStatus] = useState<"NEW" | "CLOSED">("NEW");
  const [leadPolicyDate, setLeadPolicyDate] = useState(new Date().toISOString().split("T")[0]);
  const [leadSavedSuccess, setLeadSavedSuccess] = useState(false);

  // Auth gate check
  useEffect(() => {
    if (!userLoading) {
      if (!user) {
        router.push("/login");
      } else if (user.role === "AGENT" && user.status !== "APPROVED") {
        router.push("/pending-approval");
      }
    }
  }, [user, userLoading, router]);

  // Fetch plans
  const fetchPlans = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        category,
        source,
        maxPremium: maxPremium.toString(),
        sortBy,
      });

      const res = await fetch(`/api/plans/compare?${params.toString()}`);
      const data = await res.json();

      if (!res.ok) {
        if (data.error === "APPROVAL_REQUIRED") {
          router.push("/pending-approval");
          return;
        }
        throw new Error(data.message || "Failed to load plans");
      }

      setPlans(data.plans || []);
    } catch (err: any) {
      setError(err.message || "Failed to fetch plans");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && (user.role === "SUPER_ADMIN" || user.status === "APPROVED")) {
      fetchPlans();
    }
  }, [category, source, maxPremium, sortBy, user]);

  // KPI Calculations
  const kpis = useMemo(() => {
    if (!plans.length) return { total: 0, maxCommRupees: 0, maxCommPercent: 0 };
    let maxRupees = 0;
    let maxPercent = 0;
    for (const p of plans) {
      if (p.agent_payout_rupees > maxRupees) maxRupees = p.agent_payout_rupees;
      if (p.total_commission_percent > maxPercent) maxPercent = p.total_commission_percent;
    }
    return {
      total: plans.length,
      maxCommRupees: maxRupees,
      maxCommPercent: maxPercent,
    };
  }, [plans]);

  // WhatsApp share generator
  const shareOnWhatsApp = (plan: ComparisonPlan) => {
    const textEn = `*Insurance Proposal from BimaPortal*\n\n` +
      `🏢 *Company*: ${plan.company_name}\n` +
      `📋 *Plan*: ${plan.plan_name}\n` +
      `⭐ *Claim Settlement Ratio*: ${plan.claim_settlement_ratio}%\n` +
      `💰 *Annual Premium*: ₹${plan.base_premium.toLocaleString("en-IN")}\n` +
      (plan.expected_return_amount > 0 ? `🎯 *Maturity / Cover*: ₹${plan.expected_return_amount.toLocaleString("en-IN")}\n` : "") +
      `✨ *Key Benefits*: ${plan.benefits_en}\n\n` +
      `Call or reply to confirm your policy!`;

    const encoded = encodeURIComponent(textEn);
    window.open(`https://wa.me/?text=${encoded}`, "_blank");
  };

  // Compare toggle
  const toggleCompare = (plan: ComparisonPlan) => {
    if (selectedForCompare.some((p) => p.id === plan.id)) {
      setSelectedForCompare(selectedForCompare.filter((p) => p.id !== plan.id));
    } else {
      if (selectedForCompare.length >= 3) {
        alert("You can compare up to 3 plans at a time.");
        return;
      }
      const updated = [...selectedForCompare, plan];
      setSelectedForCompare(updated);
      if (updated.length >= 2) setShowCompareDrawer(true);
    }
  };

  // Save Lead submit
  const handleSaveLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadModalPlan || !leadCustomerName || !leadCustomerPhone) return;

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: leadCustomerName,
          customer_phone: leadCustomerPhone,
          category: leadModalPlan.category,
          selected_plan_name: `${leadModalPlan.company_name} - ${leadModalPlan.plan_name}`,
          premium_amount: leadModalPlan.base_premium,
          estimated_commission: leadModalPlan.agent_payout_rupees,
          status: leadStatus,
          policy_start_date: leadStatus === "CLOSED" ? leadPolicyDate : null,
        }),
      });

      if (res.ok) {
        setLeadSavedSuccess(true);
        setTimeout(() => {
          setLeadSavedSuccess(false);
          setLeadModalPlan(null);
          setLeadCustomerName("");
          setLeadCustomerPhone("");
        }, 1800);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (userLoading || (!user && loading)) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#0071E3] border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner & Control Center Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#34C759]/15 text-[#248A3D] border border-[#34C759]/30 uppercase tracking-wider">
              Verified Partner
            </span>
            <span className="text-xs text-[#86868B] font-medium">{user?.name}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1D1D1F] tracking-tight mt-1">
            {t("dashboard")}
          </h1>
        </div>

        {selectedForCompare.length > 0 && (
          <button
            onClick={() => setShowCompareDrawer(true)}
            className="px-4 py-2 rounded-full text-xs font-bold bg-gradient-to-b from-[#0077ED] to-[#0071E3] hover:from-[#0082FB] hover:to-[#0077ED] text-white flex items-center gap-1.5 shadow-apple-btn transition-all self-start md:self-auto active:scale-[0.98]"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Compare ({selectedForCompare.length})</span>
          </button>
        )}
      </div>

      {/* KPI Cards Strip (Apple Control Center tiles with double shadow) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="apple-glass-card p-5 rounded-3xl shadow-apple-card flex items-center justify-between specular-top">
          <div>
            <span className="text-[11px] font-bold text-[#86868B] uppercase tracking-wider block">
              Active Plans
            </span>
            <span className="text-3xl font-black text-[#1D1D1F] mt-1 block tracking-tight">
              {kpis.total}
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center border border-[#0071E3]/20 shadow-xs">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="apple-glass-card p-5 rounded-3xl shadow-apple-card flex items-center justify-between specular-top border-[#34C759]/30 bg-gradient-to-br from-white/90 to-[#34C759]/10">
          <div>
            <span className="text-[11px] font-bold text-[#248A3D] uppercase tracking-wider block">
              Top Commission Today
            </span>
            <span className="text-3xl font-black text-[#248A3D] mt-1 block tracking-tight">
              ₹{kpis.maxCommRupees.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#34C759]/20 text-[#248A3D] flex items-center justify-center border border-[#34C759]/30 shadow-xs">
            <Sparkles className="w-6 h-6" />
          </div>
        </div>

        <div className="apple-glass-card p-5 rounded-3xl shadow-apple-card flex items-center justify-between specular-top">
          <div>
            <span className="text-[11px] font-bold text-[#86868B] uppercase tracking-wider block">
              Peak Incentive Slab
            </span>
            <span className="text-3xl font-black text-[#AF52DE] mt-1 block tracking-tight">
              {kpis.maxCommPercent}%
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#AF52DE]/10 text-[#AF52DE] flex items-center justify-center border border-[#AF52DE]/20 shadow-xs">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filter & Sorting Controls (Apple macOS Frosted Bar) */}
      <div className="apple-glass-card p-4 sm:p-5 rounded-3xl shadow-apple-card space-y-4 specular-top">
        {/* Row 1: Category & Source Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {["ALL", "SAVINGS", "TERM", "HEALTH", "CAR", "BIKE", "MUTUAL_FUND"].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                  category === cat
                    ? "bg-[#1D1D1F] text-white shadow-[0_2px_6px_rgba(0,0,0,0.18)]"
                    : "bg-black/[0.04] hover:bg-black/[0.08] text-[#1D1D1F]"
                }`}
              >
                {cat === "ALL" ? t("catAll") : cat}
              </button>
            ))}
          </div>

          {/* Source Toggle */}
          <div className="flex items-center gap-1 bg-black/[0.04] p-1 rounded-full border border-black/[0.04]">
            {(["ALL", "LIVE_API", "EXCEL"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSource(s)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                  source === s
                    ? "bg-white text-[#1D1D1F] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                    : "text-[#86868B] hover:text-[#1D1D1F]"
                }`}
              >
                {s === "ALL" ? "All Sources" : s === "LIVE_API" ? "Live API" : "Verified Sheet"}
              </button>
            ))}
          </div>
        </div>

        {/* Row 2: Sort Pills & Budget Slider */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-black/[0.06]">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#86868B]">Sort:</span>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setSortBy("commission_desc")}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                  sortBy === "commission_desc"
                    ? "bg-[#34C759] text-white shadow-apple-emerald-btn"
                    : "bg-[#34C759]/10 text-[#248A3D] hover:bg-[#34C759]/20 border border-[#34C759]/25"
                }`}
              >
                {t("sortHighestComm")}
              </button>
              <button
                onClick={() => setSortBy("return_desc")}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                  sortBy === "return_desc"
                    ? "bg-[#0071E3] text-white shadow-apple-btn"
                    : "bg-[#0071E3]/10 text-[#0071E3] hover:bg-[#0071E3]/20 border border-[#0071E3]/25"
                }`}
              >
                {t("sortHighestReturn")}
              </button>
              <button
                onClick={() => setSortBy("premium_asc")}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                  sortBy === "premium_asc"
                    ? "bg-[#1D1D1F] text-white shadow-apple-dark-btn"
                    : "bg-black/[0.04] text-[#1D1D1F] hover:bg-black/[0.08] border border-black/[0.06]"
                }`}
              >
                {t("sortLowestPremium")}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-[#86868B] font-semibold">Max: ₹{maxPremium.toLocaleString("en-IN")}</span>
            <input
              type="range"
              min={1000}
              max={500000}
              step={5000}
              value={maxPremium}
              onChange={(e) => setMaxPremium(Number(e.target.value))}
              className="w-32 h-1.5 bg-black/[0.08] rounded-lg appearance-none cursor-pointer accent-[#0071E3]"
            />
          </div>
        </div>
      </div>

      {/* Plans Grid (Apple Floating Frosted Cards) */}
      {loading ? (
        <div className="py-16 text-center">
          <div className="w-8 h-8 rounded-full border-2 border-[#0071E3] border-t-transparent animate-spin mx-auto mb-3" />
          <span className="text-xs text-[#86868B]">Loading verified plans...</span>
        </div>
      ) : plans.length === 0 ? (
        <div className="p-12 text-center apple-glass-card rounded-4xl shadow-apple-card">
          <p className="text-sm font-bold text-[#86868B]">No matching plans found for this filter.</p>
          <button
            onClick={() => {
              setCategory("ALL");
              setSource("ALL");
              setMaxPremium(500000);
            }}
            className="mt-3 px-4 py-1.5 rounded-full text-xs font-bold bg-[#1D1D1F] text-white shadow-apple-dark-btn"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {plans.map((plan) => {
            const isCompared = selectedForCompare.some((p) => p.id === plan.id);
            return (
              <div
                key={plan.id}
                className="apple-glass-card rounded-3xl shadow-apple-card hover:shadow-apple-float transition-all flex flex-col justify-between overflow-hidden group border border-white/90 specular-top hover:-translate-y-1"
              >
                {/* Card Top */}
                <div className="p-5 space-y-3">
                  {/* Badges row */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#86868B] tracking-wide">
                      {plan.company_name}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/[0.04] text-[#1D1D1F]">
                        {plan.claim_settlement_ratio}% CSR
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          plan.source === "LIVE_API"
                            ? "bg-[#0071E3]/15 text-[#0071E3]"
                            : "bg-[#34C759]/15 text-[#248A3D]"
                        }`}
                      >
                        {plan.source === "LIVE_API" ? t("sourceLive") : t("sourceVerified")}
                      </span>
                    </div>
                  </div>

                  {/* Plan Name */}
                  <h3 className="text-base font-extrabold text-[#1D1D1F] leading-snug">
                    {plan.plan_name}
                  </h3>

                  {/* Pricing & Maturity */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-black/[0.05]">
                    <div>
                      <span className="text-[10px] text-[#86868B] uppercase tracking-wider block font-medium">
                        {t("customerPremium")}
                      </span>
                      <span className="text-sm font-black text-[#1D1D1F] block mt-0.5">
                        ₹{plan.base_premium.toLocaleString("en-IN")}
                        <span className="text-[10px] text-[#86868B] font-normal"> /yr</span>
                      </span>
                    </div>
                    {plan.expected_return_amount > 0 && (
                      <div>
                        <span className="text-[10px] text-[#86868B] uppercase tracking-wider block font-medium">
                          {t("customerBenefit")}
                        </span>
                        <span className="text-sm font-black text-[#0071E3] block mt-0.5">
                          ₹{plan.expected_return_amount.toLocaleString("en-IN")}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Benefits snippet */}
                  <p className="text-xs text-[#86868B] line-clamp-2 pt-1 leading-relaxed">
                    {lang === "hi" ? plan.benefits_hi : plan.benefits_en}
                  </p>
                </div>

                {/* Agent Commission Box & Actions */}
                <div className="border-t border-black/[0.05] bg-white/40 p-4 space-y-3">
                  {/* Glowing Emerald Commission Badge */}
                  <div className="p-3 rounded-2xl bg-gradient-to-r from-[#34C759]/15 via-[#34C759]/10 to-[#30B0C7]/15 border border-[#34C759]/25 flex items-center justify-between shadow-[0_1px_3px_rgba(52,199,89,0.08)]">
                    <div>
                      <span className="text-[10px] font-bold text-[#248A3D] uppercase tracking-wider block">
                        Commission
                      </span>
                      <span className="text-xs font-extrabold text-[#248A3D]">
                        {plan.total_commission_percent}%
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-bold text-[#248A3D] uppercase tracking-wider block">
                        Net Payout
                      </span>
                      <span className="text-base font-black text-[#248A3D]">
                        ₹{plan.agent_payout_rupees.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="grid grid-cols-3 gap-1.5 pt-1">
                    <button
                      onClick={() => shareOnWhatsApp(plan)}
                      className="py-1.5 px-2 rounded-xl text-[11px] font-bold bg-white/80 hover:bg-white text-[#1D1D1F] border border-black/[0.06] flex items-center justify-center gap-1 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all active:scale-[0.98]"
                      title="Share Quote on WhatsApp"
                    >
                      <Share2 className="w-3 h-3 text-[#34C759]" />
                      <span>Quote</span>
                    </button>

                    <button
                      onClick={() => toggleCompare(plan)}
                      className={`py-1.5 px-2 rounded-xl text-[11px] font-bold border transition-all flex items-center justify-center gap-1 active:scale-[0.98] ${
                        isCompared
                          ? "bg-[#0071E3] text-white border-[#0071E3] shadow-apple-btn"
                          : "bg-white/80 hover:bg-white text-[#1D1D1F] border-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                      }`}
                    >
                      <CheckSquare className="w-3 h-3" />
                      <span>{isCompared ? "Added" : "Compare"}</span>
                    </button>

                    <button
                      onClick={() => setLeadModalPlan(plan)}
                      className="py-1.5 px-2 rounded-xl text-[11px] font-bold bg-gradient-to-b from-[#2C2C2E] to-[#1D1D1F] hover:from-[#3A3A3C] hover:to-[#2C2C2E] text-white flex items-center justify-center gap-1 shadow-apple-dark-btn transition-all active:scale-[0.98]"
                    >
                      <BookmarkCheck className="w-3 h-3" />
                      <span>Save</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Side-by-Side Comparison Drawer (Apple Modal Sheet) */}
      {showCompareDrawer && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="apple-glass-card rounded-t-4xl sm:rounded-4xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-apple-pop border border-white/90 relative animate-in slide-in-from-bottom-5 specular-top">
            <div className="flex items-center justify-between pb-4 border-b border-black/[0.06]">
              <div>
                <h3 className="text-xl font-extrabold text-[#1D1D1F] tracking-tight">
                  Plan Comparison ({selectedForCompare.length} Plans)
                </h3>
                <p className="text-xs text-[#86868B]">Feature and payout breakdown side-by-side</p>
              </div>
              <button
                onClick={() => setShowCompareDrawer(false)}
                className="p-1.5 rounded-full text-[#86868B] hover:text-[#1D1D1F] hover:bg-black/[0.05]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6">
              {selectedForCompare.map((plan) => (
                <div key={plan.id} className="p-4 rounded-3xl border border-black/[0.06] bg-white/60 space-y-3 shadow-apple-card">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-bold text-[#0071E3] uppercase">{plan.company_name}</span>
                      <h4 className="text-sm font-extrabold text-[#1D1D1F] leading-tight">{plan.plan_name}</h4>
                    </div>
                    <button
                      onClick={() => toggleCompare(plan)}
                      className="text-[#86868B] hover:text-rose-600 p-0.5"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between py-1 border-b border-black/[0.05]">
                      <span className="text-[#86868B]">Premium</span>
                      <span className="font-bold">₹{plan.base_premium.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-black/[0.05]">
                      <span className="text-[#86868B]">Claim Ratio</span>
                      <span className="font-bold text-[#248A3D]">{plan.claim_settlement_ratio}%</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-black/[0.05]">
                      <span className="text-[#86868B]">Tenure</span>
                      <span className="font-bold">{plan.tenure_years} Yrs</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-black/[0.05]">
                      <span className="text-[#86868B]">Maturity / Cover</span>
                      <span className="font-bold text-[#0071E3]">₹{plan.expected_return_amount.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between py-2 bg-[#34C759]/15 px-2.5 rounded-xl text-[#248A3D] font-black">
                      <span>Payout</span>
                      <span>₹{plan.agent_payout_rupees.toLocaleString("en-IN")} ({plan.total_commission_percent}%)</span>
                    </div>
                  </div>

                  <button
                    onClick={() => shareOnWhatsApp(plan)}
                    className="w-full py-2 rounded-full text-xs font-bold bg-gradient-to-b from-[#34C759] to-[#28A745] text-white shadow-apple-emerald-btn flex items-center justify-center gap-1.5 active:scale-[0.98]"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>WhatsApp Quote</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Save Lead Modal */}
      {leadModalPlan && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-md flex items-center justify-center p-4">
          <div className="apple-glass-card rounded-3xl max-w-sm w-full p-6 shadow-apple-pop border border-white/90 relative animate-in fade-in zoom-in-95 specular-top">
            <button
              onClick={() => setLeadModalPlan(null)}
              className="absolute top-4 right-4 text-[#86868B] hover:text-[#1D1D1F] p-1 rounded-full hover:bg-black/[0.05]"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-extrabold text-[#1D1D1F] mb-0.5 tracking-tight">
              Log Customer Lead
            </h3>
            <p className="text-xs text-[#86868B] mb-4">
              {leadModalPlan.company_name} - {leadModalPlan.plan_name}
            </p>

            {leadSavedSuccess ? (
              <div className="py-6 text-center space-y-2">
                <Check className="w-10 h-10 text-[#34C759] mx-auto" />
                <p className="text-xs font-bold text-[#1D1D1F]">
                  Lead successfully logged in your pipeline!
                </p>
              </div>
            ) : (
              <form onSubmit={handleSaveLead} className="space-y-3.5">
                <div>
                  <label className="text-[11px] font-bold text-[#1D1D1F] block mb-1">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Suresh Mehra"
                    value={leadCustomerName}
                    onChange={(e) => setLeadCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-black/[0.1] bg-white/70 focus:outline-hidden focus:ring-2 focus:ring-[#0071E3]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#1D1D1F] block mb-1">
                    Customer Phone
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 00000"
                    value={leadCustomerPhone}
                    onChange={(e) => setLeadCustomerPhone(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-black/[0.1] bg-white/70 focus:outline-hidden focus:ring-2 focus:ring-[#0071E3]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-bold text-[#1D1D1F] block mb-1">
                      Lead Status
                    </label>
                    <select
                      value={leadStatus}
                      onChange={(e) => setLeadStatus(e.target.value as "NEW" | "CLOSED")}
                      className="w-full px-2.5 py-2 text-xs rounded-xl border border-black/[0.1] bg-white/70 focus:outline-hidden focus:ring-2 focus:ring-[#0071E3]"
                    >
                      <option value="NEW">In Discussion</option>
                      <option value="CLOSED">Policy Closed</option>
                    </select>
                  </div>

                  {leadStatus === "CLOSED" && (
                    <div>
                      <label className="text-[11px] font-bold text-[#1D1D1F] block mb-1">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={leadPolicyDate}
                        onChange={(e) => setLeadPolicyDate(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-black/[0.1] bg-white/70"
                      />
                    </div>
                  )}
                </div>

                <div className="p-2.5 rounded-2xl bg-[#34C759]/15 text-[11px] font-extrabold text-[#248A3D] flex justify-between border border-[#34C759]/30">
                  <span>Commission:</span>
                  <span>₹{leadModalPlan.agent_payout_rupees.toLocaleString("en-IN")}</span>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-full text-xs font-bold bg-gradient-to-b from-[#2C2C2E] to-[#1D1D1F] hover:from-[#3A3A3C] hover:to-[#2C2C2E] text-white shadow-apple-dark-btn transition-all mt-2 active:scale-[0.98]"
                >
                  Save Lead
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

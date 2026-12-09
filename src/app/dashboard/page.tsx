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
  ArrowUpDown,
  UserCheck,
  MessageCircle,
  Phone,
  Calendar,
  Award,
  DollarSign
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useUser } from "@/lib/user-context";
import { ComparisonPlan } from "@/app/api/plans/compare/route";
import AttendanceGatekeeper, { BranchInfo } from "@/components/AttendanceGatekeeper";
import { getISTDateString } from "@/lib/attendance";

export default function DashboardPage() {
  const { t, lang } = useLanguage();
  const { user, loading: userLoading } = useUser();
  const router = useRouter();

  // Top Level View Switcher
  const [activeTab, setActiveTab] = useState<"PLANS" | "PIPELINE">("PLANS");

  // Plans State
  const [plans, setPlans] = useState<ComparisonPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Sorting
  const [category, setCategory] = useState<string>("ALL");
  const [source, setSource] = useState<string>("ALL");
  const [maxPremium, setMaxPremium] = useState<number>(500000);
  const [sortBy, setSortBy] = useState<"commission_desc" | "return_desc" | "premium_asc">("commission_desc");

  // Comparison & Lead Modals
  const [selectedForCompare, setSelectedForCompare] = useState<ComparisonPlan[]>([]);
  const [showCompareDrawer, setShowCompareDrawer] = useState(false);
  const [leadModalPlan, setLeadModalPlan] = useState<ComparisonPlan | null>(null);
  const [leadCustomerName, setLeadCustomerName] = useState("");
  const [leadCustomerPhone, setLeadCustomerPhone] = useState("");
  const [leadStatus, setLeadStatus] = useState<"NEW" | "CLOSED">("NEW");
  const [leadPolicyDate, setLeadPolicyDate] = useState(getISTDateString());
  const [leadSavedSuccess, setLeadSavedSuccess] = useState(false);

  // Agent Pipeline State
  const [myLeads, setMyLeads] = useState<any[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [pipelineFilter, setPipelineFilter] = useState<"ALL" | "IN_PROGRESS" | "CLOSED">("ALL");

  // Attendance Gatekeeper State
  const [attendanceLoading, setAttendanceLoading] = useState(true);
  const [todayAttendance, setTodayAttendance] = useState<any | null>(null);
  const [assignedBranch, setAssignedBranch] = useState<BranchInfo | null>(null);
  const [shiftStart, setShiftStart] = useState<string>("10:30");
  const [punchingOut, setPunchingOut] = useState(false);

  const loadAttendanceStatus = async () => {
    setAttendanceLoading(true);
    try {
      const res = await fetch("/api/attendance");
      if (res.ok) {
        const data = await res.json();
        setTodayAttendance(data.todayRecord || null);
        setAssignedBranch(data.branch || null);
        setShiftStart(data.shiftStart || "10:30");
      }
    } catch (e) {
      console.error("Attendance check failed", e);
    } finally {
      setAttendanceLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      if (user.role === "SUPER_ADMIN") {
        setAttendanceLoading(false);
      } else {
        loadAttendanceStatus();
      }
    }
  }, [user]);

  const handlePunchOut = async () => {
    setPunchingOut(true);
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "punch_out" }),
      });
      if (res.ok) {
        const data = await res.json();
        setTodayAttendance(data.record);
      }
    } catch (e) {
      console.error("Punch out failed", e);
    } finally {
      setPunchingOut(false);
    }
  };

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

  // Fetch Agent's assigned leads & pipeline
  const loadMyLeads = async () => {
    setLeadsLoading(true);
    try {
      const res = await fetch("/api/leads");
      const data = await res.json();
      if (res.ok) setMyLeads(data.leads || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLeadsLoading(false);
    }
  };

  useEffect(() => {
    if (user && (user.role === "SUPER_ADMIN" || user.status === "APPROVED")) {
      fetchPlans();
      loadMyLeads();
    }
  }, [category, source, maxPremium, sortBy, user]);

  // KPI Calculations for Catalog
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

  // Pipeline KPIs for Agent
  const pipelineKpis = useMemo(() => {
    const totalAssigned = myLeads.length;
    const closed = myLeads.filter((l) => l.status === "CLOSED");
    let totalComm = 0;
    let totalVol = 0;
    closed.forEach((l) => {
      totalComm += Number(l.estimated_commission) || 0;
      totalVol += Number(l.premium_amount) || 0;
    });
    return {
      totalAssigned,
      closedCount: closed.length,
      totalEarnedComm: totalComm,
      totalSoldVolume: totalVol,
    };
  }, [myLeads]);

  // Clean WhatsApp share generator (Zero character corruption)
  const shareOnWhatsApp = (plan: ComparisonPlan) => {
    const benefits = lang === "hi" && plan.benefits_hi ? plan.benefits_hi : plan.benefits_en;
    const text = `*Insurance Proposal from BimaPortal*\n\n` +
      `• *Company*: ${plan.company_name}\n` +
      `• *Plan*: ${plan.plan_name}\n` +
      `• *Claim Settlement Ratio*: ${plan.claim_settlement_ratio}%\n` +
      `• *Annual Premium*: ₹${plan.base_premium.toLocaleString("en-IN")}\n` +
      (plan.expected_return_amount > 0 ? `• *Maturity / Cover*: ₹${plan.expected_return_amount.toLocaleString("en-IN")}\n` : "") +
      `• *Key Benefits*: ${benefits}\n\n` +
      `Call or reply to confirm your policy!`;

    const encoded = encodeURIComponent(text);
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
        loadMyLeads();
        setTimeout(() => {
          setLeadSavedSuccess(false);
          setLeadModalPlan(null);
          setLeadCustomerName("");
          setLeadCustomerPhone("");
        }, 1600);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Update lead status from agent pipeline
  const handleUpdateLeadStatus = async (leadId: string, status: string) => {
    try {
      const res = await fetch("/api/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead_id: leadId, status }),
      });
      if (res.ok) {
        setMyLeads((prev) =>
          prev.map((l) => (l.id === leadId ? { ...l, status } : l))
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Filtered Leads for Agent
  const filteredMyLeads = useMemo(() => {
    if (pipelineFilter === "IN_PROGRESS") return myLeads.filter((l) => l.status !== "CLOSED");
    if (pipelineFilter === "CLOSED") return myLeads.filter((l) => l.status === "CLOSED");
    return myLeads;
  }, [myLeads, pipelineFilter]);

  if (userLoading || (!user && loading) || (user && user.role !== "SUPER_ADMIN" && attendanceLoading)) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#0071E3] border-t-transparent animate-spin" />
      </div>
    );
  }

  // Gatekeeper Lock: Non-Admin users must punch in before accessing portal
  if (user && user.role !== "SUPER_ADMIN" && !todayAttendance) {
    return (
      <AttendanceGatekeeper
        userName={user.name}
        userRole={user.role}
        branch={assignedBranch}
        shiftStart={shiftStart}
        onSuccess={(record) => setTodayAttendance(record)}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner & Control Center Header — Title cleanly above Menu */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1D1D1F] tracking-tight">
            {t("dashboard")}
          </h1>
          <div className="flex items-center gap-2">
            {todayAttendance && (
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 border border-black/[0.06] text-[11px] font-bold">
                <span className={todayAttendance.off_duty ? "text-[#FF9500]" : "text-[#248A3D]"}>
                  {todayAttendance.off_duty
                    ? "Off-Duty (0h)"
                    : `In: ${todayAttendance.in_time_ist}${todayAttendance.is_late ? ` • Late ${todayAttendance.late_minutes}m` : ""}`}
                </span>
                {!todayAttendance.out_timestamp ? (
                  <button
                    onClick={handlePunchOut}
                    disabled={punchingOut}
                    className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 hover:bg-rose-500/25 transition-colors"
                  >
                    {punchingOut ? "..." : "Punch Out"}
                  </button>
                ) : (
                  <span className="text-[#0071E3]">
                    Out: {todayAttendance.out_time_ist} ({todayAttendance.duty_hours}h)
                  </span>
                )}
              </div>
            )}
            <span className="text-xs text-[#86868B] font-semibold truncate">{user?.name}</span>
          </div>
        </div>

        {/* macOS View Switcher: Plans vs Pipeline — Wraps cleanly, zero horizontal scroll */}
        <div className="flex flex-wrap items-center gap-1.5 bg-black/[0.04] p-1.5 rounded-2xl border border-black/[0.04] backdrop-blur-md w-full sm:w-auto sm:self-start">
          <button
            onClick={() => setActiveTab("PLANS")}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "PLANS"
                ? "bg-white text-[#1D1D1F] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                : "text-[#86868B] hover:text-[#1D1D1F]"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#0071E3]" />
            <span>Insurance Catalog ({plans.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("PIPELINE")}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "PIPELINE"
                ? "bg-white text-[#1D1D1F] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                : "text-[#86868B] hover:text-[#1D1D1F]"
            }`}
          >
            <UserCheck className="w-3.5 h-3.5 text-[#34C759]" />
            <span>My Pipeline ({myLeads.length})</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: INSURANCE CATALOG */}
      {activeTab === "PLANS" && (
        <div className="space-y-6 animate-in fade-in">
          {/* KPI Cards Strip */}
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

          {/* Filter & Sorting Controls */}
          <div className="apple-glass-card p-4 sm:p-5 rounded-3xl shadow-apple-card space-y-4 specular-top">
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

            {/* Row 2: Sort and Max Premium Slider */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-black/[0.05]">
              <div className="flex items-center gap-2 text-xs w-full sm:w-auto">
                <span className="text-[#86868B] font-bold">Sort:</span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setSortBy("commission_desc")}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                      sortBy === "commission_desc"
                        ? "bg-[#0071E3] text-white shadow-apple-btn"
                        : "bg-black/[0.04] text-[#1D1D1F] hover:bg-black/[0.08]"
                    }`}
                  >
                    🔥 Top Commission
                  </button>
                  <button
                    onClick={() => setSortBy("return_desc")}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                      sortBy === "return_desc"
                        ? "bg-[#0071E3] text-white shadow-apple-btn"
                        : "bg-black/[0.04] text-[#1D1D1F] hover:bg-black/[0.08]"
                    }`}
                  >
                    📈 Highest Return
                  </button>
                  <button
                    onClick={() => setSortBy("premium_asc")}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                      sortBy === "premium_asc"
                        ? "bg-[#0071E3] text-white shadow-apple-btn"
                        : "bg-black/[0.04] text-[#1D1D1F] hover:bg-black/[0.08]"
                    }`}
                  >
                    💰 Lowest Premium
                  </button>
                </div>
              </div>

              {/* Slider (min=5000, max=500000, step=5000 for clean ₹5,00,000 alignment) */}
              <div className="flex items-center gap-3 w-full sm:w-72">
                <span className="text-[11px] font-bold text-[#86868B] shrink-0">
                  Max: ₹{maxPremium.toLocaleString("en-IN")}
                </span>
                <input
                  type="range"
                  min="5000"
                  max="500000"
                  step="5000"
                  value={maxPremium}
                  onChange={(e) => setMaxPremium(Number(e.target.value))}
                  className="w-full accent-[#0071E3] cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Floating Compare Button when plans are selected */}
          {selectedForCompare.length > 0 && (
            <div className="fixed bottom-6 right-6 z-40 animate-in fade-in slide-in-from-bottom-4">
              <button
                onClick={() => setShowCompareDrawer(true)}
                className="px-5 py-3 rounded-full text-xs font-bold bg-gradient-to-b from-[#0077ED] to-[#0071E3] hover:from-[#0082FB] hover:to-[#0077ED] text-white flex items-center gap-2 shadow-apple-pop active:scale-[0.98]"
              >
                <Layers className="w-4 h-4" />
                <span>Compare Selected ({selectedForCompare.length} Plans)</span>
              </button>
            </div>
          )}

          {/* Plans Grid */}
          {loading ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-8 h-8 rounded-full border-2 border-[#0071E3] border-t-transparent animate-spin mx-auto" />
              <p className="text-xs text-[#86868B] font-medium">Loading verified plans...</p>
            </div>
          ) : plans.length === 0 ? (
            <div className="py-20 text-center space-y-2 apple-glass-card rounded-3xl p-8">
              <p className="text-sm font-bold text-[#1D1D1F]">No plans match your current criteria.</p>
              <p className="text-xs text-[#86868B]">Try expanding the maximum premium slider or switching categories.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {plans.map((plan) => {
                const isCompared = selectedForCompare.some((p) => p.id === plan.id);
                return (
                  <div
                    key={plan.id}
                    className={`apple-glass-card rounded-3xl p-5 shadow-apple-card border transition-all duration-200 specular-top flex flex-col justify-between ${
                      isCompared ? "border-[#0071E3] ring-2 ring-[#0071E3]/20" : "border-white/90 hover:shadow-apple-pop"
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#86868B] block">
                            {plan.company_name}
                          </span>
                          <h3 className="text-base font-extrabold text-[#1D1D1F] leading-snug">
                            {plan.plan_name}
                          </h3>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#0071E3]/10 text-[#0071E3] shrink-0 border border-[#0071E3]/20">
                          {plan.category}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-[#86868B]">
                        <span className="font-semibold text-[#248A3D] flex items-center gap-1">
                          <Check className="w-3 h-3 text-[#248A3D]" />
                          {plan.claim_settlement_ratio}% CSR
                        </span>
                        <span>•</span>
                        <span>{plan.source === "LIVE_API" ? "Live Gateway" : "Verified Sheet"}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-black/[0.02] border border-black/[0.04] text-xs">
                        <div>
                          <span className="text-[10px] text-[#86868B] block font-medium">Premium</span>
                          <span className="font-black text-[#1D1D1F] text-sm">
                            ₹{plan.base_premium.toLocaleString("en-IN")}
                          </span>
                          <span className="text-[10px] text-[#86868B]"> /yr</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-[#86868B] block font-medium">Maturity Cover</span>
                          <span className="font-bold text-[#0071E3] text-sm">
                            {plan.expected_return_amount > 0 ? `₹${plan.expected_return_amount.toLocaleString("en-IN")}` : "Pure Cover"}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-[#86868B] line-clamp-2 pt-1 leading-relaxed">
                        {lang === "hi" && plan.benefits_hi ? plan.benefits_hi : plan.benefits_en}
                      </p>
                    </div>

                    <div className="pt-4 mt-3 border-t border-black/[0.05] space-y-3">
                      {/* Commission Payout Banner */}
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-gradient-to-r from-[#34C759]/10 via-[#34C759]/15 to-[#34C759]/5 border border-[#34C759]/25 text-xs">
                        <div>
                          <span className="text-[10px] font-bold text-[#248A3D] uppercase block">
                            Net Agent Payout
                          </span>
                          <span className="font-black text-[#248A3D] text-sm">
                            ₹{plan.agent_payout_rupees.toLocaleString("en-IN")}
                          </span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-black bg-[#34C759] text-white shadow-xs">
                          {plan.total_commission_percent}%
                        </span>
                      </div>

                      {/* Action Buttons */}
                      <div className="grid grid-cols-3 gap-1.5 pt-1">
                        <button
                          onClick={() => shareOnWhatsApp(plan)}
                          className="py-1.5 px-2 rounded-xl text-[11px] font-bold bg-[#34C759]/10 hover:bg-[#34C759]/20 text-[#248A3D] border border-[#34C759]/30 flex items-center justify-center gap-1 transition-all active:scale-[0.98]"
                          title="Share Proposal on WhatsApp"
                        >
                          <MessageCircle className="w-3 h-3" />
                          <span>Quote</span>
                        </button>

                        <button
                          onClick={() => toggleCompare(plan)}
                          className={`py-1.5 px-2 rounded-xl text-[11px] font-bold border transition-all flex items-center justify-center gap-1 active:scale-[0.98] ${
                            isCompared
                              ? "bg-[#0071E3] text-white border-[#0071E3] shadow-apple-btn"
                              : "bg-white/80 hover:bg-white text-[#1D1D1F] border-black/[0.06] shadow-xs"
                          }`}
                        >
                          <CheckSquare className="w-3 h-3" />
                          <span>{isCompared ? "Added" : "Compare"}</span>
                        </button>

                        <button
                          onClick={() => setLeadModalPlan(plan)}
                          className="py-1.5 px-2 rounded-xl text-[11px] font-bold bg-gradient-to-b from-[#2C2C2E] to-[#1D1D1F] hover:from-[#3A3A3C] hover:to-[#2C2C2E] text-white flex items-center justify-center gap-1 shadow-apple-dark-btn transition-all active:scale-[0.98]"
                          title="Log Lead or Sale"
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
        </div>
      )}

      {/* VIEW 2: MY PIPELINE & SALES (एजेंट की अपनी लीड्स व सेल्स) */}
      {activeTab === "PIPELINE" && (
        <div className="space-y-6 animate-in fade-in">
          {/* Agent Pipeline KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="apple-glass-card rounded-3xl p-4 sm:p-5 shadow-apple-card border border-white/90 space-y-1 specular-top">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#86868B]">Assigned Leads</span>
              <div className="text-2xl font-black text-[#1D1D1F]">
                {pipelineKpis.totalAssigned}
              </div>
            </div>

            <div className="apple-glass-card rounded-3xl p-4 sm:p-5 shadow-apple-card border border-white/90 space-y-1 specular-top">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#86868B]">Policies Closed</span>
              <div className="text-2xl font-black text-[#34C759]">
                {pipelineKpis.closedCount}
              </div>
            </div>

            <div className="apple-glass-card rounded-3xl p-4 sm:p-5 shadow-apple-card border border-white/90 space-y-1 specular-top">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#86868B]">Premium Sold</span>
              <div className="text-xl sm:text-2xl font-black text-[#0071E3]">
                ₹{pipelineKpis.totalSoldVolume.toLocaleString("en-IN")}
              </div>
            </div>

            <div className="apple-glass-card rounded-3xl p-4 sm:p-5 shadow-apple-card border border-white/90 space-y-1 specular-top">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#86868B]">My Commission</span>
              <div className="text-xl sm:text-2xl font-black text-[#248A3D]">
                ₹{pipelineKpis.totalEarnedComm.toLocaleString("en-IN")}
              </div>
            </div>
          </div>

          {/* Assigned Leads Table */}
          <div className="apple-glass-card rounded-4xl p-5 sm:p-8 shadow-apple-card border border-white/90 space-y-4 specular-top">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-black/[0.05]">
              <h2 className="text-base font-extrabold text-[#1D1D1F] flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#34C759]" />
                <span>My Customer Roster</span>
              </h2>

              {/* Status Filter */}
              <div className="flex flex-wrap items-center gap-1 bg-black/[0.04] p-1 rounded-2xl text-xs self-start sm:self-auto">
                {(["ALL", "IN_PROGRESS", "CLOSED"] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setPipelineFilter(filter)}
                    className={`px-3 py-1 rounded-xl text-[11px] font-bold transition-all ${
                      pipelineFilter === filter
                        ? "bg-white text-[#1D1D1F] shadow-xs"
                        : "text-[#86868B] hover:text-[#1D1D1F]"
                    }`}
                  >
                    {filter === "IN_PROGRESS" ? "In Discussion" : filter === "CLOSED" ? "Closed" : "All"}
                  </button>
                ))}
              </div>
            </div>

            {leadsLoading ? (
              <div className="py-12 text-center text-xs text-[#86868B]">Loading...</div>
            ) : filteredMyLeads.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#86868B]">
                No leads found.
              </div>
            ) : (
              <>
                {/* Mobile Card View (Zero Horizontal Scroll) */}
                <div className="md:hidden space-y-3">
                  {filteredMyLeads.map((l) => (
                    <div key={l.id} className="p-4 rounded-2xl bg-white/80 border border-black/[0.06] space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="font-extrabold text-sm text-[#1D1D1F] block truncate">{l.customer_name}</span>
                          <span className="text-[11px] text-[#86868B]">{l.customer_phone}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <a
                            href={`https://wa.me/${l.customer_phone.replace(/\D/g, "")}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 rounded-full bg-[#34C759]/10 text-[#34C759]"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </a>
                          <a
                            href={`tel:${l.customer_phone}`}
                            className="p-1.5 rounded-full bg-[#0071E3]/10 text-[#0071E3]"
                          >
                            <Phone className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs pt-2 border-t border-black/[0.05]">
                        <div className="min-w-0 pr-2">
                          <span className="font-semibold text-[#1D1D1F] block truncate">{l.selected_plan_name}</span>
                          <span className="text-[10px] font-bold text-[#0071E3]">{l.category}</span>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-black text-[#1D1D1F] block">₹{Number(l.premium_amount).toLocaleString("en-IN")}</span>
                          <span className="text-[10px] text-[#248A3D] font-bold">Comm: ₹{Number(l.estimated_commission).toLocaleString("en-IN")}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/[0.05]">
                        <select
                          value={l.status}
                          onChange={(e) => handleUpdateLeadStatus(l.id, e.target.value)}
                          className={`text-[11px] font-bold rounded-xl px-2.5 py-1.5 border ${
                            l.status === "CLOSED"
                              ? "bg-[#34C759]/15 text-[#248A3D] border-[#34C759]/30"
                              : l.status === "CONTACTED"
                              ? "bg-[#0071E3]/15 text-[#0071E3] border-[#0071E3]/30"
                              : "bg-[#FF9500]/15 text-[#D97706] border-[#FF9500]/30"
                          }`}
                        >
                          <option value="NEW">NEW</option>
                          <option value="CONTACTED">In Discussion</option>
                          <option value="CLOSED">CLOSED</option>
                        </select>
                        <span className="text-[11px] font-semibold text-[#FF9500]">
                          {l.renewal_due_date ? `Ren: ${l.renewal_due_date}` : ""}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table View */}
                <div className="hidden md:block">
                  <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-black/[0.05] text-[#86868B] uppercase text-[10px]">
                      <th className="py-2.5 px-3">Customer Contact</th>
                      <th className="py-2.5 px-3">Selected Policy</th>
                      <th className="py-2.5 px-3">Premium</th>
                      <th className="py-2.5 px-3">My Commission</th>
                      <th className="py-2.5 px-3">Status Stage</th>
                      <th className="py-2.5 px-3">Next Renewal</th>
                      <th className="py-2.5 px-3 text-right">Quick Contact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.04]">
                    {filteredMyLeads.map((l) => (
                      <tr key={l.id} className="hover:bg-black/[0.02] transition-colors">
                        <td className="py-3 px-3">
                          <span className="font-extrabold text-[#1D1D1F] block">{l.customer_name}</span>
                          <span className="text-[11px] text-[#86868B]">{l.customer_phone}</span>
                        </td>

                        <td className="py-3 px-3">
                          <span className="font-medium text-[#1D1D1F] block">{l.selected_plan_name}</span>
                          <span className="text-[10px] text-[#0071E3] font-bold">{l.category}</span>
                        </td>

                        <td className="py-3 px-3 font-black text-[#1D1D1F]">
                          ₹{Number(l.premium_amount).toLocaleString("en-IN")}
                        </td>

                        <td className="py-3 px-3 font-black text-[#248A3D]">
                          ₹{Number(l.estimated_commission).toLocaleString("en-IN")}
                        </td>

                        {/* Status Toggle by Agent */}
                        <td className="py-3 px-3">
                          <select
                            value={l.status}
                            onChange={(e) => handleUpdateLeadStatus(l.id, e.target.value)}
                            className={`text-[11px] font-bold rounded-full px-2.5 py-1 border transition-all ${
                              l.status === "CLOSED"
                                ? "bg-[#34C759]/15 text-[#248A3D] border-[#34C759]/30"
                                : l.status === "CONTACTED"
                                ? "bg-[#0071E3]/15 text-[#0071E3] border-[#0071E3]/30"
                                : "bg-[#FF9500]/15 text-[#D97706] border-[#FF9500]/30"
                            }`}
                          >
                            <option value="NEW">NEW (Inquiry)</option>
                            <option value="CONTACTED">In Discussion</option>
                            <option value="CLOSED">CLOSED (Policy Sold)</option>
                          </select>
                        </td>

                        <td className="py-3 px-3 text-[#FF9500] font-semibold">
                          {l.renewal_due_date || "—"}
                        </td>

                        {/* Direct WhatsApp and Call Actions */}
                        <td className="py-3 px-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <a
                              href={`https://wa.me/${l.customer_phone.replace(/\D/g, "")}`}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1.5 rounded-full bg-[#34C759]/10 text-[#34C759] hover:bg-[#34C759]/20 transition-colors"
                              title="Chat on WhatsApp"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                            </a>
                            <a
                              href={`tel:${l.customer_phone}`}
                              className="p-1.5 rounded-full bg-[#0071E3]/10 text-[#0071E3] hover:bg-[#0071E3]/20 transition-colors"
                              title="Call Customer"
                            >
                              <Phone className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Drawer (Apple Modal Sheet) */}
      {showCompareDrawer && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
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
                <div key={plan.id} className="p-4 rounded-3xl border border-black/[0.06] bg-white/70 space-y-3 shadow-apple-card">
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
                      <span className="font-bold text-[#0071E3]">
                        {plan.expected_return_amount > 0 ? `₹${plan.expected_return_amount.toLocaleString("en-IN")}` : "Pure Cover"}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 bg-[#34C759]/15 px-2.5 rounded-xl text-[#248A3D] font-black">
                      <span>Payout</span>
                      <span>₹{plan.agent_payout_rupees.toLocaleString("en-IN")} ({plan.total_commission_percent}%)</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-black/[0.02] border border-black/[0.04] text-[11px] text-[#86868B] leading-relaxed">
                    <span className="font-bold text-[#1D1D1F] block mb-0.5">Key Benefits:</span>
                    {lang === "hi" && plan.benefits_hi ? plan.benefits_hi : plan.benefits_en}
                  </div>

                  <button
                    onClick={() => shareOnWhatsApp(plan)}
                    className="w-full py-2 rounded-full text-xs font-bold bg-gradient-to-b from-[#34C759] to-[#28A745] text-white shadow-apple-emerald-btn flex items-center justify-center gap-1.5 active:scale-[0.98]"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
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
              <div className="py-8 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-[#34C759]/15 text-[#34C759] flex items-center justify-center mx-auto">
                  <Check className="w-5 h-5" />
                </div>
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
                    placeholder="+91 98765 43210"
                    value={leadCustomerPhone}
                    onChange={(e) => setLeadCustomerPhone(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-black/[0.1] bg-white/70 focus:outline-hidden focus:ring-2 focus:ring-[#0071E3]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#1D1D1F] block mb-1">
                    Lead Status
                  </label>
                  <select
                    value={leadStatus}
                    onChange={(e) => setLeadStatus(e.target.value as "NEW" | "CLOSED")}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-black/[0.1] bg-white/70 font-semibold"
                  >
                    <option value="NEW">In Discussion (Lead Pipeline)</option>
                    <option value="CLOSED">Policy Closed (Completed Sale)</option>
                  </select>
                </div>

                {leadStatus === "CLOSED" && (
                  <div>
                    <label className="text-[11px] font-bold text-[#1D1D1F] block mb-1">
                      Policy Issue Date
                    </label>
                    <input
                      type="date"
                      required
                      value={leadPolicyDate}
                      onChange={(e) => setLeadPolicyDate(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-black/[0.1] bg-white/70 text-[#1D1D1F]"
                    />
                  </div>
                )}

                <div className="p-3 rounded-xl bg-[#34C759]/10 text-xs font-bold text-[#248A3D] flex justify-between">
                  <span>Commission:</span>
                  <span>₹{leadModalPlan.agent_payout_rupees.toLocaleString("en-IN")}</span>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-full text-xs font-bold bg-gradient-to-b from-[#2C2C2E] to-[#1D1D1F] text-white shadow-apple-dark-btn hover:from-[#3A3A3C] transition-all active:scale-[0.98]"
                >
                  Save Lead to Pipeline
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

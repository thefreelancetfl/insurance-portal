"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Car, 
  Bike, 
  Shield, 
  HeartPulse, 
  PiggyBank, 
  LineChart, 
  CheckCircle2, 
  TrendingUp, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight, 
  PhoneCall, 
  X, 
  LogIn, 
  UserPlus, 
  Zap, 
  ChevronDown,
  Lock,
  Award,
  Clock,
  Headphones
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useUser } from "@/lib/user-context";

export default function HomePage() {
  const { t, lang } = useLanguage();
  const { user } = useUser();

  // Calculator State
  const [calcTab, setCalcTab] = useState<"SAVINGS" | "TERM" | "VEHICLE">("SAVINGS");
  const [depositAmount, setDepositAmount] = useState<number>(50000);
  const [tenureYears, setTenureYears] = useState<number>(10);
  const [interestRate, setInterestRate] = useState<number>(8.0);

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Lead Modal State
  const [showLeadModal, setShowLeadModal] = useState<boolean>(false);
  const [leadName, setLeadName] = useState<string>("");
  const [leadPhone, setLeadPhone] = useState<string>("");
  const [leadCategory, setLeadCategory] = useState<string>("SAVINGS");
  const [leadSubmitting, setLeadSubmitting] = useState<boolean>(false);
  const [leadSubmitted, setLeadSubmitted] = useState<boolean>(false);

  // Quick categories
  const categories = [
    {
      id: "SAVINGS",
      name: t("catSavings"),
      icon: PiggyBank,
      gradient: "from-[#34C759]/20 to-[#30D158]/5",
      border: "border-[#34C759]/30",
      iconColor: "text-[#34C759]",
    },
    {
      id: "TERM",
      name: t("catTerm"),
      icon: Shield,
      gradient: "from-[#0071E3]/20 to-[#0A84FF]/5",
      border: "border-[#0071E3]/30",
      iconColor: "text-[#0071E3]",
    },
    {
      id: "HEALTH",
      name: t("catHealth"),
      icon: HeartPulse,
      gradient: "from-[#FF2D55]/20 to-[#FF375F]/5",
      border: "border-[#FF2D55]/30",
      iconColor: "text-[#FF2D55]",
    },
    {
      id: "CAR",
      name: t("catCar"),
      icon: Car,
      gradient: "from-[#FF9500]/20 to-[#FF9F0A]/5",
      border: "border-[#FF9500]/30",
      iconColor: "text-[#FF9500]",
    },
    {
      id: "BIKE",
      name: t("catBike"),
      icon: Bike,
      gradient: "from-[#AF52DE]/20 to-[#BF5AF2]/5",
      border: "border-[#AF52DE]/30",
      iconColor: "text-[#AF52DE]",
    },
    {
      id: "MUTUAL_FUND",
      name: t("catMutualFund"),
      icon: LineChart,
      gradient: "from-[#5856D6]/20 to-[#5E5CE6]/5",
      border: "border-[#5856D6]/30",
      iconColor: "text-[#5856D6]",
    },
  ];

  // Mathematical Calculation
  const totalInvested = depositAmount * tenureYears;
  let maturityValue = 0;
  let estimatedProfit = 0;

  if (calcTab === "SAVINGS") {
    const r = interestRate / 100;
    maturityValue = Math.round(depositAmount * (((Math.pow(1 + r, tenureYears) - 1) / r) * (1 + r)));
    estimatedProfit = maturityValue - totalInvested;
  } else if (calcTab === "TERM") {
    maturityValue = 10000000; // Standard 1 Crore cover
    estimatedProfit = 0;
  } else {
    maturityValue = Math.round(depositAmount * 65); // IDV Cover
    estimatedProfit = 0;
  }

  // Handle Free Consultation submit
  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName || !leadPhone) return;

    setLeadSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: leadName,
          customer_phone: leadPhone,
          category: leadCategory || calcTab,
          selected_plan_name: `Public Calculator Quote (${calcTab})`,
          premium_amount: depositAmount,
          estimated_commission: 0,
        }),
      });

      if (res.ok) {
        setLeadSubmitted(true);
        setTimeout(() => {
          setLeadSubmitted(false);
          setShowLeadModal(false);
          setLeadName("");
          setLeadPhone("");
        }, 1800);
      }
    } catch (err) {
      console.error("Lead submission error:", err);
    } finally {
      setLeadSubmitting(false);
    }
  };

  const destinationAfterLogin = user
    ? user.role === "SUPER_ADMIN"
      ? "/admin"
      : user.status === "APPROVED"
      ? "/dashboard"
      : "/pending-approval"
    : "/login";

  const faqs = [
    {
      qEn: "Are policy quotes fetched directly from authorized insurers?",
      qHi: "क्या सभी बीमा पॉलिसियां और कोट्स अधिकृत कंपनियों से हैं?",
      aEn: "Yes. All plans and rates are sourced from IRDAI-registered insurance providers (Tata AIA, HDFC Life, ICICI Lombard, Star Health) via live APIs and verified underwriting sheets.",
      aHi: "हाँ। सभी प्लान्स व दरें सीधे IRDAI-पंजीकृत कंपनियों (टाटा एआईए, एचडीएफसी, आईसीआईसीआई, स्टार हेल्थ) से लाइव API और प्रमाणित अंडरराइटिंग शीट्स के माध्यम से आती हैं।"
    },
    {
      qEn: "How does the agent commission payout work?",
      qHi: "एजेंट कमीशन और पेआउट कैसे काम करता है?",
      aEn: "Verified partner agents receive transparent slabs ranging from 12% to 35% depending on category, with real-time rupee calculations shown on every plan card.",
      aHi: "सत्यापित एजेंटों को 12% से 35% तक का पारदर्शी कमीशन स्लैब मिलता है, जिसका सटीक रुपया पेआउट हर प्लान कार्ड पर तुरंत दिखता है।"
    },
    {
      qEn: "Is maturity benefit under savings plans tax-free?",
      qHi: "क्या बचत योजनाओं का मैच्योरिटी रिटर्न कर-मुक्त (Tax-Free) होता है?",
      aEn: "Guaranteed savings plans are eligible for tax deductions under Section 80C, and maturity payouts are 100% tax-free under Section 10(10D) as per Indian income tax guidelines.",
      aHi: "गारंटीकृत बचत प्लान्स धारा 80C के तहत कर छूट के पात्र हैं और मैच्योरिटी राशि धारा 10(10D) के तहत 100% कर-मुक्त होती है।"
    },
    {
      qEn: "Can I share customized proposals with my customers on WhatsApp?",
      qHi: "क्या मैं व्हाट्सएप पर ग्राहक के साथ सीधे कोटेशन शेयर कर सकता हूँ?",
      aEn: "Yes. The dashboard includes a 1-click WhatsApp quote generator that crafts an elegant proposal with plan benefits while keeping agent internal commissions strictly private.",
      aHi: "हाँ। डैशबोर्ड में 1-क्लिक व्हाट्सएप कोट जनरेटर है, जो एजेंट कमीशन को पूरी तरह गोपनीय रखते हुए ग्राहक को सुंदर प्रस्ताव भेजता है।"
    }
  ];

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Section with Ambient Flare */}
      <section className="relative pt-12 pb-14 md:pt-20 md:pb-24 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-[#0071E3]/12 via-[#AF52DE]/10 to-transparent blur-3xl pointer-events-none rounded-full" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          {/* Zero Cost Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 border border-black/[0.06] shadow-apple-card text-xs font-semibold text-[#1D1D1F] backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-[#34C759] animate-pulse" />
            <span>{t("zeroCostBanner")}</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-[#1D1D1F] tracking-[-0.03em] max-w-4xl mx-auto leading-[1.08]">
            {t("heroTitle")}
          </h1>

          <p className="text-base sm:text-lg text-[#86868B] max-w-2xl mx-auto font-normal leading-relaxed">
            {t("heroSubtitle")}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-3">
            <a
              href="#calculators"
              className="px-6 py-3 rounded-full text-sm font-semibold bg-gradient-to-b from-[#0077ED] to-[#0071E3] hover:from-[#0082FB] hover:to-[#0077ED] text-white shadow-apple-btn transition-all flex items-center gap-2 active:scale-[0.98]"
            >
              <span>{t("heroCtaCalculate")}</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <Link
              href={destinationAfterLogin}
              className="px-6 py-3 rounded-full text-sm font-semibold bg-gradient-to-b from-[#2C2C2E] to-[#1D1D1F] hover:from-[#3A3A3C] hover:to-[#2C2C2E] text-white shadow-apple-dark-btn transition-all flex items-center gap-2 active:scale-[0.98]"
            >
              <LogIn className="w-4 h-4 text-white/80" />
              <span>{user ? t("dashboard") : lang === "hi" ? "एजेंट / एडमिन लॉगिन" : "Partner / Admin Login"}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Apple Dark Glassmorphic Partner Access Card */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl apple-glass-dark p-6 sm:p-10 text-white shadow-apple-pop overflow-hidden specular-top group">
          <div className="absolute -right-20 -top-20 w-80 h-80 bg-gradient-to-br from-[#0071E3]/30 via-[#34C759]/20 to-transparent blur-2xl rounded-full pointer-events-none" />
          <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-gradient-to-tr from-[#AF52DE]/25 to-transparent blur-2xl rounded-full pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[11px] font-bold text-[#0077ED] uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5 text-[#34C759]" />
                <span>{lang === "hi" ? "आधिकारिक पार्टनर पोर्टल" : "Authorized Partner Network"}</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {lang === "hi" ? "आंतरिक कमीशन दरें व तुलना देखने के लिए लॉगिन करें" : "Access Internal Commissions & Live Quotes"}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
                {lang === "hi"
                  ? "35% तक का उच्चतम कमीशन स्लैब, 21+ सत्यापित प्लान्स और 1-क्लिक WhatsApp कोटेशन जनरेटर केवल अधिकृत पार्टनर्स के लिए उपलब्ध हैं।"
                  : "Unlock up to 35% commission payouts, multi-provider API comparisons, and one-click WhatsApp client quotes."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/login"
                className="px-5 py-2.5 rounded-full text-xs font-bold bg-white text-[#1D1D1F] hover:bg-slate-100 shadow-[0_2px_8px_rgba(255,255,255,0.3)] transition-all flex items-center gap-1.5 active:scale-[0.98]"
              >
                <LogIn className="w-4 h-4 text-[#0071E3]" />
                <span>{lang === "hi" ? "पार्टनर लॉगिन" : "Partner Sign In"}</span>
              </Link>

              <Link
                href="/signup"
                className="px-5 py-2.5 rounded-full text-xs font-bold bg-gradient-to-b from-[#0077ED] to-[#0071E3] hover:from-[#0082FB] hover:to-[#0077ED] text-white shadow-apple-btn transition-all flex items-center gap-1.5 active:scale-[0.98]"
              >
                <UserPlus className="w-4 h-4" />
                <span>{lang === "hi" ? "नया एजेंट पंजीकरण" : "New Agent Register"}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Category Pills */}
      <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1D1D1F] tracking-tight">
            {t("categories")}
          </h2>
          <p className="text-xs text-[#86868B] mt-1">
            {lang === "hi" ? "सत्यापित बीमा श्रेणियों को एक्सप्लोर करें" : "Explore verified insurance segments"}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.id}
                href={`/dashboard?category=${cat.id}`}
                className="apple-glass-card p-4 rounded-3xl hover:shadow-apple-float transition-all flex flex-col items-center text-center gap-3 group border border-white/80 hover:-translate-y-1 specular-top"
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${cat.gradient} flex items-center justify-center border ${cat.border} shadow-[0_2px_8px_rgba(0,0,0,0.03)] group-hover:scale-110 transition-transform`}>
                  <Icon className={`w-7 h-7 ${cat.iconColor}`} />
                </div>
                <span className="text-xs font-bold text-[#1D1D1F] tracking-tight">
                  {cat.name}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Smart Interactive Calculator */}
      <section id="calculators" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-20">
        <div className="apple-glass-card rounded-4xl shadow-apple-float border border-white/90 overflow-hidden specular-top">
          {/* Header & Mac Segmented Switcher */}
          <div className="p-6 sm:p-8 border-b border-black/[0.05] bg-white/40 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0071E3] mb-1">
                <Zap className="w-3.5 h-3.5" />
                <span>{lang === "hi" ? "इंटरैक्टिव कैलकुलेटर" : "Interactive Estimator"}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1D1D1F] tracking-tight">
                {t("calcTitle")}
              </h2>
              <p className="text-xs text-[#86868B] mt-0.5">
                {t("calcSubtitle")}
              </p>
            </div>

            <div className="inline-flex p-1 bg-black/[0.05] rounded-full border border-black/[0.04] backdrop-blur-md">
              <button
                onClick={() => {
                  setCalcTab("SAVINGS");
                  setDepositAmount(50000);
                  setTenureYears(10);
                  setInterestRate(8.0);
                }}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  calcTab === "SAVINGS"
                    ? "bg-white text-[#1D1D1F] shadow-[0_2px_6px_rgba(0,0,0,0.08)]"
                    : "text-[#86868B] hover:text-[#1D1D1F]"
                }`}
              >
                {t("tabSavings")}
              </button>
              <button
                onClick={() => {
                  setCalcTab("TERM");
                  setDepositAmount(15000);
                  setTenureYears(30);
                  setInterestRate(0);
                }}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  calcTab === "TERM"
                    ? "bg-white text-[#1D1D1F] shadow-[0_2px_6px_rgba(0,0,0,0.08)]"
                    : "text-[#86868B] hover:text-[#1D1D1F]"
                }`}
              >
                {t("tabTerm")}
              </button>
              <button
                onClick={() => {
                  setCalcTab("VEHICLE");
                  setDepositAmount(10500);
                  setTenureYears(1);
                  setInterestRate(0);
                }}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  calcTab === "VEHICLE"
                    ? "bg-white text-[#1D1D1F] shadow-[0_2px_6px_rgba(0,0,0,0.08)]"
                    : "text-[#86868B] hover:text-[#1D1D1F]"
                }`}
              >
                {t("tabVehicle")}
              </button>
            </div>
          </div>

          {/* Calculator Body */}
          <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 space-y-6 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="flex justify-between items-center text-xs font-bold text-[#1D1D1F]">
                  <span>{t("depositAmount")}</span>
                  <span className="text-[#0071E3] text-sm font-extrabold bg-[#0071E3]/10 px-3 py-1 rounded-full border border-[#0071E3]/20 shadow-xs">
                    ₹{depositAmount.toLocaleString("en-IN")}
                  </span>
                </div>
                <input
                  type="range"
                  min={calcTab === "SAVINGS" ? 10000 : calcTab === "TERM" ? 5000 : 1500}
                  max={calcTab === "SAVINGS" ? 500000 : calcTab === "TERM" ? 100000 : 50000}
                  step={calcTab === "SAVINGS" ? 5000 : 1000}
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(Number(e.target.value))}
                  className="w-full h-2 bg-black/[0.08] rounded-lg appearance-none cursor-pointer accent-[#0071E3]"
                />
              </div>

              {calcTab !== "VEHICLE" && (
                <div className="space-y-2.5">
                  <div className="flex justify-between items-center text-xs font-bold text-[#1D1D1F]">
                    <span>{t("tenureYears")}</span>
                    <span className="text-[#0071E3] text-sm font-extrabold bg-[#0071E3]/10 px-3 py-1 rounded-full border border-[#0071E3]/20 shadow-xs">
                      {tenureYears} {t("yearsUnit")}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={calcTab === "SAVINGS" ? 5 : 10}
                    max={calcTab === "SAVINGS" ? 25 : 40}
                    step={1}
                    value={tenureYears}
                    onChange={(e) => setTenureYears(Number(e.target.value))}
                    className="w-full h-2 bg-black/[0.08] rounded-lg appearance-none cursor-pointer accent-[#0071E3]"
                  />
                </div>
              )}

              {calcTab === "SAVINGS" && (
                <div className="space-y-2.5">
                  <div className="flex justify-between items-center text-xs font-bold text-[#1D1D1F]">
                    <span>{t("expectedRate")}</span>
                    <span className="text-[#34C759] text-sm font-extrabold bg-[#34C759]/10 px-3 py-1 rounded-full border border-[#34C759]/20 shadow-xs">
                      {interestRate.toFixed(1)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={5.0}
                    max={12.0}
                    step={0.1}
                    value={interestRate}
                    onChange={(e) => setInterestRate(Number(e.target.value))}
                    className="w-full h-2 bg-black/[0.08] rounded-lg appearance-none cursor-pointer accent-[#34C759]"
                  />
                </div>
              )}

              <div className="pt-2 grid grid-cols-2 gap-2.5 text-xs text-[#86868B]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#34C759] shrink-0" />
                  <span>{t("bulletTaxFree")}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#34C759] shrink-0" />
                  <span>{t("bulletClaimRatio")}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#34C759] shrink-0" />
                  <span>{t("bulletDigitalDelivery")}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#34C759] shrink-0" />
                  <span>{t("bulletZeroFees")}</span>
                </div>
              </div>
            </div>

            {/* Output Tile */}
            <div className="lg:col-span-5 bg-gradient-to-br from-[#1D1D1F] to-[#2C2C2E] text-white rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-apple-pop relative overflow-hidden group">
              <div className="absolute -top-12 -right-12 w-44 h-44 bg-[#0071E3]/30 rounded-full blur-2xl group-hover:bg-[#0071E3]/40 transition-colors pointer-events-none" />

              <div className="space-y-4 relative z-10">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                  {calcTab === "SAVINGS" ? t("maturityValue") : calcTab === "TERM" ? t("termSumAssured") : t("motorIdv")}
                </span>
                <div className="text-3xl sm:text-4xl font-black tracking-tight text-white flex items-baseline gap-1">
                  <span className="text-xl sm:text-2xl font-bold text-[#0077ED]">₹</span>
                  <span>{maturityValue.toLocaleString("en-IN")}</span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-white/10 text-xs">
                  <div>
                    <span className="text-slate-400 block font-medium">
                      {calcTab === "SAVINGS" ? t("totalInvested") : lang === "hi" ? "वार्षिक प्रीमियम" : "Annual Premium"}
                    </span>
                    <span className="text-white font-bold text-sm">
                      ₹{(calcTab === "SAVINGS" ? totalInvested : depositAmount).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">
                      {calcTab === "SAVINGS"
                        ? t("estimatedGain")
                        : calcTab === "TERM"
                        ? (lang === "hi" ? "80C कर छूट" : "Tax Benefit (80C)")
                        : (lang === "hi" ? "कैशलेस गैरेज" : "Cashless Garages")}
                    </span>
                    <span className="text-[#34C759] font-black text-sm">
                      {calcTab === "SAVINGS"
                        ? `+₹${estimatedProfit.toLocaleString("en-IN")}`
                        : calcTab === "TERM"
                        ? (lang === "hi" ? "100% कर-मुक्त" : "100% Tax Free")
                        : (lang === "hi" ? "9,500+ गैरेज" : "9,500+ Garages")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-6 relative z-10">
                <button
                  onClick={() => setShowLeadModal(true)}
                  className="w-full py-3.5 rounded-full text-xs font-bold bg-gradient-to-b from-[#0077ED] to-[#0071E3] hover:from-[#0082FB] hover:to-[#0077ED] text-white shadow-apple-btn transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>{t("getQuoteBtn")}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Apple Trust Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="apple-glass-card p-5 rounded-3xl shadow-apple-card space-y-2 specular-top">
            <div className="w-10 h-10 rounded-2xl bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center border border-[#0071E3]/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-extrabold text-[#1D1D1F]">{t("trustIrdaiTitle")}</h4>
            <p className="text-[11px] text-[#86868B] leading-relaxed">{t("trustIrdaiDesc")}</p>
          </div>

          <div className="apple-glass-card p-5 rounded-3xl shadow-apple-card space-y-2 specular-top">
            <div className="w-10 h-10 rounded-2xl bg-[#34C759]/10 text-[#34C759] flex items-center justify-center border border-[#34C759]/20">
              <Award className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-extrabold text-[#1D1D1F]">{t("trustChargesTitle")}</h4>
            <p className="text-[11px] text-[#86868B] leading-relaxed">{t("trustChargesDesc")}</p>
          </div>

          <div className="apple-glass-card p-5 rounded-3xl shadow-apple-card space-y-2 specular-top">
            <div className="w-10 h-10 rounded-2xl bg-[#AF52DE]/10 text-[#AF52DE] flex items-center justify-center border border-[#AF52DE]/20">
              <Clock className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-extrabold text-[#1D1D1F]">{t("trustDeliveryTitle")}</h4>
            <p className="text-[11px] text-[#86868B] leading-relaxed">{t("trustDeliveryDesc")}</p>
          </div>

          <div className="apple-glass-card p-5 rounded-3xl shadow-apple-card space-y-2 specular-top">
            <div className="w-10 h-10 rounded-2xl bg-[#FF9500]/10 text-[#FF9500] flex items-center justify-center border border-[#FF9500]/20">
              <Headphones className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-extrabold text-[#1D1D1F]">{t("trustAdvisorTitle")}</h4>
            <p className="text-[11px] text-[#86868B] leading-relaxed">{t("trustAdvisorDesc")}</p>
          </div>
        </div>
      </section>

      {/* World-Class FAQ Accordion */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1D1D1F] tracking-tight">
            {lang === "hi" ? "अक्सर पूछे जाने वाले सवाल" : "Frequently Asked Questions"}
          </h2>
          <p className="text-xs text-[#86868B] mt-1">
            {lang === "hi" ? "आपके मुख्य बीमा प्रश्नों के स्पष्ट उत्तर" : "Clear answers to your key insurance queries"}
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div 
                key={idx}
                className="apple-glass-card rounded-2xl border border-white/90 shadow-apple-card overflow-hidden transition-all specular-top"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-[#1D1D1F] hover:bg-black/[0.02] transition-colors"
                >
                  <span>{lang === "hi" ? faq.qHi : faq.qEn}</span>
                  <ChevronDown className={`w-4 h-4 text-[#86868B] shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180 text-[#0071E3]" : ""}`} />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-1 text-xs text-[#86868B] leading-relaxed border-t border-black/[0.04]">
                    {lang === "hi" ? faq.aHi : faq.aEn}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Free Callback Modal */}
      {showLeadModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-md flex items-center justify-center p-4">
          <div className="apple-glass-card rounded-3xl max-w-sm w-full p-6 shadow-apple-pop border border-white/90 relative animate-in fade-in zoom-in-95 specular-top">
            <button
              onClick={() => setShowLeadModal(false)}
              className="absolute top-4 right-4 text-[#86868B] hover:text-[#1D1D1F] p-1 rounded-full hover:bg-black/[0.05]"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-extrabold text-[#1D1D1F] mb-1 tracking-tight">
              {t("leadModalTitle")}
            </h3>
            <p className="text-xs text-[#86868B] mb-4">
              Estimated: ₹{maturityValue.toLocaleString("en-IN")}
            </p>

            {leadSubmitted ? (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-[#34C759] mx-auto" />
                <p className="text-xs font-bold text-[#1D1D1F]">
                  {t("leadSuccess")}
                </p>
                <button
                  type="button"
                  onClick={() => setShowLeadModal(false)}
                  className="px-4 py-1.5 rounded-full text-xs font-bold bg-black/[0.05] hover:bg-black/[0.1] text-[#1D1D1F]"
                >
                  {lang === "hi" ? "बंद करें" : "Close"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleLeadSubmit} className="space-y-3.5">
                <div>
                  <label className="text-[11px] font-bold text-[#1D1D1F] block mb-1">
                    {t("leadNameLabel")}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Rahul Sharma"
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-black/[0.1] bg-white/70 focus:outline-hidden focus:ring-2 focus:ring-[#0071E3]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#1D1D1F] block mb-1">
                    {t("leadPhoneLabel")}
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={leadPhone}
                    onChange={(e) => setLeadPhone(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-black/[0.1] bg-white/70 focus:outline-hidden focus:ring-2 focus:ring-[#0071E3]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#1D1D1F] block mb-1">
                    {lang === "hi" ? "बीमा श्रेणी" : "Insurance Category"}
                  </label>
                  <select
                    value={leadCategory}
                    onChange={(e) => setLeadCategory(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-black/[0.1] bg-white/70 font-semibold"
                  >
                    <option value="SAVINGS">Savings & Maturity</option>
                    <option value="TERM">Term Life Insurance</option>
                    <option value="HEALTH">Health Insurance</option>
                    <option value="CAR">Car Insurance</option>
                    <option value="BIKE">Two-Wheeler Insurance</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={leadSubmitting}
                  className="w-full py-2.5 rounded-full text-xs font-bold bg-gradient-to-b from-[#0077ED] to-[#0071E3] hover:from-[#0082FB] hover:to-[#0077ED] text-white shadow-apple-btn transition-all disabled:opacity-50 mt-2 active:scale-[0.98]"
                >
                  {leadSubmitting ? "Submitting..." : t("submitLeadBtn")}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

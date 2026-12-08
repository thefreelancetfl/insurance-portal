"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Language = "en" | "hi";

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Brand & Nav
    brand: "BimaPortal",
    tagline: "Smart Insurance",
    home: "Home",
    calculators: "Calculators",
    categories: "Categories",
    compare: "Compare",
    dashboard: "Dashboard",
    admin: "Admin",
    adminConsole: "Admin Console",
    agentWorkspace: "My Workspace",
    agentCatalog: "Agent Catalog",
    publicSite: "Public Site",
    verificationStatus: "Status",
    login: "Sign In",
    signup: "Register",
    logout: "Sign Out",
    myAccount: "Account",
    languageToggle: "हिंदी",

    // Banner & Hero
    zeroCostBanner: "100% Free Platform • Zero Cost Portal",
    heroTitle: "Smart Insurance & Guaranteed Returns",
    heroSubtitle: "Compare verified plans, calculate exact returns, and earn industry-leading commissions.",
    heroCtaCalculate: "Calculate Returns",
    heroCtaAdvisor: "Partner Portal",

    // Categories
    catAll: "All Plans",
    catCar: "Car Insurance",
    catBike: "Bike Insurance",
    catTerm: "Term Life",
    catHealth: "Health Insurance",
    catSavings: "Savings & Return",
    catMutualFund: "Mutual Funds",

    // Calculator
    calcTitle: "Smart Return Calculator",
    calcSubtitle: "Instant estimate",
    tabSavings: "Savings & Maturity",
    tabTerm: "Term Cover",
    tabVehicle: "Car & Bike",
    depositAmount: "Investment Amount",
    tenureYears: "Tenure (Years)",
    expectedRate: "Expected Return (%)",
    totalInvested: "Total Invested",
    estimatedGain: "Estimated Profit",
    maturityValue: "Maturity Value",
    termSumAssured: "Life Cover (Sum Assured)",
    motorIdv: "Insured Declared Value (IDV)",
    getQuoteBtn: "Get Callback",
    yearsUnit: "Yrs",
    rupeeUnit: "₹",
    bulletTaxFree: "100% Tax Free Maturity",
    bulletClaimRatio: "99%+ Claim Ratio",
    bulletDigitalDelivery: "Instant Digital Delivery",
    bulletZeroFees: "Zero Advisory Fees",

    // Trust Badges
    trustIrdaiTitle: "IRDAI Registered",
    trustIrdaiDesc: "Quotes directly from regulated insurers with verified settlement track record.",
    trustChargesTitle: "Zero Hidden Charges",
    trustChargesDesc: "100% transparent policy payouts and guaranteed maturity values.",
    trustDeliveryTitle: "Instant Delivery",
    trustDeliveryDesc: "Paperless processing with immediate digital policy issuance via WhatsApp.",
    trustAdvisorTitle: "Dedicated Advisor",
    trustAdvisorDesc: "Free claims assistance desk and priority support round the clock.",

    // Lead Form Modal
    leadModalTitle: "Free Expert Callback",
    leadNameLabel: "Full Name",
    leadPhoneLabel: "Phone Number",
    submitLeadBtn: "Request Call",
    leadSuccess: "Request Sent! Advisor will call soon.",

    // Plan Card & Comparison
    csrBadge: "Claim Ratio",
    payoutBadge: "Agent Payout",
    commissionRate: "Commission",
    customerPremium: "Premium",
    customerBenefit: "Maturity Cover",
    sourceLive: "Live API",
    sourceVerified: "Verified Sheet",
    shareWhatsApp: "WhatsApp Quote",
    compareSelect: "Compare",
    saveLead: "Save Lead",

    // Filter Bar & Sort
    filterCategory: "Category",
    filterSource: "Source",
    filterBudget: "Max Budget",
    sortHighestComm: "🔥 Top Commission",
    sortHighestReturn: "📈 Highest Return",
    sortLowestPremium: "💰 Lowest Premium",

    // Auth
    loginTitle: "Sign In",
    signupTitle: "Agent Registration",
    emailPlaceholder: "Email address",
    passwordPlaceholder: "Password",
    namePlaceholder: "Full Name",
    phonePlaceholder: "Mobile Number",
    cityPlaceholder: "City",
    quickDemoTitle: "1-Click Demo Login",
    loginAdmin: "Admin",
    loginApproved: "Approved Agent",
    loginPending: "Pending Agent",
    noAccount: "Don't have an account?",
    haveAccount: "Already registered?",
    pendingTitle: "Verification In Progress",
    pendingDesc: "Your partner account is pending admin approval. Internal commission rates will unlock once verified.",

    // Admin
    tabAgents: "Agent Approvals",
    tabExcel: "Excel Upload",
    tabApis: "API Connectors",
    tabLeads: "Lead Pipeline",
    approveBtn: "Approve",
    rejectBtn: "Reject",
    uploadBtn: "Upload Excel",
    downloadTemplate: "Download Sample Template",
  },
  hi: {
    // Brand & Nav
    brand: "बीमा पोर्टल",
    tagline: "स्मार्ट बीमा",
    home: "होम",
    calculators: "कैलकुलेटर",
    categories: "श्रेणियां",
    compare: "तुलना",
    dashboard: "डैशबोर्ड",
    admin: "एडमिन",
    adminConsole: "एडमिन कंसोल",
    agentWorkspace: "मेरा कार्यक्षेत्र",
    agentCatalog: "एजेंट कैटलॉग",
    publicSite: "पब्लिक साइट",
    verificationStatus: "स्थिति",
    login: "लॉग इन",
    signup: "पंजीकरण",
    logout: "लॉग आउट",
    myAccount: "खाता",
    languageToggle: "English",

    // Banner & Hero
    zeroCostBanner: "100% निःशुल्क प्लेटफॉर्म • ₹0 पोर्टल खर्च",
    heroTitle: "स्मार्ट बीमा व सुनिश्चित रिटर्न",
    heroSubtitle: "सत्यापित पॉलिसियों की तुलना करें, सटीक रिटर्न जानें और सर्वोत्तम कमीशन पाएं।",
    heroCtaCalculate: "रिटर्न कैलकुलेट करें",
    heroCtaAdvisor: "पार्टनर पोर्टल",

    // Categories
    catAll: "सभी योजनाएं",
    catCar: "कार बीमा",
    catBike: "बाइक बीमा",
    catTerm: "टर्म लाइफ",
    catHealth: "स्वास्थ्य बीमा",
    catSavings: "बचत व रिटर्न",
    catMutualFund: "म्यूचुअल फंड",

    // Calculator
    calcTitle: "स्मार्ट रिटर्न कैलकुलेटर",
    calcSubtitle: "सटीक अनुमान",
    tabSavings: "बचत व मैच्योरिटी",
    tabTerm: "टर्म कवर",
    tabVehicle: "कार व बाइक",
    depositAmount: "वार्षिक निवेश राशि",
    tenureYears: "अवधि (वर्ष)",
    expectedRate: "अपेक्षित रिटर्न (%)",
    totalInvested: "कुल निवेश",
    estimatedGain: "अनुमानित लाभ",
    maturityValue: "मैच्योरिटी मूल्य",
    termSumAssured: "कुल जीवन सुरक्षा कवर",
    motorIdv: "वाहन बीमा मूल्य (IDV)",
    getQuoteBtn: "कॉल बैक पाएं",
    yearsUnit: "वर्ष",
    rupeeUnit: "₹",
    bulletTaxFree: "100% कर-मुक्त रिटर्न (धारा 10(10D))",
    bulletClaimRatio: "99%+ क्लेम सेटलमेंट दर",
    bulletDigitalDelivery: "तुरंत डिजिटल पॉलिसी",
    bulletZeroFees: "₹0 कंसल्टेंसी व एडवाइजरी शुल्क",

    // Trust Badges
    trustIrdaiTitle: "IRDAI अधिकृत",
    trustIrdaiDesc: "IRDAI-पंजीकृत बीमा कंपनियों से प्रमाणित कोट्स और पारदर्शी रिकॉर्ड।",
    trustChargesTitle: "शून्य छिपा शुल्क",
    trustChargesDesc: "100% पारदर्शी पेआउट और गारंटीकृत मैच्योरिटी रिटर्न।",
    trustDeliveryTitle: "त्वरित डिजिटल डिलीवरी",
    trustDeliveryDesc: "व्हाट्सएप व ईमेल पर तत्काल डिजिटल पॉलिसी जारी।",
    trustAdvisorTitle: "समर्पित क्लेम डेस्क",
    trustAdvisorDesc: "24x7 निःशुल्क क्लेम सहायता और पर्सनल एडवाइजर।",

    // Lead Form Modal
    leadModalTitle: "निःशुल्क विशेषज्ञ सलाह",
    leadNameLabel: "पूरा नाम",
    leadPhoneLabel: "मोबाइल नंबर",
    submitLeadBtn: "कॉल का अनुरोध करें",
    leadSuccess: "अनुरोध प्राप्त! सलाहकार जल्द संपर्क करेंगे।",

    // Plan Card & Comparison
    csrBadge: "क्लेम अनुपात",
    payoutBadge: "एजेंट पेआउट",
    commissionRate: "कमीशन",
    customerPremium: "प्रीमियम",
    customerBenefit: "मैच्योरिटी कवर",
    sourceLive: "लाइव API",
    sourceVerified: "सत्यापित शीट",
    shareWhatsApp: "व्हाट्सएप कोट",
    compareSelect: "तुलना करें",
    saveLead: "लीड सुरक्षित करें",

    // Filter Bar & Sort
    filterCategory: "श्रेणी",
    filterSource: "स्रोत",
    filterBudget: "अधिकतम बजट",
    sortHighestComm: "🔥 अधिकतम कमीशन",
    sortHighestReturn: "📈 अधिकतम रिटर्न",
    sortLowestPremium: "💰 न्यूनतम प्रीमियम",

    // Auth
    loginTitle: "लॉग इन",
    signupTitle: "एजेंट पंजीकरण",
    emailPlaceholder: "ईमेल पता",
    passwordPlaceholder: "पासवर्ड",
    namePlaceholder: "पूरा नाम",
    phonePlaceholder: "मोबाइल नंबर",
    cityPlaceholder: "शहर",
    quickDemoTitle: "1-क्लिक डेमो लॉगिन",
    loginAdmin: "एडमिन",
    loginApproved: "स्वीकृत एजेंट",
    loginPending: "लंबित एजेंट",
    noAccount: "खाता नहीं है?",
    haveAccount: "पहले से पंजीकृत हैं?",
    pendingTitle: "सत्यापन प्रगति पर है",
    pendingDesc: "आपका एजेंट खाता व्यवस्थापक की मंजूरी के लिए लंबित है। सत्यापन के बाद कमीशन दरें अनलॉक हो जाएंगी।",

    // Admin
    tabAgents: "एजेंट सत्यापन",
    tabExcel: "टैरिफ प्लान्स",
    tabApis: "API गेटवे",
    tabLeads: "लीड्स व असाइनमेंट",
    approveBtn: "स्वीकृत करें",
    rejectBtn: "अस्वीकार करें",
    uploadBtn: "एक्सेल अपलोड करें",
    downloadTemplate: "सैंपल टेम्प्लेट डाउनलोड करें",
  },
};

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLanguage: () => void;
  toggleLang: () => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>("en");

  useEffect(() => {
    const saved = localStorage.getItem("bima_lang") as Language | null;
    if (saved && (saved === "en" || saved === "hi")) {
      setLangState(saved);
    }
  }, []);

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem("bima_lang", newLang);
  };

  const toggleLanguage = () => {
    setLang(lang === "en" ? "hi" : "en");
  };

  const t = (key: string): string => {
    const dict = translations[lang] || translations.en;
    return dict[key] || translations.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLanguage, toggleLang: toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
};

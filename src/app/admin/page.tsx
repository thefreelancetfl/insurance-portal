"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { 
  Users, 
  FileSpreadsheet, 
  PlugZap, 
  ListOrdered, 
  CheckCircle, 
  XCircle, 
  Upload, 
  Download, 
  Trash2, 
  Plus, 
  ShieldAlert, 
  Check, 
  AlertCircle,
  TrendingUp,
  Award,
  Phone,
  MessageCircle,
  UserCheck,
  Search,
  Filter,
  DollarSign,
  Clock,
  MapPin,
  Camera
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useUser } from "@/lib/user-context";

export default function AdminPage() {
  const { t, lang } = useLanguage();
  const { user, loading: userLoading } = useUser();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"AGENTS" | "SALES" | "LEADS" | "EXCEL" | "APIS" | "ATTENDANCE">("SALES");

  // Tab 1: Agents
  const [agents, setAgents] = useState<any[]>([]);
  const [agentsLoading, setAgentsLoading] = useState(false);

  // Tab 2: Sales & Tab 3: Leads
  const [leads, setLeads] = useState<any[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [leadFilter, setLeadFilter] = useState<"ALL" | "UNASSIGNED" | "CONTACTED" | "CLOSED">("ALL");
  const [assigningLeadId, setAssigningLeadId] = useState<string | null>(null);

  // Tab 4: Plans & Excel
  const [plans, setPlans] = useState<any[]>([]);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);

  // Tab 5: API Connectors
  const [connectors, setConnectors] = useState<any[]>([]);
  const [newCompany, setNewCompany] = useState("");
  const [newCategory, setNewCategory] = useState("CAR");
  const [newEndpoint, setNewEndpoint] = useState("");
  const [newBaseComm, setNewBaseComm] = useState("15");
  const [newBonusComm, setNewBonusComm] = useState("3");
  const [newClaimRatio, setNewClaimRatio] = useState("98.5");
  const [addingConn, setAddingConn] = useState(false);

  // RBAC Access Check
  useEffect(() => {
    if (!userLoading) {
      if (!user) {
        router.push("/login");
      } else if (user.role !== "SUPER_ADMIN") {
        router.push("/dashboard");
      }
    }
  }, [user, userLoading, router]);

  // Load Agents
  const loadAgents = async () => {
    setAgentsLoading(true);
    try {
      const res = await fetch("/api/admin/agents");
      const data = await res.json();
      if (res.ok) setAgents(data.agents || []);
    } catch (e) {
      console.error(e);
    } finally {
      setAgentsLoading(false);
    }
  };

  // Update Agent Status
  const updateAgentStatus = async (userId: string, status: "APPROVED" | "REJECTED" | "PENDING") => {
    try {
      const res = await fetch("/api/admin/agents", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, status }),
      });
      if (res.ok) {
        setAgents((prev) =>
          prev.map((a) => (a.id === userId ? { ...a, status } : a))
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Load Leads & Sales
  const loadLeads = async () => {
    setLeadsLoading(true);
    try {
      const res = await fetch("/api/leads");
      const data = await res.json();
      if (res.ok) setLeads(data.leads || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLeadsLoading(false);
    }
  };

  // Assign Agent to Customer Lead
  const handleAssignAgent = async (leadId: string, agentId: string) => {
    setAssigningLeadId(leadId);
    try {
      const res = await fetch("/api/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead_id: leadId, agent_id: agentId || null }),
      });
      if (res.ok) {
        const selectedAgent = agents.find((a) => a.id === agentId);
        setLeads((prev) =>
          prev.map((l) =>
            l.id === leadId
              ? {
                  ...l,
                  agent_id: agentId || null,
                  agent_name: selectedAgent ? selectedAgent.name : null,
                  agent_email: selectedAgent ? selectedAgent.email : null,
                  agent_phone: selectedAgent ? selectedAgent.phone : null,
                }
              : l
          )
        );
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAssigningLeadId(null);
    }
  };

  // Update Lead Status (e.g. mark CLOSED / Sold)
  const handleUpdateLeadStatus = async (leadId: string, status: string) => {
    try {
      const res = await fetch("/api/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead_id: leadId, status }),
      });
      if (res.ok) {
        setLeads((prev) =>
          prev.map((l) => (l.id === leadId ? { ...l, status } : l))
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Load Plans
  const loadPlans = async () => {
    try {
      const res = await fetch("/api/admin/upload-excel");
      const data = await res.json();
      if (res.ok) setPlans(data.plans || []);
    } catch (e) {
      console.error(e);
    }
  };

  // Delete Plan
  const deletePlan = async (id: string) => {
    if (!confirm("Are you sure you want to delete this plan?")) return;
    try {
      const res = await fetch(`/api/admin/upload-excel?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setPlans((prev) => prev.filter((p) => p.id !== id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Handle Excel Upload
  const handleExcelUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) return;
    setUploading(true);
    setUploadMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", uploadFile);
      const res = await fetch("/api/admin/upload-excel", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (res.ok) {
        setUploadMsg(data.message || "Plans imported successfully!");
        setUploadFile(null);
        loadPlans();
      } else {
        setUploadMsg(data.error || "Upload failed");
      }
    } catch (err: any) {
      setUploadMsg(err.message || "Failed to upload file");
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadTemplate = () => {
    const link = document.createElement("a");
    link.href = "/api/admin/upload-excel?action=template";
    link.download = "insurance_plans_template.xlsx";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Load Connectors
  const loadConnectors = async () => {
    try {
      const res = await fetch("/api/admin/api-connectors");
      const data = await res.json();
      if (res.ok) setConnectors(data.connectors || []);
    } catch (e) {
      console.error(e);
    }
  };

  // Add Connector
  const handleAddConnector = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompany || !newEndpoint) return;
    setAddingConn(true);
    try {
      const res = await fetch("/api/admin/api-connectors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company_name: newCompany,
          category: newCategory,
          api_endpoint: newEndpoint,
          base_commission_percent: newBaseComm,
          bonus_incentive_percent: newBonusComm,
          claim_settlement_ratio: newClaimRatio,
        }),
      });
      if (res.ok) {
        setNewCompany("");
        setNewEndpoint("");
        setNewBaseComm("15");
        setNewBonusComm("3");
        setNewClaimRatio("98.5");
        setNewCategory("CAR");
        loadConnectors();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAddingConn(false);
    }
  };

  const toggleConnectorActive = async (id: string, currentStatus: boolean) => {
    try {
      const res = await fetch("/api/admin/api-connectors", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, is_active: !currentStatus }),
      });
      if (res.ok) {
        setConnectors((prev) =>
          prev.map((c) => (c.id === id ? { ...c, is_active: !currentStatus } : c))
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const deleteConnector = async (id: string) => {
    if (!confirm("Delete this connector?")) return;
    try {
      const res = await fetch(`/api/admin/api-connectors?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setConnectors((prev) => prev.filter((c) => c.id !== id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Tab 6: Attendance & Branches
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [attLoading, setAttLoading] = useState(false);
  const [purgeMsg, setPurgeMsg] = useState<string | null>(null);
  const [previewSelfie, setPreviewSelfie] = useState<string | null>(null);
  const [selectedBranchId, setSelectedBranchId] = useState("branch_hq_01");
  const [branchLat, setBranchLat] = useState("");
  const [branchLng, setBranchLng] = useState("");
  const [branchRadius, setBranchRadius] = useState("120");
  const [branchMsg, setBranchMsg] = useState<string | null>(null);

  const loadAttendance = async () => {
    setAttLoading(true);
    try {
      const res = await fetch("/api/attendance");
      const data = await res.json();
      if (res.ok) {
        setAttendanceRecords(data.records || []);
        setBranches(data.branches || []);
        const b = (data.branches || []).find((x: any) => x.id === selectedBranchId) || data.branches?.[0];
        if (b) {
          setSelectedBranchId(b.id);
          setBranchLat(String(b.latitude));
          setBranchLng(String(b.longitude));
          setBranchRadius(String(b.radius_meters || 120));
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAttLoading(false);
    }
  };

  const handleAttendanceDecision = async (id: string, status: "approved" | "rejected") => {
    try {
      const res = await fetch("/api/attendance", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        const data = await res.json();
        setAttendanceRecords((prev) => prev.map((r) => (r.id === id ? data.record : r)));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handlePurgeSelfies = async () => {
    setPurgeMsg(null);
    try {
      const res = await fetch("/api/attendance/purge", { method: "POST" });
      const data = await res.json();
      if (res.ok) setPurgeMsg(data.message);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    setBranchMsg(null);
    try {
      const res = await fetch("/api/admin/branches", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedBranchId,
          latitude: Number(branchLat),
          longitude: Number(branchLng),
          radius_meters: Number(branchRadius) || 120,
        }),
      });
      if (res.ok) {
        setBranchMsg("Branch GPS updated!");
        loadAttendance();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fillCurrentGPS = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setBranchLat(pos.coords.latitude.toFixed(6));
      setBranchLng(pos.coords.longitude.toFixed(6));
    });
  };

  // Initial load
  useEffect(() => {
    if (user?.role === "SUPER_ADMIN") {
      loadAgents();
      loadLeads();
      if (activeTab === "EXCEL") loadPlans();
      if (activeTab === "APIS") loadConnectors();
      if (activeTab === "ATTENDANCE") loadAttendance();
    }
  }, [user, activeTab]);

  // Approved Agents list for Assignment dropdown
  const approvedAgents = useMemo(() => {
    return agents.filter((a) => a.status === "APPROVED");
  }, [agents]);

  // Sales Analytics (Closed Deals & Agent Leaderboard)
  const salesAnalytics = useMemo(() => {
    const closedLeads = leads.filter((l) => l.status === "CLOSED");
    let totalGrossPremium = 0;
    let totalCommissionDisbursed = 0;

    const agentMap: Record<string, {
      name: string;
      email: string;
      phone: string;
      closedCount: number;
      totalPremium: number;
      totalCommission: number;
    }> = {};

    closedLeads.forEach((l) => {
      const prem = Number(l.premium_amount) || 0;
      const comm = Number(l.estimated_commission) || 0;
      totalGrossPremium += prem;
      totalCommissionDisbursed += comm;

      const agentKey = l.agent_id || "direct_unassigned";
      const agentDisplayName = l.agent_name || (l.agent_id ? "Direct Portal Sale" : "Direct Portal Sale");

      if (!agentMap[agentKey]) {
        agentMap[agentKey] = {
          name: agentDisplayName,
          email: l.agent_email || "portal@in",
          phone: l.agent_phone || "—",
          closedCount: 0,
          totalPremium: 0,
          totalCommission: 0,
        };
      }
      agentMap[agentKey].closedCount += 1;
      agentMap[agentKey].totalPremium += prem;
      agentMap[agentKey].totalCommission += comm;
    });

    const leaderboard = Object.values(agentMap).sort((a, b) => b.totalPremium - a.totalPremium);

    return {
      closedLeads,
      totalSold: closedLeads.length,
      totalGrossPremium,
      totalCommissionDisbursed,
      leaderboard,
    };
  }, [leads]);

  // Filtered Leads
  const filteredLeads = useMemo(() => {
    if (leadFilter === "UNASSIGNED") return leads.filter((l) => !l.agent_id && l.status !== "CLOSED");
    if (leadFilter === "CONTACTED") return leads.filter((l) => l.status === "CONTACTED");
    if (leadFilter === "CLOSED") return leads.filter((l) => l.status === "CLOSED");
    return leads;
  }, [leads, leadFilter]);

  if (userLoading || user?.role !== "SUPER_ADMIN") {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#0071E3] border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner — Title cleanly above Menu */}
      <div className="flex flex-col gap-3">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1D1D1F] tracking-tight">
          Platform Command Center
        </h1>

        {/* macOS Segmented Switcher — Wraps cleanly, zero horizontal scroll */}
        <div className="flex flex-wrap items-center gap-1.5 bg-black/[0.04] p-1.5 rounded-2xl border border-black/[0.04] backdrop-blur-md w-full">
          <button
            onClick={() => setActiveTab("SALES")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "SALES"
                ? "bg-white text-[#1D1D1F] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                : "text-[#86868B] hover:text-[#1D1D1F]"
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 text-[#34C759]" />
            <span>Sales</span>
          </button>

          <button
            onClick={() => setActiveTab("LEADS")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "LEADS"
                ? "bg-white text-[#1D1D1F] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                : "text-[#86868B] hover:text-[#1D1D1F]"
            }`}
          >
            <UserCheck className="w-3.5 h-3.5 text-[#0071E3]" />
            <span>Assign ({leads.filter(l => !l.agent_id && l.status !== "CLOSED").length})</span>
          </button>

          <button
            onClick={() => setActiveTab("AGENTS")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "AGENTS"
                ? "bg-white text-[#1D1D1F] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                : "text-[#86868B] hover:text-[#1D1D1F]"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Agents ({agents.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("EXCEL")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "EXCEL"
                ? "bg-white text-[#1D1D1F] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                : "text-[#86868B] hover:text-[#1D1D1F]"
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Plans</span>
          </button>

          <button
            onClick={() => setActiveTab("APIS")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "APIS"
                ? "bg-white text-[#1D1D1F] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                : "text-[#86868B] hover:text-[#1D1D1F]"
            }`}
          >
            <PlugZap className="w-3.5 h-3.5" />
            <span>Gateways</span>
          </button>

          <button
            onClick={() => setActiveTab("ATTENDANCE")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "ATTENDANCE"
                ? "bg-white text-[#1D1D1F] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                : "text-[#86868B] hover:text-[#1D1D1F]"
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-[#0071E3]" />
            <span>Attendance</span>
          </button>
        </div>
      </div>

      {/* TAB: SALES & COMMISSIONS (किसने क्या सेल की) */}
      {activeTab === "SALES" && (
        <div className="space-y-6 animate-in fade-in">
          {/* Executive KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="apple-glass-card rounded-3xl p-4 sm:p-5 shadow-apple-card border border-white/90 space-y-1 specular-top">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#86868B]">Policies Closed</span>
              <div className="text-2xl font-black text-[#1D1D1F] flex items-center gap-2">
                <span>{salesAnalytics.totalSold}</span>
                <span className="text-[10px] font-bold text-[#34C759] bg-[#34C759]/10 px-2 py-0.5 rounded-full">Active</span>
              </div>
            </div>

            <div className="apple-glass-card rounded-3xl p-4 sm:p-5 shadow-apple-card border border-white/90 space-y-1 specular-top">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#86868B]">Gross Premium</span>
              <div className="text-xl sm:text-2xl font-black text-[#0071E3]">
                ₹{salesAnalytics.totalGrossPremium.toLocaleString("en-IN")}
              </div>
            </div>

            <div className="apple-glass-card rounded-3xl p-4 sm:p-5 shadow-apple-card border border-white/90 space-y-1 specular-top">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#86868B]">Commissions</span>
              <div className="text-xl sm:text-2xl font-black text-[#248A3D]">
                ₹{salesAnalytics.totalCommissionDisbursed.toLocaleString("en-IN")}
              </div>
            </div>

            <div className="apple-glass-card rounded-3xl p-4 sm:p-5 shadow-apple-card border border-white/90 space-y-1 specular-top">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#86868B]">Conversion</span>
              <div className="text-2xl font-black text-[#AF52DE]">
                {leads.length > 0 ? Math.round((salesAnalytics.totalSold / leads.length) * 100) : 0}%
              </div>
            </div>
          </div>

          {/* Agent Sales Leaderboard */}
          <div className="apple-glass-card rounded-4xl p-5 sm:p-8 shadow-apple-card border border-white/90 space-y-4 specular-top">
            <div className="flex items-center justify-between pb-3 border-b border-black/[0.05]">
              <h2 className="text-base font-extrabold text-[#1D1D1F] flex items-center gap-2">
                <Award className="w-4 h-4 text-[#FF9500]" />
                <span>Sales Leaderboard</span>
              </h2>
            </div>

            {salesAnalytics.leaderboard.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#86868B]">No closed sales logged yet.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {salesAnalytics.leaderboard.map((ag, idx) => (
                  <div key={idx} className="p-4 rounded-3xl bg-white/70 border border-black/[0.06] shadow-apple-card space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#0071E3] to-[#AF52DE] text-white flex items-center justify-center font-extrabold text-xs">
                          {ag.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <h4 className="text-xs font-extrabold text-[#1D1D1F]">{ag.name}</h4>
                          <span className="text-[10px] text-[#86868B] block">{ag.email}</span>
                        </div>
                      </div>
                      <span className="text-xs font-black text-[#FF9500]">#{idx + 1}</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-black/[0.04] text-center">
                      <div>
                        <span className="block text-[10px] text-[#86868B]">Policies</span>
                        <span className="text-xs font-extrabold text-[#1D1D1F]">{ag.closedCount}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-[#86868B]">Revenue</span>
                        <span className="text-xs font-extrabold text-[#0071E3]">₹{(ag.totalPremium / 1000).toFixed(1)}k</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-[#86868B]">Payout</span>
                        <span className="text-xs font-extrabold text-[#248A3D]">₹{(ag.totalCommission / 1000).toFixed(1)}k</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sales Transaction Ledger */}
          <div className="apple-glass-card rounded-4xl p-5 sm:p-8 shadow-apple-card border border-white/90 space-y-4 specular-top">
            <div className="flex items-center justify-between pb-3 border-b border-black/[0.05]">
              <h2 className="text-base font-extrabold text-[#1D1D1F]">Verified Policies Sold</h2>
              <button
                onClick={loadLeads}
                className="px-3.5 py-1 rounded-full text-xs font-bold bg-black/[0.04] hover:bg-black/[0.08] text-[#1D1D1F] transition-all"
              >
                Refresh
              </button>
            </div>

            {/* Mobile Card View (Zero Horizontal Scroll) */}
            <div className="md:hidden space-y-3">
              {salesAnalytics.closedLeads.map((l) => (
                <div key={l.id} className="p-4 rounded-2xl bg-white/80 border border-black/[0.06] space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-extrabold text-sm text-[#1D1D1F] block truncate">{l.customer_name}</span>
                      <span className="text-[11px] text-[#86868B]">{l.customer_phone}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#0071E3]/10 text-[#0071E3] shrink-0">
                      {l.category}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-[#1D1D1F]">{l.selected_plan_name}</div>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-black/[0.05] text-xs">
                    <div>
                      <span className="text-[10px] text-[#86868B] block">Premium</span>
                      <span className="font-black text-[#1D1D1F]">₹{Number(l.premium_amount).toLocaleString("en-IN")}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#86868B] block">Agent Payout</span>
                      <span className="font-black text-[#248A3D]">₹{Number(l.estimated_commission).toLocaleString("en-IN")}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#86868B] block">Sold By</span>
                      <span className="font-semibold text-[#1D1D1F] truncate block">{l.agent_name || "Direct"}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#86868B] block">Renewal</span>
                      <span className="font-semibold text-[#FF9500]">{l.renewal_due_date || "—"}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-black/[0.05] text-[#86868B] uppercase text-[10px]">
                    <th className="py-2.5 px-3">Customer</th>
                    <th className="py-2.5 px-3">Plan & Category</th>
                    <th className="py-2.5 px-3">Sold By (Agent)</th>
                    <th className="py-2.5 px-3">Gross Premium</th>
                    <th className="py-2.5 px-3">Agent Payout</th>
                    <th className="py-2.5 px-3">Issue Date</th>
                    <th className="py-2.5 px-3">Next Renewal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.04]">
                  {salesAnalytics.closedLeads.map((l) => (
                    <tr key={l.id} className="hover:bg-black/[0.02] transition-colors">
                      <td className="py-3 px-3">
                        <span className="font-extrabold text-[#1D1D1F] block">{l.customer_name}</span>
                        <span className="text-[11px] text-[#86868B]">{l.customer_phone}</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-[#1D1D1F] block">{l.selected_plan_name}</span>
                        <span className="text-[10px] text-[#0071E3] font-bold">{l.category}</span>
                      </td>
                      <td className="py-3 px-3">
                        {l.agent_name ? (
                          <div>
                            <span className="inline-flex items-center gap-1 font-bold text-[#1D1D1F] text-xs">
                              <UserCheck className="w-3.5 h-3.5 text-[#34C759]" />
                              {l.agent_name}
                            </span>
                            <span className="text-[10px] text-[#86868B] block">{l.agent_email}</span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#86868B] italic">Direct Portal Sale</span>
                        )}
                      </td>
                      <td className="py-3 px-3 font-black text-[#1D1D1F]">
                        ₹{Number(l.premium_amount).toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-3 font-black text-[#248A3D]">
                        ₹{Number(l.estimated_commission).toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-3 text-[#1D1D1F] font-medium">
                        {l.policy_start_date || l.created_at?.split("T")[0]}
                      </td>
                      <td className="py-3 px-3 text-[#FF9500] font-semibold">
                        {l.renewal_due_date || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: ASSIGN CUSTOMERS & LEADS */}
      {activeTab === "LEADS" && (
        <div className="apple-glass-card rounded-4xl p-5 sm:p-8 shadow-apple-card border border-white/90 space-y-4 specular-top animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-black/[0.05]">
            <h2 className="text-base font-extrabold text-[#1D1D1F] flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#0071E3]" />
              <span>Customer Pipeline</span>
            </h2>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-1 bg-black/[0.04] p-1 rounded-2xl text-xs self-start sm:self-auto">
              {(["ALL", "UNASSIGNED", "CONTACTED", "CLOSED"] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setLeadFilter(filter)}
                  className={`px-3 py-1 rounded-xl text-[11px] font-bold transition-all ${
                    leadFilter === filter
                      ? "bg-white text-[#1D1D1F] shadow-xs"
                      : "text-[#86868B] hover:text-[#1D1D1F]"
                  }`}
                >
                  {filter === "UNASSIGNED" ? "Unassigned" : filter}
                </button>
              ))}
            </div>
          </div>

          {leadsLoading ? (
            <div className="py-12 text-center text-xs text-[#86868B]">Loading...</div>
          ) : filteredLeads.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#86868B]">No inquiries found.</div>
          ) : (
            <>
              {/* Mobile Card View (Zero Horizontal Scroll) */}
              <div className="md:hidden space-y-3">
                {filteredLeads.map((l) => (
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

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-black/[0.05]">
                      <select
                        value={l.agent_id || ""}
                        disabled={assigningLeadId === l.id}
                        onChange={(e) => handleAssignAgent(l.id, e.target.value)}
                        className={`w-full text-[11px] rounded-xl px-2 py-1.5 border font-semibold ${
                          l.agent_id
                            ? "bg-[#34C759]/10 text-[#248A3D] border-[#34C759]/30"
                            : "bg-[#FF9500]/10 text-[#D97706] border-[#FF9500]/30"
                        }`}
                      >
                        <option value="">Assign Agent...</option>
                        {approvedAgents.map((ag) => (
                          <option key={ag.id} value={ag.id}>
                            {ag.name} ({ag.city})
                          </option>
                        ))}
                      </select>

                      <select
                        value={l.status}
                        onChange={(e) => handleUpdateLeadStatus(l.id, e.target.value)}
                        className={`w-full text-[11px] font-bold rounded-xl px-2 py-1.5 border ${
                          l.status === "CLOSED"
                            ? "bg-[#34C759]/15 text-[#248A3D] border-[#34C759]/30"
                            : l.status === "CONTACTED"
                            ? "bg-[#0071E3]/15 text-[#0071E3] border-[#0071E3]/30"
                            : "bg-[#FF9500]/15 text-[#D97706] border-[#FF9500]/30"
                        }`}
                      >
                        <option value="NEW">NEW</option>
                        <option value="CONTACTED">CONTACTED</option>
                        <option value="CLOSED">CLOSED</option>
                      </select>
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
                    <th className="py-2.5 px-3">Plan Inquiry</th>
                    <th className="py-2.5 px-3">Premium</th>
                    <th className="py-2.5 px-3">Assigned Partner</th>
                    <th className="py-2.5 px-3">Status Stage</th>
                    <th className="py-2.5 px-3 text-right">Quick Contact</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.04]">
                  {filteredLeads.map((l) => (
                    <tr key={l.id} className="hover:bg-black/[0.02] transition-colors">
                      <td className="py-3 px-3">
                        <span className="font-extrabold text-[#1D1D1F] block">{l.customer_name}</span>
                        <span className="text-[11px] text-[#86868B]">{l.customer_phone}</span>
                      </td>

                      <td className="py-3 px-3">
                        <span className="font-medium text-[#1D1D1F] block">{l.selected_plan_name}</span>
                        <span className="text-[10px] text-[#0071E3] font-bold">{l.category}</span>
                      </td>

                      <td className="py-3 px-3">
                        <span className="font-black text-[#1D1D1F] block">
                          ₹{Number(l.premium_amount).toLocaleString("en-IN")}
                        </span>
                        <span className="text-[10px] text-[#248A3D] font-bold">
                          Est. Comm: ₹{Number(l.estimated_commission).toLocaleString("en-IN")}
                        </span>
                      </td>

                      {/* 1-Click Agent Assignment Dropdown */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <select
                            value={l.agent_id || ""}
                            disabled={assigningLeadId === l.id}
                            onChange={(e) => handleAssignAgent(l.id, e.target.value)}
                            className={`text-xs rounded-xl px-2.5 py-1.5 border font-semibold transition-all ${
                              l.agent_id
                                ? "bg-[#34C759]/10 text-[#248A3D] border-[#34C759]/30"
                                : "bg-[#FF9500]/10 text-[#D97706] border-[#FF9500]/30 animate-pulse"
                            }`}
                          >
                            <option value="">⚠️ Unassigned (Select Agent)</option>
                            {approvedAgents.map((ag) => (
                              <option key={ag.id} value={ag.id}>
                                👤 {ag.name} ({ag.city})
                              </option>
                            ))}
                          </select>
                          {assigningLeadId === l.id && (
                            <span className="text-[10px] text-[#0071E3] animate-spin">⏳</span>
                          )}
                        </div>
                      </td>

                      {/* Status Stage Toggle */}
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
                          <option value="CONTACTED">CONTACTED (Follow-up)</option>
                          <option value="CLOSED">CLOSED (Sold)</option>
                        </select>
                      </td>

                      {/* Quick Contact Actions */}
                      <td className="py-3 px-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <a
                            href={`https://wa.me/${l.customer_phone.replace(/\D/g, "")}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 rounded-full bg-[#34C759]/10 text-[#34C759] hover:bg-[#34C759]/20 transition-colors"
                            title="WhatsApp Customer"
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
      )}

      {/* TAB: AGENT ROSTER */}
      {activeTab === "AGENTS" && (
        <div className="apple-glass-card rounded-4xl p-5 sm:p-8 shadow-apple-card border border-white/90 space-y-4 specular-top animate-in fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-black/[0.05]">
            <h2 className="text-base font-extrabold text-[#1D1D1F]">Partner Roster</h2>
            <button
              onClick={loadAgents}
              className="px-3.5 py-1 rounded-full text-xs font-bold bg-black/[0.04] hover:bg-black/[0.08] text-[#1D1D1F] transition-all"
            >
              Refresh
            </button>
          </div>

          {agentsLoading ? (
            <div className="py-12 text-center text-xs text-[#86868B]">Loading...</div>
          ) : agents.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#86868B]">No agents registered yet.</div>
          ) : (
            <>
              {/* Mobile Card View */}
              <div className="md:hidden space-y-3">
                {agents.map((ag) => (
                  <div key={ag.id} className="p-4 rounded-2xl bg-white/80 border border-black/[0.06] space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-extrabold text-sm text-[#1D1D1F] block truncate">{ag.name}</span>
                        <span className="text-[11px] text-[#86868B] block truncate">{ag.email}</span>
                        <span className="text-[11px] text-[#86868B]">{ag.phone} • {ag.city}</span>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                          ag.status === "APPROVED"
                            ? "bg-[#34C759]/15 text-[#248A3D]"
                            : ag.status === "REJECTED"
                            ? "bg-rose-500/15 text-rose-700"
                            : "bg-[#FF9500]/15 text-[#D97706]"
                        }`}
                      >
                        {ag.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-black/[0.05]">
                      {ag.status !== "APPROVED" && (
                        <button
                          onClick={() => updateAgentStatus(ag.id, "APPROVED")}
                          className="px-3 py-1 rounded-full text-[11px] font-bold bg-gradient-to-b from-[#34C759] to-[#28A745] text-white"
                        >
                          Approve
                        </button>
                      )}
                      {ag.status !== "REJECTED" && (
                        <button
                          onClick={() => updateAgentStatus(ag.id, "REJECTED")}
                          className="px-3 py-1 rounded-full text-[11px] font-bold bg-rose-500/10 text-rose-700"
                        >
                          Reject
                        </button>
                      )}
                      {ag.status !== "PENDING" && (
                        <button
                          onClick={() => updateAgentStatus(ag.id, "PENDING")}
                          className="px-3 py-1 rounded-full text-[11px] font-bold bg-black/[0.05] text-[#86868B]"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block">
                <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-black/[0.05] text-[#86868B] uppercase text-[10px]">
                    <th className="py-2.5 px-3">Agent</th>
                    <th className="py-2.5 px-3">Contact</th>
                    <th className="py-2.5 px-3">City</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.04]">
                  {agents.map((ag) => (
                    <tr key={ag.id} className="hover:bg-black/[0.02]">
                      <td className="py-3 px-3">
                        <span className="font-extrabold text-[#1D1D1F] block">{ag.name}</span>
                        <span className="text-[10px] text-[#86868B]">{ag.id}</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="block text-[#1D1D1F]">{ag.email}</span>
                        <span className="text-[#86868B] text-[11px]">{ag.phone}</span>
                      </td>
                      <td className="py-3 px-3 text-[#1D1D1F] font-medium">{ag.city}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            ag.status === "APPROVED"
                              ? "bg-[#34C759]/15 text-[#248A3D] border border-[#34C759]/30"
                              : ag.status === "REJECTED"
                              ? "bg-rose-500/15 text-rose-700 border border-rose-500/30"
                              : "bg-[#FF9500]/15 text-[#D97706] border border-[#FF9500]/30"
                          }`}
                        >
                          {ag.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="inline-flex gap-1.5">
                          {ag.status !== "APPROVED" && (
                            <button
                              onClick={() => updateAgentStatus(ag.id, "APPROVED")}
                              className="px-3 py-1 rounded-full text-[11px] font-bold bg-gradient-to-b from-[#34C759] to-[#28A745] text-white shadow-apple-emerald-btn active:scale-[0.98]"
                            >
                              Approve
                            </button>
                          )}
                          {ag.status !== "REJECTED" && (
                            <button
                              onClick={() => updateAgentStatus(ag.id, "REJECTED")}
                              className="px-3 py-1 rounded-full text-[11px] font-bold bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 border border-rose-500/25 active:scale-[0.98]"
                            >
                              Reject
                            </button>
                          )}
                          {ag.status !== "PENDING" && (
                            <button
                              onClick={() => updateAgentStatus(ag.id, "PENDING")}
                              className="px-3 py-1 rounded-full text-[11px] font-bold bg-black/[0.04] hover:bg-black/[0.08] text-[#86868B] active:scale-[0.98]"
                            >
                              Reset
                            </button>
                          )}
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
      )}

      {/* TAB: EXCEL TARIFF & PLANS */}
      {activeTab === "EXCEL" && (
        <div className="space-y-6 animate-in fade-in">
          <div className="apple-glass-card rounded-4xl p-6 sm:p-8 shadow-apple-card border border-white/90 space-y-4 specular-top">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-black/[0.05]">
              <div>
                <h2 className="text-base font-extrabold text-[#1D1D1F]">Bulk Spreadsheet Ingestion</h2>
                <p className="text-xs text-[#86868B]">Upload .xlsx or .csv files with commission percentages</p>
              </div>

              <button
                onClick={handleDownloadTemplate}
                className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#0071E3]/10 text-[#0071E3] hover:bg-[#0071E3]/20 border border-[#0071E3]/30 flex items-center gap-1.5 transition-all self-start sm:self-auto active:scale-[0.98]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Sample Template</span>
              </button>
            </div>

            {uploadMsg && (
              <div className="p-3 rounded-2xl bg-[#0071E3]/10 border border-[#0071E3]/25 text-xs font-bold text-[#0071E3] flex items-center gap-2">
                <Check className="w-4 h-4 text-[#0071E3]" />
                <span>{uploadMsg}</span>
              </div>
            )}

            <form onSubmit={handleExcelUpload} className="flex flex-col sm:flex-row items-center gap-3">
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                className="w-full sm:flex-1 text-xs text-[#86868B] file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-black/[0.05] file:text-[#1D1D1F] hover:file:bg-black/[0.08] cursor-pointer"
              />

              <button
                type="submit"
                disabled={!uploadFile || uploading}
                className="w-full sm:w-auto px-5 py-2 rounded-full text-xs font-bold bg-gradient-to-b from-[#2C2C2E] to-[#1D1D1F] text-white shadow-apple-dark-btn flex items-center justify-center gap-1.5 disabled:opacity-40 active:scale-[0.98]"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{uploading ? "Parsing..." : "Upload & Ingest"}</span>
              </button>
            </form>
          </div>

          {/* Catalog Plans Table */}
          <div className="apple-glass-card rounded-4xl p-6 sm:p-8 shadow-apple-card border border-white/90 space-y-4 specular-top">
            <div className="flex items-center justify-between pb-3 border-b border-black/[0.05]">
              <h3 className="text-base font-extrabold text-[#1D1D1F]">Catalog Plans ({plans.length})</h3>
              <button
                onClick={loadPlans}
                className="px-3.5 py-1 rounded-full text-xs font-bold bg-black/[0.04] hover:bg-black/[0.08] text-[#1D1D1F]"
              >
                Refresh
              </button>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-2.5">
              {plans.map((p) => (
                <div key={p.id} className="p-3.5 rounded-2xl bg-white/80 border border-black/[0.06] flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-extrabold text-xs text-[#1D1D1F] block truncate">{p.plan_name}</span>
                    <span className="text-[10px] text-[#86868B] block truncate">{p.company_name} • {p.category}</span>
                    <div className="flex items-center gap-3 mt-1 text-xs">
                      <span className="font-black text-[#1D1D1F]">₹{p.base_premium.toLocaleString("en-IN")}</span>
                      <span className="font-black text-[#248A3D]">{p.base_commission_percent + p.bonus_incentive_percent}% Comm</span>
                    </div>
                  </div>
                  <button
                    onClick={() => deletePlan(p.id)}
                    className="p-2 rounded-lg text-[#86868B] hover:text-rose-600 shrink-0"
                    title="Delete Plan"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-black/[0.05] text-[#86868B] uppercase text-[10px]">
                    <th className="py-2 px-3">Company & Plan</th>
                    <th className="py-2 px-3">Category</th>
                    <th className="py-2 px-3">Premium</th>
                    <th className="py-2 px-3">Commission</th>
                    <th className="py-2 px-3">Source</th>
                    <th className="py-2 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.04]">
                  {plans.map((p) => (
                    <tr key={p.id} className="hover:bg-black/[0.02]">
                      <td className="py-2.5 px-3">
                        <span className="font-extrabold text-[#1D1D1F] block">{p.plan_name}</span>
                        <span className="text-[10px] text-[#86868B]">{p.company_name} ({p.claim_settlement_ratio}% CSR)</span>
                      </td>
                      <td className="py-2.5 px-3 font-bold text-[#0071E3]">{p.category}</td>
                      <td className="py-2.5 px-3 font-black text-[#1D1D1F]">₹{p.base_premium.toLocaleString("en-IN")}</td>
                      <td className="py-2.5 px-3 font-black text-[#248A3D]">
                        {p.base_commission_percent + p.bonus_incentive_percent}%
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/[0.04] text-[#1D1D1F]">
                          {p.source}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          onClick={() => deletePlan(p.id)}
                          className="p-1.5 rounded-lg text-[#86868B] hover:text-rose-600 hover:bg-rose-50"
                          title="Delete Plan"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: API CONNECTORS */}
      {activeTab === "APIS" && (
        <div className="space-y-6 animate-in fade-in">
          <div className="apple-glass-card rounded-4xl p-6 sm:p-8 shadow-apple-card border border-white/90 space-y-4 specular-top">
            <h2 className="text-base font-extrabold text-[#1D1D1F] pb-2 border-b border-black/[0.05]">
              Register Insurer API Gateway
            </h2>

            <form onSubmit={handleAddConnector} className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="text-[11px] font-bold text-[#1D1D1F] block mb-1">Company Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Care Health Insurance"
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-black/[0.1] bg-white/70"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#1D1D1F] block mb-1">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-black/[0.1] bg-white/70"
                >
                  <option value="CAR">CAR</option>
                  <option value="BIKE">BIKE</option>
                  <option value="TERM">TERM</option>
                  <option value="HEALTH">HEALTH</option>
                  <option value="SAVINGS">SAVINGS</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#1D1D1F] block mb-1">API Endpoint</label>
                <input
                  type="url"
                  required
                  placeholder="https://api.insurer.com/v1/quote"
                  value={newEndpoint}
                  onChange={(e) => setNewEndpoint(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-black/[0.1] bg-white/70"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#1D1D1F] block mb-1">Base Commission (%)</label>
                <input
                  type="number"
                  step="0.5"
                  value={newBaseComm}
                  onChange={(e) => setNewBaseComm(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-black/[0.1] bg-white/70"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#1D1D1F] block mb-1">Bonus Incentive (%)</label>
                <input
                  type="number"
                  step="0.5"
                  value={newBonusComm}
                  onChange={(e) => setNewBonusComm(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-black/[0.1] bg-white/70"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#1D1D1F] block mb-1">Claim Settlement Ratio (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={newClaimRatio}
                  onChange={(e) => setNewClaimRatio(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-black/[0.1] bg-white/70"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={addingConn}
                  className="w-full py-2 rounded-full text-xs font-bold bg-gradient-to-b from-[#2C2C2E] to-[#1D1D1F] text-white shadow-apple-dark-btn flex items-center justify-center gap-1.5 active:scale-[0.98]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Register Gateway</span>
                </button>
              </div>
            </form>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {connectors.map((c) => (
              <div key={c.id} className="apple-glass-card rounded-3xl p-5 shadow-apple-card border border-white/90 space-y-3 specular-top">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#1D1D1F]">{c.company_name}</h3>
                    <span className="text-[10px] font-bold text-[#0071E3]">{c.category}</span>
                  </div>
                  <button
                    onClick={() => toggleConnectorActive(c.id, Boolean(c.is_active))}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold cursor-pointer transition-all ${
                      c.is_active
                        ? "bg-[#34C759]/15 text-[#248A3D] border border-[#34C759]/30"
                        : "bg-black/[0.04] text-[#86868B] border border-black/[0.08]"
                    }`}
                  >
                    {c.is_active ? "ACTIVE" : "PAUSED"}
                  </button>
                </div>

                <div className="text-[11px] text-[#86868B] space-y-1">
                  <div className="flex justify-between">
                    <span>Claim Ratio (CSR):</span>
                    <span className="font-extrabold text-[#0071E3]">{c.claim_settlement_ratio || 98.5}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Base Commission:</span>
                    <span className="font-extrabold text-[#248A3D]">{c.base_commission_percent}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Incentive Boost:</span>
                    <span className="font-extrabold text-[#248A3D]">+{c.bonus_incentive_percent}%</span>
                  </div>
                  <div className="truncate text-[#86868B] text-[10px] pt-1">{c.api_endpoint}</div>
                </div>

                <div className="pt-2 border-t border-black/[0.05] flex justify-end">
                  <button
                    onClick={() => deleteConnector(c.id)}
                    className="p-1 text-[#86868B] hover:text-rose-600"
                    title="Delete Connector"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: ATTENDANCE & BRANCH GEOFENCING */}
      {activeTab === "ATTENDANCE" && (
        <div className="space-y-6 animate-in fade-in">
          {/* Branch Geofence Settings */}
          <div className="apple-glass-card rounded-4xl p-5 sm:p-8 shadow-apple-card border border-white/90 space-y-4 specular-top">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-black/[0.05]">
              <h2 className="text-base font-extrabold text-[#1D1D1F] flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#0071E3]" />
                <span>Branch GPS Geofence</span>
              </h2>
              <button
                type="button"
                onClick={handlePurgeSelfies}
                className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-rose-500/10 text-rose-700 hover:bg-rose-500/20"
              >
                Purge 60-Day Expired Selfies
              </button>
            </div>

            {purgeMsg && (
              <div className="p-3 rounded-xl bg-[#34C759]/10 text-[#248A3D] text-xs font-bold">
                {purgeMsg}
              </div>
            )}

            <form onSubmit={handleSaveBranch} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
              <div>
                <label className="text-[11px] font-bold text-[#1D1D1F] block mb-1">Branch</label>
                <select
                  value={selectedBranchId}
                  onChange={(e) => {
                    const b = branches.find((x) => x.id === e.target.value);
                    setSelectedBranchId(e.target.value);
                    if (b) {
                      setBranchLat(String(b.latitude));
                      setBranchLng(String(b.longitude));
                      setBranchRadius(String(b.radius_meters || 120));
                    }
                  }}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-black/[0.1] bg-white/70"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold text-[#1D1D1F] block mb-1">Latitude</label>
                <input
                  type="number"
                  step="any"
                  value={branchLat}
                  onChange={(e) => setBranchLat(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-black/[0.1] bg-white/70"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-[#1D1D1F] block mb-1">Longitude</label>
                <input
                  type="number"
                  step="any"
                  value={branchLng}
                  onChange={(e) => setBranchLng(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-black/[0.1] bg-white/70"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-[#1D1D1F] block mb-1">Radius (m)</label>
                <input
                  type="number"
                  value={branchRadius}
                  onChange={(e) => setBranchRadius(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-black/[0.1] bg-white/70"
                />
              </div>

              <div className="sm:col-span-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={fillCurrentGPS}
                  className="px-4 py-2 rounded-full text-xs font-bold bg-black/[0.05] text-[#1D1D1F]"
                >
                  Use My Current GPS
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full text-xs font-bold bg-gradient-to-b from-[#0077ED] to-[#0071E3] text-white"
                >
                  Save Branch GPS
                </button>
                {branchMsg && <span className="text-xs font-bold text-[#248A3D] self-center">{branchMsg}</span>}
              </div>
            </form>
          </div>

          {/* Attendance Roster */}
          <div className="apple-glass-card rounded-4xl p-5 sm:p-8 shadow-apple-card border border-white/90 space-y-4 specular-top">
            <div className="flex items-center justify-between pb-3 border-b border-black/[0.05]">
              <h2 className="text-base font-extrabold text-[#1D1D1F]">Attendance Log</h2>
              <button
                onClick={loadAttendance}
                className="px-3.5 py-1 rounded-full text-xs font-bold bg-black/[0.04] text-[#1D1D1F]"
              >
                Refresh
              </button>
            </div>

            {attLoading ? (
              <div className="py-10 text-center text-xs text-[#86868B]">Loading attendance...</div>
            ) : attendanceRecords.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#86868B]">No attendance records yet.</div>
            ) : (
              <>
                {/* Mobile Card View */}
                <div className="md:hidden space-y-3">
                  {attendanceRecords.map((r) => (
                    <div key={r.id} className="p-4 rounded-2xl bg-white/80 border border-black/[0.06] space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="font-extrabold text-sm text-[#1D1D1F] block truncate">{r.user_name}</span>
                          <span className="text-[11px] text-[#86868B]">{r.date_ist} • {r.branch_name}</span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                            r.status === "approved"
                              ? "bg-[#34C759]/15 text-[#248A3D]"
                              : "bg-rose-500/15 text-rose-700"
                          }`}
                        >
                          {r.status.toUpperCase()}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-black/[0.05]">
                        <div>
                          <span className="text-[10px] text-[#86868B] block">In / Out (IST)</span>
                          <span className="font-bold text-[#1D1D1F]">
                            {r.in_time_ist} {r.out_time_ist ? `→ ${r.out_time_ist}` : ""}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-[#86868B] block">Hours / Distance</span>
                          <span className="font-bold text-[#0071E3]">
                            {r.duty_hours}h • {r.off_duty ? "Off-Duty" : `${r.distance_meters}m`}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-black/[0.05]">
                        {r.selfie_url && (
                          <button
                            type="button"
                            onClick={() => setPreviewSelfie(r.selfie_url)}
                            className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#0071E3]/10 text-[#0071E3] flex items-center gap-1"
                          >
                            <Camera className="w-3 h-3" /> Selfie
                          </button>
                        )}
                        {r.status !== "rejected" ? (
                          <button
                            onClick={() => handleAttendanceDecision(r.id, "rejected")}
                            className="px-3 py-1 rounded-full text-[11px] font-bold bg-rose-500/10 text-rose-700"
                          >
                            Reject (0h)
                          </button>
                        ) : (
                          <button
                            onClick={() => handleAttendanceDecision(r.id, "approved")}
                            className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#34C759]/15 text-[#248A3D]"
                          >
                            Approve
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table View */}
                <div className="hidden md:block">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-black/[0.05] text-[#86868B] uppercase text-[10px]">
                        <th className="py-2 px-3">Partner</th>
                        <th className="py-2 px-3">Date & Branch</th>
                        <th className="py-2 px-3">In / Out (IST)</th>
                        <th className="py-2 px-3">Distance / Late</th>
                        <th className="py-2 px-3">Status</th>
                        <th className="py-2 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/[0.04]">
                      {attendanceRecords.map((r) => (
                        <tr key={r.id}>
                          <td className="py-2.5 px-3">
                            <span className="font-extrabold text-[#1D1D1F] block">{r.user_name}</span>
                            <span className="text-[10px] text-[#86868B]">{r.user_email}</span>
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="font-bold text-[#1D1D1F] block">{r.date_ist}</span>
                            <span className="text-[10px] text-[#86868B]">{r.branch_name}</span>
                          </td>
                          <td className="py-2.5 px-3 font-semibold text-[#1D1D1F]">
                            {r.in_time_ist} {r.out_time_ist ? `→ ${r.out_time_ist}` : ""} ({r.duty_hours}h)
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="font-bold text-[#0071E3] block">
                              {r.off_duty ? "Off-Duty" : `${r.distance_meters}m`}
                            </span>
                            {r.is_late === 1 && (
                              <span className="text-[10px] font-bold text-[#FF9500]">
                                Late +{r.late_minutes}m
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                r.status === "approved"
                                  ? "bg-[#34C759]/15 text-[#248A3D]"
                                  : "bg-rose-500/15 text-rose-700"
                              }`}
                            >
                              {r.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right space-x-1.5">
                            {r.selfie_url && (
                              <button
                                onClick={() => setPreviewSelfie(r.selfie_url)}
                                className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#0071E3]/10 text-[#0071E3]"
                              >
                                Selfie
                              </button>
                            )}
                            {r.status !== "rejected" ? (
                              <button
                                onClick={() => handleAttendanceDecision(r.id, "rejected")}
                                className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-500/10 text-rose-700"
                              >
                                Reject
                              </button>
                            ) : (
                              <button
                                onClick={() => handleAttendanceDecision(r.id, "approved")}
                                className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#34C759]/15 text-[#248A3D]"
                              >
                                Approve
                              </button>
                            )}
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

      {/* Selfie Preview Modal */}
      {previewSelfie && (
        <div
          onClick={() => setPreviewSelfie(null)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="apple-glass-card rounded-3xl p-4 max-w-sm w-full space-y-3"
          >
            <img src={previewSelfie} alt="Attendance Selfie" className="w-full rounded-2xl" />
            <button
              onClick={() => setPreviewSelfie(null)}
              className="w-full py-2 rounded-full text-xs font-bold bg-[#1D1D1F] text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

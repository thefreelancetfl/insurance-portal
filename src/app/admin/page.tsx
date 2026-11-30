"use client";

import React, { useState, useEffect } from "react";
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
  AlertCircle 
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useUser } from "@/lib/user-context";

export default function AdminPage() {
  const { t } = useLanguage();
  const { user, loading: userLoading } = useUser();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"AGENTS" | "EXCEL" | "APIS" | "LEADS">("AGENTS");

  // Tab 1: Agents
  const [agents, setAgents] = useState<any[]>([]);
  const [agentsLoading, setAgentsLoading] = useState(false);

  // Tab 2: Plans & Excel
  const [plans, setPlans] = useState<any[]>([]);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);

  // Tab 3: API Connectors
  const [connectors, setConnectors] = useState<any[]>([]);
  const [newCompany, setNewCompany] = useState("");
  const [newCategory, setNewCategory] = useState("CAR");
  const [newEndpoint, setNewEndpoint] = useState("");
  const [newBaseComm, setNewBaseComm] = useState("15");
  const [newBonusComm, setNewBonusComm] = useState("3");
  const [newClaimRatio, setNewClaimRatio] = useState("98.5");
  const [addingConn, setAddingConn] = useState(false);

  // Tab 4: Leads
  const [leads, setLeads] = useState<any[]>([]);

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

  // Load Tab 1: Agents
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

  // Load Tab 2: Plans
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

  // Download Sample Template
  const handleDownloadTemplate = () => {
    window.open("/api/admin/upload-excel?action=template", "_blank");
  };

  // Load Tab 3: Connectors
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
        loadConnectors();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAddingConn(false);
    }
  };

  // Toggle Connector Active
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

  // Delete Connector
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

  // Load Tab 4: Leads
  const loadLeads = async () => {
    try {
      const res = await fetch("/api/leads");
      const data = await res.json();
      if (res.ok) setLeads(data.leads || []);
    } catch (e) {
      console.error(e);
    }
  };

  // Initial load
  useEffect(() => {
    if (user?.role === "SUPER_ADMIN") {
      if (activeTab === "AGENTS") loadAgents();
      if (activeTab === "EXCEL") loadPlans();
      if (activeTab === "APIS") loadConnectors();
      if (activeTab === "LEADS") loadLeads();
    }
  }, [user, activeTab]);

  if (userLoading || user?.role !== "SUPER_ADMIN") {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#FF9500] border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FF9500]/15 text-[#D97706] border border-[#FF9500]/30 uppercase tracking-wider">
            Super Administrator
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1D1D1F] tracking-tight mt-1">
            Platform Administration
          </h1>
        </div>

        {/* macOS Segmented Settings Switcher */}
        <div className="flex items-center gap-1 bg-black/[0.04] p-1 rounded-full border border-black/[0.04] backdrop-blur-md overflow-x-auto">
          <button
            onClick={() => setActiveTab("AGENTS")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === "AGENTS"
                ? "bg-white text-[#1D1D1F] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                : "text-[#86868B] hover:text-[#1D1D1F]"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>{t("tabAgents")}</span>
          </button>

          <button
            onClick={() => setActiveTab("EXCEL")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === "EXCEL"
                ? "bg-white text-[#1D1D1F] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                : "text-[#86868B] hover:text-[#1D1D1F]"
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>{t("tabExcel")}</span>
          </button>

          <button
            onClick={() => setActiveTab("APIS")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === "APIS"
                ? "bg-white text-[#1D1D1F] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                : "text-[#86868B] hover:text-[#1D1D1F]"
            }`}
          >
            <PlugZap className="w-3.5 h-3.5" />
            <span>{t("tabApis")}</span>
          </button>

          <button
            onClick={() => setActiveTab("LEADS")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === "LEADS"
                ? "bg-white text-[#1D1D1F] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                : "text-[#86868B] hover:text-[#1D1D1F]"
            }`}
          >
            <ListOrdered className="w-3.5 h-3.5" />
            <span>{t("tabLeads")}</span>
          </button>
        </div>
      </div>

      {/* TAB 1: AGENT APPROVALS */}
      {activeTab === "AGENTS" && (
        <div className="apple-glass-card rounded-4xl p-6 sm:p-8 shadow-apple-card border border-white/90 space-y-4 specular-top">
          <div className="flex items-center justify-between pb-3 border-b border-black/[0.05]">
            <div>
              <h2 className="text-base font-extrabold text-[#1D1D1F]">Partner Verification Roster</h2>
              <p className="text-xs text-[#86868B]">Approve or revoke internal access for registered partners</p>
            </div>
            <button
              onClick={loadAgents}
              className="px-3.5 py-1 rounded-full text-xs font-bold bg-black/[0.04] hover:bg-black/[0.08] text-[#1D1D1F] transition-all"
            >
              Refresh
            </button>
          </div>

          {agentsLoading ? (
            <div className="py-12 text-center text-xs text-[#86868B]">Loading agents...</div>
          ) : agents.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#86868B]">No agents registered yet.</div>
          ) : (
            <div className="overflow-x-auto">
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
          )}
        </div>
      )}

      {/* TAB 2: EXCEL BULK UPLOAD & PLAN MANAGER */}
      {activeTab === "EXCEL" && (
        <div className="space-y-6">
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

          {/* Current Plans Table */}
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

            <div className="overflow-x-auto">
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

      {/* TAB 3: COMPANY API CONNECTORS */}
      {activeTab === "APIS" && (
        <div className="space-y-6">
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

      {/* TAB 4: LEADS & RENEWALS */}
      {activeTab === "LEADS" && (
        <div className="apple-glass-card rounded-4xl p-6 sm:p-8 shadow-apple-card border border-white/90 space-y-4 specular-top">
          <div className="flex items-center justify-between pb-3 border-b border-black/[0.05]">
            <div>
              <h2 className="text-base font-extrabold text-[#1D1D1F]">Pipeline & Renewal Management</h2>
              <p className="text-xs text-[#86868B]">Customer inquiries, policies, and automatic renewal dates</p>
            </div>
            <button
              onClick={loadLeads}
              className="px-3.5 py-1 rounded-full text-xs font-bold bg-black/[0.04] hover:bg-black/[0.08] text-[#1D1D1F]"
            >
              Refresh
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-black/[0.05] text-[#86868B] uppercase text-[10px]">
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Plan / Category</th>
                  <th className="py-2.5 px-3">Premium</th>
                  <th className="py-2.5 px-3">Commission</th>
                  <th className="py-2.5 px-3">Renewal Date</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.04]">
                {leads.map((l) => (
                  <tr key={l.id} className="hover:bg-black/[0.02]">
                    <td className="py-3 px-3">
                      <span className="font-extrabold text-[#1D1D1F] block">{l.customer_name}</span>
                      <span className="text-[11px] text-[#86868B]">{l.customer_phone}</span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-medium text-[#1D1D1F] block">{l.selected_plan_name}</span>
                      <span className="text-[10px] text-[#0071E3] font-bold">{l.category}</span>
                    </td>
                    <td className="py-3 px-3 font-black text-[#1D1D1F]">₹{l.premium_amount?.toLocaleString("en-IN")}</td>
                    <td className="py-3 px-3 font-black text-[#248A3D]">₹{l.estimated_commission?.toLocaleString("en-IN")}</td>
                    <td className="py-3 px-3 text-[#1D1D1F] font-semibold">{l.renewal_due_date || "—"}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          l.status === "CLOSED"
                            ? "bg-[#34C759]/15 text-[#248A3D] border border-[#34C759]/30"
                            : "bg-[#0071E3]/15 text-[#0071E3] border border-[#0071E3]/30"
                        }`}
                      >
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

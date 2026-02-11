"use client";

import { useEffect, useState } from "react";
import { fetchWithAuth } from "@/lib/api";

interface Stats {
    audits: {
        total: number;
        by_status: {
            planned: number;
            in_progress: number;
            completed: number;
            approved: number;
        }
    };
    findings: {
        total: number;
        by_severity: {
            critical: number;
            high: number;
            medium: number;
            low: number;
        };
        by_status: {
            open: number;
            in_progress: number;
            resolved: number;
            accepted: number;
        };
    };
}

export default function DashboardPage() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadStats() {
            try {
                const [auditRes, findingRes] = await Promise.all([
                    fetchWithAuth("/audits/stats"),
                    fetchWithAuth("/findings/stats")
                ]);

                if (auditRes.ok && findingRes.ok) {
                    const auditStats = await auditRes.json();
                    const findingStats = await findingRes.json();
                    setStats({
                        audits: auditStats,
                        findings: findingStats
                    });
                }
            } catch (err) {
                console.error("Failed to load stats", err);
            } finally {
                setLoading(false);
            }
        }

        loadStats();
    }, []);

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
                <h1 className="text-3xl font-bold text-white tracking-tight">Compliance Overview</h1>
                <div className="mt-2 flex items-center space-x-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
                    <p className="text-slate-400">Everything looks good. You have <span className="text-white font-medium">{stats?.findings.by_status.open || 0}</span> open findings.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                {/* Card 1 */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-sm shadow-xl shadow-blue-500/5 transition-all hover:bg-slate-800/80">
                    <div className="mb-4 flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-400">Total Audits</span>
                        <span className="rounded-full bg-blue-500/10 px-2 py-1 text-xs font-medium text-blue-500">All Time</span>
                    </div>
                    <div className="text-3xl font-bold text-white">{stats?.audits.total || 0}</div>
                    <div className="mt-2 text-sm text-slate-500">
                        <span className="text-emerald-500 font-medium">{stats?.audits.by_status.completed || 0}</span> Completed
                    </div>
                </div>

                {/* Card 2 */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-sm shadow-xl shadow-emerald-500/5 transition-all hover:bg-slate-800/80">
                    <div className="mb-4 flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-400">Critical Findings</span>
                        <span className="rounded-full bg-red-500/10 px-2 py-1 text-xs font-medium text-red-500">Priority</span>
                    </div>
                    <div className="text-3xl font-bold text-white">{stats?.findings.by_severity.critical || 0}</div>
                    <div className="mt-2 text-sm text-slate-500">
                        Require immediate attention
                    </div>
                </div>

                {/* Card 3 */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-sm shadow-xl shadow-indigo-500/5 transition-all hover:bg-slate-800/80">
                    <div className="mb-4 flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-400">In Progress</span>
                        <span className="rounded-full bg-indigo-500/10 px-2 py-1 text-xs font-medium text-indigo-500">Active</span>
                    </div>
                    <div className="text-3xl font-bold text-white">{stats?.audits.by_status.in_progress || 0}</div>
                    <div className="mt-2 text-sm text-slate-500">
                        Ongoing audit cycles
                    </div>
                </div>

                {/* Card 4 */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-sm shadow-xl shadow-amber-500/5 transition-all hover:bg-slate-800/80">
                    <div className="mb-4 flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-400">Avg Score</span>
                        <span className="rounded-full bg-amber-500/10 px-2 py-1 text-xs font-medium text-amber-500">Rating</span>
                    </div>
                    <div className="text-3xl font-bold text-white">84%</div>
                    <div className="mt-2 text-sm text-slate-500">
                        Across all frameworks
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                {/* Main Section */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-8">
                        <h3 className="text-xl font-bold text-white mb-6">Recent Activities</h3>
                        <div className="space-y-6">
                            {[
                                { title: "ISO 27001 Internal Audit", status: "In Progress", color: "bg-blue-500" },
                                { title: "SOC 2 Type II Readiness", status: "Planned", color: "bg-slate-500" },
                                { title: "GDPR Data Processing", status: "Completed", color: "bg-emerald-500" },
                            ].map((item, i) => (
                                <div key={i} className="flex items-center justify-between py-4 border-b border-slate-800 last:border-0 hover:bg-slate-800/20 px-4 rounded-xl transition-all">
                                    <div className="flex items-center space-x-4">
                                        <div className={`h-2.5 w-2.5 rounded-full ${item.color}`}></div>
                                        <div>
                                            <div className="text-sm font-medium text-white">{item.title}</div>
                                            <div className="text-xs text-slate-500">Modified 2 hours ago</div>
                                        </div>
                                    </div>
                                    <div className="text-xs font-medium text-slate-400">{item.status}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Sidebar Section */}
                <div className="space-y-6">
                    <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-blue-600/20 to-indigo-600/20 bg-slate-900/50 p-8 transition-all hover:from-blue-600/30 hover:to-indigo-600/30">
                        <h3 className="text-lg font-bold text-white mb-2">Next Audit</h3>
                        <p className="text-sm text-slate-400 mb-6">System Security Review scheduled for Feb 24</p>
                        <button className="w-full rounded-xl bg-white py-3 text-sm font-bold text-slate-900 hover:bg-slate-100 transition-all shadow-xl shadow-white/10">
                            View Schedule
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

"use client";

import { useEffect, useState } from "react";
import { fetchWithAuth } from "@/lib/api";
import Link from "next/link";
import { Plus, Calendar, Shield, User, ChevronRight } from "lucide-react";

interface Audit {
    id: string;
    title: string;
    audit_type: string;
    standard: string;
    status: string;
    start_date: string;
    end_date: string;
    lead_auditor_name: string;
}

export default function AuditsPage() {
    const [audits, setAudits] = useState<Audit[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadAudits() {
            try {
                const res = await fetchWithAuth("/audits");
                if (res.ok) {
                    const data = await res.json();
                    setAudits(data);
                }
            } catch (err) {
                console.error("Failed to load audits", err);
            } finally {
                setLoading(false);
            }
        }

        loadAudits();
    }, []);

    const getStatusColor = (status: string) => {
        switch (status) {
            case "PLANNED": return "bg-blue-500/10 text-blue-500 border-blue-500/20";
            case "IN_PROGRESS": return "bg-amber-500/10 text-amber-500 border-amber-500/20";
            case "COMPLETED": return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
            case "APPROVED": return "bg-indigo-500/10 text-indigo-500 border-indigo-500/20";
            default: return "bg-slate-500/10 text-slate-500 border-slate-500/20";
        }
    };

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Audits</h1>
                    <p className="text-slate-400 mt-1">Manage and track your compliance assessments.</p>
                </div>
                <button className="flex items-center space-x-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-500 transition-all">
                    <Plus className="h-4 w-4" />
                    <span>Plan New Audit</span>
                </button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm shadow-xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-slate-800 bg-slate-800/30">
                                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Audit Info</th>
                                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Standard</th>
                                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Status</th>
                                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Dates</th>
                                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {audits.map((audit) => (
                                <tr key={audit.id} className="group hover:bg-slate-800/40 transition-colors">
                                    <td className="px-6 py-5">
                                        <div className="flex flex-col">
                                            <span className="font-semibold text-white group-hover:text-blue-400 transition-colors">{audit.title}</span>
                                            <div className="mt-1 flex items-center space-x-2 text-xs text-slate-500">
                                                <User className="h-3 w-3" />
                                                <span>{audit.lead_auditor_name}</span>
                                                <span>•</span>
                                                <span>{audit.audit_type}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center space-x-2">
                                            <Shield className="h-4 w-4 text-slate-400" />
                                            <span className="text-sm text-slate-300 font-medium">{audit.standard}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${getStatusColor(audit.status)}`}>
                                            {audit.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center space-x-2 text-xs text-slate-400">
                                            <Calendar className="h-3.5 w-3.5" />
                                            <span>{new Date(audit.start_date).toLocaleDateString()}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5 text-right">
                                        <Link
                                            href={`/dashboard/audits/${audit.id}`}
                                            className="inline-flex items-center space-x-1 text-sm font-medium text-blue-500 hover:text-blue-400 transition-colors"
                                        >
                                            <span>Manage</span>
                                            <ChevronRight className="h-4 w-4" />
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                            {audits.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                                        No audits found. Start by planning your first audit.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

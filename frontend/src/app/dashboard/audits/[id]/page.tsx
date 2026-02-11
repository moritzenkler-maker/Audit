"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { fetchWithAuth } from "@/lib/api";
import Link from "next/link";
import {
    ArrowLeft,
    Calendar,
    Shield,
    User,
    CheckCircle2,
    AlertCircle,
    PlayCircle,
    Clock
} from "lucide-react";

interface Audit {
    id: string;
    title: string;
    description: string;
    audit_type: string;
    standard: string;
    status: string;
    start_date: string;
    end_date: string;
    lead_auditor: {
        first_name: string;
        last_name: string;
        email: string;
    };
    checklists_count: number;
    findings_count: number;
}

export default function AuditDetailPage() {
    const { id } = useParams();
    const [audit, setAudit] = useState<Audit | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadAudit() {
            try {
                const res = await fetchWithAuth(`/audits/${id}`);
                if (res.ok) {
                    const data = await res.json();
                    setAudit(data);
                }
            } catch (err) {
                console.error("Failed to load audit", err);
            } finally {
                setLoading(false);
            }
        }

        if (id) loadAudit();
    }, [id]);

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
            </div>
        );
    }

    if (!audit) return (
        <div className="text-center py-12">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white">Audit not found</h2>
            <Link href="/dashboard/audits" className="mt-4 text-blue-500 hover:underline inline-block">Back to Audits</Link>
        </div>
    );

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Link href="/dashboard/audits" className="inline-flex items-center space-x-2 text-slate-400 hover:text-white transition-colors">
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Audits</span>
            </Link>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <span className="inline-flex items-center rounded-full bg-blue-500/10 px-2.5 py-0.5 text-xs font-medium text-blue-500 border border-blue-500/20 mb-3">
                        {audit.audit_type} // {audit.standard}
                    </span>
                    <h1 className="text-4xl font-bold text-white tracking-tight">{audit.title}</h1>
                    <p className="mt-2 text-slate-400 max-w-2xl">{audit.description}</p>
                </div>
                <div className="flex items-center space-x-4">
                    <Link
                        href={`/dashboard/audits/${id}/execute`}
                        className="flex items-center space-x-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-500 transition-all"
                    >
                        <PlayCircle className="h-4 w-4" />
                        <span>Start Execution</span>
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                    <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-8 backdrop-blur-sm">
                        <h3 className="text-lg font-bold text-white mb-6">Audit Progress</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                            <div className="flex items-center space-x-4">
                                <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                                    <CheckCircle2 className="h-6 w-6 text-blue-500" />
                                </div>
                                <div>
                                    <div className="text-2xl font-bold text-white">{audit.checklists_count}</div>
                                    <div className="text-xs text-slate-500 uppercase font-semibold tracking-wider">Checklist Items</div>
                                </div>
                            </div>
                            <div className="flex items-center space-x-4">
                                <div className="h-12 w-12 rounded-xl bg-red-500/10 flex items-center justify-center border border-red-500/20">
                                    <AlertCircle className="h-6 w-6 text-red-500" />
                                </div>
                                <div>
                                    <div className="text-2xl font-bold text-white">{audit.findings_count}</div>
                                    <div className="text-xs text-slate-500 uppercase font-semibold tracking-wider">Identified Findings</div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-10 pt-10 border-t border-slate-800">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium text-slate-400">Total Completion</span>
                                <span className="text-sm font-bold text-white">0%</span>
                            </div>
                            <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                                <div className="h-full bg-blue-500 w-0" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-sm">
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">Details</h3>
                        <div className="space-y-4">
                            <div className="flex items-center space-x-3 text-sm">
                                <Calendar className="h-4 w-4 text-slate-500" />
                                <span className="text-slate-300">Start: {new Date(audit.start_date).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center space-x-3 text-sm">
                                <Calendar className="h-4 w-4 text-slate-500" />
                                <span className="text-slate-300">End: {new Date(audit.end_date).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center space-x-3 text-sm">
                                <User className="h-4 w-4 text-slate-500" />
                                <span className="text-slate-300">Auditor: {audit.lead_auditor.first_name} {audit.lead_auditor.last_name}</span>
                            </div>
                            <div className="flex items-center space-x-3 text-sm">
                                <Clock className="h-4 w-4 text-slate-500" />
                                <span className={`px-2 py-0.5 rounded text-xs font-semibold ${audit.status === 'IN_PROGRESS' ? 'bg-amber-500/10 text-amber-500' : 'bg-slate-800 text-slate-400'}`}>
                                    Status: {audit.status}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

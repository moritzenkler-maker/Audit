"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { fetchWithAuth } from "@/lib/api";
import Link from "next/link";
import {
    ArrowLeft,
    ChevronLeft,
    ChevronRight,
    CheckCircle2,
    Circle,
    HelpCircle,
    AlertTriangle,
    Save,
    Info
} from "lucide-react";

interface ChecklistItem {
    id: string;
    checklist_item_id: string;
    control_id: string;
    question: string;
    description: string;
    requirement: boolean;
    response: {
        id: string;
        rating: string;
        response_text: string;
    } | null;
}

export default function AuditExecutionPage() {
    const { id } = useParams();
    const router = useRouter();
    const [items, setItems] = useState<ChecklistItem[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);

    // Current response state
    const [rating, setRating] = useState<string>("");
    const [responseText, setResponseText] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        async function loadChecklist() {
            try {
                const res = await fetchWithAuth(`/audits/${id}/checklist`);
                if (res.ok) {
                    const data = await res.json();
                    setItems(data);

                    if (data.length > 0) {
                        const firstItem = data[0];
                        if (firstItem.response) {
                            setRating(firstItem.response.rating);
                            setResponseText(firstItem.response.response_text || "");
                        }
                    }
                }
            } catch (err) {
                console.error("Failed to load checklist", err);
            } finally {
                setLoading(false);
            }
        }

        if (id) loadChecklist();
    }, [id]);

    const currentItem = items[currentIndex];

    const handleNext = () => {
        if (currentIndex < items.length - 1) {
            const nextIndex = currentIndex + 1;
            const nextItem = items[nextIndex];
            setCurrentIndex(nextIndex);
            setRating(nextItem.response?.rating || "");
            setResponseText(nextItem.response?.response_text || "");
        }
    };

    const handlePrev = () => {
        if (currentIndex > 0) {
            const prevIndex = currentIndex - 1;
            const prevItem = items[prevIndex];
            setCurrentIndex(prevIndex);
            setRating(prevItem.response?.rating || "");
            setResponseText(prevItem.response?.response_text || "");
        }
    };

    const handleSave = async () => {
        if (!currentItem) return;
        setSaving(true);
        try {
            const res = await fetchWithAuth("/responses", {
                method: "POST",
                body: JSON.stringify({
                    audit_id: id,
                    checklist_item_id: currentItem.checklist_item_id,
                    rating,
                    response_text: responseText
                })
            });

            if (res.ok) {
                const data = await res.json();
                // Update local items state
                const newItems = [...items];
                newItems[currentIndex].response = data.response;
                setItems(newItems);

                // Auto-advance if not at the end
                if (currentIndex < items.length - 1) {
                    setTimeout(handleNext, 300);
                }
            }
        } catch (err) {
            console.error("Failed to save response", err);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-950">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
            </div>
        );
    }

    if (!items.length) return (
        <div className="text-center py-20 px-8">
            <HelpCircle className="h-16 w-16 text-slate-600 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-white mb-4">No checklist assigned to this audit</h2>
            <Link href={`/dashboard/audits/${id}`} className="text-blue-500 hover:underline">Return to Audit Detail</Link>
        </div>
    );

    const progress = ((currentIndex + 1) / items.length) * 100;

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col -m-4 lg:-m-8">
            {/* Top Header */}
            <div className="flex items-center justify-between px-8 py-4 border-b border-slate-800 bg-slate-900/50 backdrop-blur-xl">
                <div className="flex items-center space-x-4">
                    <Link href={`/dashboard/audits/${id}`} className="p-2 rounded-lg hover:bg-slate-800 transition-colors">
                        <ArrowLeft className="h-5 w-5 text-slate-400" />
                    </Link>
                    <div>
                        <h1 className="text-sm font-bold text-white uppercase tracking-widest leading-none">Executing Audit</h1>
                        <p className="text-xs text-slate-500 mt-1">{currentIndex + 1} of {items.length} Questions</p>
                    </div>
                </div>

                <div className="hidden md:flex flex-col items-end w-48">
                    <div className="text-[10px] text-slate-500 uppercase font-bold mb-1">Total Progress {Math.round(progress)}%</div>
                    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${progress}%` }} />
                    </div>
                </div>
            </div>

            {/* Main Execution Area */}
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">

                {/* Left Side: Question */}
                <div className="flex-1 overflow-y-auto p-8 lg:p-12 space-y-8 bg-slate-950">
                    <div className="max-w-3xl mx-auto space-y-8">
                        <div>
                            <span className="text-xs font-bold text-blue-500 uppercase tracking-widest">{currentItem.control_id}</span>
                            <h2 className="text-2xl lg:text-3xl font-bold text-white mt-2 leading-tight">
                                {currentItem.question}
                            </h2>
                        </div>

                        <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-6 space-y-4">
                            <div className="flex items-start space-x-3">
                                <Info className="h-5 w-5 text-slate-500 mt-0.5" />
                                <div>
                                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Guidance</h4>
                                    <p className="text-sm text-slate-300 leading-relaxed italic">{currentItem.description || "No additional guidance provided for this item."}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side: Response Form */}
                <div className="w-full md:w-[400px] lg:w-[480px] bg-slate-900/50 border-l border-slate-800 p-8 flex flex-col overflow-y-auto">
                    <div className="flex-1 space-y-10">
                        <section>
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Compliance Rating</h3>
                            <div className="grid grid-cols-2 gap-3">
                                {[
                                    { val: "COMPLIANT", label: "Compliant", color: "border-emerald-500/50 text-emerald-500 bg-emerald-500/5 hover:bg-emerald-500/10" },
                                    { val: "PARTIAL", label: "Partial", color: "border-amber-500/50 text-amber-500 bg-amber-500/5 hover:bg-amber-500/10" },
                                    { val: "NON_COMPLIANT", label: "Non-Compliant", color: "border-red-500/50 text-red-500 bg-red-500/5 hover:bg-red-500/10" },
                                    { val: "NOT_APPLICABLE", label: "N/A", color: "border-slate-500/50 text-slate-300 bg-slate-500/5 hover:bg-slate-500/10" },
                                ].map((opt) => (
                                    <button
                                        key={opt.val}
                                        onClick={() => setRating(opt.val)}
                                        className={`px-4 py-8 rounded-2xl border text-sm font-bold transition-all flex flex-col items-center justify-center space-y-2 ${rating === opt.val
                                                ? opt.color.split(' ').filter(c => !c.startsWith('hover')).join(' ') + ' ring-2 ring-inset scale-[0.98]'
                                                : 'border-slate-800 text-slate-500 hover:border-slate-700 hover:text-slate-400'
                                            }`}
                                    >
                                        {rating === opt.val ? <CheckCircle2 className="h-6 w-6 mb-1" /> : <Circle className="h-6 w-6 mb-1 opacity-20" />}
                                        <span>{opt.label}</span>
                                    </button>
                                ))}
                            </div>
                        </section>

                        <section>
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Auditor Response</h3>
                            <textarea
                                value={responseText}
                                onChange={(e) => setResponseText(e.target.value)}
                                placeholder="Describe evidence collected and observation..."
                                className="w-full h-40 rounded-2xl bg-black/40 border border-slate-800 p-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all placeholder-slate-600 resize-none"
                            />
                        </section>
                    </div>

                    <div className="mt-10 space-y-4">
                        <button
                            onClick={handleSave}
                            disabled={saving || !rating}
                            className="w-full flex items-center justify-center space-x-2 rounded-2xl bg-blue-600 py-4 text-sm font-bold text-white hover:bg-blue-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-blue-600/20"
                        >
                            {saving ? (
                                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                            ) : (
                                <>
                                    <Save className="h-5 w-5" />
                                    <span>Save Response</span>
                                </>
                            )}
                        </button>

                        <div className="flex items-center space-x-3">
                            <button
                                onClick={handlePrev}
                                disabled={currentIndex === 0}
                                className="flex-1 flex items-center justify-center space-x-2 rounded-xl bg-slate-800 py-3 text-xs font-bold text-slate-300 hover:bg-slate-700 transition-all disabled:opacity-30"
                            >
                                <ChevronLeft className="h-4 w-4" />
                                <span>Previous</span>
                            </button>
                            <button
                                onClick={handleNext}
                                disabled={currentIndex === items.length - 1}
                                className="flex-1 flex items-center justify-center space-x-2 rounded-xl bg-slate-800 py-3 text-xs font-bold text-slate-300 hover:bg-slate-700 transition-all disabled:opacity-30"
                            >
                                <span>Next</span>
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

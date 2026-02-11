"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    ShieldCheck,
    LayoutDashboard,
    FileText,
    Plug,
    Files,
    Settings,
    Shield
} from "lucide-react";

const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Audits", href: "/dashboard/audits", icon: FileText },
    { name: "Control Library", href: "/dashboard/controls", icon: ShieldCheck },
    { name: "My Policies", href: "/dashboard/policies", icon: FileText },
    { name: "Integrations", href: "/dashboard/integrations", icon: Plug },
    { name: "Evidence", href: "/dashboard/evidence", icon: Files },
];

export function Sidebar({ className }: { className?: string }) {
    const pathname = usePathname();

    return (
        <aside className={cn("hidden md:flex flex-col w-72 h-screen border-r border-slate-800 bg-slate-900/40 backdrop-blur-xl transition-all duration-300", className)}>
            <div className="flex h-16 items-center px-8 border-b border-slate-800/50">
                <Link href="/dashboard" className="flex items-center gap-3 group">
                    <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/30 group-hover:scale-110 transition-transform">
                        <Shield className="h-5 w-5 fill-white/20" />
                    </div>
                    <span className="text-xl font-bold tracking-tight text-white group-hover:text-blue-400 transition-colors">
                        Audit<span className="text-blue-500">Ready</span>
                    </span>
                </Link>
            </div>

            <div className="flex-1 overflow-y-auto py-8">
                <div className="px-4 mb-4">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] px-4">Menu</p>
                </div>
                <nav className="px-4 space-y-1">
                    {navigation.map((item) => {
                        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={cn(
                                    "group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200",
                                    isActive
                                        ? "bg-blue-600 text-white shadow-xl shadow-blue-600/20"
                                        : "text-slate-400 hover:text-white hover:bg-white/5"
                                )}
                            >
                                <item.icon className={cn(
                                    "h-5 w-5 transition-colors",
                                    isActive ? "text-white" : "text-slate-500 group-hover:text-white"
                                )} />
                                {item.name}
                                {isActive && (
                                    <div className="ml-auto h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                                )}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="p-6 mt-auto">
                <Link
                    href="/dashboard/settings"
                    className={cn(
                        "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all",
                        pathname === "/dashboard/settings"
                            ? "bg-slate-800 text-white"
                            : "text-slate-400 hover:text-white hover:bg-white/5"
                    )}
                >
                    <Settings className="h-5 w-5" />
                    <span>Settings</span>
                </Link>
            </div>
        </aside>
    );
}

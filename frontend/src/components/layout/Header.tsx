"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { LogOut, User, Search, Bell } from "lucide-react";

export function Header() {
    const [userName, setUserName] = useState("User");
    const router = useRouter();

    useEffect(() => {
        const userJson = localStorage.getItem("user");
        if (userJson) {
            try {
                const user = JSON.parse(userJson);
                setUserName(`${user.first_name} ${user.last_name}`);
            } catch (e) {
                console.error("Failed to parse user", e);
            }
        }
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");
        router.push("/login");
    };

    return (
        <header className="flex h-16 items-center gap-4 border-b border-slate-800 bg-slate-900/50 px-8 backdrop-blur-md">
            <div className="w-full flex-1">
                <div className="relative max-w-md group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                    <input
                        type="text"
                        placeholder="Search audits, controls, or evidence..."
                        className="w-full bg-slate-800/50 border border-slate-700 rounded-xl py-2 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
                    />
                </div>
            </div>

            <div className="flex items-center space-x-6">
                <button className="relative text-slate-400 hover:text-white transition-colors">
                    <Bell className="h-5 w-5" />
                    <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-blue-500 border-2 border-slate-900"></span>
                </button>

                <div className="h-8 w-px bg-slate-800"></div>

                <div className="flex items-center space-x-4 group cursor-pointer">
                    <div className="text-right hidden sm:block">
                        <div className="text-xs font-bold text-white tracking-wide">{userName}</div>
                        <div className="text-[10px] text-blue-500 uppercase font-bold tracking-widest">Auditor</div>
                    </div>

                    <div className="relative group">
                        <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold shadow-lg shadow-blue-600/20 group-hover:scale-105 transition-all">
                            {userName.charAt(0)}
                        </div>

                        {/* Simple dropdown for logout */}
                        <div className="absolute right-0 mt-2 w-48 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                            <button className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm text-slate-400 hover:bg-slate-800 hover:text-white transition-all">
                                <User className="h-4 w-4" />
                                <span>Profile</span>
                            </button>
                            <div className="my-1 border-t border-slate-800"></div>
                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm text-red-500 hover:bg-red-500/10 transition-all font-medium"
                            >
                                <LogOut className="h-4 w-4" />
                                <span>Sign out</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}

import Link from "next/link";
import { Shield, Lock, Zap, BarChart3, ChevronRight } from "lucide-react";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-white overflow-hidden">
      {/* Background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/20 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <header className="relative z-10 flex items-center justify-between px-8 py-6 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/30">
            <Shield className="h-6 w-6 text-white" />
          </div>
          <span className="text-2xl font-bold tracking-tight">Audit<span className="text-blue-500">Ready</span></span>
        </div>
        <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-400">
          <Link href="#features" className="hover:text-white transition-colors">Features</Link>
          <Link href="#solutions" className="hover:text-white transition-colors">Solutions</Link>
          <Link href="#pricing" className="hover:text-white transition-colors">Pricing</Link>
        </nav>
        <div className="flex items-center space-x-4">
          <Link href="/login" className="text-sm font-semibold hover:text-blue-400 transition-colors">Sign In</Link>
          <Link href="/login" className="px-5 py-2.5 rounded-xl bg-white text-slate-950 text-sm font-bold hover:bg-slate-200 transition-all shadow-xl shadow-white/5">
            Get Started
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-8 text-center max-w-5xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-widest mb-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <Zap className="h-3.5 w-3.5" />
          <span>Next-Gen Compliance Platform</span>
        </div>

        <h1 className="text-5xl lg:text-8xl font-black tracking-tighter leading-[0.9] mb-8 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-150">
          Automate your <br />
          <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">Compliance Journey.</span>
        </h1>

        <p className="text-lg lg:text-xl text-slate-400 max-w-2xl mb-12 animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-300">
          AuditReady helps modern teams automate evidence collection, manage controls, and breeze through audits with confidence.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-500">
          <Link href="/login">
            <button className="px-8 py-4 rounded-2xl bg-blue-600 text-white font-bold hover:bg-blue-500 transition-all flex items-center space-x-3 shadow-2xl shadow-blue-600/40 group">
              <span>Start your free trial</span>
              <ChevronRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </Link>
          <button className="px-8 py-4 rounded-2xl bg-slate-900 border border-slate-800 text-white font-bold hover:bg-slate-800 transition-all">
            Watch Demo
          </button>
        </div>

        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 w-full animate-in fade-in slide-in-from-bottom-16 duration-1000 delay-700">
          <div className="p-8 rounded-3xl border border-slate-800 bg-slate-900/40 backdrop-blur-sm text-left group hover:border-blue-500/50 transition-all">
            <div className="h-12 w-12 rounded-2xl bg-blue-600/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Lock className="h-6 w-6 text-blue-500" />
            </div>
            <h3 className="text-xl font-bold mb-3">Enterprise Security</h3>
            <p className="text-slate-500 text-sm leading-relaxed">Built with the highest security standards to protect your most sensitive audit data and evidence.</p>
          </div>
          <div className="p-8 rounded-3xl border border-slate-800 bg-slate-900/40 backdrop-blur-sm text-left group hover:border-indigo-500/50 transition-all">
            <div className="h-12 w-12 rounded-2xl bg-indigo-600/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Zap className="h-6 w-6 text-indigo-500" />
            </div>
            <h3 className="text-xl font-bold mb-3">Automated Collection</h3>
            <p className="text-slate-500 text-sm leading-relaxed">Connect your cloud infrastructure and SaaS apps to automatically collect evidence in real-time.</p>
          </div>
          <div className="p-8 rounded-3xl border border-slate-800 bg-slate-900/40 backdrop-blur-sm text-left group hover:border-purple-500/50 transition-all">
            <div className="h-12 w-12 rounded-2xl bg-purple-600/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <BarChart3 className="h-6 w-6 text-purple-500" />
            </div>
            <h3 className="text-xl font-bold mb-3">Unified Dashboard</h3>
            <p className="text-slate-500 text-sm leading-relaxed">Get a bird's eye view of your compliance posture across ISO 27001, SOC 2, and other frameworks.</p>
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-slate-900 mt-20 py-12 px-8 text-center text-slate-600 text-sm">
        &copy; 2026 AuditReady. All rights reserved.
      </footer>
    </div>
  );
}

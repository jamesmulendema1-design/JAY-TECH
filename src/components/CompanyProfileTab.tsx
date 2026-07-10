import React from 'react';
import { ArrowLeft, Cpu, ShieldCheck, Award, Globe, Leaf, Database, Sparkles } from 'lucide-react';

interface CompanyProfileTabProps {
  user: any;
  onTabChange?: (tab: any) => void;
}

export default function CompanyProfileTab({ user, onTabChange }: CompanyProfileTabProps) {
  return (
    <div id="company-profile-tab-root" className="space-y-6">
      {onTabChange && (
        <div className="flex items-center justify-between pb-2 border-b border-slate-800/80 mb-2">
          <button
            onClick={() => onTabChange('dashboard')}
            className="flex items-center gap-1.5 text-sm font-black text-slate-300 hover:text-white cursor-pointer active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5" /> Back to Dashboard
          </button>
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Company Profile</span>
        </div>
      )}

      {/* HERO BANNER SECTION */}
      <div className="bg-gradient-to-r from-[#0A3D91] to-[#072B68] p-6 sm:p-10 rounded-3xl border border-[#252830] text-white relative overflow-hidden space-y-4">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="relative z-10 space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full border border-white/10 text-[10px] font-black text-accent uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" /> High-Performance Infrastructure
          </div>
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-white tracking-tight">
            Zambia's Premier High-Frequency Cloud Processing Gateway
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            We provide next-generation distributed computational power and hardware rental services across Southern Africa. Our mission is to democratize high-yield digital server computing for retail investors.
          </p>
        </div>
      </div>

      {/* STATS HIGHLIGHT ROW */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#181a20] p-5 rounded-2xl border border-[#252830] text-center space-y-1">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Active Core Nodes</p>
          <p className="font-mono text-2xl font-black text-accent">14,250+</p>
        </div>
        <div className="bg-[#181a20] p-5 rounded-2xl border border-[#252830] text-center space-y-1">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Processing Power</p>
          <p className="font-mono text-2xl font-black text-emerald-400">1.8 ExaFlops</p>
        </div>
        <div className="bg-[#181a20] p-5 rounded-2xl border border-[#252830] text-center space-y-1">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Registered Investors</p>
          <p className="font-mono text-2xl font-black text-white">50,000+</p>
        </div>
        <div className="bg-[#181a20] p-5 rounded-2xl border border-[#252830] text-center space-y-1">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Green Energy Ratio</p>
          <p className="font-mono text-2xl font-black text-secondary">92.5% Solar</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COMPACT INFO */}
        <div className="lg:col-span-7 bg-[#181a20] p-6 sm:p-8 rounded-2xl border border-[#252830] space-y-6 text-white">
          <div className="border-b border-[#252830] pb-4">
            <h3 className="font-display font-extrabold text-xl text-white">Our Technology & Legitimacy</h3>
            <p className="text-xs text-slate-400 mt-1">Legally registered cloud infrastructure rental partner</p>
          </div>

          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p>
              Founded with the vision of offering retail investors direct access to computational yield rewards, our brand operates cutting-edge, water-cooled processing facilities located in green energy corridors. By renting out specific high-efficiency GPU and CPU cores, you earn continuous passive rewards relative to your selected node category.
            </p>
            <p>
              Your security and regulatory peace of mind is our absolute priority. We partner with leading payment service providers and fully support Zambian mobile money networks (Airtel, MTN, Zamtel) for rapid, fee-free capital management.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="flex items-start gap-3 bg-[#20232b] p-4 rounded-xl border border-[#2e323d]">
              <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-white text-xs sm:text-sm">Regulated Safe Escrow</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Capital deposits and accumulated node returns are backed by solid liquidity protocols.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-[#20232b] p-4 rounded-xl border border-[#2e323d]">
              <Database className="w-6 h-6 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-white text-xs sm:text-sm">Redundant Cooling Nodes</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Continuous 99.99% system uptime via redundant sub-cooling units and power backups.</p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT CORE VALUE / CREDENTIALS */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#181a20] p-6 rounded-2xl border border-[#252830] space-y-5 text-white">
            <div className="flex items-center gap-2 border-b border-[#252830] pb-3">
              <Award className="w-5 h-5 text-accent" />
              <h4 className="font-display font-extrabold text-base">Key Features</h4>
            </div>

            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <Cpu className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-bold text-xs sm:text-sm text-slate-200">Scale on Demand</h5>
                  <p className="text-[11px] text-slate-400 mt-0.5">Easily start renting with as low as K150 and immediately claim daily yields.</p>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Globe className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-bold text-xs sm:text-sm text-slate-200">Global Processing Network</h5>
                  <p className="text-[11px] text-slate-400 mt-0.5">Computational hardware clusters operating globally with seamless local payouts.</p>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Leaf className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-bold text-xs sm:text-sm text-slate-200">92%+ Solar Powered</h5>
                  <p className="text-[11px] text-slate-400 mt-0.5">Committed to sustainable computation by relying almost exclusively on clean solar power.</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="bg-[#0e1726] border border-[#1e2e46]/60 p-6 rounded-2xl text-center space-y-3">
            <h4 className="font-display font-black text-white text-sm uppercase tracking-wider">Start Renting Cores</h4>
            <p className="text-xs text-slate-300">
              Access the high performance "Rent Servers" tab from your sidebar menu to activate your daily returns today.
            </p>
            <button
              onClick={() => onTabChange && onTabChange('servers')}
              className="w-full py-2.5 bg-[#0A3D91] hover:bg-[#072B68] text-white font-black rounded-xl text-xs sm:text-sm transition-all cursor-pointer shadow-md"
            >
              Browse Available Servers
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

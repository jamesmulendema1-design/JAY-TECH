import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Coins, 
  TrendingUp, 
  ArrowUpRight, 
  HelpCircle, 
  Activity, 
  Server, 
  Calendar,
  Wallet,
  ArrowDownLeft,
  ChevronRight
} from 'lucide-react';

interface EarningsTabProps {
  user: any;
  onTabChange?: (tab: any) => void;
}

export default function EarningsTab({ user, onTabChange }: EarningsTabProps) {
  const [projectionDays, setProjectionDays] = useState<number>(30);

  // Calculations
  const investmentProfit = user.profit || 0;
  const affiliateProfit = user.referralEarnings || 0;
  const totalEarnings = investmentProfit + affiliateProfit;
  
  const totalWithdrawals = user.withdrawn || 0;
  
  const dailyIncome = user.purchasedServers?.reduce((sum: number, srv: any) => sum + srv.dailyReturn, 0) || 0;

  // Projections
  const projectedReturn = dailyIncome * projectionDays;

  return (
    <div className="space-y-6">
      {onTabChange && (
        <div className="flex items-center justify-between pb-2 border-b border-slate-800/80 mb-2">
          <button
            onClick={() => onTabChange('dashboard')}
            className="flex items-center gap-1.5 text-sm font-black text-slate-300 hover:text-white cursor-pointer active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5" /> Back to Dashboard
          </button>
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Financial Portal</span>
        </div>
      )}

      {/* HEADER SECTION */}
      <div className="space-y-1">
        <h2 className="font-display font-extrabold text-2xl text-white tracking-tight">Financial Earnings Ledger</h2>
        <p className="text-xs text-slate-400">Monitor your accumulated platform earnings, active withdrawals, and compound cloud machine yields.</p>
      </div>

      {/* METRICS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* TOTAL EARNINGS */}
        <div className="bg-gradient-to-br from-[#12141c] to-[#181d2c] p-6 rounded-2xl border border-blue-900/30 shadow-md relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-blue-400 uppercase font-black tracking-wider block">Total Earnings</span>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Coins className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="font-mono font-black text-3xl text-white">
              K{totalEarnings.toLocaleString('en-ZM', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-[10px] text-gray-500 mt-1 leading-normal">
              Accumulated balance gained from hardware yields and referral incentives.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/60 grid grid-cols-2 gap-2 text-[10px]">
            <div>
              <span className="text-gray-500 block font-semibold">Nodes Profit</span>
              <span className="text-slate-200 font-mono font-bold">K{investmentProfit.toLocaleString()}</span>
            </div>
            <div>
              <span className="text-gray-500 block font-semibold">Affiliate Commission</span>
              <span className="text-slate-200 font-mono font-bold">K{affiliateProfit.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* TOTAL WITHDRAWALS */}
        <div className="bg-gradient-to-br from-[#12141c] to-[#20151a] p-6 rounded-2xl border border-red-950/40 shadow-md relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-red-400 uppercase font-black tracking-wider block">Total Withdrawals</span>
            <div className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
              <ArrowUpRight className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="font-mono font-black text-3xl text-white">
              {totalWithdrawals > 0 
                ? `K${totalWithdrawals.toLocaleString('en-ZM', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` 
                : '00'}
            </h3>
            <p className="text-[10px] text-gray-500 mt-1 leading-normal">
              Payouts successfully cleared and dispatched to Airtel/MTN mobile wallets.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[10px]">
            <span className="text-gray-500 font-semibold">Cleared Outflows</span>
            <span className="text-red-400 font-mono font-bold">
              {totalWithdrawals > 0 ? `K${totalWithdrawals.toLocaleString()}` : '00'}
            </span>
          </div>
        </div>

        {/* DAILY INCOME */}
        <div className="bg-gradient-to-br from-[#12141c] to-[#14201c] p-6 rounded-2xl border border-emerald-950/40 shadow-md relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-emerald-400 uppercase font-black tracking-wider block">Daily Income</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 animate-pulse">
              <TrendingUp className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="font-mono font-black text-3xl text-emerald-400">
              K{dailyIncome.toLocaleString('en-ZM', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-[10px] text-gray-500 mt-1 leading-normal">
              Active real-time yield accumulated from your rented computing core nodes.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[10px]">
            <span className="text-gray-500 font-semibold">Active Rigs</span>
            <span className="text-emerald-400 font-mono font-bold">
              {user.purchasedServers?.length || 0} Servers Configured
            </span>
          </div>
        </div>
      </div>

      {/* DETAILS BREAKDOWN & INTERACTIVE CALCULATOR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
        
        {/* ACTIVE NODES BREAKDOWN */}
        <div className="lg:col-span-7 bg-[#13141a] p-6 rounded-2xl border border-slate-850 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Server className="w-5 h-5 text-indigo-400" />
            <h3 className="font-display font-bold text-sm text-white">Daily Yield Breakdown by Hardware</h3>
          </div>

          {!user.purchasedServers || user.purchasedServers.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-900 flex items-center justify-center text-gray-600 mx-auto border border-slate-800">
                <Activity className="w-5 h-5" />
              </div>
              <p className="text-xs text-gray-500">You do not have any active rented compute nodes.</p>
              {onTabChange && (
                <button
                  onClick={() => onTabChange('servers')}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Rent Your First Server
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {user.purchasedServers.map((srv: any, index: number) => (
                <div 
                  key={srv.id || index}
                  className="flex items-center justify-between p-3.5 bg-[#1a1b24] rounded-xl border border-slate-800 hover:border-slate-700 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                      <Server className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">{srv.serverName}</h4>
                      <p className="text-[9px] font-mono text-gray-500 mt-0.5">Purchased: {new Date(srv.purchasedAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-xs font-bold text-emerald-400">+K{srv.dailyReturn}/day</p>
                    <p className="text-[9px] text-gray-500">Days Active: {srv.daysActive}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* PROJECTION CALCULATOR */}
        <div className="lg:col-span-5 bg-[#13141a] p-6 rounded-2xl border border-slate-850 space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Calendar className="w-5 h-5 text-emerald-400" />
            <h3 className="font-display font-bold text-sm text-white">Interactive Returns Projection</h3>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-gray-400 uppercase tracking-wide">Projection Horizon</span>
                <span className="text-emerald-400 font-mono">{projectionDays} Days</span>
              </div>
              <input
                type="range"
                min="7"
                max="365"
                step="1"
                value={projectionDays}
                onChange={(e) => setProjectionDays(Number(e.target.value))}
                className="w-full h-2 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-emerald-500 border border-slate-800"
              />
              <div className="flex justify-between text-[9px] font-mono text-gray-500">
                <span>7 Days</span>
                <span>30 Days</span>
                <span>90 Days</span>
                <span>180 Days</span>
                <span>1 Year</span>
              </div>
            </div>

            <div className="bg-slate-900 p-4.5 rounded-xl border border-slate-800 space-y-4.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Current Daily Yield</span>
                <span className="font-mono font-bold text-white">K{dailyIncome.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Projected Duration</span>
                <span className="font-mono font-bold text-white">{projectionDays} Days</span>
              </div>
              <div className="h-px bg-slate-800 my-1" />
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs text-emerald-400 block font-bold uppercase tracking-wider">Estimated Returns</span>
                  <span className="text-[10px] text-gray-500 leading-tight">Without reinvestment</span>
                </div>
                <span className="font-mono font-black text-2xl text-emerald-400">
                  K{projectedReturn.toLocaleString('en-ZM', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            <div className="p-3.5 bg-[#181d2c]/60 rounded-xl border border-blue-950 text-[10.5px] text-blue-300 leading-relaxed">
              💡 <strong>Compound Tip:</strong> Reinvesting your active daily yield returns to procure additional computing core nodes exponentially increases your daily hardware income!
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

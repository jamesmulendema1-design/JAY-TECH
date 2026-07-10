import React, { useState, useEffect } from 'react';
import { Server, Cpu, Layers, TrendingUp, DollarSign, Calendar, ChevronRight, CheckCircle2, ShieldAlert, AlertCircle, HardDrive, ArrowLeft } from 'lucide-react';
import { ServerMachine, PurchasedServer } from '../types.js';

// @ts-ignore
import serverSilver from '../assets/images/server_silver_1783115694095.jpg';
// @ts-ignore
import serverGold from '../assets/images/server_gold_1783115706637.jpg';
// @ts-ignore
import serverPlatinum from '../assets/images/server_platinum_1783115720678.jpg';
// @ts-ignore
import serverEnterprise from '../assets/images/server_enterprise_1783115735839.jpg';
// @ts-ignore
import serverVip5Quantum from '../assets/images/quantum_server_rack_1783561872376.jpg';

const SERVER_IMAGES: Record<string, string> = {
  srv_silver: serverSilver,
  srv_gold: serverGold,
  srv_platinum: serverPlatinum,
  srv_enterprise: serverEnterprise,
  srv_quantum: serverVip5Quantum,
};

const VIP_SPECS: Record<string, {
  level: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  cardGlow: string;
  accentColor: string;
  btnColor: string;
  titleGlow: string;
}> = {
  srv_silver: {
    level: "VIP 1",
    badgeBg: "bg-slate-900/80",
    badgeText: "text-slate-300",
    badgeBorder: "border-slate-700/50",
    cardGlow: "hover:border-slate-500/50 hover:shadow-[0_0_15px_rgba(148,163,184,0.15)]",
    accentColor: "text-slate-400",
    btnColor: "bg-slate-700 hover:bg-slate-600 text-white",
    titleGlow: "text-white",
  },
  srv_gold: {
    level: "VIP 2",
    badgeBg: "bg-amber-950/80",
    badgeText: "text-amber-400 font-extrabold",
    badgeBorder: "border-amber-500/30",
    cardGlow: "hover:border-amber-500/60 hover:shadow-[0_0_20px_rgba(245,158,11,0.25)]",
    accentColor: "text-amber-400",
    btnColor: "bg-amber-500 hover:bg-amber-400 text-slate-950",
    titleGlow: "text-amber-200",
  },
  srv_platinum: {
    level: "VIP 3",
    badgeBg: "bg-cyan-950/80",
    badgeText: "text-cyan-400 font-extrabold",
    badgeBorder: "border-cyan-500/30",
    cardGlow: "hover:border-cyan-400/60 hover:shadow-[0_0_20px_rgba(34,211,238,0.3)]",
    accentColor: "text-cyan-400",
    btnColor: "bg-cyan-500 hover:bg-cyan-400 text-slate-950",
    titleGlow: "text-cyan-200",
  },
  srv_enterprise: {
    level: "VIP 4 Pro",
    badgeBg: "bg-emerald-950/80",
    badgeText: "text-emerald-400 font-extrabold",
    badgeBorder: "border-emerald-500/30",
    cardGlow: "hover:border-emerald-400/60 hover:shadow-[0_0_25px_rgba(52,211,153,0.35)]",
    accentColor: "text-emerald-400",
    btnColor: "bg-emerald-500 hover:bg-emerald-400 text-slate-950",
    titleGlow: "text-emerald-200",
  },
  srv_quantum: {
    level: "VIP 5 Elite",
    badgeBg: "bg-gradient-to-r from-purple-900/80 to-pink-900/80",
    badgeText: "text-pink-300 font-extrabold",
    badgeBorder: "border-pink-500/40",
    cardGlow: "hover:border-pink-500/60 hover:shadow-[0_0_30px_rgba(168,85,247,0.45)]",
    accentColor: "text-pink-400",
    btnColor: "bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 hover:to-pink-400 text-white",
    titleGlow: "text-pink-200",
  }
};

interface ServersTabProps {
  user: any;
  onRefreshProfile: () => void;
  onTabChange?: (tab: any) => void;
  hideHeaderCard?: boolean;
  hideMainHeader?: boolean;
}

export default function ServersTab({ user, onRefreshProfile, onTabChange, hideHeaderCard = false, hideMainHeader = false }: ServersTabProps) {
  const [servers, setServers] = useState<ServerMachine[]>([]);
  const [loading, setLoading] = useState(true);
  const [rentingServerId, setRentingServerId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const SHORT_CODES: Record<string, string> = {
    srv_silver: 'R1',
    srv_gold: 'R2',
    srv_platinum: 'R4',
    srv_enterprise: 'R6',
    srv_quantum: 'R8',
  };

  const fetchServers = async () => {
    try {
      const res = await fetch('/api/servers');
      if (res.ok) {
        const data = await res.json();
        setServers(data);
      }
    } catch (err) {
      console.error("Error fetching servers", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServers();
  }, []);

  const handleRentNow = async (server: ServerMachine) => {
    if (rentingServerId) return;
    setRentingServerId(server.id);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/user/buy-server', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: user.phone,
          serverId: server.id
        })
      });
      const data = await res.json();
      setRentingServerId(null);

      if (res.ok) {
        setSuccessMsg(`Congratulations! You have successfully joined the ${server.name} model (${SHORT_CODES[server.id] || 'RX'}). Your yields will start accumulating immediately.`);
        onRefreshProfile();
      } else {
        setErrorMsg(data.error || 'Server purchase failed.');
      }
    } catch (err) {
      setRentingServerId(null);
      setErrorMsg('Network connection error. Server rental offline.');
    }
  };

  const handleUnselectQuick = async (server: ServerMachine) => {
    if (rentingServerId) return;

    const purchasedList = (user.purchasedServers || []) as PurchasedServer[];
    const matching = purchasedList.filter(ps => ps.serverId === server.id);
    if (matching.length === 0) {
      setErrorMsg(`You do not have any active leases of model ${server.name} to unselect.`);
      return;
    }

    const targetInstance = matching[matching.length - 1];

    setRentingServerId(server.id);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/user/refund-server', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: user.phone,
          purchasedServerId: targetInstance.id
        })
      });
      const data = await res.json();
      setRentingServerId(null);

      if (res.ok) {
        setSuccessMsg(`Successfully unselected "${server.name}"! The money (K${server.price.toLocaleString()}) has been refunded to your wallet account.`);
        onRefreshProfile();
      } else {
        setErrorMsg(data.error || 'Server refund failed.');
      }
    } catch (err) {
      setRentingServerId(null);
      setErrorMsg('Network connection error. Server refund offline.');
    }
  };

  // Aggregated stats of purchased servers
  const activeServers: PurchasedServer[] = user.purchasedServers || [];
  const totalRentedCount = activeServers.length;
  const totalDailyReturn = activeServers.reduce((sum, s) => sum + s.dailyReturn, 0);
  const projected20DayReturn = activeServers.reduce((sum, s) => sum + (s.dailyReturn * 20), 0);

  return (
    <div id="servers-tab-container" className="space-y-6 py-4">
      {onTabChange && !hideMainHeader && (
        <div className="flex items-center justify-between pb-2 border-b border-slate-800/80 mb-2">
          <button
            onClick={() => onTabChange('dashboard')}
            className="flex items-center gap-1.5 text-sm font-black text-slate-300 hover:text-white cursor-pointer active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5" /> Back to Dashboard
          </button>
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Server Center</span>
        </div>
      )}

      {/* HEADER SECTION */}
      {!hideMainHeader && (
        <div className="border-[#252830] border-b pb-4">
          <h3 className="font-display font-extrabold text-2xl text-white tracking-tight flex items-center gap-2">
            <Server className="w-6 h-6 text-blue-400 animate-pulse" /> Cloud Server Computing Center
          </h3>
          <p className="text-xs text-slate-400 mt-1">Rent dedicated server machines to process cloud tasks and harvest daily high-yield passive returns.</p>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm flex flex-col gap-3 shadow-xs">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 mt-0.5" />
            <div>
              <p className="font-bold text-slate-900">Transaction Confirmed</p>
              <p className="text-xs text-slate-700/90 mt-1">{successMsg}</p>
            </div>
          </div>
          {onTabChange && (
            <div className="flex gap-2.5 mt-1 border-t border-emerald-200/30 pt-2.5">
              <button
                onClick={() => onTabChange('joined_servers')}
                className="px-4 py-2 bg-[#0A3D91] hover:bg-[#072B68] text-white rounded-lg text-xs font-black transition-all cursor-pointer shadow-md uppercase tracking-wider"
              >
                View Joined Machines 🖥️
              </button>
              <button
                onClick={() => setSuccessMsg(null)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-bold transition-all cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl text-sm flex items-start gap-3 shadow-xs">
          <ShieldAlert className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />
          <div>
            <p className="font-bold">Rental Request Failed</p>
            <p className="text-xs text-red-700/90 mt-1">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* ACCOUNT AMOUNT & METRICS DISPLAY CARD */}
      {!hideHeaderCard && (
        <div className="bg-gradient-to-br from-[#0A3D91] to-[#072B68] rounded-2xl p-5 text-white shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full blur-xl -mr-12 -mt-12" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-secondary/10 rounded-full blur-lg -ml-6 -mb-6" />
          
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1">
              <span className="text-[10px] text-blue-200 uppercase font-bold tracking-widest bg-white/10 px-2.5 py-0.5 rounded-full border border-white/10">Withdrawable Balance</span>
              <h4 className="font-display font-extrabold text-3xl sm:text-4xl text-white tracking-tight mt-1.5">
                K{user.balance.toLocaleString('en-ZM', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h4>
              <p className="text-[11px] text-blue-200/85">Available capital in your wallet to acquire high-computing nodes.</p>
            </div>
            
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto border-t border-white/10 md:border-t-0 pt-3 md:pt-0">
              <div className="flex-1 md:flex-initial bg-white/10 backdrop-blur-xs px-4 py-2 rounded-xl border border-white/10 min-w-[120px]">
                <span className="text-[9px] text-blue-200 uppercase font-extrabold tracking-wider block">Active Nodes</span>
                <span className="font-mono text-base font-extrabold text-accent mt-0.5 block">{totalRentedCount} Rigs</span>
              </div>
              <div className="flex-1 md:flex-initial bg-white/10 backdrop-blur-xs px-4 py-2 rounded-xl border border-white/10 min-w-[120px]">
                <span className="text-[9px] text-blue-200 uppercase font-extrabold tracking-wider block">Daily Passive Yield</span>
                <span className="font-mono text-base font-extrabold text-emerald-400 mt-0.5 block">K{totalDailyReturn.toLocaleString()}</span>
              </div>
              <div className="hidden sm:block flex-1 md:flex-initial bg-white/10 backdrop-blur-xs px-4 py-2 rounded-xl border border-white/10 min-w-[120px]">
                <span className="text-[9px] text-blue-200 uppercase font-extrabold tracking-wider block">20-Day Projected</span>
                <span className="font-mono text-base font-extrabold text-amber-400 mt-0.5 block">K{projected20DayReturn.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* COMPACT AVAILABLE SERVERS SHOP GRID - LOCATED DIRECTLY UNDER BALANCE */}
      <div className="space-y-6">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-slate-900 border border-[#252830] rounded-2xl h-44 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {servers.map((srv) => {
              const isAffordable = user.balance >= srv.price;
              const shortCode = SHORT_CODES[srv.id] || 'RX';
              
              const maxDays = srv.id === 'srv_silver' ? 36 
                            : srv.id === 'srv_gold' ? 35 
                            : srv.id === 'srv_platinum' ? 30 
                            : (srv.id === 'srv_enterprise' || srv.id === 'srv_quantum') ? 35 
                            : 20;
              const validityPeriod = `${maxDays} days`;
              const returnCycle = 'Every 1 days';
              const calculatedDailyReturn = srv.dailyReturn;
              const calculatedTotalReturn = srv.id === 'srv_quantum' ? 13000 : srv.id === 'srv_enterprise' ? 9000 : srv.dailyReturn * maxDays;
              
              const isHot = srv.id === 'srv_gold' || srv.id === 'srv_enterprise';
              const isNew = srv.id === 'srv_silver';

              const joinedCount = user.purchasedServers?.filter((ps: any) => ps.serverId === srv.id).length || 0;
              
              return (
                <div 
                  key={srv.id} 
                  id={`server-card-${srv.id}`}
                  className="bg-white rounded-2xl overflow-hidden shadow-md border border-slate-200 hover:shadow-lg transition-all duration-300 flex flex-col"
                >
                  {/* Top White Section */}
                  <div className="p-4 flex gap-4 bg-white relative items-center min-h-[140px] flex-1">
                    {/* Square Image Container */}
                    <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 shadow-inner flex-none">
                      {isHot && (
                        <span className="absolute top-1.5 left-1.5 bg-[#0A3D91] text-white text-[8px] font-black tracking-wider px-1.5 py-0.5 rounded shadow-xs z-10 uppercase">
                          Hot
                        </span>
                      )}
                      {isNew && (
                        <span className="absolute top-1.5 left-1.5 bg-yellow-400 text-slate-950 text-[8px] font-black tracking-wider px-1.5 py-0.5 rounded shadow-xs z-10 uppercase">
                          New
                        </span>
                      )}
                      {joinedCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 bg-emerald-600 text-white text-[8px] font-black tracking-wider px-1.5 py-0.5 rounded shadow-xs z-10 uppercase animate-pulse">
                          Joined {joinedCount}x
                        </span>
                      )}
                      
                      <img 
                        src={
                          (srv.image && (srv.image.startsWith('http') || srv.image.startsWith('/') || srv.image.startsWith('data:')))
                            ? srv.image
                            : (SERVER_IMAGES[srv.image || srv.id] || 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80')
                        } 
                        alt={srv.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                      />
                      
                      {/* Short label overlay at the bottom of the image */}
                      <div className="absolute bottom-0 inset-x-0 bg-[#0A3D91] text-white text-[10px] font-black text-center py-0.5 uppercase tracking-wide leading-none">
                        {shortCode}
                      </div>
                    </div>
 
                    {/* Content Detail block */}
                    <div className="flex-1 flex flex-col justify-between min-h-[96px] relative">
                      <div className="flex items-start justify-between gap-1">
                        <div>
                          <h4 className="font-display font-black text-slate-800 text-sm sm:text-base leading-tight tracking-tight flex items-center gap-1.5 flex-wrap">
                            <span>{shortCode}</span>
                            {joinedCount > 0 && (
                              <span className="text-[9px] font-black bg-emerald-100 border border-emerald-200 text-emerald-800 px-1.5 py-0.5 rounded uppercase tracking-wide">
                                🟢 Selected ({joinedCount})
                              </span>
                            )}
                          </h4>
                          <p className="text-[10px] text-slate-400 font-medium leading-none mt-0.5">
                            {srv.name}
                          </p>
                        </div>
 
                        {/* Yellow / Highlight badge */}
                        <span className="text-[9px] font-extrabold px-2 py-0.5 rounded bg-yellow-100 border border-yellow-200 text-yellow-800 shadow-3xs whitespace-nowrap">
                          {isNew ? 'New member products' : isHot ? '🔥 Popular' : 'High profits ✅'}
                        </span>
                      </div>

                      <div className="mt-2 space-y-1">
                        <p className="text-[#0A3D91] font-black text-[11px] sm:text-xs">
                          VIP{srv.id === 'srv_silver' ? '1' : srv.id === 'srv_gold' ? '2' : srv.id === 'srv_platinum' ? '3' : srv.id === 'srv_enterprise' ? '4' : '5'} and above
                        </p>
                        <p className="text-slate-900 font-extrabold text-xs sm:text-sm">
                          Price: <span className="text-[#0A3D91] font-mono">K{srv.price.toLocaleString()}</span>
                        </p>
                      </div>

                      {/* Action Button at Bottom Right */}
                      <div className="absolute right-0 bottom-0 flex gap-1.5">
                        {joinedCount > 0 ? (
                          <button
                            id={`joined-btn-${srv.id}`}
                            onClick={() => handleUnselectQuick(srv)}
                            disabled={rentingServerId !== null}
                            className="group/btn relative px-4 py-2 text-xs font-black text-white bg-emerald-600 hover:bg-red-600 rounded-lg rounded-tr-none transition-all shadow-md flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap uppercase tracking-wider"
                          >
                            {rentingServerId === srv.id ? (
                              'Unjoining...'
                            ) : (
                              <>
                                <span className="group-hover/btn:hidden flex items-center gap-1">Joined ✓</span>
                                <span className="hidden group-hover/btn:flex items-center gap-1">Unselect ❌</span>
                              </>
                            )}
                          </button>
                        ) : (
                          <button
                            id={`rent-btn-${srv.id}`}
                            onClick={() => handleRentNow(srv)}
                            disabled={rentingServerId !== null}
                            className={`px-4 py-2 text-xs font-black text-white rounded-lg rounded-tr-none transition-colors shadow-md flex items-center gap-1 cursor-pointer whitespace-nowrap uppercase tracking-wider ${
                              rentingServerId === srv.id
                                ? 'bg-slate-400 cursor-not-allowed'
                                : 'bg-[#0A3D91] hover:bg-[#072B68]'
                            }`}
                          >
                            {rentingServerId === srv.id ? 'Joining...' : 'Join now'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Blue Stats Footer block */}
                  <div className="bg-[#0A3D91] px-3 py-3 grid grid-cols-3 text-center border-t border-[#072B68] relative shrink-0">
                    <div className="border-r border-blue-400/30 last:border-0">
                      <span className="text-blue-200 text-[9px] sm:text-[10px] block font-semibold uppercase tracking-wider">
                        Validity period
                      </span>
                      <span className="text-white font-extrabold text-xs sm:text-sm block mt-0.5">
                        {validityPeriod}
                      </span>
                    </div>
                    <div className="border-r border-blue-400/30 last:border-0">
                      <span className="text-blue-200 text-[9px] sm:text-[10px] block font-semibold uppercase tracking-wider">
                        {returnCycle}
                      </span>
                      <span className="text-white font-extrabold text-xs sm:text-sm block mt-0.5">
                        K{calculatedDailyReturn.toFixed(2)}
                      </span>
                    </div>
                    <div>
                      <span className="text-blue-200 text-[9px] sm:text-[10px] block font-semibold uppercase tracking-wider">
                        Total earnings
                      </span>
                      <span className="text-white font-extrabold text-xs sm:text-sm block mt-0.5">
                        K{calculatedTotalReturn.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* QUICK LINK TO MY JOINED MACHINES */}
      <div className="bg-slate-900 border border-[#252830] rounded-2xl p-5 text-center space-y-3">
        <p className="text-xs text-slate-300">
          Already rented computing nodes? You can view and track your earnings on your dedicated page.
        </p>
        {onTabChange && (
          <button
            onClick={() => onTabChange('joined_servers')}
            className="px-6 py-2.5 bg-white text-slate-900 hover:bg-slate-100 rounded-xl text-xs font-extrabold transition-all cursor-pointer shadow-md inline-flex items-center gap-1.5 uppercase tracking-wider"
          >
            View My Joined Machines <HardDrive className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

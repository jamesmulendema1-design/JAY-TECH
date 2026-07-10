import React, { useState, useEffect } from 'react';
import { HardDrive, ChevronLeft, Cpu, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { PurchasedServer } from '../types.js';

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

// Maps database server id to exact badges and validity days in the user's screenshot
const SERVER_METADATA: Record<string, { badge: string; maxDays: number }> = {
  srv_silver: { badge: 'R1', maxDays: 36 },
  srv_gold: { badge: 'R2', maxDays: 35 },
  srv_platinum: { badge: 'R4', maxDays: 30 },
  srv_enterprise: { badge: 'R6', maxDays: 35 },
  srv_quantum: { badge: 'R8', maxDays: 35 },
};

interface JoinedServersTabProps {
  user: any;
  onRefreshProfile: () => void;
  onTabChange: (tab: any) => void;
  isCompact?: boolean;
}

interface ClaimTimer {
  isLocked: boolean;
  timeString: string;
}

export default function JoinedServersTab({ user, onRefreshProfile, onTabChange, isCompact = false }: JoinedServersTabProps) {
  const [refundingId, setRefundingId] = useState<string | null>(null);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [renewingId, setRenewingId] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedProductTab, setSelectedProductTab] = useState<'unexpired' | 'expired'>('unexpired');
  const [claimTimers, setClaimTimers] = useState<Record<string, ClaimTimer>>({});

  const activeServers: PurchasedServer[] = user.purchasedServers || [];
  const totalDailyReturn = activeServers.reduce((sum, s) => sum + s.dailyReturn, 0);
  const totalEarnedFromClaims = activeServers.reduce((sum, item) => sum + (item.dailyReturn * item.daysActive), 0);
  const displayTotalEarnings = totalEarnedFromClaims;

  // Periodic ticking timer updates for all claim countdowns
  useEffect(() => {
    const updateTimers = () => {
      const timers: Record<string, ClaimTimer> = {};
      activeServers.forEach(item => {
        if (item.lastClaimedAt) {
          const elapsedMs = Date.now() - new Date(item.lastClaimedAt).getTime();
          const twentyFourHoursMs = 24 * 60 * 60 * 1000;
          if (elapsedMs < twentyFourHoursMs) {
            const remainingMs = twentyFourHoursMs - elapsedMs;
            const h = Math.floor(remainingMs / (3600 * 1000));
            const m = Math.floor((remainingMs % (3600 * 1000)) / (60 * 1000));
            const s = Math.floor((remainingMs % (60 * 1000)) / 1000);
            
            const pad = (num: number) => num.toString().padStart(2, '0');
            timers[item.id] = {
              isLocked: true,
              timeString: `${pad(h)}:${pad(m)}:${pad(s)}`
            };
          } else {
            timers[item.id] = { isLocked: false, timeString: '' };
          }
        } else {
          timers[item.id] = { isLocked: false, timeString: '' };
        }
      });
      setClaimTimers(timers);
    };

    updateTimers();
    const interval = setInterval(updateTimers, 1000);
    return () => clearInterval(interval);
  }, [activeServers]);

  const handleRefundServer = async (purchasedServerId: string, serverName: string) => {
    if (refundingId) return;
    if (!window.confirm(`Are you sure you want to stop renting and refund ${serverName}? The full price will be returned to your balance.`)) {
      return;
    }
    setRefundingId(purchasedServerId);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/user/refund-server', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: user.phone,
          purchasedServerId
        })
      });

      const data = await res.json();
      setRefundingId(null);

      if (res.ok) {
        setSuccessMsg(`Successfully refunded "${serverName}". The money has been returned into your wallet!`);
        onRefreshProfile();
      } else {
        setErrorMsg(data.error || 'Failed to refund server.');
      }
    } catch (err) {
      setRefundingId(null);
      setErrorMsg('Network error. Unable to process the refund transaction.');
    }
  };

  const handleClaimYield = async (purchasedServerId: string, serverName: string) => {
    if (claimingId) return;
    setClaimingId(purchasedServerId);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/user/claim-server-yield', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: user.phone,
          purchasedServerId
        })
      });

      const data = await res.json();
      setClaimingId(null);

      if (res.ok) {
        setSuccessMsg(`Successfully received yield from "${serverName}"! The funds have been added to your withdrawable balance.`);
        onRefreshProfile();
      } else {
        setErrorMsg(data.error || 'Failed to receive yield.');
      }
    } catch (err) {
      setClaimingId(null);
      setErrorMsg('Network error. Unable to connect to the server network.');
    }
  };

  const handleRenewServer = async (purchasedServerId: string, serverName: string, price: number) => {
    if (renewingId) return;
    if (user.balance < price) {
      setErrorMsg(`Insufficient wallet balance. You need K${price} to renew this server. Please go to the Deposit tab first.`);
      setSuccessMsg(null);
      return;
    }
    if (!window.confirm(`Are you sure you want to renew "${serverName}" for K${price}? This will deduct K${price} from your wallet balance and reset its validity period to 0 days, allowing you to generate yield with this machine again.`)) {
      return;
    }

    setRenewingId(purchasedServerId);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/user/renew-server', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: user.phone,
          purchasedServerId
        })
      });

      const data = await res.json();
      setRenewingId(null);

      if (res.ok) {
        setSuccessMsg(`Successfully renewed "${serverName}"! The validity has been reset, and the machine is active and ready for daily yield claims.`);
        onRefreshProfile();
      } else {
        setErrorMsg(data.error || 'Failed to renew server.');
      }
    } catch (err) {
      setRenewingId(null);
      setErrorMsg('Network error. Unable to process the renewal transaction.');
    }
  };

  // Divide servers into unexpired and expired categories based on maxDays limit
  const unexpiredProducts = activeServers.filter(item => {
    const meta = SERVER_METADATA[item.serverId] || { badge: 'RX', maxDays: 20 };
    return item.daysActive < meta.maxDays;
  });

  const expiredProducts = activeServers.filter(item => {
    const meta = SERVER_METADATA[item.serverId] || { badge: 'RX', maxDays: 20 };
    return item.daysActive >= meta.maxDays;
  });

  const displayedList = selectedProductTab === 'unexpired' ? unexpiredProducts : expiredProducts;

  return (
    <div 
      id="joined-servers-tab-container" 
      className={isCompact 
        ? "space-y-6 text-white" 
        : "bg-gradient-to-b from-[#0A3D91] via-[#072B68] to-[#0e0f12] min-h-screen -mx-4 sm:-mx-8 -my-8 p-4 sm:p-8 space-y-6 text-white"
      }
    >
      
      {/* HEADER BAR (LIKE THE SCREENSHOT) */}
      {!isCompact && (
        <div className="flex items-center justify-between pb-2">
          <button
            onClick={() => onTabChange('dashboard')}
            className="flex items-center gap-1.5 text-sm font-black text-slate-200 hover:text-white cursor-pointer active:scale-95 transition-transform"
          >
            <ChevronLeft className="w-5 h-5" /> Back to Dashboard
          </button>
          <h3 className="font-display font-black text-xl text-white tracking-wide">
            My products
          </h3>
          <div className="w-12" /> {/* Spacer to balance */}
        </div>
      )}

      {/* FEEDBACK NOTIFICATION DESK */}
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs flex items-start gap-3 shadow-md">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
          <div>
            <p className="font-extrabold text-slate-900">Success</p>
            <p className="text-slate-600 mt-0.5">{successMsg}</p>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs flex items-start gap-3 shadow-md">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
          <div>
            <p className="font-extrabold text-slate-900">Process Error</p>
            <p className="text-slate-600 mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* WHITE SUMMARY CARD (LIKE THE SCREENSHOT) */}
      <div className={isCompact ? "bg-white rounded-2xl p-3 text-slate-800 shadow-md space-y-2" : "bg-white rounded-3xl p-5 text-slate-800 shadow-xl space-y-4"}>
        <div className="flex items-center justify-between">
          <span className={isCompact ? "text-xs font-bold text-slate-500" : "text-sm font-bold text-slate-500"}>Income today</span>
          <span className={isCompact ? "font-mono font-black text-sm text-slate-800" : "font-mono font-black text-lg text-slate-800"}>
            ZK{totalDailyReturn.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        <div className="border-t border-slate-100" />
        <div className="flex items-center justify-between">
          <span className={isCompact ? "text-xs font-bold text-slate-500" : "text-sm font-bold text-slate-500"}>Total earnings</span>
          <span className={isCompact ? "font-mono font-black text-sm text-slate-800" : "font-mono font-black text-lg text-slate-800"}>
            ZK{displayTotalEarnings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      {/* EXPIRATION TABS (LIKE THE SCREENSHOT) */}
      <div className={`flex bg-white/10 rounded-full p-1 gap-1 border border-white/5 ${isCompact ? 'max-w-md mx-auto' : ''}`}>
        <button
          onClick={() => setSelectedProductTab('unexpired')}
          className={`flex-1 text-center font-black rounded-full transition-all duration-300 cursor-pointer ${
            isCompact ? 'py-1.5 text-[10px]' : 'py-3 text-xs sm:text-sm'
          } ${
            selectedProductTab === 'unexpired'
              ? 'bg-[#0A3D91] text-white shadow-md'
              : 'text-slate-200 hover:text-white'
          }`}
        >
          Unexpired product
        </button>
        <button
          onClick={() => setSelectedProductTab('expired')}
          className={`flex-1 text-center font-black rounded-full transition-all duration-300 cursor-pointer ${
            isCompact ? 'py-1.5 text-[10px]' : 'py-3 text-xs sm:text-sm'
          } ${
            selectedProductTab === 'expired'
              ? 'bg-[#0A3D91] text-white shadow-md'
              : 'text-slate-200 hover:text-white'
          }`}
        >
          Expired product
        </button>
      </div>

      {/* LIST OF CARDS */}
      <div className="space-y-4">
        {displayedList.length > 0 ? (
          displayedList.map((item) => {
            const meta = SERVER_METADATA[item.serverId] || { badge: 'RX', maxDays: 20 };
            const badge = meta.badge;
            const maxDays = meta.maxDays;
            const totalEarnings = item.dailyReturn * maxDays;
            const alreadyReceived = item.dailyReturn * item.daysActive;

            return (
              <div 
                key={item.id} 
                className={isCompact 
                  ? "bg-white rounded-2xl p-2.5 shadow-sm border border-slate-100 flex gap-3 text-slate-800 relative overflow-hidden animate-fade-in"
                  : "bg-white rounded-3xl p-4 shadow-md border border-slate-100 flex gap-4 text-slate-800 relative overflow-hidden animate-fade-in"
                }
              >
                {/* LEFT: Image frame with bottom ribbon banner exactly like the screenshot */}
                <div className={isCompact
                  ? "relative w-16 h-16 rounded-xl overflow-hidden border border-slate-100 bg-slate-50 shrink-0 shadow-inner"
                  : "relative w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border border-slate-100 bg-slate-50 shrink-0 shadow-inner"
                }>
                  <img 
                    src={
                      (item.image && (item.image.startsWith('http') || item.image.startsWith('/') || item.image.startsWith('data:')))
                        ? item.image
                        : (SERVER_IMAGES[item.image || item.serverId] || 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80')
                    } 
                    alt={item.serverName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  {/* Bottom Ribbon / Badge Overlay */}
                  <div className={isCompact
                    ? "absolute bottom-0 left-0 right-0 bg-[#0A3D91] text-white font-black text-center text-[8px] py-0.5 uppercase tracking-wider"
                    : "absolute bottom-0 left-0 right-0 bg-[#0A3D91] text-white font-black text-center text-[10px] sm:text-xs py-1 uppercase tracking-wider"
                  }>
                    {badge}
                  </div>
                </div>

                {/* RIGHT: Metadata list and action buttons */}
                <div className="flex-1 flex flex-col justify-between text-slate-800 min-w-0">
                  <div className="space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className={isCompact
                        ? "font-extrabold text-[11px] text-slate-900 block truncate"
                        : "font-extrabold text-xs sm:text-sm text-slate-900 block truncate max-w-[120px] sm:max-w-[180px]"
                      }>
                        {item.serverName}
                      </span>
                      {/* Refund machine button */}
                      <button
                        onClick={() => handleRefundServer(item.id, item.serverName)}
                        disabled={refundingId !== null}
                        className={isCompact
                          ? "text-[9px] font-bold text-red-600 hover:text-red-800 cursor-pointer shrink-0"
                          : "text-[10px] font-black text-red-600 hover:text-red-800 cursor-pointer active:scale-95 transition-transform shrink-0"
                        }
                      >
                        {refundingId === item.id ? 'Refunding...' : 'Refund ❌'}
                      </button>
                    </div>
                    
                    <div className={isCompact
                      ? "grid grid-cols-2 text-[9px] text-slate-500 gap-x-2 gap-y-0"
                      : "grid grid-cols-2 text-[10px] sm:text-xs text-slate-500 gap-y-1 mt-1"
                    }>
                      <span className="font-bold">Price</span>
                      <span className="font-mono font-bold text-slate-800 text-right">ZK{item.price.toLocaleString()}</span>

                      <span className="font-bold">Every 1 days</span>
                      <span className="font-mono font-bold text-slate-800 text-right">ZK{item.dailyReturn.toLocaleString()}</span>

                      <span className="font-bold">Validity period</span>
                      <span className="font-mono font-bold text-slate-800 text-right">{item.daysActive}/{maxDays}</span>

                      {!isCompact && (
                        <>
                          <span className="font-bold">Total earnings</span>
                          <span className="font-mono font-bold text-slate-800 text-right">ZK{totalEarnings.toLocaleString()}</span>

                          <span className="font-bold">Already Received</span>
                          <span className="font-mono font-bold text-slate-800 text-right">ZK{alreadyReceived.toLocaleString()}</span>
                        </>
                      )}
                      {isCompact && (
                        <>
                          <span className="font-bold">Received</span>
                          <span className="font-mono font-bold text-slate-800 text-right">ZK{alreadyReceived.toLocaleString()}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Receive action button with live ticking countdown */}
                  {selectedProductTab === 'unexpired' ? (
                    <div>
                      {claimTimers[item.id] && claimTimers[item.id].isLocked ? (
                        <button
                          disabled
                          className={isCompact
                            ? "w-full mt-1.5 py-1 bg-[#b8bac0] text-white font-extrabold text-[9px] rounded-lg text-center cursor-not-allowed shadow-inner"
                            : "w-full mt-3 py-2 bg-[#b8bac0] text-white font-extrabold text-xs rounded-full text-center cursor-not-allowed shadow-inner"
                          }
                        >
                          {claimTimers[item.id].timeString} Receive
                        </button>
                      ) : (
                        <button
                          onClick={() => handleClaimYield(item.id, item.serverName)}
                          disabled={claimingId !== null}
                          className={isCompact
                            ? "w-full mt-1.5 py-1 bg-[#0A3D91] hover:bg-[#072B68] text-white font-black text-[10px] rounded-lg text-center transition-all cursor-pointer"
                            : "w-full mt-3 py-2 bg-[#0A3D91] hover:bg-[#072B68] active:scale-98 text-white font-black text-xs sm:text-sm rounded-full text-center transition-all shadow-md cursor-pointer"
                          }
                        >
                          {claimingId === item.id ? 'Receiving...' : 'Receive'}
                        </button>
                      )}
                    </div>
                  ) : (
                    <button
                      onClick={() => handleRenewServer(item.id, item.serverName, item.price)}
                      disabled={renewingId !== null}
                      className={isCompact
                        ? "w-full mt-1.5 py-1 bg-amber-600 hover:bg-amber-700 active:scale-98 text-white font-black text-[10px] rounded-lg text-center transition-all cursor-pointer shadow"
                        : "w-full mt-3 py-2 bg-amber-600 hover:bg-amber-700 active:scale-98 text-white font-black text-xs sm:text-sm rounded-full text-center transition-all shadow-md cursor-pointer"
                      }
                    >
                      {renewingId === item.id ? 'Renewing...' : `Renew & Reuse (K${item.price})`}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-16 border border-dashed border-white/20 rounded-3xl bg-white/5 space-y-4">
            <div className="text-slate-300">
              <Cpu className="w-12 h-12 mx-auto stroke-1 animate-pulse" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-white">No active machines here</p>
              <p className="text-xs text-slate-300 max-w-sm mx-auto">Rent a high-efficiency server model from our shop center to start generating yields.</p>
            </div>
            <button
              onClick={() => onTabChange('servers')}
              className="px-6 py-2.5 bg-[#0A3D91] hover:bg-[#072B68] text-white rounded-full text-xs font-black shadow-md uppercase tracking-wider cursor-pointer inline-flex items-center gap-1 transition-transform active:scale-95"
            >
              Rent Servers Now <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>



    </div>
  );
}

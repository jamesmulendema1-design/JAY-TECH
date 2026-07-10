import React, { useState, useEffect } from 'react';
import { 
  Users, 
  ArrowDownLeft, 
  ArrowUpRight, 
  TrendingUp, 
  Settings, 
  Megaphone, 
  Play, 
  Check, 
  X, 
  Lock, 
  Unlock, 
  Database,
  Coins,
  ShieldCheck,
  Activity,
  FileDown,
  Cpu,
  Server,
  Edit,
  Send
} from 'lucide-react';

interface AdminPanelProps {
  onLogout: () => void;
  adminUser?: any;
}

export default function AdminPanel({ onLogout, adminUser }: AdminPanelProps) {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [verifyingPin, setVerifyingPin] = useState(false);

  const [users, setUsers] = useState<any[]>([]);
  const [deposits, setDeposits] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({
    totalUsers: 0,
    totalDeposited: 0,
    totalWithdrawn: 0,
    totalProfit: 0,
    totalEscrowBalance: 0
  });

  // Admin forms
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementContent, setAnnouncementContent] = useState('');
  const [whatsappLink, setWhatsappLink] = useState('');
  const [paymentNumber, setPaymentNumber] = useState('');
  const [minWithdrawal, setMinWithdrawal] = useState<number>(100);

  // Server management state
  const [servers, setServers] = useState<any[]>([]);
  const [editingServer, setEditingServer] = useState<any | null>(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState<number>(0);
  const [editDailyReturn, setEditDailyReturn] = useState<number>(0);
  const [editTwentyDayIncome, setEditTwentyDayIncome] = useState<number>(0);
  const [editDescription, setEditDescription] = useState('');
  const [editCores, setEditCores] = useState('');
  const [editRam, setEditRam] = useState('');
  const [editImage, setEditImage] = useState('');

  const [simulating, setSimulating] = useState(false);
  const [msg, setMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    onConfirm: () => void;
  } | null>(null);

  // Support chat administration state
  const [adminChats, setAdminChats] = useState<any[]>([]);
  const [selectedUserPhone, setSelectedUserPhone] = useState<string | null>(null);
  const [adminReplyText, setAdminReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [broadcastText, setBroadcastText] = useState('');
  const [sendingBroadcast, setSendingBroadcast] = useState(false);

  // Individual action processing states
  const [approvingWithdrawalId, setApprovingWithdrawalId] = useState<string | null>(null);
  const [rejectingWithdrawalId, setRejectingWithdrawalId] = useState<string | null>(null);
  const [approvingDepositId, setApprovingDepositId] = useState<string | null>(null);
  const [rejectingDepositId, setRejectingDepositId] = useState<string | null>(null);

  const fetchAdminData = async () => {
    const fetchJson = async (url: string) => {
      try {
        const res = await fetch(url);
        if (!res.ok) {
          console.warn(`Fetch to ${url} failed with status: ${res.status}`);
          return null;
        }
        const contentType = res.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          console.warn(`Expected JSON from ${url} but got content-type: ${contentType}`);
          return null;
        }
        return await res.json();
      } catch (err) {
        console.error(`Error fetching ${url}:`, err);
        return null;
      }
    };

    // Stats
    const statsData = await fetchJson('/api/admin/stats');
    if (statsData) setStats(statsData);

    // Users
    const usersData = await fetchJson('/api/admin/users');
    if (usersData) setUsers(usersData);

    // Deposits
    const depositsData = await fetchJson('/api/admin/deposits');
    if (depositsData) setDeposits(depositsData);

    // Withdrawals
    const withdrawalsData = await fetchJson('/api/admin/withdrawals');
    if (withdrawalsData) setWithdrawals(withdrawalsData);

    // Server Machines
    const serversData = await fetchJson('/api/servers');
    if (serversData) setServers(serversData);

    // Support Chat logs
    const chatsData = await fetchJson('/api/admin/chats');
    if (chatsData) setAdminChats(chatsData);

    // Current system settings
    const settingsData = await fetchJson('/api/settings');
    if (settingsData) {
      setWhatsappLink(settingsData.whatsappGroupLink || '');
      setPaymentNumber(settingsData.companyPaymentNumber || '');
      setMinWithdrawal(settingsData.minWithdrawal || 100);
    }
  };

  useEffect(() => {
    if (!isUnlocked) return;
    fetchAdminData();
    const interval = setInterval(fetchAdminData, 6000);
    return () => clearInterval(interval);
  }, [isUnlocked]);

  const handleApproveDeposit = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: "Confirm Deposit Approval",
      message: "Are you sure you want to APPROVE and credit this deposit? This will add the funds to the investor's balance immediately.",
      confirmLabel: "Approve & Credit",
      onConfirm: async () => {
        setApprovingDepositId(id);
        setErrorMsg('');
        setMsg('');
        try {
          const res = await fetch('/api/admin/deposits/approve', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ depositId: id })
          });
          if (res.ok) {
            setMsg("Deposit approved and credited!");
            await fetchAdminData();
          } else {
            const data = await res.json();
            setErrorMsg(data.error || "Error approving deposit");
          }
        } catch (err) {
          setErrorMsg("Error approving deposit");
        } finally {
          setApprovingDepositId(null);
        }
      }
    });
  };

  const handleRejectDeposit = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: "Confirm Deposit Rejection",
      message: "Are you sure you want to REJECT this deposit request? This will decline the deposit request permanently.",
      confirmLabel: "Reject Deposit",
      onConfirm: async () => {
        setRejectingDepositId(id);
        setErrorMsg('');
        setMsg('');
        try {
          const res = await fetch('/api/admin/deposits/reject', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ depositId: id })
          });
          if (res.ok) {
            setMsg("Deposit request declined.");
            await fetchAdminData();
          } else {
            const data = await res.json();
            setErrorMsg(data.error || "Error rejecting deposit");
          }
        } catch (err) {
          setErrorMsg("Error rejecting deposit");
        } finally {
          setRejectingDepositId(null);
        }
      }
    });
  };

  const handleApproveWithdrawal = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: "Confirm Payout Dispatch",
      message: "Confirming payout dispatch: has this mobile money value been transmitted to the user?",
      confirmLabel: "Approve & Mark Paid",
      onConfirm: async () => {
        setApprovingWithdrawalId(id);
        setErrorMsg('');
        setMsg('');
        try {
          const res = await fetch('/api/admin/withdrawals/approve', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ withdrawalId: id })
          });
          if (res.ok) {
            setMsg("Withdrawal marked as successfully paid!");
            await fetchAdminData();
          } else {
            const data = await res.json();
            setErrorMsg(data.error || "Error approving withdrawal");
          }
        } catch (err) {
          setErrorMsg("Error approving withdrawal");
        } finally {
          setApprovingWithdrawalId(null);
        }
      }
    });
  };

  const handleRejectWithdrawal = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: "Confirm Payout Rejection",
      message: "Rejecting withdrawal: this will immediately refund the capital back to the user balance. Continue?",
      confirmLabel: "Reject & Refund",
      onConfirm: async () => {
        setRejectingWithdrawalId(id);
        setErrorMsg('');
        setMsg('');
        try {
          const res = await fetch('/api/admin/withdrawals/reject', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ withdrawalId: id })
          });
          if (res.ok) {
            setMsg("Withdrawal request rejected and refunded.");
            await fetchAdminData();
          } else {
            const data = await res.json();
            setErrorMsg(data.error || "Error rejecting withdrawal");
          }
        } catch (err) {
          setErrorMsg("Error rejecting withdrawal");
        } finally {
          setRejectingWithdrawalId(null);
        }
      }
    });
  };

  const handleToggleSuspend = async (phone: string) => {
    try {
      const res = await fetch('/api/admin/users/suspend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone })
      });
      if (res.ok) {
        setMsg("User account status updated!");
        fetchAdminData();
      }
    } catch (err) {
      alert("Error toggling suspension state");
    }
  };

  const handleDeleteUser = async (phone: string, name: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete the account of ${name} (${phone})? This action is irreversible and will remove them from the database.`)) {
      return;
    }
    try {
      const res = await fetch('/api/admin/users/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone })
      });
      if (res.ok) {
        setMsg(`Account for ${name} has been permanently deleted.`);
        fetchAdminData();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to delete user account");
      }
    } catch (err) {
      alert("Error deleting user account");
    }
  };

  const startEditingServer = (srv: any) => {
    setEditingServer(srv);
    setEditName(srv.name);
    setEditPrice(srv.price);
    setEditDailyReturn(srv.dailyReturn);
    setEditTwentyDayIncome(srv.twentyDayIncome);
    setEditDescription(srv.description);
    setEditCores(srv.cores);
    setEditRam(srv.ram);
    setEditImage(srv.image || srv.id);
  };

  const handleUpdateServer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingServer) return;
    try {
      const res = await fetch('/api/admin/servers/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingServer.id,
          name: editName,
          price: Number(editPrice),
          dailyReturn: Number(editDailyReturn),
          twentyDayIncome: Number(editTwentyDayIncome),
          description: editDescription,
          cores: editCores,
          ram: editRam,
          image: editImage
        })
      });
      if (res.ok) {
        setMsg(`Compute node "${editName}" updated successfully!`);
        setEditingServer(null);
        fetchAdminData();
      } else {
        const d = await res.json();
        alert(d.error || "Failed to update computing node");
      }
    } catch (err) {
      alert("Error updating server computing model");
    }
  };

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          whatsappGroupLink: whatsappLink,
          companyPaymentNumber: paymentNumber,
          minWithdrawal: Number(minWithdrawal)
        })
      });
      if (res.ok) {
        alert("System parameters updated successfully.");
        fetchAdminData();
      }
    } catch (err) {
      alert("Error updating settings");
    }
  };

  const handleBroadcastAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementTitle.trim() || !announcementContent.trim()) return;

    try {
      const res = await fetch('/api/admin/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: announcementTitle.trim(),
          content: announcementContent.trim()
        })
      });
      if (res.ok) {
        alert("Broadcast announcement successfully published!");
        setAnnouncementTitle('');
        setAnnouncementContent('');
        fetchAdminData();
      }
    } catch (err) {
      alert("Error creating announcement");
    }
  };

  const handleSendAdminReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserPhone || !adminReplyText.trim()) return;

    const replyMsg = adminReplyText.trim();
    setAdminReplyText('');
    setSendingReply(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: selectedUserPhone,
          sender: 'admin',
          message: replyMsg
        })
      });
      if (res.ok) {
        const chatsRes = await fetch('/api/admin/chats');
        if (chatsRes.ok) {
          const chatsData = await chatsRes.json();
          setAdminChats(chatsData);
        }
      } else {
        alert("Failed to send admin reply");
      }
    } catch (err) {
      console.error(err);
      alert("Error dispatching admin reply");
    } finally {
      setSendingReply(false);
    }
  };

  const handleSendBroadcastMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastText.trim()) return;

    const messageToBroadcast = broadcastText.trim();
    setBroadcastText('');
    setSendingBroadcast(true);
    setMsg('');
    setErrorMsg('');

    try {
      const res = await fetch('/api/admin/chat/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: messageToBroadcast, adminPhone: adminUser?.phone })
      });
      if (res.ok) {
        setMsg("Broadcast support message transmitted successfully to all registered users!");
        const chatsRes = await fetch('/api/admin/chats');
        if (chatsRes.ok) {
          const chatsData = await chatsRes.json();
          setAdminChats(chatsData);
        }
      } else {
        const d = await res.json();
        setErrorMsg(d.error || "Failed to broadcast message");
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Error dispatching broadcast message");
    } finally {
      setSendingBroadcast(false);
    }
  };

  // Profit Simulation Payout trigger
  const handleSimulateProfitPayout = async () => {
    setSimulating(true);
    setMsg('');
    try {
      const res = await fetch('/api/admin/simulate-profit', { method: 'POST' });
      const d = await res.json();
      setSimulating(false);
      if (res.ok) {
        setMsg(d.message || "Profit simulation complete!");
        fetchAdminData();
      } else {
        alert("Simulation failure");
      }
    } catch (err) {
      setSimulating(false);
      alert("Network exception running growth simulations.");
    }
  };

  const handleExportUsers = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(users, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `FinGrow_Users_Report.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Group chat messages by user phone
  const conversationsMap: Record<string, { lastMessage: any, messages: any[] }> = {};
  if (adminChats && Array.isArray(adminChats)) {
    adminChats.forEach((m) => {
      if (!conversationsMap[m.userPhone]) {
        conversationsMap[m.userPhone] = { lastMessage: m, messages: [] };
      }
      conversationsMap[m.userPhone].messages.push(m);
      if (new Date(m.createdAt) > new Date(conversationsMap[m.userPhone].lastMessage.createdAt)) {
        conversationsMap[m.userPhone].lastMessage = m;
      }
    });
  }

  // Convert map to list and sort by latest message time
  const conversationsList = Object.keys(conversationsMap).map((phone) => {
    const userDetail = users.find(u => u.phone === phone);
    return {
      phone,
      name: userDetail?.name || 'Unknown Investor',
      lastMessage: conversationsMap[phone].lastMessage,
      messages: conversationsMap[phone].messages.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    };
  }).sort((a, b) => new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime());

  const activeConversation = conversationsList.find(c => c.phone === selectedUserPhone);

  if (!isUnlocked) {
    return (
      <div id="admin-lock-screen-container" className="min-h-screen bg-slate-950 text-gray-300 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-8 relative overflow-hidden">
          {/* Subtle neon glowing header strip */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-indigo-600 animate-pulse" />
          
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center mb-6">
              <Lock className="w-8 h-8 text-indigo-400" />
            </div>
            
            <h2 className="font-display text-2xl font-black text-white tracking-tight">
              Executive PIN Required
            </h2>
            <p className="mt-2 text-xs text-slate-400 max-w-xs leading-normal">
              This terminal is locked. Please enter your 4-digit Administrator security PIN password to confirm your identity.
            </p>
          </div>

          {pinError && (
            <div className="mt-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 text-center font-semibold">
              ⚠️ {pinError}
            </div>
          )}

          <form 
            onSubmit={async (e) => {
              e.preventDefault();
              setPinError('');
              if (!pinInput || pinInput.length !== 4) {
                setPinError('Security PIN must be exactly 4 digits.');
                return;
              }
              setVerifyingPin(true);
              try {
                const res = await fetch('/api/auth/login', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ phone: adminUser?.phone, password: pinInput })
                });
                const data = res.ok ? await res.json() : null;
                if (res.ok && data?.user?.role === 'admin') {
                  setIsUnlocked(true);
                } else {
                  setPinError('Incorrect administrator security PIN. Access Denied.');
                }
              } catch (err) {
                setPinError('Security system connection timeout.');
              } finally {
                setVerifyingPin(false);
              }
            }}
            className="mt-8 space-y-6"
          >
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 text-center">
                Enter Security PIN Password
              </label>
              <div className="relative rounded-xl shadow-sm max-w-[200px] mx-auto">
                <input
                  type="password"
                  required
                  placeholder="••••"
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                  }}
                  pattern="\d{4}"
                  inputMode="numeric"
                  className="block w-full py-4 text-center border border-slate-800 rounded-2xl text-2xl font-mono tracking-[0.5em] focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 placeholder-slate-700 bg-slate-950 text-white"
                  autoFocus
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={verifyingPin || pinInput.length !== 4}
              className="w-full py-3.5 px-4 rounded-xl shadow-md text-xs font-black text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2 uppercase tracking-wider"
            >
              {verifyingPin ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Verifying Credentials...
                </>
              ) : (
                '🔓 Unlock Terminal'
              )}
            </button>
          </form>

          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => {
                window.history.pushState(null, '', '/user');
              }}
              className="w-full py-2.5 text-xs font-bold text-indigo-400 hover:text-indigo-300 border border-indigo-500/20 hover:bg-indigo-500/5 rounded-xl transition-all cursor-pointer text-center"
            >
              👤 Switch to Investor View
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="w-full py-2 text-[10px] font-bold text-slate-500 hover:text-slate-400 transition-all cursor-pointer text-center"
            >
              Logout Security Session
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="admin-root-container" className="min-h-screen bg-slate-900 text-gray-300">
      
      {/* HEADER CONTROLS */}
      <header className="sticky top-0 bg-slate-950 p-4 border-b border-slate-800 z-30 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <Coins className="w-6 h-6 text-accent" />
          </div>
          <div>
            <h1 className="font-display font-extrabold text-lg text-white leading-tight">Admin Control Panel</h1>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Global Supervision Ledger</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              window.history.pushState(null, '', '/user');
            }}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl cursor-pointer shadow-md transition-all flex items-center gap-1.5 uppercase"
            title="Switch to Investor Dashboard View"
          >
            👤 Switch to Investor View
          </button>
          <button
            id="admin-logout-btn"
            onClick={onLogout}
            className="px-4 py-2 bg-slate-850 hover:bg-slate-800 border border-slate-800 text-white font-bold text-xs rounded-xl cursor-pointer"
          >
            Exit Administrator Panel
          </button>
        </div>
      </header>

      {/* BODY CONTENT SCROLLABLE */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {msg && (
          <div className="p-4 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl text-xs sm:text-sm font-semibold">
            ✨ {msg}
          </div>
        )}

        {errorMsg && (
          <div className="p-4 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-xl text-xs sm:text-sm font-semibold">
            ❌ {errorMsg}
          </div>
        )}

        {/* PRIMARY METADATA METRICS */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-850">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block mb-1">Total Investors</span>
            <span className="font-mono text-2xl font-extrabold text-white block">{stats.totalUsers} Members</span>
          </div>
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-850">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block mb-1">Total Deposited</span>
            <span className="font-mono text-2xl font-extrabold text-emerald-400 block">K{stats.totalDeposited.toLocaleString()}</span>
          </div>
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-850">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block mb-1">Total Profits Dispatched</span>
            <span className="font-mono text-2xl font-extrabold text-amber-400 block">K{stats.totalProfit.toLocaleString()}</span>
          </div>
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-850">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block mb-1">Total Withdrawn</span>
            <span className="font-mono text-2xl font-extrabold text-red-400 block">K{stats.totalWithdrawn.toLocaleString()}</span>
          </div>
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-850">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block mb-1">Net Escrow Balance</span>
            <span className="font-mono text-2xl font-extrabold text-white block">K{stats.totalEscrowBalance.toLocaleString()}</span>
          </div>
        </div>

        {/* HIGH CONTRAST SIMULATION TOOL PANEL */}
        <div className="p-6 bg-gradient-to-r from-primary to-primary-dark rounded-3xl border border-blue-800 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <h4 className="font-display font-extrabold text-lg text-white flex items-center justify-center sm:justify-start gap-1.5">
              <Activity className="w-5 h-5 text-accent" /> Live Interactive Yield Simulation Console
            </h4>
            <p className="text-xs text-blue-200">
              Trigger a daily investment yield payout (<strong>1.5% daily interest</strong>) across all registered investors with active balances.
            </p>
          </div>
          <button
            id="simulate-profits-btn"
            onClick={handleSimulateProfitPayout}
            disabled={simulating}
            className="px-6 py-4 bg-accent hover:bg-yellow-500 text-primary font-bold rounded-xl shadow-lg flex items-center gap-2 cursor-pointer transition-all hover:scale-[1.02]"
          >
            <Play className="w-4.5 h-4.5 fill-primary" /> {simulating ? 'Simulating growth...' : 'Simulate 1 Day Yield Growth'}
          </button>
        </div>

        {/* DOUBLE COLUMN: QUEUES AND SETTINGS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* DEPOSIT VERIFICATION QUEUE */}
          <div className="lg:col-span-6 bg-slate-950 p-6 rounded-2xl border border-slate-850 space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <ArrowDownLeft className="w-5 h-5 text-secondary" />
              <h3 className="font-display font-bold text-base text-white">Pending Deposits Audit Queue</h3>
            </div>

            {deposits.filter(d => d.status === 'Pending' || d.status === 'Submitted').length === 0 ? (
              <p className="text-center py-10 text-xs text-gray-500">No pending manual deposits requiring review.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="text-gray-500 border-b border-slate-800">
                      <th className="py-2">User/Ref</th>
                      <th className="py-2">Amount</th>
                      <th className="py-2">Instructions</th>
                      <th className="py-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850">
                    {deposits.filter(d => d.status === 'Pending' || d.status === 'Submitted').map((item) => (
                      <tr key={item.id}>
                        <td className="py-3">
                          <div className="flex flex-col gap-0.5">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-semibold text-white">{item.userPhone}</span>
                              {item.status === 'Submitted' ? (
                                <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[8px] font-black uppercase rounded tracking-wider animate-pulse">
                                  Submitted
                                </span>
                              ) : (
                                <span className="px-1.5 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[8px] font-black uppercase rounded tracking-wider">
                                  Forgot Confirm
                                </span>
                              )}
                            </div>
                            <p className="font-mono text-[9px] text-gray-500">{item.reference}</p>
                          </div>
                        </td>
                        <td className="py-3 font-mono font-bold text-emerald-400">K{item.amount}</td>
                        <td className="py-3 text-[10px] text-gray-400">
                          To: {item.paymentNumber}
                        </td>
                        <td className="py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleApproveDeposit(item.id)}
                              disabled={approvingDepositId !== null || rejectingDepositId !== null}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-800 disabled:text-gray-500 disabled:cursor-not-allowed text-white font-bold text-[10px] rounded shadow-xs cursor-pointer transition-all active:scale-95"
                            >
                              <Check className="w-3.5 h-3.5" /> {approvingDepositId === item.id ? 'Approving...' : 'Approve'}
                            </button>
                            <button
                              onClick={() => handleRejectDeposit(item.id)}
                              disabled={approvingDepositId !== null || rejectingDepositId !== null}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-600 hover:bg-red-700 disabled:bg-slate-800 disabled:text-gray-500 disabled:cursor-not-allowed text-white font-bold text-[10px] rounded shadow-xs cursor-pointer transition-all active:scale-95"
                            >
                              <X className="w-3.5 h-3.5" /> {rejectingDepositId === item.id ? 'Rejecting...' : 'Reject'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* WITHDRAWAL PAYOUT QUEUE */}
          <div className="lg:col-span-6 bg-slate-950 p-6 rounded-2xl border border-slate-850 space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <ArrowUpRight className="w-5 h-5 text-red-400" />
              <h3 className="font-display font-bold text-base text-white">Pending Withdrawals Queue</h3>
            </div>

            {withdrawals.filter(w => w.status === 'Pending').length === 0 ? (
              <p className="text-center py-10 text-xs text-gray-500">No pending payout requests requiring review.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="text-gray-500 border-b border-slate-800">
                      <th className="py-2">Investor Name / Phone</th>
                      <th className="py-2">Amount</th>
                      <th className="py-2">Requested Payout Target</th>
                      <th className="py-2">Pre-Saved Banking Ledger</th>
                      <th className="py-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850">
                    {withdrawals.filter(w => w.status === 'Pending').map((item) => {
                      const userDetails = users.find(u => u.phone === item.userPhone);
                      return (
                        <tr key={item.id} className="hover:bg-slate-900/30 transition-colors">
                          <td className="py-3">
                            <p className="font-bold text-white">{userDetails?.name || 'Unknown Investor'}</p>
                            <p className="font-mono text-[10px] text-gray-500">{item.userPhone}</p>
                          </td>
                          <td className="py-3 font-mono font-bold text-red-400">K{item.amount.toLocaleString()}</td>
                          <td className="py-3">
                            <p className="font-semibold text-slate-200">{item.bank}</p>
                            <p className="font-mono text-[10px] text-gray-400">Num: {item.mobileMoneyNumber}</p>
                          </td>
                          <td className="py-3">
                            {userDetails && userDetails.bankAccountNumber ? (
                              (() => {
                                const isMTN = userDetails.bankName.includes('MTN');
                                const isAirtel = userDetails.bankName.includes('Airtel');
                                const isZed = userDetails.bankName.includes('Zed');
                                const dotColor = isMTN ? 'bg-amber-500' : isAirtel ? 'bg-rose-500' : isZed ? 'bg-purple-500' : 'bg-emerald-500';
                                const textColor = isMTN ? 'text-amber-400' : isAirtel ? 'text-rose-400' : isZed ? 'text-purple-400' : 'text-emerald-400';
                                const borderColor = isMTN ? 'border-amber-500/20' : isAirtel ? 'border-rose-500/20' : isZed ? 'border-purple-500/20' : 'border-emerald-500/20';
                                return (
                                  <div className={`bg-slate-900 border ${borderColor} px-2 py-1.5 rounded-lg text-[9px] text-slate-300 max-w-[190px] leading-tight shadow-xs space-y-0.5`}>
                                    <div className={`flex items-center gap-1 font-bold ${textColor} text-[8px] uppercase tracking-wider`}>
                                      <span className={`w-1.5 h-1.5 ${dotColor} rounded-full animate-pulse shrink-0`}></span>
                                      <span>{userDetails.bankName.replace('Mobile Money', 'MoMo')}</span>
                                    </div>
                                    <p className="text-white font-semibold truncate">{userDetails.bankAccountName}</p>
                                    <p className={`font-mono font-bold ${textColor} text-[8.5px]`}>{userDetails.bankAccountNumber}</p>
                                  </div>
                                );
                              })()
                            ) : (
                              <span className="text-red-400/80 bg-red-950/10 border border-red-950/30 px-2 py-1 rounded text-[9px] italic">No saved ledger</span>
                            )}
                          </td>
                          <td className="py-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleApproveWithdrawal(item.id)}
                                disabled={approvingWithdrawalId !== null || rejectingWithdrawalId !== null}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-800 disabled:text-gray-500 disabled:cursor-not-allowed text-white font-bold text-[10px] rounded-lg shadow-xs cursor-pointer transition-all active:scale-95"
                              >
                                <Check className="w-3.5 h-3.5" /> {approvingWithdrawalId === item.id ? 'Approving...' : 'Approve'}
                              </button>
                              <button
                                onClick={() => handleRejectWithdrawal(item.id)}
                                disabled={approvingWithdrawalId !== null || rejectingWithdrawalId !== null}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-red-600 hover:bg-red-700 disabled:bg-slate-800 disabled:text-gray-500 disabled:cursor-not-allowed text-white font-bold text-[10px] rounded-lg shadow-xs cursor-pointer transition-all active:scale-95"
                              >
                                <X className="w-3.5 h-3.5" /> {rejectingWithdrawalId === item.id ? 'Rejecting...' : 'Reject'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>

        {/* HELP DESK SUPPORT CHAT DESK */}
        <div id="admin-helpdesk-chat-portal" className="bg-slate-950 p-6 rounded-2xl border border-slate-850 space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Activity className="w-5 h-5 text-indigo-400 animate-pulse" />
            <div>
              <h3 className="font-display font-bold text-base text-white">Help Desk Support Chat Tickets Desk</h3>
              <p className="text-[11px] text-gray-500 mt-0.5">Real-time investor dialogue center. Read and reply to user support inquiries.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[480px]">
            {/* CONVERSATION THREADS LIST */}
            <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl overflow-y-auto flex flex-col divide-y divide-slate-800/60">
              <div className="p-3 bg-slate-950/40 text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center justify-between">
                <span>Active Discussions ({conversationsList.length})</span>
              </div>
              
              <button
                type="button"
                onClick={() => setSelectedUserPhone('broadcast')}
                className={`w-full p-4 text-left flex flex-col justify-between hover:bg-slate-850/80 transition-all gap-1 border-b border-slate-800 cursor-pointer ${selectedUserPhone === 'broadcast' ? 'bg-indigo-950/40 border-l-4 border-indigo-500' : ''}`}
              >
                <div className="flex justify-between items-center w-full">
                  <span className="font-extrabold text-indigo-400 text-xs flex items-center gap-1.5">
                    📢 BROADCAST TO ALL USERS
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 italic font-medium mt-1">
                  Send support message to all registered accounts
                </span>
              </button>

              {conversationsList.length === 0 ? (
                <div className="p-8 text-center text-xs text-gray-500 my-auto">
                  No support conversations have been initiated yet.
                </div>
              ) : (
                conversationsList.map((conv) => {
                  const isSelected = conv.phone === selectedUserPhone;
                  const lastMsg = conv.lastMessage;
                  const isNeedsReply = lastMsg.sender === 'user';
                  return (
                    <button
                      key={conv.phone}
                      type="button"
                      onClick={() => setSelectedUserPhone(conv.phone)}
                      className={`w-full p-4 text-left flex flex-col justify-between hover:bg-slate-850/80 transition-all gap-1 border-0 outline-none cursor-pointer ${isSelected ? 'bg-indigo-950/40 border-l-4 border-indigo-500' : ''}`}
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className="font-semibold text-white text-xs truncate max-w-[150px]">{conv.name}</span>
                        {isNeedsReply && (
                          <span className="px-1.5 py-0.5 bg-orange-600/20 text-orange-400 text-[8px] font-black uppercase rounded tracking-wider animate-pulse">
                            Needs Reply
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[9px] text-slate-500">{conv.phone}</span>
                      <span className="text-[10px] text-slate-400 line-clamp-1 italic mt-1 font-medium">
                        {lastMsg.message}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            {/* CHAT THREAD MESSAGE LIST & REPLY BOX */}
            <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-xl flex flex-col justify-between overflow-hidden">
              {selectedUserPhone === 'broadcast' ? (
                <>
                  {/* Broadcast Header */}
                  <div className="p-4 bg-slate-950 border-b border-slate-800">
                    <span className="font-bold text-xs text-indigo-400 block flex items-center gap-1.5 uppercase tracking-wider">
                      📢 Send Support Message to All Users
                    </span>
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      This will publish the message directly inside the personal Support Chat of every registered investor on the platform.
                    </span>
                  </div>

                  {adminUser?.phone === '0960000000' ? (
                    /* Broadcast Message Input Form */
                    <div className="flex-1 p-6 flex flex-col justify-center items-center bg-slate-950/20">
                      <div className="max-w-md w-full space-y-4">
                        <div className="text-center space-y-2">
                          <div className="w-12 h-12 bg-indigo-500/10 rounded-full flex items-center justify-center mx-auto text-indigo-400">
                            <Megaphone className="w-6 h-6 animate-bounce" />
                          </div>
                          <h4 className="font-extrabold text-sm text-white">Mass Support Chat Broadcast</h4>
                          <p className="text-[11px] text-slate-400 leading-relaxed">
                            Enter your announcement/support notice below. Every user registered on the web app will immediately see this message inside their Support Chat box.
                          </p>
                        </div>

                        <form onSubmit={handleSendBroadcastMessage} className="space-y-3">
                          <textarea
                            required
                            rows={4}
                            placeholder="Type mass support message to broadcast..."
                            value={broadcastText}
                            disabled={sendingBroadcast}
                            onChange={(e) => setBroadcastText(e.target.value)}
                            className="w-full px-4 py-3 bg-slate-950 border border-slate-850 rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 placeholder-slate-600 resize-none leading-relaxed"
                          />
                          <button
                            type="submit"
                            disabled={sendingBroadcast}
                            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-850 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer shadow-lg shadow-indigo-600/15 flex items-center justify-center gap-2 uppercase tracking-wider"
                          >
                            {sendingBroadcast ? (
                              <>
                                <span className="w-4 h-4 border-2 border-indigo-200 border-t-transparent rounded-full animate-spin"></span>
                                Broadcasting support message...
                              </>
                            ) : (
                              <>
                                <Send className="w-4 h-4" />
                                Send Support Message to All Users
                              </>
                            )}
                          </button>
                        </form>
                      </div>
                    </div>
                  ) : (
                    /* Restricted View */
                    <div className="flex-1 p-6 flex flex-col justify-center items-center bg-slate-950/20">
                      <div className="max-w-md w-full space-y-4 text-center">
                        <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center mx-auto text-red-400 border border-red-500/20">
                          <Lock className="w-5 h-5" />
                        </div>
                        <h4 className="font-extrabold text-sm text-white">Permission Restricted</h4>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          Only the **Main System Administrator** (Phone: <span className="text-indigo-400 font-bold">0960000000</span>) is authorized to dispatch broadcast notifications and support chat broadcasts to all users.
                        </p>
                        <p className="text-[10px] text-slate-500 italic">
                          Please contact the main office if you require system-wide broadcast credentials.
                        </p>
                      </div>
                    </div>
                  )}
                </>
              ) : activeConversation ? (
                <>
                  {/* Active Header */}
                  <div className="p-3 bg-slate-950 border-b border-slate-800 flex justify-between items-center text-white">
                    <div>
                      <span className="font-bold text-xs block">{activeConversation.name}</span>
                      <span className="font-mono text-[9px] text-gray-500 block">{activeConversation.phone}</span>
                    </div>
                    <span className="text-[10px] bg-slate-800 text-slate-300 font-bold px-2 py-0.5 rounded-full">
                      {activeConversation.messages.length} messages
                    </span>
                  </div>

                  {/* Messages Stream */}
                  <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-950/20">
                    {activeConversation.messages.map((m: any) => {
                      const isUser = m.sender === 'user';
                      return (
                        <div key={m.id} className={`flex ${isUser ? 'justify-start' : 'justify-end'}`}>
                          <div className={`max-w-[80%] p-3 rounded-2xl text-xs ${isUser ? 'bg-slate-800/80 border border-slate-700/60 text-slate-100 rounded-tl-none' : 'bg-indigo-600 text-white rounded-tr-none'}`}>
                            <p className="whitespace-pre-wrap leading-relaxed">{m.message}</p>
                            <span className="block text-[8px] text-right font-mono mt-1 text-slate-300 opacity-85">
                              {new Date(m.createdAt).toLocaleTimeString('en-ZM', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Reply Input Form */}
                  <form onSubmit={handleSendAdminReply} className="p-3 bg-slate-950 border-t border-slate-800 flex gap-2">
                    <input
                      type="text"
                      required
                      placeholder={`Write message to ${activeConversation.name}...`}
                      value={adminReplyText}
                      disabled={sendingReply}
                      onChange={(e) => setAdminReplyText(e.target.value)}
                      className="flex-1 px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 text-white"
                    />
                    <button
                      type="submit"
                      disabled={sendingReply}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-850 disabled:text-gray-500 disabled:cursor-not-allowed text-white font-bold text-xs rounded-lg transition-all cursor-pointer"
                    >
                      {sendingReply ? 'Sending...' : 'Reply'}
                    </button>
                  </form>
                </>
              ) : (
                <div className="m-auto text-center p-8 space-y-2 text-slate-500">
                  <Activity className="w-10 h-10 mx-auto text-slate-700 opacity-50 animate-pulse" />
                  <p className="text-xs">No active discussion chosen</p>
                  <p className="text-[10px] text-gray-600 max-w-sm">Select an investor conversation thread on the left pane to read history and send localized replies.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* DOUBLE COLUMN LOWER: USERS AND SYSTEM PARAMS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* USER MANAGEMENT BOARD */}
          <div className="lg:col-span-8 bg-slate-950 p-6 rounded-2xl border border-slate-850 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                <h3 className="font-display font-bold text-base text-white">Registered Investors Directory</h3>
              </div>
              <button
                onClick={handleExportUsers}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-800 hover:bg-slate-900 rounded-lg text-[10px] font-bold text-gray-400 cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5" /> Export Accounts
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="text-gray-500 border-b border-slate-800">
                    <th className="py-2.5">Investor Name / Phone</th>
                    <th className="py-2.5">Balance</th>
                    <th className="py-2.5">Stats (Dep/Profit/Wd)</th>
                    <th className="py-2.5">Payout Ledger & Rigs</th>
                    <th className="py-2.5">Referral Details</th>
                    <th className="py-2.5 text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850">
                  {users.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-900/40 transition-colors">
                      <td className="py-4">
                        <p className="font-bold text-white">{item.name}</p>
                        <p className="font-mono text-gray-500 text-[10px]">{item.phone}</p>
                      </td>
                      <td className="py-4 font-mono font-bold text-accent">K{item.balance}</td>
                      <td className="py-4 font-mono text-[10px] text-gray-400">
                        <p>Dep: K{item.deposited}</p>
                        <p>Yld: K{item.profit}</p>
                        <p>Wd: K{item.withdrawn}</p>
                      </td>
                      <td className="py-4 text-[10px] text-gray-400">
                        {item.bankAccountNumber ? (
                          (() => {
                            const isMTN = item.bankName.includes('MTN');
                            const isAirtel = item.bankName.includes('Airtel');
                            const isZed = item.bankName.includes('Zed');
                            const dotColor = isMTN ? 'bg-amber-500' : isAirtel ? 'bg-rose-500' : isZed ? 'bg-purple-500' : 'bg-emerald-500';
                            const textColor = isMTN ? 'text-amber-400' : isAirtel ? 'text-rose-400' : isZed ? 'text-purple-400' : 'text-emerald-400';
                            const borderColor = isMTN ? 'border-amber-500/20' : isAirtel ? 'border-rose-500/20' : isZed ? 'border-purple-500/20' : 'border-emerald-500/20';
                            return (
                              <div className={`bg-slate-900 border ${borderColor} px-2 py-1.5 rounded-lg text-[9px] text-slate-300 max-w-[170px] leading-tight shadow-xs space-y-0.5 mb-2`}>
                                <div className={`flex items-center gap-1 font-bold ${textColor} text-[8px] uppercase tracking-wider`}>
                                  <span className={`w-1.5 h-1.5 ${dotColor} rounded-full animate-pulse shrink-0`}></span>
                                  <span>{item.bankName.replace('Mobile Money', 'MoMo')}</span>
                                </div>
                                <p className="text-white font-semibold truncate">{item.bankAccountName}</p>
                                <p className={`font-mono font-bold ${textColor} text-[8.5px]`}>{item.bankAccountNumber}</p>
                              </div>
                            );
                          })()
                        ) : (
                          <p className="text-gray-600 mb-2 italic text-[9px]">Unsaved banking details</p>
                        )}
                        {item.purchasedServers && item.purchasedServers.length > 0 ? (
                          <div className="bg-blue-950/40 border border-blue-900/40 p-2 rounded-lg space-y-0.5 max-w-[180px]">
                            <p className="text-[9px] font-bold uppercase tracking-wider text-blue-400">Rented Servers ({item.purchasedServers.length})</p>
                            {item.purchasedServers.map((ps: any, idx: number) => (
                              <p key={ps.id || idx} className="text-gray-300 font-mono text-[9px] truncate">
                                • {ps.serverName} (Day {ps.daysActive})
                              </p>
                            ))}
                          </div>
                        ) : (
                          <p className="text-gray-600 italic">No active server rigs</p>
                        )}
                      </td>
                      <td className="py-4 text-[10px] text-gray-400 space-y-1.5">
                        <div>
                          <p className="text-gray-500 font-bold uppercase tracking-wider text-[8px]">Personal Code</p>
                          <p className="font-mono text-white">Code: <strong className="text-primary">{item.referralCode}</strong></p>
                          <p className="font-mono text-slate-500 text-[8px] truncate mt-0.5">Link: {window.location.origin}/register?ref={item.phone}</p>
                        </div>
                        {item.referredBy && (() => {
                          const referrer = users.find(u => u.referralCode === item.referredBy || u.phone === item.referredBy);
                          return (
                            <div className="bg-blue-950/20 border border-blue-900/30 p-2 rounded-lg max-w-[200px] space-y-1">
                              <p className="text-blue-400 font-extrabold uppercase tracking-widest text-[8px]">Joined Via Referral Link</p>
                              {referrer ? (
                                <>
                                  <p className="font-bold text-slate-200">{referrer.name}</p>
                                  <p className="font-mono text-slate-400 text-[9px]">{referrer.phone}</p>
                                  <p className="font-mono text-blue-300 text-[8.5px] leading-tight break-all">
                                    Referrer's Link: {window.location.origin}/register?ref={referrer.phone}
                                  </p>
                                </>
                              ) : (
                                <p className="text-gray-500 italic text-[9px]">Code: {item.referredBy}</p>
                              )}
                            </div>
                          );
                        })()}
                      </td>
                      <td className="py-4 text-right">
                        {item.role === 'admin' ? (
                          <span className="text-[10px] uppercase font-bold text-primary font-mono text-indigo-400">ADMIN</span>
                        ) : (
                          <div className="flex justify-end items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleSuspend(item.phone)}
                              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${item.isSuspended ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 border border-amber-500/30' : 'bg-slate-800 hover:bg-slate-750 text-gray-300 border border-slate-700'}`}
                              title={item.isSuspended ? "Click to Unblock User" : "Click to Block/Suspend User"}
                            >
                              {item.isSuspended ? '🛑 Blocked' : 'Block User'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(item.phone, item.name)}
                              className="px-3 py-1.5 bg-red-600/20 hover:bg-red-600/30 text-red-400 hover:text-red-300 border border-red-500/40 rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                              title="Delete Account Permanently"
                            >
                              🗑️ Delete Account
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* SYSTEM SETTINGS AND ANNOUNCEMENTS */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* TWEAK PARAMETERS */}
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-850 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                <Settings className="w-5 h-5 text-primary" />
                <h3 className="font-display font-bold text-sm text-white">System Variable Settings</h3>
              </div>

              <form onSubmit={handleUpdateSettings} className="space-y-4 text-xs">
                <div className="space-y-1.5">
                  <label className="text-gray-500 font-bold uppercase tracking-wider block">WhatsApp Group Link</label>
                  <input
                    type="url"
                    value={whatsappLink}
                    onChange={(e) => setWhatsappLink(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-gray-500 font-bold uppercase tracking-wider block">Company Mobile Payment Targets</label>
                  <input
                    type="text"
                    value={paymentNumber}
                    onChange={(e) => setPaymentNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-primary font-mono text-sm"
                    placeholder="e.g. 0967543210, 0978921443, 0761223940"
                  />
                  <p className="text-[10px] text-slate-400 leading-relaxed mt-1">
                    Provide a single phone number, or multiple numbers separated by commas (e.g., 0967543210, 0978921443) to cycle/rotate different wallets for each user deposit.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-gray-500 font-bold uppercase tracking-wider block">Min Withdrawal Threshold (ZMW)</label>
                  <input
                    type="number"
                    value={minWithdrawal}
                    onChange={(e) => setMinWithdrawal(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-primary font-mono font-bold"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-primary hover:bg-primary-dark text-white rounded-xl font-bold font-display cursor-pointer"
                >
                  Save Global Parameters
                </button>
              </form>
            </div>

            {/* SEND BROADCAST */}
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-850 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                <Megaphone className="w-5 h-5 text-accent" />
                <h3 className="font-display font-bold text-sm text-white">Send Broadcast Announcement</h3>
              </div>

              <form onSubmit={handleBroadcastAnnouncement} className="space-y-4 text-xs">
                <div className="space-y-1.5">
                  <label className="text-gray-500 font-bold uppercase tracking-wider block">Announcement Title</label>
                  <input
                    type="text"
                    placeholder="e.g. System Upgrades Completed"
                    value={announcementTitle}
                    onChange={(e) => setAnnouncementTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-gray-500 font-bold uppercase tracking-wider block">Content Body</label>
                  <textarea
                    rows={3}
                    placeholder="Write announcement body here..."
                    value={announcementContent}
                    onChange={(e) => setAnnouncementContent(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-primary"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-secondary hover:bg-emerald-600 text-white rounded-xl font-bold font-display cursor-pointer"
                >
                  Broadcast Announcement
                </button>
              </form>
            </div>

          </div>

        </div>

        {/* COMPUTE NODES / SERVER MACHINES & PICTURES MANAGEMENT */}
        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-850 space-y-6 mt-8">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Server className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="font-display font-bold text-base text-white">Compute Nodes Configuration & Picture Assets</h3>
              <p className="text-[11px] text-gray-500 mt-0.5">Manage node properties, daily yield rates, and customize active machine img files / pictures.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
            {/* SERVER LIST */}
            <div className="xl:col-span-7 space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="text-gray-500 border-b border-slate-800">
                      <th className="py-2.5">Picture / Model</th>
                      <th className="py-2.5">Specs</th>
                      <th className="py-2.5">Financials</th>
                      <th className="py-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850">
                    {servers.map((srv) => {
                      const imgPath = srv.image || srv.id;
                      // Determine preview image
                      let displayImg = 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=120&q=80';
                      if (imgPath && (imgPath.startsWith('http') || imgPath.startsWith('/') || imgPath.startsWith('data:'))) {
                        displayImg = imgPath;
                      } else {
                        // Fallback mapping for local assets
                        const localImageMapping: Record<string, string> = {
                          srv_silver: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=120&q=80',
                          srv_gold: 'https://images.unsplash.com/photo-1597852074816-d933c7d2b988?auto=format&fit=crop&w=120&q=80',
                          srv_platinum: 'https://images.unsplash.com/photo-1600132806370-bf17e65e942f?auto=format&fit=crop&w=120&q=80',
                          srv_enterprise: 'https://images.unsplash.com/photo-1484662020986-75935d2ebc66?auto=format&fit=crop&w=120&q=80',
                          srv_quantum: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=120&q=80'
                        };
                        displayImg = localImageMapping[imgPath] || displayImg;
                      }
                      
                      return (
                        <tr key={srv.id} className="hover:bg-slate-900/40 transition-colors">
                          <td className="py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-800 bg-slate-900 shrink-0">
                                <img 
                                  src={displayImg} 
                                  alt={srv.name} 
                                  className="w-full h-full object-cover" 
                                  referrerPolicy="no-referrer"
                                />
                              </div>
                              <div>
                                <p className="font-bold text-white text-xs leading-none">{srv.name}</p>
                                <p className="font-mono text-[9px] text-gray-500 mt-1 uppercase tracking-wider">{srv.id}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 font-mono text-[10px] text-gray-400">
                            <p>Cores: {srv.cores}</p>
                            <p>RAM: {srv.ram}</p>
                          </td>
                          <td className="py-3 font-mono text-[10px] text-slate-300">
                            <p>Price: <span className="font-bold text-accent">K{srv.price}</span></p>
                            <p>Yield: <span className="text-emerald-400">K{srv.dailyReturn}/day</span></p>
                          </td>
                          <td className="py-3 text-right">
                            <button
                              onClick={() => startEditingServer(srv)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-750 text-gray-300 text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                            >
                              <Edit className="w-3 h-3" /> Configure Node
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* NODE PROPERTY EDITOR FORM */}
            <div className="xl:col-span-5 bg-[#0e1017] p-5 rounded-xl border border-slate-850">
              {editingServer ? (
                <form onSubmit={handleUpdateServer} className="space-y-4 text-xs">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="font-display font-bold text-white text-xs">Configure {editingServer.name}</span>
                    <button
                      type="button"
                      onClick={() => setEditingServer(null)}
                      className="text-[10px] font-bold text-gray-500 hover:text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-500 font-bold uppercase tracking-wider block">Server Model Name</label>
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white focus:outline-primary font-bold"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-gray-500 font-bold uppercase tracking-wider block">Price (ZMW)</label>
                      <input
                        type="number"
                        required
                        value={editPrice}
                        onChange={(e) => setEditPrice(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white focus:outline-primary font-mono font-bold"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-gray-500 font-bold uppercase tracking-wider block">Daily Return (ZMW)</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={editDailyReturn}
                        onChange={(e) => setEditDailyReturn(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white focus:outline-primary font-mono font-bold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-gray-500 font-bold uppercase tracking-wider block">20-Day Income (ZMW)</label>
                      <input
                        type="number"
                        required
                        value={editTwentyDayIncome}
                        onChange={(e) => setEditTwentyDayIncome(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white focus:outline-primary font-mono font-bold"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-gray-500 font-bold uppercase tracking-wider block">CPU Cores Spec</label>
                      <input
                        type="text"
                        required
                        value={editCores}
                        onChange={(e) => setEditCores(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white focus:outline-primary"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-gray-500 font-bold uppercase tracking-wider block">RAM Spec</label>
                      <input
                        type="text"
                        required
                        value={editRam}
                        onChange={(e) => setEditRam(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white focus:outline-primary"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-gray-500 font-bold uppercase tracking-wider block">Machine Picture ID / Link</label>
                      <input
                        type="text"
                        required
                        placeholder="srv_silver or https://..."
                        value={editImage}
                        onChange={(e) => setEditImage(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white focus:outline-primary text-[11px] font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-500 font-bold uppercase tracking-wider block">Short Description</label>
                    <textarea
                      rows={2}
                      required
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white focus:outline-primary text-xs"
                    />
                  </div>

                  <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 space-y-1">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-wide">Image File Suggestions:</p>
                    <div className="flex flex-wrap gap-1.5 text-[9px] font-mono text-slate-400">
                      <button type="button" onClick={() => setEditImage('srv_silver')} className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-750 hover:text-white rounded">srv_silver</button>
                      <button type="button" onClick={() => setEditImage('srv_gold')} className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-750 hover:text-white rounded">srv_gold</button>
                      <button type="button" onClick={() => setEditImage('srv_platinum')} className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-750 hover:text-white rounded">srv_platinum</button>
                      <button type="button" onClick={() => setEditImage('srv_enterprise')} className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-750 hover:text-white rounded">srv_enterprise</button>
                      <button type="button" onClick={() => setEditImage('srv_quantum')} className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-750 hover:text-white rounded">srv_quantum</button>
                    </div>
                    <p className="text-[8px] text-gray-500 leading-tight pt-1">You can also type any direct web picture link URL to host external images dynamically.</p>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold cursor-pointer font-display animate-fade-in"
                  >
                    Save Node Properties
                  </button>
                </form>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center py-16 text-gray-500">
                  <Cpu className="w-8 h-8 text-slate-700 mb-2 animate-pulse" />
                  <p className="text-xs">No active computing node selected.</p>
                  <p className="text-[10px] text-gray-600 mt-1">Select "Configure Node" in the list to modify pricing details and customise image assets.</p>
                </div>
              )}
            </div>
          </div>
        </div>

      </main>

      {confirmModal && confirmModal.isOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-slate-900 border border-[#252830] rounded-2xl max-w-md w-full p-6 space-y-6 shadow-2xl">
            <div className="space-y-2">
              <h3 className="text-base font-black text-white font-display flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-500" />
                {confirmModal.title}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {confirmModal.message}
              </p>
            </div>
            <div className="flex items-center justify-end gap-3 font-semibold">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-xl cursor-pointer transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  confirmModal.onConfirm();
                  setConfirmModal(null);
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs rounded-xl cursor-pointer transition-all active:scale-95 shadow-md"
              >
                {confirmModal.confirmLabel || 'Confirm Action'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

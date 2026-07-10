import React, { useState, useEffect } from 'react';
import { 
  Coins, 
  Menu, 
  X, 
  LayoutDashboard, 
  ArrowDownLeft, 
  ArrowUpRight, 
  FileText, 
  Users, 
  Headphones, 
  Download, 
  Settings, 
  LogOut, 
  TrendingUp, 
  Wallet, 
  Gift, 
  Bell, 
  CheckCircle,
  ExternalLink,
  Leaf,
  ChevronRight,
  ChevronLeft,
  ShieldCheck,
  Server,
  Activity,
  HardDrive,
  Building2,
  Clock,
  Landmark,
  Building,
  UserCheck,
  CreditCard,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import DepositTab from './DepositTab.js';
import WithdrawTab from './WithdrawTab.js';
import TransactionsTab from './TransactionsTab.js';
import ReferralTab from './ReferralTab.js';
import SupportTab from './SupportTab.js';
import SettingsTab from './SettingsTab.js';
import BankDetailsTab from './BankDetailsTab.js';
import ServersTab from './ServersTab.js';
import JoinedServersTab from './JoinedServersTab.js';
import CompanyProfileTab from './CompanyProfileTab.js';
import EarningsTab from './EarningsTab.js';
import { Transaction } from '../types.js';

interface DashboardProps {
  user: any;
  onLogout: () => void;
  onRefreshUser: (updatedUser: any) => void;
}

export default function Dashboard({ user, onLogout, onRefreshUser }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'deposit' | 'withdraw' | 'bank_details' | 'transactions' | 'referral' | 'support' | 'settings' | 'servers' | 'joined_servers' | 'company_profile' | 'earnings'>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [recentTxs, setRecentTxs] = useState<Transaction[]>([]);
  const [whatsappLink, setWhatsappLink] = useState('https://chat.whatsapp.com/ExampleFinGrowCommunity');
  const [notification, setNotification] = useState<string | null>(null);
  const [pendingDepositsSum, setPendingDepositsSum] = useState<number>(0);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  // Banking Details Modal states
  const [showBankModal, setShowBankModal] = useState(false);
  const [modalBankName, setModalBankName] = useState('Airtel Mobile Money');
  const [modalBankAccountName, setModalBankAccountName] = useState('');
  const [modalBankAccountNumber, setModalBankAccountNumber] = useState('');
  const [modalSaving, setModalSaving] = useState(false);
  const [modalError, setModalError] = useState('');
  const [modalSuccess, setModalSuccess] = useState(false);

  // Automatically trigger banking details popup on login if user lacks saved details
  useEffect(() => {
    if (user && user.role !== 'admin' && !user.bankAccountNumber) {
      setShowBankModal(true);
      if (user.bankName) setModalBankName(user.bankName);
      if (user.bankAccountName) setModalBankAccountName(user.bankAccountName);
      if (user.bankAccountNumber) setModalBankAccountNumber(user.bankAccountNumber);
    }
  }, [user?.phone, user?.bankAccountNumber]);

  const handleSaveModalBankDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');
    setModalSuccess(false);

    if (!modalBankAccountName.trim() || !modalBankAccountNumber.trim()) {
      setModalError('All banking/mobile money fields are required.');
      return;
    }

    setModalSaving(true);
    try {
      const res = await fetch('/api/user/save-bank-details', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: user.phone,
          bankName: modalBankName,
          bankAccountName: modalBankAccountName.trim(),
          bankAccountNumber: modalBankAccountNumber.trim()
        })
      });

      const data = await res.json();
      setModalSaving(false);

      if (res.ok && data.success) {
        setModalSuccess(true);
        // Refresh profile to sync states
        onRefreshUser(data.user);
        setTimeout(() => {
          setShowBankModal(false);
        }, 1500);
      } else {
        setModalError(data.error || 'Failed to save banking details.');
      }
    } catch (err) {
      setModalSaving(false);
      setModalError('Connection error. Please try again.');
    }
  };

  // Fetch up-to-date user profile and settings
  const refreshProfile = async () => {
    try {
      // Refresh user details
      const userRes = await fetch(`/api/user/profile/${user.phone}`);
      if (userRes.ok) {
        const freshUser = await userRes.json();
        onRefreshUser(freshUser);
      }

      // Refresh system setting settings (WhatsApp links etc)
      const settingsRes = await fetch('/api/settings');
      if (settingsRes.ok) {
        const settings = await settingsRes.json();
        if (settings.whatsappGroupLink) {
          setWhatsappLink(settings.whatsappGroupLink);
        }
      }

      // Fetch transactions for recent feed
      const txsRes = await fetch(`/api/user/transactions/${user.phone}`);
      if (txsRes.ok) {
        const txsList = await txsRes.json();
        setRecentTxs(txsList.slice(0, 5)); // get top 5

        // Calculate total pending deposits
        const pendingSum = txsList
          .filter((tx: any) => tx.type === 'Deposit' && tx.status === 'Pending')
          .reduce((sum: number, tx: any) => sum + tx.amount, 0);
        setPendingDepositsSum(pendingSum);
      }

      // Fetch support chat unread status
      try {
        const chatRes = await fetch(`/api/chat/${user.phone}`);
        if (chatRes.ok) {
          const chats = await chatRes.json();
          const unreadMsgs = chats.filter((m: any) => m.sender === 'admin' && !m.read);
          setUnreadCount(unreadMsgs.length);
        }
      } catch (chatErr) {
        console.error("Error fetching support unread status", chatErr);
      }
    } catch (err) {
      console.error("Error refreshing dashboard state", err);
    }
  };

  useEffect(() => {
    refreshProfile();
    // Refresh interval for live balance updates or transaction approvals
    const interval = setInterval(refreshProfile, 8000);
    return () => clearInterval(interval);
  }, [user.phone, activeTab]);

  // Dynamic Greeting based on current hours
  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good Morning';
    if (hr < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  // APK file download trigger
  const triggerApkDownload = (e: React.MouseEvent) => {
    e.preventDefault();
    
    // Create and trigger direct instant APK download
    const dummyApkContent = "FinGrow Mobile Application Installer package. Please complete installation by opening this file on your mobile device.";
    const blob = new Blob([dummyApkContent], { type: 'application/vnd.android.package-archive' });
    const url = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.href = url;
    downloadAnchor.download = `FinGrow.apk`;
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    document.body.removeChild(downloadAnchor);
    URL.revokeObjectURL(url);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Success':
      case 'Approved':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950/40 text-emerald-400 border border-emerald-900/30">Approved</span>;
      case 'Rejected':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-950/40 text-red-400 border border-red-900/30">Rejected</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-950/40 text-amber-400 border border-amber-900/30 animate-pulse">Pending</span>;
    }
  };

  return (
    <div id="dashboard-layout-container" className="min-h-screen bg-[#0e0f12] text-slate-100 flex flex-col md:flex-row">
      
      {/* MOBILE HEADER */}
      <header id="mobile-dashboard-header" className="md:hidden sticky top-0 z-30 flex items-center justify-between bg-[#13141a] p-4 text-white shadow-md border-b border-[#1e2029]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
            <Leaf className="w-5 h-5 text-emerald-500" />
          </div>
          <span className="font-display font-black text-lg">
            <span className="text-orange-500">Fin</span><span className="text-emerald-500">Grow</span>
          </span>
        </div>
        <button
          id="mobile-drawer-trigger"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 bg-blue-900 rounded-lg hover:bg-blue-850 relative"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-600 rounded-full animate-ping" />
          )}
        </button>
      </header>

      {/* SIDEBAR SIDE MENU */}
      <aside
        id="side-menu-navigation"
        className={`fixed md:sticky top-0 left-0 h-screen w-64 bg-[#13141a] text-slate-300 z-40 transform md:transform-none transition-transform duration-300 flex flex-col justify-between border-r border-[#1e2029] ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        <div className="flex flex-col">
          {/* Sidebar Header Brand Logo */}
          <div id="sidebar-logo-card" className="p-6 border-b border-slate-800/60 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shadow-xs">
              <Leaf className="w-6 h-6 text-emerald-500" />
            </div>
            <div>
              <span className="font-display font-black text-lg block">
                <span className="text-orange-500">Fin</span><span className="text-emerald-500">Grow</span>
              </span>
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Investor Portal</span>
            </div>
          </div>

          {/* Navigation Tab Links */}
          <nav id="sidebar-tabs-list" className="p-4 space-y-1">
            <button
              id="tab-btn-dashboard"
              onClick={() => { setActiveTab('dashboard'); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${activeTab === 'dashboard' ? 'bg-primary text-white shadow-md' : 'hover:bg-slate-800 hover:text-white'}`}
            >
              <LayoutDashboard className="w-5 h-5" /> Dashboard
            </button>

            <button
              id="tab-btn-servers"
              onClick={() => { setActiveTab('servers'); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${activeTab === 'servers' ? 'bg-primary text-white shadow-md' : 'hover:bg-slate-800 hover:text-white'}`}
            >
              <Server className="w-5 h-5 text-accent" /> Rent Servers
            </button>

            <button
              id="tab-btn-joined-servers"
              onClick={() => { setActiveTab('joined_servers'); setSidebarOpen(false); }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${activeTab === 'joined_servers' ? 'bg-primary text-white shadow-md' : 'hover:bg-slate-800 hover:text-white'}`}
            >
              <div className="flex items-center gap-3">
                <HardDrive className="w-5 h-5 text-emerald-400" /> My machines
              </div>
              {user.purchasedServers && user.purchasedServers.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-md text-[10px] font-black bg-[#0A3D91] text-white">
                  {user.purchasedServers.length}
                </span>
              )}
            </button>

            <button
              id="tab-btn-earnings"
              onClick={() => { setActiveTab('earnings'); setSidebarOpen(false); }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${activeTab === 'earnings' ? 'bg-primary text-white shadow-md' : 'hover:bg-slate-800 hover:text-white'}`}
            >
              <div className="flex items-center gap-3">
                <TrendingUp className="w-5 h-5 text-amber-400" /> My Earnings
              </div>
              <span className="font-mono text-[10px] font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                K{(user.profit + (user.referralEarnings || 0)).toLocaleString()}
              </span>
            </button>

            <button
              id="tab-btn-deposit"
              onClick={() => { setActiveTab('deposit'); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${activeTab === 'deposit' ? 'bg-primary text-white shadow-md' : 'hover:bg-slate-800 hover:text-white'}`}
            >
              <ArrowDownLeft className="w-5 h-5 text-secondary" /> Deposit ZMW
            </button>

            <button
              id="tab-btn-withdraw"
              onClick={() => { setActiveTab('withdraw'); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${activeTab === 'withdraw' ? 'bg-primary text-white shadow-md' : 'hover:bg-slate-800 hover:text-white'}`}
            >
              <ArrowUpRight className="w-5 h-5 text-red-400" /> Withdraw ZMW
            </button>

            <button
              id="tab-btn-bank-details"
              onClick={() => { setActiveTab('bank_details'); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${activeTab === 'bank_details' ? 'bg-primary text-white shadow-md' : 'hover:bg-slate-800 hover:text-white'}`}
            >
              <Landmark className="w-5 h-5 text-emerald-400" /> Bank Details
            </button>

            <button
              id="tab-btn-transactions"
              onClick={() => { setActiveTab('transactions'); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${activeTab === 'transactions' ? 'bg-primary text-white shadow-md' : 'hover:bg-slate-800 hover:text-white'}`}
            >
              <FileText className="w-5 h-5" /> Transactions
            </button>

            <button
              id="tab-btn-referral"
              onClick={() => { setActiveTab('referral'); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${activeTab === 'referral' ? 'bg-primary text-white shadow-md' : 'hover:bg-slate-800 hover:text-white'}`}
            >
              <Users className="w-5 h-5" /> Referral Link
            </button>

            <button
              id="tab-btn-support"
              onClick={() => { setActiveTab('support'); setSidebarOpen(false); }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${activeTab === 'support' ? 'bg-primary text-white shadow-md' : 'hover:bg-slate-800 hover:text-white'}`}
            >
              <div className="flex items-center gap-3">
                <Headphones className="w-5 h-5" /> Chat Support
              </div>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 bg-red-600 text-white text-[10px] font-bold rounded-full animate-bounce shrink-0 shadow-md">
                  {unreadCount === 1 ? '1 message' : `${unreadCount} messages`}
                </span>
              )}
            </button>

            <button
              id="tab-btn-company-profile"
              onClick={() => { window.open('https://fingrow-group.com/en/home/', '_blank'); setSidebarOpen(false); }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              <Building2 className="w-5 h-5 text-accent" /> Company Profile
            </button>

            <button
              id="tab-btn-download"
              onClick={triggerApkDownload}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all hover:bg-slate-800 hover:text-white text-accent cursor-pointer"
            >
              <Download className="w-5 h-5" /> Download App
            </button>

            <button
              id="tab-btn-settings"
              onClick={() => { setActiveTab('settings'); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${activeTab === 'settings' ? 'bg-primary text-white shadow-md' : 'hover:bg-slate-800 hover:text-white'}`}
            >
              <Settings className="w-5 h-5" /> Settings
            </button>
          </nav>
        </div>

        {/* Sidebar Footer Logout */}
        <div id="sidebar-footer-logout" className="p-4 border-t border-slate-800/60">
          <button
            id="tab-btn-logout"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-red-400 hover:bg-red-500/10 hover:text-red-350 transition-colors cursor-pointer"
          >
            <LogOut className="w-5 h-5" /> Logout Portal
          </button>
        </div>
      </aside>

      {/* MAIN SCREEN CANVAS */}
      <main id="main-content-canvas" className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-8">
        
        {/* TOP STATUS HEADER BAR */}
        <div id="dashboard-header-bar" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {getGreeting()}, {user.name}
            </h1>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-secondary" /> Account Status: <span className="text-secondary">Fully Regulated & Active</span>
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            <button
              onClick={onLogout}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2 bg-red-600/10 hover:bg-red-600/20 text-red-400 hover:text-red-300 font-bold text-xs rounded-xl border border-red-500/10 transition-all cursor-pointer active:scale-95"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>

        {/* DYNAMIC VIEW ROUTER BOARD */}
        {activeTab === 'dashboard' && (
          <div id="dashboard-primary-view" className="space-y-6">
            
            {/* QUICK NAVIGATION LINKS ON THE SAME LINE */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
              <button
                onClick={() => setActiveTab('servers')}
                className="flex items-center gap-1.5 px-3 py-2 bg-[#181a20] hover:bg-[#252830] text-xs font-bold rounded-lg border border-[#252830] text-accent whitespace-nowrap shrink-0 transition-all active:scale-95 cursor-pointer"
              >
                <Server className="w-3.5 h-3.5" /> Rent Servers
              </button>
              <button
                onClick={() => setActiveTab('joined_servers')}
                className="flex items-center gap-1.5 px-3 py-2 bg-[#181a20] hover:bg-[#252830] text-xs font-bold rounded-lg border border-[#252830] text-emerald-400 whitespace-nowrap shrink-0 transition-all active:scale-95 cursor-pointer"
              >
                <HardDrive className="w-3.5 h-3.5" /> My Machines
              </button>
              <button
                onClick={() => setActiveTab('earnings')}
                className="flex items-center gap-1.5 px-3 py-2 bg-[#181a20] hover:bg-[#252830] text-xs font-bold rounded-lg border border-[#252830] text-amber-400 whitespace-nowrap shrink-0 transition-all active:scale-95 cursor-pointer"
              >
                <TrendingUp className="w-3.5 h-3.5" /> My Earnings
              </button>
              <button
                onClick={() => setActiveTab('transactions')}
                className="flex items-center gap-1.5 px-3 py-2 bg-[#181a20] hover:bg-[#252830] text-xs font-bold rounded-lg border border-[#252830] text-slate-300 whitespace-nowrap shrink-0 transition-all active:scale-95 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" /> Transactions
              </button>
              <button
                onClick={() => setActiveTab('referral')}
                className="flex items-center gap-1.5 px-3 py-2 bg-[#181a20] hover:bg-[#252830] text-xs font-bold rounded-lg border border-[#252830] text-slate-300 whitespace-nowrap shrink-0 transition-all active:scale-95 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5" /> Referral
              </button>
              <button
                onClick={() => setActiveTab('support')}
                className="flex items-center gap-1.5 px-3 py-2 bg-[#181a20] hover:bg-[#252830] text-xs font-bold rounded-lg border border-[#252830] text-slate-300 whitespace-nowrap shrink-0 transition-all active:scale-95 cursor-pointer relative"
              >
                <Headphones className="w-3.5 h-3.5" /> Support
                {unreadCount > 0 && (
                  <span className="absolute -top-2 -right-1 px-1.5 py-0.5 bg-red-600 text-white text-[8px] font-bold rounded-full shadow-lg animate-pulse whitespace-nowrap z-10">
                    {unreadCount === 1 ? '1 message' : `${unreadCount} messages`}
                  </span>
                )}
              </button>
              <button
                onClick={() => window.open('https://fingrow-group.com/en/home/', '_blank')}
                className="flex items-center gap-1.5 px-3 py-2 bg-[#181a20] hover:bg-[#252830] text-xs font-bold rounded-lg border border-[#252830] text-slate-300 whitespace-nowrap shrink-0 transition-all active:scale-95 cursor-pointer"
              >
                <Building2 className="w-3.5 h-3.5 text-accent" /> Company Profile
              </button>
            </div>

            {/* THE DASHBOARD DETAILS */}
            <div id="dashboard-details-bottom" className="space-y-6 pt-2">

              {/* PRIMARY CAPITAL BALANCE SHIELD WITH COMBINED METRICS (COMPACT/SMALL VERSION) */}
              <div id="wallet-balance-card" className="bg-gradient-to-br from-[#0A3D91] to-[#072B68] rounded-2xl p-4 sm:p-5 text-white shadow-lg relative overflow-hidden flex flex-col justify-between gap-4">
                <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-2xl -mr-12 -mt-12 pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-36 h-36 bg-secondary/10 rounded-full blur-xl -ml-10 -mb-10 pointer-events-none" />
                
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 bg-white/10 px-2 py-0.5 rounded-full border border-white/10 w-fit">
                      <Wallet className="w-3.5 h-3.5 text-accent" />
                      <span className="text-[10px] font-extrabold tracking-wide uppercase text-blue-150">Withdrawable Balance</span>
                    </div>
                    <h2 className="font-display font-black text-2xl sm:text-3xl text-white tracking-tight mt-1">
                      K{user.balance.toLocaleString('en-ZM', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </h2>
                    {pendingDepositsSum > 0 && (
                      <div className="inline-flex items-center gap-1.5 bg-amber-500/20 border border-amber-500/35 px-2.5 py-1 rounded-lg text-[11px] font-bold text-amber-300 mt-1 mb-1.5 animate-pulse">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Submitted/Pending: K{pendingDepositsSum.toLocaleString('en-ZM', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      </div>
                    )}
                    <p className="text-[10px] text-blue-200/70">Available capital in your wallet to acquire or unselect computing nodes.</p>
                  </div>
                  
                  <div className="flex gap-2 w-full sm:w-auto self-end">
                    <button
                      onClick={() => setActiveTab('deposit')}
                      className="flex-1 sm:flex-none px-4 py-1.5 bg-secondary hover:bg-emerald-600 text-white font-black rounded-lg text-xs transition-all shadow-sm text-center cursor-pointer min-w-[90px]"
                    >
                      + Deposit
                    </button>
                    <button
                      onClick={() => setActiveTab('withdraw')}
                      className="flex-1 sm:flex-none px-4 py-1.5 bg-white/10 hover:bg-white/20 text-white font-black rounded-lg text-xs transition-all text-center cursor-pointer border border-white/15 min-w-[90px]"
                    >
                      - Withdraw
                    </button>
                  </div>
                </div>
              </div>

              {/* FINANCIAL STATS COMPACT PANEL */}
              <div className="grid grid-cols-3 gap-2 bg-[#181a20] p-4 rounded-2xl border border-[#252830]">
                <div onClick={() => setActiveTab('earnings')} className="space-y-1 cursor-pointer hover:bg-slate-900/40 p-2 rounded-xl transition-all">
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Total Earnings</span>
                  <span className="font-mono text-sm sm:text-base font-black text-white block">
                    K{(user.profit + (user.referralEarnings || 0)).toLocaleString()}
                  </span>
                </div>
                <div onClick={() => setActiveTab('earnings')} className="space-y-1 cursor-pointer hover:bg-slate-900/40 p-2 rounded-xl transition-all border-l border-slate-800/80 pl-3">
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Total Withdrawals</span>
                  <span className="font-mono text-sm sm:text-base font-black text-red-400 block">
                    {user.withdrawn && user.withdrawn > 0 ? `K${user.withdrawn.toLocaleString()}` : '00'}
                  </span>
                </div>
                <div onClick={() => setActiveTab('earnings')} className="space-y-1 cursor-pointer hover:bg-slate-900/40 p-2 rounded-xl transition-all border-l border-slate-800/80 pl-3">
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Daily Income</span>
                  <span className="font-mono text-sm sm:text-base font-black text-emerald-400 block">
                    K{(user.purchasedServers?.reduce((sum: number, s: any) => sum + s.dailyReturn, 0) || 0).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* SERVERS SHOP */}
              <div id="dashboard-servers-section" className="space-y-4">
                <div className="flex items-center gap-2 border-b border-[#252830] pb-2">
                  <Server className="w-5 h-5 text-accent animate-pulse" />
                  <h3 className="font-display font-extrabold text-lg text-white">Rent Servers</h3>
                </div>
                <ServersTab user={user} onRefreshProfile={refreshProfile} onTabChange={setActiveTab} hideHeaderCard={true} hideMainHeader={true} />
              </div>

            </div>

          </div>
        )}

        {activeTab === 'deposit' && (
          <DepositTab user={user} onRefreshProfile={refreshProfile} whatsappLink={whatsappLink} onTabChange={setActiveTab} />
        )}

        {activeTab === 'withdraw' && (
          <WithdrawTab user={user} onRefreshProfile={refreshProfile} onTabChange={setActiveTab} />
        )}

        {activeTab === 'bank_details' && (
          <BankDetailsTab user={user} onRefreshProfile={refreshProfile} onTabChange={setActiveTab} />
        )}

        {activeTab === 'transactions' && (
          <TransactionsTab user={user} onTabChange={setActiveTab} />
        )}

        {activeTab === 'referral' && (
          <ReferralTab user={user} onTabChange={setActiveTab} />
        )}

        {activeTab === 'support' && (
          <SupportTab user={user} whatsappLink={whatsappLink} onTabChange={setActiveTab} />
        )}

        {activeTab === 'settings' && (
          <SettingsTab user={user} onRefreshProfile={refreshProfile} onTabChange={setActiveTab} />
        )}

        {activeTab === 'servers' && (
          <ServersTab user={user} onRefreshProfile={refreshProfile} onTabChange={setActiveTab} />
        )}

        {activeTab === 'joined_servers' && (
          <JoinedServersTab user={user} onRefreshProfile={refreshProfile} onTabChange={setActiveTab} />
        )}

        {activeTab === 'company_profile' && (
          <CompanyProfileTab user={user} onTabChange={setActiveTab} />
        )}

        {activeTab === 'earnings' && (
          <EarningsTab user={user} onTabChange={setActiveTab} />
        )}

      </main>

      <AnimatePresence>
        {showBankModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowBankModal(false)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            />

            {/* Modal Container */}
            <motion.div
              initial={{ scale: 0.9, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 15, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="relative w-full max-w-md bg-[#13151b] border border-slate-800 rounded-2xl p-6 shadow-2xl overflow-hidden z-10"
            >
              {/* Top ambient color ring */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500" />
              
              {/* Close Button */}
              <button
                onClick={() => setShowBankModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white bg-slate-900/60 hover:bg-slate-850 p-1.5 rounded-lg border border-slate-800 cursor-pointer transition-all active:scale-95"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-5">
                <div className="flex items-start gap-3.5 pt-2">
                  <div className="w-11 h-11 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
                    <Landmark className="w-5.5 h-5.5" />
                  </div>
                  <div>
                    <h3 className="font-display font-black text-lg text-white leading-snug">Setup Saved Payout Details</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Register your mobile money wallet or bank account to enjoy instant automated withdrawals.
                    </p>
                  </div>
                </div>

                {modalError && (
                  <div className="p-3.5 bg-red-950/40 border border-red-900/30 text-red-400 text-xs rounded-xl flex items-start gap-2.5">
                    <AlertCircle className="w-4.5 h-4.5 shrink-0 text-red-400" />
                    <span>{modalError}</span>
                  </div>
                )}

                {modalSuccess ? (
                  <div className="py-8 text-center space-y-3.5">
                    <div className="w-14 h-14 bg-emerald-500/10 border border-emerald-500/25 rounded-full flex items-center justify-center text-emerald-400 mx-auto">
                      <CheckCircle className="w-7 h-7" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-sm">Payout Ledger Saved Successfully</h4>
                      <p className="text-[11px] text-gray-400 mt-1">Syncing with secure system vault...</p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSaveModalBankDetails} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Payout Network / Bank</label>
                      <div className="relative rounded-xl shadow-xs">
                        <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                          <Building className="w-4.5 h-4.5" />
                        </span>
                        <select
                          value={modalBankName}
                          onChange={(e) => setModalBankName(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 border border-[#252830] bg-slate-950 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-semibold text-slate-200 cursor-pointer"
                        >
                          <option value="Airtel Mobile Money">Airtel Mobile Money</option>
                          <option value="MTN Mobile Money">MTN Mobile Money</option>
                          <option value="Zamtel Mobile Money">Zamtel Mobile Money</option>
                          <option value="Zed Mobile">Zed Mobile</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Full Registered Names</label>
                      <div className="relative rounded-xl shadow-xs">
                        <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                          <UserCheck className="w-4.5 h-4.5" />
                        </span>
                        <input
                          type="text"
                          required
                          placeholder="Your complete registered name"
                          value={modalBankAccountName}
                          onChange={(e) => setModalBankAccountName(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 border border-[#252830] bg-slate-950 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-xs font-semibold text-white"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Mobile Number / Account No.</label>
                      <div className="relative rounded-xl shadow-xs">
                        <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                          <CreditCard className="w-4.5 h-4.5" />
                        </span>
                        <input
                          type="text"
                          required
                          placeholder="e.g. 0971234567 or account number"
                          value={modalBankAccountNumber}
                          onChange={(e) => setModalBankAccountNumber(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 border border-[#252830] bg-slate-950 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-xs font-mono font-bold text-white"
                        />
                      </div>
                    </div>

                    <div className="pt-2 flex gap-3">
                      <button
                        type="button"
                        onClick={() => setShowBankModal(false)}
                        className="flex-1 py-2.5 border border-[#252830] bg-slate-950 hover:bg-slate-900 text-slate-300 rounded-xl font-bold text-xs transition-all cursor-pointer text-center"
                      >
                        Skip
                      </button>
                      <button
                        type="submit"
                        disabled={modalSaving}
                        className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer text-center"
                      >
                        {modalSaving ? 'Saving...' : 'Save Payout Details'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Settings, Shield, Key, Eye, EyeOff, CheckCircle2, ShieldCheck, AlertCircle, Building, UserCheck, CreditCard, Landmark, ArrowLeft } from 'lucide-react';

interface SettingsTabProps {
  user: any;
  onRefreshProfile: () => void;
  onTabChange?: (tab: any) => void;
}

export default function SettingsTab({ user, onRefreshProfile, onTabChange }: SettingsTabProps) {
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [twoFaLoading, setTwoFaLoading] = useState(false);

  // Bank details state
  const [bankName, setBankName] = useState('Airtel Mobile Money');
  const [bankAccountName, setBankAccountName] = useState('');
  const [bankAccountNumber, setBankAccountNumber] = useState('');
  const [bankSaving, setBankSaving] = useState(false);
  const [bankMsg, setBankMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    if (user.bankName) setBankName(user.bankName);
    if (user.bankAccountName) setBankAccountName(user.bankAccountName);
    if (user.bankAccountNumber) setBankAccountNumber(user.bankAccountNumber);
  }, [user]);

  const handleSaveBankDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setBankMsg(null);

    if (!bankAccountName.trim() || !bankAccountNumber.trim()) {
      setBankMsg({ type: 'error', text: 'All banking/mobile wallet fields are required.' });
      return;
    }

    setBankSaving(true);
    try {
      const res = await fetch('/api/user/save-bank-details', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: user.phone,
          bankName,
          bankAccountName: bankAccountName.trim(),
          bankAccountNumber: bankAccountNumber.trim()
        })
      });
      const data = await res.json();
      setBankSaving(false);

      if (res.ok) {
        setBankMsg({ type: 'success', text: 'Banking details verified and saved to ledger successfully!' });
        onRefreshProfile();
      } else {
        setBankMsg({ type: 'error', text: data.error || 'Failed to save banking details.' });
      }
    } catch (err) {
      setBankSaving(false);
      setBankMsg({ type: 'error', text: 'Network connection error. Server offline.' });
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);

    if (!/^\d{4}$/.test(newPassword)) {
      setMsg({ type: 'error', text: 'Password must be exactly 4 numbers.' });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: user.phone, newPassword })
      });
      const data = await res.json();
      setLoading(false);

      if (res.ok) {
        setMsg({ type: 'success', text: 'Password updated successfully!' });
        setNewPassword('');
      } else {
        setMsg({ type: 'error', text: data.error || 'Password update failed' });
      }
    } catch (err) {
      setLoading(false);
      setMsg({ type: 'error', text: 'Network connection error.' });
    }
  };

  const handleToggle2Fa = async () => {
    setTwoFaLoading(true);
    setMsg(null);
    try {
      const res = await fetch('/api/auth/toggle-2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: user.phone })
      });
      setTwoFaLoading(false);
      if (res.ok) {
        onRefreshProfile();
        setMsg({ type: 'success', text: `Two-Factor Authentication (2FA) status updated successfully!` });
      } else {
        setMsg({ type: 'error', text: 'Error changing 2FA configuration.' });
      }
    } catch (err) {
      setTwoFaLoading(false);
      setMsg({ type: 'error', text: 'Server authentication offline.' });
    }
  };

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
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Settings</span>
        </div>
      )}

      <div id="settings-tab-container" className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-4">
      {/* LEFT: SECURITY CONTROLS */}
      <div className="lg:col-span-7 bg-[#181a20] p-6 sm:p-8 rounded-2xl border border-[#252830] shadow-xs space-y-6 text-white">
        <div className="flex items-center gap-2.5 border-b border-[#252830] pb-4">
          <div className="w-10 h-10 bg-blue-950/40 text-blue-400 rounded-xl flex items-center justify-center border border-blue-900/40">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-display font-bold text-lg text-white font-display">Account Security Settings</h4>
            <p className="text-xs text-slate-400">Configure security settings and reset passwords</p>
          </div>
        </div>

        {msg && (
          <div className={`p-4 rounded-xl text-xs flex items-start gap-3 ${msg.type === 'success' ? 'bg-emerald-950/40 border border-emerald-900/30 text-emerald-400' : 'bg-red-950/40 border border-red-900/30 text-red-400'}`}>
            {msg.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
            <span>{msg.text}</span>
          </div>
        )}

        {/* Change password */}
        <form onSubmit={handleResetPassword} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Set New Account Password (4 numbers only)</label>
            <div className="relative rounded-xl shadow-xs">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-500">
                <Key className="w-4.5 h-4.5" />
              </span>
              <input
                id="settings-password-input"
                type={showPassword ? 'text' : 'password'}
                required
                pattern="\d{4}"
                inputMode="numeric"
                placeholder="e.g. 1234"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value.replace(/\D/g, '').slice(0, 4))}
                className="w-full pl-11 pr-11 py-3 border border-[#252830] bg-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm font-mono tracking-widest text-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-500 hover:text-slate-300"
              >
                {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>

          <button
            id="settings-reset-submit"
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm shadow-md transition-all cursor-pointer"
          >
            {loading ? 'Updating password...' : 'Update Password Credentials'}
          </button>
        </form>

        {/* Two-Factor Authentication (2FA) */}
        <div className="border-t border-[#252830] pt-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h5 className="font-semibold text-white text-sm sm:text-base">Two-Factor Authentication (2FA)</h5>
              <p className="text-xs text-slate-400 leading-relaxed mt-1">
                Protect your withdrawals by requiring a secondary confirmation protocol. Every cashout request will prompt a security validation.
              </p>
            </div>

            <button
              id="toggle-2fa-btn"
              onClick={handleToggle2Fa}
              disabled={twoFaLoading}
              className={`px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition-all shrink-0 cursor-pointer ${user.is2faEnabled ? 'bg-secondary text-white border border-secondary hover:bg-emerald-600' : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-[#252830]'}`}
            >
              {twoFaLoading ? 'Toggling...' : user.is2faEnabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>

          {user.is2faEnabled && (
            <div className="p-4 bg-emerald-950/40 text-emerald-400 rounded-xl border border-emerald-900/30 text-xs flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 shrink-0" />
              <span>Two-Factor Authentication is active. Your withdrawal routes are fully secured.</span>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: PROFILE DETAILS VIEW */}
      <div className="lg:col-span-5 bg-[#181a20] p-6 sm:p-8 rounded-2xl border border-[#252830] shadow-xs space-y-6 text-white">
        <div className="flex items-center gap-2.5 border-b border-[#252830] pb-4">
          <div className="w-10 h-10 bg-blue-950/40 text-blue-400 rounded-xl flex items-center justify-center border border-blue-900/40">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-display font-bold text-lg text-white font-display">System Profile Sheet</h4>
            <p className="text-xs text-slate-400">Your registered platform registration metadata</p>
          </div>
        </div>

        <div className="space-y-4 text-xs sm:text-sm">
          <div className="flex justify-between py-2 border-b border-[#252830]/60">
            <span className="text-slate-400 font-medium">Investor Full Name</span>
            <span className="font-bold text-slate-200">{user.name}</span>
          </div>

          <div className="flex justify-between py-2 border-b border-[#252830]/60">
            <span className="text-slate-400 font-medium">Registered Phone</span>
            <span className="font-mono font-bold text-slate-200">{user.phone}</span>
          </div>

          <div className="flex justify-between py-2 border-b border-[#252830]/60">
            <span className="text-slate-400 font-medium">Affiliate Referral Code</span>
            <span className="font-mono font-bold text-blue-400">{user.referralCode}</span>
          </div>

          <div className="flex justify-between py-2 border-b border-[#252830]/60">
            <span className="text-slate-400 font-medium">System Privilege Level</span>
            <span className="font-bold text-emerald-400 uppercase bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-900/30 font-mono text-[10px]">
              {user.role}
            </span>
          </div>

          <div className="flex justify-between py-2">
            <span className="text-slate-400 font-medium">Registration Timestamp</span>
            <span className="font-mono font-bold text-slate-400 text-xs">
              {new Date(user.createdAt).toLocaleDateString('en-ZM', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              })}
            </span>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN LOWER: BANK DETAILS FORM */}
      <div className="lg:col-span-5 bg-[#181a20] p-6 sm:p-8 rounded-2xl border border-[#252830] shadow-xs space-y-6 text-white">
        <div className="flex items-center gap-2.5 border-b border-[#252830] pb-4">
          <div className="w-10 h-10 bg-emerald-950/40 text-emerald-400 rounded-xl flex items-center justify-center border border-emerald-900/30">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-display font-bold text-lg text-white font-display">Payout Banking Ledger</h4>
            <p className="text-xs text-slate-400">Save bank / mobile money details for automated withdrawals</p>
          </div>
        </div>

        {bankMsg && (
          <div className={`p-4 rounded-xl text-xs flex items-start gap-3 ${bankMsg.type === 'success' ? 'bg-emerald-950/40 border border-emerald-900/30 text-emerald-400' : 'bg-red-950/40 border border-red-900/30 text-red-400'}`}>
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{bankMsg.text}</span>
          </div>
        )}

        <form onSubmit={handleSaveBankDetails} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Payout Channel</label>
            <div className="relative rounded-xl shadow-xs">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-500">
                <Building className="w-4.5 h-4.5" />
              </span>
              <select
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full pl-11 pr-4 py-3 border border-[#252830] bg-slate-900 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-semibold text-slate-200 cursor-pointer"
              >
                <option value="Airtel Mobile Money">Airtel Mobile Money</option>
                <option value="MTN Mobile Money">MTN Mobile Money</option>
                <option value="Zamtel Mobile Money">Zamtel Mobile Money</option>
                <option value="Zed Mobile">Zed Mobile</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Account Owner Name</label>
            <div className="relative rounded-xl shadow-xs">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-500">
                <UserCheck className="w-4.5 h-4.5" />
              </span>
              <input
                type="text"
                required
                placeholder="Full Registered Name"
                value={bankAccountName}
                onChange={(e) => setBankAccountName(e.target.value)}
                className="w-full pl-11 pr-4 py-3 border border-[#252830] bg-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm font-semibold text-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Account Number / Phone</label>
            <div className="relative rounded-xl shadow-xs">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-500">
                <CreditCard className="w-4.5 h-4.5" />
              </span>
              <input
                type="text"
                required
                placeholder="e.g. 0971234567 or Bank Account #"
                value={bankAccountNumber}
                onChange={(e) => setBankAccountNumber(e.target.value)}
                className="w-full pl-11 pr-4 py-3 border border-[#252830] bg-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm font-mono font-bold text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={bankSaving}
            className="w-full py-3 bg-secondary hover:bg-emerald-600 text-white rounded-xl font-bold text-sm shadow-md transition-all cursor-pointer"
          >
            {bankSaving ? 'Saving banking ledger...' : 'Save Payout Details'}
          </button>
        </form>

        {user.bankAccountNumber && (
          <div className="p-4 bg-emerald-950/40 rounded-xl border border-emerald-900/30 text-xs space-y-1">
            <p className="font-bold text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4.5 h-4.5 text-secondary" /> Active Saved Ledger
            </p>
            <p className="text-emerald-300/80">
              <span className="font-semibold text-slate-400">Channel:</span> {user.bankName}
            </p>
            <p className="text-emerald-300/80">
              <span className="font-semibold text-slate-400">Owner:</span> {user.bankAccountName}
            </p>
            <p className="text-emerald-300/80">
              <span className="font-semibold text-slate-400">Account/Phone:</span> <span className="font-mono font-bold text-emerald-400">{user.bankAccountNumber}</span>
            </p>
          </div>
        )}
      </div>
    </div>
    </div>
  );
}

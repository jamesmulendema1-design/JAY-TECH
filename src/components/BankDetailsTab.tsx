import React, { useState, useEffect } from 'react';
import { Landmark, Building, UserCheck, CreditCard, AlertCircle, CheckCircle2, ArrowLeft, ShieldCheck } from 'lucide-react';

interface BankDetailsTabProps {
  user: any;
  onRefreshProfile: () => void;
  onTabChange?: (tab: any) => void;
}

export default function BankDetailsTab({ user, onRefreshProfile, onTabChange }: BankDetailsTabProps) {
  const [bankName, setBankName] = useState('Airtel Mobile Money');
  const [bankAccountName, setBankAccountName] = useState('');
  const [bankAccountNumber, setBankAccountNumber] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    if (user.bankName) setBankName(user.bankName);
    if (user.bankAccountName) setBankAccountName(user.bankAccountName);
    if (user.bankAccountNumber) setBankAccountNumber(user.bankAccountNumber);
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);

    if (!bankAccountName.trim() || !bankAccountNumber.trim()) {
      setMsg({ type: 'error', text: 'All banking/mobile money fields are required.' });
      return;
    }

    setSaving(true);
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
      setSaving(false);

      if (res.ok) {
        setMsg({ type: 'success', text: 'Banking payout ledger verified and saved successfully!' });
        onRefreshProfile();
      } else {
        setMsg({ type: 'error', text: data.error || 'Failed to save banking details.' });
      }
    } catch (err) {
      setSaving(false);
      setMsg({ type: 'error', text: 'Network connection error. Server offline.' });
    }
  };

  return (
    <div id="bank-details-tab-layout" className="space-y-6">
      {onTabChange && (
        <div className="flex items-center justify-between pb-2 border-b border-slate-800/80 mb-2">
          <button
            onClick={() => onTabChange('dashboard')}
            className="flex items-center gap-1.5 text-sm font-black text-slate-300 hover:text-white cursor-pointer active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5" /> Back to Dashboard
          </button>
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Payout Settings</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-4">
        {/* LEFT COLUMN: BANK DETAILS FORM */}
        <div className="lg:col-span-7 bg-[#181a20] p-6 sm:p-8 rounded-2xl border border-[#252830] shadow-xs space-y-6 text-white">
          <div className="flex items-center gap-2.5 border-b border-[#252830] pb-4">
            <div className="w-10 h-10 bg-emerald-950/40 text-emerald-400 rounded-xl flex items-center justify-center border border-emerald-900/30">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-display font-bold text-lg text-white">Payout Banking Ledger</h4>
              <p className="text-xs text-slate-400">Save bank / mobile money details for automated withdrawals</p>
            </div>
          </div>

          {msg && (
            <div className={`p-4 rounded-xl text-xs flex items-start gap-3 ${msg.type === 'success' ? 'bg-emerald-950/40 border border-emerald-900/30 text-emerald-400' : 'bg-red-950/40 border border-red-900/30 text-red-400'}`}>
              {msg.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
              <span>{msg.text}</span>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Payout Channel / Provider</label>
              <div className="relative rounded-xl shadow-xs">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-500">
                  <Building className="w-4.5 h-4.5" />
                </span>
                <select
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 border border-[#252830] bg-slate-900 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-semibold text-slate-200 cursor-pointer"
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
                  className="w-full pl-11 pr-4 py-3 border border-[#252830] bg-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm font-semibold text-white"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Account Number / Mobile Wallet Phone</label>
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
                  className="w-full pl-11 pr-4 py-3 border border-[#252830] bg-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm font-mono font-bold text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 bg-secondary hover:bg-emerald-600 text-white rounded-xl font-bold text-sm shadow-md transition-all cursor-pointer"
            >
              {saving ? 'Saving secure details...' : 'Save Payout Details'}
            </button>
          </form>
        </div>

        {/* RIGHT COLUMN: ACTIVE DETAILS PREVIEW & INFRASTRUCTURE CARD */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#181a20] p-6 sm:p-8 rounded-2xl border border-[#252830] shadow-xs text-white space-y-4">
            <h5 className="font-display font-bold text-sm text-slate-300 uppercase tracking-wider">Active Secure Connection</h5>
            
            {user.bankAccountNumber ? (
              <div className="p-4 bg-emerald-950/30 rounded-xl border border-emerald-900/30 text-xs space-y-3">
                <p className="font-bold text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4.5 h-4.5 text-secondary" /> Payout Wallet Configured
                </p>
                <div className="space-y-1.5 pt-1 text-slate-300">
                  <p>
                    <span className="font-medium text-slate-400 block text-[10px] uppercase tracking-wider">Payment Channel</span> 
                    <span className="font-bold text-white">{user.bankName}</span>
                  </p>
                  <p>
                    <span className="font-medium text-slate-400 block text-[10px] uppercase tracking-wider">Account Owner</span> 
                    <span className="font-bold text-white">{user.bankAccountName}</span>
                  </p>
                  <p>
                    <span className="font-medium text-slate-400 block text-[10px] uppercase tracking-wider">Account/Phone</span> 
                    <span className="font-mono font-bold text-emerald-400">{user.bankAccountNumber}</span>
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-amber-950/30 rounded-xl border border-amber-900/30 text-xs space-y-2">
                <p className="font-bold text-amber-400 flex items-center gap-1.5">
                  <AlertCircle className="w-4.5 h-4.5" /> No saved payout details
                </p>
                <p className="text-amber-300/80 leading-relaxed">
                  Please configure your banking or mobile wallet payout details using the form to enjoy automatic withdrawals.
                </p>
              </div>
            )}

            <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 text-xs text-slate-400 space-y-2">
              <p className="font-semibold text-slate-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-accent" /> Security Regulation Compliance
              </p>
              <p className="leading-relaxed">
                We support major Zambian mobile payment networks (MTN, Airtel, Zamtel, and Zed Mobile). Ensure your registered names match your Mobile Money / KYC bank records.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

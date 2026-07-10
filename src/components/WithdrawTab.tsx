import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  History, 
  Clock, 
  CheckCircle, 
  XCircle, 
  ChevronRight, 
  AlertCircle, 
  ArrowLeft,
  ArrowDownLeft,
  ArrowUpRight,
  TrendingUp,
  Gift,
  Users,
  FileText
} from 'lucide-react';
import { Transaction } from '../types.js';

interface WithdrawTabProps {
  user: any;
  onRefreshProfile: () => void;
  onTabChange?: (tab: any) => void;
}

const SUPPORTED_BANKS = [
  'Airtel Mobile Money',
  'MTN Mobile Money',
  'Zamtel Mobile Money',
  'Zed Mobile'
];

export default function WithdrawTab({ user, onRefreshProfile, onTabChange }: WithdrawTabProps) {
  const [amount, setAmount] = useState<number | ''>('');
  const [bank, setBank] = useState(user.bankName || SUPPORTED_BANKS[0]);
  const [mobileNumber, setMobileNumber] = useState(user.bankAccountNumber || user.phone || '');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [withdrawnAmount, setWithdrawnAmount] = useState<number | null>(null);
  const [withdrawnChannel, setWithdrawnChannel] = useState('');
  const [withdrawnTarget, setWithdrawnTarget] = useState('');

  // Sync bank details if loaded after mount
  useEffect(() => {
    if (user.bankName) {
      setBank(user.bankName);
    }
    if (user.bankAccountNumber) {
      setMobileNumber(user.bankAccountNumber);
    }
  }, [user.bankName, user.bankAccountNumber]);

  const fetchTransactions = async () => {
    try {
      const res = await fetch(`/api/user/transactions/${user.phone}`);
      if (res.ok) {
        const data = await res.json();
        setTransactions(data);
      }
    } catch (err) {
      console.error("Error fetching transactions", err);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [user.phone]);

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);

    if (!amount || amount <= 0) {
      setMsg({ type: 'error', text: 'Please enter a valid withdrawal amount.' });
      return;
    }
    if (amount > user.balance) {
      setMsg({ type: 'error', text: 'Insufficient available funds. Your current withdrawable balance is K' + user.balance });
      return;
    }
    if (!mobileNumber.trim()) {
      setMsg({ type: 'error', text: 'Please provide a valid account or mobile money payout number.' });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/user/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: user.phone,
          amount: Number(amount),
          bank,
          mobileMoneyNumber: mobileNumber.trim()
        })
      });
      const data = await res.json();
      setLoading(false);

      if (res.ok) {
        setWithdrawnAmount(Number(amount));
        setWithdrawnChannel(bank);
        setWithdrawnTarget(mobileNumber);
        setShowModal(true);
        setMsg({ type: 'success', text: `Withdrawal request of K${amount} has been logged and sent to audit review!` });
        setAmount('');
        onRefreshProfile();
        fetchTransactions();
      } else {
        setMsg({ type: 'error', text: data.error || 'Withdrawal transaction error.' });
      }
    } catch (err) {
      setLoading(false);
      setMsg({ type: 'error', text: 'Server validation offline.' });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Approved':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-950/40 text-emerald-400 border border-emerald-900/30">
            <CheckCircle className="w-3.5 h-3.5" /> Approved
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-950/40 text-red-400 border border-red-900/30">
            <XCircle className="w-3.5 h-3.5" /> Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-950/40 text-amber-400 border border-amber-900/30 animate-pulse">
            <Clock className="w-3.5 h-3.5" /> Pending
          </span>
        );
    }
  };

  return (
    <div id="withdraw-tab-outer" className="space-y-6">
      {onTabChange && (
        <div className="flex items-center justify-between pb-2 border-b border-slate-800/80 mb-2">
          <button
            onClick={() => onTabChange('dashboard')}
            className="flex items-center gap-1.5 text-sm font-black text-slate-300 hover:text-white cursor-pointer active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5" /> Back to Dashboard
          </button>
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Withdraw ZMW</span>
        </div>
      )}

      <div id="withdraw-tab-container" className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-4">
      {/* LEFT FORM FIELD */}
      <div className="lg:col-span-5 bg-[#181a20] p-6 sm:p-8 rounded-2xl border border-[#252830] shadow-xs space-y-6 text-white">
        <div className="space-y-2">
          <h3 className="font-display font-extrabold text-xl text-white">Initiate Payout</h3>
          <p className="text-sm text-slate-400">Deduct capital balance and transmit cash directly to your verified accounts.</p>
        </div>

        {/* Real-time balance display card */}
        <div className="bg-gradient-to-br from-[#121b2a] to-[#0d131f] border border-[#1e2e46]/60 rounded-xl p-5 text-white shadow-md relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-xl" />
          <span className="text-[10px] uppercase font-bold tracking-widest text-blue-200 block mb-1">Withdrawable Available Balance</span>
          <span className="font-mono text-3xl font-extrabold text-accent block">K{user.balance.toLocaleString()}</span>
        </div>

        {msg && (
          <div className="space-y-3">
            <div className={`p-4 rounded-xl text-xs flex items-start gap-3 ${msg.type === 'success' ? 'bg-emerald-950/40 border border-emerald-900/30 text-emerald-400' : 'bg-red-950/40 border border-red-900/30 text-red-400'}`}>
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{msg.text}</span>
            </div>
            {msg.type === 'success' && onTabChange && (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => onTabChange('servers')}
                  className="flex-1 py-2.5 bg-[#0A3D91] hover:bg-[#072B68] text-white rounded-xl text-xs font-extrabold transition-all cursor-pointer shadow-md text-center"
                >
                  Go to Machines 🖥️
                </button>
                <button
                  type="button"
                  onClick={() => onTabChange('dashboard')}
                  className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-extrabold border border-slate-700 transition-all cursor-pointer text-center"
                >
                  Go to Dashboard 📊
                </button>
              </div>
            )}
          </div>
        )}

        <form id="withdraw-form" onSubmit={handleWithdraw} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Transfer Value (ZMW)</label>
            <div className="relative rounded-xl shadow-xs">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 font-bold font-mono">K</span>
              <input
                id="withdraw-amount-input"
                type="number"
                required
                placeholder="Enter withdrawal amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full pl-10 pr-4 py-3 border border-[#252830] bg-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-base font-bold text-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Select Payout Channel</label>
            <select
              id="withdraw-bank-selector"
              value={bank}
              onChange={(e) => setBank(e.target.value)}
              className="w-full px-4 py-3 border border-[#252830] rounded-xl bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-semibold text-slate-200 cursor-pointer"
            >
              {SUPPORTED_BANKS.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Payout Target Mobile Money/Bank Number</label>
            <input
              id="withdraw-target-number"
              type="text"
              required
              placeholder="e.g. 0971234567 or standard account IBAN"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              className="w-full px-4 py-3 border border-[#252830] bg-slate-900 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white"
            />
          </div>

          <button
            id="withdraw-submit-btn"
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-secondary hover:bg-emerald-600 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? 'Logging request...' : 'Securely Request Withdrawal'} <ChevronRight className="w-5 h-5" />
          </button>
        </form>
      </div>

      {/* RIGHT HISTORY BOARD */}
      <div className="lg:col-span-7 bg-[#181a20] p-6 sm:p-8 rounded-2xl border border-[#252830] shadow-xs space-y-6 text-white">
        <div className="flex items-center justify-between border-b border-[#252830] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 bg-blue-950/40 text-blue-400 rounded-xl flex items-center justify-center border border-blue-900/40">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-display font-bold text-lg text-white">Transaction & Withdrawal Ledger</h4>
              <p className="text-xs text-slate-400">Detailed audit trail of all transactions and cash transfers</p>
            </div>
          </div>
        </div>

        {transactions.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <p className="text-slate-400 text-sm">No transactions recorded yet.</p>
            <p className="text-[10px] text-slate-400">Load a deposit, yield daily profits, and click Withdraw to generate payout trails.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm text-slate-300">
              <thead>
                <tr className="border-b border-[#252830] text-xs text-slate-400 font-bold uppercase tracking-wider">
                  <th className="py-3 px-2">Date</th>
                  <th className="py-3 px-2">Type</th>
                  <th className="py-3 px-2">Description</th>
                  <th className="py-3 px-2">Amount</th>
                  <th className="py-3 px-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#252830]/50">
                {transactions.map((item) => {
                  const getTxIcon = (type: string) => {
                    switch (type) {
                      case 'Deposit':
                        return <div className="w-7 h-7 rounded-lg bg-blue-950/40 text-blue-400 border border-blue-900/40 flex items-center justify-center"><ArrowDownLeft className="w-4 h-4" /></div>;
                      case 'Withdrawal':
                        return <div className="w-7 h-7 rounded-lg bg-red-950/40 text-red-400 border border-red-900/30 flex items-center justify-center"><ArrowUpRight className="w-4 h-4" /></div>;
                      case 'Profit':
                        return <div className="w-7 h-7 rounded-lg bg-emerald-950/40 text-emerald-400 border border-emerald-900/30 flex items-center justify-center"><TrendingUp className="w-4 h-4" /></div>;
                      case 'Bonus':
                        return <div className="w-7 h-7 rounded-lg bg-amber-950/40 text-amber-400 border border-amber-900/30 flex items-center justify-center"><Gift className="w-4 h-4" /></div>;
                      case 'Referral':
                        return <div className="w-7 h-7 rounded-lg bg-purple-950/40 text-purple-400 border border-purple-900/30 flex items-center justify-center"><Users className="w-4 h-4" /></div>;
                      default:
                        return <div className="w-7 h-7 rounded-lg bg-slate-900 text-slate-400 border border-[#252830] flex items-center justify-center"><FileText className="w-4 h-4" /></div>;
                    }
                  };

                  const getStatusStyle = (status: string) => {
                    switch (status) {
                      case 'Success':
                      case 'Approved':
                        return 'text-emerald-400 bg-emerald-950/40 border border-emerald-900/30';
                      case 'Rejected':
                        return 'text-red-400 bg-red-950/40 border border-red-900/30';
                      default:
                        return 'text-amber-400 bg-amber-950/40 border border-amber-900/30 animate-pulse';
                    }
                  };

                  return (
                    <tr key={item.id} className="hover:bg-slate-850/40 transition-colors">
                      <td className="py-4 px-2 font-mono text-xs text-slate-400">
                        {new Date(item.createdAt).toLocaleDateString('en-ZM', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td className="py-4 px-2">
                        <div className="flex items-center gap-1.5">
                          {getTxIcon(item.type)}
                          <span className="font-bold text-slate-200 text-xs">{item.type}</span>
                        </div>
                      </td>
                      <td className="py-4 px-2 text-xs text-slate-300 max-w-[150px] sm:max-w-[200px] truncate">
                        {item.description}
                      </td>
                      <td className={`py-4 px-2 font-mono font-bold text-xs ${item.type === 'Withdrawal' ? 'text-red-400' : 'text-emerald-400'}`}>
                        {item.type === 'Withdrawal' ? '-' : '+'}K{item.amount.toLocaleString()}
                      </td>
                      <td className="py-4 px-2">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold ${getStatusStyle(item.status)}`}>
                          {item.status}
                        </span>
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
    
    {/* Beautiful Payout Success Modal Popup */}
    {showModal && (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
        <div className="bg-[#181a20] border border-[#252830] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl relative animate-scale-in text-white p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-3">
            <div className="mx-auto w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h3 className="font-display font-black text-xl text-white">Payout Initiated!</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Your request has been successfully transmitted and is now in audit queue.
            </p>
          </div>

          <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800/80 space-y-2.5 font-mono text-xs text-slate-300">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800/60">
              <span className="text-slate-400 font-sans font-semibold">Amount</span>
              <span className="text-emerald-400 font-bold text-sm">K{withdrawnAmount?.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center pt-1">
              <span className="text-slate-400 font-sans font-semibold">Payout Channel</span>
              <span className="text-slate-200 font-bold">{withdrawnChannel}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 font-sans font-semibold">Transfer Destination</span>
              <span className="text-slate-200 font-bold">{withdrawnTarget}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 font-sans font-semibold">Status</span>
              <span className="text-amber-400 font-bold animate-pulse">Audit Verification</span>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 text-center leading-normal">
            ⚙️ Payouts are checked in conformity with trust mandates and usually reflect on Airtel/MTN/Bank account in 15-30 minutes.
          </div>

          <button
            onClick={() => setShowModal(false)}
            className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] transition-all text-white font-bold text-sm rounded-xl cursor-pointer shadow-lg shadow-emerald-500/10"
          >
            Okay, Thank You
          </button>
        </div>
      </div>
    )}
    </div>
  );
}

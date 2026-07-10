import { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Copy, 
  CheckCircle, 
  Clock, 
  MessageCircle, 
  Coins, 
  ChevronRight, 
  ArrowLeft,
  History,
  ArrowDownLeft,
  ArrowUpRight,
  TrendingUp,
  Gift,
  Users,
  FileText
} from 'lucide-react';
import { Deposit, Transaction } from '../types.js';

interface DepositTabProps {
  user: any;
  onRefreshProfile: () => void;
  whatsappLink: string;
  onTabChange?: (tab: any) => void;
}

export default function DepositTab({ user, onRefreshProfile, whatsappLink, onTabChange }: DepositTabProps) {
  const [amount, setAmount] = useState<number | ''>(300);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [activeDeposit, setActiveDeposit] = useState<Deposit | null>(null);
  const [copiedText, setCopiedText] = useState<'number' | 'ref' | null>(null);
  const [timeLeft, setTimeLeft] = useState(15 * 60); // 15 mins
  const [submitting, setSubmitting] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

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

  // Expiration countdown
  useEffect(() => {
    if (step !== 2 || timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [step, timeLeft]);

  // Format countdown clock MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePreSetAmount = (val: number) => {
    setAmount(val);
  };

  const handleInitiateDeposit = async () => {
    if (!amount || amount <= 0) {
      alert("Please specify a positive deposit amount (minimum K100).");
      return;
    }
    if (amount < 100) {
      alert("Minimum deposit limit is K100.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/user/deposit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: user.phone, amount: Number(amount) })
      });
      const data = await res.json();
      setSubmitting(false);

      if (res.ok) {
        setActiveDeposit(data);
        setTimeLeft(15 * 60); // reset clock
        setStep(2);
      } else {
        alert(data.error || "Deposit initiation failed");
      }
    } catch (err) {
      setSubmitting(false);
      alert("Network exception starting deposit transaction.");
    }
  };

  const handleCopy = (text: string, type: 'number' | 'ref') => {
    navigator.clipboard.writeText(text);
    setCopiedText(type);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const handleConfirmPayment = async () => {
    if (!activeDeposit) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/user/confirm-deposit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ depositId: activeDeposit.id })
      });
      setSubmitting(false);
      if (res.ok) {
        setStep(3);
        onRefreshProfile();
      } else {
        alert("Verification submission error.");
      }
    } catch (err) {
      setSubmitting(false);
      alert("Network error confirming deposit transaction.");
    }
  };

  const handleReset = () => {
    setAmount(300);
    setStep(1);
    setActiveDeposit(null);
  };

  return (
    <div id="deposit-tab-wrapper" className={`${step === 1 ? 'max-w-full' : 'max-w-xl mx-auto'} py-4 space-y-6`}>
      {onTabChange && (
        <div className="flex items-center justify-between pb-2 border-b border-slate-800/80 mb-2">
          <button
            onClick={() => onTabChange('dashboard')}
            className="flex items-center gap-1.5 text-sm font-black text-slate-300 hover:text-white cursor-pointer active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5" /> Back to Dashboard
          </button>
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Deposit ZMW</span>
        </div>
      )}

      {/* HEADER PROGRESS BAR */}
      <div className="flex items-center justify-between mb-8 text-xs text-slate-500 font-bold tracking-wider uppercase">
        <span className={step >= 1 ? 'text-blue-400' : ''}>1. Select Amount</span>
        <ChevronRight className="w-4 h-4" />
        <span className={step >= 2 ? 'text-secondary' : ''}>2. Send Funds</span>
        <ChevronRight className="w-4 h-4" />
        <span className={step >= 3 ? 'text-amber-500' : ''}>3. Complete</span>
      </div>

      {/* STEP 1: AMOUNT SPECIFICATION */}
      {step === 1 && (
        <div id="deposit-step-1-wrapper" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT FORM FIELD */}
          <div id="deposit-step-1" className="lg:col-span-5 bg-[#181a20] rounded-2xl border border-[#252830] p-6 sm:p-8 shadow-xs space-y-6 text-white">
            <div className="text-center space-y-2">
              <h3 className="font-display font-extrabold text-xl text-white">Load Capital Balance</h3>
              <p className="text-sm text-slate-400">Choose a quick preset or specify your custom investment volume.</p>
            </div>

            {/* Quick preset buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[100, 300, 500, 1000].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handlePreSetAmount(val)}
                  className={`py-3.5 rounded-xl font-mono font-bold text-sm border transition-all ${amount === val ? 'bg-secondary border-secondary text-white shadow-sm' : 'bg-slate-900 border-[#252830] text-slate-300 hover:bg-slate-850'}`}
                >
                  K{val}
                </button>
              ))}
            </div>

            {/* Custom field */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Custom Amount (ZMW)</label>
              <div className="relative rounded-xl shadow-xs">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 font-bold font-mono">
                  K
                </span>
                <input
                  id="deposit-custom-amount"
                  type="number"
                  min="100"
                  placeholder="Enter custom amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full pl-10 pr-4 py-3.5 border border-[#252830] bg-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-lg font-bold text-white"
                />
              </div>
              <p className="text-[10px] text-slate-400">Min deposit K100 • No maximum limit • Direct localized validation</p>
            </div>

            <button
              id="deposit-continue-btn"
              onClick={handleInitiateDeposit}
              disabled={submitting}
              className="w-full py-4 bg-primary hover:bg-primary-dark text-white rounded-xl font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting ? 'Generating reference...' : 'Continue to Payment Instruction'} <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* RIGHT HISTORY BOARD */}
          <div className="lg:col-span-7 bg-[#181a20] p-6 sm:p-8 rounded-2xl border border-[#252830] shadow-xs space-y-6 text-white">
            <div className="flex items-center justify-between border-b border-[#252830] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 bg-blue-950/40 text-blue-400 rounded-xl flex items-center justify-center border border-blue-900/40">
                  <History className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-lg text-white">Transaction & Deposit Ledger</h4>
                  <p className="text-xs text-slate-400">Detailed audit trail of all transactions and deposits</p>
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
                          case 'Submitted':
                            return 'text-blue-400 bg-blue-950/40 border border-blue-900/30 animate-pulse';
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
      )}

      {/* STEP 2: PAYMENT TRANSMISSION GUIDE */}
      {step === 2 && activeDeposit && (
        <div id="deposit-step-2" className="bg-[#181a20] rounded-2xl border border-[#252830] p-6 sm:p-8 shadow-md space-y-6 text-white">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1 bg-yellow-950/40 text-amber-400 px-3 py-1 rounded-full text-xs font-semibold border border-yellow-900/30">
              <Clock className="w-4 h-4" /> Pending Approval (Time Expires in 15 Min)
            </div>
            <h3 className="font-display font-extrabold text-xl text-white">Transmit Mobile Money Funds</h3>
            <p className="text-xs text-slate-400">Please send the exact Kwacha value to the operator receiver wallet below.</p>
          </div>

          {/* Ledger Table Style */}
          <div className="bg-slate-900 rounded-xl border border-[#252830] p-5 space-y-4">
            <div className="flex justify-between items-center py-2.5 border-b border-[#252830]/50">
              <span className="text-xs text-slate-400 font-semibold uppercase">Deposit Amount</span>
              <span className="font-mono text-xl font-extrabold text-secondary">K{activeDeposit.amount}</span>
            </div>

            <div className="flex justify-between items-center py-2.5 border-b border-[#252830]/50">
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase block">Send Money To</span>
                <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 mt-1">
                  <span className="font-mono text-sm font-bold text-white">{activeDeposit.paymentNumber}</span>
                  <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                    activeDeposit.paymentNumber.startsWith('096') || activeDeposit.paymentNumber.startsWith('076')
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' // MTN MoMo
                      : activeDeposit.paymentNumber.startsWith('097') || activeDeposit.paymentNumber.startsWith('077')
                      ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' // Airtel Money
                      : activeDeposit.paymentNumber.startsWith('098') || activeDeposit.paymentNumber.startsWith('078')
                      ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' // Zed Mobile
                      : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' // Zamtel Kwacha / Fallback
                  }`}>
                    {activeDeposit.paymentNumber.startsWith('096') || activeDeposit.paymentNumber.startsWith('076')
                      ? 'MTN MoMo 🟡'
                      : activeDeposit.paymentNumber.startsWith('097') || activeDeposit.paymentNumber.startsWith('077')
                      ? 'Airtel Money 🔴'
                      : activeDeposit.paymentNumber.startsWith('098') || activeDeposit.paymentNumber.startsWith('078')
                      ? 'Zed Mobile 🟣'
                      : 'Zamtel / Mobile Money 🟢'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(activeDeposit.paymentNumber, 'number')}
                className="flex items-center gap-1 text-xs font-bold text-blue-400 hover:text-blue-300 cursor-pointer"
              >
                <Copy className="w-4 h-4" /> {copiedText === 'number' ? 'Copied' : 'Copy Number'}
              </button>
            </div>

            <div className="flex justify-between items-center py-2.5 border-b border-[#252830]/50">
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase block">Payment Reference</span>
                <span className="font-mono text-sm font-extrabold text-blue-400 bg-blue-950/40 px-2 py-1 rounded-md border border-blue-900/30 block mt-1">
                  {activeDeposit.reference}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(activeDeposit.reference, 'ref')}
                className="flex items-center gap-1 text-xs font-bold text-blue-400 hover:text-blue-300"
              >
                <Copy className="w-4 h-4" /> {copiedText === 'ref' ? 'Copied' : 'Copy Ref'}
              </button>
            </div>

            <div className="flex justify-between items-center py-1">
              <span className="text-xs text-slate-400 font-semibold uppercase">Expiry Timer</span>
              <span className="font-mono text-sm font-bold text-red-400 flex items-center gap-1">
                <Clock className="w-4.5 h-4.5" /> {timeLeft > 0 ? formatTime(timeLeft) : 'Expired'}
              </span>
            </div>
          </div>

          {/* CRITICAL WARNING INFO */}
          <div className="p-4 bg-amber-950/40 text-amber-300 rounded-xl border border-amber-900/30 text-xs leading-relaxed space-y-1.5">
            <p className="font-bold flex items-center gap-1">⚠️ IMPORTANT DEPOSIT NOTICE:</p>
            <p>After sending money into the number which you have copied, copy the reference code <strong>{activeDeposit.reference}</strong> and press on I Have Transmitted Payment, the admin will immediately help you and your money will show in your account</p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setStep(1)}
              className="px-4 py-3.5 border border-[#252830] text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl font-bold text-sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="confirm-payment-btn"
              onClick={handleConfirmPayment}
              disabled={submitting || timeLeft <= 0}
              className="flex-1 py-3.5 bg-secondary hover:bg-emerald-600 text-white rounded-xl font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting ? 'Recording details...' : 'I Have Transmitted Payment'}
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: TRANSACTION SUBMITTED */}
      {step === 3 && (
        <div id="deposit-step-3" className="bg-[#181a20] rounded-2xl border border-[#252830] p-8 shadow-xl text-center space-y-6 text-white">
          <div className="w-20 h-20 bg-emerald-950/50 border border-emerald-500/30 text-secondary rounded-full flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle className="w-12 h-12" />
          </div>

          <div className="space-y-2">
            <h3 className="font-display font-extrabold text-2xl text-white">Deposit Submission Received!</h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto">
              Your deposit of <strong>K{activeDeposit?.amount || ''}</strong> (Ref: {activeDeposit?.reference || ''}) has been submitted. The admin will review and verify your payment immediately, after which the money will show in your balance! You can monitor the progress under your ledger history below.
            </p>
          </div>

          <div className="p-5 bg-blue-950/40 text-blue-300 rounded-2xl border border-blue-900/30 space-y-3 text-sm max-w-md mx-auto">
            <p className="font-semibold flex items-center justify-center gap-1.5 text-blue-400">
              <MessageCircle className="w-5 h-5 text-blue-400" /> Join our WhatsApp Community
            </p>
            <p className="text-xs text-blue-200/80">
              Become a part of the official FinGrow channels to receive real-time updates, secure trade announcements, and immediate administrator support.
            </p>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-secondary text-white font-bold rounded-xl text-xs shadow-md hover:bg-emerald-600 transition-all"
            >
              Join WhatsApp Group
            </a>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
            {onTabChange && (
              <>
                <button
                  onClick={() => onTabChange('servers')}
                  className="w-full sm:w-auto px-6 py-3 bg-[#0A3D91] hover:bg-[#072B68] text-white rounded-xl text-sm font-extrabold transition-all cursor-pointer shadow-md flex items-center justify-center gap-1.5"
                >
                  Go to Machines 🖥️
                </button>
                <button
                  onClick={() => onTabChange('dashboard')}
                  className="w-full sm:w-auto px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 rounded-xl text-sm font-extrabold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  Go to Dashboard 📊
                </button>
              </>
            )}
            <button
              onClick={handleReset}
              className="w-full sm:w-auto px-6 py-3 border border-blue-500/40 text-blue-400 hover:bg-blue-950/30 rounded-xl text-sm font-semibold transition-all cursor-pointer"
            >
              Load Another Deposit
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

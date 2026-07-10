import { useState } from 'react';
import { Share2, Copy, Sparkles, Award, ShieldCheck, HelpCircle, ChevronRight, CheckCircle2, ArrowLeft, QrCode } from 'lucide-react';

// @ts-ignore
import fingrowLogo from '../assets/images/fingrow_logo_1783557907491.jpg';

interface ReferralTabProps {
  user: any;
  onTabChange?: (tab: any) => void;
}

export default function ReferralTab({ user, onTabChange }: ReferralTabProps) {
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const getReferralUrl = () => {
    return `${window.location.origin}/register?ref=${user.phone}`;
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(user.referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(getReferralUrl());
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
    alert("Referral link copied safely: " + getReferralUrl());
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
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Affiliate Dashboard</span>
        </div>
      )}

      <div id="referral-tab-container" className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-4">
      {/* LEFT: AFFILIATE DASHBOARD CARD */}
      <div className="lg:col-span-5 bg-[#181a20] p-6 sm:p-8 rounded-2xl border border-[#252830] shadow-xs space-y-6 text-white">
        <div className="space-y-2">
          <h3 className="font-display font-extrabold text-xl text-white">Refer & Earn Program</h3>
          <p className="text-sm text-slate-400">Invite peers to FinGrow and earn a 10% direct commission on their first investments.</p>
        </div>

        {/* Affiliate credentials card */}
        <div className="bg-slate-900 rounded-2xl p-6 border border-[#252830] space-y-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-xl" />

          {/* QR & Barcode Section */}
          <div className="pt-2.5 border-t border-slate-800/80 space-y-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block text-center">Your Scannable Invitation Pass</span>
            <div className="bg-slate-950 p-4 rounded-xl border border-[#252830] flex flex-col items-center gap-4 text-center">
              {/* FinGrow Logo Header inside the pass */}
              <div className="flex items-center gap-2 pb-2 border-b border-slate-800/60 w-full justify-center">
                <img
                  src={fingrowLogo}
                  alt="FinGrow Logo"
                  className="w-8 h-8 rounded-lg object-cover"
                  referrerPolicy="no-referrer"
                />
                <span className="font-display font-black text-sm tracking-tight text-white">
                  <span className="text-orange-500">Fin</span><span className="text-emerald-500">Grow</span>
                </span>
              </div>

              {/* QR Code Container */}
              <div className="flex flex-col items-center gap-1.5">
                <span className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold">Instant Scan QR Code</span>
                <div className="p-2.5 bg-white rounded-lg flex items-center justify-center shadow-md">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=130x130&color=13141a&data=${encodeURIComponent(getReferralUrl())}`}
                    alt="Referral QR Code"
                    className="w-[110px] h-[110px] select-none"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>

              {/* Copy Invitation Link Button under the QR code */}
              <div className="w-full pt-3 border-t border-slate-800/40">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-slate-950 text-xs font-bold transition-all shadow-md cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                  {copied ? 'Copied to Clipboard!' : 'Copy Invitation Link'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Commission breakdown statistics */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-emerald-950/30 rounded-xl border border-emerald-900/30 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block mb-1">Affiliate Earnings</span>
            <span className="font-mono text-lg font-extrabold text-secondary block">K{user.referralEarnings.toLocaleString()}</span>
          </div>
          <div className="p-4 bg-blue-950/30 rounded-xl border border-blue-900/30 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block mb-1">Linked Referrals</span>
            <span className="font-mono text-lg font-extrabold text-blue-400 block">3 Active Users</span>
          </div>
        </div>
      </div>

      {/* RIGHT: HOW COMMISSION FLUX WORKS */}
      <div className="lg:col-span-7 bg-[#181a20] p-6 sm:p-8 rounded-2xl border border-[#252830] shadow-xs space-y-6 text-white">
        <div className="flex items-center gap-2.5 border-b border-[#252830] pb-4">
          <div className="w-10 h-10 bg-amber-950/40 text-amber-400 rounded-xl flex items-center justify-center border border-amber-900/30">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-display font-bold text-lg text-white">How the Affiliate Bonus Operates</h4>
            <p className="text-xs text-slate-400">Generate stable passive cash rewards in three steps</p>
          </div>
        </div>

        {/* Linear workflow */}
        <div className="space-y-6 text-sm">
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-blue-950/40 text-blue-400 border border-blue-900/30 flex items-center justify-center font-bold text-sm shrink-0">1</div>
            <div>
              <h5 className="font-semibold text-slate-200">Share Your Invite Details</h5>
              <p className="text-slate-400 text-xs mt-1">Send your custom referral code or invite URL to friend circles, colleagues, or WhatsApp group chats.</p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-emerald-950/40 text-emerald-400 border border-emerald-900/30 flex items-center justify-center font-bold text-sm shrink-0">2</div>
            <div>
              <h5 className="font-semibold text-slate-200">Friend Loads Capital Balance</h5>
              <p className="text-slate-400 text-xs mt-1">Your referred user signs up and loads balance using mobile money payment instructions. There is no restriction on minimum amount.</p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-amber-950/40 text-amber-400 border border-amber-900/30 flex items-center justify-center font-bold text-sm shrink-0">3</div>
            <div>
              <h5 className="font-semibold text-slate-200">Receive Instant 10% Cash payout!</h5>
              <p className="text-slate-400 text-xs mt-1">As soon as the audit team approves your referred user's first deposit, our system auto-allocates 10% of that value directly to your withdrawable balance. (e.g. they deposit K2,000; you immediately receive K200!).</p>
            </div>
          </div>
        </div>

        {/* Security / Regulations Assurance */}
        <div className="p-4.5 bg-blue-950/40 text-blue-300 rounded-2xl border border-blue-900/30 space-y-2 text-xs">
          <p className="font-bold flex items-center gap-1.5"><ShieldCheck className="w-4.5 h-4.5 text-blue-400" /> Multi-level Spam Prevention Shield</p>
          <p className="text-blue-200/80 font-medium">Affiliate bonuses are verified dynamically. Attempting to register self-referred accounts using duplicate mobile wallets will trigger transaction hold reviews.</p>
        </div>
      </div>
    </div>
    </div>
  );
}

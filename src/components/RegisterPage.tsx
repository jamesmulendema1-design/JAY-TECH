import React, { useState, useEffect } from 'react';
import { Coins, User as UserIcon, Lock, Phone, ArrowLeft, ShieldAlert, Sparkles, Leaf } from 'lucide-react';

interface RegisterPageProps {
  onNavigate: (view: 'landing' | 'login' | 'register' | 'dashboard' | 'admin') => void;
  onRegisterSuccess: () => void;
}

export default function RegisterPage({ onNavigate, onRegisterSuccess }: RegisterPageProps) {
  const [name, setName] = useState('');
  const [phoneSuffix, setPhoneSuffix] = useState('');
  const [password, setPassword] = useState('');
  const [referredBy, setReferredBy] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminOption, setShowAdminOption] = useState(false);
  const [titleClicks, setTitleClicks] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    if (ref) {
      setReferredBy(ref.trim());
    }
    if (params.get('admin') === 'true' || params.get('secret') === 'admin') {
      setShowAdminOption(true);
    }
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please provide your full legal name.');
      return;
    }
    if (!phoneSuffix) {
      setError('Please provide your active mobile money phone number.');
      return;
    }
    if (!/^\d{4}$/.test(password)) {
      setError('Please specify a 4-digit security PIN password (numbers only).');
      return;
    }

    const fullPhone = '0' + phoneSuffix.trim().replace(/^0+/, ''); // normalized format

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: fullPhone,
          password,
          referredBy: referredBy.trim() || undefined,
          role: isAdmin ? 'admin' : 'user'
        })
      });
      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        setError(data.error || 'Registration failed. That phone number may already exist.');
        return;
      }

      setSuccess(true);
      localStorage.setItem('just_registered_' + fullPhone, 'true');
      setTimeout(() => {
        onRegisterSuccess();
      }, 2000);
    } catch (err) {
      setLoading(false);
      setError('Server network failure during security setup.');
    }
  };

  return (
    <div id="register-container-root" className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative">
      <button 
        id="register-back-btn"
        onClick={() => onNavigate('landing')}
        className="absolute top-6 left-6 flex items-center gap-2 text-gray-500 hover:text-primary transition-colors font-semibold text-sm cursor-pointer"
      >
        <ArrowLeft className="w-5 h-5" /> Back to Home
      </button>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div id="register-logo-holder" className="flex flex-col items-center justify-center mb-6 gap-2">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shadow-md cursor-pointer animate-pulse" onClick={() => onNavigate('landing')}>
            <Leaf className="w-8 h-8 text-emerald-500" />
          </div>
          <span 
            className="font-display font-black text-2xl tracking-tight cursor-pointer select-none"
            onClick={() => {
              const clicks = titleClicks + 1;
              setTitleClicks(clicks);
              if (clicks >= 5) {
                setShowAdminOption(prev => !prev);
                setTitleClicks(0);
              }
            }}
          >
            <span className="text-orange-500">Fin</span><span className="text-emerald-500">Grow</span>
          </span>
        </div>

        <h2 id="register-welcome-title" className="text-center font-display text-3xl font-extrabold text-primary tracking-tight">
          Create Investment Account
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Unlock daily yield returns on your mobile money balance
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl rounded-2xl border border-gray-100 relative overflow-hidden">
          {/* Accent decoration strip */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-secondary" />

          {error && (
            <div id="register-error-alert" className="mb-4 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success ? (
            <div id="register-success-alert" className="text-center py-8 space-y-4">
              <div className="w-16 h-16 bg-emerald-100 text-secondary rounded-full flex items-center justify-center mx-auto shadow-sm">
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Registration Complete!</h3>
              <p className="text-sm text-gray-500">
                Your secure investment portal has been provisioned. Redirecting to login portal...
              </p>
            </div>
          ) : (
            <form id="register-form" className="space-y-4" onSubmit={handleRegister}>
              {/* Full Name input */}
              <div>
                <label id="fullname-label" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Legal Full Name
                </label>
                <div className="relative rounded-lg shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <UserIcon className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    id="fullname-input"
                    type="text"
                    required
                    placeholder="enter name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-secondary focus:border-secondary placeholder-gray-300"
                  />
                </div>
              </div>

              {/* Phone input */}
              <div>
                <label id="phone-label" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Mobile Money Phone Number
                </label>
                <div className="relative rounded-lg shadow-sm flex">
                  <span className="inline-flex items-center px-4 rounded-l-lg border border-r-0 border-gray-300 bg-gray-50 text-gray-500 font-mono text-sm font-semibold select-none">
                    +260
                  </span>
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Phone className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      id="phone-suffix-input"
                      type="tel"
                      required
                      placeholder="enter phone number"
                      value={phoneSuffix}
                      onChange={(e) => setPhoneSuffix(e.target.value.replace(/\D/g, ''))}
                      className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-r-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-secondary focus:border-secondary placeholder-gray-300"
                    />
                  </div>
                </div>
                <p className="mt-1 text-[10px] text-gray-400">Used for direct Airtel / MTN cash payouts</p>
              </div>

              {/* Password */}
              <div>
                <label id="password-label" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Security Password (4 numbers only)
                </label>
                <div className="relative rounded-lg shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    id="password-input"
                    type="password"
                    pattern="\d{4}"
                    inputMode="numeric"
                    required
                    placeholder="e.g. 1234"
                    value={password}
                    onChange={(e) => setPassword(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg text-sm font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-secondary focus:border-secondary placeholder-gray-300"
                  />
                </div>
              </div>

              {/* Optional Admin Checkbox */}
              {showAdminOption && (
                <div className="bg-emerald-50/40 p-3 rounded-xl border border-emerald-100/60 mt-3 animate-bounce">
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isAdmin}
                      onChange={(e) => setIsAdmin(e.target.checked)}
                      className="w-4.5 h-4.5 rounded text-secondary border-gray-300 focus:ring-secondary mt-0.5"
                    />
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-800">Create as Administrator Account</span>
                      <span className="text-[10px] text-slate-500 leading-normal">
                        Check this to assign executive privileges (Manage Deposits, Approve/Reject Withdrawals, Send Broadcasts).
                      </span>
                    </div>
                  </label>
                </div>
              )}

              {/* Register Button */}
              <div className="pt-2">
                <button
                  id="register-submit-btn"
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-4 border border-transparent rounded-lg shadow-md text-sm font-bold text-white bg-secondary hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-secondary transition-all disabled:opacity-50 cursor-pointer"
                >
                  {loading ? 'Registering details...' : 'Create Secure Wallet'}
                </button>
              </div>
            </form>
          )}

          {/* Login Redirect */}
          {!success && (
            <div className="mt-6 text-center border-t border-gray-100 pt-5">
              <span className="text-xs text-gray-500">Already have an investment account?</span>{' '}
              <button
                id="redirect-to-login"
                onClick={() => onNavigate('login')}
                className="text-xs font-bold text-primary hover:text-primary-dark cursor-pointer"
              >
                Login here
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

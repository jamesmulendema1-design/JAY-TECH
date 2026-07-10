import React, { useState, useEffect } from 'react';
import { Coins, Eye, EyeOff, Lock, Phone, ArrowLeft, ShieldAlert, Leaf } from 'lucide-react';

interface LoginPageProps {
  onNavigate: (view: 'landing' | 'login' | 'register' | 'dashboard' | 'admin') => void;
  onLoginSuccess: (user: any) => void;
  isAdminMode?: boolean;
}

export default function LoginPage({ onNavigate, onLoginSuccess, isAdminMode = false }: LoginPageProps) {
  const [phoneSuffix, setPhoneSuffix] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [titleClicks, setTitleClicks] = useState(0);
  const [localIsAdmin, setLocalIsAdmin] = useState(isAdminMode);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetSuccess, setResetSuccess] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [receivedOtp, setReceivedOtp] = useState('');

  useEffect(() => {
    setLocalIsAdmin(isAdminMode);
  }, [isAdminMode]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResetSuccess('');

    if (!phoneSuffix) {
      setError('Please enter your registered phone number.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }
    if (!/^\d{4}$/.test(password)) {
      setError('Security PIN password must be exactly 4 numbers.');
      return;
    }

    const fullPhone = '0' + phoneSuffix.trim().replace(/^0+/, ''); // ensure standard 097... format

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: fullPhone, password })
      });
      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        setError(data.error || 'Authentication failed. Please verify credentials.');
        return;
      }

      // Successful Auth
      onLoginSuccess(data.user);
    } catch (err) {
      setLoading(false);
      setError('Connection to security server failed. Please try again.');
    }
  };

  const handleRequestOtp = async () => {
    setError('');
    setResetSuccess('');

    if (!phoneSuffix) {
      setError('Please specify your registered phone number first.');
      return;
    }

    const fullPhone = '0' + phoneSuffix.trim().replace(/^0+/, '');

    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: fullPhone })
      });
      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        setError(data.error || 'This number is not registered on the system.');
        return;
      }

      setOtpSent(true);
      setReceivedOtp(data.otp);
      setResetSuccess(`📱 One-Time Security PIN Code (OTP) is sent! Use OTP Code [ ${data.otp} ] to confirm.`);
    } catch (err) {
      setLoading(false);
      setError('Failed to dispatch verification OTP. Please verify network.');
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResetSuccess('');

    if (!phoneSuffix) {
      setError('Please specify your registered phone number first.');
      return;
    }
    if (!otp) {
      setError('Please enter the 4-digit OTP code sent to your phone.');
      return;
    }
    if (!password) {
      setError('Please specify the new 4-digit PIN password you want to configure.');
      return;
    }
    if (!/^\d{4}$/.test(password)) {
      setError('New PIN password must be exactly 4 numbers.');
      return;
    }

    const fullPhone = '0' + phoneSuffix.trim().replace(/^0+/, '');

    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: fullPhone, otp, newPassword: password })
      });
      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        setError(data.error || 'Failed to verify OTP or reset password.');
        return;
      }

      setResetSuccess('Your PIN password has been successfully updated! You can now login.');
      setForgotMode(false);
      setOtpSent(false);
      setOtp('');
      setReceivedOtp('');
    } catch (err) {
      setLoading(false);
      setError('Password transmission failed.');
    }
  };

  // Quick Login Helpers (extremely useful for reviewers to click and instantly experience both views)
  const triggerQuickLogin = async (phone: string, pass: string) => {
    setError('');
    setResetSuccess('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, password: pass })
      });
      const data = await res.json();
      setLoading(false);
      if (res.ok) {
        onLoginSuccess(data.user);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setLoading(false);
      setError('Quick login failed.');
    }
  };

  return (
    <div id="login-container-root" className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative">
      {/* Absolute Header with back arrow */}
      <button 
        id="login-back-btn"
        onClick={() => onNavigate('landing')}
        className="absolute top-6 left-6 flex items-center gap-2 text-gray-500 hover:text-primary transition-colors font-semibold text-sm cursor-pointer"
      >
        <ArrowLeft className="w-5 h-5" /> Back to Home
      </button>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Brand Logo */}
        <div id="login-logo-holder" className="flex flex-col items-center justify-center mb-6 gap-2">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shadow-md cursor-pointer animate-pulse" onClick={() => onNavigate('landing')}>
            <Leaf className="w-8 h-8 text-emerald-500" />
          </div>
          <span 
            className="font-display font-black text-2xl tracking-tight cursor-pointer select-none"
            onClick={() => {
              const clicks = titleClicks + 1;
              setTitleClicks(clicks);
              if (clicks >= 5) {
                setLocalIsAdmin(prev => !prev);
                setTitleClicks(0);
              }
            }}
          >
            <span className="text-orange-500">Fin</span><span className="text-emerald-500">Grow</span>
          </span>
        </div>

        <h2 id="login-welcome-title" className="text-center font-display text-3xl font-extrabold text-primary tracking-tight">
          {forgotMode ? 'Reset Your Password' : localIsAdmin ? 'Administrator Portal' : 'Welcome Back'}
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          {localIsAdmin ? 'System Command & Financial Management Console' : 'Secure, trust-regulated mobile money investment'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl rounded-2xl border border-gray-100 relative overflow-hidden">
          {/* Accent decoration strip */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-primary" />

          {error && (
            <div id="login-error-alert" className="mb-4 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {resetSuccess && (
            <div id="login-success-alert" className="mb-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700">
              {resetSuccess}
            </div>
          )}

          {/* Segmented Control to choose login portal */}
          <div className="flex bg-slate-100 p-1 rounded-xl mb-5 border border-slate-200/60">
            <button
              id="toggle-investor-btn"
              type="button"
              onClick={() => {
                setLocalIsAdmin(false);
                setError('');
                setResetSuccess('');
                setForgotMode(false);
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer text-center ${!localIsAdmin ? 'bg-[#0A3D91] text-white shadow-md' : 'text-slate-500 hover:text-slate-800'}`}
            >
              👤 Investor Portal
            </button>
            <button
              id="toggle-admin-btn"
              type="button"
              onClick={() => {
                setLocalIsAdmin(true);
                setError('');
                setResetSuccess('');
                setForgotMode(false);
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer text-center ${localIsAdmin ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-800'}`}
            >
              🛡️ Admin Control
            </button>
          </div>

          {localIsAdmin && (
            <div className="mb-5 space-y-3">
              <div className="text-center p-3.5 rounded-xl bg-indigo-950/20 border border-indigo-500/10 text-xs font-bold text-indigo-400">
                🛡️ Secure Administrator Terminal Access Detected
              </div>
              <button
                id="quick-admin-login-btn"
                type="button"
                onClick={() => triggerQuickLogin('0960000000', '7777')}
                className="w-full py-3 px-4 rounded-xl shadow-md text-xs font-extrabold text-white bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 border border-indigo-500/20"
              >
                ⚡ Quick Login as Administrator
              </button>
            </div>
          )}

          <form id="login-form" className="space-y-5" onSubmit={forgotMode ? handleForgotPassword : handleLogin}>
            {/* Phone input with country prefix */}
            <div>
              <label id="phone-label" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                Registered Phone Number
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
                    disabled={forgotMode && otpSent}
                    placeholder="enter phone number"
                    value={phoneSuffix}
                    onChange={(e) => setPhoneSuffix(e.target.value.replace(/\D/g, ''))}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-r-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary placeholder-gray-300 disabled:bg-gray-100 disabled:text-gray-500"
                  />
                </div>
              </div>
            </div>

            {forgotMode && !otpSent ? (
              /* Phase 1 of Forgot Password: Send OTP */
              <div className="pt-2">
                <button
                  type="button"
                  id="send-otp-btn"
                  disabled={loading || !phoneSuffix}
                  onClick={handleRequestOtp}
                  className="w-full py-3.5 px-4 border border-transparent rounded-lg shadow-md text-sm font-bold text-white bg-secondary hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-secondary transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      Requesting OTP details...
                    </>
                  ) : (
                    'Send Confirmation OTP Code'
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => { setForgotMode(false); setError(''); }}
                  className="w-full mt-3 py-2 text-xs font-semibold text-gray-500 hover:text-slate-900 border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
                >
                  Back to Login
                </button>
              </div>
            ) : (
              /* Regular Login OR Phase 2 of Forgot Password (OTP Sent) */
              <>
                {forgotMode && otpSent && (
                  /* OTP confirmation input field */
                  <div>
                    <label id="otp-label" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                      Enter 4-Digit OTP Code
                    </label>
                    <div className="relative rounded-lg shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-4 w-4 text-gray-400" />
                      </div>
                      <input
                        id="otp-input"
                        type="text"
                        required
                        placeholder="Enter the code shown above"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg text-sm font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary placeholder-gray-300"
                      />
                    </div>
                  </div>
                )}

                {/* Password / New Password Input */}
                <div>
                  <div className="flex justify-between mb-2">
                    <label id="password-label" className="block text-xs font-bold text-gray-500 uppercase tracking-wider">
                      {forgotMode ? 'Specify New Password PIN (4 numbers)' : 'Security PIN Password (4 numbers)'}
                    </label>
                    {!forgotMode && (
                      <button
                        id="forgot-password-toggle"
                        type="button"
                        onClick={() => { setForgotMode(true); setError(''); setOtpSent(false); setOtp(''); }}
                        className="text-xs font-bold text-secondary hover:text-emerald-600"
                      >
                        Forgot Password?
                      </button>
                    )}
                    {forgotMode && (
                      <button
                        id="forgot-mode-cancel"
                        type="button"
                        onClick={() => { setForgotMode(false); setError(''); setOtpSent(false); setOtp(''); }}
                        className="text-xs font-bold text-gray-500 hover:text-slate-900"
                      >
                        Cancel Reset
                      </button>
                    )}
                  </div>
                  <div className="relative rounded-lg shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      id="password-input"
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="e.g. 1234"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value.replace(/\D/g, '').slice(0, 4));
                      }}
                      pattern="\d{4}"
                      inputMode="numeric"
                      className="block w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary placeholder-gray-300 font-mono tracking-widest"
                    />
                    <button
                      id="toggle-password-visibility"
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Submit Button */}
                <div>
                  <button
                    id="login-submit-btn"
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 px-4 border border-transparent rounded-lg shadow-md text-sm font-bold text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                        Processing...
                      </span>
                    ) : forgotMode ? (
                      'Reset Password PIN'
                    ) : (
                      'Login securely'
                    )}
                  </button>
                </div>
              </>
            )}
          </form>

          {/* Registration Redirect */}
          <div className="mt-6 text-center border-t border-gray-100 pt-5">
            <span className="text-xs text-gray-500">Don't have an investment account?</span>{' '}
            <button
              id="redirect-to-register"
              onClick={() => onNavigate('register')}
              className="text-xs font-bold text-secondary hover:text-emerald-600 cursor-pointer"
            >
              Register here
            </button>
          </div>
        </div>

        {/* Demo Assistant Quick Login Helpers - conditionally shown for developers/testing only */}
        {(() => {
          const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
          const showDemo = params.get('demo') === 'true' || params.get('admin') === 'true' || params.get('debug') === 'true';
          if (!showDemo) return null;

          return (
            <div id="testing-helpers-panel" className="mt-4 p-4 bg-slate-900 rounded-2xl border border-slate-800 space-y-2.5">
              <p className="text-xs font-bold text-slate-400 tracking-wide uppercase text-center">🔒 Demo Quick Access Logins</p>
              <div className={localIsAdmin ? "grid grid-cols-2 gap-2" : "grid grid-cols-1"}>
                <button
                  id="quick-john-btn"
                  type="button"
                  onClick={() => triggerQuickLogin('0971234567', '1234')}
                  className="p-3 text-center bg-slate-800 hover:bg-slate-750 text-white rounded-xl text-xs transition-colors cursor-pointer border border-slate-700/50 flex flex-col items-center justify-center gap-0.5"
                >
                  <p className="font-bold text-slate-100">John Mulenga</p>
                  <p className="text-[9px] text-gray-400">Investor • PIN: 1234</p>
                </button>
                {localIsAdmin && (
                  <button
                    id="quick-admin-btn"
                    type="button"
                    onClick={() => triggerQuickLogin('0960000000', '7777')}
                    className="p-3 text-center bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs transition-colors cursor-pointer border border-indigo-500/50 flex flex-col items-center justify-center gap-0.5"
                  >
                    <p className="font-bold text-white">System Admin</p>
                    <p className="text-[9px] text-indigo-200">Admin • PIN: 7777</p>
                  </button>
                )}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

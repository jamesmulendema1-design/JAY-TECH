import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, ArrowRight, Sparkles, X } from 'lucide-react';
import LandingPage from './components/LandingPage.js';
import LoginPage from './components/LoginPage.js';
import RegisterPage from './components/RegisterPage.js';
import Dashboard from './components/Dashboard.js';
import AdminPanel from './components/AdminPanel.js';

export default function App() {
  const [currentView, setCurrentView] = useState<'landing' | 'login' | 'register' | 'dashboard' | 'admin'>('landing');
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [whatsappLink, setWhatsappLink] = useState('https://chat.whatsapp.com/ExampleFinGrowCommunity');
  const [showWelcome, setShowWelcome] = useState(false);
  const [showBonusNotification, setShowBonusNotification] = useState(false);
  const [welcomeName, setWelcomeName] = useState('');

  // Auto-dismiss the welcome notification after 5 seconds
  useEffect(() => {
    if (showWelcome) {
      const timer = setTimeout(() => {
        setShowWelcome(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [showWelcome]);

  // Auto-dismiss the bonus notification after 8 seconds
  useEffect(() => {
    if (showBonusNotification) {
      const timer = setTimeout(() => {
        setShowBonusNotification(false);
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [showBonusNotification]);

  // Load default configurations on launch
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/settings');
        if (res.ok) {
          const settings = await res.json();
          if (settings.whatsappGroupLink) {
            setWhatsappLink(settings.whatsappGroupLink);
          }
        }
      } catch (err) {
        console.error("Error reading system configurations", err);
      }
    };
    fetchSettings();
  }, []);

  // Sync pathname on mount and pops/changes
  useEffect(() => {
    const handleLocationChange = () => {
      if (window.location.pathname !== currentPath) {
        setCurrentPath(window.location.pathname);
      }
    };
    window.addEventListener('popstate', handleLocationChange);
    
    // Periodically verify pathname to guarantee fast updates
    const interval = setInterval(handleLocationChange, 250);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      clearInterval(interval);
    };
  }, [currentPath]);

  // Determine view based on path and authentication state
  useEffect(() => {
    if (currentPath === '/admin') {
      if (currentUser && currentUser.role === 'admin') {
        setCurrentView('admin');
      } else {
        setCurrentView('login');
      }
    } else if (currentPath === '/user' || currentPath === '/login') {
      if (currentUser) {
        setCurrentView('dashboard');
      } else {
        setCurrentView('login');
      }
    } else if (currentPath === '/register') {
      setCurrentView('register');
    } else {
      // Default / or other paths
      setCurrentView('landing');
    }
  }, [currentPath, currentUser]);

  const navigateToPath = (path: string) => {
    window.history.pushState(null, '', path);
    setCurrentPath(path);
  };

  const handleNavigate = (view: 'landing' | 'login' | 'register' | 'dashboard' | 'admin') => {
    if (view === 'admin') {
      navigateToPath('/admin');
    } else if (view === 'login') {
      navigateToPath('/login');
    } else if (view === 'register') {
      navigateToPath('/register');
    } else if (view === 'landing') {
      navigateToPath('/');
    } else if (view === 'dashboard') {
      navigateToPath('/user');
    }
  };

  const handleLoginSuccess = (user: any) => {
    setCurrentUser(user);
    setWelcomeName(user.name || 'Investor');

    // Check if user is newly registered
    const regKey = 'just_registered_' + user.phone;
    if (user.isNewUser || localStorage.getItem(regKey) === 'true') {
      localStorage.removeItem(regKey);
      setShowBonusNotification(true);
      // Let the backend clear the isNewUser flag
      fetch('/api/user/clear-new-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: user.phone })
      }).catch(err => console.error("Error clearing isNewUser flag", err));
    } else {
      setShowWelcome(true);
    }

    if (user.role === 'admin') {
      navigateToPath('/admin');
    } else {
      navigateToPath('/user');
    }
  };

  const handleRegisterSuccess = () => {
    navigateToPath('/user');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    navigateToPath('/');
  };

  const handleRefreshUser = (updatedUser: any) => {
    setCurrentUser(updatedUser);
  };

  return (
    <div id="app-viewport-root" className="min-h-screen bg-slate-50">
      {currentView === 'landing' && (
        <LandingPage 
          onNavigate={handleNavigate} 
          whatsappLink={whatsappLink} 
        />
      )}

      {currentView === 'login' && (
        <LoginPage 
          onNavigate={handleNavigate} 
          onLoginSuccess={handleLoginSuccess} 
          isAdminMode={currentPath === '/admin'}
        />
      )}

      {currentView === 'register' && (
        <RegisterPage 
          onNavigate={handleNavigate} 
          onRegisterSuccess={handleRegisterSuccess} 
        />
      )}

      {currentView === 'dashboard' && currentUser && (
        <Dashboard 
          user={currentUser} 
          onLogout={handleLogout} 
          onRefreshUser={handleRefreshUser} 
        />
      )}

      {currentView === 'admin' && currentUser && currentUser.role === 'admin' && (
        <AdminPanel 
          onLogout={handleLogout} 
          adminUser={currentUser}
        />
      )}

      {/* Welcome Back Popup Notification */}
      <AnimatePresence>
        {showWelcome && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-sm sm:max-w-md px-4">
            {/* Modal Card with slide-down/fade-in entry animation */}
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="relative bg-[#13141a]/95 backdrop-blur-md border border-slate-800 rounded-xl p-4 shadow-2xl overflow-hidden flex items-start gap-3.5"
            >
              {/* Premium Left glow strip */}
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-emerald-500 to-teal-500" />

              {/* Shield check emblem */}
              <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <ShieldCheck className="w-5.5 h-5.5" />
              </div>

              {/* Text content */}
              <div className="flex-1 min-w-0 pr-4">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <h4 className="font-display font-extrabold text-sm text-white truncate">
                    Welcome back, {welcomeName}! 👋
                  </h4>
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
                </div>
                <p className="text-xs text-slate-400 leading-normal">
                  FinGrow session established. All balances and computing nodes are fully active and synchronized.
                </p>
              </div>

              {/* Small close button */}
              <button
                onClick={() => setShowWelcome(false)}
                className="absolute top-2.5 right-2.5 text-slate-500 hover:text-slate-300 transition-colors p-1 hover:bg-slate-800/50 rounded-md cursor-pointer"
                aria-label="Close notification"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* K50 Sign-Up Bonus Notification */}
      <AnimatePresence>
        {showBonusNotification && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-sm sm:max-w-md px-4">
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="relative bg-gradient-to-r from-blue-900 to-indigo-950 backdrop-blur-md border border-blue-500/40 rounded-xl p-4 shadow-2xl overflow-hidden flex items-start gap-3.5 text-white"
            >
              {/* Gold Left glow strip */}
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-amber-400 via-yellow-300 to-amber-500 animate-pulse" />

              {/* Sparkles emblem */}
              <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-amber-400/20 border border-amber-400/30 flex items-center justify-center text-amber-300">
                <Sparkles className="w-5.5 h-5.5" />
              </div>

              {/* Text content */}
              <div className="flex-1 min-w-0 pr-4">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <h4 className="font-display font-extrabold text-sm text-yellow-300 truncate">
                    Welcome to FinGrow! 🎉
                  </h4>
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse flex-shrink-0" />
                </div>
                <p className="text-xs text-blue-100 font-extrabold leading-normal">
                  you have been given k50 bonus for join FinGrow
                </p>
                <p className="text-[10px] text-blue-200/70 mt-1">
                  Enjoy your complimentary signup credit. Explore our machines to deploy server nodes and accumulate daily yields.
                </p>
              </div>

              {/* Close button */}
              <button
                onClick={() => setShowBonusNotification(false)}
                className="absolute top-2.5 right-2.5 text-blue-300 hover:text-white transition-colors p-1 hover:bg-slate-800/50 rounded-md cursor-pointer"
                aria-label="Close notification"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

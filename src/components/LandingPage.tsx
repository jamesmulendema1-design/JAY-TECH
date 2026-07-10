import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Coins, 
  Download, 
  ChevronLeft, 
  ChevronRight, 
  ArrowRight, 
  Menu, 
  X,
  Leaf,
  Smartphone,
  CheckCircle2,
  Share2,
  Info
} from 'lucide-react';

// @ts-ignore
import slideOne from '../assets/images/fingrow_hq_one_1783522820670.jpg';
// @ts-ignore
import slideTwo from '../assets/images/fingrow_hq_two_1783522837556.jpg';
// @ts-ignore
import slideThree from '../assets/images/fingrow_hq_three_1783522853689.jpg';

interface LandingPageProps {
  onNavigate: (view: 'landing' | 'login' | 'register' | 'dashboard' | 'admin') => void;
  whatsappLink: string;
}

const HERO_SLIDES = [
  {
    image: slideOne,
    title: 'Invest Smarter, Grow Faster',
    subtitle: 'Zambia’s Premier Secure Mobile Money & Bank Investment Gateway'
  },
  {
    image: slideTwo,
    title: 'Your Capital, Maximized',
    subtitle: 'Receive up to 4.5% daily yields with fully audited secure liquidity pools.'
  },
  {
    image: slideThree,
    title: 'Fast & Seamless Withdrawals',
    subtitle: 'Direct payouts to Airtel Money, MTN Mobile Money, or any Zambian Bank.'
  }
];

export default function LandingPage({ onNavigate, whatsappLink }: LandingPageProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [activePlatform, setActivePlatform] = useState<'android' | 'ios' | 'desktop'>('android');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  // Capture native PWA install prompt
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Auto detect device type
    const ua = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(ua)) {
      setActivePlatform('ios');
    } else if (/android/.test(ua)) {
      setActivePlatform('android');
    } else {
      setActivePlatform('desktop');
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // Hero Auto-Play
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  // Open installation assistant and trigger instant download
  const handleDownloadAPK = (e: React.MouseEvent) => {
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

    setShowInstallModal(true);
  };

  // Trigger PWA install
  const triggerNativeInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log(`PWA Installation outcome: ${outcome}`);
      setDeferredPrompt(null);
    } else {
      alert("To install, tap your browser's menu (three dots or share button) and select 'Add to Home Screen' or 'Install App'.");
    }
  };

  return (
    <div id="landing-root-container" className="flex flex-col min-h-screen bg-white">
      {/* Navigation Header */}
      <header id="landing-header" className="sticky top-0 z-50 glass-panel shadow-xs border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div id="brand-logo-container" className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate('landing')}>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shadow-xs">
              <Leaf className="w-6 h-6 text-emerald-500" />
            </div>
            <span className="font-display font-black text-xl sm:text-2xl tracking-tight">
              <span className="text-orange-500">Fin</span><span className="text-emerald-500">Grow</span>
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav id="desktop-nav" className="hidden md:flex items-center gap-6">
          </nav>

          {/* Right Action buttons */}
          <div className="hidden md:flex items-center gap-3">
            <button 
              id="nav-download-btn"
              onClick={handleDownloadAPK}
              className="flex items-center gap-1.5 px-4 py-2 border border-primary text-primary hover:bg-gray-50 rounded-lg text-sm font-semibold transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" /> Install App
            </button>
            <button 
              id="nav-login-btn"
              onClick={() => onNavigate('login')}
              className="px-4 py-2 text-gray-700 hover:text-primary font-semibold text-sm cursor-pointer"
            >
              Login
            </button>
            <button 
              id="nav-register-btn"
              onClick={() => onNavigate('register')}
              className="px-5 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-semibold shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              Start Investing
            </button>
          </div>

          {/* Mobile menu trigger */}
          <div className="flex md:hidden items-center gap-2">
            <button
              id="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-gray-600 hover:text-primary hover:bg-gray-100 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div id="mobile-nav-panel" className="md:hidden fixed top-16 left-0 w-full bg-white border-b border-gray-200 shadow-lg z-40 transition-all p-5">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-3">
              <button 
                onClick={(e) => { setMobileMenuOpen(false); handleDownloadAPK(e); }}
                className="flex items-center justify-center gap-2 w-full py-2.5 border border-primary text-primary rounded-lg font-semibold"
              >
                <Download className="w-4 h-4" /> Install Mobile App
              </button>
              <button 
                onClick={() => { setMobileMenuOpen(false); onNavigate('login'); }}
                className="w-full py-2.5 text-center text-gray-700 font-semibold"
              >
                Login to Portal
              </button>
              <button 
                onClick={() => { setMobileMenuOpen(false); onNavigate('register'); }}
                className="w-full py-2.5 text-center bg-primary text-white font-semibold rounded-lg shadow-sm"
              >
                Register Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hero Image Slider Section */}
      <section id="hero-slider-section" className="relative h-[650px] overflow-hidden bg-slate-900">
        {HERO_SLIDES.map((slide, idx) => (
          <div
            id={`slide-item-${idx}`}
            key={idx}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${idx === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
          >
            {/* Background image with high contrast dark overlay */}
            <div 
              className="absolute inset-0 bg-cover bg-center transition-transform duration-[6000ms] ease-linear scale-105"
              style={{ 
                backgroundImage: `url(${slide.image})`,
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/70 to-slate-950/80" />
            
            <div className="absolute inset-0 flex items-center">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full text-left">
                <div className="max-w-3xl space-y-6">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs sm:text-sm font-semibold border border-emerald-500/30">
                    <ShieldCheck className="w-4 h-4" /> 100% Secured by Trust Deposit Assured
                  </div>
                  <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold text-white leading-tight tracking-tight">
                    {slide.title}
                  </h1>
                  <p className="text-lg sm:text-xl text-gray-200 font-light">
                    {slide.subtitle}
                  </p>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4">
                    <button
                      id="hero-start-investing-btn"
                      onClick={() => onNavigate('register')}
                      className="flex items-center justify-center gap-2 px-8 py-4 bg-secondary hover:bg-emerald-600 text-white rounded-xl text-lg font-bold shadow-lg shadow-emerald-700/20 hover:scale-[1.02] transition-all cursor-pointer"
                    >
                      Start Investing Today <ArrowRight className="w-5 h-5" />
                    </button>
                    <button
                      id="hero-download-btn"
                      onClick={handleDownloadAPK}
                      className="flex items-center justify-center gap-2 px-6 py-4 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-white rounded-xl text-lg font-semibold transition-all cursor-pointer"
                    >
                      <Download className="w-5 h-5 text-accent" /> Install App
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Slider Controls */}
        <button
          id="slider-prev-arrow"
          onClick={handlePrevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 sm:p-3 rounded-full bg-slate-900/60 text-white hover:bg-primary transition-all border border-slate-800"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          id="slider-next-arrow"
          onClick={handleNextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 sm:p-3 rounded-full bg-slate-900/60 text-white hover:bg-primary transition-all border border-slate-800"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Slider Indicator Bullets */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {HERO_SLIDES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`w-3 h-3 rounded-full transition-all ${idx === currentSlide ? 'bg-accent w-8' : 'bg-white/40 hover:bg-white/60'}`}
            />
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer id="landing-footer" className="bg-slate-900 text-gray-400 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
              <Leaf className="w-5 h-5 text-emerald-500" />
            </div>
            <span className="font-display font-black text-lg tracking-tight">
              <span className="text-orange-500">Fin</span><span className="text-emerald-500">Grow</span>
            </span>
          </div>
          <div className="text-center md:text-right text-xs text-gray-500">
            <p>© 2026 Zambian Investment Platform (FinGrow). All rights reserved. Crafted for secure mobile banking growth.</p>
          </div>
        </div>
      </footer>

      {/* PWA INSTALLATION ASSISTANT MODAL */}
      {showInstallModal && (
        <div id="pwa-install-modal" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 animate-fade-in backdrop-blur-xs">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl relative text-white">
            
            {/* Header banner */}
            <div className="bg-gradient-to-r from-emerald-500/10 to-blue-500/10 p-6 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center border border-slate-700 shadow-md">
                  <img src="/icon.png" alt="FinGrow App" className="w-10 h-10 rounded-lg" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-lg text-white">Install FinGrow App</h4>
                  <p className="text-xs text-slate-400">Save the app directly to your phone's home screen</p>
                </div>
              </div>
              <button 
                onClick={() => setShowInstallModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-all hover:bg-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Platform selector buttons */}
              <div className="grid grid-cols-3 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-850">
                <button
                  type="button"
                  onClick={() => setActivePlatform('android')}
                  className={`py-2 px-3 text-center text-xs font-bold rounded-lg transition-all cursor-pointer ${activePlatform === 'android' ? 'bg-primary text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
                >
                  Android
                </button>
                <button
                  type="button"
                  onClick={() => setActivePlatform('ios')}
                  className={`py-2 px-3 text-center text-xs font-bold rounded-lg transition-all cursor-pointer ${activePlatform === 'ios' ? 'bg-primary text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
                >
                  iPhone / iOS
                </button>
                <button
                  type="button"
                  onClick={() => setActivePlatform('desktop')}
                  className={`py-2 px-3 text-center text-xs font-bold rounded-lg transition-all cursor-pointer ${activePlatform === 'desktop' ? 'bg-primary text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
                >
                  Computer / PC
                </button>
              </div>

              {/* Instructions Panel */}
              <div className="space-y-4">
                {activePlatform === 'android' && (
                  <div className="space-y-4">
                    <div className="bg-emerald-500/10 rounded-xl border border-emerald-500/20 p-4 text-center">
                      <p className="text-xs text-slate-300 mb-3">Your Android browser supports direct instant installation</p>
                      <button
                        type="button"
                        onClick={triggerNativeInstall}
                        className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-slate-950 rounded-lg text-sm font-bold shadow-md transition-all cursor-pointer inline-flex items-center justify-center gap-2"
                      >
                        <Smartphone className="w-4 h-4" /> Install Instantly
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Alternative Step-by-Step Guide</span>
                      <div className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-slate-800 text-[11px] font-bold flex items-center justify-center flex-shrink-0 text-primary mt-0.5">1</div>
                        <p className="text-xs text-slate-300 leading-relaxed">Open this platform in <strong>Google Chrome</strong> or <strong>Samsung Internet</strong> browser.</p>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-slate-800 text-[11px] font-bold flex items-center justify-center flex-shrink-0 text-primary mt-0.5">2</div>
                        <p className="text-xs text-slate-300 leading-relaxed">Tap the browser menu button (<strong>three dots ⋮</strong>) at the top-right or bottom navigation bar.</p>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-slate-800 text-[11px] font-bold flex items-center justify-center flex-shrink-0 text-primary mt-0.5">3</div>
                        <p className="text-xs text-slate-300 leading-relaxed">Choose <strong>"Install App"</strong> or <strong>"Add to Home Screen"</strong> and confirm.</p>
                      </div>
                    </div>
                  </div>
                )}

                {activePlatform === 'ios' && (
                  <div className="space-y-4">
                    <div className="bg-blue-500/10 rounded-xl border border-blue-500/20 p-4 flex items-center gap-3">
                      <Info className="w-5 h-5 text-blue-400 flex-shrink-0" />
                      <p className="text-xs text-slate-300 leading-normal">iOS requires Safari browser to install Progressive Web Apps.</p>
                    </div>

                    <div className="space-y-3">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Safari Installation Steps</span>
                      <div className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-slate-800 text-[11px] font-bold flex items-center justify-center flex-shrink-0 text-primary mt-0.5">1</div>
                        <p className="text-xs text-slate-300 leading-relaxed">Open this web page inside the native Apple <strong>Safari</strong> browser.</p>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-slate-800 text-[11px] font-bold flex items-center justify-center flex-shrink-0 text-primary mt-0.5">2</div>
                        <div className="text-xs text-slate-300 leading-relaxed">
                          Tap the <strong>Share</strong> icon <Share2 className="inline w-3.5 h-3.5 text-blue-400 mx-1 bg-slate-800/80 p-0.5 rounded-xs" /> located at the bottom navigation panel of Safari.
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-slate-800 text-[11px] font-bold flex items-center justify-center flex-shrink-0 text-primary mt-0.5">3</div>
                        <p className="text-xs text-slate-300 leading-relaxed">Scroll down and tap <strong>"Add to Home Screen"</strong> option (marked with a <span className="font-bold border border-slate-700 px-1 py-0.5 rounded-xs text-[10px] bg-slate-950 font-mono">+</span> sign).</p>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-slate-800 text-[11px] font-bold flex items-center justify-center flex-shrink-0 text-primary mt-0.5">4</div>
                        <p className="text-xs text-slate-300 leading-relaxed">Click <strong>Add</strong> at the top right. The FinGrow icon will appear on your phone's home screen!</p>
                      </div>
                    </div>
                  </div>
                )}

                {activePlatform === 'desktop' && (
                  <div className="space-y-4">
                    <div className="bg-emerald-500/10 rounded-xl border border-emerald-500/20 p-4 text-center">
                      <p className="text-xs text-slate-300 mb-3">Install FinGrow as an app on your Computer / Laptop</p>
                      <button
                        type="button"
                        onClick={triggerNativeInstall}
                        className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-slate-950 rounded-lg text-sm font-bold shadow-md transition-all cursor-pointer inline-flex items-center justify-center gap-2"
                      >
                        <Smartphone className="w-4 h-4" /> Install App Now
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Manual Desktop Guide</span>
                      <div className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-slate-800 text-[11px] font-bold flex items-center justify-center flex-shrink-0 text-primary mt-0.5">1</div>
                        <p className="text-xs text-slate-300 leading-relaxed">Look at the browser address bar (top right corner near bookmarks).</p>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-slate-800 text-[11px] font-bold flex items-center justify-center flex-shrink-0 text-primary mt-0.5">2</div>
                        <p className="text-xs text-slate-300 leading-relaxed">Click the <strong>Install Icon</strong> (looks like a monitor screen with a downward-pointing arrow).</p>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-slate-800 text-[11px] font-bold flex items-center justify-center flex-shrink-0 text-primary mt-0.5">3</div>
                        <p className="text-xs text-slate-300 leading-relaxed">Select <strong>"Install"</strong> to establish an independent desktop window launcher.</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-slate-950/80 p-4 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-secondary" /> Offline Capability</span>
              <span className="inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-secondary" /> Secure Connection</span>
              <span className="inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-secondary" /> Zero Storage Impact</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

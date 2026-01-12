
import React, { useState, useEffect, useCallback } from 'react';
import { LicenseStatus, AppSettings, User, License } from './types';
import { firebase } from './services/firebaseService';
import { STORAGE_KEYS } from './constants';
import Dashboard from './components/Dashboard';
import PricingModal from './components/PricingModal';
import ActivationScreen from './components/ActivationScreen';
import AuthScreen from './components/AuthScreen';
import AdminDashboard from './components/AdminDashboard';

const DEFAULT_SETTINGS: AppSettings = {
  intensity: 20,
  isAutoSchedule: false,
  isEyeRestEnabled: false,
  selectedPreset: 'Day',
  focusMode: false,
  darkMode: false,
};

const App: React.FC = () => {
  const [session, setSession] = useState<{ user: User; key?: string } | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SESSION_USER);
    return saved ? JSON.parse(saved) : null;
  });
  
  const [licenseStatus, setLicenseStatus] = useState<LicenseStatus>(LicenseStatus.FREE);
  const [daysRemaining, setDaysRemaining] = useState<number>(0);
  const [showPricing, setShowPricing] = useState(false);
  const [showActivation, setShowActivation] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.APP_SETTINGS);
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  const [isAdminMode, setIsAdminMode] = useState(window.location.hash === '#admin');

  useEffect(() => {
    const handleHash = () => setIsAdminMode(window.location.hash === '#admin');
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const checkLicense = useCallback(() => {
    if (!session) {
      setLicenseStatus(LicenseStatus.FREE);
      return;
    }

    // 1. Check License Key
    if (session.key) {
      const result = firebase.validateActivationKey(session.key);
      if (result.status === LicenseStatus.ACTIVE) {
        setLicenseStatus(LicenseStatus.ACTIVE);
        if (result.license) {
          const diff = result.license.expiresAt - Date.now();
          setDaysRemaining(Math.ceil(diff / (1000 * 60 * 60 * 24)));
        }
        return;
      }
    }

    // 2. Check Trial
    const trial = firebase.getTrial(session.user.email);
    if (trial) {
      const now = Date.now();
      if (now < trial.expiresAt) {
        setLicenseStatus(LicenseStatus.TRIAL);
        const diff = trial.expiresAt - now;
        setDaysRemaining(Math.ceil(diff / (1000 * 60 * 60 * 24)));
        return;
      }
    }

    setLicenseStatus(LicenseStatus.FREE);
    setDaysRemaining(0);
  }, [session]);

  useEffect(() => {
    checkLicense();
  }, [checkLicense]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.APP_SETTINGS, JSON.stringify(settings));
    if (session) localStorage.setItem(STORAGE_KEYS.SESSION_USER, JSON.stringify(session));
  }, [settings, session]);

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEYS.SESSION_USER);
    setSession(null);
    setLicenseStatus(LicenseStatus.FREE);
  };

  const hasFullAccess = licenseStatus === LicenseStatus.ACTIVE || licenseStatus === LicenseStatus.TRIAL;

  // Dark mode class application
  useEffect(() => {
    if (settings.darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [settings.darkMode]);

  const handleStartTrial = () => {
    if (session) {
      firebase.startTrial(session.user.email);
      checkLicense();
    }
  };

  // Admin View Rendering
  if (isAdminMode && session && firebase.isAdmin(session.user.email)) {
    return <AdminDashboard onExit={() => (window.location.hash = '')} />;
  }

  // Auth Guard
  if (!session) {
    return <AuthScreen onLogin={(user) => setSession({ user })} />;
  }

  return (
    <div className={`min-h-screen bg-white dark:bg-gray-950 transition-colors duration-500`}>
      {/* Filter Overlay */}
      <div 
        className="fixed inset-0 pointer-events-none z-[9999] transition-all duration-700"
        style={{ 
          backgroundColor: `rgba(255, 140, 0, ${(settings.intensity / 100) * 0.4})`,
          mixBlendMode: 'multiply'
        }}
      />

      <div className="flex flex-col items-center justify-center min-h-screen p-4 md:p-8">
        <div className="w-full max-w-2xl bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-500">
          <header className="px-8 py-6 flex flex-wrap items-center justify-between border-b border-gray-50 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md sticky top-0 z-10 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-200">
                L
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white leading-none">LuminaShield</h1>
                <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1 truncate max-w-[120px] font-medium">{session.user.email}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {firebase.isAdmin(session.user.email) && (
                <button 
                  onClick={() => (window.location.hash = 'admin')}
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-full text-xs font-bold hover:bg-gray-200"
                >
                  Dashboard
                </button>
              )}
              
              {!hasFullAccess ? (
                <div className="flex items-center gap-2">
                  <button 
                    onClick={handleStartTrial}
                    className="px-4 py-2 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-full text-sm font-bold hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors border border-green-200 dark:border-green-800"
                  >
                    14d Trial
                  </button>
                  <button 
                    onClick={() => setShowPricing(true)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-full text-sm font-medium hover:bg-blue-700 transition-colors shadow-lg"
                  >
                    Premium
                  </button>
                </div>
              ) : (
                <div className={`flex items-center gap-2 px-3 py-1 rounded-full border transition-colors ${licenseStatus === LicenseStatus.TRIAL ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-100 dark:border-orange-800' : 'bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-800'}`}>
                  <div className={`w-2 h-2 rounded-full animate-pulse ${licenseStatus === LicenseStatus.TRIAL ? 'bg-orange-500' : 'bg-green-500'}`} />
                  <span className={`text-xs font-bold uppercase tracking-wider ${licenseStatus === LicenseStatus.TRIAL ? 'text-orange-700 dark:text-orange-400' : 'text-green-700 dark:text-green-400'}`}>
                    {licenseStatus === LicenseStatus.TRIAL ? 'Trial' : 'Active'}: {daysRemaining} Days
                  </span>
                </div>
              )}
              
              <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-all">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-6 md:p-8">
            <Dashboard 
              settings={settings} 
              setSettings={setSettings} 
              isPremium={hasFullAccess}
              onUpgradeClick={() => setShowPricing(true)}
            />
          </main>

          <footer className="px-8 py-4 bg-gray-50/50 dark:bg-gray-800/20 flex items-center justify-between border-t border-gray-100 dark:border-gray-800">
             {!hasFullAccess && (
               <button 
                  onClick={() => setShowActivation(true)}
                  className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Activate License Key
                </button>
             )}
             <div className="flex-1" />
             <p className="text-xs text-gray-400 dark:text-gray-500 font-medium">v2.1.0-PROD</p>
          </footer>
        </div>

        {/* Trial / License Expiry Notification Banner */}
        {hasFullAccess && daysRemaining < 3 && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white dark:bg-gray-900 border border-yellow-200 dark:border-yellow-700/50 px-6 py-4 rounded-3xl shadow-2xl flex items-center gap-6 animate-bounce z-[10001] transition-colors duration-500">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center rounded-2xl">
                <svg className="w-5 h-5 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">
                  {licenseStatus === LicenseStatus.TRIAL ? 'Trial' : 'Subscription'} ending soon ({daysRemaining}d)
                </p>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-bold tracking-widest">
                  {licenseStatus === LicenseStatus.TRIAL ? 'Upgrade for ₹11 to keep protection' : 'Renew now to avoid interruption'}
                </p>
              </div>
            </div>
            <button 
              onClick={() => setShowPricing(true)}
              className="px-6 py-3 bg-blue-600 text-white font-bold rounded-2xl shadow-xl hover:bg-blue-700 transition-all active:scale-95 text-xs"
            >
              {licenseStatus === LicenseStatus.TRIAL ? 'Upgrade' : 'Renew'}
            </button>
          </div>
        )}
      </div>

      {showPricing && (
        <PricingModal 
          user={session.user}
          onClose={() => setShowPricing(false)} 
          onSuccess={(license) => {
            setShowPricing(false);
            setSession({ ...session, key: license.activationKey });
            checkLicense();
          }}
        />
      )}

      {showActivation && (
        <ActivationScreen 
          onClose={() => setShowActivation(false)}
          onActivated={(key) => {
            setShowActivation(false);
            setSession({ ...session, key });
            checkLicense();
          }}
        />
      )}
    </div>
  );
};

export default App;

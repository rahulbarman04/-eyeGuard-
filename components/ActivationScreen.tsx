
import React, { useState, useEffect } from 'react';
import { firebase } from '../services/firebaseService';
import { LicenseStatus } from '../types';

interface ActivationScreenProps {
  onClose: () => void;
  onActivated: (key: string) => void;
}

const ActivationScreen: React.FC<ActivationScreenProps> = ({ onClose, onActivated }) => {
  const [key, setKey] = useState('');
  const [status, setStatus] = useState<'idle' | 'verifying' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  const handleActivate = () => {
    if (!key.trim() || status === 'verifying') return;
    
    setStatus('verifying');
    setError(null);

    // Simulate validation lag for premium feel
    setTimeout(() => {
      const result = firebase.validateActivationKey(key.trim());
      
      if (result.status === LicenseStatus.ACTIVE) {
        setStatus('success');
        setTimeout(() => {
          onActivated(key.trim());
        }, 1200);
      } else {
        setStatus('error');
        setError(result.status === LicenseStatus.EXPIRED ? "Key Expired" : "Invalid Key");
      }
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-md transition-opacity duration-300" onClick={status !== 'success' ? onClose : undefined} />
      
      <div className="relative w-full max-w-sm bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.3)] p-10 animate-in fade-in zoom-in-95 duration-500 overflow-hidden border border-white/10">
        
        {/* Animated Background Glow on Success */}
        {status === 'success' && (
          <div className="absolute inset-0 bg-green-500/10 animate-pulse pointer-events-none" />
        )}

        <div className="relative z-10">
          <header className="text-center mb-8">
            <div className={`w-16 h-16 mx-auto mb-6 flex items-center justify-center rounded-3xl transition-all duration-500 ${
              status === 'success' ? 'bg-green-500 text-white' : 'bg-blue-600 text-white shadow-xl shadow-blue-500/30'
            }`}>
              {status === 'success' ? (
                <svg className="w-8 h-8 animate-in zoom-in duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                </svg>
              )}
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {status === 'success' ? 'Activated!' : 'Activate Premium'}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {status === 'success' ? 'Enjoy your full protection.' : 'Paste your unique activation key below.'}
            </p>
          </header>
          
          <div className="space-y-6">
            <div className="group relative">
              <input 
                type="text"
                placeholder="BLF-XXXX-XXXX-XXXX"
                disabled={status === 'verifying' || status === 'success'}
                value={key}
                onChange={(e) => {
                  setKey(e.target.value.toUpperCase());
                  if (status === 'error') setStatus('idle');
                }}
                className={`w-full px-4 py-5 bg-gray-50/50 dark:bg-gray-800/50 border rounded-2xl focus:outline-none focus:ring-4 font-mono font-bold text-center tracking-[0.2em] transition-all duration-300 ${
                  status === 'error' 
                    ? 'border-red-500 focus:ring-red-500/10' 
                    : status === 'success'
                    ? 'border-green-500 focus:ring-green-500/10 text-green-600 dark:text-green-400'
                    : 'border-gray-100 dark:border-gray-700 focus:ring-blue-600/10 focus:border-blue-600 dark:text-white'
                }`}
              />
              <div className={`absolute -bottom-1 left-4 right-4 h-0.5 bg-blue-600 scale-x-0 group-focus-within:scale-x-100 transition-transform duration-500 rounded-full ${status === 'success' ? 'bg-green-500' : ''}`} />
            </div>

            {error && (
              <p className="text-[10px] text-red-500 font-extrabold ml-2 uppercase text-center animate-in fade-in slide-in-from-top-1">
                {error}
              </p>
            )}

            <button 
              onClick={handleActivate}
              disabled={status === 'verifying' || status === 'success' || !key}
              className={`w-full py-5 rounded-2xl font-bold text-white shadow-xl transition-all duration-300 active:scale-[0.98] flex items-center justify-center gap-3 ${
                status === 'verifying' 
                  ? 'bg-gray-400 cursor-wait' 
                  : status === 'success'
                  ? 'bg-green-500 shadow-green-500/20'
                  : 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20'
              }`}
            >
              {status === 'verifying' ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  <span>Validating Key...</span>
                </>
              ) : status === 'success' ? (
                'System Activated'
              ) : (
                'Verify & Unlock'
              )}
            </button>
            
            <button 
              onClick={onClose} 
              disabled={status === 'verifying' || status === 'success'}
              className="w-full py-2 text-sm text-gray-400 font-medium hover:text-gray-600 dark:hover:text-gray-300 transition-colors disabled:opacity-0"
            >
              Dismiss
            </button>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-100 dark:border-gray-800 text-center">
             <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest leading-relaxed">
               Secure Verification System • V2.1
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivationScreen;


import React, { useState } from 'react';
import { firebase } from '../services/firebaseService';
import { User } from '../types';

interface AuthScreenProps {
  onLogin: (user: User) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [step, setStep] = useState<'Email' | 'Verify'>('Email');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;

    setIsLoading(true);
    await firebase.requestEmailVerification(email);
    setIsLoading(false);
    setStep('Verify');
  };

  const handleVerify = async () => {
    setIsLoading(true);
    // Simulation lag
    setTimeout(async () => {
      const user = await firebase.verifyEmail(email);
      setIsLoading(false);
      onLogin(user);
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#F8F9FA] dark:bg-gray-950">
      <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-2xl p-10 flex flex-col items-center animate-in fade-in zoom-in-95 duration-500">
        <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-bold text-3xl shadow-xl shadow-blue-100 dark:shadow-none mb-8">
          L
        </div>
        
        {step === 'Email' ? (
          <>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Welcome</h2>
            <p className="text-gray-500 dark:text-gray-400 text-center mb-10">Protect your eyes with LuminaShield.</p>

            <form onSubmit={handleSubmit} className="w-full space-y-4">
              <input 
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full px-6 py-4 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/20 focus:border-blue-600 dark:text-white font-medium"
              />
              <button 
                type="submit"
                disabled={isLoading}
                className="w-full py-5 bg-blue-600 text-white font-bold rounded-2xl shadow-xl shadow-blue-100 dark:shadow-none hover:bg-blue-700 active:scale-[0.98] transition-all"
              >
                {isLoading ? 'Sending...' : 'Continue'}
              </button>
            </form>
          </>
        ) : (
          <div className="text-center w-full">
            <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Check your inbox</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">We sent a verification link to <br/><b>{email}</b></p>
            
            <button 
              onClick={handleVerify}
              disabled={isLoading}
              className="w-full py-5 bg-gray-900 dark:bg-gray-800 text-white font-bold rounded-2xl shadow-xl hover:bg-black dark:hover:bg-gray-700 transition-all mb-4"
            >
              {isLoading ? 'Verifying...' : 'Mock: Verify Email Now'}
            </button>
            <button onClick={() => setStep('Email')} className="text-sm text-gray-400 font-bold hover:underline">Change Email</button>
          </div>
        )}

        <p className="mt-8 text-[10px] text-gray-400 uppercase tracking-widest font-bold text-center">
          Secure SaaS Infrastructure • No Password Needed
        </p>
      </div>
    </div>
  );
};

export default AuthScreen;

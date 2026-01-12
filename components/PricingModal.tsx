
import React, { useState } from 'react';
import { PRICING } from '../constants';
import { firebase } from '../services/firebaseService';
import { User, License } from '../types';

interface PricingModalProps {
  onClose: () => void;
  onSuccess: (license: License) => void;
  user: User;
}

const PricingModal: React.FC<PricingModalProps> = ({ onClose, onSuccess, user }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState<'Pricing' | 'Payment'>('Pricing');

  const handlePay = async () => {
    setIsProcessing(true);
    setStep('Payment');
    
    // Simulate payment & Firebase Function trigger
    setTimeout(async () => {
      const license = await firebase.processPaymentAndGenerateKey(user.email);
      setIsProcessing(false);
      onSuccess(license);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-md" onClick={!isProcessing ? onClose : undefined} />
      
      <div className="relative w-full max-w-md bg-white dark:bg-gray-900 rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-10 text-center">
          {step === 'Pricing' ? (
            <>
              <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mb-6 mx-auto">
                <svg className="w-10 h-10 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Lumina Premium</h2>
              <p className="text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">Full 30-day access to all smart features.</p>
              
              <div className="w-full bg-blue-600 rounded-3xl p-8 mb-8 text-white shadow-xl shadow-blue-100 dark:shadow-none">
                <span className="text-xs font-bold uppercase tracking-widest opacity-80">One-time Payment</span>
                <div className="text-5xl font-extrabold mt-1">₹{PRICING.amount}</div>
                <p className="mt-4 text-xs font-medium opacity-90">Auto-expires after 29 days</p>
              </div>

              <button 
                onClick={handlePay}
                className="w-full py-5 bg-gray-900 dark:bg-gray-800 text-white font-bold rounded-2xl hover:bg-black dark:hover:bg-gray-700 transition-colors shadow-lg active:scale-[0.98]"
              >
                Pay Now
              </button>
            </>
          ) : (
            <div className="py-10 flex flex-col items-center">
              <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-6" />
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Secure UPI Checkout</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Connecting to secure payment servers...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PricingModal;

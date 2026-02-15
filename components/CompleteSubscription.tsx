
import React, { useState } from 'react';
import { FirmSettings } from '../types';
import { auth } from '../services/firebase';

interface CompleteSubscriptionProps {
  firmSettings: FirmSettings;
}

const CompleteSubscription: React.FC<CompleteSubscriptionProps> = ({ firmSettings }) => {
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    setLoading(true);
    try {
      console.log("Retrying checkout for firm:", firmSettings.firmId);
      
      // Task 2: Update manual fetch to point to /api/create-checkout-session
      // Using relative path to ensure it hits the same origin as the unified server
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firmId: firmSettings.firmId,
          email: auth.currentUser?.email
        }),
      });

      const session = await response.json();

      if (session.error) {
        throw new Error(session.error);
      }

      if (!session.url) {
        throw new Error("No URL returned from checkout endpoint.");
      }

      // Redirect
      window.location.href = session.url;

    } catch (error: any) {
      console.error("Checkout Error:", error);
      alert(`Failed to start checkout: ${error.message}`);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
      <div className="bg-white p-12 rounded-[3rem] shadow-2xl max-w-md w-full space-y-8 text-center animate-fadeIn">
        <div className="w-20 h-20 bg-amber-50 text-amber-500 rounded-3xl flex items-center justify-center mx-auto text-3xl shadow-inner">
          <i className="fas fa-lock"></i>
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Setup Incomplete</h2>
          <p className="text-slate-500 font-medium">
            Your account has been created, but your 7-day free trial hasn't started yet. Please complete the setup to access the dashboard.
          </p>
        </div>
        
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 text-left space-y-3">
          <div className="flex items-center gap-3 text-sm font-bold text-slate-700">
            <i className="fas fa-check-circle text-green-500"></i> Full Dashboard Access
          </div>
          <div className="flex items-center gap-3 text-sm font-bold text-slate-700">
            <i className="fas fa-check-circle text-green-500"></i> Unlimited AI Triage
          </div>
          <div className="flex items-center gap-3 text-sm font-bold text-slate-700">
            <i className="fas fa-check-circle text-green-500"></i> Cancel Anytime
          </div>
        </div>

        <button 
          onClick={handleCheckout}
          disabled={loading}
          className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-500/30 hover:bg-blue-700 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
        >
          {loading ? <i className="fas fa-circle-notch fa-spin"></i> : 'Complete Secure Checkout'}
        </button>

        <button onClick={() => auth.signOut()} className="text-slate-400 font-black text-xs uppercase tracking-widest hover:text-slate-600">
          Sign Out
        </button>
      </div>
    </div>
  );
};

export default CompleteSubscription;

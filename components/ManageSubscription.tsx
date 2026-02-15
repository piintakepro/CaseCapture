import React, { useState } from 'react';
import { Link } from 'https://esm.sh/react-router-dom';
import { FirmSettings, SubscriptionStatus } from '../types';

interface ManageSubscriptionProps {
  firmSettings: FirmSettings;
}

const ManageSubscription: React.FC<ManageSubscriptionProps> = ({ firmSettings }) => {
  const [loading, setLoading] = useState(false);
  
  const isSubscribed = [SubscriptionStatus.ACTIVE, SubscriptionStatus.TRIALING].includes(firmSettings.subscription);

  const handlePortalRedirect = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/create-portal-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ firmId: firmSettings.firmId }),
      });
      const session = await response.json();
      if (session.error) throw new Error(session.error);
      window.location.href = session.url;
    } catch (error) {
      console.error("Portal Error:", error);
      alert("Could not load billing portal. Please contact support.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col items-center pt-20 p-6">
      <div className="max-w-xl w-full space-y-8">
        <Link to="/billing" className="text-slate-500 font-bold hover:text-slate-800 flex items-center gap-2 transition-colors">
          <i className="fas fa-arrow-left"></i> Back to Billing
        </Link>

        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
          <div className="p-10 text-center space-y-4">
            <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mx-auto text-3xl shadow-inner ${isSubscribed ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
              <i className={`fas ${isSubscribed ? 'fa-check-circle' : 'fa-times-circle'}`}></i>
            </div>
            <h2 className="text-3xl font-black text-slate-900">
              {isSubscribed ? 'Subscription Active' : 'Subscription Canceled'}
            </h2>
            <p className="text-slate-500 font-medium leading-relaxed">
              {isSubscribed 
                ? 'Your firm currently has full access to AI triage, dashboard analytics, and unlimited lead processing.' 
                : 'Your access to the dashboard and AI features is currently restricted. Public intake forms are still collecting leads.'}
            </p>
          </div>

          <div className="bg-slate-50 p-8 border-t border-slate-100">
            <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest mb-4">Plan Details</h3>
            <div className="flex justify-between items-center mb-6">
              <span className="font-bold text-slate-700">Standard Pro Plan</span>
              <span className="font-bold text-slate-900">$499.00 / month</span>
            </div>

            <button 
              onClick={handlePortalRedirect}
              disabled={loading}
              className="w-full py-4 rounded-xl font-black text-sm uppercase tracking-widest transition-all shadow-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {loading ? <i className="fas fa-circle-notch fa-spin"></i> : <><i className="fas fa-external-link-alt mr-2"></i> Manage Billing in Stripe</>}
            </button>
            
            <p className="text-center text-[10px] text-slate-400 mt-4 font-bold">
              Securely update payment methods or cancel subscription via Stripe.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManageSubscription;
import React, { useState } from 'react';
import { Link } from 'https://esm.sh/react-router-dom';
import { FirmSettings, SubscriptionStatus } from '../types';
import { storage } from '../services/storageService';

interface MockStripePortalProps {
  firmSettings: FirmSettings;
}

const MockStripePortal: React.FC<MockStripePortalProps> = ({ firmSettings }) => {
  const [loading, setLoading] = useState(false);
  
  const isSubscribed = [SubscriptionStatus.ACTIVE, SubscriptionStatus.TRIALING].includes(firmSettings.subscription);

  const toggleSubscription = async () => {
    setLoading(true);
    const nextStatus = isSubscribed ? SubscriptionStatus.INACTIVE : SubscriptionStatus.ACTIVE;
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));

    await storage.saveFirmSettings(firmSettings.firmId, {
      ...firmSettings,
      subscription: nextStatus,
      nextBillingDate: nextStatus === SubscriptionStatus.ACTIVE 
        ? new Date(Date.now() + 2592000000).toLocaleDateString() 
        : 'N/A'
    });
    setLoading(false);
  };

  const handleAction = (action: string) => {
    alert(`Mock Portal: ${action} successfully.`);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Stripe-like Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2 font-black text-xl tracking-tight">
          <span className="text-slate-900">Stripe</span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-500 font-medium">Billing management</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="px-3 py-1 bg-slate-100 rounded text-xs font-bold text-slate-600">TEST MODE</div>
          <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold text-xs">
            {firmSettings.name.charAt(0)}
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto p-6 md:p-12 space-y-12">
        <div className="flex items-center gap-4 text-sm font-bold text-slate-500 mb-8">
           <Link to="/billing" className="hover:text-slate-900 flex items-center gap-2 transition-colors">
             <i className="fas fa-arrow-left"></i> Return to PI Intake Pro
           </Link>
        </div>

        {/* Current Plan */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-8 border-b border-slate-100 flex justify-between items-start">
            <div>
              <h2 className="text-xl font-bold mb-1">Current Plan</h2>
              <p className="text-slate-500 font-medium">Standard Pro Plan</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-black">$499.00 <span className="text-sm font-medium text-slate-400">/ month</span></p>
              <div className="mt-2">
                {isSubscribed ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-black uppercase bg-green-100 text-green-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> Active
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-black uppercase bg-red-100 text-red-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span> Canceled
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="p-6 bg-slate-50 flex justify-end">
            <button 
              onClick={toggleSubscription}
              disabled={loading}
              className={`px-6 py-2 rounded-lg font-bold text-sm transition-all shadow-sm ${
                isSubscribed 
                ? 'bg-white border border-slate-200 text-red-600 hover:bg-red-50 hover:border-red-200' 
                : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              {loading ? <i className="fas fa-circle-notch fa-spin"></i> : (isSubscribed ? 'Cancel Plan' : 'Renew Plan')}
            </button>
          </div>
        </section>

        {/* Payment Methods */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold">Payment Methods</h3>
            <button onClick={() => handleAction('Add Payment Method')} className="text-sm font-bold text-purple-600 hover:text-purple-700">
              + Add payment method
            </button>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-8 bg-slate-100 border border-slate-200 rounded flex items-center justify-center">
                <i className="fab fa-cc-visa text-slate-800 text-lg"></i>
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">•••• •••• •••• 4242</p>
                <p className="text-xs text-slate-500 font-medium">Expires 12/2028</p>
              </div>
            </div>
            <button onClick={() => handleAction('Edit Card')} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors">
              <i className="fas fa-pencil-alt text-xs"></i>
            </button>
          </div>
        </section>

        {/* Billing Info */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold">Billing Information</h3>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex justify-between items-center">
              <div>
                 <p className="text-xs font-black uppercase text-slate-400 mb-1">Billing Email</p>
                 <p className="font-medium text-slate-900">attorney@example.com</p>
              </div>
              <button onClick={() => handleAction('Update Email')} className="text-sm font-bold text-purple-600 hover:text-purple-700">Update</button>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
               <div>
                 <p className="text-xs font-black uppercase text-slate-400 mb-1">Tax ID</p>
                 <p className="font-medium text-slate-900">Use firm settings to update</p>
               </div>
            </div>
          </div>
        </section>

        {/* Invoice History */}
        <section>
          <h3 className="text-lg font-bold mb-4">Invoice History</h3>
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 divide-y divide-slate-100">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-4">
                   <div className="text-xs font-bold text-slate-900">Feb {10 - i}, 2024</div>
                   <div className="text-xs font-medium text-slate-500">Standard Pro Plan</div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs font-bold text-slate-900">$499.00</span>
                  <div className="px-2 py-0.5 bg-slate-100 rounded text-[10px] font-black uppercase text-slate-500">Paid</div>
                  <button onClick={() => handleAction('Download Invoice')} className="text-slate-400 hover:text-slate-600">
                    <i className="fas fa-download"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="text-center pt-8">
            <p className="text-xs text-slate-400 font-medium">
              Powered by <span className="font-bold text-slate-600">Stripe</span>
            </p>
        </div>
      </div>
    </div>
  );
};

export default MockStripePortal;
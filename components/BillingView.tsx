import React, { useState } from 'react';
import { useNavigate } from 'https://esm.sh/react-router-dom';
import { FirmSettings, SubscriptionStatus } from '../types';

interface BillingViewProps {
  firmSettings: FirmSettings;
  updateSettings: (settings: Partial<FirmSettings>) => void;
}

const BillingView: React.FC<BillingViewProps> = ({ firmSettings }) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const navigate = useNavigate();
  const isSubscribed = [SubscriptionStatus.ACTIVE, SubscriptionStatus.TRIALING].includes(firmSettings.subscription);

  const handleManageSubscription = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      navigate('/manage-subscription');
    }, 500);
  };

  const handleAction = (action: string) => {
    alert(`This would open a modal to: ${action}`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn pb-20">
      <header>
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Firm Billing</h2>
        <p className="text-slate-500 font-medium">Manage your plan, payment methods, and firm settings.</p>
      </header>

      {/* Subscription Status Card */}
      <div className={`p-8 rounded-[2rem] border-2 transition-all shadow-xl ${isSubscribed ? 'bg-white border-slate-100' : 'bg-red-50 border-red-200'}`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-3">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Current Plan</p>
            <div className="flex items-center gap-3">
              <h3 className="text-3xl font-black text-slate-900 tracking-tight">Standard Pro Plan</h3>
              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border-2 ${isSubscribed ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-100 text-red-700 border-red-200'}`}>
                {firmSettings.subscription}
              </span>
            </div>
            <div className="space-y-1">
              <p className="text-slate-600 font-bold text-xl">$499.00 USD <span className="text-xs font-medium text-slate-400">/ month</span></p>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Next Bill: {firmSettings.nextBillingDate || 'N/A'}</p>
            </div>
          </div>
          
          <button 
            onClick={handleManageSubscription}
            disabled={isSyncing}
            className="px-8 py-4 rounded-2xl font-black text-sm tracking-widest uppercase transition-all flex items-center justify-center gap-3 bg-slate-900 text-white hover:bg-slate-800 shadow-xl"
          >
            {isSyncing ? (
              <><i className="fas fa-circle-notch fa-spin"></i> Loading...</>
            ) : (
              <><i className="fas fa-cog"></i> Manage Subscription</>
            )}
          </button>
        </div>
        
        {!isSubscribed && (
          <div className="mt-6 pt-6 border-t border-red-200">
             <p className="text-red-700 font-medium text-sm"><i className="fas fa-exclamation-triangle mr-2"></i> Your dashboard access is restricted. Reactivate your subscription to restore full access.</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Payment Methods */}
        <div className="space-y-4">
          <div className="flex justify-between items-center px-2">
            <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest">Payment Methods</h3>
            <button onClick={() => handleAction('Add Payment Method')} className="text-xs font-bold text-blue-600 hover:underline">+ Add New</button>
          </div>
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-8 bg-slate-50 border border-slate-200 rounded flex items-center justify-center text-slate-800">
                <i className="fab fa-cc-visa text-xl"></i>
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">•••• •••• •••• 4242</p>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Expires 12/2028</p>
              </div>
            </div>
            <button onClick={() => handleAction('Edit Card')} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-50 transition-colors">
              <i className="fas fa-pencil-alt text-xs"></i>
            </button>
          </div>
        </div>

        {/* Billing Email Section */}
        <div className="space-y-4">
          <div className="flex justify-between items-center px-2">
            <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest">Billing Email</h3>
          </div>
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
            <div className="flex justify-between items-center">
              <div>
                 <p className="font-black text-slate-900 text-lg leading-none">attorney@example.com</p>
              </div>
              <button onClick={() => handleAction('Update Email')} className="text-xs font-black uppercase text-blue-600 tracking-widest hover:underline">Edit</button>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-10 border-t border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Legal Firm Name</label>
            <div className="px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-black text-slate-400 flex items-center justify-between">
              {firmSettings.name}
              <i className="fas fa-lock text-[10px]"></i>
            </div>
            <p className="text-[10px] text-slate-400 mt-3 font-bold uppercase tracking-widest">Contact support to change firm identity</p>
          </div>
          <div className="p-6 bg-slate-100 rounded-[2rem] text-xs text-slate-500 font-medium leading-relaxed flex items-center">
             <div className="flex gap-4">
               <i className="fas fa-shield-alt text-slate-400 text-2xl"></i>
               <p>All financial transactions are secured by Stripe PCI-DSS infrastructure. PI Intake Pro does not store raw card data on local servers.</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BillingView;
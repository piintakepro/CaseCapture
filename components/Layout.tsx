import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'https://esm.sh/react-router-dom';
import { FirmSettings, SubscriptionStatus } from '../types';
import { auth } from '../services/firebase';

interface LayoutProps {
  firmSettings: FirmSettings;
}

const Layout: React.FC<LayoutProps> = ({ firmSettings }) => {
  const location = useLocation();
  const [copyStatus, setCopyStatus] = useState<'idle' | 'link' | 'embed'>('idle');
  const isSubscribed = [SubscriptionStatus.ACTIVE, SubscriptionStatus.TRIALING].includes(firmSettings.subscription);

  const intakeUrl = `${window.location.origin}/#/intake/${firmSettings.firmId}`;
  const embedCode = `<iframe src="${intakeUrl}" width="100%" height="700px" frameborder="0"></iframe>`;

  const copyToClipboard = (text: string, type: 'link' | 'embed') => {
    navigator.clipboard.writeText(text);
    setCopyStatus(type);
    setTimeout(() => setCopyStatus('idle'), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <nav className="w-full md:w-64 bg-slate-900 text-white flex-shrink-0 p-6 flex flex-col">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-500/20">
            <i className="fas fa-balance-scale text-xl"></i>
          </div>
          <h1 className="font-black text-lg tracking-tight">CaseCapture</h1>
        </div>

        <div className="flex-grow space-y-8 overflow-y-auto">
          <div className="space-y-1">
            <p className="px-4 text-[10px] font-black uppercase text-slate-500 tracking-widest mb-2">Management</p>
            <Link 
              to="/" 
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${location.pathname === '/' ? 'bg-blue-600 shadow-lg shadow-blue-900/50' : 'hover:bg-slate-800'}`}
            >
              <i className="fas fa-chart-line w-5"></i>
              <span className="font-bold">Dashboard</span>
            </Link>
            <Link 
              to="/billing" 
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${location.pathname === '/billing' ? 'bg-blue-600 shadow-lg shadow-blue-900/50' : 'hover:bg-slate-800'}`}
            >
              <i className="fas fa-credit-card w-5"></i>
              <span className="font-bold">Billing</span>
              {!isSubscribed && (
                <span className="ml-auto bg-red-500 text-[10px] px-1.5 py-0.5 rounded uppercase font-black">Issue</span>
              )}
            </Link>
          </div>

          <div className="space-y-3">
            <p className="px-4 text-[10px] font-black uppercase text-slate-500 tracking-widest mb-2">Share & Embed</p>
            <div className="px-4 space-y-4">
              <button 
                onClick={() => copyToClipboard(intakeUrl, 'link')}
                className="w-full text-left group"
              >
                <div className="flex items-center justify-between text-xs font-bold text-slate-400 group-hover:text-blue-400 transition-colors">
                  <span>Intake Link</span>
                  <i className={`fas ${copyStatus === 'link' ? 'fa-check text-green-400' : 'fa-copy'}`}></i>
                </div>
                <p className="text-[10px] text-slate-500 truncate mt-1 bg-slate-800 p-2 rounded">intake/{firmSettings.firmId}</p>
              </button>

              <button 
                onClick={() => copyToClipboard(embedCode, 'embed')}
                className="w-full text-left group"
              >
                <div className="flex items-center justify-between text-xs font-bold text-slate-400 group-hover:text-blue-400 transition-colors">
                  <span>Embed Code</span>
                  <i className={`fas ${copyStatus === 'embed' ? 'fa-check text-green-400' : 'fa-copy'}`}></i>
                </div>
                <div className="text-[10px] text-slate-500 mt-1 bg-slate-800 p-2 rounded truncate">
                  &lt;iframe src=...
                </div>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-auto pt-6 border-t border-slate-800 space-y-4">
          <div className="flex items-center gap-3 px-4">
            <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-sm font-black uppercase text-blue-400 border border-slate-700">
              {firmSettings.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-black truncate">{firmSettings.name}</p>
              <div className="flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${isSubscribed ? 'bg-green-500' : 'bg-red-500'}`}></span>
                <p className="text-[10px] text-slate-400 uppercase font-black tracking-tighter truncate">{firmSettings.subscription}</p>
              </div>
            </div>
          </div>
          <button 
            onClick={() => auth.signOut()}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-red-900/20 text-slate-400 hover:text-red-400 transition-colors"
          >
            <i className="fas fa-sign-out-alt w-5"></i>
            <span className="font-bold text-sm">Sign Out</span>
          </button>
        </div>
      </nav>

      <main className="flex-grow p-4 md:p-10 overflow-auto bg-slate-50 flex flex-col">
        <div className="max-w-6xl mx-auto w-full flex-grow">
          <Outlet />
        </div>
        
        <footer className="mt-20 pt-10 border-t border-slate-200 text-center max-w-6xl mx-auto w-full pb-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
            <span>&copy; 2026 CaseCapture</span>
            <div className="flex gap-8">
              <Link to="/legal" className="hover:text-blue-600 transition-colors">Terms of Service</Link>
              <Link to="/legal" className="hover:text-blue-600 transition-colors">Privacy Policy</Link>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default Layout;
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'https://esm.sh/react-router-dom';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { auth } from './services/firebase';
import { storage } from './services/storageService';
import { FirmSettings, SubscriptionStatus } from './types';
import Layout from './components/Layout';
import IntakeForm from './components/IntakeForm';
import Dashboard from './components/Dashboard';
import LeadDetail from './components/LeadDetail';
import BillingView from './components/BillingView';
import Login from './components/Login';
import Signup from './components/Signup';
import Onboarding from './components/Onboarding';
import ManageSubscription from './components/ManageSubscription';
import LandingPage from './components/LandingPage';
import LegalPage from './components/LegalPage';
import CompleteSubscription from './components/CompleteSubscription';
import PaymentSuccess from './components/PaymentSuccess';

// Simple sub-component for Account Recovery (Task 1)
const AccountRecovery: React.FC<{ uid: string }> = ({ uid }) => {
  const [firmName, setFirmName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const firmId = 'firm_recovered_' + Math.random().toString(36).substring(7);
      
      const newSettings: FirmSettings = {
        firmId,
        ownerId: uid,
        name: firmName,
        subscription: SubscriptionStatus.INCOMPLETE,
        onboarded: false,
        emailNotificationsEnabled: true
      };
      
      await storage.saveFirmSettings(firmId, newSettings);
      // The listener in App.tsx will automatically pick this up and refresh the UI
    } catch (err) {
      console.error("Recovery failed:", err);
      alert("Failed to recover profile. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl max-w-md w-full space-y-8 animate-fadeIn">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center mx-auto text-2xl shadow-inner">
            <i className="fas fa-tools"></i>
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Finish Account Setup</h2>
          <p className="text-slate-500 text-sm font-medium">Your account was found, but your firm profile is missing. Let's fix that now.</p>
        </div>
        <form onSubmit={handleCreateProfile} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Law Firm Name</label>
            <input 
              type="text" 
              required
              value={firmName}
              onChange={(e) => setFirmName(e.target.value)}
              className="w-full px-5 py-3 bg-slate-50 border rounded-xl outline-none focus:border-blue-500 font-bold"
              placeholder="e.g. Morgan & Associates"
            />
          </div>
          <button 
            disabled={loading}
            className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-blue-500/20"
          >
            {loading ? <i className="fas fa-circle-notch fa-spin"></i> : 'Restore My Account'}
          </button>
        </form>
        <button onClick={() => auth.signOut()} className="w-full py-2 text-slate-400 font-bold text-xs uppercase tracking-widest hover:text-slate-600">Sign Out</button>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isCheckingFirm, setIsCheckingFirm] = useState(false);
  const [firmSettings, setFirmSettings] = useState<FirmSettings | null>(null);

  const isIntakeRoute = window.location.hash.includes('/intake/');

  useEffect(() => {
    let unsubscribeFirm: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      
      if (u) {
        console.log(`[AUTH] Fetching profile for User ID: ${u.uid}`); // Task 3
        setIsCheckingFirm(true);
        if (unsubscribeFirm) unsubscribeFirm();
        
        unsubscribeFirm = storage.subscribeToFirmSettingsByOwner(u.uid, (settings) => {
          if (settings) {
            console.log(`[AUTH] Profile Search Result: Success (Firm: ${settings.name}, Status: ${settings.subscription})`);
          } else {
            console.log(`[AUTH] Profile Search Result: Failure (No firm found for UID)`);
          }
          setFirmSettings(settings);
          setIsCheckingFirm(false);
          setLoading(false);
        });

        const timer = setTimeout(() => {
          if (isCheckingFirm) {
            console.warn(`[AUTH] Profile fetch timed out for UID: ${u.uid}`);
            setIsCheckingFirm(false);
            setLoading(false);
          }
        }, 8000);

        return () => clearTimeout(timer);
      } else {
        console.log(`[AUTH] No user authenticated`);
        setFirmSettings(null);
        setIsCheckingFirm(false);
        setLoading(false);
        if (unsubscribeFirm) unsubscribeFirm();
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeFirm) unsubscribeFirm();
    };
  }, []);

  const updateFirmSettings = async (newSettings: Partial<FirmSettings>) => {
    if (!firmSettings) return;
    const updated = { ...firmSettings, ...newSettings };
    setFirmSettings(updated); 
    await storage.saveFirmSettings(firmSettings.firmId, updated);
  };

  const handleOnboardingComplete = async () => {
    await updateFirmSettings({ onboarded: true });
  };

  if (loading || (isCheckingFirm && !isIntakeRoute)) return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center gap-4">
      <div className="relative">
        <i className="fas fa-circle-notch fa-spin text-4xl text-blue-500"></i>
        <div className="absolute inset-0 flex items-center justify-center">
           <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-ping"></div>
        </div>
      </div>
      <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.4em] animate-pulse">Initializing CaseCapture</p>
    </div>
  );

  const isSubscribed = firmSettings ? [SubscriptionStatus.ACTIVE, SubscriptionStatus.TRIALING].includes(firmSettings.subscription) : false;
  const isIncomplete = firmSettings?.subscription === SubscriptionStatus.INCOMPLETE;

  return (
    <HashRouter>
      <Routes>
        <Route path="/intake/:firmId" element={<IntakeForm />} />
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
        <Route path="/signup" element={user ? <Navigate to="/" replace /> : <Signup />} />
        <Route path="/legal" element={<LegalPage />} />
        <Route path="/payment-success" element={<PaymentSuccess />} />
        
        <Route path="/manage-subscription" element={
          user && firmSettings ? <ManageSubscription firmSettings={firmSettings} /> : <Navigate to="/login" replace />
        } />
        
        <Route path="/complete-subscription" element={
          user && firmSettings ? <CompleteSubscription firmSettings={firmSettings} /> : <Navigate to="/login" replace />
        } />

        <Route path="/" element={
          user ? (
            firmSettings ? (
              isIncomplete ? (
                 <Navigate to="/complete-subscription" replace />
              ) : firmSettings.onboarded ? (
                <Layout firmSettings={firmSettings} />
              ) : (
                <Onboarding firmSettings={firmSettings} onComplete={handleOnboardingComplete} />
              )
            ) : (
              <AccountRecovery uid={user.uid} />
            )
          ) : (
            <LandingPage />
          )
        }>
          <Route index element={user ? (isSubscribed ? <Dashboard firmSettings={firmSettings!} /> : <Navigate to="/billing" replace />) : <LandingPage />} />
          <Route path="leads/:id" element={isSubscribed ? <LeadDetail /> : <Navigate to="/billing" replace />} />
          <Route path="billing" element={firmSettings ? <BillingView firmSettings={firmSettings} updateSettings={updateFirmSettings} /> : null} />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </HashRouter>
  );
};

export default App;
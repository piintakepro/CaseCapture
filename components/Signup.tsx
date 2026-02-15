import React, { useState } from 'react';
import { Link } from 'https://esm.sh/react-router-dom';
import { createUserWithEmailAndPassword, updateProfile } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { auth } from '../services/firebase';
import { storage } from '../services/storageService';
import { SubscriptionStatus, FirmSettings } from '../types';

const Signup: React.FC = () => {
  const [formData, setFormData] = useState({
    firmName: '',
    attorneyName: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. Create Firebase User
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;
      await updateProfile(user, { displayName: formData.attorneyName });

      // 2. Save Firm Settings with INCOMPLETE status
      const firmId = 'firm_' + Math.random().toString(36).substring(7);
      
      const firmSettings: FirmSettings = {
        firmId,
        ownerId: user.uid,
        name: formData.firmName,
        subscription: SubscriptionStatus.INCOMPLETE, // Enforce payment barrier
        onboarded: false,
        emailNotificationsEnabled: true
      };

      await storage.saveFirmSettings(firmId, firmSettings);

      // 3. Create Stripe Checkout Session
      console.log("Initiating Stripe Checkout...");
      
      // Task 3: Use strict relative path /api/create-checkout-session
      const endpoint = `/api/create-checkout-session`;
      
      console.log(`Fetching: ${endpoint}`);

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firmId: firmId,
          email: formData.email
        }),
      });

      const session = await response.json();

      if (session.error) {
        throw new Error("Stripe Error: " + session.error);
      }

      if (!session.url) {
        throw new Error("No checkout URL returned from server.");
      }

      // 4. Redirect to Stripe with delay to handle race condition
      console.log("Redirecting to:", session.url);
      
      setTimeout(() => {
        window.location.href = session.url;
      }, 1500);

    } catch (err: any) {
      console.error("Signup Flow Error:", err);
      // Even if component unmounts due to Auth state change, this logs to console.
      // If the error happens BEFORE auth, user stays here.
      // If error happens AFTER auth but BEFORE redirect, user ends up on CompleteSubscription page (handled by App.tsx)
      setError(err.message || "Failed to create account. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="bg-white p-10 rounded-3xl shadow-2xl w-full max-w-lg space-y-8 border border-slate-100 animate-fadeIn">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 text-white text-3xl shadow-lg shadow-blue-200">
            <i className="fas fa-rocket"></i>
          </div>
          <h2 className="text-3xl font-black tracking-tight text-slate-900">Start 7-Day Free Trial</h2>
          <p className="text-slate-500 font-medium mt-2">Create your account to setup payment.</p>
        </div>

        <form onSubmit={handleSignup} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Law Firm Name</label>
              <input 
                type="text" 
                required
                placeholder="Your Law Firm Name"
                value={formData.firmName}
                onChange={(e) => setFormData({...formData, firmName: e.target.value})}
                className="w-full px-5 py-3 bg-slate-50 border rounded-xl outline-none focus:border-blue-500 font-bold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Attorney Name</label>
              <input 
                type="text" 
                required
                placeholder="John Doe, Esq."
                value={formData.attorneyName}
                onChange={(e) => setFormData({...formData, attorneyName: e.target.value})}
                className="w-full px-5 py-3 bg-slate-50 border rounded-xl outline-none focus:border-blue-500 font-bold"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Work Email</label>
            <input 
              type="email" 
              required
              placeholder="attorney@firm.com"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full px-5 py-3 bg-slate-50 border rounded-xl outline-none focus:border-blue-500 font-bold"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Password</label>
            <input 
              type="password" 
              required
              placeholder="Minimum 8 characters"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="w-full px-5 py-3 bg-slate-50 border rounded-xl outline-none focus:border-blue-500 font-bold"
            />
          </div>

          {error && <p className="text-red-500 text-sm font-bold text-center bg-red-50 p-3 rounded-lg border border-red-100">{error}</p>}

          <button 
            disabled={loading}
            className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-500/30 hover:bg-blue-700 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
          >
            {loading ? <i className="fas fa-circle-notch fa-spin"></i> : <><i className="fas fa-lock"></i> Continue to Secure Checkout</>}
          </button>
        </form>

        <div className="text-center pt-4 border-t">
          <p className="text-sm font-bold text-slate-500">Already have an account?</p>
          <Link 
            to="/login" 
            className="text-blue-600 font-black hover:underline mt-1 inline-block uppercase text-xs tracking-widest"
          >
            Log In Instead
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Signup;
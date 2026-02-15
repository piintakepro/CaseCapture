import React, { useState } from 'react';
import { Link } from 'https://esm.sh/react-router-dom';
import { signInWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { auth } from '../services/firebase';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      setError("Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
      <div className="bg-white p-10 rounded-3xl shadow-2xl w-full max-w-md space-y-8 animate-fadeIn">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 text-white text-3xl shadow-lg shadow-blue-500/20">
            <i className="fas fa-balance-scale"></i>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-slate-900">Attorney Login</h2>
          <p className="text-slate-500 font-medium">Manage your firm's AI Triage</p>
        </div>
        
        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Email Address</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              className="w-full px-5 py-3 bg-slate-50 border rounded-xl outline-none focus:border-blue-500 font-bold" 
              required 
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              className="w-full px-5 py-3 bg-slate-50 border rounded-xl outline-none focus:border-blue-500 font-bold" 
              required 
            />
          </div>
          {error && <p className="text-red-500 text-sm font-bold text-center bg-red-50 p-3 rounded-lg border border-red-100">{error}</p>}
          <button 
            disabled={loading}
            className="w-full py-4 bg-blue-600 text-white rounded-xl font-black shadow-lg shadow-blue-500/30 hover:bg-blue-700 transition-all flex items-center justify-center"
          >
            {loading ? <i className="fas fa-circle-notch fa-spin"></i> : 'Log In'}
          </button>
        </form>

        <div className="text-center pt-6 border-t border-slate-100">
          <p className="text-sm font-bold text-slate-500">New to PI Intake Pro?</p>
          <Link 
            to="/signup" 
            className="text-blue-600 font-black hover:underline mt-2 inline-block uppercase text-xs tracking-widest bg-blue-50 px-4 py-2 rounded-lg"
          >
            Start 14-Day Free Trial
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
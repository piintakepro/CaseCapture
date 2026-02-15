import React from 'react';
import { Link } from 'https://esm.sh/react-router-dom';

const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 overflow-x-hidden">
      {/* Navigation (Navbar) */}
      <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <i className="fas fa-balance-scale text-xl"></i>
            </div>
            <span className="font-black text-xl tracking-tight text-slate-900">CaseCapture</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/login" className="font-bold text-slate-600 hover:text-blue-600 transition-colors">Login</Link>
            <Link to="/signup" className="px-6 py-2.5 bg-slate-900 text-white rounded-xl font-black text-sm uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg shadow-slate-200">
              Start Free Trial
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 bg-gradient-to-b from-white to-slate-50">
        <div className="max-w-5xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-black uppercase tracking-widest mb-4">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            Built for Personal Injury Firms
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 leading-[1.1] tracking-tight">
            Never Lose Another Personal Injury Case Because a <span className="text-blue-600">Call Was Missed</span>
          </h1>
          <p className="text-xl md:text-2xl text-slate-500 font-medium max-w-4xl mx-auto leading-relaxed">
            CaseCapture automatically recovers missed calls with AI-powered triage—so every potential case is captured, qualified, and delivered to your firm.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 pt-6">
            <Link to="/signup" className="w-full sm:w-auto px-10 py-5 bg-blue-600 text-white rounded-2xl font-black text-lg shadow-2xl shadow-blue-400/40 hover:bg-blue-700 transition-all hover:-translate-y-1">
              Start your 7-day free trial. Cancel anytime.
            </Link>
            <p className="text-sm font-bold text-slate-400">Works on your existing phone line</p>
            <p className="text-xs font-bold text-slate-400 mt-2 px-4 py-2 bg-slate-100 rounded-full border border-slate-200">
              <i className="fas fa-user-tie text-blue-500 mr-2"></i>
              Designed with input from top Personal Injury Attorneys to solve the missed-call problem.
            </p>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="py-24 px-6 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20 space-y-6">
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">Every Missed Call Is a Case You Already Paid For</h2>
            <p className="text-slate-500 text-lg md:text-xl font-medium max-w-3xl mx-auto leading-relaxed">
              When a potential client reaches voicemail, most don’t leave a message. They hang up and call the next firm. That means wasted ad spend and lost referrals. CaseCapture exists to stop that loss automatically.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center mb-24">
            <div className="p-8 rounded-3xl bg-red-50 border border-red-100 space-y-2">
              <div className="text-5xl font-black text-red-600">74%</div>
              <p className="text-sm font-black text-red-900 uppercase tracking-widest">of clients hire the first attorney who answers.</p>
            </div>
            <div className="p-8 rounded-3xl bg-red-50 border border-red-100 space-y-2">
              <div className="text-5xl font-black text-red-600">35%</div>
              <p className="text-sm font-black text-red-900 uppercase tracking-widest">of calls to law firms go completely unanswered.</p>
            </div>
            <div className="p-8 rounded-3xl bg-red-50 border border-red-100 space-y-2">
              <div className="text-5xl font-black text-red-600">400%</div>
              <p className="text-sm font-black text-red-900 uppercase tracking-widest">conversion drop if you wait just 5 minutes to respond.</p>
            </div>
          </div>

          {/* How It Works Section */}
          <div className="text-center mb-16">
             <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">How It Works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8 relative">
            <div className="space-y-4 text-center group">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-2xl shadow-inner mx-auto group-hover:scale-110 transition-transform">
                <i className="fas fa-phone-alt"></i>
              </div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">1. Immediate Response</h3>
              <p className="text-xs text-slate-500 font-medium leading-relaxed px-2">
                When your firm misses a call, CaseCapture answers with a short, professional message.
              </p>
            </div>

            <div className="space-y-4 text-center group">
              <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center text-2xl shadow-inner mx-auto group-hover:scale-110 transition-transform">
                <i className="fas fa-mobile-alt"></i>
              </div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">2. New Clients Captured</h3>
              <p className="text-xs text-slate-500 font-medium leading-relaxed px-2">
                Potential clients press 1 to begin a free case review and instantly receive a text with a secure link.
              </p>
            </div>

            <div className="space-y-4 text-center group">
              <div className="w-16 h-16 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center text-2xl shadow-inner mx-auto group-hover:scale-110 transition-transform">
                <i className="fas fa-clipboard-list"></i>
              </div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">3. Intelligent Intake</h3>
              <p className="text-xs text-slate-500 font-medium leading-relaxed px-2">
                The client completes a dynamic AI-guided intake that feels like their case is already in motion—keeping them engaged and preventing them from calling another firm.
              </p>
            </div>

            <div className="space-y-4 text-center group">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center text-2xl shadow-inner mx-auto group-hover:scale-110 transition-transform">
                <i className="fas fa-clock"></i>
              </div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">4. AI Case Scoring</h3>
              <p className="text-xs text-slate-500 font-medium leading-relaxed px-2">
                Every case undergoes an analysis of its tailored intake results and supporting documents, meticulously scored and prioritized to distinguish high-potential opportunities from lower ones, complete with a detailed breakdown for each.
              </p>
            </div>

            <div className="space-y-4 text-center group">
              <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center text-2xl shadow-inner mx-auto group-hover:scale-110 transition-transform">
                <i className="fas fa-bell"></i>
              </div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">5. Attorney Alert</h3>
              <p className="text-xs text-slate-500 font-medium leading-relaxed px-2">
                You receive a complete case summary via dashboard and email.
              </p>
            </div>
          </div>

          {/* Safety & Trust Section */}
          <div className="mt-24 max-w-4xl mx-auto bg-slate-900 text-white p-12 rounded-[2.5rem] flex flex-col md:flex-row items-center gap-10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <i className="fas fa-shield-alt text-9xl"></i>
            </div>
            <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center text-blue-400 text-3xl shadow-inner flex-shrink-0 border border-white/10">
              <i className="fas fa-voicemail"></i>
            </div>
            <div className="space-y-4 text-center md:text-left relative z-10">
              <h4 className="text-2xl font-black tracking-tight">Your Normal Voicemail Still Works</h4>
              <p className="text-slate-300 font-medium leading-relaxed">
                CaseCapture is designed only for new potential clients. Judges, opposing counsel, and family members simply press 2 to leave a standard voicemail. No calls are blocked or lost.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison Section */}
      <section className="py-24 px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight text-center mb-16">
            Why CaseCapture vs. Traditional Answering Services
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-0 border rounded-[2rem] overflow-hidden shadow-xl">
            <div className="p-10 bg-slate-50 border-r">
              <h3 className="text-xl font-black text-slate-400 uppercase tracking-widest mb-8">Answering Services</h3>
              <ul className="space-y-8">
                <li className="flex gap-4 items-start opacity-60">
                  <i className="fas fa-times-circle text-red-400 mt-1"></i>
                  <div>
                    <p className="font-black text-slate-900">Charge per minute/call</p>
                    <p className="text-sm text-slate-500 font-medium">Bills spiral out of control with every single inquiry.</p>
                  </div>
                </li>
                <li className="flex gap-4 items-start opacity-60">
                  <i className="fas fa-times-circle text-red-400 mt-1"></i>
                  <div>
                    <p className="font-black text-slate-900">Generic scripts & delays</p>
                    <p className="text-sm text-slate-500 font-medium">Cold, impersonal operators who don't know your firm.</p>
                  </div>
                </li>
                <li className="flex gap-4 items-start opacity-60">
                  <i className="fas fa-times-circle text-red-400 mt-1"></i>
                  <div>
                    <p className="font-black text-slate-900">Lost follow-ups</p>
                    <p className="text-sm text-slate-500 font-medium">Messages wait hours for a callback, losing the client.</p>
                  </div>
                </li>
              </ul>
            </div>
            <div className="p-10 bg-blue-600 text-white">
              <h3 className="text-xl font-black text-blue-200 uppercase tracking-widest mb-8">CaseCapture</h3>
              <ul className="space-y-8">
                <li className="flex gap-4 items-start">
                  <i className="fas fa-check-circle text-white mt-1"></i>
                  <div>
                    <p className="font-black">Flat monthly rate</p>
                    <p className="text-sm text-blue-100 font-medium">Predictable $499/mo regardless of how many cases you win.</p>
                  </div>
                </li>
                <li className="flex gap-4 items-start">
                  <i className="fas fa-check-circle text-white mt-1"></i>
                  <div>
                    <p className="font-black">Instant AI-driven intake</p>
                    <p className="text-sm text-blue-100 font-medium">Dynamic, professional review available 24/7 immediately.</p>
                  </div>
                </li>
                <li className="flex gap-4 items-start">
                  <i className="fas fa-check-circle text-white mt-1"></i>
                  <div>
                    <p className="font-black">The Safety Net</p>
                    <p className="text-sm text-blue-100 font-medium">Instant text engagement keeps the client off Google.</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing & Positioning Section */}
      <section className="py-24 px-6 bg-slate-50">
        <div className="max-w-4xl mx-auto text-center space-y-12">
          <div className="space-y-4">
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">Simple Flat Monthly Pricing</h2>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">Revenue Protection that Pays for Itself</p>
          </div>
          
          <div className="bg-white p-10 md:p-16 rounded-[3rem] shadow-2xl border border-slate-100 space-y-10 relative">
            <div className="space-y-2">
              <p className="text-6xl font-black text-slate-900 tracking-tighter">$499<span className="text-xl text-slate-400">/month</span></p>
              <p className="text-blue-600 font-black uppercase tracking-widest text-sm mt-2 italic bg-blue-50 py-2 rounded-lg inline-block px-4">One recovered case pays for the entire year.</p>
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-4">All-Inclusive Fixed Rate</p>
            </div>
            
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left max-w-xl mx-auto">
              {[
                'Unlimited missed-call recovery',
                'AI-powered case intake',
                'Attorney dashboard alerts',
                'No per-lead fees',
                'No long-term contracts'
              ].map((feature, i) => (
                <li key={i} className="flex items-center gap-3 font-bold text-slate-700">
                  <i className="fas fa-check-circle text-green-500"></i>
                  {feature}
                </li>
              ))}
            </ul>

            <div className="pt-8 space-y-4">
              <Link to="/signup" className="inline-block px-12 py-5 bg-blue-600 text-white rounded-2xl font-black text-xl hover:bg-blue-700 transition-all shadow-2xl shadow-blue-500/20 hover:-translate-y-1">
                Start 7-Day Free Trial
              </Link>
              <p className="text-xs font-bold text-slate-500 flex items-center justify-center gap-2">
                <i className="fas fa-lock"></i> Zero risk. You won't be charged until your trial ends. Cancel easily in your dashboard.
              </p>
            </div>
            
            <p className="text-slate-500 font-medium leading-relaxed italic max-w-lg mx-auto">
              "This is not just intake software. It is revenue protection. One recovered case pays for the entire year."
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-200 px-6 bg-white">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <i className="fas fa-balance-scale text-blue-600 text-xl"></i>
            <span className="font-black text-slate-900">CaseCapture</span>
          </div>
          <div className="text-slate-400 text-sm font-bold flex flex-col items-center md:items-end gap-2">
            <span>&copy; 2026 CaseCapture. All rights reserved.</span>
            <div className="flex gap-4 text-[10px] font-black uppercase tracking-widest">
              <Link to="/legal" className="hover:text-blue-600 transition-colors">Terms of Service</Link>
              <Link to="/legal" className="hover:text-blue-600 transition-colors">Privacy Policy</Link>
            </div>
          </div>
          <div className="flex gap-6 text-slate-400 text-lg">
            <a href="#" className="hover:text-blue-600"><i className="fab fa-twitter"></i></a>
            <a href="#" className="hover:text-blue-600"><i className="fab fa-linkedin"></i></a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
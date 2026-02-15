
import React, { useState, useEffect } from 'react';
import { FirmSettings } from '../types';

interface OnboardingProps {
  firmSettings: FirmSettings;
  onComplete: () => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ firmSettings, onComplete }) => {
  const [step, setStep] = useState(1);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'link' | 'embed'>('idle');
  
  // Phone Provisioning State
  const [isProvisioning, setIsProvisioning] = useState(false);
  const [provisionedNumber, setProvisionedNumber] = useState<string | null>(firmSettings.twilioPhoneNumber || null);
  const [provisionError, setProvisionError] = useState<string | null>(null);
  const [forwardingChecked, setForwardingChecked] = useState(false);

  const intakeUrl = `${window.location.origin}/#/intake/${firmSettings.firmId}`;
  const embedCode = `<iframe src="${intakeUrl}" width="100%" height="700px" frameborder="0"></iframe>`;

  const copyToClipboard = (text: string, type: 'link' | 'embed') => {
    navigator.clipboard.writeText(text);
    setCopyStatus(type);
    setTimeout(() => setCopyStatus('idle'), 2000);
  };

  // Step 2 Logic: Provision Number on mount
  useEffect(() => {
    const provisionNumber = async () => {
      if (step !== 2 || provisionedNumber || isProvisioning) return;
      
      setIsProvisioning(true);
      setProvisionError(null);

      try {
        const response = await fetch('/api/provision-number', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ firmId: firmSettings.firmId })
        });
        
        const data = await response.json();
        
        if (data.error) throw new Error(data.error);
        if (data.phoneNumber) {
          setProvisionedNumber(data.phoneNumber);
        } else {
          throw new Error("No number returned from server.");
        }
      } catch (err: any) {
        console.error("Provisioning Error:", err);
        setProvisionError("Failed to assign a phone number. Please try refreshing or contact support.");
      } finally {
        setIsProvisioning(false);
      }
    };

    if (step === 2) {
      provisionNumber();
    }
  }, [step, firmSettings.firmId]);

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
      <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden animate-fadeIn">
        {/* Progress Bar */}
        <div className="h-1.5 bg-slate-100 flex">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className={`flex-grow h-full transition-all duration-500 ${step >= i ? 'bg-blue-600' : 'bg-transparent'}`}></div>
          ))}
        </div>

        <div className="p-12 space-y-10">
          {step === 1 && (
            <div className="space-y-6 text-center animate-fadeIn">
              <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center mx-auto text-3xl shadow-inner">
                <i className="fas fa-hand-wave"></i>
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Welcome to CaseCapture, {firmSettings.name}!</h2>
                <p className="text-slate-500 text-lg font-medium leading-relaxed">
                  Your AI-powered triage and revenue protection system is now active. We'll automatically capture, score, and value every lead your firm receives.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
                <div className="p-4 bg-slate-50 rounded-2xl text-center space-y-2">
                  <i className="fas fa-magic text-blue-500"></i>
                  <p className="text-[10px] font-black uppercase text-slate-400">Automated</p>
                  <p className="text-xs font-bold text-slate-700">AI Triage</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl text-center space-y-2">
                  <i className="fas fa-file-alt text-purple-500"></i>
                  <p className="text-[10px] font-black uppercase text-slate-400">Deep Scan</p>
                  <p className="text-xs font-bold text-slate-700">Medical Data</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl text-center space-y-2">
                  <i className="fas fa-bolt text-amber-500"></i>
                  <p className="text-[10px] font-black uppercase text-slate-400">Instant</p>
                  <p className="text-xs font-bold text-slate-700">Valuation</p>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-8 animate-fadeIn text-center">
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Call Forwarding Setup</h2>
                <p className="text-slate-500 font-medium">Connect your existing phone line to CaseCapture.</p>
              </div>

              {isProvisioning ? (
                <div className="py-12 flex flex-col items-center justify-center gap-4">
                   <div className="w-12 h-12 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin"></div>
                   <p className="text-sm font-bold text-slate-400 animate-pulse">Generating your dedicated line...</p>
                </div>
              ) : provisionError ? (
                <div className="p-6 bg-red-50 text-red-600 rounded-2xl font-bold text-sm">
                  {provisionError}
                </div>
              ) : (
                <div className="space-y-8">
                  <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">Your CaseCapture Line</p>
                    <p className="text-3xl md:text-4xl font-black tracking-tight">{provisionedNumber}</p>
                  </div>

                  <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 text-left space-y-4">
                    <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest">Setup Instructions</h3>
                    <div className="space-y-3">
                      <div className="flex gap-3">
                        <span className="w-6 h-6 rounded-full bg-white border font-bold text-xs flex items-center justify-center flex-shrink-0">1</span>
                        <p className="text-sm font-bold text-slate-700">Contact your phone carrier (Verizon, AT&T, etc.) or use your VoIP dashboard.</p>
                      </div>
                      <div className="flex gap-3">
                        <span className="w-6 h-6 rounded-full bg-white border font-bold text-xs flex items-center justify-center flex-shrink-0">2</span>
                        <p className="text-sm font-bold text-slate-700">Enable <span className="text-blue-600">Conditional Call Forwarding</span> (Busy/No Answer).</p>
                      </div>
                      <div className="flex gap-3">
                        <span className="w-6 h-6 rounded-full bg-white border font-bold text-xs flex items-center justify-center flex-shrink-0">3</span>
                        <p className="text-sm font-bold text-slate-700">Forward missed calls to the number above.</p>
                      </div>
                    </div>
                  </div>

                  <label className="flex items-center justify-center gap-3 cursor-pointer group p-2">
                    <input 
                      type="checkbox" 
                      checked={forwardingChecked} 
                      onChange={(e) => setForwardingChecked(e.target.checked)}
                      className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                    <span className="text-sm font-bold text-slate-600 group-hover:text-slate-900 transition-colors">I have set up call forwarding</span>
                  </label>
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-8 animate-fadeIn">
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Website Integration</h2>
                <p className="text-slate-500 font-medium">Capture leads directly on your website or share a link.</p>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Public Intake URL</label>
                    {copyStatus === 'link' && <span className="text-[10px] font-bold text-green-600 animate-pulse">Copied!</span>}
                  </div>
                  <div className="flex gap-2">
                    <input readOnly value={intakeUrl} className="flex-grow px-4 py-3 bg-slate-50 border rounded-xl font-mono text-xs text-slate-500 outline-none" />
                    <button onClick={() => copyToClipboard(intakeUrl, 'link')} className="w-12 flex items-center justify-center bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all">
                      <i className="fas fa-copy"></i>
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Website Embed Code</label>
                    {copyStatus === 'embed' && <span className="text-[10px] font-bold text-green-600 animate-pulse">Copied!</span>}
                  </div>
                  <div className="flex gap-2">
                    <textarea readOnly rows={2} value={embedCode} className="flex-grow px-4 py-3 bg-slate-50 border rounded-xl font-mono text-[10px] text-slate-500 outline-none resize-none" />
                    <button onClick={() => copyToClipboard(embedCode, 'embed')} className="w-12 flex items-center justify-center bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all">
                      <i className="fas fa-code"></i>
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-400 italic font-medium">Paste this into any HTML page to load the form on your site.</p>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-8 text-center animate-fadeIn">
              <div className="w-20 h-20 bg-green-50 text-green-600 rounded-3xl flex items-center justify-center mx-auto text-3xl shadow-inner">
                <i className="fas fa-check-double"></i>
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Ready for Launch</h2>
                <p className="text-slate-500 font-medium">Here's how it works from here:</p>
              </div>
              <div className="max-w-md mx-auto space-y-4 text-left">
                <div className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0 font-black text-slate-500 text-xs">1</div>
                  <p className="text-sm text-slate-600 font-medium pt-1">New leads arrive instantly in your dashboard.</p>
                </div>
                <div className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0 font-black text-slate-500 text-xs">2</div>
                  <p className="text-sm text-slate-600 font-medium pt-1">Gemini AI analyzes medical files and accident details.</p>
                </div>
                <div className="flex gap-4 items-start">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0 font-black text-slate-500 text-xs">3</div>
                  <p className="text-sm text-slate-600 font-medium pt-1">You receive a priority score and estimated case value.</p>
                </div>
              </div>
            </div>
          )}

          <div className="pt-8 border-t flex items-center justify-between">
            {step > 1 ? (
              <button onClick={() => setStep(s => s - 1)} className="text-slate-400 font-black text-xs uppercase tracking-widest hover:text-slate-600">Back</button>
            ) : <div></div>}
            
            <button 
              onClick={() => step < 4 ? setStep(s => s + 1) : onComplete()}
              disabled={step === 2 && !forwardingChecked}
              className="px-10 py-4 bg-blue-600 text-white rounded-2xl font-black text-sm tracking-widest uppercase shadow-xl shadow-blue-500/30 hover:bg-blue-700 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {step === 4 ? 'Go to Dashboard' : 'Continue'} <i className="fas fa-arrow-right text-xs"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;

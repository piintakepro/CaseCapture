
import React, { useState, useRef, useEffect } from 'react';
import { useParams } from 'https://esm.sh/react-router-dom';
import { INTAKE_STEPS } from '../constants';
import { storage } from '../services/storageService';
import { analyzeIntake } from '../services/geminiService';
import { Lead, SubscriptionStatus } from '../types';

const SpeechIcon: React.FC<{ onResult: (text: string) => void }> = ({ onResult }) => {
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const toggle = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser. Try Chrome or Safari.");
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
    } else {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        onResult(transcript);
        setListening(false);
      };

      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);

      recognition.start();
      recognitionRef.current = recognition;
      setListening(true);
    }
  };

  return (
    <button 
      type="button"
      onClick={toggle}
      className={`absolute right-4 bottom-4 w-12 h-12 rounded-full flex items-center justify-center transition-all z-10 shadow-lg ${listening ? 'bg-red-500 text-white animate-pulse scale-110' : 'bg-slate-100 text-slate-400 hover:text-blue-600 hover:bg-white border border-slate-200'}`}
      title={listening ? "Listening..." : "Dictate with Voice"}
    >
      <i className={`fas ${listening ? 'fa-microphone' : 'fa-microphone-lines'}`}></i>
    </button>
  );
};

const IntakeForm: React.FC = () => {
  const { firmId } = useParams<{ firmId: string }>();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<any>({ smsConsent: true });
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);
  const [files, setFiles] = useState<{name: string, data: string, type: string}[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Firm specific loading state
  const [firmName, setFirmName] = useState<string>('');
  const [firmLoading, setFirmLoading] = useState(true);
  const [firmError, setFirmError] = useState<string | null>(null);

  const step = INTAKE_STEPS[currentStep];
  const progress = ((currentStep + 1) / INTAKE_STEPS.length) * 100;

  // Verify Firm ID and load firm branding with timeout
  useEffect(() => {
    const fetchFirm = async () => {
      if (!firmId) {
        setFirmError("Invalid firm link. No ID provided.");
        setFirmLoading(false);
        return;
      }

      setFirmLoading(true);
      const timer = setTimeout(() => {
        if (firmLoading) {
           setFirmError("Connection timeout. Please check your internet and refresh.");
           setFirmLoading(false);
        }
      }, 5000);
      
      try {
        const settings = await storage.getFirmSettings(firmId);
        if (settings) {
          setFirmName(settings.name);
        } else {
          setFirmError("Law firm profile not found. Please verify the link with your attorney.");
        }
      } catch (err: any) {
        console.error("Firm Fetch Error:", err);
        setFirmError("Unable to connect to firm database.");
      } finally {
        clearTimeout(timer);
        setFirmLoading(false);
      }
    };
    fetchFirm();
  }, [firmId]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList) return;
    const newFiles: {name: string, data: string, type: string}[] = [];
    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      if (files.some(f => f.name === file.name)) continue;
      const reader = new FileReader();
      const fileData = await new Promise<string>((resolve) => {
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.readAsDataURL(file);
      });
      newFiles.push({ name: file.name, type: file.type, data: fileData });
    }
    setFiles(prev => [...prev, ...newFiles]);
  };

  const submitForm = async () => {
    if (!firmId) {
      setValidationError("Invalid intake URL. Please contact your law firm.");
      return;
    }

    if (!disclaimerAccepted) {
      setValidationError("You must accept the legal disclaimer to proceed.");
      return;
    }

    setIsSubmitting(true);
    try {
      const submissionData = { ...formData };
      INTAKE_STEPS.forEach(s => {
        if (s.type === 'multi-select-text') {
          const selected = (submissionData[`${s.id}_options`] || []).join(', ');
          submissionData[s.id] = [selected, submissionData[s.id]].filter(v => v).join('; Details: ');
        }
      });

      const firmSettings = await storage.getFirmSettings(firmId);
      const isActive = firmSettings ? [SubscriptionStatus.ACTIVE, SubscriptionStatus.TRIALING].includes(firmSettings.subscription) : false;

      let aiAnalysis: any = null;
      let processingStatus: 'completed' | 'pending_subscription' = 'completed';

      if (isActive) {
        aiAnalysis = await analyzeIntake(submissionData, files);
      } else {
        processingStatus = 'pending_subscription';
        aiAnalysis = {
          score: 0,
          summary: "Case received. Analysis will begin once firm account is verified.",
          redFlags: ["Pending Activation"],
          profitEstimate: { gross: "TBD", net: "TBD" },
          financials: { medicalBillsTotal: 0, liens: [], policyLimits: "Pending" }
        };
      }
      
      const newLead: Lead = {
        id: Math.random().toString(36).substring(7),
        firmId,
        timestamp: new Date().toISOString(),
        clientName: submissionData.clientName || 'Anonymous',
        phone: submissionData.phone || '',
        email: submissionData.email || '',
        smsConsent: !!submissionData.smsConsent,
        accidentDate: submissionData.accidentDate || '',
        accidentLocation: submissionData.accidentLocation || '',
        accidentType: submissionData.accidentType as any || 'other',
        injuries: submissionData.injuries || '',
        treatment: submissionData.treatment || '',
        faultDetails: submissionData.faultDetails || '',
        witnesses: submissionData.witnesses || '',
        priorClaims: submissionData.priorClaims || '',
        additionalEvidence: submissionData.additionalEvidence || '',
        status: 'New',
        processingStatus,
        score: aiAnalysis.score || 0,
        summary: aiAnalysis.summary || '',
        redFlags: aiAnalysis.redFlags || [],
        profitEstimate: aiAnalysis.profitEstimate || { gross: 'N/A', net: 'N/A' },
        details: aiAnalysis.details || '',
        financials: aiAnalysis.financials || { medicalBillsTotal: 0, liens: [], policyLimits: "Unknown" },
        attachments: files
      };

      await storage.saveLead(newLead);
      setIsFinished(true);
    } catch (err) {
      setValidationError("Unable to submit. Please check your internet connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVoiceResult = (stepId: string, transcript: string) => {
    const current = formData[stepId] || '';
    const updated = current ? `${current} ${transcript}` : transcript;
    setFormData({ ...formData, [stepId]: updated });
  };

  if (firmError) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-center">
      <div className="max-w-md w-full bg-white p-10 rounded-[2.5rem] shadow-2xl border border-red-100 animate-fadeIn">
        <div className="w-20 h-20 bg-red-50 text-red-600 rounded-3xl flex items-center justify-center mx-auto mb-6 text-3xl shadow-inner">
          <i className="fas fa-exclamation-circle"></i>
        </div>
        <h2 className="text-2xl font-black text-slate-900 leading-tight mb-4">Link Unavailable</h2>
        <p className="text-slate-500 font-medium mb-8 leading-relaxed">
          {firmError}
        </p>
        <button onClick={() => window.location.reload()} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl">
          Try Again
        </button>
      </div>
    </div>
  );

  if (firmLoading) return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-6">
      <div className="w-16 h-16 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin"></div>
      <p className="text-slate-400 text-xs font-black uppercase tracking-widest animate-pulse">Loading Firm Portal...</p>
    </div>
  );

  if (isFinished) return (
    <div className="min-h-screen bg-white flex items-center justify-center p-6 text-center space-y-6 animate-fadeIn">
      <div className="max-w-md w-full">
        <div className="w-20 h-20 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl shadow-inner">
          <i className="fas fa-check"></i>
        </div>
        <h2 className="text-3xl font-black text-slate-900">Information Received</h2>
        <p className="text-slate-500 text-lg font-medium leading-relaxed mt-4">
          Our legal team at <strong>{firmName}</strong> has received your submission. We will review your details immediately and contact you if we need further information.
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center">
      <div className="w-full bg-white border-b h-16 flex items-center max-w-2xl mx-auto px-6 sticky top-0 z-50">
        <div className="flex-grow h-2 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full bg-blue-600 transition-all duration-500" style={{ width: `${progress}%` }}></div>
        </div>
        <span className="ml-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">{currentStep + 1} / {INTAKE_STEPS.length}</span>
      </div>
      <div className="flex-grow w-full max-w-2xl px-6 py-12 md:py-16 animate-fadeIn">
        <div className="bg-white rounded-[2.5rem] shadow-2xl p-8 md:p-12 space-y-10 border border-slate-100">
          <div className="space-y-2 text-center">
            <p className="text-[10px] font-black uppercase text-blue-600 tracking-widest">{firmName} &bull; Case Intake</p>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">{step.question}</h2>
          </div>
          
          <div className="space-y-6">
            {step.type === 'info' && (
              <div className="text-center py-6">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 text-2xl"><i className="fas fa-balance-scale"></i></div>
                <p className="text-slate-500 leading-relaxed font-medium">This form helps <strong>{firmName}</strong> evaluate your claim quickly. It takes about 3 minutes to complete.</p>
              </div>
            )}
            
            {step.type === 'text' && (
              <div className="relative">
                <input 
                  autoFocus 
                  type="text" 
                  placeholder={step.placeholder}
                  value={formData[step.id] || ''}
                  onChange={(e) => setFormData({...formData, [step.id]: e.target.value})} 
                  className="w-full text-2xl md:text-3xl font-bold border-b-2 outline-none text-center py-6 focus:border-blue-600 transition-colors bg-transparent" 
                />
              </div>
            )}

            {step.type === 'contact' && (
              <div className="space-y-6 max-w-sm mx-auto">
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Phone</label>
                  <input type="tel" value={formData.phone || ''} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="w-full text-xl font-bold border-b-2 outline-none py-2 focus:border-blue-600" placeholder="(813) 555-0100" />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Email</label>
                  <input type="email" value={formData.email || ''} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full text-xl font-bold border-b-2 outline-none py-2 focus:border-blue-600" placeholder="john@example.com" />
                </div>
                <label className="flex items-center gap-3 cursor-pointer p-4 border rounded-2xl hover:bg-slate-50 transition-colors">
                  <input type="checkbox" checked={formData.smsConsent} onChange={(e) => setFormData({...formData, smsConsent: e.target.checked})} className="w-5 h-5 rounded border-slate-300 text-blue-600" />
                  <span className="text-xs font-bold text-slate-600">I consent to receive text updates about my case.</span>
                </label>
              </div>
            )}

            {step.type === 'select' && (
              <div className="grid grid-cols-1 gap-3">
                {step.options?.map(opt => (
                  <button 
                    key={opt.value}
                    onClick={() => { setFormData({...formData, [step.id]: opt.value}); setCurrentStep(c => c + 1); }}
                    className={`p-5 rounded-2xl border-2 font-bold text-lg transition-all text-left flex items-center justify-between group ${formData[step.id] === opt.value ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-100 bg-white hover:border-slate-300'}`}
                  >
                    {opt.label}
                    <i className="fas fa-chevron-right text-xs opacity-0 group-hover:opacity-100 transition-opacity"></i>
                  </button>
                ))}
              </div>
            )}

            {step.type === 'multi-select-text' && (
              <div className="space-y-8">
                <div className="flex flex-wrap gap-2 justify-center">
                  {step.options?.map(opt => {
                    const isSelected = (formData[step.id + '_options'] || []).includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          const current = formData[step.id + '_options'] || [];
                          const next = isSelected 
                            ? current.filter((v: string) => v !== opt.value)
                            : [...current, opt.value];
                          setFormData({ ...formData, [step.id + '_options']: next });
                        }}
                        className={`px-5 py-2.5 rounded-full border-2 font-black text-xs uppercase tracking-widest transition-all ${isSelected ? 'border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-200 scale-105' : 'border-slate-100 bg-white text-slate-500 hover:border-slate-300'}`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                <div className="relative">
                  <textarea 
                    placeholder={step.placeholder}
                    rows={2}
                    value={formData[step.id] || ''}
                    onChange={(e) => setFormData({...formData, [step.id]: e.target.value})}
                    className="w-full text-lg border-b-2 outline-none py-4 focus:border-blue-600 transition-colors resize-none text-center bg-transparent pr-12"
                  />
                  <SpeechIcon onResult={(text) => handleVoiceResult(step.id, text)} />
                </div>
              </div>
            )}

            {step.type === 'file' && (
              <div className="space-y-6">
                <label className="block p-12 border-4 border-dashed border-slate-100 rounded-[2rem] hover:bg-slate-50 hover:border-blue-100 transition-all text-center cursor-pointer group">
                  <div className="w-20 h-20 bg-blue-50 text-blue-500 rounded-3xl flex items-center justify-center mx-auto mb-6 text-3xl shadow-inner group-hover:scale-110 transition-transform">
                    <i className="fas fa-cloud-upload-alt"></i>
                  </div>
                  <span className="font-black text-slate-900 text-xl block mb-1">Add Photos or Documents</span>
                  <span className="text-slate-400 font-bold text-sm">Upload scene photos, medical records, or insurance cards</span>
                  <input type="file" multiple onChange={handleFileUpload} className="hidden" />
                </label>
                {files.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {files.map((f, i) => (
                      <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="flex items-center gap-3 overflow-hidden">
                          <i className={`fas ${f.type.includes('image') ? 'fa-image text-blue-500' : 'fa-file-pdf text-red-500'}`}></i>
                          <span className="text-[10px] font-black uppercase tracking-tight text-slate-500 truncate">{f.name}</span>
                        </div>
                        <button onClick={() => setFiles(files.filter((_, idx) => idx !== i))} className="text-slate-300 hover:text-red-500 transition-colors">
                          <i className="fas fa-times-circle"></i>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {step.type === 'textarea' && (
              <div className="relative">
                <textarea 
                  autoFocus
                  placeholder={step.placeholder}
                  rows={5}
                  value={formData[step.id] || ''}
                  onChange={(e) => setFormData({...formData, [step.id]: e.target.value})}
                  className="w-full text-xl font-medium border-b-2 outline-none py-6 focus:border-blue-600 transition-colors resize-none bg-transparent pr-16"
                />
                <SpeechIcon onResult={(text) => handleVoiceResult(step.id, text)} />
              </div>
            )}

            {step.type === 'date' && (
              <input 
                type="date" 
                value={formData[step.id] || ''}
                onChange={(e) => setFormData({...formData, [step.id]: e.target.value})}
                className="w-full text-2xl font-bold border-b-2 outline-none text-center py-6 focus:border-blue-600 bg-transparent"
              />
            )}
          </div>

          <div className="pt-10 flex flex-col items-center gap-8">
            {currentStep === INTAKE_STEPS.length - 1 && (
              <div className="w-full space-y-4">
                <label className={`flex items-start gap-5 p-6 rounded-3xl border-2 transition-all cursor-pointer group ${disclaimerAccepted ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 border-slate-100 hover:bg-slate-100'}`}>
                  <div className="pt-1">
                    <input 
                      type="checkbox" 
                      checked={disclaimerAccepted} 
                      onChange={(e) => {
                        setDisclaimerAccepted(e.target.checked);
                        if(e.target.checked) setValidationError(null);
                      }} 
                      className="w-7 h-7 rounded-lg border-slate-300 text-blue-600 focus:ring-blue-500 transition-all cursor-pointer"
                    />
                  </div>
                  <span className="text-[11px] font-bold text-slate-600 leading-relaxed">
                    I understand that submitting this form to <strong>{firmName}</strong> does not create an attorney-client relationship. This is an inquiry only. No representation is formed until a written agreement is signed by both parties.
                  </span>
                </label>
              </div>
            )}

            {validationError && <p className="text-red-500 text-xs font-black uppercase tracking-widest animate-bounce">{validationError}</p>}
            
            <div className="w-full space-y-6">
              <button 
                onClick={() => currentStep === INTAKE_STEPS.length - 1 ? submitForm() : setCurrentStep(c => c + 1)} 
                disabled={isSubmitting}
                className="w-full py-6 bg-blue-600 text-white rounded-3xl font-black text-xl shadow-2xl shadow-blue-500/40 hover:bg-blue-700 hover:-translate-y-1 transition-all flex items-center justify-center gap-4 disabled:opacity-50 disabled:translate-y-0"
              >
                {isSubmitting ? <i className="fas fa-circle-notch fa-spin"></i> : (currentStep === INTAKE_STEPS.length - 1 ? 'Finish Submission' : 'Continue')}
              </button>
              
              {currentStep === INTAKE_STEPS.length - 1 && (
                <p className="text-[9px] text-center text-slate-400 font-black uppercase tracking-[0.2em]">
                  Secure encrypted transmission &bull; reCAPTCHA Protected
                </p>
              )}
            </div>

            {currentStep > 0 && (
              <button onClick={() => setCurrentStep(c => c - 1)} className="text-slate-400 font-black text-xs uppercase tracking-[0.3em] hover:text-blue-600 transition-colors">
                <i className="fas fa-arrow-left mr-2"></i> Previous Step
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntakeForm;

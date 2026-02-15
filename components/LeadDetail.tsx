import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'https://esm.sh/react-router-dom';
import { storage } from '../services/storageService';
import { Lead, Attachment } from '../types';

const LeadDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [lead, setLead] = useState<Lead | null>(null);

  // Fix: Replaced synchronous call to non-existent storage.getLeads() with async storage.getLead(id)
  useEffect(() => {
    const fetchLead = async () => {
      if (!id) return;
      try {
        const found = await storage.getLead(id);
        if (found) {
          setLead(found);
        } else {
          // If the lead doesn't exist in cloud storage, return to dashboard
          navigate('/');
        }
      } catch (err) {
        console.error("Failed to fetch lead from cloud:", err);
        navigate('/');
      }
    };
    fetchLead();
  }, [id, navigate]);

  if (!lead) return null;

  const updateStatus = (status: Lead['status']) => {
    const updated = { ...lead, status };
    setLead(updated);
    storage.saveLead(updated);
  };

  const handleDelete = () => {
    if (window.confirm("Permanently delete this lead? This action cannot be undone.")) {
      storage.deleteLead(lead.id);
      navigate('/');
    }
  };

  const handleViewAttachment = (file: Attachment) => {
    const newWindow = window.open();
    if (newWindow) {
      if (file.type.includes('pdf')) {
        // PDF display via iframe in new window for better control
        newWindow.document.write(`
          <title>${file.name}</title>
          <style>body { margin: 0; }</style>
          <iframe src="${file.data}" width="100%" height="100%" style="border: none;"></iframe>
        `);
      } else {
        // Direct image display
        newWindow.document.write(`
          <title>${file.name}</title>
          <style>body { margin: 0; background: #000; display: flex; align-items: center; justify-content: center; height: 100vh; }</style>
          <img src="${file.data}" style="max-width: 100%; max-height: 100%; object-fit: contain;">
        `);
      }
    }
  };

  const handleDownloadAttachment = (file: Attachment) => {
    const link = document.createElement('a');
    link.href = file.data;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(lead.accidentLocation)}&output=embed&z=15`;

  return (
    <div className="space-y-6 pb-20 animate-fadeIn">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link to="/" className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-200 transition-colors">
            <i className="fas fa-arrow-left"></i>
          </Link>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{lead.clientName}</h2>
            <div className="flex items-center gap-3 text-sm text-slate-500">
              <span>{new Date(lead.timestamp).toLocaleDateString()}</span>
              <span>•</span>
              <span className="capitalize">{lead.accidentType} Intake</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select 
            value={lead.status}
            onChange={(e) => updateStatus(e.target.value as any)}
            className="px-4 py-2 bg-white border rounded-lg text-sm font-bold outline-none focus:ring-2 focus:ring-blue-100"
          >
            <option value="New">Status: New</option>
            <option value="Contacted">Status: Contacted</option>
            <option value="Signed">Status: Signed</option>
            <option value="Rejected">Status: Rejected</option>
          </select>
          <button 
            onClick={handleDelete}
            className="w-10 h-10 bg-red-50 text-red-600 flex items-center justify-center rounded-lg hover:bg-red-100 transition-colors"
            title="Delete Lead"
          >
            <i className="fas fa-trash-alt"></i>
          </button>
          
          <div className="flex items-center gap-2 px-1">
            <div className="relative group">
               <a href={`tel:${lead.phone}`} className="w-10 h-10 bg-green-100 text-green-700 flex items-center justify-center rounded-lg hover:bg-green-200 transition-colors">
                <i className="fas fa-phone"></i>
              </a>
              <div className={`absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white flex items-center justify-center text-[8px] ${lead.smsConsent ? 'bg-blue-500 text-white' : 'bg-slate-300 text-slate-500'}`} title={lead.smsConsent ? "SMS Consent Given" : "No SMS Consent"}>
                <i className={`fas ${lead.smsConsent ? 'fa-comment' : 'fa-comment-slash'}`}></i>
              </div>
            </div>
            
            <a href={`mailto:${lead.email}`} className="w-10 h-10 bg-blue-100 text-blue-700 flex items-center justify-center rounded-lg hover:bg-blue-200 transition-colors">
              <i className="fas fa-envelope"></i>
            </a>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white rounded-xl border shadow-sm p-6">
            <div className="flex justify-between items-start mb-6">
              <h3 className="text-sm font-bold uppercase text-slate-400 tracking-wider">Submission Details</h3>
              {lead.smsConsent && (
                <span className="text-[10px] font-black uppercase text-blue-600 bg-blue-50 px-2 py-1 rounded tracking-widest border border-blue-100">
                  <i className="fas fa-mobile-alt mr-1"></i> SMS OK
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-tighter">Accident Date</label>
                <p className="text-slate-900 font-medium">{lead.accidentDate || 'Not provided'}</p>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-tighter">Location</label>
                <p className="text-slate-900 font-medium">{lead.accidentLocation || 'Not provided'}</p>
              </div>
              <div className="md:col-span-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-tighter">What Happened</label>
                <p className="text-slate-900 leading-relaxed">{lead.faultDetails || 'No details provided'}</p>
              </div>
              <div className="md:col-span-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-tighter">Injuries & Symptoms</label>
                <p className="text-slate-900 leading-relaxed">{lead.injuries || 'No details provided'}</p>
              </div>
              <div className="md:col-span-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-tighter">Witness Info</label>
                <p className="text-slate-900 leading-relaxed">{lead.witnesses || 'No witness details provided'}</p>
              </div>
              <div className="md:col-span-2 p-4 bg-slate-50 rounded-xl border border-slate-100">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-2">Other Known Evidence</label>
                <p className="text-slate-800 font-medium leading-relaxed italic">
                  {lead.additionalEvidence ? `"${lead.additionalEvidence}"` : 'No other evidence reported by client.'}
                </p>
              </div>
            </div>
          </section>

          {/* Evidence Section */}
          <section className="bg-white rounded-xl border shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-bold uppercase text-slate-400 tracking-wider">Evidence & Documentation</h3>
              <span className="bg-slate-100 text-slate-500 text-[10px] px-2 py-1 rounded-full font-black uppercase">
                {lead.attachments.length} Files
              </span>
            </div>
            {lead.attachments.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {lead.attachments.map((file, idx) => (
                  <div key={idx} className="flex flex-col p-4 border rounded-xl bg-slate-50 hover:bg-white hover:shadow-md transition-all group">
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg ${file.type.includes('pdf') ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-500'}`}>
                        <i className={`fas ${file.type.includes('pdf') ? 'fa-file-pdf' : 'fa-image'}`}></i>
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-sm font-bold text-slate-800 truncate" title={file.name}>{file.name}</p>
                        <p className="text-[10px] text-slate-400 uppercase font-black">{file.type.split('/')[1] || 'FILE'}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-auto">
                      <button 
                        onClick={() => handleViewAttachment(file)}
                        className="flex-grow py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-50 hover:border-slate-300 transition-colors flex items-center justify-center gap-2"
                      >
                        <i className="fas fa-eye"></i> View
                      </button>
                      <button 
                        onClick={() => handleDownloadAttachment(file)}
                        className="w-10 py-2 bg-white border border-slate-200 text-slate-400 rounded-lg text-xs hover:text-slate-600 hover:bg-slate-50 transition-colors flex items-center justify-center"
                        title="Download"
                      >
                        <i className="fas fa-download"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center border-2 border-dashed border-slate-100 rounded-xl">
                <div className="w-12 h-12 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-3">
                  <i className="fas fa-folder-open"></i>
                </div>
                <p className="text-sm text-slate-400 font-medium tracking-tight">No documents or photos were provided with this intake.</p>
              </div>
            )}
          </section>

          <section className="bg-white rounded-xl border shadow-sm overflow-hidden">
            <div className="p-4 border-b bg-slate-50 flex justify-between items-center">
              <h3 className="text-sm font-bold uppercase text-slate-500 tracking-wider">Accident Location Map</h3>
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lead.accidentLocation)}`} target="_blank" className="text-xs text-blue-600 font-bold hover:underline">
                Open Full Maps <i className="fas fa-external-link-alt ml-1"></i>
              </a>
            </div>
            <div className="aspect-video bg-slate-50">
              <iframe title="Accident Location" width="100%" height="100%" frameBorder="0" style={{ border: 0 }} src={mapEmbedUrl} allowFullScreen></iframe>
            </div>
          </section>

          <section className="bg-white rounded-xl border shadow-sm p-6">
            <h3 className="text-sm font-bold uppercase text-slate-400 tracking-wider mb-6">Financial Analysis</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-lg border">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Total Medical Specials</p>
                  <p className="text-xl font-black text-slate-900">${lead.financials?.medicalBillsTotal?.toLocaleString() || '0'}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg border">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Policy Limits Found</p>
                  <p className="text-xl font-black text-slate-900">{lead.financials?.policyLimits || 'Unknown'}</p>
                </div>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="bg-slate-900 text-white rounded-xl shadow-xl p-6 relative">
            <div className="absolute top-0 right-0 p-4 opacity-10"><i className="fas fa-robot text-8xl"></i></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold uppercase text-blue-400 tracking-wider">AI Case Score</h3>
                <span className={`text-2xl font-black ${lead.score >= 70 ? 'text-green-400' : lead.score >= 40 ? 'text-amber-400' : 'text-red-400'}`}>
                  {lead.score}/100
                </span>
              </div>
              <div className="h-2 bg-slate-800 rounded-full mb-6">
                <div className={`h-full rounded-full ${lead.score >= 70 ? 'bg-green-400' : lead.score >= 40 ? 'bg-amber-400' : 'bg-red-400'}`} style={{ width: `${lead.score}%` }}></div>
              </div>
              <p className="text-slate-300 text-sm leading-relaxed mb-6 italic">"{lead.summary}"</p>
              <div className="space-y-4">
                <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                  <p className="text-[10px] font-bold uppercase text-slate-500 mb-1">Gross Settlement</p>
                  <p className="text-xl font-bold">{lead.profitEstimate.gross}</p>
                </div>
                <div className="p-4 bg-blue-600/20 rounded-lg border border-blue-500/30">
                  <p className="text-[10px] font-bold uppercase text-blue-300 mb-1">Firm Net (Est.)</p>
                  <p className="text-xl font-bold text-blue-400">{lead.profitEstimate.net}</p>
                </div>
              </div>
            </div>
          </section>

          {lead.redFlags.length > 0 && (
            <section className="bg-red-50 border border-red-100 rounded-xl p-6">
              <h3 className="text-xs font-bold uppercase text-red-600 tracking-wider mb-3">Red Flags</h3>
              <ul className="space-y-2">
                {lead.redFlags.map((flag, i) => (
                  <li key={i} className="flex gap-2 text-sm text-red-800"><i className="fas fa-exclamation-triangle mt-1"></i><span>{flag}</span></li>
                ))}
              </ul>
            </section>
          )}

          <section className="bg-white rounded-xl border shadow-sm p-6">
            <h3 className="text-sm font-bold uppercase text-slate-400 tracking-wider mb-4">AI Reasoning</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{lead.details || 'No additional reasoning.'}</p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default LeadDetail;
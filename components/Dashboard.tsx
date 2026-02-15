import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'https://esm.sh/react-router-dom';
import { storage } from '../services/storageService';
import { Lead, SubscriptionStatus, FirmSettings, Voicemail } from '../types';
import { analyzeIntake } from '../services/geminiService';

interface DashboardProps {
  firmSettings: FirmSettings;
}

const Dashboard: React.FC<DashboardProps> = ({ firmSettings }) => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [voicemails, setVoicemails] = useState<Voicemail[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [isProcessingQueued, setIsProcessingQueued] = useState(false);
  const navigate = useNavigate();

  const isActive = [SubscriptionStatus.ACTIVE, SubscriptionStatus.TRIALING].includes(firmSettings.subscription);

  useEffect(() => {
    const unsubscribeLeads = storage.subscribeToLeads(firmSettings.firmId, (fetchedLeads) => {
      setLeads(fetchedLeads);
      setLoading(false);
    });

    const unsubscribeVms = storage.subscribeToVoicemails(firmSettings.firmId, (fetchedVms) => {
      setVoicemails(fetchedVms);
    });

    return () => {
      unsubscribeLeads();
      unsubscribeVms();
    };
  }, [firmSettings.firmId]);

  useEffect(() => {
    const processQueuedLeads = async () => {
      if (!isActive || leads.length === 0) return;
      const pendingAnalysis = leads.filter(l => l.processingStatus === 'pending_subscription');
      if (pendingAnalysis.length === 0) return;

      setIsProcessingQueued(true);
      for (const lead of pendingAnalysis) {
        try {
          const formData = {
            clientName: lead.clientName,
            accidentType: lead.accidentType,
            accidentDate: lead.accidentDate,
            accidentLocation: lead.accidentLocation,
            faultDetails: lead.faultDetails,
            injuries: lead.injuries,
            treatment: lead.treatment,
            additionalEvidence: lead.additionalEvidence
          };

          const aiAnalysis = await analyzeIntake(formData, lead.attachments);
          const updatedLead: Lead = {
            ...lead,
            processingStatus: 'completed',
            score: aiAnalysis.score || 0,
            summary: aiAnalysis.summary || '',
            redFlags: aiAnalysis.redFlags || [],
            profitEstimate: aiAnalysis.profitEstimate || { gross: 'N/A', net: 'N/A' },
            details: aiAnalysis.details || '',
            financials: aiAnalysis.financials || lead.financials
          };
          await storage.saveLead(updatedLead);
        } catch (err) {
          console.error("AI Triage Error:", err);
        }
      }
      setIsProcessingQueued(false);
    };

    processQueuedLeads();
  }, [isActive, leads]);

  const toggleNotifications = async () => {
    await storage.saveFirmSettings(firmSettings.firmId, {
      ...firmSettings,
      emailNotificationsEnabled: !firmSettings.emailNotificationsEnabled
    });
  };

  const filteredLeads = useMemo(() => {
    return leads.filter(l => 
      l.clientName.toLowerCase().includes(filter.toLowerCase()) ||
      l.accidentType.toLowerCase().includes(filter.toLowerCase())
    );
  }, [leads, filter]);

  const pendingLeads = filteredLeads.filter(l => l.status === 'New');
  const processedLeads = filteredLeads.filter(l => l.status !== 'New');

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'text-green-600 bg-green-50 border-green-100';
    if (score >= 40) return 'text-amber-600 bg-amber-50 border-amber-100';
    return 'text-red-600 bg-red-50 border-red-100';
  };

  const deleteLead = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm("Delete this lead permanently?")) {
      await storage.deleteLead(id);
    }
  };

  const deleteVm = async (id: string) => {
    if (window.confirm("Delete this voicemail?")) {
      await storage.deleteVoicemail(id);
    }
  };

  const handleReview = async (id: string) => {
    const lead = leads.find(l => l.id === id);
    if (lead && lead.status === 'New') {
      await storage.saveLead({ ...lead, status: 'Contacted' });
    }
    navigate(`/leads/${id}`);
  };

  const LeadRow: React.FC<{ lead: Lead }> = ({ lead }) => (
    <tr className="hover:bg-slate-50 transition-colors group">
      <td className="px-6 py-4">
        <div className="font-bold text-slate-900">{lead.clientName}</div>
        <div className="text-xs text-slate-500">{new Date(lead.timestamp).toLocaleString()}</div>
      </td>
      <td className="px-6 py-4 hidden md:table-cell">
        <span className="text-xs capitalize px-2 py-1 bg-slate-100 rounded font-bold text-slate-600 tracking-tight">
          {lead.accidentType}
        </span>
      </td>
      <td className="px-6 py-4">
        {lead.processingStatus === 'pending_subscription' ? (
          <div className="text-[10px] font-black uppercase text-slate-400 bg-slate-100 px-2 py-1 rounded">Pending</div>
        ) : (
          <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl border-2 font-black ${getScoreColor(lead.score)} shadow-sm`}>
            {lead.score}
          </div>
        )}
      </td>
      <td className="px-6 py-4 hidden lg:table-cell">
        <p className="text-sm text-slate-600 line-clamp-2 max-w-xs font-medium">{lead.summary}</p>
      </td>
      <td className="px-6 py-4 text-right">
        <div className="font-black text-slate-900">{lead.profitEstimate.net}</div>
      </td>
      <td className="px-6 py-4 text-right">
        <div className="flex items-center justify-end gap-2">
          <button onClick={() => handleReview(lead.id)} className={`px-4 py-2 rounded-lg text-sm font-black transition-all ${lead.status === 'New' ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-slate-100 text-slate-600'}`}>
            {lead.status === 'New' ? 'Review' : 'Open'}
          </button>
          <button onClick={(e) => deleteLead(lead.id, e)} className="w-9 h-9 text-slate-300 hover:text-red-500"><i className="fas fa-trash-alt"></i></button>
        </div>
      </td>
    </tr>
  );

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-slate-400">
      <i className="fas fa-circle-notch fa-spin text-3xl"></i>
    </div>
  );

  return (
    <div className="space-y-10 animate-fadeIn pb-20">
      {isProcessingQueued && (
        <div className="bg-blue-600 text-white px-6 py-3 rounded-xl flex items-center gap-4 animate-pulse">
          <i className="fas fa-magic"></i>
          <p className="text-sm font-bold">Cloud-syncing AI analysis for queued leads...</p>
        </div>
      )}

      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Firm Dashboard</h2>
          <p className="text-slate-500 font-medium">{firmSettings.name} • Live View</p>
        </div>
        
        <button 
          onClick={toggleNotifications}
          className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest border transition-all flex items-center gap-2 ${firmSettings.emailNotificationsEnabled ? 'bg-green-50 text-green-700 border-green-200' : 'bg-slate-100 text-slate-400 border-slate-200'}`}
        >
          <i className={`fas ${firmSettings.emailNotificationsEnabled ? 'fa-bell' : 'fa-bell-slash'}`}></i>
          {firmSettings.emailNotificationsEnabled ? 'Email Notifications: ON' : 'Email Notifications: OFF'}
        </button>
      </header>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl border shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center text-2xl shadow-inner"><i className="fas fa-clock"></i></div>
          <div><p className="text-[10px] font-black uppercase text-slate-400">Review</p><p className="text-2xl font-black text-slate-900">{pendingLeads.length}</p></div>
        </div>
        <div className="bg-white p-6 rounded-2xl border shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center text-2xl shadow-inner"><i className="fas fa-fire"></i></div>
          <div><p className="text-[10px] font-black uppercase text-slate-400">High Score</p><p className="text-2xl font-black text-slate-900">{leads.filter(l => l.score >= 70).length}</p></div>
        </div>
        <div className="bg-white p-6 rounded-2xl border shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-2xl shadow-inner"><i className="fas fa-microphone"></i></div>
          <div><p className="text-[10px] font-black uppercase text-slate-400">Voicemails</p><p className="text-2xl font-black text-slate-900">{voicemails.length}</p></div>
        </div>
        <div className="bg-white p-6 rounded-2xl border shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center text-2xl shadow-inner"><i className="fas fa-bolt"></i></div>
          <div><p className="text-[10px] font-black uppercase text-slate-400">Total Leads</p><p className="text-2xl font-black text-slate-900">{leads.length}</p></div>
        </div>
      </div>

      {/* Main Leads Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <h3 className="font-black text-slate-900 uppercase text-xs tracking-[0.2em]">Active Leads</h3>
          <div className="relative w-64">
            <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 text-xs"></i>
            <input type="text" placeholder="Search..." value={filter} onChange={(e) => setFilter(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-white border rounded-xl outline-none focus:border-blue-500 text-xs font-bold" />
          </div>
        </div>
        <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b">
              <tr className="text-[10px] font-black uppercase text-slate-400">
                <th className="px-6 py-4">Client</th>
                <th className="px-6 py-4 hidden md:table-cell">Type</th>
                <th className="px-6 py-4">Score</th>
                <th className="px-6 py-4 hidden lg:table-cell">Insight</th>
                <th className="px-6 py-4 text-right">Net</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pendingLeads.map(lead => <LeadRow key={lead.id} lead={lead} />)}
              {processedLeads.map(lead => <LeadRow key={lead.id} lead={lead} />)}
            </tbody>
          </table>
          {leads.length === 0 && (
            <div className="p-12 text-center text-slate-400 space-y-4">
              <i className="fas fa-inbox text-4xl opacity-20"></i>
              <p className="font-bold">No leads yet.</p>
            </div>
          )}
        </div>
      </div>

      {/* Missed Calls & Voicemails Section */}
      <div className="space-y-4">
        <h3 className="font-black text-slate-900 uppercase text-xs tracking-[0.2em] px-2">Missed Calls & Voicemails</h3>
        <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b">
              <tr className="text-[10px] font-black uppercase text-slate-400">
                <th className="px-6 py-4">Caller</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Playback</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {voicemails.map((vm) => (
                <tr key={vm.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-900">{vm.callerId}</div>
                    <div className="text-xs text-slate-400">{new Date(vm.timestamp).toLocaleString()}</div>
                  </td>
                  <td className="px-6 py-4">
                    {vm.smsSent && (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-blue-50 text-blue-600 border border-blue-100">
                        <i className="fas fa-shield-alt"></i> Safety Net Activated
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <audio 
                      src={vm.recordingUrl} 
                      controls 
                      className="h-8 max-w-[240px]" 
                      style={{ filter: 'grayscale(1) contrast(0.8)' }}
                    />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => deleteVm(vm.id)}
                      className="w-8 h-8 text-slate-300 hover:text-red-500 transition-colors"
                    >
                      <i className="fas fa-trash-alt"></i>
                    </button>
                  </td>
                </tr>
              ))}
              {voicemails.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-12 text-center text-slate-400">
                    <div className="space-y-2">
                      <i className="fas fa-phone-slash text-2xl opacity-20"></i>
                      <p className="text-sm font-bold">No missed calls or voicemails recorded.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
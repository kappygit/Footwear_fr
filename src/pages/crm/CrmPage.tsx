import React, { useEffect, useState } from 'react';
import {
  Users,
  MessageSquare,
  ArrowRight,
  CheckCircle2,
  Calendar,
  Plus,
  PhoneCall,
  X,
  Building2,
  MapPin,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { apiClient } from '../../api/client';
import { useToast } from '../../context/ToastContext';

const DEFAULT_SOURCES = [
  { name: 'WhatsApp', source_name: 'WhatsApp' },
  { name: 'Trade Fair', source_name: 'Trade Fair' },
  { name: 'Direct Visit', source_name: 'Direct Visit' },
  { name: 'Referral', source_name: 'Referral' },
  { name: 'Cold Call', source_name: 'Cold Call' },
];

const DEFAULT_STAGES = [
  { name: 'New Lead', stage_name: 'New Lead' },
  { name: 'Contacted', stage_name: 'Contacted' },
  { name: 'Interested', stage_name: 'Interested' },
  { name: 'Sample Sent', stage_name: 'Sample Sent' },
  { name: 'Meeting Done', stage_name: 'Meeting Done' },
  { name: 'Quotation Sent', stage_name: 'Quotation Sent' },
  { name: 'Negotiation', stage_name: 'Negotiation' },
  { name: 'Won', stage_name: 'Won' },
  { name: 'Lost', stage_name: 'Lost' },
];

export const CrmPage: React.FC = () => {
  const { showToast } = useToast();
  const [leads, setLeads] = useState<any[]>([]);
  const [sources, setSources] = useState<any[]>(DEFAULT_SOURCES);
  const [stages, setStages] = useState<any[]>(DEFAULT_STAGES);
  const [loading, setLoading] = useState(true);

  // Modal States
  const [isNewLeadOpen, setIsNewLeadOpen] = useState(false);
  const [isFollowUpOpen, setIsFollowUpOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // New Lead Form
  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [mobile, setMobile] = useState('');
  const [city, setCity] = useState('');
  const [leadSource, setLeadSource] = useState('WhatsApp');
  const [estimatedPairs, setEstimatedPairs] = useState('300');
  const [notes, setNotes] = useState('');

  // Follow-up Form
  const [fuType, setFuType] = useState('Call');
  const [fuSpokeWith, setFuSpokeWith] = useState('');
  const [fuStage, setFuStage] = useState('Contacted');
  const [fuNextDate, setFuNextDate] = useState('');
  const [fuNotes, setFuNotes] = useState('');

  const fetchCrmData = async () => {
    setLoading(true);
    try {
      const [leadsRes, sourcesRes, stagesRes] = await Promise.allSettled([
        apiClient.get(
          '/api/resource/Footwear Lead?fields=["name","company_name","contact_person","mobile","city","lead_source","stage","estimated_monthly_pairs","next_follow_up_date","reminder_status","converted_distributor","whatsapp_message_preview"]&limit_page_length=50&order_by=creation desc'
        ),
        apiClient.get('/api/resource/Lead Source?fields=["name","source_name"]&limit_page_length=20'),
        apiClient.get('/api/resource/Sales Pipeline Stage?fields=["name","stage_name","order"]&limit_page_length=20&order_by=order asc'),
      ]);

      if (leadsRes.status === 'fulfilled') setLeads(leadsRes.value.data.data || []);
      if (sourcesRes.status === 'fulfilled' && sourcesRes.value.data.data?.length > 0) {
        setSources(sourcesRes.value.data.data);
      }
      if (stagesRes.status === 'fulfilled' && stagesRes.value.data.data?.length > 0) {
        setStages(stagesRes.value.data.data);
      }
    } catch (err) {
      console.error('Failed to load CRM data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCrmData();
  }, []);

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiClient.post('/api/resource/Footwear Lead', {
        company_name: companyName,
        contact_person: contactPerson,
        mobile: mobile,
        city: city,
        lead_source: leadSource,
        estimated_monthly_pairs: parseInt(estimatedPairs, 10) || 0,
        initial_notes: notes,
        stage: 'New Lead',
      });

      showToast(`Lead for ${companyName} created!`, 'success', 'Lead Added');
      setIsNewLeadOpen(false);
      setCompanyName('');
      setContactPerson('');
      setMobile('');
      setCity('');
      fetchCrmData();
    } catch (err: any) {
      console.error('Failed to create lead:', err);
      showToast(err.userMessage || 'Failed to create lead.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenFollowUp = (lead: any) => {
    setSelectedLead(lead);
    setFuSpokeWith(lead.contact_person || '');
    setFuStage(lead.stage || 'Contacted');
    setFuNextDate(lead.next_follow_up_date || '');
    setFuNotes('');
    setIsFollowUpOpen(true);
  };

  const handleSaveFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead) return;

    setSubmitting(true);
    try {
      const todayDate = new Date().toISOString().split('T')[0];
      await apiClient.post('/api/resource/Lead Follow Up', {
        lead: selectedLead.name,
        interaction_type: fuType,
        interaction_date: todayDate,
        spoke_with: fuSpokeWith,
        notes: fuNotes,
        advanced_stage_to: fuStage,
        next_follow_up_date: fuNextDate || undefined,
      });

      showToast(`Follow-up logged for ${selectedLead.company_name}!`, 'success', 'Interaction Recorded');
      setIsFollowUpOpen(false);
      fetchCrmData();
    } catch (err: any) {
      console.error('Failed to save follow-up:', err);
      showToast(err.userMessage || 'Failed to record follow-up.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConvert = async (leadName: string) => {
    try {
      setLoading(true);
      const res = await apiClient.post('/api/method/mahi.crm_engine.convert_lead_to_distributor', {
        lead_name: leadName,
      });
      showToast(
        `Lead successfully converted to Distributor: ${res.data.message.distributor_name}`,
        'success',
        'Lead Converted!'
      );
      fetchCrmData();
    } catch (err: any) {
      console.error('Conversion failed:', err);
      showToast(err.userMessage || 'Conversion failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const totalDemand = leads.reduce((acc, curr) => acc + (curr.estimated_monthly_pairs || 0), 0);
  const activeLeadsCount = leads.filter((l) => l.stage !== 'Won' && l.stage !== 'Lost').length;
  const wonCount = leads.filter((l) => l.stage === 'Won' || l.converted_distributor).length;

  return (
    <div className="space-y-6 max-w-[1550px] mx-auto">
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold text-slate-900 tracking-tight leading-tight">
            CRM & Retailer Pipeline
          </h1>
          <p className="text-sm text-slate-500 font-normal mt-1">
            Track shoe store leads, schedule follow-ups, and convert prospects to active distributors.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsNewLeadOpen(true)}
            className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Lead</span>
          </button>

          <button
            onClick={fetchCrmData}
            disabled={loading}
            className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-600' : 'text-slate-500'}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* 2. Pipeline Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-slate-300 transition-all duration-150">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Active Pipeline Leads
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-[32px] font-semibold text-slate-900 tracking-tight tabular-nums">
              {activeLeadsCount}
            </span>
            <span className="text-xs text-slate-400 font-medium ml-2">Open Opportunities</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-slate-300 transition-all duration-150">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Estimated Monthly Pairs
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-[32px] font-semibold text-slate-900 tracking-tight tabular-nums">
              {totalDemand.toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-slate-400 font-medium ml-2">Pairs / Month</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-slate-300 transition-all duration-150">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Distributor Conversions
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-[32px] font-semibold text-slate-900 tracking-tight tabular-nums">
              {wonCount}
            </span>
            <span className="text-xs text-slate-400 font-medium ml-2">Onboarded as Partners</span>
          </div>
        </div>
      </div>

      {/* 3. Leads Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Prospect Accounts & Follow-up Log ({leads.length})
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            1-Click convert into Wholesale Distributor master
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                <th className="py-3.5 px-6 font-semibold">Firm / Store Name</th>
                <th className="py-3.5 px-6 font-semibold">Contact Person</th>
                <th className="py-3.5 px-6 font-semibold">Market / City</th>
                <th className="py-3.5 px-6 font-semibold">Source</th>
                <th className="py-3.5 px-6 font-semibold">Stage</th>
                <th className="py-3.5 px-6 font-semibold text-right">Est. Demand</th>
                <th className="py-3.5 px-6 font-semibold">Next Follow-up</th>
                <th className="py-3.5 px-6 font-semibold text-center">Reminder</th>
                <th className="py-3.5 px-6 font-semibold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    Loading CRM leads...
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    No leads registered yet. Click "Add New Lead" to begin building your retailer network.
                  </td>
                </tr>
              ) : (
                leads.map((l) => (
                  <tr key={l.name} className="hover:bg-slate-50/80 transition-colors duration-150">
                    <td className="py-3.5 px-6 font-semibold text-slate-900">
                      {l.company_name}
                    </td>
                    <td className="py-3.5 px-6 text-slate-700">
                      <div>{l.contact_person || '—'}</div>
                      <span className="block text-[11px] text-slate-400 font-mono">
                        {l.mobile}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-slate-600">
                      {l.city || '—'}
                    </td>
                    <td className="py-3.5 px-6">
                      <span className="bg-slate-100 px-2.5 py-0.5 rounded-full text-[11px] font-medium text-slate-700 border border-slate-200">
                        {l.lead_source}
                      </span>
                    </td>
                    <td className="py-3.5 px-6">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                        l.stage === 'Won'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200/60'
                          : l.stage === 'Lost'
                          ? 'bg-rose-50 text-rose-700 border-rose-200/60'
                          : 'bg-indigo-50 text-indigo-700 border-indigo-200/60'
                      }`}>
                        {l.stage}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right font-semibold text-slate-900 tabular-nums">
                      {l.estimated_monthly_pairs ? `${l.estimated_monthly_pairs} prs` : '—'}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600">
                      {l.next_follow_up_date ? (
                        <span className="flex items-center gap-1.5 font-medium text-slate-700 tabular-nums">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {l.next_follow_up_date}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-3.5 px-6 text-center">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                        l.reminder_status === 'Overdue'
                          ? 'bg-rose-50 text-rose-700 border-rose-200/60'
                          : l.reminder_status === 'Due Today'
                          ? 'bg-amber-50 text-amber-700 border-amber-200/60'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}>
                        {l.reminder_status || 'Scheduled'}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleOpenFollowUp(l)}
                          title="Log Follow-up Interaction"
                          className="w-8 h-8 rounded-[8px] bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 flex items-center justify-center transition-all shadow-[0_1px_2px_rgba(0,0,0,0.04)] cursor-pointer"
                        >
                          <PhoneCall className="w-3.5 h-3.5 text-slate-600" />
                        </button>

                        {l.mobile && (
                          <a
                            href={`https://api.whatsapp.com/send?phone=91${l.mobile.replace(/\D/g, '')}&text=${encodeURIComponent(`Hello ${l.contact_person || l.company_name}, Greetings from Karishma Footwear! We are pleased to share our wholesale catalog.`)}`}
                            target="_blank"
                            rel="noreferrer"
                            title="Chat on WhatsApp"
                            className="w-8 h-8 rounded-[8px] bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center justify-center transition-all"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </a>
                        )}

                        {!l.converted_distributor && l.stage !== 'Won' ? (
                          <button
                            onClick={() => handleConvert(l.name)}
                            title="Convert to Registered Distributor"
                            className="h-8 px-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-[8px] text-[11px] font-medium flex items-center gap-1 transition-all cursor-pointer"
                          >
                            <span>Convert</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-medium text-[11px] bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/60">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Converted
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: NEW LEAD */}
      {isNewLeadOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[10px] bg-indigo-50 text-indigo-700 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-sm">Register Footwear Prospect / Lead</h3>
                  <p className="text-[11px] text-slate-500">Track retailer inquiry or field lead</p>
                </div>
              </div>
              <button
                onClick={() => setIsNewLeadOpen(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateLead} className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Shop / Firm / Company Name *
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Balaji Footwear Emporium"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full h-10 pl-9 pr-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Contact Person
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Mukesh Bhai"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 9825012345"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 font-mono shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    City / Market
                  </label>
                  <div className="relative">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder="e.g. Ahmedabad, Surat"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full h-10 pl-9 pr-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Lead Source
                  </label>
                  <select
                    value={leadSource}
                    onChange={(e) => setLeadSource(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                  >
                    {sources.map((s) => (
                      <option key={s.name} value={s.source_name}>
                        {s.source_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Estimated Monthly Demand (Pairs)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 500"
                  value={estimatedPairs}
                  onChange={(e) => setEstimatedPairs(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Initial Notes / Requirements
                </label>
                <textarea
                  rows={2}
                  placeholder="Interested in casual sandal sets of 6..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewLeadOpen(false)}
                  className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium transition-all duration-150 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Creating...' : 'Save Lead'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: LOG FOLLOW-UP */}
      {isFollowUpOpen && selectedLead && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div>
                <h3 className="font-semibold text-slate-900 text-sm">Log Follow-up</h3>
                <p className="text-xs text-slate-500">{selectedLead.company_name}</p>
              </div>
              <button
                onClick={() => setIsFollowUpOpen(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveFollowUp} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Channel / Type
                  </label>
                  <select
                    value={fuType}
                    onChange={(e) => setFuType(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                  >
                    <option value="Call">Phone Call</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Meeting / Visit">Store Visit / Meeting</option>
                    <option value="Sample Sent">Sample Sent</option>
                    <option value="Email">Email</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Spoke With
                  </label>
                  <input
                    type="text"
                    value={fuSpokeWith}
                    onChange={(e) => setFuSpokeWith(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Advance Stage To
                  </label>
                  <select
                    value={fuStage}
                    onChange={(e) => setFuStage(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                  >
                    {stages.map((stg) => (
                      <option key={stg.name} value={stg.stage_name}>
                        {stg.stage_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Next Follow-up Date
                  </label>
                  <input
                    type="date"
                    value={fuNextDate}
                    onChange={(e) => setFuNextDate(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Discussion Notes *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Discussed wholesale margin, sent sample set..."
                  value={fuNotes}
                  onChange={(e) => setFuNotes(e.target.value)}
                  className="w-full p-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsFollowUpOpen(false)}
                  className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium transition-all duration-150 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Saving...' : 'Save Follow-up'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

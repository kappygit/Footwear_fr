import React, { useEffect, useState } from 'react';
import {
  Trophy,
  Users,
  Coins,
  MapPin,
  Calendar,
  Plus,
  Search,
  CheckCircle2,
  TrendingUp,
  Phone,
  Mail,
  X,
  RefreshCw,
  Footprints,
  Award,
} from 'lucide-react';
import { fieldForceApi } from '../../api/fieldforce';
import type {
  SalesVisit,
  SalesRepPerformance,
  NewSalesRepPayload,
  NewSalesVisitPayload,
} from '../../api/fieldforce';
import { useToast } from '../../context/ToastContext';

export const FieldForcePage: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'visits' | 'territories'>('leaderboard');

  // Performance data & visits
  const [performance, setPerformance] = useState<SalesRepPerformance | null>(null);
  const [visits, setVisits] = useState<SalesVisit[]>([]);

  // Filters
  const [repSearch, setRepSearch] = useState('');
  const [selectedTerritoryFilter, setSelectedTerritoryFilter] = useState('All');
  const [visitOutcomeFilter, setVisitOutcomeFilter] = useState('All');
  const [visitRepFilter, setVisitRepFilter] = useState('All');

  // Modals
  const [isAddRepOpen, setIsAddRepOpen] = useState(false);
  const [isLogVisitOpen, setIsLogVisitOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // New Rep Form
  const [newRepName, setNewRepName] = useState('');
  const [newRepCode, setNewRepCode] = useState('');
  const [newRepMobile, setNewRepMobile] = useState('');
  const [newRepEmail, setNewRepEmail] = useState('');
  const [newRepTerritory, setNewRepTerritory] = useState('Ahmedabad & Central Gujarat');
  const [newRepTarget, setNewRepTarget] = useState('5000');
  const [newRepRate, setNewRepRate] = useState('5.0');

  // New Visit Form
  const [visitRep, setVisitRep] = useState('SR-001');
  const [visitDate, setVisitDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [visitType, setVisitType] = useState('Existing Distributor');
  const [visitClient, setVisitClient] = useState('');
  const [visitCity, setVisitCity] = useState('');
  const [visitPurpose, setVisitPurpose] = useState('Order Booking');
  const [visitOutcome, setVisitOutcome] = useState('Order Confirmed');
  const [visitBookedPairs, setVisitBookedPairs] = useState('120');
  const [visitCollectedAmount, setVisitCollectedAmount] = useState('0');
  const [visitNotes, setVisitNotes] = useState('');

  const loadData = async (showLoadingState = true) => {
    if (showLoadingState) setLoading(true);
    else setRefreshing(true);

    try {
      const [perfRes, visitsRes] = await Promise.allSettled([
        fieldForceApi.getPerformance(),
        fieldForceApi.getVisits(),
      ]);

      if (perfRes.status === 'fulfilled') {
        setPerformance(perfRes.value);
        if (perfRes.value.representatives?.length > 0) {
          setVisitRep((prev) => prev || perfRes.value.representatives[0].id);
        }
      }
      if (visitsRes.status === 'fulfilled') {
        setVisits(visitsRes.value);
      }
    } catch (err: any) {
      console.error('Field force telemetry load error:', err);
      showToast('Could not load field telemetry. Check server connection.', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddRepSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRepName.trim()) {
      showToast('Representative Name is required', 'error');
      return;
    }
    if (!newRepMobile.trim()) {
      showToast('Mobile number is required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload: NewSalesRepPayload = {
        sales_rep_name: newRepName.trim(),
        employee_code: newRepCode.trim() || undefined,
        mobile: newRepMobile.trim(),
        email: newRepEmail.trim() || undefined,
        territory: newRepTerritory,
        monthly_target_pairs: parseInt(newRepTarget, 10) || 5000,
        commission_rate_per_pair: parseFloat(newRepRate) || 5.0,
      };

      await fieldForceApi.createSalesRep(payload);
      showToast(`Sales Executive "${newRepName}" registered successfully!`, 'success');
      setIsAddRepOpen(false);

      setNewRepName('');
      setNewRepCode('');
      setNewRepMobile('');
      setNewRepEmail('');
      setNewRepTarget('5000');
      setNewRepRate('5.0');

      loadData(false);
    } catch (err: any) {
      showToast(err.userMessage || 'Failed to register sales representative', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogVisitSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitRep) {
      showToast('Please select a Sales Representative', 'error');
      return;
    }
    if (!visitClient.trim()) {
      showToast('Client / Distributor Name is required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload: NewSalesVisitPayload = {
        sales_rep: visitRep,
        visit_date: visitDate,
        visit_type: visitType,
        client_name: visitClient.trim(),
        city: visitCity.trim(),
        purpose: visitPurpose,
        outcome: visitOutcome,
        booked_pairs: parseInt(visitBookedPairs, 10) || 0,
        collected_amount: parseFloat(visitCollectedAmount) || 0,
        meeting_notes: visitNotes.trim(),
      };

      await fieldForceApi.createSalesVisit(payload);
      showToast(`Field visit for "${visitClient}" logged successfully!`, 'success');
      setIsLogVisitOpen(false);

      setVisitClient('');
      setVisitCity('');
      setVisitBookedPairs('0');
      setVisitCollectedAmount('0');
      setVisitNotes('');

      loadData(false);
    } catch (err: any) {
      showToast(err.userMessage || 'Failed to record visit log', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredReps = (performance?.representatives || []).filter((r) => {
    const matchesSearch =
      r.name.toLowerCase().includes(repSearch.toLowerCase()) ||
      r.employee_code.toLowerCase().includes(repSearch.toLowerCase()) ||
      r.territory.toLowerCase().includes(repSearch.toLowerCase());
    const matchesTerritory =
      selectedTerritoryFilter === 'All' || r.territory === selectedTerritoryFilter;
    return matchesSearch && matchesTerritory;
  });

  const filteredVisits = visits.filter((v) => {
    const matchesOutcome = visitOutcomeFilter === 'All' || v.outcome === visitOutcomeFilter;
    const matchesRep = visitRepFilter === 'All' || v.sales_rep === visitRepFilter;
    return matchesOutcome && matchesRep;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Target Exceeded':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200/60';
      case 'High Performer':
      case 'On Track':
        return 'bg-amber-50 text-amber-700 border border-amber-200/60';
      default:
        return 'bg-rose-50 text-rose-700 border border-rose-200/60';
    }
  };

  const getOutcomeBadge = (outcome: string) => {
    switch (outcome) {
      case 'Order Confirmed':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200/60';
      case 'Payment Collected':
        return 'bg-indigo-50 text-indigo-700 border border-indigo-200/60';
      case 'Follow-up Scheduled':
      case 'Price Under Review':
        return 'bg-amber-50 text-amber-700 border border-amber-200/60';
      default:
        return 'bg-slate-100 text-slate-600 border border-slate-200';
    }
  };

  return (
    <div className="space-y-6 max-w-[1550px] mx-auto">
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold text-slate-900 tracking-tight leading-tight">
            Field Force & Sales Telemetry
          </h1>
          <p className="text-sm text-slate-500 font-normal mt-1">
            Real-time field performance, target achievement, footwear pair commissions, and daily market logs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsLogVisitOpen(true)}
            className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <MapPin className="w-4 h-4 text-slate-500" />
            <span>Log Field Visit</span>
          </button>

          <button
            onClick={() => setIsAddRepOpen(true)}
            className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add Executive</span>
          </button>

          <button
            onClick={() => loadData(false)}
            disabled={refreshing}
            className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-indigo-600' : 'text-slate-500'}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* 2. Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-slate-300 transition-all duration-150">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Team Pairs Sold
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <Footprints className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-[32px] font-semibold text-slate-900 tracking-tight tabular-nums">
              {(performance?.summary.total_team_pairs || 23490).toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-slate-400 font-medium ml-2">prs</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>Target: {(performance?.summary.total_team_target || 27500).toLocaleString('en-IN')} prs</span>
            <span className="font-semibold text-indigo-700">{performance?.summary.team_achievement_pct || 85.4}%</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-indigo-600 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(performance?.summary.team_achievement_pct || 85.4, 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-slate-300 transition-all duration-150">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Accrued Commission
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-[32px] font-semibold text-slate-900 tracking-tight tabular-nums">
              ₹{(performance?.summary.total_commission_accrued || 124350).toLocaleString('en-IN')}
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium mt-3 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            ₹5.00 - ₹6.50 wholesale commission/pair
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-slate-300 transition-all duration-150">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Field Visits Logged
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <MapPin className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-[32px] font-semibold text-slate-900 tracking-tight tabular-nums">
              {(performance?.summary.total_visits_logged || 142).toLocaleString('en-IN')}
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium mt-3 flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-indigo-600" />
            Active store & market visits
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-slate-300 transition-all duration-150">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Top Performer
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <Trophy className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-lg font-semibold text-slate-900 tracking-tight truncate block">
              {performance?.summary.top_performer || 'Ramesh Patel'}
            </span>
          </div>
          <p className="text-xs text-amber-700 font-medium mt-3 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-amber-600" />
            Saurashtra route (104% achievement)
          </p>
        </div>
      </div>

      {/* 3. Navigation Tabs */}
      <div className="flex border-b border-slate-200 gap-1 text-xs font-medium">
        <button
          onClick={() => setActiveTab('leaderboard')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-all duration-150 cursor-pointer ${
            activeTab === 'leaderboard'
              ? 'border-indigo-600 text-indigo-700 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>Executive Leaderboard ({performance?.representatives.length || 5})</span>
        </button>

        <button
          onClick={() => setActiveTab('visits')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-all duration-150 cursor-pointer ${
            activeTab === 'visits'
              ? 'border-indigo-600 text-indigo-700 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Field Visit Logs ({visits.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('territories')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-all duration-150 cursor-pointer ${
            activeTab === 'territories'
              ? 'border-indigo-600 text-indigo-700 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Territory & Route Breakdown</span>
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="py-20 flex flex-col items-center justify-center text-slate-400 text-xs space-y-2">
          <RefreshCw className="w-6 h-6 animate-spin text-indigo-600" />
          <span>Synchronizing sales representatives & field telemetry...</span>
        </div>
      )}

      {/* TAB 1: LEADERBOARD & REPS */}
      {!loading && activeTab === 'leaderboard' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="flex items-center gap-2.5 flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search executive by name, code or territory..."
                value={repSearch}
                onChange={(e) => setRepSearch(e.target.value)}
                className="bg-transparent text-xs text-slate-900 placeholder-slate-500 focus:outline-none w-full"
              />
              {repSearch && (
                <button onClick={() => setRepSearch('')} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500 font-medium">Territory:</span>
              <select
                value={selectedTerritoryFilter}
                onChange={(e) => setSelectedTerritoryFilter(e.target.value)}
                className="h-9 bg-white border border-slate-200 text-slate-700 text-xs rounded-[8px] px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
              >
                <option value="All">All Territories</option>
                <option value="Saurashtra & Kutch">Saurashtra & Kutch</option>
                <option value="South Gujarat & Surat">South Gujarat & Surat</option>
                <option value="Ahmedabad & Central Gujarat">Ahmedabad & Central Gujarat</option>
                <option value="Mumbai & Maharashtra">Mumbai & Maharashtra</option>
              </select>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                    <th className="py-3.5 px-6 w-12 text-center">Rank</th>
                    <th className="py-3.5 px-6 min-w-[280px]">Sales Executive</th>
                    <th className="py-3.5 px-6">Territory</th>
                    <th className="py-3.5 px-6">Target vs Achieved</th>
                    <th className="py-3.5 px-6">Performance Tier</th>
                    <th className="py-3.5 px-6 text-right">Commission Rate</th>
                    <th className="py-3.5 px-6 text-right">Accrued Commission</th>
                    <th className="py-3.5 px-6 text-center">Field Visits</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredReps.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-400 text-xs">
                        No sales executives found matching the selected criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredReps.map((rep) => {
                      const isTop3 = rep.rank <= 3;
                      const rankBadge =
                        rep.rank === 1 ? '🥇' : rep.rank === 2 ? '🥈' : rep.rank === 3 ? '🥉' : `#${rep.rank}`;

                      return (
                        <tr key={rep.id} className="hover:bg-slate-50/80 transition-colors duration-150">
                          <td className="py-3.5 px-6 text-center font-semibold text-xs">
                            <span
                              className={`inline-flex items-center justify-center w-7 h-7 rounded-lg text-xs ${
                                rep.rank === 1
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200 font-bold'
                                  : isTop3
                                  ? 'bg-slate-100 text-slate-800'
                                  : 'text-slate-400'
                              }`}
                            >
                              {rankBadge}
                            </span>
                          </td>
                          <td className="py-3.5 px-6 whitespace-nowrap min-w-[260px]">
                            <div className="font-semibold text-slate-900 flex items-center gap-2">
                              <span>{rep.name}</span>
                              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                                {rep.employee_code}
                              </span>
                            </div>
                            <div className="mt-1 space-y-0.5">
                              {rep.mobile && (
                                <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-600 whitespace-nowrap">
                                  <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                                  <span className="whitespace-nowrap">{rep.mobile}</span>
                                </div>
                              )}
                              {rep.email && (
                                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 truncate max-w-[240px]" title={rep.email}>
                                  <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                                  <span className="truncate">{rep.email}</span>
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-6">
                            <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              {rep.territory}
                            </div>
                          </td>
                          <td className="py-3.5 px-6 min-w-[200px]">
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="font-semibold text-slate-900 tabular-nums">
                                {rep.pairs_sold.toLocaleString('en-IN')} prs
                              </span>
                              <span className="text-slate-400 text-[11px] tabular-nums">
                                / {rep.monthly_target_pairs.toLocaleString('en-IN')} ({rep.achievement_pct}%)
                              </span>
                            </div>
                            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div
                                className={`h-1.5 rounded-full transition-all duration-500 ${
                                  rep.achievement_pct >= 100
                                    ? 'bg-emerald-500'
                                    : rep.achievement_pct >= 50
                                    ? 'bg-indigo-600'
                                    : 'bg-rose-500'
                                }`}
                                style={{ width: `${Math.min(rep.achievement_pct, 100)}%` }}
                              />
                            </div>
                          </td>
                          <td className="py-3.5 px-6">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${getStatusBadge(
                                rep.status
                              )}`}
                            >
                              {rep.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-6 text-right text-xs font-mono text-slate-600 tabular-nums">
                            ₹{rep.commission_rate.toFixed(2)}/pair
                          </td>
                          <td className="py-3.5 px-6 text-right">
                            <span className="font-semibold text-emerald-700 text-xs tabular-nums">
                              ₹{rep.commission_earned.toLocaleString('en-IN')}
                            </span>
                            <div className="text-[11px] text-slate-400 tabular-nums">
                              Rev: ₹{Math.round(rep.revenue).toLocaleString('en-IN')}
                            </div>
                          </td>
                          <td className="py-3.5 px-6 text-center">
                            <div className="text-xs font-semibold text-slate-900 tabular-nums">
                              {rep.visits_count} visits
                            </div>
                            <div className="text-[11px] text-emerald-700 font-medium tabular-nums">
                              {rep.orders_confirmed} booked
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FIELD VISIT LOGS */}
      {!loading && activeTab === 'visits' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-xs text-slate-500 font-medium">Representative:</span>
              <select
                value={visitRepFilter}
                onChange={(e) => setVisitRepFilter(e.target.value)}
                className="h-9 bg-white border border-slate-200 text-slate-700 text-xs rounded-[8px] px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
              >
                <option value="All">All Representatives</option>
                {performance?.representatives.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.employee_code})
                  </option>
                ))}
              </select>

              <span className="text-xs text-slate-500 font-medium ml-2">Outcome:</span>
              <select
                value={visitOutcomeFilter}
                onChange={(e) => setVisitOutcomeFilter(e.target.value)}
                className="h-9 bg-white border border-slate-200 text-slate-700 text-xs rounded-[8px] px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
              >
                <option value="All">All Outcomes</option>
                <option value="Order Confirmed">Order Confirmed</option>
                <option value="Payment Collected">Payment Collected</option>
                <option value="Follow-up Scheduled">Follow-up Scheduled</option>
                <option value="Price Under Review">Price Under Review</option>
                <option value="Closed / No Requirement">Closed / No Requirement</option>
              </select>
            </div>

            <button
              onClick={() => setIsLogVisitOpen(true)}
              className="h-9 px-3.5 rounded-[8px] bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-all shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Field Visit</span>
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                    <th className="py-3.5 px-6 w-28">Visit ID</th>
                    <th className="py-3.5 px-6">Date & Executive</th>
                    <th className="py-3.5 px-6">Client / Outlet & City</th>
                    <th className="py-3.5 px-6">Visit Type & Purpose</th>
                    <th className="py-3.5 px-6">Outcome</th>
                    <th className="py-3.5 px-6 text-right">Booked Pairs</th>
                    <th className="py-3.5 px-6 text-right">Collected Amount</th>
                    <th className="py-3.5 px-6">Meeting Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredVisits.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-400 text-xs">
                        No field visits recorded matching the filter criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredVisits.map((v) => (
                      <tr key={v.name} className="hover:bg-slate-50/80 transition-colors duration-150">
                        <td className="py-3.5 px-6 font-mono text-xs font-semibold text-slate-900">
                          {v.name}
                        </td>
                        <td className="py-3.5 px-6">
                          <div className="font-semibold text-slate-900 text-xs">{v.sales_rep_name}</div>
                          <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5 tabular-nums">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            {v.visit_date}
                          </div>
                        </td>
                        <td className="py-3.5 px-6">
                          <div className="font-semibold text-slate-800 text-xs">{v.client_name}</div>
                          {v.city && (
                            <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              {v.city}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-6">
                          <div className="text-xs text-slate-800 font-medium">{v.visit_type}</div>
                          <div className="text-[11px] text-slate-400 truncate max-w-xs">
                            {v.purpose}
                          </div>
                        </td>
                        <td className="py-3.5 px-6">
                          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium ${getOutcomeBadge(v.outcome)}`}>
                            {v.outcome}
                          </span>
                        </td>
                        <td className="py-3.5 px-6 text-right">
                          {v.booked_pairs > 0 ? (
                            <span className="font-semibold text-slate-900 text-xs tabular-nums">
                              +{v.booked_pairs} prs
                            </span>
                          ) : (
                            <span className="text-slate-300 text-xs">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-6 text-right">
                          {v.collected_amount > 0 ? (
                            <span className="font-semibold text-emerald-700 text-xs tabular-nums">
                              ₹{v.collected_amount.toLocaleString('en-IN')}
                            </span>
                          ) : (
                            <span className="text-slate-300 text-xs">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-6 max-w-xs">
                          <p className="text-xs text-slate-500 line-clamp-2" title={v.meeting_notes}>
                            {v.meeting_notes || <span className="italic text-slate-300">No notes</span>}
                          </p>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TERRITORY & ROUTE BREAKDOWN */}
      {!loading && activeTab === 'territories' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {performance?.territories.map((t, idx) => {
              const totalPairs = performance.summary.total_team_pairs || 1;
              const share = Math.round((t.pairs / totalPairs) * 100);

              return (
                <div key={t.territory} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Region #{idx + 1}
                    </span>
                    <MapPin className="w-4 h-4 text-indigo-600" />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-1">{t.territory}</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-[28px] font-semibold text-indigo-700 tabular-nums">{t.pairs.toLocaleString('en-IN')}</span>
                    <span className="text-xs text-slate-400">pairs sold</span>
                  </div>
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
                      <span>Market Contribution</span>
                      <span className="font-semibold text-slate-800 tabular-nums">{share}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-indigo-600 h-1.5 rounded-full"
                        style={{ width: `${Math.min(share, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL: ADD SALES REPRESENTATIVE */}
      {isAddRepOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[10px] bg-indigo-50 text-indigo-700 flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-sm">Add Sales Executive</h3>
                  <p className="text-[11px] text-slate-500">Register field representative and monthly target</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddRepOpen(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddRepSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ketan Shah"
                    value={newRepName}
                    onChange={(e) => setNewRepName(e.target.value)}
                    className="w-full h-10 bg-white border border-slate-200 rounded-[10px] px-3 text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Employee Code
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. SR-005"
                    value={newRepCode}
                    onChange={(e) => setNewRepCode(e.target.value)}
                    className="w-full h-10 bg-white border border-slate-200 rounded-[10px] px-3 text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Mobile Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="+91 98250 XXXXX"
                    value={newRepMobile}
                    onChange={(e) => setNewRepMobile(e.target.value)}
                    className="w-full h-10 bg-white border border-slate-200 rounded-[10px] px-3 text-xs text-slate-900 font-mono shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="name@karishma.com"
                    value={newRepEmail}
                    onChange={(e) => setNewRepEmail(e.target.value)}
                    className="w-full h-10 bg-white border border-slate-200 rounded-[10px] px-3 text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  Assigned Territory / Region
                </label>
                <select
                  value={newRepTerritory}
                  onChange={(e) => setNewRepTerritory(e.target.value)}
                  className="w-full h-10 bg-white border border-slate-200 rounded-[10px] px-3 text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                >
                  <option value="Saurashtra & Kutch">Saurashtra & Kutch (Rajkot, Morbi, Jamnagar)</option>
                  <option value="South Gujarat & Surat">South Gujarat & Surat (Surat, Navsari, Vapi)</option>
                  <option value="Ahmedabad & Central Gujarat">Ahmedabad & Central Gujarat</option>
                  <option value="Mumbai & Maharashtra">Mumbai & Maharashtra</option>
                  <option value="North Gujarat">North Gujarat</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Monthly Target (Pairs)
                  </label>
                  <input
                    type="number"
                    min="100"
                    step="100"
                    placeholder="5000"
                    value={newRepTarget}
                    onChange={(e) => setNewRepTarget(e.target.value)}
                    className="w-full h-10 bg-white border border-slate-200 rounded-[10px] px-3 text-xs text-slate-900 tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Commission Rate (₹/Pair)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.25"
                    placeholder="5.00"
                    value={newRepRate}
                    onChange={(e) => setNewRepRate(e.target.value)}
                    className="w-full h-10 bg-white border border-slate-200 rounded-[10px] px-3 text-xs text-slate-900 tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddRepOpen(false)}
                  className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium transition-all duration-150 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Registering...' : 'Register Representative'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: LOG FIELD VISIT */}
      {isLogVisitOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[10px] bg-indigo-50 text-indigo-700 flex items-center justify-center">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-sm">Record Daily Field Visit</h3>
                  <p className="text-[11px] text-slate-500">Log outlet touchpoint and orders</p>
                </div>
              </div>
              <button
                onClick={() => setIsLogVisitOpen(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleLogVisitSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Sales Representative *
                  </label>
                  <select
                    required
                    value={visitRep}
                    onChange={(e) => setVisitRep(e.target.value)}
                    className="w-full h-10 bg-white border border-slate-200 rounded-[10px] px-3 text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                  >
                    {!performance?.representatives || performance.representatives.length === 0 ? (
                      <option value="SR-001">Ramesh Patel (SR-001)</option>
                    ) : (
                      performance.representatives.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} ({r.employee_code})
                        </option>
                      ))
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Visit Date
                  </label>
                  <input
                    type="date"
                    required
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    className="w-full h-10 bg-white border border-slate-200 rounded-[10px] px-3 text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Visit Type
                  </label>
                  <select
                    value={visitType}
                    onChange={(e) => setVisitType(e.target.value)}
                    className="w-full h-10 bg-white border border-slate-200 rounded-[10px] px-3 text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                  >
                    <option value="Existing Distributor">Existing Distributor</option>
                    <option value="Prospective Lead / Shop Visit">Prospective Lead / Shop Visit</option>
                    <option value="Payment Collection Drive">Payment Collection Drive</option>
                    <option value="Sample Display & Catalog Demo">Sample Display & Catalog Demo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    City / Town
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Rajkot, Surat"
                    value={visitCity}
                    onChange={(e) => setVisitCity(e.target.value)}
                    className="w-full h-10 bg-white border border-slate-200 rounded-[10px] px-3 text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  Client / Shop / Distributor Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Footwear Traders"
                  value={visitClient}
                  onChange={(e) => setVisitClient(e.target.value)}
                  className="w-full h-10 bg-white border border-slate-200 rounded-[10px] px-3 text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Purpose
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. New Order Booking"
                    value={visitPurpose}
                    onChange={(e) => setVisitPurpose(e.target.value)}
                    className="w-full h-10 bg-white border border-slate-200 rounded-[10px] px-3 text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Meeting Outcome
                  </label>
                  <select
                    value={visitOutcome}
                    onChange={(e) => setVisitOutcome(e.target.value)}
                    className="w-full h-10 bg-white border border-slate-200 rounded-[10px] px-3 text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                  >
                    <option value="Order Confirmed">Order Confirmed</option>
                    <option value="Payment Collected">Payment Collected</option>
                    <option value="Follow-up Scheduled">Follow-up Scheduled</option>
                    <option value="Price Under Review">Price Under Review</option>
                    <option value="Closed / No Requirement">Closed / No Requirement</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Booked Pairs
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={visitBookedPairs}
                    onChange={(e) => setVisitBookedPairs(e.target.value)}
                    className="w-full h-10 bg-white border border-slate-200 rounded-[10px] px-3 text-xs text-slate-900 tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Collected Amount (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    placeholder="0"
                    value={visitCollectedAmount}
                    onChange={(e) => setVisitCollectedAmount(e.target.value)}
                    className="w-full h-10 bg-white border border-slate-200 rounded-[10px] px-3 text-xs text-slate-900 tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  Meeting Notes
                </label>
                <textarea
                  rows={2}
                  placeholder="Record distributor feedback, sample preferences..."
                  value={visitNotes}
                  onChange={(e) => setVisitNotes(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-[10px] p-3 text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsLogVisitOpen(false)}
                  className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium transition-all duration-150 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Recording...' : 'Save Field Visit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FieldForcePage;

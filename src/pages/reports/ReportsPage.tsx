import React, { useEffect, useState } from 'react';
import {
  ExternalLink,
  Users,
  CreditCard,
  Warehouse,
  Download,
  Search,
  BarChart3,
  RefreshCw,
} from 'lucide-react';
import { apiClient } from '../../api/client';

export const ReportsPage: React.FC = () => {
  const [activeReport, setActiveReport] = useState<'outstanding' | 'stock' | 'crm'>('outstanding');
  const [loading, setLoading] = useState(true);

  // Report Data States
  const [invoices, setInvoices] = useState<any[]>([]);
  const [stockRecords, setStockRecords] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchReportsData = async () => {
    setLoading(true);
    try {
      const [invRes, stockRes, varRes, leadRes] = await Promise.all([
        apiClient.get(
          '/api/resource/Sales Invoice?fields=["name","invoice_date","due_date","distributor","distributor_name","total_pairs","grand_total","paid_amount","outstanding_amount","days_overdue","reminder_status"]&filters=[["docstatus","=",1],["outstanding_amount",">",0]]&limit_page_length=100&order_by=due_date asc'
        ),
        apiClient.get(
          '/api/resource/Godown Stock?fields=["name","godown","product_variant","item_code","current_qty","minimum_stock_level"]&filters=[["current_qty",">",0]]&limit_page_length=200&order_by=godown asc'
        ),
        apiClient.get(
          '/api/resource/Product Variant?fields=["name","variant_name","purchase_price","selling_price","color","size"]&limit_page_length=200'
        ),
        apiClient.get(
          '/api/resource/Footwear Lead?fields=["name","company_name","contact_person","mobile","city","lead_source","stage","estimated_monthly_pairs","next_follow_up_date","reminder_status","converted_distributor"]&limit_page_length=100&order_by=creation desc'
        ),
      ]);

      setInvoices(invRes.data.data || []);
      setStockRecords(stockRes.data.data || []);
      setVariants(varRes.data.data || []);
      setLeads(leadRes.data.data || []);
    } catch (err) {
      console.error('Failed to load reports data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportsData();
  }, []);

  const variantMap = new Map<string, any>();
  variants.forEach((v) => variantMap.set(v.name, v));

  // CSV Export utility
  const exportToCsv = (filename: string, rows: any[], headers: string[]) => {
    if (!rows || !rows.length) return;
    const separator = ',';
    const csvContent =
      headers.join(separator) +
      '\n' +
      rows
        .map((row) =>
          headers
            .map((field) => {
              const val = row[field] !== undefined ? String(row[field]) : '';
              return `"${val.replace(/"/g, '""')}"`;
            })
            .join(separator)
        )
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calculations for Outstanding Report
  const filteredInvoices = invoices.filter(
    (inv) =>
      !searchQuery ||
      inv.distributor_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const totalOutstanding = filteredInvoices.reduce(
    (acc, inv) => acc + (Number(inv.outstanding_amount) || 0),
    0
  );
  const overdueCount = filteredInvoices.filter((inv) => (inv.days_overdue || 0) > 0).length;

  // Calculations for Stock Report
  const enrichedStock = stockRecords.map((s) => {
    const v = variantMap.get(s.product_variant);
    const purchaseRate = v?.purchase_price || 350;
    const valuation = (Number(s.current_qty) || 0) * purchaseRate;
    return {
      ...s,
      color: v?.color || 'Standard',
      size: v?.size || '7',
      purchase_price: purchaseRate,
      valuation: valuation,
    };
  });

  const filteredStock = enrichedStock.filter(
    (s) =>
      !searchQuery ||
      s.godown.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.item_code.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const totalStockPairs = filteredStock.reduce((acc, s) => acc + (Number(s.current_qty) || 0), 0);
  const totalValuation = filteredStock.reduce((acc, s) => acc + (Number(s.valuation) || 0), 0);

  // Calculations for CRM Report
  const filteredLeads = leads.filter(
    (l) =>
      !searchQuery ||
      l.company_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.stage?.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const totalEstPairs = filteredLeads.reduce((acc, l) => acc + (Number(l.estimated_monthly_pairs) || 0), 0);
  const convertedCount = filteredLeads.filter((l) => l.converted_distributor).length;

  return (
    <div className="space-y-6 max-w-[1550px] mx-auto">
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold text-slate-900 tracking-tight leading-tight">
            Business Intelligence & Reports Hub
          </h1>
          <p className="text-sm text-slate-500 font-normal mt-1">
            Real-time financial ageing, warehouse stock valuation, and field sales performance.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {activeReport === 'outstanding' && (
            <button
              onClick={() =>
                exportToCsv(
                  'Distributor_Outstanding_Ageing',
                  filteredInvoices,
                  ['name', 'distributor_name', 'invoice_date', 'due_date', 'total_pairs', 'grand_total', 'paid_amount', 'outstanding_amount', 'days_overdue', 'reminder_status']
                )
              }
              className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          )}

          {activeReport === 'stock' && (
            <button
              onClick={() =>
                exportToCsv(
                  'Godown_Stock_Valuation',
                  filteredStock,
                  ['godown', 'item_code', 'product_variant', 'color', 'size', 'current_qty', 'purchase_price', 'valuation', 'minimum_stock_level']
                )
              }
              className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          )}

          {activeReport === 'crm' && (
            <button
              onClick={() =>
                exportToCsv(
                  'Lead_Pipeline_Report',
                  filteredLeads,
                  ['name', 'company_name', 'contact_person', 'mobile', 'city', 'lead_source', 'stage', 'estimated_monthly_pairs', 'next_follow_up_date', 'converted_distributor']
                )
              }
              className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          )}

          <button
            onClick={fetchReportsData}
            disabled={loading}
            className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-600' : 'text-slate-500'}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* 2. Report Switcher Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <button
          onClick={() => {
            setActiveReport('outstanding');
            setSearchQuery('');
          }}
          className={`p-6 rounded-2xl border text-left transition-all duration-150 cursor-pointer flex items-center justify-between shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${
            activeReport === 'outstanding'
              ? 'bg-white border-indigo-600 ring-2 ring-indigo-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${activeReport === 'outstanding' ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-xs text-slate-900">Distributor Outstanding & Ageing</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Unpaid invoices & 55-day alerts</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-slate-900 font-mono">({invoices.length})</span>
        </button>

        <button
          onClick={() => {
            setActiveReport('stock');
            setSearchQuery('');
          }}
          className={`p-6 rounded-2xl border text-left transition-all duration-150 cursor-pointer flex items-center justify-between shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${
            activeReport === 'stock'
              ? 'bg-white border-indigo-600 ring-2 ring-indigo-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${activeReport === 'stock' ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>
              <Warehouse className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-xs text-slate-900">Godown Stock Valuation</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Available pairs & inventory value</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-slate-900 font-mono">({stockRecords.length})</span>
        </button>

        <button
          onClick={() => {
            setActiveReport('crm');
            setSearchQuery('');
          }}
          className={`p-6 rounded-2xl border text-left transition-all duration-150 cursor-pointer flex items-center justify-between shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${
            activeReport === 'crm'
              ? 'bg-white border-indigo-600 ring-2 ring-indigo-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${activeReport === 'crm' ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-xs text-slate-900">Lead Pipeline & Funnel</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Inquiry conversion & monthly pairs</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-slate-900 font-mono">({leads.length})</span>
        </button>
      </div>

      {/* 3. Search Bar + Quick KPIs */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="flex items-center gap-2.5 max-w-sm w-full">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder={`Search ${activeReport === 'outstanding' ? 'distributor or invoice...' : activeReport === 'stock' ? 'godown or SKU...' : 'lead or city...'}`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs text-slate-900 placeholder-slate-500 focus:outline-none"
          />
        </div>

        {activeReport === 'outstanding' && (
          <div className="flex items-center gap-5 text-xs font-medium text-slate-600">
            <span>
              Total Outstanding: <b className="text-rose-700 font-semibold tabular-nums">₹{totalOutstanding.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</b>
            </span>
            <span>
              Overdue Invoices: <b className="text-amber-700 font-semibold tabular-nums">{overdueCount}</b>
            </span>
          </div>
        )}

        {activeReport === 'stock' && (
          <div className="flex items-center gap-5 text-xs font-medium text-slate-600">
            <span>
              Total Pairs: <b className="text-slate-900 font-semibold tabular-nums">{totalStockPairs.toLocaleString('en-IN')} prs</b>
            </span>
            <span>
              Stock Valuation: <b className="text-emerald-700 font-semibold tabular-nums">₹{totalValuation.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</b>
            </span>
          </div>
        )}

        {activeReport === 'crm' && (
          <div className="flex items-center gap-5 text-xs font-medium text-slate-600">
            <span>
              Pipeline Volume: <b className="text-indigo-700 font-semibold tabular-nums">{totalEstPairs.toLocaleString('en-IN')} pairs/mo</b>
            </span>
            <span>
              Partners Converted: <b className="text-emerald-700 font-semibold tabular-nums">{convertedCount}</b>
            </span>
          </div>
        )}
      </div>

      {/* 4. Report Tables */}
      {activeReport === 'outstanding' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                  <th className="py-3.5 px-6 font-semibold">Invoice</th>
                  <th className="py-3.5 px-6 font-semibold">Distributor</th>
                  <th className="py-3.5 px-6 font-semibold">Invoice Date</th>
                  <th className="py-3.5 px-6 font-semibold">Due Date</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Pairs</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Grand Total</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Paid</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Outstanding</th>
                  <th className="py-3.5 px-6 font-semibold text-center">Overdue Days</th>
                  <th className="py-3.5 px-6 font-semibold text-center">Smart Alert</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-slate-400">
                      Loading outstanding report...
                    </td>
                  </tr>
                ) : filteredInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-slate-400">
                      No matching outstanding invoices found.
                    </td>
                  </tr>
                ) : (
                  filteredInvoices.map((inv) => (
                    <tr key={inv.name} className="hover:bg-slate-50/80 transition-colors duration-150">
                      <td className="py-3.5 px-6 font-semibold text-slate-900 font-mono">
                        {inv.name}
                      </td>
                      <td className="py-3.5 px-6 font-medium text-slate-800">
                        {inv.distributor_name}
                      </td>
                      <td className="py-3.5 px-6 text-slate-500 tabular-nums">
                        {inv.invoice_date}
                      </td>
                      <td className="py-3.5 px-6 text-slate-500 tabular-nums font-semibold">
                        {inv.due_date}
                      </td>
                      <td className="py-3.5 px-6 text-right font-medium text-slate-900 tabular-nums">
                        {inv.total_pairs} prs
                      </td>
                      <td className="py-3.5 px-6 text-right font-medium text-slate-900 tabular-nums">
                        ₹{Number(inv.grand_total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3.5 px-6 text-right font-medium text-emerald-700 tabular-nums">
                        ₹{Number(inv.paid_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3.5 px-6 text-right font-semibold text-rose-700 tabular-nums">
                        ₹{Number(inv.outstanding_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3.5 px-6 text-center font-semibold tabular-nums">
                        {inv.days_overdue > 0 ? (
                          <span className="text-rose-700">{inv.days_overdue} days</span>
                        ) : (
                          <span className="text-slate-400 font-normal">On track</span>
                        )}
                      </td>
                      <td className="py-3.5 px-6 text-center">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                            inv.reminder_status === 'Overdue'
                              ? 'bg-rose-50 text-rose-700 border-rose-200/60'
                              : inv.reminder_status === 'Upcoming Due (55 Days)'
                              ? 'bg-amber-50 text-amber-700 border-amber-200/60'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {inv.reminder_status || 'Normal'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeReport === 'stock' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                  <th className="py-3.5 px-6 font-semibold">Godown</th>
                  <th className="py-3.5 px-6 font-semibold">SKU Code</th>
                  <th className="py-3.5 px-6 font-semibold">Product Variant</th>
                  <th className="py-3.5 px-6 font-semibold">Color</th>
                  <th className="py-3.5 px-6 font-semibold text-center">Size</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Available Pairs</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Unit Purchase Rate</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Valuation (INR)</th>
                  <th className="py-3.5 px-6 font-semibold text-center">Min Threshold</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStock.map((s) => (
                  <tr key={s.name} className="hover:bg-slate-50/80 transition-colors duration-150">
                    <td className="py-3.5 px-6 font-semibold text-slate-900">
                      {s.godown}
                    </td>
                    <td className="py-3.5 px-6 font-mono font-medium text-slate-600">
                      {s.item_code}
                    </td>
                    <td className="py-3.5 px-6 text-slate-800 font-medium">
                      {s.product_variant}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600">
                      {s.color}
                    </td>
                    <td className="py-3.5 px-6 text-center font-semibold text-slate-800">
                      {s.size}
                    </td>
                    <td className="py-3.5 px-6 text-right font-semibold text-slate-900 tabular-nums">
                      {Number(s.current_qty).toLocaleString('en-IN')} pairs
                    </td>
                    <td className="py-3.5 px-6 text-right text-slate-600 tabular-nums">
                      ₹{Number(s.purchase_price).toFixed(2)}
                    </td>
                    <td className="py-3.5 px-6 text-right font-semibold text-emerald-700 tabular-nums">
                      ₹{Number(s.valuation).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-6 text-center text-slate-500 font-medium tabular-nums">
                      {s.minimum_stock_level}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeReport === 'crm' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                  <th className="py-3.5 px-6 font-semibold">Lead ID</th>
                  <th className="py-3.5 px-6 font-semibold">Company / Footwear Shop</th>
                  <th className="py-3.5 px-6 font-semibold">Contact</th>
                  <th className="py-3.5 px-6 font-semibold">City</th>
                  <th className="py-3.5 px-6 font-semibold">Source</th>
                  <th className="py-3.5 px-6 font-semibold">Pipeline Stage</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Est. Monthly Pairs</th>
                  <th className="py-3.5 px-6 font-semibold">Next Follow-up</th>
                  <th className="py-3.5 px-6 font-semibold text-center">Converted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLeads.map((l) => (
                  <tr key={l.name} className="hover:bg-slate-50/80 transition-colors duration-150">
                    <td className="py-3.5 px-6 font-mono font-semibold text-slate-900">
                      {l.name}
                    </td>
                    <td className="py-3.5 px-6 font-semibold text-slate-800">
                      {l.company_name}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600">
                      <div>{l.contact_person}</div>
                      <span className="text-[11px] text-slate-400 font-mono">{l.mobile}</span>
                    </td>
                    <td className="py-3.5 px-6 text-slate-600">
                      {l.city}
                    </td>
                    <td className="py-3.5 px-6">
                      <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px] font-medium text-slate-700 border border-slate-200">
                        {l.lead_source}
                      </span>
                    </td>
                    <td className="py-3.5 px-6">
                      <span className="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                        {l.stage}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right font-semibold text-slate-900 tabular-nums">
                      {l.estimated_monthly_pairs ? `${l.estimated_monthly_pairs} prs` : '—'}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600 tabular-nums">
                      {l.next_follow_up_date || 'None'}
                    </td>
                    <td className="py-3.5 px-6 text-center">
                      {l.converted_distributor ? (
                        <span className="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                          {l.converted_distributor}
                        </span>
                      ) : (
                        <span className="text-slate-400 font-medium text-[11px]">In Progress</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Frappe Desk Direct Link Banner */}
      <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-semibold text-xs text-slate-900 uppercase tracking-wider">
              Advanced Frappe Query Reports
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Access underlying MariaDB SQL queries, scheduled email deliveries, and native PDF print formats in Frappe Desk
            </p>
          </div>
        </div>

        <a
          href="http://192.168.29.171:8000/app/query-report/Distributor%20Outstanding%20&%20Ageing%20Report"
          target="_blank"
          rel="noreferrer"
          className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-medium text-xs rounded-[10px] transition-all duration-150 cursor-pointer flex items-center gap-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)] shrink-0"
        >
          <span>Open Query Reports in Desk</span>
          <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
        </a>
      </div>
    </div>
  );
};

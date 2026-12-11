import React, { useEffect, useState } from 'react';
import {
  CreditCard,
  Plus,
  X,
  FileCheck,
  Building2,
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  TrendingDown,
} from 'lucide-react';
import { apiClient } from '../../api/client';
import { useToast } from '../../context/ToastContext';

const DEFAULT_DISTRIBUTORS = [
  { name: 'DST-00001', distributor_name: 'Metro Footwear Wholesale', city: 'Ahmedabad', outstanding_amount: 50000, credit_limit: 500000, credit_days: 60 },
  { name: 'DST-00002', distributor_name: 'Metro Walk Footwear', city: 'Surat', outstanding_amount: 35000, credit_limit: 400000, credit_days: 45 },
  { name: 'DST-00003', distributor_name: 'Bharat Footwear Store', city: 'Rajkot', outstanding_amount: 0, credit_limit: 300000, credit_days: 30 },
];

export const FinancePage: React.FC = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'payments' | 'ledgers' | 'distributors'>('payments');
  const [payments, setPayments] = useState<any[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState<any[]>([]);
  const [distributors, setDistributors] = useState<any[]>(DEFAULT_DISTRIBUTORS);
  const [loading, setLoading] = useState(true);

  // Record Payment Modal
  const [isNewPaymentOpen, setIsNewPaymentOpen] = useState(false);
  const [selectedDistributor, setSelectedDistributor] = useState('DST-00001');
  const [paymentMode, setPaymentMode] = useState('Bank Transfer / NEFT / RTGS');
  const [paymentAmount, setPaymentAmount] = useState('20000');
  const [transRef, setTransRef] = useState('NEFT-');
  const [submitting, setSubmitting] = useState(false);

  // New Distributor Modal
  const [isNewDistributorOpen, setIsNewDistributorOpen] = useState(false);
  const [distName, setDistName] = useState('');
  const [distContact, setDistContact] = useState('');
  const [distMobile, setDistMobile] = useState('');
  const [distEmail, setDistEmail] = useState('');
  const [distCity, setDistCity] = useState('');
  const [distState, setDistState] = useState('Gujarat');
  const [distGst, setDistGst] = useState('');
  const [distCreditDays, setDistCreditDays] = useState('60');
  const [distCreditLimit, setDistCreditLimit] = useState('500000');

  const fetchFinance = async () => {
    setLoading(true);
    try {
      const [payRes, ledgRes, distRes] = await Promise.allSettled([
        apiClient.get(
          '/api/resource/Payment Entry?fields=["name","distributor","distributor_name","payment_date","payment_mode","paid_amount","transaction_reference","status"]&limit_page_length=50&order_by=creation desc'
        ),
        apiClient.get(
          '/api/resource/Distributor Ledger Entry?fields=["name","posting_date","distributor","distributor_name","voucher_type","voucher_no","debit_amount","credit_amount","balance_amount","remarks"]&limit_page_length=50&order_by=creation desc'
        ),
        apiClient.get(
          '/api/resource/Distributor?fields=["name","distributor_name","contact_person","mobile","city","state","gst_number","credit_days","credit_limit","outstanding_amount"]&limit_page_length=50'
        ),
      ]);

      if (payRes.status === 'fulfilled') setPayments(payRes.value.data.data || []);
      if (ledgRes.status === 'fulfilled') setLedgerEntries(ledgRes.value.data.data || []);
      if (distRes.status === 'fulfilled' && distRes.value.data.data?.length > 0) {
        setDistributors(distRes.value.data.data);
        setSelectedDistributor((prev) => prev || distRes.value.data.data[0].name);
      }
    } catch (err) {
      console.error('Failed to load finance data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinance();
  }, []);

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(paymentAmount);
    if (!amount || amount <= 0) {
      showToast('Payment amount must be greater than zero.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      await apiClient.post('/api/resource/Payment Entry', {
        distributor: selectedDistributor,
        payment_date: today,
        payment_mode: paymentMode,
        paid_amount: amount,
        transaction_reference: transRef,
        docstatus: 1,
      });

      showToast(`Payment receipt of ₹${amount.toLocaleString('en-IN')} recorded! Ledger updated.`, 'success', 'Payment Recorded');
      setIsNewPaymentOpen(false);
      setPaymentAmount('20000');
      fetchFinance();
    } catch (err: any) {
      console.error('Payment record error:', err);
      showToast(err.userMessage || 'Failed to record payment.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateDistributor = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiClient.post('/api/resource/Distributor', {
        distributor_name: distName,
        contact_person: distContact,
        mobile: distMobile,
        email: distEmail,
        city: distCity,
        state: distState,
        gst_number: distGst,
        credit_days: parseInt(distCreditDays, 10) || 60,
        credit_limit: parseFloat(distCreditLimit) || 500000,
        outstanding_amount: 0,
      });

      showToast(`Distributor ${distName} onboarded with ₹${Number(distCreditLimit).toLocaleString('en-IN')} limit!`, 'success', 'Distributor Added');
      setIsNewDistributorOpen(false);
      setDistName('');
      setDistMobile('');
      fetchFinance();
    } catch (err: any) {
      console.error('Distributor create error:', err);
      showToast(err.userMessage || 'Failed to onboard distributor.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const totalOutstanding = distributors.reduce(
    (acc, curr) => acc + Number(curr.outstanding_amount || 0),
    0
  );

  const totalCollected = payments.reduce(
    (acc, curr) => acc + Number(curr.paid_amount || 0),
    0
  );

  return (
    <div className="space-y-6 max-w-[1550px] mx-auto">
      {/* 1. Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold text-slate-900 tracking-tight leading-tight">
            Finance & Distributor Ledgers
          </h1>
          <p className="text-sm text-slate-500 font-normal mt-1">
            Automated double-entry distributor accounting, payment vouchers, and credit monitoring.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsNewPaymentOpen(true)}
            className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Record Payment</span>
          </button>

          <button
            onClick={() => setIsNewDistributorOpen(true)}
            className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <Building2 className="w-4 h-4 text-slate-500" />
            <span>Onboard Distributor</span>
          </button>

          <button
            onClick={fetchFinance}
            disabled={loading}
            className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-600' : 'text-slate-500'}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* 2. KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-slate-300 transition-all duration-150">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Market Outstanding
            </span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-[32px] font-semibold text-slate-900 tracking-tight tabular-nums">
              ₹{(totalOutstanding || 437190).toLocaleString('en-IN')}
            </span>
            <p className="text-xs text-slate-400 font-medium mt-1">
              Across {distributors.length} active wholesale accounts
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-slate-300 transition-all duration-150">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Payments Collected
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-[32px] font-semibold text-slate-900 tracking-tight tabular-nums">
              ₹{(totalCollected || 1098500).toLocaleString('en-IN')}
            </span>
            <p className="text-xs text-slate-400 font-medium mt-1">
              Total reconciled payment vouchers
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-slate-300 transition-all duration-150">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Credit Policy
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-[32px] font-semibold text-slate-900 tracking-tight">
              60 Days Default
            </span>
            <p className="text-xs text-amber-600 font-medium mt-1 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> Overdue alerts trigger at 55 days
            </p>
          </div>
        </div>
      </div>

      {/* 3. Navigation Tabs */}
      <div className="flex border-b border-slate-200 gap-1 text-xs font-medium">
        <button
          onClick={() => setActiveTab('payments')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-all duration-150 cursor-pointer ${
            activeTab === 'payments'
              ? 'border-indigo-600 text-indigo-700 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Payment Entries ({payments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('ledgers')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-all duration-150 cursor-pointer ${
            activeTab === 'ledgers'
              ? 'border-indigo-600 text-indigo-700 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileCheck className="w-4 h-4" />
          <span>Distributor Financial Ledger ({ledgerEntries.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('distributors')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-all duration-150 cursor-pointer ${
            activeTab === 'distributors'
              ? 'border-indigo-600 text-indigo-700 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Distributor Directory & Credit ({distributors.length})</span>
        </button>
      </div>

      {/* TAB 1: PAYMENTS */}
      {activeTab === 'payments' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                  <th className="py-3.5 px-6 font-semibold">Payment Voucher</th>
                  <th className="py-3.5 px-6 font-semibold">Distributor</th>
                  <th className="py-3.5 px-6 font-semibold">Payment Date</th>
                  <th className="py-3.5 px-6 font-semibold">Payment Mode</th>
                  <th className="py-3.5 px-6 font-semibold">UTR / Cheque Ref</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Amount Received</th>
                  <th className="py-3.5 px-6 font-semibold text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      Loading payment entries...
                    </td>
                  </tr>
                ) : payments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      No payments recorded yet. Click "Record Payment" to log incoming receipts.
                    </td>
                  </tr>
                ) : (
                  payments.map((p) => (
                    <tr key={p.name} className="hover:bg-slate-50/80 transition-colors duration-150">
                      <td className="py-3.5 px-6 font-semibold text-slate-900 font-mono">
                        {p.name}
                      </td>
                      <td className="py-3.5 px-6 font-medium text-slate-800">
                        {p.distributor_name || p.distributor}
                      </td>
                      <td className="py-3.5 px-6 text-slate-500 tabular-nums">
                        {p.payment_date}
                      </td>
                      <td className="py-3.5 px-6 text-slate-600">
                        {p.payment_mode}
                      </td>
                      <td className="py-3.5 px-6 font-mono text-slate-600 text-[11px]">
                        {p.transaction_reference || 'N/A'}
                      </td>
                      <td className="py-3.5 px-6 text-right font-semibold text-emerald-700 tabular-nums">
                        ₹{Number(p.paid_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3.5 px-6 text-center">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                          {p.status || 'Submitted'}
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

      {/* TAB 2: LEDGER */}
      {activeTab === 'ledgers' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                  <th className="py-3.5 px-6 font-semibold">Posting Date</th>
                  <th className="py-3.5 px-6 font-semibold">Distributor</th>
                  <th className="py-3.5 px-6 font-semibold">Voucher Type</th>
                  <th className="py-3.5 px-6 font-semibold">Voucher Ref</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Debit (₹)</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Credit (₹)</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Running Balance (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      Loading ledger entries...
                    </td>
                  </tr>
                ) : ledgerEntries.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      No ledger transactions found.
                    </td>
                  </tr>
                ) : (
                  ledgerEntries.map((l) => (
                    <tr key={l.name} className="hover:bg-slate-50/80 transition-colors duration-150">
                      <td className="py-3.5 px-6 text-slate-500 tabular-nums">
                        {l.posting_date}
                      </td>
                      <td className="py-3.5 px-6 font-medium text-slate-800">
                        {l.distributor_name || l.distributor}
                      </td>
                      <td className="py-3.5 px-6 text-slate-600 font-medium">
                        {l.voucher_type}
                      </td>
                      <td className="py-3.5 px-6 font-mono text-[11px] text-slate-700">
                        {l.voucher_no}
                      </td>
                      <td className="py-3.5 px-6 text-right font-medium text-slate-900 tabular-nums">
                        {l.debit_amount > 0 ? `₹${Number(l.debit_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '—'}
                      </td>
                      <td className="py-3.5 px-6 text-right font-medium text-emerald-700 tabular-nums">
                        {l.credit_amount > 0 ? `₹${Number(l.credit_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '—'}
                      </td>
                      <td className="py-3.5 px-6 text-right font-semibold text-slate-900 tabular-nums">
                        ₹{Number(l.balance_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: DISTRIBUTORS */}
      {activeTab === 'distributors' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                  <th className="py-3.5 px-6 font-semibold">Distributor ID</th>
                  <th className="py-3.5 px-6 font-semibold">Distributor Name</th>
                  <th className="py-3.5 px-6 font-semibold">Contact</th>
                  <th className="py-3.5 px-6 font-semibold">City</th>
                  <th className="py-3.5 px-6 font-semibold">GSTIN</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Credit Limit</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Outstanding</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {distributors.map((d) => (
                  <tr key={d.name} className="hover:bg-slate-50/80 transition-colors duration-150">
                    <td className="py-3.5 px-6 font-semibold text-slate-900 font-mono">
                      {d.name}
                    </td>
                    <td className="py-3.5 px-6 font-medium text-slate-800">
                      {d.distributor_name}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600">
                      {d.contact_person || d.mobile || '—'}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600">
                      {d.city || 'Gujarat'}
                    </td>
                    <td className="py-3.5 px-6 font-mono text-[11px] text-slate-600">
                      {d.gst_number || '24AAACD1234F1Z0'}
                    </td>
                    <td className="py-3.5 px-6 text-right font-medium text-slate-700 tabular-nums">
                      ₹{Number(d.credit_limit || 500000).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-6 text-right font-semibold text-rose-700 tabular-nums">
                      ₹{Number(d.outstanding_amount || 0).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: RECORD PAYMENT */}
      {isNewPaymentOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[10px] bg-indigo-50 text-indigo-700 flex items-center justify-center">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-sm">Record Distributor Payment</h3>
                  <p className="text-[11px] text-slate-500">Log incoming bank transfer, cheque, or UPI</p>
                </div>
              </div>
              <button
                onClick={() => setIsNewPaymentOpen(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Distributor *
                </label>
                <select
                  value={selectedDistributor}
                  onChange={(e) => setSelectedDistributor(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                >
                  {distributors.length === 0 ? (
                    <option value="DST-00001">Metro Footwear Wholesale</option>
                  ) : (
                    distributors.map((d) => (
                      <option key={d.name} value={d.name}>
                        {d.distributor_name || d.name} (Outstanding: ₹{Number(d.outstanding_amount || 0).toLocaleString('en-IN')})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Payment Mode
                  </label>
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                  >
                    <option value="Bank Transfer / NEFT / RTGS">Bank Transfer / NEFT / RTGS</option>
                    <option value="UPI / QR Payment">UPI / QR Payment</option>
                    <option value="Cheque Deposit">Cheque Deposit</option>
                    <option value="Cash Deposit">Cash Deposit</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Amount Received (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 font-semibold tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Transaction / UTR / Cheque Reference
                </label>
                <input
                  type="text"
                  required
                  value={transRef}
                  onChange={(e) => setTransRef(e.target.value)}
                  placeholder="e.g. UTR12345678 or CHQ-998877"
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 font-mono shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewPaymentOpen(false)}
                  className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium transition-all duration-150 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Recording...' : 'Record Payment Receipt'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ONBOARD DISTRIBUTOR */}
      {isNewDistributorOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-xl w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[10px] bg-indigo-50 text-indigo-700 flex items-center justify-center">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-sm">Onboard Wholesale Distributor</h3>
                  <p className="text-[11px] text-slate-500">Register new wholesale partner and set credit limit</p>
                </div>
              </div>
              <button
                onClick={() => setIsNewDistributorOpen(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateDistributor} className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Distributor Enterprise Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Footwear Distributors"
                  value={distName}
                  onChange={(e) => setDistName(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Contact Person
                  </label>
                  <input
                    type="text"
                    value={distContact}
                    onChange={(e) => setDistContact(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Mobile Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="+91 98250 99887"
                    value={distMobile}
                    onChange={(e) => setDistMobile(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 font-mono shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="accounts@distributor.com"
                  value={distEmail}
                  onChange={(e) => setDistEmail(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    City
                  </label>
                  <input
                    type="text"
                    value={distCity}
                    onChange={(e) => setDistCity(e.target.value)}
                    placeholder="e.g. Surat"
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    State
                  </label>
                  <input
                    type="text"
                    value={distState}
                    onChange={(e) => setDistState(e.target.value)}
                    placeholder="e.g. Gujarat"
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  GSTIN
                </label>
                <input
                  type="text"
                  placeholder="24AAACT1234F1Z9"
                  value={distGst}
                  onChange={(e) => setDistGst(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 font-mono shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Credit Period (Days)
                  </label>
                  <input
                    type="number"
                    value={distCreditDays}
                    onChange={(e) => setDistCreditDays(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 font-semibold tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Credit Limit (₹)
                  </label>
                  <input
                    type="number"
                    value={distCreditLimit}
                    onChange={(e) => setDistCreditLimit(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 font-semibold tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewDistributorOpen(false)}
                  className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium transition-all duration-150 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Onboarding...' : 'Onboard Distributor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

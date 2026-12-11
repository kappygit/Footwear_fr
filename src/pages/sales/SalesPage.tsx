import React, { useEffect, useState } from 'react';
import {
  ReceiptText,
  FileText,
  MessageSquare,
  Plus,
  X,
  Printer,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { apiClient } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { TaxInvoiceModal } from '../../components/common/TaxInvoiceModal';

const DEFAULT_DISTRIBUTORS = [
  { name: 'DST-00001', distributor_name: 'Metro Footwear Wholesale', city: 'Ahmedabad', credit_days: 60, gst_number: '24AAACT1234F1Z9' },
  { name: 'DST-00002', distributor_name: 'Metro Walk Footwear', city: 'Surat', credit_days: 45, gst_number: '24AAACM5678B1Z2' },
  { name: 'DST-00003', distributor_name: 'Bharat Footwear Store', city: 'Rajkot', credit_days: 30, gst_number: '24AAACB9012C1Z8' },
];

const DEFAULT_GODOWNS = [
  { name: 'Main Godown (Central)', godown_name: 'Main Godown (Central)' },
  { name: 'Godown 2 (North)', godown_name: 'Godown 2 (North)' },
  { name: 'Godown 3 (South)', godown_name: 'Godown 3 (South)' },
];

const DEFAULT_VARIANTS = [
  { name: 'KF-101-Black-10', variant_name: 'KF-101 - Black - Size 10', item_code: 'KF-101-Black-10', selling_price: 650 },
  { name: 'KF-101-Black-9', variant_name: 'KF-101 - Black - Size 9', item_code: 'KF-101-Black-9', selling_price: 650 },
  { name: 'KF-101-Tan-8', variant_name: 'KF-101 - Tan - Size 8', item_code: 'KF-101-Tan-8', selling_price: 650 },
  { name: 'KF-101-Brown-8', variant_name: 'KF-101 - Brown - Size 8', item_code: 'KF-101-Brown-8', selling_price: 650 },
];

export const SalesPage: React.FC = () => {
  const { showToast } = useToast();
  const [invoices, setInvoices] = useState<any[]>([]);
  const [quotations, setQuotations] = useState<any[]>([]);
  const [distributors, setDistributors] = useState<any[]>(DEFAULT_DISTRIBUTORS);
  const [variants, setVariants] = useState<any[]>(DEFAULT_VARIANTS);
  const [godowns, setGodowns] = useState<any[]>(DEFAULT_GODOWNS);
  const [setTypes, setSetTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Print Invoice Modal State
  const [selectedInvoiceForPrint, setSelectedInvoiceForPrint] = useState<any | null>(null);

  // New Invoice Modal
  const [isNewInvoiceOpen, setIsNewInvoiceOpen] = useState(false);
  const [selectedDistributor, setSelectedDistributor] = useState(DEFAULT_DISTRIBUTORS[0].name);
  const [selectedGodown, setSelectedGodown] = useState('Main Godown (Central)');
  const [taxType, setTaxType] = useState('Intra-State (CGST + SGST)');
  const [selectedVariant, setSelectedVariant] = useState(DEFAULT_VARIANTS[0].name);
  const [billedPairs, setBilledPairs] = useState('30');
  const [ratePerPair, setRatePerPair] = useState('650');
  const [discountPercent, setDiscountPercent] = useState('0');
  const [submitting, setSubmitting] = useState(false);

  // New Quotation Modal
  const [isNewQuotationOpen, setIsNewQuotationOpen] = useState(false);
  const [qtnDistributor, setQtnDistributor] = useState(DEFAULT_DISTRIBUTORS[0].name);
  const [qtnVariant, setQtnVariant] = useState(DEFAULT_VARIANTS[0].name);
  const [qtnSetsCount, setQtnSetsCount] = useState('10');
  const [qtnSetType, setQtnSetType] = useState('Set of 4');
  const [qtnRate, setQtnRate] = useState('650');
  const [qtnDiscount, setQtnDiscount] = useState('0');
  const [qtnTaxType, setQtnTaxType] = useState('Intra-State (CGST + SGST)');

  const fetchSales = async () => {
    setLoading(true);
    try {
      const [invRes, qtnRes, distRes, varRes, setRes, godRes] = await Promise.allSettled([
        apiClient.get(
          '/api/resource/Sales Invoice?fields=["name","distributor","distributor_name","godown","invoice_date","due_date","credit_days","tax_type","is_gst_invoice","cgst_amount","sgst_amount","igst_amount","net_total","total_pairs","grand_total","paid_amount","outstanding_amount","status","reminder_status","whatsapp_message_preview","quotation_reference"]&limit_page_length=50&order_by=creation desc'
        ),
        apiClient.get(
          '/api/resource/Distributor Quotation?fields=["name","distributor","distributor_name","quotation_date","valid_till","total_pairs","net_total","grand_total","status","whatsapp_message_preview"]&limit_page_length=50&order_by=creation desc'
        ),
        apiClient.get(
          '/api/resource/Distributor?fields=["name","distributor_name","city","state","credit_days","gst_number"]&limit_page_length=50'
        ),
        apiClient.get(
          '/api/resource/Product Variant?fields=["name","variant_name","item_code","barcode","selling_price","product_design"]&limit_page_length=100'
        ),
        apiClient.get(
          '/api/resource/Set Type?fields=["name","pairs_per_set"]&limit_page_length=10'
        ),
        apiClient.get('/api/resource/Godown?fields=["name","godown_name"]&limit_page_length=20'),
      ]);

      if (invRes.status === 'fulfilled') setInvoices(invRes.value.data.data || []);
      if (qtnRes.status === 'fulfilled') setQuotations(qtnRes.value.data.data || []);
      if (distRes.status === 'fulfilled' && distRes.value.data.data?.length > 0) {
        const loaded = distRes.value.data.data;
        setDistributors(loaded);
        setSelectedDistributor((prev) => (loaded.some((d: any) => d.name === prev) ? prev : loaded[0].name));
        setQtnDistributor((prev) => (loaded.some((d: any) => d.name === prev) ? prev : loaded[0].name));
      }
      if (godRes.status === 'fulfilled' && godRes.value.data.data?.length > 0) {
        const loaded = godRes.value.data.data;
        setGodowns(loaded);
        setSelectedGodown((prev) => (loaded.some((g: any) => g.name === prev) ? prev : loaded[0].name));
      }
      if (varRes.status === 'fulfilled' && varRes.value.data.data?.length > 0) {
        const loaded = varRes.value.data.data;
        setVariants(loaded);
        setSelectedVariant((prev) => (loaded.some((v: any) => v.name === prev) ? prev : loaded[0].name));
        setQtnVariant((prev) => (loaded.some((v: any) => v.name === prev) ? prev : loaded[0].name));
        const firstPrice = loaded[0].selling_price || 650;
        setRatePerPair(String(firstPrice));
        setQtnRate(String(firstPrice));
      }
      if (setRes.status === 'fulfilled') setSetTypes(setRes.value.data.data || []);
    } catch (err) {
      console.error('Failed to load sales data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSales();
  }, []);

  const handleVariantChange = (varName: string) => {
    setSelectedVariant(varName);
    const found = variants.find((v) => v.name === varName);
    if (found && found.selling_price) {
      setRatePerPair(String(found.selling_price));
    }
  };

  const handleQtnVariantChange = (varName: string) => {
    setQtnVariant(varName);
    const found = variants.find((v) => v.name === varName);
    if (found && found.selling_price) {
      setQtnRate(String(found.selling_price));
    }
  };

  // Live billing calculations for Invoice
  const pairsNum = parseInt(billedPairs, 10) || 0;
  const rateNum = parseFloat(ratePerPair) || 0;
  const grossTotal = pairsNum * rateNum;
  const discPct = parseFloat(discountPercent) || 0;
  const discAmount = grossTotal * (discPct / 100);
  const netTotal = grossTotal - discAmount;
  const isGst = taxType !== 'Non-GST / Exempt';
  const gstRate = isGst ? 0.18 : 0.0;
  const gstAmount = netTotal * gstRate;
  const cgstAmount = taxType === 'Intra-State (CGST + SGST)' ? gstAmount / 2 : 0;
  const sgstAmount = taxType === 'Intra-State (CGST + SGST)' ? gstAmount / 2 : 0;
  const igstAmount = taxType === 'Inter-State (IGST)' ? gstAmount : 0;
  const grandTotal = netTotal + gstAmount;

  // Quotation live calculations
  const qtnSets = parseInt(qtnSetsCount, 10) || 0;
  const pairsPerSet = qtnSetType === 'Set of 6' ? 6 : 4;
  const qtnTotalPairs = qtnSets * pairsPerSet;
  const qtnGross = qtnTotalPairs * (parseFloat(qtnRate) || 0);
  const qtnDisc = qtnGross * ((parseFloat(qtnDiscount) || 0) / 100);
  const qtnNet = qtnGross - qtnDisc;
  const qtnIsGst = qtnTaxType !== 'Non-GST / Exempt';
  const qtnGstAmount = qtnIsGst ? qtnNet * 0.18 : 0;
  const qtnGrandTotal = qtnNet + qtnGstAmount;

  // 1. Submit New Sales Invoice
  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pairsNum <= 0) {
      showToast('Please enter billed pairs greater than zero', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const todayDate = new Date();
      const invoiceDateStr = todayDate.toISOString().split('T')[0];

      const distObj = distributors.find((d) => d.name === selectedDistributor);
      const creditDays = distObj?.credit_days || 60;
      const dueDate = new Date(todayDate);
      dueDate.setDate(dueDate.getDate() + creditDays);
      const dueDateStr = dueDate.toISOString().split('T')[0];

      const v = variants.find((item) => item.name === selectedVariant);

      await apiClient.post('/api/resource/Sales Invoice', {
        distributor: selectedDistributor,
        godown: selectedGodown,
        invoice_date: invoiceDateStr,
        posting_time: new Date().toTimeString().split(' ')[0],
        due_date: dueDateStr,
        credit_days: creditDays,
        is_gst_invoice: isGst ? 1 : 0,
        tax_type: taxType,
        gst_rate_percent: isGst ? 18 : 0,
        discount_percent: discPct,
        net_total: netTotal,
        discount_amount: discAmount,
        total_pairs: pairsNum,
        cgst_amount: cgstAmount,
        sgst_amount: sgstAmount,
        igst_amount: igstAmount,
        grand_total: grandTotal,
        outstanding_amount: grandTotal,
        docstatus: 1,
        items: [
          {
            product_variant: selectedVariant,
            item_code: v?.item_code || selectedVariant,
            billed_pairs: pairsNum,
            selling_rate: rateNum,
            amount: grossTotal,
          },
        ],
      });

      showToast(`Tax Invoice generated for ₹${grandTotal.toLocaleString('en-IN')}!`, 'success', 'Invoice Created');
      setIsNewInvoiceOpen(false);
      fetchSales();
    } catch (err: any) {
      console.error('Invoice creation error:', err);
      showToast(err.userMessage || 'Failed to create invoice.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // 2. Submit New Quotation
  const handleCreateQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (qtnTotalPairs <= 0) {
      showToast('Quotation pairs must be greater than zero', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const todayDate = new Date();
      const quoteDateStr = todayDate.toISOString().split('T')[0];
      const validDate = new Date(todayDate);
      validDate.setDate(validDate.getDate() + 15);
      const validDateStr = validDate.toISOString().split('T')[0];

      const v = variants.find((item) => item.name === qtnVariant);
      const qCgst = qtnTaxType === 'Intra-State (CGST + SGST)' ? qtnGstAmount / 2 : 0;
      const qSgst = qtnTaxType === 'Intra-State (CGST + SGST)' ? qtnGstAmount / 2 : 0;
      const qIgst = qtnTaxType === 'Inter-State (IGST)' ? qtnGstAmount : 0;

      await apiClient.post('/api/resource/Distributor Quotation', {
        distributor: qtnDistributor,
        quotation_date: quoteDateStr,
        valid_till: validDateStr,
        is_gst_invoice: qtnIsGst ? 1 : 0,
        tax_type: qtnTaxType,
        gst_rate_percent: qtnIsGst ? 18 : 0,
        discount_percent: parseFloat(qtnDiscount) || 0,
        net_total: qtnNet,
        discount_amount: qtnDisc,
        total_pairs: qtnTotalPairs,
        cgst_amount: qCgst,
        sgst_amount: qSgst,
        igst_amount: qIgst,
        grand_total: qtnGrandTotal,
        status: 'Draft',
        docstatus: 0,
        items: [
          {
            product_design: (v as any)?.product_design || 'KF-101',
            product_variant: qtnVariant,
            item_name: v?.variant_name || qtnVariant,
            set_type: qtnSetType,
            sets_count: qtnSets,
            number_of_sets: qtnSets,
            pairs_per_set: pairsPerSet,
            total_pairs: qtnTotalPairs,
            selling_rate: parseFloat(qtnRate) || 0,
            amount: qtnGross,
          },
        ],
      });

      showToast(`Quotation created for ${qtnTotalPairs} pairs!`, 'success', 'Quotation Saved');
      setIsNewQuotationOpen(false);
      fetchSales();
    } catch (err: any) {
      console.error('Quotation creation error:', err);
      showToast(err.userMessage || 'Failed to create quotation.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Convert Quotation to Invoice
  const handleConvertQuotation = async (qtn: any) => {
    if (!window.confirm(`Convert Quotation ${qtn.name} into an official Tax Invoice?`)) return;

    try {
      setLoading(true);
      const qRes = await apiClient.get(`/api/resource/Distributor Quotation/${qtn.name}`);
      const fullQ = qRes.data.data;

      const todayDate = new Date();
      const invoiceDateStr = todayDate.toISOString().split('T')[0];
      const distObj = distributors.find((d) => d.name === fullQ.distributor);
      const creditDays = distObj?.credit_days || 60;
      const dueDate = new Date(todayDate);
      dueDate.setDate(dueDate.getDate() + creditDays);
      const dueDateStr = dueDate.toISOString().split('T')[0];

      const invItems = (fullQ.items || []).map((it: any) => ({
        product_variant: it.product_variant,
        item_code: it.product_variant,
        billed_pairs: it.total_pairs,
        selling_rate: it.selling_rate,
        amount: it.amount,
      }));

      await apiClient.post('/api/resource/Sales Invoice', {
        distributor: fullQ.distributor,
        quotation_reference: fullQ.name,
        godown: selectedGodown || 'Main Godown (Central)',
        invoice_date: invoiceDateStr,
        posting_time: new Date().toTimeString().split(' ')[0],
        due_date: dueDateStr,
        credit_days: creditDays,
        is_gst_invoice: fullQ.is_gst_invoice,
        tax_type: fullQ.tax_type,
        gst_rate_percent: fullQ.gst_rate_percent,
        discount_percent: fullQ.discount_percent,
        net_total: fullQ.net_total,
        discount_amount: fullQ.discount_amount,
        total_pairs: fullQ.total_pairs,
        cgst_amount: fullQ.cgst_amount,
        sgst_amount: fullQ.sgst_amount,
        igst_amount: fullQ.igst_amount,
        grand_total: fullQ.grand_total,
        outstanding_amount: fullQ.grand_total,
        docstatus: 1,
        items: invItems,
      });

      // Backend SalesInvoice.on_submit() automatically marks Quotation status = "Converted"
      showToast(`Quotation ${fullQ.name} converted to official Tax Invoice!`, 'success', 'Invoice Converted');
      fetchSales();
    } catch (err: any) {
      console.error('Conversion error:', err);
      showToast(err.userMessage || 'Failed to convert quotation.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenPrintInvoice = async (inv: any) => {
    try {
      const res = await apiClient.get(`/api/resource/Sales Invoice/${inv.name}`);
      const fullDoc = res.data.data;
      const dist = distributors.find((d) => d.name === fullDoc.distributor);
      setSelectedInvoiceForPrint({
        ...fullDoc,
        distributor_city: dist?.city,
        distributor_gstin: dist?.gst_number,
      });
    } catch (err) {
      console.error('Failed to load full invoice for printing:', err);
      setSelectedInvoiceForPrint(inv);
    }
  };

  return (
    <div className="space-y-6 max-w-[1550px] mx-auto">
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold text-slate-900 tracking-tight leading-tight">
            Sales & Tax Invoicing
          </h1>
          <p className="text-sm text-slate-500 font-normal mt-1">
            GST-compliant wholesale invoicing, 60-day credit tracking, printable tax invoices, and quotation conversions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsNewInvoiceOpen(true)}
            className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Create Tax Invoice</span>
          </button>

          <button
            onClick={() => setIsNewQuotationOpen(true)}
            className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <FileText className="w-4 h-4 text-slate-500" />
            <span>New Quotation</span>
          </button>

          <button
            onClick={fetchSales}
            disabled={loading}
            className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-600' : 'text-slate-500'}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* 2. Sales Invoices Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <ReceiptText className="w-4 h-4 text-indigo-600" />
            Tax Invoices & Overdue Tracker ({invoices.length})
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            Standard 18% Footwear GST with 60-day auto credit
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                <th className="py-3.5 px-6 font-semibold">Invoice No</th>
                <th className="py-3.5 px-6 font-semibold">Distributor</th>
                <th className="py-3.5 px-6 font-semibold">Invoice Date</th>
                <th className="py-3.5 px-6 font-semibold">Due Date</th>
                <th className="py-3.5 px-6 font-semibold text-right">Pairs</th>
                <th className="py-3.5 px-6 font-semibold text-right">Grand Total</th>
                <th className="py-3.5 px-6 font-semibold text-right">Outstanding</th>
                <th className="py-3.5 px-6 font-semibold text-center">Status</th>
                <th className="py-3.5 px-6 font-semibold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    Loading sales invoices...
                  </td>
                </tr>
              ) : invoices.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    No sales invoices found. Click "Create Tax Invoice" to bill your first order.
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => {
                  const isOverdue = inv.status === 'Overdue';
                  return (
                    <tr key={inv.name} className="hover:bg-slate-50/80 transition-colors duration-150">
                      <td className="py-3.5 px-6 font-semibold text-slate-900 font-mono">
                        {inv.name}
                      </td>
                      <td className="py-3.5 px-6 font-medium text-slate-800">
                        {inv.distributor_name || inv.distributor}
                      </td>
                      <td className="py-3.5 px-6 text-slate-500 tabular-nums">
                        {inv.invoice_date}
                      </td>
                      <td className="py-3.5 px-6 text-slate-500 tabular-nums">
                        {inv.due_date}
                      </td>
                      <td className="py-3.5 px-6 text-right font-medium text-slate-900 tabular-nums">
                        {inv.total_pairs} prs
                      </td>
                      <td className="py-3.5 px-6 text-right font-semibold text-slate-900 tabular-nums">
                        ₹{Number(inv.grand_total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3.5 px-6 text-right font-semibold tabular-nums text-rose-700">
                        ₹{Number(inv.outstanding_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3.5 px-6 text-center">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                            isOverdue
                              ? 'bg-rose-50 text-rose-700 border-rose-200/60'
                              : inv.status === 'Paid'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                              : 'bg-amber-50 text-amber-700 border-amber-200/60'
                          }`}
                        >
                          {inv.status || 'Unpaid'}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleOpenPrintInvoice(inv)}
                            className="h-8 px-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[8px] text-[11px] font-medium flex items-center gap-1.5 transition-all shadow-[0_1px_2px_rgba(0,0,0,0.04)] cursor-pointer"
                            title="Print GST Tax Invoice"
                          >
                            <Printer className="w-3.5 h-3.5 text-slate-500" />
                            <span>Print</span>
                          </button>

                          {inv.whatsapp_message_preview && (
                            <a
                              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                                inv.whatsapp_message_preview
                              )}`}
                              target="_blank"
                              rel="noreferrer"
                              className="w-8 h-8 rounded-[8px] bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center justify-center transition-all"
                              title="Share on WhatsApp"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                            </a>
                          )}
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

      {/* 3. Distributor Quotations Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-600" />
            Distributor Quotations & Estimates ({quotations.length})
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            1-Click conversion into Tax Invoice with auto credit terms
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                <th className="py-3.5 px-6 font-semibold">Quotation ID</th>
                <th className="py-3.5 px-6 font-semibold">Distributor</th>
                <th className="py-3.5 px-6 font-semibold">Quote Date</th>
                <th className="py-3.5 px-6 font-semibold">Valid Till</th>
                <th className="py-3.5 px-6 font-semibold text-right">Quoted Pairs</th>
                <th className="py-3.5 px-6 font-semibold text-right">Net Total</th>
                <th className="py-3.5 px-6 font-semibold text-right">Grand Total (GST Incl.)</th>
                <th className="py-3.5 px-6 font-semibold text-center">Status</th>
                <th className="py-3.5 px-6 font-semibold text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    Loading quotations...
                  </td>
                </tr>
              ) : quotations.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    No quotations recorded yet. Click "New Quotation" to create one.
                  </td>
                </tr>
              ) : (
                quotations.map((q) => (
                  <tr key={q.name} className="hover:bg-slate-50/80 transition-colors duration-150">
                    <td className="py-3.5 px-6 font-semibold text-slate-900 font-mono">
                      {q.name}
                    </td>
                    <td className="py-3.5 px-6 font-medium text-slate-800">
                      {q.distributor_name}
                    </td>
                    <td className="py-3.5 px-6 text-slate-500 tabular-nums">
                      {q.quotation_date}
                    </td>
                    <td className="py-3.5 px-6 text-slate-500 tabular-nums">
                      {q.valid_till}
                    </td>
                    <td className="py-3.5 px-6 text-right font-medium text-slate-900 tabular-nums">
                      {q.total_pairs} pairs
                    </td>
                    <td className="py-3.5 px-6 text-right text-slate-600 tabular-nums">
                      ₹{Number(q.net_total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-6 text-right font-semibold text-slate-900 tabular-nums">
                      ₹{Number(q.grand_total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-6 text-center">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                          q.status === 'Converted'
                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200/60'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {q.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-center">
                      <div className="flex items-center justify-center gap-2">
                        {q.status !== 'Converted' ? (
                          <button
                            onClick={() => handleConvertQuotation(q)}
                            className="h-8 px-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-[8px] text-[11px] font-medium flex items-center gap-1 transition-all cursor-pointer"
                            title="Convert to Sales Invoice"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                            <span>Convert</span>
                          </button>
                        ) : (
                          <span className="text-emerald-700 font-medium text-[11px] flex items-center gap-1 justify-center">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Invoiced
                          </span>
                        )}

                        {q.whatsapp_message_preview && (
                          <a
                            href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                              q.whatsapp_message_preview
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="w-8 h-8 rounded-[8px] bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center justify-center transition-all"
                            title="Share Quote on WhatsApp"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </a>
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

      {/* MODAL: NEW SALES INVOICE */}
      {isNewInvoiceOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-xl w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[10px] bg-indigo-50 text-indigo-700 flex items-center justify-center">
                  <ReceiptText className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-sm">Generate Wholesale Sales Invoice</h3>
                  <p className="text-[11px] text-slate-500">GST-compliant wholesale invoice with auto ledger posting</p>
                </div>
              </div>
              <button
                onClick={() => setIsNewInvoiceOpen(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Select Distributor *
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
                          {d.distributor_name || d.name} ({d.city || 'Gujarat'})
                        </option>
                      ))
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Dispatch Godown (Stock Minus) *
                  </label>
                  <select
                    value={selectedGodown}
                    onChange={(e) => setSelectedGodown(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                  >
                    {godowns.map((g) => (
                      <option key={g.name} value={g.name}>
                        {g.godown_name || g.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Tax / GST Type
                </label>
                <select
                  value={taxType}
                  onChange={(e) => setTaxType(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                >
                  <option value="Intra-State (CGST + SGST)">Intra-State (9% CGST + 9% SGST)</option>
                  <option value="Inter-State (IGST)">Inter-State (18% IGST)</option>
                  <option value="Non-GST / Exempt">Non-GST / Exempt</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Product Variant (SKU)
                </label>
                <select
                  value={selectedVariant}
                  onChange={(e) => handleVariantChange(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                >
                  {variants.length === 0 ? (
                    <option value="">No variants found</option>
                  ) : (
                    variants.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.item_code} — {v.variant_name} (Wholesale: ₹{v.selling_price})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Billed Pairs *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={billedPairs}
                    onChange={(e) => setBilledPairs(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 font-semibold tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Rate / Pair (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={ratePerPair}
                    onChange={(e) => setRatePerPair(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 font-semibold tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Discount (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 font-semibold tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
              </div>

              {/* Summary Card */}
              <div className="p-3.5 bg-slate-50 rounded-[10px] border border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Net Taxable Total ({pairsNum} pairs):</span>
                  <span className="font-semibold text-slate-800 tabular-nums">
                    ₹{netTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                {isGst && (
                  <div className="flex justify-between text-slate-600">
                    <span>GST (18%):</span>
                    <span className="font-semibold text-slate-800 tabular-nums">
                      ₹{gstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-slate-900 font-semibold border-t border-slate-200 pt-2 text-sm">
                  <span>Grand Total:</span>
                  <span className="text-indigo-700 font-bold tabular-nums">
                    ₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewInvoiceOpen(false)}
                  className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium transition-all duration-150 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Generating Invoice...' : 'Generate & Submit Invoice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: NEW DISTRIBUTOR QUOTATION */}
      {isNewQuotationOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-xl w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[10px] bg-indigo-50 text-indigo-700 flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-sm">Create Distributor Quotation</h3>
                  <p className="text-[11px] text-slate-500">Official price estimate with 15-day validity</p>
                </div>
              </div>
              <button
                onClick={() => setIsNewQuotationOpen(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateQuotation} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Distributor *
                  </label>
                  <select
                    value={qtnDistributor}
                    onChange={(e) => setQtnDistributor(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                  >
                    {distributors.length === 0 ? (
                      <option value="DST-00001">Metro Footwear Wholesale</option>
                    ) : (
                      distributors.map((d) => (
                        <option key={d.name} value={d.name}>
                          {d.distributor_name || d.name} ({d.city || 'Gujarat'})
                        </option>
                      ))
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Tax / GST Preference
                  </label>
                  <select
                    value={qtnTaxType}
                    onChange={(e) => setQtnTaxType(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                  >
                    <option value="Intra-State (CGST + SGST)">Intra-State (9% CGST + 9% SGST)</option>
                    <option value="Inter-State (IGST)">Inter-State (18% IGST)</option>
                    <option value="Non-GST / Exempt">Non-GST / Exempt</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Product Variant (SKU)
                </label>
                <select
                  value={qtnVariant}
                  onChange={(e) => handleQtnVariantChange(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                >
                  {variants.length === 0 ? (
                    <option value="">No variants found</option>
                  ) : (
                    variants.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.item_code} — {v.variant_name} (Wholesale: ₹{v.selling_price})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Set Type
                  </label>
                  <select
                    value={qtnSetType}
                    onChange={(e) => setQtnSetType(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                  >
                    {setTypes.length > 0 ? (
                      setTypes.map((st) => (
                        <option key={st.name} value={st.name}>
                          {st.name} ({st.pairs_per_set} pairs)
                        </option>
                      ))
                    ) : (
                      <>
                        <option value="Set of 4">Set of 4 (4 pairs)</option>
                        <option value="Set of 6">Set of 6 (6 pairs)</option>
                      </>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Sets Count
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={qtnSetsCount}
                    onChange={(e) => setQtnSetsCount(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 font-semibold tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                  <span className="text-[10px] text-indigo-600 font-semibold block mt-1">
                    = {qtnTotalPairs} total pairs
                  </span>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Rate / Pair (₹)
                  </label>
                  <input
                    type="number"
                    value={qtnRate}
                    onChange={(e) => setQtnRate(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 font-semibold tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Discount (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={qtnDiscount}
                  onChange={(e) => setQtnDiscount(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 font-semibold tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                />
              </div>

              {/* Quotation Calculation Box */}
              <div className="p-3.5 bg-slate-50 rounded-[10px] border border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Net Quoted Value ({qtnTotalPairs} pairs):</span>
                  <span className="font-semibold text-slate-800 tabular-nums">
                    ₹{qtnNet.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                {qtnIsGst && (
                  <div className="flex justify-between text-slate-600">
                    <span>GST (18%):</span>
                    <span className="font-semibold text-slate-800 tabular-nums">
                      ₹{qtnGstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-slate-900 font-semibold border-t border-slate-200 pt-2 text-sm">
                  <span>Quotation Grand Total:</span>
                  <span className="text-indigo-700 font-bold tabular-nums">
                    ₹{qtnGrandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewQuotationOpen(false)}
                  className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium transition-all duration-150 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Creating Quote...' : 'Submit Quotation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: PRINTABLE TAX INVOICE */}
      {selectedInvoiceForPrint && (
        <TaxInvoiceModal
          invoice={selectedInvoiceForPrint}
          onClose={() => setSelectedInvoiceForPrint(null)}
        />
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import {
  PackageCheck,
  Building,
  RotateCcw,
  Plus,
  X,
  FileCheck2,
  RefreshCw,
} from 'lucide-react';
import { apiClient } from '../../api/client';
import { useToast } from '../../context/ToastContext';

const DEFAULT_GODOWNS = [
  { name: 'Main Godown (Central)', godown_name: 'Main Godown (Central)' },
  { name: 'Godown 2 (North)', godown_name: 'Godown 2 (North)' },
  { name: 'Godown 3 (South)', godown_name: 'Godown 3 (South)' },
];

const DEFAULT_VENDORS = [
  { name: 'VND-00001', vendor_name: 'Apex Leather Goods Pvt Ltd', contact_person: 'Manoj Sharma', mobile: '9820011223', city: 'Agra', gstin: '27AABCA1234F1Z5' },
  { name: 'VND-00002', vendor_name: 'Classic Polymers & EVA', contact_person: 'Bhavin Patel', mobile: '9825054321', city: 'Bhavnagar', gstin: '24AAACC5678B1Z2' },
  { name: 'VND-00003', vendor_name: 'Gujarat Straps & Buckles', contact_person: 'Manoj Rathod', mobile: '9879011223', city: 'Rajkot', gstin: '24AAACG9012C1Z8' },
  { name: 'VND-00004', vendor_name: 'Kisan Rubber & Soles', contact_person: 'Harpreet Singh', mobile: '9814099887', city: 'Jalandhar', gstin: '03AAACK3456D1Z1' },
];

const DEFAULT_VARIANTS = [
  { name: 'KF-101-Black-10', variant_name: 'KF-101 - Black - Size 10', item_code: 'KF-101-Black-10', product_design: 'KF-101', purchase_price: 450 },
  { name: 'KF-101-Black-9', variant_name: 'KF-101 - Black - Size 9', item_code: 'KF-101-Black-9', product_design: 'KF-101', purchase_price: 450 },
  { name: 'KF-101-Tan-8', variant_name: 'KF-101 - Tan - Size 8', item_code: 'KF-101-Tan-8', product_design: 'KF-101', purchase_price: 450 },
  { name: 'KF-101-Brown-8', variant_name: 'KF-101 - Brown - Size 8', item_code: 'KF-101-Brown-8', product_design: 'KF-101', purchase_price: 450 },
];

export const ProcurementPage: React.FC = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'grn' | 'po' | 'vendors' | 'returns'>('grn');
  const [grns, setGrns] = useState<any[]>([]);
  const [pos, setPos] = useState<any[]>([]);
  const [vendors, setVendors] = useState<any[]>(DEFAULT_VENDORS);
  const [returns, setReturns] = useState<any[]>([]);
  const [godowns, setGodowns] = useState<any[]>(DEFAULT_GODOWNS);
  const [variants, setVariants] = useState<any[]>(DEFAULT_VARIANTS);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isNewGrnOpen, setIsNewGrnOpen] = useState(false);
  const [isNewPoOpen, setIsNewPoOpen] = useState(false);
  const [isNewVendorOpen, setIsNewVendorOpen] = useState(false);
  const [isNewReturnOpen, setIsNewReturnOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form states: New Vendor
  const [vendorName, setVendorName] = useState('');
  const [vendorContact, setVendorContact] = useState('');
  const [vendorMobile, setVendorMobile] = useState('');
  const [vendorEmail, setVendorEmail] = useState('');
  const [vendorCity, setVendorCity] = useState('');
  const [vendorGst, setVendorGst] = useState('');
  const [vendorCreditDays, setVendorCreditDays] = useState('30');

  // Form states: New PO
  const [poVendor, setPoVendor] = useState(DEFAULT_VENDORS[0].name);
  const [poGodown, setPoGodown] = useState('Main Godown (Central)');
  const [poDeliveryDate, setPoDeliveryDate] = useState('');
  const [poVariant, setPoVariant] = useState(DEFAULT_VARIANTS[0].name);
  const [poOrderedPairs, setPoOrderedPairs] = useState('100');
  const [poRate, setPoRate] = useState('350');

  // Form states: New GRN
  const [grnVendor, setGrnVendor] = useState(DEFAULT_VENDORS[0].name);
  const [grnGodown, setGrnGodown] = useState('Main Godown (Central)');
  const [grnPoRef, setGrnPoRef] = useState('');
  const [grnVariant, setGrnVariant] = useState(DEFAULT_VARIANTS[0].name);
  const [grnReceivedPairs, setGrnReceivedPairs] = useState('100');
  const [grnAcceptedPairs, setGrnAcceptedPairs] = useState('98');
  const [grnRejectedPairs, setGrnRejectedPairs] = useState('2');
  const [grnRate, setGrnRate] = useState('350');

  // Form states: New Vendor Return
  const [retVendor, setRetVendor] = useState(DEFAULT_VENDORS[0].name);
  const [retGodown, setRetGodown] = useState('Main Godown (Central)');
  const [retVariant, setRetVariant] = useState(DEFAULT_VARIANTS[0].name);
  const [retPairs, setRetPairs] = useState('10');
  const [retRate, setRetRate] = useState('350');
  const [retReason, setRetReason] = useState('Defective / Quality Issue');
  const [retNotes, setRetNotes] = useState('');

  const fetchProcurementData = async () => {
    setLoading(true);
    try {
      const [grnRes, poRes, venRes, retRes, godRes, varRes] = await Promise.allSettled([
        apiClient.get(
          '/api/resource/Goods Receipt Note?fields=["name","vendor","purchase_order","godown","posting_date","total_received_pairs","total_accepted_pairs","total_amount","status","docstatus"]&limit_page_length=50&order_by=creation desc'
        ),
        apiClient.get(
          '/api/resource/Purchase Order?fields=["name","vendor","vendor_name","po_date","expected_delivery_date","target_godown","total_pairs","total_amount","status","docstatus"]&limit_page_length=50&order_by=creation desc'
        ),
        apiClient.get(
          '/api/resource/Vendor?fields=["name","vendor_name","contact_person","mobile","city","state","gstin","email"]&limit_page_length=50'
        ),
        apiClient.get(
          '/api/resource/Vendor Return?fields=["name","vendor","vendor_name","godown","return_date","return_reason","total_return_pairs","total_amount","status","docstatus"]&limit_page_length=50&order_by=creation desc'
        ),
        apiClient.get('/api/resource/Godown?fields=["name","godown_name"]&limit_page_length=20'),
        apiClient.get(
          '/api/resource/Product Variant?fields=["name","variant_name","item_code","barcode","purchase_price","product_design"]&limit_page_length=100'
        ),
      ]);

      if (grnRes.status === 'fulfilled') setGrns(grnRes.value.data.data || []);
      if (poRes.status === 'fulfilled') setPos(poRes.value.data.data || []);
      if (venRes.status === 'fulfilled' && venRes.value.data.data?.length > 0) {
        const loaded = venRes.value.data.data;
        setVendors(loaded);
        setPoVendor((prev) => (loaded.some((v: any) => v.name === prev) ? prev : loaded[0].name));
        setGrnVendor((prev) => (loaded.some((v: any) => v.name === prev) ? prev : loaded[0].name));
        setRetVendor((prev) => (loaded.some((v: any) => v.name === prev) ? prev : loaded[0].name));
      }
      if (retRes.status === 'fulfilled') setReturns(retRes.value.data.data || []);
      if (godRes.status === 'fulfilled' && godRes.value.data.data?.length > 0) {
        const loaded = godRes.value.data.data;
        setGodowns(loaded);
        setPoGodown((prev) => (loaded.some((g: any) => g.name === prev) ? prev : loaded[0].name));
        setGrnGodown((prev) => (loaded.some((g: any) => g.name === prev) ? prev : loaded[0].name));
        setRetGodown((prev) => (loaded.some((g: any) => g.name === prev) ? prev : loaded[0].name));
      }
      if (varRes.status === 'fulfilled' && varRes.value.data.data?.length > 0) {
        const loaded = varRes.value.data.data;
        setVariants(loaded);
        setPoVariant((prev) => (loaded.some((v: any) => v.name === prev) ? prev : loaded[0].name));
        setGrnVariant((prev) => (loaded.some((v: any) => v.name === prev) ? prev : loaded[0].name));
        setRetVariant((prev) => (loaded.some((v: any) => v.name === prev) ? prev : loaded[0].name));
        if (loaded[0].purchase_price) {
          setPoRate(String(loaded[0].purchase_price));
          setGrnRate(String(loaded[0].purchase_price));
          setRetRate(String(loaded[0].purchase_price));
        }
      }
    } catch (err) {
      console.error('Failed to load procurement data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProcurementData();
  }, []);

  const handlePoVariantChange = (varName: string) => {
    setPoVariant(varName);
    const v = variants.find((item) => item.name === varName);
    if (v && v.purchase_price) {
      setPoRate(String(v.purchase_price));
    }
  };

  const handleGrnVariantChange = (varName: string) => {
    setGrnVariant(varName);
    const v = variants.find((item) => item.name === varName);
    if (v && v.purchase_price) {
      setGrnRate(String(v.purchase_price));
    }
  };

  const handleRetVariantChange = (varName: string) => {
    setRetVariant(varName);
    const v = variants.find((item) => item.name === varName);
    if (v && v.purchase_price) {
      setRetRate(String(v.purchase_price));
    }
  };

  const handleGrnPoChange = (poName: string) => {
    setGrnPoRef(poName);
    if (!poName) return;
    const foundPo = pos.find((p) => p.name === poName);
    if (foundPo) {
      if (foundPo.vendor) setGrnVendor(foundPo.vendor);
      if (foundPo.target_godown || foundPo.godown) setGrnGodown(foundPo.target_godown || foundPo.godown);
      const poPairs = foundPo.total_pairs || foundPo.total_ordered_pairs;
      if (poPairs) {
        setGrnReceivedPairs(String(poPairs));
        setGrnAcceptedPairs(String(poPairs));
        setGrnRejectedPairs('0');
      }
    }
  };

  const handleCreateVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiClient.post('/api/resource/Vendor', {
        vendor_name: vendorName,
        contact_person: vendorContact,
        mobile: vendorMobile,
        email: vendorEmail,
        city: vendorCity,
        gstin: vendorGst,
      });

      showToast(`Vendor ${vendorName} registered!`, 'success', 'Vendor Created');
      setIsNewVendorOpen(false);
      setVendorName('');
      setVendorContact('');
      setVendorMobile('');
      setVendorEmail('');
      setVendorCity('');
      setVendorGst('');
      fetchProcurementData();
    } catch (err: any) {
      console.error('Vendor creation error:', err);
      showToast(err.userMessage || 'Failed to register vendor.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreatePo = async (e: React.FormEvent) => {
    e.preventDefault();
    const pairs = parseInt(poOrderedPairs, 10) || 0;
    const rate = parseFloat(poRate) || 0;
    if (pairs <= 0) {
      showToast('Ordered pairs must be greater than zero', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const todayDate = new Date().toISOString().split('T')[0];
      const amount = pairs * rate;
      const v = variants.find((item) => item.name === poVariant);

      await apiClient.post('/api/resource/Purchase Order', {
        vendor: poVendor,
        target_godown: poGodown,
        po_date: todayDate,
        expected_delivery_date: poDeliveryDate || undefined,
        status: 'Submitted',
        docstatus: 1,
        items: [
          {
            product_design: v?.product_design || 'KF-101',
            product_variant: poVariant,
            total_pairs: pairs,
            sets_count: Math.max(1, Math.floor(pairs / 4)),
            pairs_per_set: 4,
            rate_per_pair: rate,
            amount: amount,
          },
        ],
      });

      showToast(`Purchase Order issued for ${pairs} pairs!`, 'success', 'PO Created');
      setIsNewPoOpen(false);
      fetchProcurementData();
    } catch (err: any) {
      console.error('PO creation error:', err);
      showToast(err.userMessage || 'Failed to issue Purchase Order.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateGrn = async (e: React.FormEvent) => {
    e.preventDefault();
    const recPairs = parseInt(grnReceivedPairs, 10) || 0;
    const accPairs = parseInt(grnAcceptedPairs, 10) || 0;
    const rejPairs = parseInt(grnRejectedPairs, 10) || 0;
    const rate = parseFloat(grnRate) || 0;

    if (accPairs <= 0) {
      showToast('Accepted pairs must be greater than zero', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const todayDate = new Date().toISOString().split('T')[0];
      const nowTimeStr = new Date().toTimeString().split(' ')[0];
      const amount = accPairs * rate;
      const v = variants.find((item) => item.name === grnVariant);

      await apiClient.post('/api/resource/Goods Receipt Note', {
        vendor: grnVendor,
        purchase_order: grnPoRef || undefined,
        godown: grnGodown,
        posting_date: todayDate,
        posting_time: nowTimeStr,
        total_received_pairs: recPairs,
        total_accepted_pairs: accPairs,
        total_rejected_pairs: rejPairs,
        total_amount: amount,
        docstatus: 1,
        items: [
          {
            product_variant: grnVariant,
            item_name: v?.variant_name || grnVariant,
            barcode: v?.barcode || '',
            received_pairs: recPairs,
            accepted_pairs: accPairs,
            rejected_pairs: rejPairs,
            rate_per_pair: rate,
            amount: amount,
          },
        ],
      });

      showToast(`GRN Inward processed! ${accPairs} pairs added to ${grnGodown}`, 'success', 'Stock Inwarded');
      setIsNewGrnOpen(false);
      fetchProcurementData();
    } catch (err: any) {
      console.error('GRN creation error:', err);
      showToast(err.userMessage || 'Failed to process GRN. Verify permissions.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    const pairs = parseInt(retPairs, 10) || 0;
    const rate = parseFloat(retRate) || 0;
    if (pairs <= 0) {
      showToast('Return pairs must be greater than zero', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const todayDate = new Date().toISOString().split('T')[0];
      const nowTimeStr = new Date().toTimeString().split(' ')[0];
      const amount = pairs * rate;
      const v = variants.find((item) => item.name === retVariant);

      await apiClient.post('/api/resource/Vendor Return', {
        vendor: retVendor,
        godown: retGodown,
        return_date: todayDate,
        posting_time: nowTimeStr,
        return_reason: retReason,
        remarks: retNotes,
        total_return_pairs: pairs,
        total_amount: amount,
        docstatus: 1,
        items: [
          {
            product_variant: retVariant,
            item_name: v?.variant_name || retVariant,
            return_qty: pairs,
            rate_per_pair: rate,
            amount: amount,
          },
        ],
      });

      showToast(`Vendor Return submitted for ${pairs} pairs! Stock deducted.`, 'success', 'Goods Return');
      setIsNewReturnOpen(false);
      fetchProcurementData();
    } catch (err: any) {
      console.error('Return creation error:', err);
      showToast(err.userMessage || 'Failed to process Vendor Return.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-[1550px] mx-auto">
      {/* 1. Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold text-slate-900 tracking-tight leading-tight">
            Purchasing & Goods Receipt (GRN)
          </h1>
          <p className="text-sm text-slate-500 font-normal mt-1">
            Supplier lifecycle, Purchase Orders, Barcode-enabled GRN Inward, and Goods Return handling.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === 'grn' && (
            <button
              onClick={() => setIsNewGrnOpen(true)}
              className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>Inward GRN Receipt</span>
            </button>
          )}

          {activeTab === 'po' && (
            <button
              onClick={() => setIsNewPoOpen(true)}
              className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>New Purchase Order</span>
            </button>
          )}

          {activeTab === 'vendors' && (
            <button
              onClick={() => setIsNewVendorOpen(true)}
              className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>Add Supplier</span>
            </button>
          )}

          {activeTab === 'returns' && (
            <button
              onClick={() => setIsNewReturnOpen(true)}
              className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>New Goods Return</span>
            </button>
          )}

          <button
            onClick={fetchProcurementData}
            disabled={loading}
            className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-600' : 'text-slate-500'}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* 2. Navigation Tabs */}
      <div className="flex border-b border-slate-200 gap-1 text-xs font-medium">
        <button
          onClick={() => setActiveTab('grn')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-all duration-150 cursor-pointer ${
            activeTab === 'grn'
              ? 'border-indigo-600 text-indigo-700 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <PackageCheck className="w-4 h-4" />
          <span>Goods Receipt (GRN) ({grns.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('po')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-all duration-150 cursor-pointer ${
            activeTab === 'po'
              ? 'border-indigo-600 text-indigo-700 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileCheck2 className="w-4 h-4" />
          <span>Purchase Orders ({pos.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('vendors')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-all duration-150 cursor-pointer ${
            activeTab === 'vendors'
              ? 'border-indigo-600 text-indigo-700 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>Vendor Directory ({vendors.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('returns')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-all duration-150 cursor-pointer ${
            activeTab === 'returns'
              ? 'border-indigo-600 text-indigo-700 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <RotateCcw className="w-4 h-4" />
          <span>Goods Return ({returns.length})</span>
        </button>
      </div>

      {/* TAB 1: GRN RECEIPTS TABLE */}
      {activeTab === 'grn' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                  <th className="py-3.5 px-6 font-semibold">GRN Number</th>
                  <th className="py-3.5 px-6 font-semibold">Vendor</th>
                  <th className="py-3.5 px-6 font-semibold">Godown</th>
                  <th className="py-3.5 px-6 font-semibold">Inward Date</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Received</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Accepted</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Rejected</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Total Amount</th>
                  <th className="py-3.5 px-6 font-semibold text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-400">
                      Loading Goods Receipts from Frappe...
                    </td>
                  </tr>
                ) : grns.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-400">
                      No Goods Receipts found. Click "Inward GRN Receipt" to inward your first shipment.
                    </td>
                  </tr>
                ) : (
                  grns.map((g) => (
                    <tr key={g.name} className="hover:bg-slate-50/80 transition-colors duration-150">
                      <td className="py-3.5 px-6 font-semibold text-slate-900 font-mono">
                        {g.name}
                      </td>
                      <td className="py-3.5 px-6 font-medium text-slate-800">
                        {vendors.find((v) => v.name === g.vendor)?.vendor_name || g.vendor_name || g.vendor}
                      </td>
                      <td className="py-3.5 px-6 text-slate-600">
                        {g.godown}
                      </td>
                      <td className="py-3.5 px-6 text-slate-500 tabular-nums">
                        {g.posting_date}
                      </td>
                      <td className="py-3.5 px-6 text-right font-medium text-slate-700 tabular-nums">
                        {g.total_received_pairs} prs
                      </td>
                      <td className="py-3.5 px-6 text-right font-semibold text-emerald-700 tabular-nums">
                        {g.total_accepted_pairs} prs
                      </td>
                      <td className="py-3.5 px-6 text-right font-semibold text-rose-700 tabular-nums">
                        {((g.total_received_pairs || 0) - (g.total_accepted_pairs || 0)) > 0
                          ? `${(g.total_received_pairs || 0) - (g.total_accepted_pairs || 0)} prs`
                          : '0'}
                      </td>
                      <td className="py-3.5 px-6 text-right font-semibold text-slate-900 tabular-nums">
                        ₹{Number(g.total_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3.5 px-6 text-center">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                          {g.status || 'Stock Inwarded'}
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

      {/* TAB 2: PURCHASE ORDERS TABLE */}
      {activeTab === 'po' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                  <th className="py-3.5 px-6 font-semibold">PO Number</th>
                  <th className="py-3.5 px-6 font-semibold">Vendor</th>
                  <th className="py-3.5 px-6 font-semibold">Destination Godown</th>
                  <th className="py-3.5 px-6 font-semibold">PO Date</th>
                  <th className="py-3.5 px-6 font-semibold">Expected Delivery</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Ordered Pairs</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Grand Total</th>
                  <th className="py-3.5 px-6 font-semibold text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      Loading Purchase Orders...
                    </td>
                  </tr>
                ) : pos.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      No Purchase Orders found. Click "New Purchase Order" to issue an order.
                    </td>
                  </tr>
                ) : (
                  pos.map((p) => (
                    <tr key={p.name} className="hover:bg-slate-50/80 transition-colors duration-150">
                      <td className="py-3.5 px-6 font-semibold text-slate-900 font-mono">
                        {p.name}
                      </td>
                      <td className="py-3.5 px-6 font-medium text-slate-800">
                        {p.vendor_name || p.vendor}
                      </td>
                      <td className="py-3.5 px-6 text-slate-600">
                        {p.target_godown || p.godown}
                      </td>
                      <td className="py-3.5 px-6 text-slate-500 tabular-nums">
                        {p.po_date || p.transaction_date}
                      </td>
                      <td className="py-3.5 px-6 text-slate-500 tabular-nums">
                        {p.expected_delivery_date || '—'}
                      </td>
                      <td className="py-3.5 px-6 text-right font-semibold text-slate-900 tabular-nums">
                        {p.total_pairs || p.total_ordered_pairs} prs
                      </td>
                      <td className="py-3.5 px-6 text-right font-semibold text-slate-900 tabular-nums">
                        ₹{Number(p.total_amount || p.grand_total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3.5 px-6 text-center">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200/60">
                          {p.status || 'Issued'}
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

      {/* TAB 3: VENDORS TABLE */}
      {activeTab === 'vendors' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                  <th className="py-3.5 px-6 font-semibold">Vendor Code</th>
                  <th className="py-3.5 px-6 font-semibold">Supplier Name</th>
                  <th className="py-3.5 px-6 font-semibold">Contact Person</th>
                  <th className="py-3.5 px-6 font-semibold">Mobile</th>
                  <th className="py-3.5 px-6 font-semibold">City</th>
                  <th className="py-3.5 px-6 font-semibold">GSTIN</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Credit Terms</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vendors.map((v) => (
                  <tr key={v.name} className="hover:bg-slate-50/80 transition-colors duration-150">
                    <td className="py-3.5 px-6 font-semibold text-slate-900 font-mono">
                      {v.name}
                    </td>
                    <td className="py-3.5 px-6 font-medium text-slate-800">
                      {v.vendor_name}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600">
                      {v.contact_person || '—'}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600 font-mono">
                      {v.mobile || '—'}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600">
                      {v.city || '—'}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600 font-mono text-[11px]">
                      {v.gstin || v.gst_number || '—'}
                    </td>
                    <td className="py-3.5 px-6 text-right font-medium text-slate-800 tabular-nums">
                      {v.credit_days || 30} days
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: GOODS RETURN TABLE */}
      {activeTab === 'returns' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                  <th className="py-3.5 px-6 font-semibold">Return ID</th>
                  <th className="py-3.5 px-6 font-semibold">Vendor</th>
                  <th className="py-3.5 px-6 font-semibold">Source Godown</th>
                  <th className="py-3.5 px-6 font-semibold">Date</th>
                  <th className="py-3.5 px-6 font-semibold">Reason</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Returned Pairs</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Total Debit Value</th>
                  <th className="py-3.5 px-6 font-semibold text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      Loading Goods Returns...
                    </td>
                  </tr>
                ) : returns.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      No Goods Returns recorded. Click "New Goods Return" if defective pairs need to be returned to vendor.
                    </td>
                  </tr>
                ) : (
                  returns.map((r) => (
                    <tr key={r.name} className="hover:bg-slate-50/80 transition-colors duration-150">
                      <td className="py-3.5 px-6 font-semibold text-slate-900 font-mono">
                        {r.name}
                      </td>
                      <td className="py-3.5 px-6 font-medium text-slate-800">
                        {r.vendor_name || r.vendor}
                      </td>
                      <td className="py-3.5 px-6 text-slate-600">
                        {r.godown}
                      </td>
                      <td className="py-3.5 px-6 text-slate-500 tabular-nums">
                        {r.return_date}
                      </td>
                      <td className="py-3.5 px-6 font-medium text-rose-700">
                        {r.return_reason}
                      </td>
                      <td className="py-3.5 px-6 text-right font-semibold text-rose-700 tabular-nums">
                        {r.total_return_pairs} prs
                      </td>
                      <td className="py-3.5 px-6 text-right font-semibold text-slate-900 tabular-nums">
                        ₹{Number(r.total_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3.5 px-6 text-center">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-rose-50 text-rose-700 border border-rose-200/60">
                          {r.status || 'Submitted'}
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

      {/* MODAL 1: NEW INWARD GRN */}
      {isNewGrnOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-xl w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[10px] bg-indigo-50 text-indigo-700 flex items-center justify-center">
                  <PackageCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-sm">Inward Goods Receipt Note (GRN)</h3>
                  <p className="text-[11px] text-slate-500">Inward stock directly into godown inventory</p>
                </div>
              </div>
              <button
                onClick={() => setIsNewGrnOpen(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateGrn} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Select Vendor *
                  </label>
                  <select
                    value={grnVendor}
                    onChange={(e) => setGrnVendor(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                  >
                    {vendors.length === 0 ? (
                      <option value="">No vendors found</option>
                    ) : (
                      vendors.map((v) => (
                        <option key={v.name} value={v.name}>
                          {v.vendor_name || v.name} ({v.city || 'Gujarat'})
                        </option>
                      ))
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Destination Godown *
                  </label>
                  <select
                    value={grnGodown}
                    onChange={(e) => setGrnGodown(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                  >
                    {godowns.length === 0 ? (
                      <option value="Main Godown (Central)">Main Godown (Central)</option>
                    ) : (
                      godowns.map((g) => (
                        <option key={g.name} value={g.name}>
                          {g.godown_name || g.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Purchase Order Ref (Optional)
                </label>
                <select
                  value={grnPoRef}
                  onChange={(e) => handleGrnPoChange(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                >
                  <option value="">Direct Inward (Without PO)</option>
                  {pos.map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.name} — {p.vendor_name || p.vendor} ({p.total_pairs || p.total_ordered_pairs || 0} pairs)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Product Variant (SKU) *
                </label>
                <select
                  value={grnVariant}
                  onChange={(e) => handleGrnVariantChange(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                >
                  {variants.length === 0 ? (
                    <option value="">No variants found</option>
                  ) : (
                    variants.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.item_code} — {v.variant_name} (Cost: ₹{v.purchase_price})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Received Pairs
                  </label>
                  <input
                    type="number"
                    value={grnReceivedPairs}
                    onChange={(e) => setGrnReceivedPairs(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Accepted Pairs *
                  </label>
                  <input
                    type="number"
                    value={grnAcceptedPairs}
                    onChange={(e) => setGrnAcceptedPairs(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-emerald-700 font-semibold tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Rejected Pairs
                  </label>
                  <input
                    type="number"
                    value={grnRejectedPairs}
                    onChange={(e) => setGrnRejectedPairs(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-rose-700 font-semibold tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Purchase Rate / Pair (₹)
                </label>
                <input
                  type="number"
                  value={grnRate}
                  onChange={(e) => setGrnRate(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 font-semibold tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                />
              </div>

              <div className="p-3.5 bg-slate-50 rounded-[10px] border border-slate-200 flex justify-between items-center text-xs">
                <span className="text-slate-600 font-medium">Inward Value ({grnAcceptedPairs} accepted pairs):</span>
                <span className="text-slate-900 font-semibold text-sm tabular-nums">
                  ₹{(Number(grnAcceptedPairs || 0) * Number(grnRate || 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewGrnOpen(false)}
                  className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium transition-all duration-150 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Inwarding...' : 'Inward to Godown Stock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: NEW PURCHASE ORDER */}
      {isNewPoOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-xl w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[10px] bg-indigo-50 text-indigo-700 flex items-center justify-center">
                  <FileCheck2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-sm">Issue Purchase Order (PO)</h3>
                  <p className="text-[11px] text-slate-500">Send purchase commitment to supplier</p>
                </div>
              </div>
              <button
                onClick={() => setIsNewPoOpen(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePo} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Select Vendor *
                  </label>
                  <select
                    value={poVendor}
                    onChange={(e) => setPoVendor(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                  >
                    {vendors.length === 0 ? (
                      <option value="">No vendors found</option>
                    ) : (
                      vendors.map((v) => (
                        <option key={v.name} value={v.name}>
                          {v.vendor_name || v.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Target Godown *
                  </label>
                  <select
                    value={poGodown}
                    onChange={(e) => setPoGodown(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                  >
                    {godowns.length === 0 ? (
                      <option value="Main Godown (Central)">Main Godown (Central)</option>
                    ) : (
                      godowns.map((g) => (
                        <option key={g.name} value={g.name}>
                          {g.godown_name || g.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Product Variant (SKU) *
                </label>
                <select
                  value={poVariant}
                  onChange={(e) => handlePoVariantChange(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                >
                  {variants.length === 0 ? (
                    <option value="">No variants found</option>
                  ) : (
                    variants.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.item_code} — {v.variant_name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Ordered Pairs *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={poOrderedPairs}
                    onChange={(e) => setPoOrderedPairs(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 font-semibold tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Rate / Pair (₹) *
                  </label>
                  <input
                    type="number"
                    value={poRate}
                    onChange={(e) => setPoRate(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 font-semibold tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Expected Delivery Date
                </label>
                <input
                  type="date"
                  value={poDeliveryDate}
                  onChange={(e) => setPoDeliveryDate(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                />
              </div>

              <div className="p-3.5 bg-slate-50 rounded-[10px] border border-slate-200 flex justify-between items-center text-xs">
                <span className="text-slate-600 font-medium">Estimated PO Total:</span>
                <span className="text-slate-900 font-semibold text-sm tabular-nums">
                  ₹{(Number(poOrderedPairs || 0) * Number(poRate || 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewPoOpen(false)}
                  className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium transition-all duration-150 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Issuing PO...' : 'Issue Purchase Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: NEW VENDOR */}
      {isNewVendorOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-xl w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[10px] bg-indigo-50 text-indigo-700 flex items-center justify-center">
                  <Building className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-sm">Register Footwear Supplier / Vendor</h3>
                  <p className="text-[11px] text-slate-500">Add manufacturer or raw material supplier</p>
                </div>
              </div>
              <button
                onClick={() => setIsNewVendorOpen(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateVendor} className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Vendor / Supplier Company Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Maruti Rubber & Polymer Works"
                  value={vendorName}
                  onChange={(e) => setVendorName(e.target.value)}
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
                    value={vendorContact}
                    onChange={(e) => setVendorContact(e.target.value)}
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
                    value={vendorMobile}
                    onChange={(e) => setVendorMobile(e.target.value)}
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
                  placeholder="orders@supplier.com"
                  value={vendorEmail}
                  onChange={(e) => setVendorEmail(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    City / State
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Rajkot, Gujarat"
                    value={vendorCity}
                    onChange={(e) => setVendorCity(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    GSTIN
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 24AAACM1234F1Z1"
                    value={vendorGst}
                    onChange={(e) => setVendorGst(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 font-mono shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Credit Terms (Days)
                </label>
                <input
                  type="number"
                  value={vendorCreditDays}
                  onChange={(e) => setVendorCreditDays(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 font-semibold tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewVendorOpen(false)}
                  className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium transition-all duration-150 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Registering...' : 'Register Vendor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: NEW GOODS RETURN */}
      {isNewReturnOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-xl w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[10px] bg-rose-50 text-rose-700 flex items-center justify-center">
                  <RotateCcw className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-sm">Record Goods Return (Vendor Return)</h3>
                  <p className="text-[11px] text-slate-500">Return damaged or defective pairs to supplier</p>
                </div>
              </div>
              <button
                onClick={() => setIsNewReturnOpen(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateReturn} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Select Vendor *
                  </label>
                  <select
                    value={retVendor}
                    onChange={(e) => setRetVendor(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                  >
                    {vendors.length === 0 ? (
                      <option value="">No vendors found</option>
                    ) : (
                      vendors.map((v) => (
                        <option key={v.name} value={v.name}>
                          {v.vendor_name || v.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Source Godown *
                  </label>
                  <select
                    value={retGodown}
                    onChange={(e) => setRetGodown(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                  >
                    {godowns.length === 0 ? (
                      <option value="Main Godown (Central)">Main Godown (Central)</option>
                    ) : (
                      godowns.map((g) => (
                        <option key={g.name} value={g.name}>
                          {g.godown_name || g.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Product Variant (SKU) *
                </label>
                <select
                  value={retVariant}
                  onChange={(e) => handleRetVariantChange(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                >
                  {variants.length === 0 ? (
                    <option value="">No variants found</option>
                  ) : (
                    variants.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.item_code} — {v.variant_name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Return Pairs *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={retPairs}
                    onChange={(e) => setRetPairs(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-rose-700 font-semibold tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Debit Rate / Pair (₹) *
                  </label>
                  <input
                    type="number"
                    value={retRate}
                    onChange={(e) => setRetRate(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 font-semibold tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Reason for Return
                </label>
                <select
                  value={retReason}
                  onChange={(e) => setRetReason(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                >
                  <option value="Defective / Quality Issue">Defective / Quality Issue</option>
                  <option value="Wrong Item / SKU Shipped">Wrong Item / SKU Shipped</option>
                  <option value="Excess Quantity / Over-shipment">Excess Quantity / Over-shipment</option>
                  <option value="Packaging Damaged in Transit">Packaging Damaged in Transit</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Remarks / Quality Inspector Notes
                </label>
                <input
                  type="text"
                  placeholder="e.g. Sole detachment noticed on batch #44"
                  value={retNotes}
                  onChange={(e) => setRetNotes(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                />
              </div>

              <div className="p-3.5 bg-slate-50 rounded-[10px] border border-slate-200 flex justify-between items-center text-xs">
                <span className="text-slate-600 font-medium">Total Return Debit Note Value:</span>
                <span className="text-rose-700 font-semibold text-sm tabular-nums">
                  ₹{(Number(retPairs || 0) * Number(retRate || 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewReturnOpen(false)}
                  className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium transition-all duration-150 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Submitting...' : 'Submit Vendor Return'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

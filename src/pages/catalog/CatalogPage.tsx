import React, { useEffect, useState } from 'react';
import { Footprints, Search, QrCode, Tag, CheckCircle2, Plus, X, Layers, Printer } from 'lucide-react';
import { apiClient } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { BarcodeLabel } from '../../components/common/BarcodeLabel';

const DEFAULT_CATEGORIES = [
  { name: 'Men Casual', category_name: 'Men Casual' },
  { name: 'Men Formal', category_name: 'Men Formal' },
  { name: 'Men Sandal', category_name: 'Men Sandal' },
  { name: 'Women Daily Wear', category_name: 'Women Daily Wear' },
  { name: 'Women Ethnic', category_name: 'Women Ethnic' },
  { name: 'Kids Footwear', category_name: 'Kids Footwear' },
];

const DEFAULT_COLORS = [
  { name: 'Black', color_name: 'Black' },
  { name: 'Brown', color_name: 'Brown' },
  { name: 'Tan', color_name: 'Tan' },
  { name: 'White', color_name: 'White' },
  { name: 'Beige', color_name: 'Beige' },
  { name: 'Navy Blue', color_name: 'Navy Blue' },
  { name: 'Cherry', color_name: 'Cherry' },
  { name: 'Grey', color_name: 'Grey' },
];

const DEFAULT_SIZES = [
  { name: '6', size_value: '6' },
  { name: '7', size_value: '7' },
  { name: '8', size_value: '8' },
  { name: '9', size_value: '9' },
  { name: '10', size_value: '10' },
  { name: '11', size_value: '11' },
];

export const CatalogPage: React.FC = () => {
  const { showToast } = useToast();
  const [designs, setDesigns] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>(DEFAULT_CATEGORIES);
  const [colors, setColors] = useState<any[]>(DEFAULT_COLORS);
  const [sizes, setSizes] = useState<any[]>(DEFAULT_SIZES);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Print Barcode Label Modal
  const [printingVariant, setPrintingVariant] = useState<any | null>(null);

  // New Design Modal
  const [isNewDesignOpen, setIsNewDesignOpen] = useState(false);
  const [designName, setDesignName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Men Casual');
  const [selectedColors, setSelectedColors] = useState<string[]>(['Black', 'Brown']);
  const [selectedSizes, setSelectedSizes] = useState<string[]>(['7', '8', '9']);
  const [purchasePrice, setPurchasePrice] = useState('450');
  const [sellingPrice, setSellingPrice] = useState('650');
  const [mrp, setMrp] = useState('999');
  const [submitting, setSubmitting] = useState(false);

  const fetchCatalog = async () => {
    setLoading(true);
    try {
      const [dRes, vRes, cRes, colRes, szRes] = await Promise.allSettled([
        apiClient.get('/api/resource/Product Design?fields=["name","design_name","category","purchase_price","selling_price","mrp","is_active"]&limit_page_length=50&order_by=creation desc'),
        apiClient.get('/api/resource/Product Variant?fields=["name","variant_name","item_code","barcode","color","size","purchase_price","selling_price","mrp"]&limit_page_length=150&order_by=creation desc'),
        apiClient.get('/api/resource/Product Category?fields=["name","category_name"]&limit_page_length=20'),
        apiClient.get('/api/resource/Color Master?fields=["name","color_name"]&limit_page_length=20'),
        apiClient.get('/api/resource/Size Master?fields=["name","size_value"]&limit_page_length=20'),
      ]);

      if (dRes.status === 'fulfilled') setDesigns(dRes.value.data.data || []);
      if (vRes.status === 'fulfilled') setVariants(vRes.value.data.data || []);
      if (cRes.status === 'fulfilled' && cRes.value.data.data?.length > 0) {
        setCategories(cRes.value.data.data);
        setSelectedCategory((prev) => prev || cRes.value.data.data[0].name);
      }
      if (colRes.status === 'fulfilled' && colRes.value.data.data?.length > 0) {
        setColors(colRes.value.data.data);
      }
      if (szRes.status === 'fulfilled' && szRes.value.data.data?.length > 0) {
        setSizes(szRes.value.data.data);
      }
    } catch (err) {
      console.error('Failed to load catalog:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalog();
  }, []);

  const handleCreateDesign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedColors.length === 0 || selectedSizes.length === 0) {
      showToast('Please select at least one color and one size.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      await apiClient.post('/api/resource/Product Design', {
        design_name: designName,
        category: selectedCategory,
        set_type: 'Set of 6',
        purchase_price: parseFloat(purchasePrice) || 0,
        selling_price: parseFloat(sellingPrice) || 0,
        mrp: parseFloat(mrp) || 0,
        is_active: 1,
        colors: selectedColors.map((c) => ({ color: c })),
        sizes: selectedSizes.map((s) => ({ size: s })),
      });

      showToast(`Product Design "${designName}" created! Variants & barcodes generated.`, 'success', 'Catalog Updated');
      setIsNewDesignOpen(false);
      setDesignName('');
      fetchCatalog();
    } catch (err: any) {
      console.error('Error creating design:', err);
      showToast(err.userMessage || 'Failed to create design. Ensure you are signed in.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleColor = (col: string) => {
    setSelectedColors((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col]
    );
  };

  const toggleSize = (sz: string) => {
    setSelectedSizes((prev) =>
      prev.includes(sz) ? prev.filter((s) => s !== sz) : [...prev, sz]
    );
  };

  const filteredVariants = variants.filter(
    (v) =>
      v.variant_name?.toLowerCase().includes(search.toLowerCase()) ||
      v.barcode?.includes(search) ||
      v.color?.toLowerCase().includes(search.toLowerCase()) ||
      v.item_code?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-[1550px] mx-auto">
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold text-slate-900 tracking-tight leading-tight">
            Footwear Catalog & Matrix
          </h1>
          <p className="text-sm text-slate-500 font-normal mt-1">
            500+ design master models, automated SKU matrix (Design → Color → Size), and Code128 barcodes.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-64 sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search SKU, color, barcode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-10 pl-9 pr-4 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 placeholder-slate-500 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
            />
          </div>

          <button
            onClick={() => setIsNewDesignOpen(true)}
            className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>New Design</span>
          </button>
        </div>
      </div>

      {/* 2. Summary KPI Cards on 8px grid with 24px padding */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-slate-300 transition-all duration-150">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Product Designs
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <Footprints className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-[32px] font-semibold text-slate-900 tracking-tight tabular-nums">
              {designs.length}
            </span>
            <span className="text-xs text-slate-400 font-medium ml-2">Active Models</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-slate-300 transition-all duration-150">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Active Variants (SKUs)
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <Tag className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-[32px] font-semibold text-slate-900 tracking-tight tabular-nums">
              {variants.length}
            </span>
            <span className="text-xs text-slate-400 font-medium ml-2">Color × Size combinations</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-slate-300 transition-all duration-150">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Barcoded Items
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <QrCode className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-[32px] font-semibold text-slate-900 tracking-tight tabular-nums">
              {variants.filter((v) => v.barcode).length}
            </span>
            <span className="text-xs text-slate-400 font-medium ml-2">
              / {variants.length} with GS1 12-digit Code128
            </span>
          </div>
        </div>
      </div>

      {/* 3. Variants Matrix Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Product Variants Matrix ({filteredVariants.length})
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            Standard Code128 / EAN barcodes (Prefix: 890)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-500 uppercase tracking-wider text-[11px] font-semibold">
                <th className="py-3 px-6 font-semibold">Item SKU</th>
                <th className="py-3 px-6 font-semibold">Variant Name</th>
                <th className="py-3 px-6 font-semibold">Color</th>
                <th className="py-3 px-6 font-semibold">Size</th>
                <th className="py-3 px-6 font-semibold">Barcode</th>
                <th className="py-3 px-6 font-semibold text-right">Purchase Price</th>
                <th className="py-3 px-6 font-semibold text-right">Selling Price</th>
                <th className="py-3 px-6 font-semibold text-right">MRP</th>
                <th className="py-3 px-6 font-semibold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    Loading footwear catalog from Frappe...
                  </td>
                </tr>
              ) : filteredVariants.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    No matching variants found.
                  </td>
                </tr>
              ) : (
                filteredVariants.map((v) => (
                  <tr key={v.name} className="hover:bg-slate-50/80 transition-colors duration-150">
                    <td className="py-3.5 px-6 font-semibold text-slate-900 font-mono">
                      {v.item_code}
                    </td>
                    <td className="py-3.5 px-6 text-slate-700 font-medium">
                      {v.variant_name}
                    </td>
                    <td className="py-3.5 px-6">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-slate-100 text-[11px] font-medium text-slate-700 border border-slate-200">
                        {v.color}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-slate-800 font-semibold">
                      Size {v.size}
                    </td>
                    <td className="py-3.5 px-6 font-mono text-[11px] text-slate-800">
                      <button
                        onClick={() => setPrintingVariant(v)}
                        title="Click to Print Barcode Sticker Label"
                        className="bg-white hover:bg-slate-50 px-2.5 py-1 rounded-[8px] border border-slate-200 flex items-center gap-1.5 w-fit cursor-pointer transition-all duration-150 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      >
                        <QrCode className="w-3.5 h-3.5 text-slate-500" />
                        <span className="tabular-nums">{v.barcode}</span>
                        <Printer className="w-3.5 h-3.5 text-slate-400 ml-1" />
                      </button>
                    </td>
                    <td className="py-3.5 px-6 text-right text-slate-600 tabular-nums">
                      ₹{Number(v.purchase_price || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-6 text-right font-semibold text-slate-900 tabular-nums">
                      ₹{Number(v.selling_price || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-6 text-right text-slate-500 tabular-nums">
                      ₹{Number(v.mrp || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-6 text-center">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Active
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: NEW PRODUCT DESIGN */}
      {isNewDesignOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[10px] bg-indigo-50 text-indigo-700 flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-sm">Create Product Design</h3>
                  <p className="text-[11px] text-slate-500">Auto-generates Color × Size SKUs and barcodes</p>
                </div>
              </div>
              <button
                onClick={() => setIsNewDesignOpen(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateDesign} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Design Name / Model *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. KF-102 Sport Sandal"
                    value={designName}
                    onChange={(e) => setDesignName(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 placeholder-slate-500 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Category *
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150 cursor-pointer"
                  >
                    {categories.length === 0 ? (
                      <option value="Men Casual">Men Casual</option>
                    ) : (
                      categories.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.category_name || c.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              {/* Multi-Color Selection */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Available Colors ({selectedColors.length} selected)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {colors.map((c) => {
                    const colorVal = c.color_name || c.name;
                    const isSelected = selectedColors.includes(colorVal);
                    return (
                      <button
                        type="button"
                        key={c.name}
                        onClick={() => toggleColor(colorVal)}
                        className={`px-3 py-1.5 rounded-[8px] text-xs font-medium transition-all duration-150 cursor-pointer border ${
                          isSelected
                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-xs'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {colorVal}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Multi-Size Selection */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Available Sizes ({selectedSizes.length} selected)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {sizes.map((s) => {
                    const sizeVal = s.size_value || s.name;
                    const isSelected = selectedSizes.includes(sizeVal);
                    return (
                      <button
                        type="button"
                        key={s.name}
                        onClick={() => toggleSize(sizeVal)}
                        className={`w-9 h-9 rounded-[8px] text-xs font-semibold transition-all duration-150 cursor-pointer border flex items-center justify-center ${
                          isSelected
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {sizeVal}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pricing Matrix */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Purchase Price (₹)
                  </label>
                  <input
                    type="number"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Wholesale Price (₹)
                  </label>
                  <input
                    type="number"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-indigo-700 font-semibold tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    MRP (₹)
                  </label>
                  <input
                    type="number"
                    value={mrp}
                    onChange={(e) => setMrp(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
                  />
                </div>
              </div>

              {/* Expected Variant Count Note */}
              <div className="bg-slate-50 p-3 rounded-[10px] border border-slate-200 text-xs text-slate-600">
                Will auto-generate <span className="font-semibold text-slate-900">{selectedColors.length * selectedSizes.length} SKU variants</span> with standard GS1 12-digit barcodes starting with <code className="font-mono bg-white px-1 py-0.5 rounded border border-slate-200">890...</code>.
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewDesignOpen(false)}
                  className="h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium transition-all duration-150 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[10px] text-xs font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 disabled:opacity-50 cursor-pointer flex items-center gap-2"
                >
                  {submitting ? 'Generating SKUs...' : 'Create & Generate Variants'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: PRINT BARCODE LABEL */}
      {printingVariant && (
        <BarcodeLabel
          variant={printingVariant}
          onClose={() => setPrintingVariant(null)}
        />
      )}
    </div>
  );
};

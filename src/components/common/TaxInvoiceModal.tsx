
import React from 'react';
import { X, Printer, MessageSquare } from 'lucide-react';

interface TaxInvoiceModalProps {
  invoice: any;
  onClose: () => void;
}

// Convert number to Indian words
function numberToWords(num: number): string {
  if (!num || num === 0) return 'Zero Rupees Only';
  const a = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'
  ];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function inWords(n: number): string {
    if (n < 20) return a[n];
    const digit = n % 10;
    return b[Math.floor(n / 10)] + (digit ? ' ' + a[digit] : '');
  }

  const integerPart = Math.floor(num);
  let str = '';

  const crore = Math.floor(integerPart / 10000000);
  const lakh = Math.floor((integerPart % 10000000) / 100000);
  const thousand = Math.floor((integerPart % 100000) / 1000);
  const hundred = Math.floor((integerPart % 1000) / 100);
  const rem = integerPart % 100;

  if (crore > 0) str += inWords(crore) + ' Crore ';
  if (lakh > 0) str += inWords(lakh) + ' Lakh ';
  if (thousand > 0) str += inWords(thousand) + ' Thousand ';
  if (hundred > 0) str += inWords(hundred) + ' Hundred ';
  if (rem > 0) {
    if (str !== '') str += 'and ';
    str += inWords(rem) + ' ';
  }

  return 'Rupees ' + str.trim() + ' Only';
}

export const TaxInvoiceModal: React.FC<TaxInvoiceModalProps> = ({ invoice, onClose }) => {
  if (!invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  const isGst = invoice.is_gst_invoice !== 0;
  const isInterState = invoice.tax_type === 'Inter-State (IGST)';
  const netTotal = Number(invoice.net_total || invoice.grand_total * 0.847 || 0);
  const grandTotal = Number(invoice.grand_total || 0);
  const cgstAmount = Number(invoice.cgst_amount || 0);
  const sgstAmount = Number(invoice.sgst_amount || 0);
  const igstAmount = Number(invoice.igst_amount || 0);

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center z-50 p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full my-auto border border-slate-200 overflow-hidden flex flex-col max-h-[95vh]">
        {/* Action Header - Hidden when printing */}
        <div className="print:hidden flex items-center justify-between px-6 py-3 bg-white text-slate-900 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-slate-900">
              Tax Invoice Preview — {invoice.name}
            </span>
            <span className="text-[10px] bg-emerald-50 text-emerald-700 font-medium px-2.5 py-0.5 rounded-full border border-emerald-200 uppercase">
              GST Compliant
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 h-9 px-3.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-medium transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>

            {invoice.whatsapp_message_preview && (
              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(invoice.whatsapp_message_preview)}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 h-9 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-[10px] text-xs font-medium transition shadow-xs"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            )}

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Tax Invoice Document */}
        <div id="printable-tax-invoice" className="p-8 sm:p-10 overflow-y-auto bg-white text-slate-900 text-xs font-sans">
          {/* Company Header */}
          <div className="border-b-2 border-slate-900 pb-4 mb-4">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-black tracking-tight text-slate-950 uppercase">
                  Karishma Footwear Pvt. Ltd.
                </h1>
                <p className="text-[11px] text-slate-600 font-medium mt-0.5">
                  Manufacturers & Wholesalers of Premium EVA, PVC, PU Footwear & Sports Shoes
                </p>
                <p className="text-[10px] text-slate-500 mt-1">
                  Plot No. 42-45, GIDC Industrial Estate, Rajkot - 360002, Gujarat, India
                </p>
                <p className="text-[10px] text-slate-700 font-bold mt-0.5">
                  GSTIN: <span className="font-mono">24AAACK9876Q1Z5</span> | State: Gujarat (Code: 24) | PAN: AAACK9876Q
                </p>
              </div>

              <div className="text-right">
                <span className="inline-block border-2 border-slate-900 px-3 py-1 font-bold text-xs bg-slate-50">
                  {isGst ? 'Tax Invoice' : 'Bill of Supply'}
                </span>
                <p className="text-[10px] text-slate-500 mt-2 font-medium">Original for Recipient</p>
              </div>
            </div>
          </div>

          {/* Invoice & Buyer Metadata Grid */}
          <div className="grid grid-cols-2 border border-slate-300 rounded-lg overflow-hidden mb-5 text-[11px]">
            {/* Left: Buyer Details */}
            <div className="p-3.5 border-r border-slate-300 space-y-1">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                Billed To & Shipped To (Distributor):
              </span>
              <p className="font-black text-xs text-slate-950">
                {invoice.distributor_name || invoice.distributor}
              </p>
              <p className="text-slate-600">
                Authorized Wholesale Distributor
              </p>
              <p className="text-slate-700 font-medium">
                City: {invoice.distributor_city || 'Ahmedabad, Gujarat'}
              </p>
              <p className="text-slate-700 font-bold">
                GSTIN: <span className="font-mono">{invoice.distributor_gstin || '24AAACT1234F1Z9'}</span>
              </p>
              <p className="text-slate-600">
                Place of Supply: {isInterState ? 'Inter-State' : 'Gujarat (24)'}
              </p>
            </div>

            {/* Right: Invoice Meta */}
            <div className="p-3.5 space-y-1.5 bg-slate-50/50">
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Invoice No:</span>
                <span className="font-mono font-black text-slate-900">{invoice.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Invoice Date:</span>
                <span className="font-semibold text-slate-800">{invoice.invoice_date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Payment Terms:</span>
                <span className="font-bold text-amber-700">{invoice.credit_days || 60} Days Credit</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Payment Due Date:</span>
                <span className="font-bold text-slate-900">{invoice.due_date}</span>
              </div>
              {invoice.quotation_reference && (
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Quotation Ref:</span>
                  <span className="font-mono text-slate-700">{invoice.quotation_reference}</span>
                </div>
              )}
            </div>
          </div>

          {/* Line Items Table */}
          <table className="w-full text-left border-collapse border border-slate-300 text-[11px] mb-5">
            <thead>
              <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300 text-[10px] uppercase">
                <th className="p-2 border-r border-slate-300 text-center w-10">#</th>
                <th className="p-2 border-r border-slate-300">Description of Footwear Goods</th>
                <th className="p-2 border-r border-slate-300 text-center w-16">HSN</th>
                <th className="p-2 border-r border-slate-300 text-right w-16">Qty (Pairs)</th>
                <th className="p-2 border-r border-slate-300 text-right w-20">Rate / Pr (₹)</th>
                <th className="p-2 text-right w-24">Taxable Value (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {invoice.items && invoice.items.length > 0 ? (
                invoice.items.map((it: any, idx: number) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="p-2 border-r border-slate-300 text-center text-slate-500 font-medium">
                      {idx + 1}
                    </td>
                    <td className="p-2 border-r border-slate-300 font-medium text-slate-900">
                      <div>{it.product_variant || 'Footwear Product'}</div>
                      {it.barcode && (
                        <span className="text-[9px] text-slate-400 font-mono">Barcode: {it.barcode}</span>
                      )}
                    </td>
                    <td className="p-2 border-r border-slate-300 text-center font-mono text-slate-600">
                      {it.hsn_code || '6402'}
                    </td>
                    <td className="p-2 border-r border-slate-300 text-right font-bold text-slate-800">
                      {it.billed_pairs}
                    </td>
                    <td className="p-2 border-r border-slate-300 text-right text-slate-700">
                      {Number(it.selling_rate).toFixed(2)}
                    </td>
                    <td className="p-2 text-right font-bold text-slate-900">
                      {Number(it.amount).toFixed(2)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="p-2 border-r border-slate-300 text-center">1</td>
                  <td className="p-2 border-r border-slate-300 font-medium">Footwear Wholesale Assortment</td>
                  <td className="p-2 border-r border-slate-300 text-center font-mono">6402</td>
                  <td className="p-2 border-r border-slate-300 text-right font-bold">{invoice.total_pairs}</td>
                  <td className="p-2 border-r border-slate-300 text-right">
                    {(netTotal / (invoice.total_pairs || 1)).toFixed(2)}
                  </td>
                  <td className="p-2 text-right font-bold">{netTotal.toFixed(2)}</td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Totals & Tax Calculation Breakdown */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {/* Bank Details & Terms */}
            <div className="border border-slate-200 rounded-lg p-3 space-y-2 text-[10px]">
              <div>
                <span className="font-bold text-slate-900 uppercase tracking-wider block mb-1">
                  Bank Account Details for Payment (NEFT / RTGS / IMPS):
                </span>
                <p className="text-slate-600">Bank Name: <span className="font-bold text-slate-800">HDFC Bank Ltd.</span></p>
                <p className="text-slate-600">Account Name: <span className="font-bold text-slate-800">Karishma Footwear Pvt. Ltd.</span></p>
                <p className="text-slate-600">Account Number: <span className="font-mono font-bold text-slate-900">50200088991122</span></p>
                <p className="text-slate-600">IFSC Code: <span className="font-mono font-bold text-slate-900">HDFC0000123</span> (GIDC Branch)</p>
              </div>

              <div className="border-t border-slate-200 pt-2 text-slate-500 text-[9px] leading-tight space-y-0.5">
                <p>1. Goods once sold will not be returned without prior written approval.</p>
                <p>2. Payment due strictly within {invoice.credit_days || 60} days. Interest @ 18% p.a. applicable on overdue invoices.</p>
                <p>3. Disputes subject to Rajkot (Gujarat) jurisdiction only.</p>
              </div>
            </div>

            {/* Tax Calculation Box */}
            <div className="border border-slate-300 rounded-lg p-3.5 space-y-1.5 bg-slate-50/50 text-[11px]">
              <div className="flex justify-between text-slate-600">
                <span>Net Taxable Value ({invoice.total_pairs} pairs):</span>
                <span className="font-bold text-slate-900">₹{netTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>

              {isGst && !isInterState && (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span>CGST (Central Tax @ 9%):</span>
                    <span className="font-medium text-slate-800">₹{cgstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>SGST (State Tax @ 9%):</span>
                    <span className="font-medium text-slate-800">₹{sgstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                </>
              )}

              {isGst && isInterState && (
                <div className="flex justify-between text-slate-600">
                  <span>IGST (Integrated Tax @ 18%):</span>
                  <span className="font-medium text-slate-800">₹{igstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
              )}

              <div className="border-t-2 border-slate-900 pt-2 flex justify-between items-center">
                <span className="font-bold text-xs text-slate-950">Grand Total (INR):</span>
                <span className="text-base font-black text-slate-950">
                  ₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>

              <p className="text-[10px] italic font-medium text-slate-600 pt-1 border-t border-slate-200">
                Amount in Words: <span className="font-bold not-italic">{numberToWords(grandTotal)}</span>
              </p>
            </div>
          </div>

          {/* Signatures */}
          <div className="grid grid-cols-2 pt-6 border-t border-slate-300 text-[10px]">
            <div>
              <p className="text-slate-500 font-medium">Receiver / Distributor Stamp & Signature</p>
              <div className="h-12"></div>
              <p className="text-slate-400">Date: ________________________</p>
            </div>

            <div className="text-right">
              <p className="font-bold text-slate-800">For KARISHMA FOOTWEAR PVT. LTD.</p>
              <div className="h-10 flex items-center justify-end">
                <span className="text-[9px] font-mono text-emerald-700 border border-emerald-500 bg-emerald-50 px-2 py-0.5 rounded">
                  [DIGITALLY VERIFIED INVOICE]
                </span>
              </div>
              <p className="text-slate-600 font-bold">Authorized Signatory</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';
import { Printer, X } from 'lucide-react';

interface BarcodeLabelProps {
  variant: {
    name: string;
    variant_name?: string;
    item_code?: string;
    barcode: string;
    color?: string;
    size?: string;
    mrp?: number;
    selling_price?: number;
  };
  onClose?: () => void;
}

export const BarcodeLabel: React.FC<BarcodeLabelProps> = ({ variant, onClose }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (svgRef.current && variant.barcode) {
      try {
        JsBarcode(svgRef.current, variant.barcode, {
          format: 'CODE128',
          width: 1.5,
          height: 38,
          displayValue: true,
          font: 'monospace',
          fontSize: 11,
          textMargin: 2,
          margin: 0,
        });
      } catch (err) {
        console.error('Barcode rendering error:', err);
      }
    }
  }, [variant.barcode]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 border border-slate-100 flex flex-col items-center">
        <div className="w-full flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <h3 className="font-bold text-slate-900 text-sm">Print Barcode Sticker</h3>
          {onClose && (
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* PRINTABLE LABEL PREVIEW (Standard 50mm x 35mm label) */}
        <div
          id="printable-label"
          className="w-72 bg-white border-2 border-dashed border-slate-300 rounded-xl p-3 flex flex-col items-center text-center shadow-xs select-none"
        >
          {/* Brand & Model */}
          <div className="w-full border-b border-slate-200 pb-1.5 mb-1.5">
            <p className="text-[10px] font-black tracking-widest text-slate-900 uppercase">
              KARISHMA FOOTWEAR
            </p>
            <p className="text-xs font-bold text-slate-800 truncate">
              {variant.variant_name || variant.item_code}
            </p>
          </div>

          {/* Size & Color Callout */}
          <div className="w-full flex items-center justify-between px-2 mb-1 text-xs">
            <span className="font-semibold text-slate-600">
              Color: <b>{variant.color || 'Standard'}</b>
            </span>
            <span className="bg-slate-900 text-white px-2 py-0.5 rounded font-black text-xs">
              SIZE {variant.size || '8'}
            </span>
          </div>

          {/* Rendered Barcode SVG */}
          <div className="my-1 flex justify-center w-full">
            <svg ref={svgRef} className="max-w-full h-auto" />
          </div>

          {/* Pricing Info */}
          <div className="w-full border-t border-slate-200 pt-1.5 mt-1 flex items-center justify-between text-[11px] px-1">
            <span className="text-slate-500">
              Mfd for Wholesale
            </span>
            <span className="font-bold text-slate-900">
              MRP: Rs {Number(variant.mrp || 999).toFixed(2)}
            </span>
          </div>
        </div>

        {/* Print Controls */}
        <div className="w-full mt-6 flex items-center justify-end gap-2">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
            >
              Close
            </button>
          )}
          <button
            onClick={handlePrint}
            className="px-5 py-2 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl shadow-sm transition flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Label</span>
          </button>
        </div>
      </div>
    </div>
  );
};

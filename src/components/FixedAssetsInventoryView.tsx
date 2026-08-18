import React, { useState } from 'react';
import {
  Boxes,
  Layers,
  Plus,
  Download,
  Search,
  CheckCircle,
  FileSpreadsheet,
  Building,
  Truck,
  Cpu,
} from 'lucide-react';
import { FixedAsset, InventoryItem, CurrencyCode } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';
import { exportToExcel } from '../utils/exportEngine';

interface FixedAssetsInventoryViewProps {
  assets: FixedAsset[];
  inventory: InventoryItem[];
  currency: CurrencyCode;
}

export const FixedAssetsInventoryView: React.FC<FixedAssetsInventoryViewProps> = ({
  assets,
  inventory,
  currency,
}) => {
  const [tab, setTab] = useState<'ASSETS' | 'INVENTORY'>('ASSETS');

  const totalAssetCost = assets.reduce((s, a) => s + a.cost, 0);
  const totalCarryingAmount = assets.reduce((s, a) => s + a.carryingAmount, 0);
  const totalInventoryValuation = inventory.reduce((s, i) => s + i.totalValuation, 0);

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-50 text-purple-700 rounded-lg">
              <Boxes className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Fixed Assets Register (IAS 16) & Inventory (IAS 2)</h1>
              <p className="text-xs text-slate-500">
                Carrying amounts, ZIMRA Special Initial Allowance (SIA 25%), and weighted average inventory valuation.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => exportToExcel(tab === 'ASSETS' ? assets : inventory, `Register_${tab}`)}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs cursor-pointer"
            >
              Export Register
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 space-x-2">
        <button
          onClick={() => setTab('ASSETS')}
          className={`pb-2.5 px-3.5 text-xs font-bold transition-colors border-b-2 cursor-pointer ${
            tab === 'ASSETS'
              ? 'border-purple-600 text-purple-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Fixed Assets Register (Carrying: {formatCurrency(totalCarryingAmount, currency)})
        </button>
        <button
          onClick={() => setTab('INVENTORY')}
          className={`pb-2.5 px-3.5 text-xs font-bold transition-colors border-b-2 cursor-pointer ${
            tab === 'INVENTORY'
              ? 'border-purple-600 text-purple-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Inventory Stores (Valuation: {formatCurrency(totalInventoryValuation, currency)})
        </button>
      </div>

      {/* Assets Register View */}
      {tab === 'ASSETS' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-slate-200 font-mono">
              <thead className="bg-slate-100 text-slate-700 font-sans font-bold">
                <tr>
                  <th className="py-2.5 px-3">Asset Tag</th>
                  <th className="py-2.5 px-3 min-w-[200px]">Asset Description</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Acquired</th>
                  <th className="py-2.5 px-3 text-right">Historical Cost</th>
                  <th className="py-2.5 px-3 text-right">Accum Dep (IAS 16)</th>
                  <th className="py-2.5 px-3 text-right font-bold text-slate-900">Carrying Amount</th>
                  <th className="py-2.5 px-3 text-center">ZIMRA Tax Method</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {assets.map(a => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-bold text-slate-900">{a.assetTag}</td>
                    <td className="py-2.5 px-3 font-sans font-medium text-slate-900">{a.name}</td>
                    <td className="py-2.5 px-3 font-sans">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] text-slate-700 font-medium">
                        {a.category}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">{formatDate(a.purchaseDate)}</td>
                    <td className="py-2.5 px-3 text-right font-semibold">{formatCurrency(a.cost, a.currency)}</td>
                    <td className="py-2.5 px-3 text-right text-slate-600">
                      {formatCurrency(a.accumulatedDepreciation, a.currency)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-purple-900 bg-purple-50/40">
                      {formatCurrency(a.carryingAmount, a.currency)}
                    </td>
                    <td className="py-2.5 px-3 text-center font-sans">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {a.taxDepreciationType}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Inventory View */}
      {tab === 'INVENTORY' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-slate-200 font-mono">
              <thead className="bg-slate-100 text-slate-700 font-sans font-bold">
                <tr>
                  <th className="py-2.5 px-3">SKU</th>
                  <th className="py-2.5 px-3 min-w-[220px]">Item Description</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3 text-right">In Stock</th>
                  <th className="py-2.5 px-3 text-right">Unit Cost</th>
                  <th className="py-2.5 px-3 text-right font-bold text-slate-900">Total Valuation</th>
                  <th className="py-2.5 px-3">Warehouse Location</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {inventory.map(item => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-bold text-slate-900">{item.sku}</td>
                    <td className="py-2.5 px-3 font-sans font-medium text-slate-900">{item.name}</td>
                    <td className="py-2.5 px-3 font-sans">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] text-slate-700 font-medium">
                        {item.category}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-semibold">{item.currentStock.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right">{formatCurrency(item.unitCost, item.currency)}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-emerald-800 bg-emerald-50/40">
                      {formatCurrency(item.totalValuation, item.currency)}
                    </td>
                    <td className="py-2.5 px-3 font-sans text-slate-500">{item.location}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import {
  Sliders,
  CheckCircle,
  Clock,
  Shield,
  Plus,
  Edit2,
  Lock,
  Search,
  Download,
  AlertTriangle,
} from 'lucide-react';
import { RegulatoryRule, CurrencyCode } from '../types';
import { formatDate } from '../utils/formatters';
import { exportToExcel } from '../utils/exportEngine';

interface RegulatoryConfigCentreViewProps {
  rules: RegulatoryRule[];
  onUpdateRule: (rule: RegulatoryRule) => void;
  currency: CurrencyCode;
}

export const RegulatoryConfigCentreView: React.FC<RegulatoryConfigCentreViewProps> = ({
  rules,
  onUpdateRule,
  currency,
}) => {
  const [editingRule, setEditingRule] = useState<RegulatoryRule | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredRules = rules.filter(r =>
    r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.ruleType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.statutoryAuthority.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRule) {
      const updated: RegulatoryRule = {
        ...editingRule,
        version: Number((editingRule.version + 0.1).toFixed(1)),
        updatedAt: new Date().toISOString(),
      };
      onUpdateRule(updated);
      setEditingRule(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-slate-100 text-slate-800 rounded-lg">
              <Sliders className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Configurable Zimbabwe Regulatory Rules Engine</h1>
              <p className="text-xs text-slate-500">
                Tax rates, PAYE brackets, NSSA ceilings, SIA capital allowances, AIDS Levy, and versioned statutory parameters.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => exportToExcel(rules, 'Zimbabwe_Regulatory_Statutory_Rules_2026')}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs cursor-pointer"
            >
              Export Rules Matrix
            </button>
          </div>
        </div>
      </div>

      {/* Rules Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs divide-y divide-slate-200">
            <thead className="bg-slate-100 text-slate-700 font-bold">
              <tr>
                <th className="py-2.5 px-3">Authority</th>
                <th className="py-2.5 px-3">Rule Name</th>
                <th className="py-2.5 px-3">Statutory Act Ref</th>
                <th className="py-2.5 px-3 text-right">Active Value / Rate</th>
                <th className="py-2.5 px-3 text-center">Currency</th>
                <th className="py-2.5 px-3">Effective Date</th>
                <th className="py-2.5 px-3 text-center">Version</th>
                <th className="py-2.5 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {filteredRules.map(rule => (
                <tr key={rule.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-bold text-slate-900">{rule.statutoryAuthority}</td>
                  <td className="py-2.5 px-3 font-medium text-slate-900">{rule.name}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">{rule.statutoryActReference}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-700 text-xs">
                    {rule.ruleType.includes('RATE') || rule.ruleType.includes('LEVY')
                      ? `${rule.value}%`
                      : rule.ruleType === 'PAYE_TAX_BANDS'
                      ? 'Tiered (0% - 40%)'
                      : `$${rule.value.toLocaleString()}`}
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono font-semibold">{rule.currency}</td>
                  <td className="py-2.5 px-3 text-slate-600">{formatDate(rule.effectiveFrom)}</td>
                  <td className="py-2.5 px-3 text-center font-mono font-semibold">v{rule.version.toFixed(1)}</td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      onClick={() => setEditingRule(rule)}
                      className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer"
                    >
                      Configure
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Configure Rule Modal */}
      {editingRule && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Configure Regulatory Parameter</h3>
                <p className="text-xs text-slate-500">{editingRule.name}</p>
              </div>
              <button
                onClick={() => setEditingRule(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Parameter Rate / Numeric Value</label>
                <input
                  type="number"
                  step="0.01"
                  value={editingRule.value}
                  onChange={e => setEditingRule({ ...editingRule, value: parseFloat(e.target.value) || 0 })}
                  className="w-full border border-slate-300 rounded-md p-2 font-mono text-sm font-bold text-slate-900"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Statutory Act Reference</label>
                <input
                  type="text"
                  value={editingRule.statutoryActReference}
                  onChange={e => setEditingRule({ ...editingRule, statutoryActReference: e.target.value })}
                  className="w-full border border-slate-300 rounded-md p-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description / Notes</label>
                <textarea
                  rows={2}
                  value={editingRule.description}
                  onChange={e => setEditingRule({ ...editingRule, description: e.target.value })}
                  className="w-full border border-slate-300 rounded-md p-2 text-xs"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditingRule(null)}
                  className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  Update & Version Parameter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

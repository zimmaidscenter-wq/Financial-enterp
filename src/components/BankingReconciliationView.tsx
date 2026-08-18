import React, { useState } from 'react';
import {
  Landmark,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Download,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  Search,
  Filter,
} from 'lucide-react';
import { BankAccount, BankTransaction, CurrencyCode } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';
import { exportToExcel } from '../utils/exportEngine';

interface BankingReconciliationViewProps {
  bankAccounts: BankAccount[];
  transactions: BankTransaction[];
  onUpdateTransactions: (transactions: BankTransaction[]) => void;
  currency: CurrencyCode;
}

export const BankingReconciliationView: React.FC<BankingReconciliationViewProps> = ({
  bankAccounts,
  transactions,
  onUpdateTransactions,
  currency,
}) => {
  const [selectedAccountId, setSelectedAccountId] = useState<string>(bankAccounts[0]?.id || 'BANK-01');
  const [searchTerm, setSearchTerm] = useState('');

  const activeAccount = bankAccounts.find(a => a.id === selectedAccountId) || bankAccounts[0];

  const filteredTransactions = transactions.filter(t =>
    t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.reference.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const matchedCount = transactions.filter(t => t.isMatched).length;
  const unmatchedCount = transactions.filter(t => !t.isMatched).length;

  const handleAutoMatch = () => {
    const updated = transactions.map(t => {
      if (!t.isMatched && Math.abs(t.amount) === 6800.0) {
        return {
          ...t,
          isMatched: true,
          matchedGlTransactionId: 'GL-TR-1005',
          matchType: 'RULE' as const,
          notes: 'Auto-matched by rule: OK Zimbabwe settlement matched to debtor subledger.',
        };
      }
      return t;
    });
    onUpdateTransactions(updated);
  };

  const handleToggleMatch = (id: string) => {
    const updated = transactions.map(t => {
      if (t.id === id) {
        return { ...t, isMatched: !t.isMatched };
      }
      return t;
    });
    onUpdateTransactions(updated);
  };

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-teal-50 text-teal-700 rounded-lg">
              <Landmark className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Banking & Automated Bank Reconciliation</h1>
              <p className="text-xs text-slate-500">
                Stanbic Bank USD & CBZ Bank ZiG feeds, auto-matching rules, unpresented cheques, and reconciliation statement.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleAutoMatch}
              className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Run Auto-Match Rules</span>
            </button>
            <button
              onClick={() => exportToExcel(transactions, 'Bank_Reconciliation_Statement')}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs cursor-pointer"
            >
              Export Rec Statement
            </button>
          </div>
        </div>
      </div>

      {/* Account Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {bankAccounts.map(acc => {
          const isSelected = acc.id === selectedAccountId;
          return (
            <div
              key={acc.id}
              onClick={() => setSelectedAccountId(acc.id)}
              className={`p-4 rounded-xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-teal-50/50 border-teal-500 shadow-sm'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">{acc.bankName}</span>
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {acc.currency}
                </span>
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                {acc.accountName} &bull; Acc: {acc.accountNumber}
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Statement Balance</div>
                  <div className="text-sm font-bold font-mono text-slate-900">
                    {formatCurrency(acc.statementBalance, acc.currency)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase">GL Ledger Balance</div>
                  <div className="text-sm font-bold font-mono text-emerald-700">
                    {formatCurrency(acc.glBalance, acc.currency)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Reconciliation Summary Status Box */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${unmatchedCount === 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
              {unmatchedCount === 0 ? <CheckCircle2 className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-900">
                {unmatchedCount === 0 ? 'Bank Reconciliation in Parity (Fully Balanced)' : 'Reconciliation In-Progress'}
              </h3>
              <p className="text-xs text-slate-500">
                {matchedCount} transactions matched &bull; {unmatchedCount} reconciling items pending allocation.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <div>
              <span className="text-slate-500 font-sans">Bank Balance:</span>{' '}
              <span className="font-bold">{formatCurrency(activeAccount.statementBalance, activeAccount.currency)}</span>
            </div>
            <div>
              <span className="text-slate-500 font-sans">GL Balance:</span>{' '}
              <span className="font-bold text-emerald-700">{formatCurrency(activeAccount.glBalance, activeAccount.currency)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Transactions Feed Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search reference, description..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-md pl-8 pr-3 py-1.5 text-xs text-slate-800"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs divide-y divide-slate-200 font-mono">
            <thead className="bg-slate-100 text-slate-700 font-sans font-bold">
              <tr>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Reference</th>
                <th className="py-2.5 px-3 min-w-[200px]">Description</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3 text-right">Amount ({activeAccount.currency})</th>
                <th className="py-2.5 px-3 text-center">Match Status</th>
                <th className="py-2.5 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {filteredTransactions.map(t => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 text-slate-600">{formatDate(t.date)}</td>
                  <td className="py-2.5 px-3 font-bold text-slate-900">{t.reference}</td>
                  <td className="py-2.5 px-3 font-sans font-medium text-slate-800">{t.description}</td>
                  <td className="py-2.5 px-3 font-sans">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-medium text-slate-700">
                      {t.type}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold">
                    <span className={t.amount >= 0 ? 'text-emerald-700' : 'text-slate-900'}>
                      {formatCurrency(t.amount, activeAccount.currency)}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center font-sans">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        t.isMatched ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {t.isMatched ? 'MATCHED' : 'UNRECONCILED'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center font-sans">
                    <button
                      onClick={() => handleToggleMatch(t.id)}
                      className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer"
                    >
                      {t.isMatched ? 'Unlink' : 'Match'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

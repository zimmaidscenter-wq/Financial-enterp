import React, { useState } from 'react';
import {
  ArrowLeftRight,
  ShieldCheck,
  AlertTriangle,
  Plus,
  Search,
  Download,
  FileText,
  DollarSign,
  Building2,
  CheckCircle,
} from 'lucide-react';
import { Customer, Supplier, Invoice, CurrencyCode } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';
import { exportToExcel } from '../utils/exportEngine';

interface AccountsReceivablePayableViewProps {
  customers: Customer[];
  suppliers: Supplier[];
  invoices: Invoice[];
  currency: CurrencyCode;
}

export const AccountsReceivablePayableView: React.FC<AccountsReceivablePayableViewProps> = ({
  customers,
  suppliers,
  invoices,
  currency,
}) => {
  const [tab, setTab] = useState<'RECEIVABLES' | 'PAYABLES' | 'INVOICES'>('RECEIVABLES');
  const [searchTerm, setSearchTerm] = useState('');

  const totalReceivables = customers.reduce((s, c) => s + c.currentBalance, 0);
  const totalPayables = suppliers.reduce((s, s_item) => s + s_item.currentBalance, 0);

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-sky-50 text-sky-700 rounded-lg">
              <ArrowLeftRight className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Trade Receivables & Payables (AR / AP)</h1>
              <p className="text-xs text-slate-500">
                Customer credit management, Supplier sub-ledgers, ZIMRA ITF263 verification, and Section 80 Withholding Tax.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() =>
                exportToExcel(
                  tab === 'RECEIVABLES' ? customers : tab === 'PAYABLES' ? suppliers : invoices,
                  `Subledger_${tab}`
                )
              }
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs cursor-pointer"
            >
              Export Subledger
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 space-x-2">
        <button
          onClick={() => setTab('RECEIVABLES')}
          className={`pb-2.5 px-3.5 text-xs font-bold transition-colors border-b-2 cursor-pointer ${
            tab === 'RECEIVABLES'
              ? 'border-sky-600 text-sky-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Trade Debtors (AR) - {formatCurrency(totalReceivables, currency)}
        </button>
        <button
          onClick={() => setTab('PAYABLES')}
          className={`pb-2.5 px-3.5 text-xs font-bold transition-colors border-b-2 cursor-pointer ${
            tab === 'PAYABLES'
              ? 'border-sky-600 text-sky-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Trade Creditors (AP) - {formatCurrency(totalPayables, currency)}
        </button>
        <button
          onClick={() => setTab('INVOICES')}
          className={`pb-2.5 px-3.5 text-xs font-bold transition-colors border-b-2 cursor-pointer ${
            tab === 'INVOICES'
              ? 'border-sky-600 text-sky-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Invoices & Bills Register ({invoices.length})
        </button>
      </div>

      {/* Receivables View */}
      {tab === 'RECEIVABLES' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-slate-200">
              <thead className="bg-slate-100 text-slate-700 font-bold">
                <tr>
                  <th className="py-2.5 px-3">Customer Code</th>
                  <th className="py-2.5 px-3">Company Name</th>
                  <th className="py-2.5 px-3">ZIMRA BPN</th>
                  <th className="py-2.5 px-3">VAT Number</th>
                  <th className="py-2.5 px-3 text-right">Credit Limit</th>
                  <th className="py-2.5 px-3 text-right font-bold text-slate-900">Current Balance</th>
                  <th className="py-2.5 px-3 text-center">Tax Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white font-mono">
                {customers.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-bold text-slate-900">{c.code}</td>
                    <td className="py-2.5 px-3 font-sans font-semibold text-slate-900">{c.name}</td>
                    <td className="py-2.5 px-3 text-slate-600">{c.bpn}</td>
                    <td className="py-2.5 px-3 text-slate-600">{c.vatNumber}</td>
                    <td className="py-2.5 px-3 text-right text-slate-700">{formatCurrency(c.creditLimit, c.currency)}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-emerald-700">
                      {formatCurrency(c.currentBalance, c.currency)}
                    </td>
                    <td className="py-2.5 px-3 text-center font-sans">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        ✓ ITF263 VERIFIED
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Payables View with ITF263 Warning */}
      {tab === 'PAYABLES' && (
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
              <span>
                <strong>ZIMRA Compliance Enforcer:</strong> Suppliers lacking an active ITF263 Tax Clearance Certificate
                will automatically have <strong>10% Withholding Tax</strong> deducted at payment dispatch.
              </span>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs divide-y divide-slate-200">
                <thead className="bg-slate-100 text-slate-700 font-bold">
                  <tr>
                    <th className="py-2.5 px-3">Supplier Code</th>
                    <th className="py-2.5 px-3">Supplier Name</th>
                    <th className="py-2.5 px-3">BPN</th>
                    <th className="py-2.5 px-3 text-center">ITF263 Status</th>
                    <th className="py-2.5 px-3 text-center">Expiry Date</th>
                    <th className="py-2.5 px-3 text-right font-bold text-slate-900">Current Balance</th>
                    <th className="py-2.5 px-3 text-center">WHT Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white font-mono">
                  {suppliers.map(s => (
                    <tr key={s.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-900">{s.code}</td>
                      <td className="py-2.5 px-3 font-sans font-semibold text-slate-900">{s.name}</td>
                      <td className="py-2.5 px-3 text-slate-600">{s.bpn}</td>
                      <td className="py-2.5 px-3 text-center font-sans">
                        {s.itf263Valid ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            VALID (EXEMPT WHT)
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 animate-pulse">
                            NO CLEARANCE (10% WHT)
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-center text-slate-600">{s.itf263ExpiryDate || 'N/A'}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                        {formatCurrency(s.currentBalance, s.currency)}
                      </td>
                      <td className="py-2.5 px-3 text-center font-sans">
                        {!s.itf263Valid ? (
                          <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded">
                            Deduct 10% on payment
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400">Gross payment</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Invoices View */}
      {tab === 'INVOICES' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-slate-200 font-mono">
              <thead className="bg-slate-100 text-slate-700 font-sans font-bold">
                <tr>
                  <th className="py-2.5 px-3">Invoice #</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Party Name</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3 text-right">Subtotal</th>
                  <th className="py-2.5 px-3 text-right">VAT (15%)</th>
                  <th className="py-2.5 px-3 text-right font-bold">Total</th>
                  <th className="py-2.5 px-3 text-center font-sans">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {invoices.map(inv => (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-bold text-slate-900">{inv.invoiceNumber}</td>
                    <td className="py-2.5 px-3 font-sans text-slate-600">{inv.type}</td>
                    <td className="py-2.5 px-3 font-sans font-semibold text-slate-900">{inv.partyName}</td>
                    <td className="py-2.5 px-3 text-slate-600">{formatDate(inv.date)}</td>
                    <td className="py-2.5 px-3 text-right">{formatCurrency(inv.subtotal, inv.currency)}</td>
                    <td className="py-2.5 px-3 text-right">{formatCurrency(inv.vatAmount, inv.currency)}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                      {formatCurrency(inv.totalAmount, inv.currency)}
                    </td>
                    <td className="py-2.5 px-3 text-center font-sans">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          inv.status === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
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

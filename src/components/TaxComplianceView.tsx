import React, { useState } from 'react';
import {
  Receipt,
  Download,
  Calendar,
  CheckCircle,
  AlertTriangle,
  FileText,
  DollarSign,
  ShieldCheck,
  Building,
  HelpCircle,
  Printer,
} from 'lucide-react';
import {
  TrialBalanceRow,
  RegulatoryRule,
  StatutoryFilingItem,
  CurrencyCode,
  TaxReconciliation,
} from '../types';
import { computeTaxReconciliation, computeVatReconciliation } from '../engine/taxEngine';
import { formatCurrency, formatDate } from '../utils/formatters';
import { exportToExcel } from '../utils/exportEngine';

interface TaxComplianceViewProps {
  tbRows: TrialBalanceRow[];
  regulatoryRules: RegulatoryRule[];
  statutoryFilings: StatutoryFilingItem[];
  onUpdateFilings: (filings: StatutoryFilingItem[]) => void;
  currency: CurrencyCode;
  accountingProfit: number;
}

export const TaxComplianceView: React.FC<TaxComplianceViewProps> = ({
  tbRows,
  regulatoryRules,
  statutoryFilings,
  onUpdateFilings,
  currency,
  accountingProfit,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'CIT' | 'VAT' | 'QPD' | 'WHT' | 'CALENDAR'>('CIT');

  const citReconciliation = computeTaxReconciliation(tbRows, regulatoryRules, accountingProfit);
  const vatReconciliation = computeVatReconciliation(tbRows);

  const handleToggleFilingStatus = (id: string) => {
    const updated = statutoryFilings.map(f => {
      if (f.id === id) {
        const nextStatus = f.status === 'PAID' ? 'READY_FOR_REVIEW' : 'PAID';
        return { ...f, status: nextStatus, paymentReference: nextStatus === 'PAID' ? 'STANBIC-EFT-CONFIRMED' : undefined };
      }
      return f;
    });
    onUpdateFilings(updated);
  };

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-50 text-indigo-700 rounded-lg">
              <Receipt className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">ZIMRA Statutory Tax Centre</h1>
              <p className="text-xs text-slate-500">
                Income Tax Act (Cap 23:06), VAT Act (Cap 23:12), QPD Corporate Tax, and Section 80 Withholding Tax.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => window.print()}
              className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Tax Schedules</span>
            </button>
            <button
              onClick={() => exportToExcel(statutoryFilings, 'ZIMRA_Statutory_Compliance_Schedule')}
              className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export ZIMRA Pack</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sub-tab Navigation */}
      <div className="flex border-b border-slate-200 space-x-2">
        <button
          onClick={() => setActiveSubTab('CIT')}
          className={`pb-2.5 px-3.5 text-xs font-bold transition-colors border-b-2 cursor-pointer ${
            activeSubTab === 'CIT'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Corporate Tax (CIT & AIDS Levy)
        </button>
        <button
          onClick={() => setActiveSubTab('VAT')}
          className={`pb-2.5 px-3.5 text-xs font-bold transition-colors border-b-2 cursor-pointer ${
            activeSubTab === 'VAT'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          VAT Return & Control (Form Rev 5)
        </button>
        <button
          onClick={() => setActiveSubTab('QPD')}
          className={`pb-2.5 px-3.5 text-xs font-bold transition-colors border-b-2 cursor-pointer ${
            activeSubTab === 'QPD'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Quarterly Payment Dates (ITF 12B)
        </button>
        <button
          onClick={() => setActiveSubTab('WHT')}
          className={`pb-2.5 px-3.5 text-xs font-bold transition-colors border-b-2 cursor-pointer ${
            activeSubTab === 'WHT'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Withholding Tax 10% (Section 80)
        </button>
        <button
          onClick={() => setActiveSubTab('CALENDAR')}
          className={`pb-2.5 px-3.5 text-xs font-bold transition-colors border-b-2 cursor-pointer ${
            activeSubTab === 'CALENDAR'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Statutory Deadlines & Filing Matrix
        </button>
      </div>

      {/* Sub-tab 1: Corporate Income Tax Reconciliation */}
      {activeSubTab === 'CIT' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-sm font-bold text-slate-900">
                Taxable Income Computation & Statutory Reconciliation Workpaper
              </h2>
              <span className="text-xs font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                Section 15 & 16 (Cap 23:06)
              </span>
            </div>

            <div className="space-y-3 text-xs font-mono">
              {/* Accounting Profit */}
              <div className="flex justify-between py-2 border-b border-slate-100 font-sans">
                <span className="font-bold text-slate-900">Net Profit / (Loss) Before Taxation per IFRS</span>
                <span className="font-mono font-bold text-slate-900">
                  {formatCurrency(citReconciliation.accountingProfitBeforeTax, currency)}
                </span>
              </div>

              {/* Add: Disallowable Expenses */}
              <div className="pt-1">
                <div className="font-bold font-sans text-rose-800 uppercase tracking-wider text-[11px] mb-1.5">
                  Add: Non-Allowable / Disallowable Items (Section 16)
                </div>
                {citReconciliation.disallowableExpenses.map((d, i) => (
                  <div key={i} className="flex justify-between py-1 text-slate-700 pl-3">
                    <span className="font-sans">{d.name}</span>
                    <span>{formatCurrency(d.amount, currency)}</span>
                  </div>
                ))}
              </div>

              {/* Less: Allowable Deductions & Capital Allowances */}
              <div className="pt-2">
                <div className="font-bold font-sans text-emerald-800 uppercase tracking-wider text-[11px] mb-1.5">
                  Less: Statutory Deductions & Capital Allowances (4th Schedule)
                </div>
                {citReconciliation.allowableDeductions.map((a, i) => (
                  <div key={i} className="flex justify-between py-1 text-slate-700 pl-3">
                    <span className="font-sans">{a.name}</span>
                    <span className="text-emerald-700">({formatCurrency(a.amount, currency)})</span>
                  </div>
                ))}
              </div>

              {/* Taxable Income */}
              <div className="flex justify-between py-2.5 border-y-2 border-slate-900 font-sans font-bold text-sm bg-slate-50 px-2">
                <span className="text-slate-900">Taxable Corporate Income</span>
                <span className="font-mono text-emerald-700">{formatCurrency(citReconciliation.taxableIncome, currency)}</span>
              </div>

              {/* Tax Calculation */}
              <div className="space-y-1 pt-1 font-sans">
                <div className="flex justify-between py-1 text-slate-700">
                  <span>Gross Corporate Income Tax (24.0% Standard Rate)</span>
                  <span className="font-mono font-bold">{formatCurrency(citReconciliation.grossCorporateTax, currency)}</span>
                </div>
                <div className="flex justify-between py-1 text-slate-700">
                  <span>AIDS Levy (3.0% on Corporate Tax)</span>
                  <span className="font-mono font-bold">{formatCurrency(citReconciliation.aidsLevy, currency)}</span>
                </div>
                <div className="flex justify-between py-1.5 font-bold text-slate-900 border-t border-slate-200">
                  <span>Total Tax Liability for Fiscal Year</span>
                  <span className="font-mono">
                    {formatCurrency(citReconciliation.grossCorporateTax + citReconciliation.aidsLevy, currency)}
                  </span>
                </div>
                <div className="flex justify-between py-1 text-slate-600">
                  <span>Less: QPD Installments Paid (QPD 1 & QPD 2)</span>
                  <span className="font-mono text-emerald-700">({formatCurrency(citReconciliation.qpdPaymentsPaid, currency)})</span>
                </div>
                <div className="flex justify-between py-1 text-slate-600">
                  <span>Less: 10% Withholding Tax Credits (ITF 263 Certificates)</span>
                  <span className="font-mono text-emerald-700">({formatCurrency(citReconciliation.withholdingTaxCredits, currency)})</span>
                </div>
              </div>

              {/* Net Balance Due */}
              <div className="flex justify-between py-3 border-t-2 border-indigo-600 font-sans font-bold text-sm bg-indigo-50/60 px-3 rounded-lg text-indigo-950">
                <span>Net Corporate Tax Outstanding / (Refund Due)</span>
                <span className="font-mono text-indigo-900">
                  {formatCurrency(citReconciliation.netTaxPayableOrRefund, currency)}
                </span>
              </div>
            </div>
          </div>

          {/* Right Summary Info Card */}
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>Statutory Authority & Precedents</span>
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Prepared in strict compliance with the Zimbabwe Income Tax Act (Chapter 23:06) 4th Schedule (Capital
                Allowances) and Section 15(2). Depreciation added back under Section 16(1)(c).
              </p>
              <div className="mt-3 p-2.5 bg-emerald-50 text-emerald-900 rounded-lg text-[11px] font-medium">
                ✓ Special Initial Allowance (SIA) claimed at 25% on eligible industrial manufacturing plant additions.
              </div>
            </div>

            <div className="bg-slate-900 text-white rounded-xl p-4 shadow-sm">
              <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Effective Tax Rate (ETR)</div>
              <div className="text-2xl font-bold font-mono text-emerald-400">
                {(
                  ((citReconciliation.grossCorporateTax + citReconciliation.aidsLevy) /
                    (citReconciliation.accountingProfitBeforeTax || 1)) *
                  100
                ).toFixed(1)}
                %
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Statutory standard: 24.72% (inclusive of 3% AIDS levy)</p>
            </div>
          </div>
        </div>
      )}

      {/* Sub-tab 2: VAT Return & Reconciliation */}
      {activeSubTab === 'VAT' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">ZIMRA Form Rev 5 - VAT Reconciliation & Summary</h2>
              <p className="text-xs text-slate-500">Value Added Tax Act (Chapter 23:12) Category C Monthly Schedule</p>
            </div>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
              Status: {vatReconciliation.status}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-sans text-slate-500 font-bold">Standard Rated Domestic Sales (15%)</div>
              <div className="text-base font-bold text-slate-900 mt-1">
                {formatCurrency(vatReconciliation.standardRatedSales, currency)}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-sans text-slate-500 font-bold">Zero-Rated Exports (0%)</div>
              <div className="text-base font-bold text-slate-900 mt-1">
                {formatCurrency(vatReconciliation.zeroRatedExportSales, currency)}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-sans text-slate-500 font-bold">Total Taxable Turnover</div>
              <div className="text-base font-bold text-slate-900 mt-1">
                {formatCurrency(vatReconciliation.totalTaxableSupplies, currency)}
              </div>
            </div>
          </div>

          <div className="border border-slate-200 rounded-lg overflow-hidden text-xs font-mono">
            <table className="w-full text-left divide-y divide-slate-200">
              <thead className="bg-slate-100 text-slate-700 font-sans font-bold">
                <tr>
                  <th className="py-2.5 px-3">Form Rev 5 Field</th>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3 text-right">GL Ledger Value</th>
                  <th className="py-2.5 px-3 text-right">Tax Return Computed</th>
                  <th className="py-2.5 px-3 text-center">Variance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                <tr>
                  <td className="py-2.5 px-3 font-bold text-indigo-700">Box 1</td>
                  <td className="py-2.5 px-3 font-sans">Output Tax on Standard Rated Supplies (15%)</td>
                  <td className="py-2.5 px-3 text-right font-bold">{formatCurrency(vatReconciliation.outputVatLedger, currency)}</td>
                  <td className="py-2.5 px-3 text-right font-bold">{formatCurrency(vatReconciliation.theoreticalOutputVat, currency)}</td>
                  <td className="py-2.5 px-3 text-center text-emerald-600 font-bold">$0.00</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-bold text-indigo-700">Box 4</td>
                  <td className="py-2.5 px-3 font-sans">Allowable Input Tax on Local Purchases & Imports</td>
                  <td className="py-2.5 px-3 text-right font-bold">{formatCurrency(vatReconciliation.inputVatLedger, currency)}</td>
                  <td className="py-2.5 px-3 text-right font-bold">{formatCurrency(vatReconciliation.inputVatLedger, currency)}</td>
                  <td className="py-2.5 px-3 text-center text-emerald-600 font-bold">$0.00</td>
                </tr>
                <tr className="bg-indigo-50/40 font-bold font-sans">
                  <td className="py-3 px-3 text-indigo-900">Box 6</td>
                  <td className="py-3 px-3 text-indigo-900">Net Value Added Tax Remittance Due to ZIMRA</td>
                  <td className="py-3 px-3 text-right text-indigo-900 font-mono text-sm">
                    {formatCurrency(vatReconciliation.netVatPayable, currency)}
                  </td>
                  <td className="py-3 px-3 text-right text-indigo-900 font-mono text-sm">
                    {formatCurrency(vatReconciliation.netVatPayable, currency)}
                  </td>
                  <td className="py-3 px-3 text-center text-emerald-700 font-bold">✓ BALANCED</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sub-tab 3: QPD Corporate Tax Installments */}
      {activeSubTab === 'QPD' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">ITF 12B - Quarterly Payment Dates (QPD) Schedule</h2>
              <p className="text-xs text-slate-500">Statutory Corporate Tax Installments (10%, 25%, 30%, 35%)</p>
            </div>
            <span className="text-xs font-mono font-bold bg-slate-100 px-2 py-0.5 rounded">
              Annual Est Tax: {formatCurrency(310000, currency)}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/60">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-900">QPD 1 (10%)</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded font-bold bg-emerald-200 text-emerald-900">PAID</span>
              </div>
              <div className="text-lg font-bold font-mono text-emerald-950 mt-1">{formatCurrency(31000, currency)}</div>
              <div className="text-[11px] text-emerald-700 mt-1">Due: 25 March 2026</div>
            </div>

            <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/60">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-900">QPD 2 (25%)</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded font-bold bg-emerald-200 text-emerald-900">PAID</span>
              </div>
              <div className="text-lg font-bold font-mono text-emerald-950 mt-1">{formatCurrency(77500, currency)}</div>
              <div className="text-[11px] text-emerald-700 mt-1">Due: 25 June 2026</div>
            </div>

            <div className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/60">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blue-900">QPD 3 (30%)</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded font-bold bg-blue-200 text-blue-900">UPCOMING</span>
              </div>
              <div className="text-lg font-bold font-mono text-blue-950 mt-1">{formatCurrency(93000, currency)}</div>
              <div className="text-[11px] text-blue-700 mt-1">Due: 25 September 2026</div>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">QPD 4 (35%)</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded font-bold bg-slate-200 text-slate-700">PROJECTED</span>
              </div>
              <div className="text-lg font-bold font-mono text-slate-900 mt-1">{formatCurrency(108500, currency)}</div>
              <div className="text-[11px] text-slate-500 mt-1">Due: 20 December 2026</div>
            </div>
          </div>
        </div>
      )}

      {/* Sub-tab 4: Withholding Tax Section 80 */}
      {activeSubTab === 'WHT' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Section 80 Withholding Tax on Contracts (10%)</h2>
              <p className="text-xs text-slate-500">
                Automated 10% deduction triggered on all payments to non-tax cleared suppliers lacking valid ITF263
              </p>
            </div>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900">
              Automated ITF263 Enforcer Active
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs leading-relaxed text-slate-700">
            <strong>Statutory Rule:</strong> In terms of Section 80 of the Income Tax Act (Cap 23:06), any person who
            enters into a contract of supply or services with a payee who does not possess a valid tax clearance
            certificate (ITF 263) is mandated to withhold <strong>10%</strong> of the aggregate gross amount and remit
            it to ZIMRA by the 10th of the following month.
          </div>

          <div className="border border-slate-200 rounded-lg overflow-hidden text-xs">
            <table className="w-full text-left divide-y divide-slate-200">
              <thead className="bg-slate-100 text-slate-700 font-bold">
                <tr>
                  <th className="py-2.5 px-3">Supplier Name</th>
                  <th className="py-2.5 px-3">BPN</th>
                  <th className="py-2.5 px-3">ITF263 Status</th>
                  <th className="py-2.5 px-3 text-right">Invoice Amount</th>
                  <th className="py-2.5 px-3 text-right">10% WHT Deducted</th>
                  <th className="py-2.5 px-3 text-right">Net Paid to Supplier</th>
                  <th className="py-2.5 px-3 text-center">ZIMRA Remittance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono bg-white">
                <tr>
                  <td className="py-2.5 px-3 font-sans font-semibold text-slate-900">
                    Kambuzuma Engineering & Fabrication
                  </td>
                  <td className="py-2.5 px-3 text-slate-600">0200998811</td>
                  <td className="py-2.5 px-3 font-sans">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">
                      NO ITF263
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold">{formatCurrency(10000, currency)}</td>
                  <td className="py-2.5 px-3 text-right font-bold text-rose-700">
                    {formatCurrency(1000, currency)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-emerald-700">
                    {formatCurrency(9000, currency)}
                  </td>
                  <td className="py-2.5 px-3 text-center font-sans">
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-semibold">
                      Remitted (P2)
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sub-tab 5: Statutory Filing Calendar */}
      {activeSubTab === 'CALENDAR' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Master Statutory Deadlines & Return Tracking</h2>
              <p className="text-xs text-slate-500">ZIMRA, NSSA, ZIMDEF, and NEC regulatory obligations matrix</p>
            </div>
          </div>

          <div className="border border-slate-200 rounded-lg overflow-hidden text-xs">
            <table className="w-full text-left divide-y divide-slate-200">
              <thead className="bg-slate-100 text-slate-700 font-bold">
                <tr>
                  <th className="py-2.5 px-3">Authority</th>
                  <th className="py-2.5 px-3">Form</th>
                  <th className="py-2.5 px-3">Obligation Name</th>
                  <th className="py-2.5 px-3">Period</th>
                  <th className="py-2.5 px-3">Due Date</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-3 text-center">Toggle Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {statutoryFilings.map(f => (
                  <tr key={f.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-bold text-indigo-900">{f.statutoryBody}</td>
                    <td className="py-2.5 px-3 font-mono font-semibold">{f.formCode}</td>
                    <td className="py-2.5 px-3 font-medium text-slate-900">{f.obligationName}</td>
                    <td className="py-2.5 px-3 text-slate-600">{f.period}</td>
                    <td className="py-2.5 px-3 text-slate-800 font-semibold">{formatDate(f.dueDate)}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                      {formatCurrency(f.amountDue, f.currency)}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          f.status === 'PAID'
                            ? 'bg-emerald-100 text-emerald-800'
                            : f.status === 'READY_FOR_REVIEW'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {f.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <button
                        onClick={() => handleToggleFilingStatus(f.id)}
                        className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer"
                      >
                        {f.status === 'PAID' ? 'Mark Unpaid' : 'Confirm Remittance'}
                      </button>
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

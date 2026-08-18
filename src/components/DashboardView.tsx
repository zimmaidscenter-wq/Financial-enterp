import React, { useState } from 'react';
import {
  TrendingUp,
  DollarSign,
  Receipt,
  Users,
  ShieldCheck,
  Landmark,
  ArrowUpRight,
  ArrowDownRight,
  AlertCircle,
  FileCheck,
  Clock,
  Sparkles,
  UploadCloud,
  Layers,
  FileSpreadsheet,
  Calendar,
  BarChart3,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import {
  Company,
  CurrencyCode,
  UserRole,
  FinancialStatementReport,
  JournalEntry,
  Invoice,
  BankTransaction,
  TrialBalanceRow,
  Employee,
} from '../types';
import { formatCurrency, formatPercentage } from '../utils/formatters';
import { KpiDrilldownModal, KpiMetricType } from './KpiDrilldownModal';
import { BulkUploadModal } from './BulkUploadModal';

interface DashboardViewProps {
  company: Company;
  currency: CurrencyCode;
  userRole: UserRole;
  financialReport: FinancialStatementReport;
  financialRatios: any;
  journals?: JournalEntry[];
  invoices?: Invoice[];
  bankTransactions?: BankTransaction[];
  onNavigateToTab: (tab: any) => void;
  onOpenAiAssistant: (context?: any) => void;
  onOpenTraceModal: () => void;
  onUploadTrialBalance?: (rows: TrialBalanceRow[]) => void;
  onUploadJournals?: (journals: JournalEntry[]) => void;
  onUploadBankTransactions?: (txs: BankTransaction[]) => void;
  onUploadInvoices?: (invoices: Invoice[]) => void;
  onUploadEmployees?: (employees: Employee[]) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  company,
  currency,
  userRole,
  financialReport,
  financialRatios,
  journals = [],
  invoices = [],
  bankTransactions = [],
  onNavigateToTab,
  onOpenAiAssistant,
  onOpenTraceModal,
  onUploadTrialBalance,
  onUploadJournals,
  onUploadBankTransactions,
  onUploadInvoices,
  onUploadEmployees,
}) => {
  const is = financialReport.statementOfComprehensiveIncome;
  const bs = financialReport.statementOfFinancialPosition;

  // KPI Modal State
  const [isKpiModalOpen, setIsKpiModalOpen] = useState(false);
  const [selectedKpiMetric, setSelectedKpiMetric] = useState<KpiMetricType>('REVENUE');

  // Bulk Upload Modal State
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false);

  const handleOpenKpi = (metric: KpiMetricType) => {
    setSelectedKpiMetric(metric);
    setIsKpiModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner with Entity Details & Quick Actions */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-6 text-white shadow-md border border-slate-700/60">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-3">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {company.accountingFramework} COMPLIANT
              </span>
              <span className="text-xs text-slate-400">BPN: {company.bpn}</span>
              <span className="text-xs text-slate-400">VAT: {company.vatNumber || 'Exempt'}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white mt-1.5">{company.legalName}</h1>
            <p className="text-xs text-slate-300 mt-0.5">
              Financial Year {company.currentFinancialYear} &bull; Functional Currency: {company.functionalCurrency} &bull; Active Role: {userRole}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Bulk Upload Button */}
            <button
              onClick={() => setIsBulkUploadOpen(true)}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
              title="Bulk import Trial Balances, Journal Batches, Bank Statements, Invoices or Payroll"
            >
              <UploadCloud className="h-4 w-4" />
              <span>Bulk Ingestion</span>
            </button>

            <button
              onClick={onOpenTraceModal}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-600 transition-colors cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Trace Transaction</span>
            </button>

            <button
              onClick={() => onNavigateToTab('board-packs')}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-600 transition-colors cursor-pointer"
            >
              <FileCheck className="h-4 w-4 text-indigo-400" />
              <span>Generate Board Pack</span>
            </button>
          </div>
        </div>
      </div>

      {/* Primary Financial Metric Cards (Interactive Drill-downs for EBITDA, Revenue, Cash & Taxes) */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Key Financial Indicators (Click any card to open granular trends & underlying transactions)
          </h2>
          <span className="text-[11px] text-emerald-700 font-semibold hidden sm:inline">
            Interactive Analytics Enabled &bull; Live General Ledger Linkage
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Metric 1: Revenue (Clickable KPI Modal) */}
          <div
            onClick={() => handleOpenKpi('REVENUE')}
            className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs hover:border-emerald-500 hover:shadow-md transition-all cursor-pointer group relative overflow-hidden"
          >
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider group-hover:text-slate-900 transition-colors">
                Gross Revenue (YTD)
              </span>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
            <div className="text-xl font-extrabold text-slate-900 tracking-tight">
              {formatCurrency(is.revenue, currency)}
            </div>
            <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-100">
              <div className="flex items-center text-[11px] text-emerald-600 font-semibold space-x-1">
                <ArrowUpRight className="h-3.5 w-3.5" />
                <span>+14.2% YoY</span>
              </div>
              <span className="text-[10px] font-bold text-slate-400 group-hover:text-emerald-700 flex items-center space-x-0.5">
                <span>View Trends</span>
                <ExternalLink className="h-2.5 w-2.5" />
              </span>
            </div>
          </div>

          {/* Metric 2: Operating EBITDA (Clickable KPI Modal) */}
          <div
            onClick={() => handleOpenKpi('EBITDA')}
            className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs hover:border-indigo-500 hover:shadow-md transition-all cursor-pointer group relative overflow-hidden"
          >
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider group-hover:text-slate-900 transition-colors">
                Operating EBITDA
              </span>
              <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <DollarSign className="h-4 w-4" />
              </div>
            </div>
            <div className="text-xl font-extrabold text-slate-900 tracking-tight">
              {formatCurrency(is.operatingProfitEbitda, currency)}
            </div>
            <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-100">
              <div className="text-[11px] text-indigo-700 font-semibold">
                <span>Margin: {formatPercentage(financialRatios.ebitdaMarginPct)}</span>
              </div>
              <span className="text-[10px] font-bold text-slate-400 group-hover:text-indigo-700 flex items-center space-x-0.5">
                <span>Waterfall & Ledger</span>
                <ExternalLink className="h-2.5 w-2.5" />
              </span>
            </div>
          </div>

          {/* Metric 3: Liquid Cash & Bank (Clickable KPI Modal) */}
          <div
            onClick={() => handleOpenKpi('CASH')}
            className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs hover:border-teal-500 hover:shadow-md transition-all cursor-pointer group relative overflow-hidden"
          >
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider group-hover:text-slate-900 transition-colors">
                Cash & Bank Balances
              </span>
              <div className="p-2 rounded-lg bg-teal-50 text-teal-600 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                <Landmark className="h-4 w-4" />
              </div>
            </div>
            <div className="text-xl font-extrabold text-slate-900 tracking-tight">
              {formatCurrency(bs.currentAssets.cashAndCashEquivalents, currency)}
            </div>
            <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-100">
              <div className="text-[11px] text-teal-700 font-semibold truncate max-w-[130px]">
                <span>Stanbic USD + CBZ</span>
              </div>
              <span className="text-[10px] font-bold text-slate-400 group-hover:text-teal-700 flex items-center space-x-0.5">
                <span>Bank Feeds</span>
                <ExternalLink className="h-2.5 w-2.5" />
              </span>
            </div>
          </div>

          {/* Metric 4: Statutory & Tax Liabilities (Clickable KPI Modal) */}
          <div
            onClick={() => handleOpenKpi('STATUTORY_TAX')}
            className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs hover:border-rose-500 hover:shadow-md transition-all cursor-pointer group relative overflow-hidden"
          >
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider group-hover:text-slate-900 transition-colors">
                ZIMRA & Statutory Accruals
              </span>
              <div className="p-2 rounded-lg bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white transition-colors">
                <Receipt className="h-4 w-4" />
              </div>
            </div>
            <div className="text-xl font-extrabold text-slate-900 tracking-tight">
              {formatCurrency(bs.currentLiabilities.currentTaxPayable + 52050, currency)}
            </div>
            <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-100">
              <div className="text-[11px] text-rose-700 font-medium truncate max-w-[130px]">
                <span>VAT Rev 5 + PAYE</span>
              </div>
              <span className="text-[10px] font-bold text-slate-400 group-hover:text-rose-700 flex items-center space-x-0.5">
                <span>Tax Breakdown</span>
                <ExternalLink className="h-2.5 w-2.5" />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Operational Highlights & Financial Health Ratios */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Financial Ratios & Performance Insights */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Key Ratio Grid with Clickable Drilldowns */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center justify-between">
              <span>Financial Health & Liquidity Ratios (IFRS Compliant)</span>
              <span className="text-xs text-slate-400 font-normal">Click any ratio for components & trends</span>
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              
              {/* Ratio 1: Current Ratio */}
              <div
                onClick={() => handleOpenKpi('CURRENT_RATIO')}
                className="p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-blue-400 hover:bg-blue-50/30 transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                  <span>Current Ratio</span>
                  <ExternalLink className="h-2.5 w-2.5 opacity-0 group-hover:opacity-100 text-blue-600 transition-opacity" />
                </div>
                <div className="text-base font-bold text-slate-900 mt-0.5">{financialRatios.currentRatio}x</div>
                <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">Benchmark: &gt; 1.5x</div>
              </div>

              {/* Ratio 2: Quick Ratio */}
              <div
                onClick={() => handleOpenKpi('QUICK_RATIO')}
                className="p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-cyan-400 hover:bg-cyan-50/30 transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                  <span>Quick Acid Ratio</span>
                  <ExternalLink className="h-2.5 w-2.5 opacity-0 group-hover:opacity-100 text-cyan-600 transition-opacity" />
                </div>
                <div className="text-base font-bold text-slate-900 mt-0.5">{financialRatios.quickRatio}x</div>
                <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">Benchmark: &gt; 1.0x</div>
              </div>

              {/* Ratio 3: Debtor Days */}
              <div
                onClick={() => handleOpenKpi('DSO')}
                className="p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-amber-400 hover:bg-amber-50/30 transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                  <span>Debtor Days (DSO)</span>
                  <ExternalLink className="h-2.5 w-2.5 opacity-0 group-hover:opacity-100 text-amber-600 transition-opacity" />
                </div>
                <div className="text-base font-bold text-slate-900 mt-0.5">{financialRatios.dsoDays} Days</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Target: 30 Days</div>
              </div>

              {/* Ratio 4: ROE */}
              <div
                onClick={() => handleOpenKpi('ROE')}
                className="p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-emerald-400 hover:bg-emerald-50/30 transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                  <span>Return on Equity</span>
                  <ExternalLink className="h-2.5 w-2.5 opacity-0 group-hover:opacity-100 text-emerald-600 transition-opacity" />
                </div>
                <div className="text-base font-bold text-slate-900 mt-0.5">{formatPercentage(financialRatios.returnOnEquity)}</div>
                <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">Annualized</div>
              </div>
            </div>
          </div>

          {/* Quick Bulk Ingestion Banner Card */}
          <div className="bg-gradient-to-r from-emerald-950 to-slate-900 rounded-xl p-5 border border-emerald-800/40 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <UploadCloud className="h-5 w-5 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">Bulk Data Ingestion & Migration Center</h3>
              </div>
              <p className="text-xs text-slate-300 max-w-lg leading-relaxed">
                Need to ingest opening Trial Balances, ERP journal batches, bank statement CSVs, customer invoices, or payroll registers? Use our automated double-entry validation parser.
              </p>
            </div>
            <button
              onClick={() => setIsBulkUploadOpen(true)}
              className="px-4 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md transition-all whitespace-nowrap cursor-pointer"
            >
              Launch Bulk Uploader &rarr;
            </button>
          </div>

          {/* Revenue Breakdown & Department Activity */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900 mb-3 flex items-center justify-between">
              <span>Operating Segment Performance (Harare & Bulawayo)</span>
              <button
                onClick={() => handleOpenKpi('REVENUE')}
                className="text-xs text-emerald-700 hover:underline font-semibold cursor-pointer flex items-center space-x-1"
              >
                <span>Drill Down into Segments &rarr;</span>
              </button>
            </h2>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-800 mb-1">
                  <span>Standard Rated Commercial Sales (Domestic Market - 15% VAT)</span>
                  <span>{formatCurrency(1850000, currency)} (80.4%)</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-600 rounded-full" style={{ width: '80.4%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-800 mb-1">
                  <span>Regional Export Sales (SADC Zero-Rated 0% VAT)</span>
                  <span>{formatCurrency(450000, currency)} (19.6%)</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-teal-500 rounded-full" style={{ width: '19.6%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Statutory Deadlines & Compliance Status */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-1.5">
                <Clock className="h-4 w-4 text-indigo-600" />
                <span>Statutory Compliance Calendar</span>
              </h2>
              <span className="text-[11px] px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded font-semibold">
                August 2026
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div
                onClick={() => handleOpenKpi('STATUTORY_TAX')}
                className="p-2.5 rounded-lg border border-slate-100 bg-slate-50 hover:bg-amber-50/50 hover:border-amber-200 transition-all cursor-pointer flex items-center justify-between"
              >
                <div>
                  <div className="font-bold text-slate-900">ZIMRA VAT Return (Rev 5)</div>
                  <div className="text-[11px] text-slate-500">Due: 25 August 2026 &bull; Amount: $52,050</div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                  READY FOR REVIEW
                </span>
              </div>

              <div
                onClick={() => onNavigateToTab('payroll')}
                className="p-2.5 rounded-lg border border-slate-100 bg-slate-50 hover:bg-slate-100 transition-all cursor-pointer flex items-center justify-between"
              >
                <div>
                  <div className="font-bold text-slate-900">PAYE & AIDS Levy (Form P2)</div>
                  <div className="text-[11px] text-slate-500">Due: 10 August 2026 &bull; Remitted</div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">PAID</span>
              </div>

              <div
                onClick={() => onNavigateToTab('payroll')}
                className="p-2.5 rounded-lg border border-slate-100 bg-slate-50 hover:bg-slate-100 transition-all cursor-pointer flex items-center justify-between"
              >
                <div>
                  <div className="font-bold text-slate-900">NSSA POBS Pension (P4)</div>
                  <div className="text-[11px] text-slate-500">Due: 10 August 2026 &bull; Remitted</div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">PAID</span>
              </div>

              <div
                onClick={() => handleOpenKpi('STATUTORY_TAX')}
                className="p-2.5 rounded-lg border border-slate-100 bg-slate-50 hover:bg-blue-50/50 hover:border-blue-200 transition-all cursor-pointer flex items-center justify-between"
              >
                <div>
                  <div className="font-bold text-slate-900">ZIMRA QPD 3 (30% CIT)</div>
                  <div className="text-[11px] text-slate-500">Due: 25 Sept 2026 &bull; Est: $93,000</div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">IN PROGRESS</span>
              </div>
            </div>

            <button
              onClick={() => onNavigateToTab('tax-compliance')}
              className="w-full mt-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer text-center"
            >
              Open Statutory & Tax Centre &rarr;
            </button>
          </div>

          {/* AI Financial Copilot Prompt Box */}
          <div className="bg-gradient-to-br from-emerald-900 to-slate-900 text-white rounded-xl p-5 shadow-xs border border-emerald-700/50">
            <div className="flex items-center space-x-2 mb-2">
              <Sparkles className="h-4 w-4 text-emerald-400 animate-spin-slow" />
              <h3 className="font-bold text-xs uppercase tracking-wider text-emerald-300">
                AI Chartered Accountant Advisory
              </h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed mb-3">
              "Trial balance parity is verified. Gross profit margin is stable at 52.8%. Review QPD3 provision prior to September 25 statutory deadline."
            </p>
            <button
              onClick={() =>
                onOpenAiAssistant({
                  topic: 'Executive Dashboard Advisory',
                  revenue: is.revenue,
                  ebitda: is.operatingProfitEbitda,
                  ratios: financialRatios,
                })
              }
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer text-center"
            >
              Ask AI Financial Copilot &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* KPI Detailed Trend & Underlying Transactions Modal */}
      <KpiDrilldownModal
        isOpen={isKpiModalOpen}
        onClose={() => setIsKpiModalOpen(false)}
        initialMetric={selectedKpiMetric}
        company={company}
        currency={currency}
        financialReport={financialReport}
        financialRatios={financialRatios}
        journals={journals}
        invoices={invoices}
        bankTransactions={bankTransactions}
        onOpenTraceModal={onOpenTraceModal}
        onOpenAiAssistant={onOpenAiAssistant}
      />

      {/* Bulk Upload Modal */}
      <BulkUploadModal
        isOpen={isBulkUploadOpen}
        onClose={() => setIsBulkUploadOpen(false)}
        currency={currency}
        onUploadTrialBalance={onUploadTrialBalance || (() => {})}
        onUploadJournals={onUploadJournals || (() => {})}
        onUploadBankTransactions={onUploadBankTransactions || (() => {})}
        onUploadInvoices={onUploadInvoices || (() => {})}
        onUploadEmployees={onUploadEmployees || (() => {})}
        onNavigateToTab={onNavigateToTab}
      />
    </div>
  );
};

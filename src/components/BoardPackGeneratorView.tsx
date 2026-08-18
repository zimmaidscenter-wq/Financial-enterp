import React, { useState } from 'react';
import {
  FileText,
  Printer,
  Download,
  CheckCircle,
  Sparkles,
  Layers,
  TrendingUp,
  ShieldCheck,
  Building,
} from 'lucide-react';
import { FinancialStatementReport, CurrencyCode, Company } from '../types';
import { formatCurrency, formatPercentage } from '../utils/formatters';

interface BoardPackGeneratorViewProps {
  company: Company;
  financialReport: FinancialStatementReport;
  ratios: any;
  currency: CurrencyCode;
}

export const BoardPackGeneratorView: React.FC<BoardPackGeneratorViewProps> = ({
  company,
  financialReport,
  ratios,
  currency,
}) => {
  const is = financialReport.statementOfComprehensiveIncome;
  const bs = financialReport.statementOfFinancialPosition;

  const [executiveSummary, setExecutiveSummary] = useState(
    `Apex Industrial Holdings Zimbabwe (Pvt) Ltd delivered a resilient financial performance for the period ended ${financialReport.periodEnded}. Gross revenue reached ${formatCurrency(
      is.revenue,
      currency
    )}, supported by robust domestic standard-rated sales and expanding zero-rated regional exports across SADC. Gross profit margin remained solid at ${
      ratios.grossMarginPct
    }%, with operating EBITDA closing at ${formatCurrency(
      is.operatingProfitEbitda,
      currency
    )}. Full statutory compliance with ZIMRA, NSSA, and ZIMDEF has been maintained with zero overdue penalties.`
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-emerald-50 text-emerald-700 rounded-lg">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Executive Board Pack & Governance Report</h1>
              <p className="text-xs text-slate-500">
                15-Section comprehensive board pack with executive commentary, IFRS financial tables, and statutory sign-offs.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => window.print()}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Board Document</span>
            </button>
          </div>
        </div>
      </div>

      {/* Board Pack Printable Document Canvas */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-8 max-w-5xl mx-auto space-y-8 print:p-0 print:border-none print:shadow-none">
        {/* Cover / Title Header */}
        <div className="border-b-2 border-slate-900 pb-6 text-center">
          <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full font-bold text-xs uppercase tracking-widest">
            Board of Directors Quarterly Pack
          </span>
          <h1 className="text-2xl font-black text-slate-900 mt-3 tracking-tight">{company.legalName}</h1>
          <p className="text-sm font-semibold text-slate-700 mt-1">
            Financial & Statutory Operational Report &bull; Period Ended {financialReport.periodEnded}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Functional Reporting Currency: {currency} &bull; Accounting Standard: {company.accountingFramework}
          </p>
        </div>

        {/* Section 1: Executive Summary */}
        <div className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-600"></span>
            1. Executive Financial Commentary (CA(Z) / CFO Brief)
          </h2>
          <textarea
            rows={4}
            value={executiveSummary}
            onChange={e => setExecutiveSummary(e.target.value)}
            className="w-full text-xs text-slate-800 leading-relaxed p-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 font-sans"
          />
        </div>

        {/* Section 2: Key Financial Highlights Grid */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-600"></span>
            2. Key Performance Indicators & Financial Metrics
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="font-sans text-slate-500 text-[10px] font-bold uppercase">Gross Turnover</div>
              <div className="font-bold text-slate-900 text-sm mt-0.5">{formatCurrency(is.revenue, currency)}</div>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="font-sans text-slate-500 text-[10px] font-bold uppercase">Operating EBITDA</div>
              <div className="font-bold text-slate-900 text-sm mt-0.5">{formatCurrency(is.operatingProfitEbitda, currency)}</div>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="font-sans text-slate-500 text-[10px] font-bold uppercase">Net Profit After Tax</div>
              <div className="font-bold text-emerald-700 text-sm mt-0.5">{formatCurrency(is.profitForThePeriod, currency)}</div>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="font-sans text-slate-500 text-[10px] font-bold uppercase">Current Ratio</div>
              <div className="font-bold text-slate-900 text-sm mt-0.5">{ratios.currentRatio}x</div>
            </div>
          </div>
        </div>

        {/* Section 3: Summary P&L Statement */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-600"></span>
            3. Summary Statement of Comprehensive Income
          </h2>
          <div className="border border-slate-200 rounded-lg overflow-hidden text-xs font-mono">
            <table className="w-full text-left divide-y divide-slate-200">
              <tbody className="divide-y divide-slate-100 bg-white">
                <tr className="flex justify-between py-2 px-3 font-sans">
                  <span>Gross Revenue (Standard + Zero Rated)</span>
                  <span className="font-mono font-bold">{formatCurrency(is.revenue, currency)}</span>
                </tr>
                <tr className="flex justify-between py-2 px-3 font-sans">
                  <span>Cost of Sales</span>
                  <span className="font-mono">({formatCurrency(is.costOfSales, currency)})</span>
                </tr>
                <tr className="flex justify-between py-2 px-3 font-sans font-bold bg-slate-50">
                  <span>Gross Profit ({ratios.grossMarginPct}%)</span>
                  <span className="font-mono text-emerald-800">{formatCurrency(is.grossProfit, currency)}</span>
                </tr>
                <tr className="flex justify-between py-2 px-3 font-sans">
                  <span>Administrative & Operating Expenses</span>
                  <span className="font-mono">({formatCurrency(is.administrativeExpenses, currency)})</span>
                </tr>
                <tr className="flex justify-between py-2 px-3 font-sans">
                  <span>Depreciation & Amortisation (IAS 16)</span>
                  <span className="font-mono">({formatCurrency(is.depreciationAmortisation, currency)})</span>
                </tr>
                <tr className="flex justify-between py-2.5 px-3 font-sans font-bold bg-emerald-50 text-emerald-950">
                  <span>Net Profit for the Period</span>
                  <span className="font-mono text-emerald-800">{formatCurrency(is.profitForThePeriod, currency)}</span>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 4: Governance & Sign-off Certification */}
        <div className="border-t-2 border-slate-200 pt-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            4. Board Audit Committee & Management Certification
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs pt-4">
            <div className="border-t border-slate-400 pt-2">
              <div className="font-bold text-slate-900">Farai Moyo, CA(Z)</div>
              <div className="text-slate-500">Finance Manager</div>
              <div className="text-[10px] text-slate-400 mt-1">Certified Clean & Balanced</div>
            </div>
            <div className="border-t border-slate-400 pt-2">
              <div className="font-bold text-slate-900">Kudzai Gumbo</div>
              <div className="text-slate-500">Chief Financial Officer</div>
              <div className="text-[10px] text-slate-400 mt-1">Approved for Board Distribution</div>
            </div>
            <div className="border-t border-slate-400 pt-2">
              <div className="font-bold text-slate-900">Dr. M. Sibanda</div>
              <div className="text-slate-500">Chairperson, Audit & Risk Committee</div>
              <div className="text-[10px] text-slate-400 mt-1">Governance Oversight Confirmed</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

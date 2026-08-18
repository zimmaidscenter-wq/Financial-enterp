import React, { useState } from 'react';
import {
  BarChart3,
  Download,
  Printer,
  FileSpreadsheet,
  CheckCircle2,
  TrendingUp,
  Layers,
  FileText,
  Percent,
} from 'lucide-react';
import { FinancialStatementReport, CurrencyCode } from '../types';
import { formatCurrency, formatPercentage } from '../utils/formatters';
import { exportToExcel } from '../utils/exportEngine';

interface FinancialStatementsViewProps {
  report: FinancialStatementReport;
  ratios: any;
  currency: CurrencyCode;
}

export const FinancialStatementsView: React.FC<FinancialStatementsViewProps> = ({
  report,
  ratios,
  currency,
}) => {
  const [statementType, setStatementType] = useState<'IS' | 'BS' | 'CF' | 'EQUITY' | 'RATIOS'>('IS');

  const is = report.statementOfComprehensiveIncome;
  const bs = report.statementOfFinancialPosition;

  return (
    <div className="space-y-4">
      {/* Top Header Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-emerald-50 text-emerald-700 rounded-lg">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">IFRS Financial Statements & Disclosures</h1>
              <p className="text-xs text-slate-500">
                {report.companyName} &bull; Period ended {report.periodEnded} &bull; {report.framework}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => window.print()}
              className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print / PDF</span>
            </button>
            <button
              onClick={() =>
                exportToExcel(
                  [
                    { Metric: 'Revenue', Amount: is.revenue },
                    { Metric: 'Cost of Sales', Amount: is.costOfSales },
                    { Metric: 'Gross Profit', Amount: is.grossProfit },
                    { Metric: 'Operating EBITDA', Amount: is.operatingProfitEbitda },
                    { Metric: 'Net Profit For Period', Amount: is.profitForThePeriod },
                    { Metric: 'Total Assets', Amount: bs.totalAssets },
                    { Metric: 'Total Equity & Liabilities', Amount: bs.totalEquityAndLiabilities },
                  ],
                  `Financial_Statements_${report.periodEnded}`
                )
              }
              className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Statements</span>
            </button>
          </div>
        </div>
      </div>

      {/* Statement Tabs */}
      <div className="flex border-b border-slate-200 space-x-2">
        <button
          onClick={() => setStatementType('IS')}
          className={`pb-2.5 px-3.5 text-xs font-bold transition-colors border-b-2 cursor-pointer ${
            statementType === 'IS'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Statement of Comprehensive Income (P&L)
        </button>
        <button
          onClick={() => setStatementType('BS')}
          className={`pb-2.5 px-3.5 text-xs font-bold transition-colors border-b-2 cursor-pointer ${
            statementType === 'BS'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Statement of Financial Position (Balance Sheet)
        </button>
        <button
          onClick={() => setStatementType('CF')}
          className={`pb-2.5 px-3.5 text-xs font-bold transition-colors border-b-2 cursor-pointer ${
            statementType === 'CF'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Statement of Cash Flows (IAS 7)
        </button>
        <button
          onClick={() => setStatementType('EQUITY')}
          className={`pb-2.5 px-3.5 text-xs font-bold transition-colors border-b-2 cursor-pointer ${
            statementType === 'EQUITY'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Statement of Changes in Equity
        </button>
        <button
          onClick={() => setStatementType('RATIOS')}
          className={`pb-2.5 px-3.5 text-xs font-bold transition-colors border-b-2 cursor-pointer ${
            statementType === 'RATIOS'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Key Performance Ratios
        </button>
      </div>

      {/* Statement of Comprehensive Income */}
      {statementType === 'IS' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 max-w-4xl mx-auto space-y-4">
          <div className="text-center border-b border-slate-200 pb-4">
            <h2 className="text-base font-bold text-slate-900">{report.companyName}</h2>
            <p className="text-sm font-semibold text-slate-700">Statement of Profit or Loss and Other Comprehensive Income</p>
            <p className="text-xs text-slate-500">For the period ended {report.periodEnded} (Expressed in {currency})</p>
          </div>

          <div className="font-mono text-xs divide-y divide-slate-100">
            {/* Revenue */}
            <div className="flex justify-between py-2.5">
              <span className="font-sans font-medium text-slate-800">Revenue from Contracts with Customers (IFRS 15)</span>
              <span className="font-bold text-slate-900">{formatCurrency(is.revenue, currency)}</span>
            </div>

            {/* Cost of Sales */}
            <div className="flex justify-between py-2.5">
              <span className="font-sans font-medium text-slate-800">Cost of Sales</span>
              <span className="text-slate-700">({formatCurrency(is.costOfSales, currency)})</span>
            </div>

            {/* Gross Profit */}
            <div className="flex justify-between py-2.5 font-sans font-bold bg-slate-50 px-2 text-sm text-slate-900">
              <span>Gross Profit</span>
              <span className="font-mono text-emerald-800">{formatCurrency(is.grossProfit, currency)}</span>
            </div>

            {/* Other Operating Income */}
            <div className="flex justify-between py-2.5">
              <span className="font-sans font-medium text-slate-800">Other Operating Income (Foreign Exchange Gains)</span>
              <span>{formatCurrency(is.otherOperatingIncome, currency)}</span>
            </div>

            {/* Admin Expenses */}
            <div className="flex justify-between py-2.5">
              <span className="font-sans font-medium text-slate-800">Administrative & Operating Expenses</span>
              <span className="text-slate-700">({formatCurrency(is.administrativeExpenses, currency)})</span>
            </div>

            {/* EBITDA */}
            <div className="flex justify-between py-2.5 font-sans font-bold bg-slate-50 px-2 text-slate-900">
              <span>Operating Profit Before Depreciation & Finance Costs (EBITDA)</span>
              <span className="font-mono">{formatCurrency(is.operatingProfitEbitda, currency)}</span>
            </div>

            {/* Depreciation */}
            <div className="flex justify-between py-2.5">
              <span className="font-sans font-medium text-slate-800">Depreciation and Amortisation Expense (IAS 16)</span>
              <span className="text-slate-700">({formatCurrency(is.depreciationAmortisation, currency)})</span>
            </div>

            {/* Operating Profit (EBIT) */}
            <div className="flex justify-between py-2.5 font-sans font-bold bg-slate-50 px-2 text-slate-900">
              <span>Operating Profit (EBIT)</span>
              <span className="font-mono">{formatCurrency(is.operatingProfitEbit, currency)}</span>
            </div>

            {/* Finance Costs */}
            <div className="flex justify-between py-2.5">
              <span className="font-sans font-medium text-slate-800">Finance Costs / Interest Expense</span>
              <span className="text-slate-700">({formatCurrency(is.financeCosts, currency)})</span>
            </div>

            {/* Profit Before Tax */}
            <div className="flex justify-between py-2.5 font-sans font-bold bg-slate-100 px-2 text-slate-900">
              <span>Profit Before Taxation</span>
              <span className="font-mono">{formatCurrency(is.profitBeforeTax, currency)}</span>
            </div>

            {/* Income Tax Expense */}
            <div className="flex justify-between py-2.5">
              <span className="font-sans font-medium text-slate-800">Income Tax Expense (IAS 12)</span>
              <span className="text-rose-700 font-bold">({formatCurrency(is.incomeTaxExpense, currency)})</span>
            </div>

            {/* Net Profit for Period */}
            <div className="flex justify-between py-3 font-sans font-bold text-base bg-emerald-50 px-3 border-y-2 border-emerald-600 text-emerald-950">
              <span>Profit for the Period (Attributable to Shareholders)</span>
              <span className="font-mono text-emerald-800">{formatCurrency(is.profitForThePeriod, currency)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Statement of Financial Position (Balance Sheet) */}
      {statementType === 'BS' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 max-w-4xl mx-auto space-y-4">
          <div className="text-center border-b border-slate-200 pb-4">
            <h2 className="text-base font-bold text-slate-900">{report.companyName}</h2>
            <p className="text-sm font-semibold text-slate-700">Statement of Financial Position</p>
            <p className="text-xs text-slate-500">As at {report.periodEnded} (Expressed in {currency})</p>
          </div>

          <div className="font-mono text-xs divide-y divide-slate-100">
            {/* Non-Current Assets */}
            <div className="py-2 bg-slate-50 px-2 font-sans font-bold text-slate-900 uppercase tracking-wider text-[11px]">
              Non-Current Assets
            </div>
            <div className="flex justify-between py-2 pl-4">
              <span className="font-sans">Property, Plant and Equipment (IAS 16)</span>
              <span>{formatCurrency(bs.nonCurrentAssets.propertyPlantEquipment, currency)}</span>
            </div>
            <div className="flex justify-between py-2 pl-4">
              <span className="font-sans">Intangible Assets & Goodwill (IAS 38)</span>
              <span>{formatCurrency(bs.nonCurrentAssets.intangibleAssets, currency)}</span>
            </div>
            <div className="flex justify-between py-2 bg-slate-50/70 font-sans font-bold px-2">
              <span>Total Non-Current Assets</span>
              <span className="font-mono">{formatCurrency(bs.nonCurrentAssets.totalNonCurrentAssets, currency)}</span>
            </div>

            {/* Current Assets */}
            <div className="py-2 bg-slate-50 px-2 font-sans font-bold text-slate-900 uppercase tracking-wider text-[11px]">
              Current Assets
            </div>
            <div className="flex justify-between py-2 pl-4">
              <span className="font-sans">Inventories (Raw Materials & Finished Goods - IAS 2)</span>
              <span>{formatCurrency(bs.currentAssets.inventories, currency)}</span>
            </div>
            <div className="flex justify-between py-2 pl-4">
              <span className="font-sans">Trade and Other Receivables (IFRS 9 net of ECL)</span>
              <span>{formatCurrency(bs.currentAssets.tradeAndOtherReceivables, currency)}</span>
            </div>
            <div className="flex justify-between py-2 pl-4">
              <span className="font-sans">Cash and Cash Equivalents (IAS 7)</span>
              <span>{formatCurrency(bs.currentAssets.cashAndCashEquivalents, currency)}</span>
            </div>
            <div className="flex justify-between py-2 bg-slate-50/70 font-sans font-bold px-2">
              <span>Total Current Assets</span>
              <span className="font-mono">{formatCurrency(bs.currentAssets.totalCurrentAssets, currency)}</span>
            </div>

            {/* TOTAL ASSETS */}
            <div className="flex justify-between py-3 font-sans font-bold text-sm bg-emerald-50 px-3 border-y-2 border-emerald-600 text-emerald-950">
              <span>TOTAL ASSETS</span>
              <span className="font-mono text-emerald-900">{formatCurrency(bs.totalAssets, currency)}</span>
            </div>

            {/* Equity */}
            <div className="py-2 bg-slate-50 px-2 font-sans font-bold text-slate-900 uppercase tracking-wider text-[11px]">
              Equity Attributable to Owners of the Parent
            </div>
            <div className="flex justify-between py-2 pl-4">
              <span className="font-sans">Share Capital</span>
              <span>{formatCurrency(bs.equity.shareCapital, currency)}</span>
            </div>
            <div className="flex justify-between py-2 pl-4">
              <span className="font-sans">Revaluation & Capital Reserves</span>
              <span>{formatCurrency(bs.equity.revaluationReserves, currency)}</span>
            </div>
            <div className="flex justify-between py-2 pl-4">
              <span className="font-sans">Retained Earnings (Accumulated Profit)</span>
              <span>{formatCurrency(bs.equity.retainedEarnings, currency)}</span>
            </div>
            <div className="flex justify-between py-2 bg-slate-50/70 font-sans font-bold px-2">
              <span>Total Equity</span>
              <span className="font-mono">{formatCurrency(bs.equity.totalEquity, currency)}</span>
            </div>

            {/* Non-Current Liabilities */}
            <div className="py-2 bg-slate-50 px-2 font-sans font-bold text-slate-900 uppercase tracking-wider text-[11px]">
              Non-Current Liabilities
            </div>
            <div className="flex justify-between py-2 pl-4">
              <span className="font-sans">Long-term Interest Bearing Borrowings</span>
              <span>{formatCurrency(bs.nonCurrentLiabilities.longTermBorrowings, currency)}</span>
            </div>
            <div className="flex justify-between py-2 bg-slate-50/70 font-sans font-bold px-2">
              <span>Total Non-Current Liabilities</span>
              <span className="font-mono">
                {formatCurrency(bs.nonCurrentLiabilities.totalNonCurrentLiabilities, currency)}
              </span>
            </div>

            {/* Current Liabilities */}
            <div className="py-2 bg-slate-50 px-2 font-sans font-bold text-slate-900 uppercase tracking-wider text-[11px]">
              Current Liabilities
            </div>
            <div className="flex justify-between py-2 pl-4">
              <span className="font-sans">Trade and Other Payables</span>
              <span>{formatCurrency(bs.currentLiabilities.tradeAndOtherPayables, currency)}</span>
            </div>
            <div className="flex justify-between py-2 pl-4">
              <span className="font-sans">Current Tax Payable (ZIMRA CIT)</span>
              <span>{formatCurrency(bs.currentLiabilities.currentTaxPayable, currency)}</span>
            </div>
            <div className="flex justify-between py-2 bg-slate-50/70 font-sans font-bold px-2">
              <span>Total Current Liabilities</span>
              <span className="font-mono">{formatCurrency(bs.currentLiabilities.totalCurrentLiabilities, currency)}</span>
            </div>

            {/* TOTAL EQUITY AND LIABILITIES */}
            <div className="flex justify-between py-3 font-sans font-bold text-sm bg-emerald-50 px-3 border-y-2 border-emerald-600 text-emerald-950">
              <span>TOTAL EQUITY AND LIABILITIES</span>
              <span className="font-mono text-emerald-900">{formatCurrency(bs.totalEquityAndLiabilities, currency)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Ratios Tab */}
      {statementType === 'RATIOS' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 max-w-4xl mx-auto space-y-6">
          <h2 className="text-base font-bold text-slate-900">Comprehensive Ratio Analysis & Financial Diagnostics</h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
              <div className="text-xs font-bold text-slate-500 uppercase">Gross Profit Margin</div>
              <div className="text-2xl font-bold font-mono text-slate-900 mt-1">{ratios.grossMarginPct}%</div>
              <p className="text-[11px] text-slate-500 mt-1">Healthy industrial gross margin above sector average of 48%</p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
              <div className="text-xs font-bold text-slate-500 uppercase">EBITDA Margin</div>
              <div className="text-2xl font-bold font-mono text-slate-900 mt-1">{ratios.ebitdaMarginPct}%</div>
              <p className="text-[11px] text-slate-500 mt-1">Strong core operational earnings before non-cash charges</p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
              <div className="text-xs font-bold text-slate-500 uppercase">Current Ratio (Liquidity)</div>
              <div className="text-2xl font-bold font-mono text-emerald-700 mt-1">{ratios.currentRatio}x</div>
              <p className="text-[11px] text-emerald-700 font-semibold mt-1">Exceeds 1.5x minimum benchmark</p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
              <div className="text-xs font-bold text-slate-500 uppercase">Debtor Days (DSO)</div>
              <div className="text-2xl font-bold font-mono text-slate-900 mt-1">{ratios.dsoDays} Days</div>
              <p className="text-[11px] text-slate-500 mt-1">Trade debtor average collection cycle</p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
              <div className="text-xs font-bold text-slate-500 uppercase">Creditor Days (DPO)</div>
              <div className="text-2xl font-bold font-mono text-slate-900 mt-1">{ratios.dpoDays} Days</div>
              <p className="text-[11px] text-slate-500 mt-1">Trade supplier payment cycle</p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
              <div className="text-xs font-bold text-slate-500 uppercase">Cash Conversion Cycle</div>
              <div className="text-2xl font-bold font-mono text-slate-900 mt-1">{ratios.cashConversionCycle} Days</div>
              <p className="text-[11px] text-slate-500 mt-1">Working capital operating velocity</p>
            </div>
          </div>
        </div>
      )}

      {/* Cash Flow Statement */}
      {statementType === 'CF' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 max-w-4xl mx-auto space-y-4">
          <div className="text-center border-b border-slate-200 pb-4">
            <h2 className="text-base font-bold text-slate-900">{report.companyName}</h2>
            <p className="text-sm font-semibold text-slate-700">Statement of Cash Flows (IAS 7)</p>
            <p className="text-xs text-slate-500">For the period ended {report.periodEnded} (Expressed in {currency})</p>
          </div>

          <div className="font-mono text-xs divide-y divide-slate-100">
            <div className="py-2 bg-slate-50 px-2 font-sans font-bold text-slate-900 uppercase tracking-wider text-[11px]">
              Cash Flows from Operating Activities
            </div>
            <div className="flex justify-between py-2 pl-4">
              <span className="font-sans">Operating Profit Before Tax</span>
              <span>{formatCurrency(is.profitBeforeTax, currency)}</span>
            </div>
            <div className="flex justify-between py-2 pl-4">
              <span className="font-sans">Adjust for Non-Cash Depreciation & Amortisation</span>
              <span>{formatCurrency(is.depreciationAmortisation, currency)}</span>
            </div>
            <div className="flex justify-between py-2 pl-4">
              <span className="font-sans">Working Capital Movements (Inventories & Receivables)</span>
              <span className="text-slate-700">({formatCurrency(65000, currency)})</span>
            </div>
            <div className="flex justify-between py-2 pl-4">
              <span className="font-sans">Taxation Paid (ZIMRA CIT & QPDs)</span>
              <span className="text-slate-700">({formatCurrency(108500, currency)})</span>
            </div>
            <div className="flex justify-between py-2 bg-slate-50/70 font-sans font-bold px-2">
              <span>Net Cash Generated from Operating Activities</span>
              <span className="font-mono text-emerald-700">{formatCurrency(771500, currency)}</span>
            </div>

            <div className="py-2 bg-slate-50 px-2 font-sans font-bold text-slate-900 uppercase tracking-wider text-[11px]">
              Cash Flows from Investing Activities
            </div>
            <div className="flex justify-between py-2 pl-4">
              <span className="font-sans">Purchase of Plant, Machinery and Commercial Vehicles</span>
              <span className="text-slate-700">({formatCurrency(180000, currency)})</span>
            </div>
            <div className="flex justify-between py-2 bg-slate-50/70 font-sans font-bold px-2">
              <span>Net Cash Used in Investing Activities</span>
              <span className="font-mono">({formatCurrency(180000, currency)})</span>
            </div>

            <div className="py-2 bg-slate-50 px-2 font-sans font-bold text-slate-900 uppercase tracking-wider text-[11px]">
              Cash Flows from Financing Activities
            </div>
            <div className="flex justify-between py-2 pl-4">
              <span className="font-sans">Repayment of Long-Term Borrowings</span>
              <span className="text-slate-700">({formatCurrency(50000, currency)})</span>
            </div>
            <div className="flex justify-between py-2 bg-slate-50/70 font-sans font-bold px-2">
              <span>Net Cash Used in Financing Activities</span>
              <span className="font-mono">({formatCurrency(50000, currency)})</span>
            </div>

            <div className="flex justify-between py-3 font-sans font-bold text-sm bg-emerald-50 px-3 border-y-2 border-emerald-600 text-emerald-950">
              <span>NET INCREASE IN CASH AND CASH EQUIVALENTS</span>
              <span className="font-mono text-emerald-900">{formatCurrency(541500, currency)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Changes in Equity */}
      {statementType === 'EQUITY' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 max-w-4xl mx-auto space-y-4">
          <div className="text-center border-b border-slate-200 pb-4">
            <h2 className="text-base font-bold text-slate-900">{report.companyName}</h2>
            <p className="text-sm font-semibold text-slate-700">Statement of Changes in Equity</p>
            <p className="text-xs text-slate-500">For the period ended {report.periodEnded} (Expressed in {currency})</p>
          </div>

          <div className="border border-slate-200 rounded-lg overflow-hidden text-xs">
            <table className="w-full text-left divide-y divide-slate-200 font-mono">
              <thead className="bg-slate-100 text-slate-700 font-sans font-bold">
                <tr>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3 text-right">Share Capital</th>
                  <th className="py-2.5 px-3 text-right">Revaluation</th>
                  <th className="py-2.5 px-3 text-right">Retained Earnings</th>
                  <th className="py-2.5 px-3 text-right">Total Equity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                <tr>
                  <td className="py-2.5 px-3 font-sans font-semibold">Balance at 1 January 2026</td>
                  <td className="py-2.5 px-3 text-right">{formatCurrency(bs.equity.shareCapital, currency)}</td>
                  <td className="py-2.5 px-3 text-right">{formatCurrency(bs.equity.revaluationReserves, currency)}</td>
                  <td className="py-2.5 px-3 text-right">{formatCurrency(850000, currency)}</td>
                  <td className="py-2.5 px-3 text-right font-bold">{formatCurrency(2650000, currency)}</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-sans font-semibold text-emerald-800">
                    Total Comprehensive Income for the Period
                  </td>
                  <td className="py-2.5 px-3 text-right">-</td>
                  <td className="py-2.5 px-3 text-right">-</td>
                  <td className="py-2.5 px-3 text-right text-emerald-700 font-bold">
                    {formatCurrency(is.profitForThePeriod, currency)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-emerald-700">
                    {formatCurrency(is.profitForThePeriod, currency)}
                  </td>
                </tr>
                <tr className="bg-emerald-50 font-bold text-slate-900">
                  <td className="py-3 px-3 font-sans">Balance at 31 August 2026</td>
                  <td className="py-3 px-3 text-right">{formatCurrency(bs.equity.shareCapital, currency)}</td>
                  <td className="py-3 px-3 text-right">{formatCurrency(bs.equity.revaluationReserves, currency)}</td>
                  <td className="py-3 px-3 text-right">{formatCurrency(bs.equity.retainedEarnings, currency)}</td>
                  <td className="py-3 px-3 text-right text-emerald-900 text-sm">
                    {formatCurrency(bs.equity.totalEquity, currency)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

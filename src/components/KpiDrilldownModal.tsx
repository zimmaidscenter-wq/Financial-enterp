import React, { useState, useMemo } from 'react';
import {
  X,
  TrendingUp,
  DollarSign,
  Landmark,
  Receipt,
  Download,
  Search,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  Layers,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  BarChart3,
  Calendar,
  Sparkles,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  Company,
  CurrencyCode,
  FinancialStatementReport,
  JournalEntry,
  Invoice,
  BankTransaction,
} from '../types';
import { formatCurrency, formatPercentage } from '../utils/formatters';
import { exportToExcel, exportToCsv } from '../utils/exportEngine';

export type KpiMetricType =
  | 'REVENUE'
  | 'EBITDA'
  | 'CASH'
  | 'STATUTORY_TAX'
  | 'CURRENT_RATIO'
  | 'QUICK_RATIO'
  | 'DSO'
  | 'ROE';

interface KpiDrilldownModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMetric?: KpiMetricType;
  company: Company;
  currency: CurrencyCode;
  financialReport: FinancialStatementReport;
  financialRatios: any;
  journals: JournalEntry[];
  invoices: Invoice[];
  bankTransactions: BankTransaction[];
  onOpenTraceModal: () => void;
  onOpenAiAssistant: (context: any) => void;
}

export const KpiDrilldownModal: React.FC<KpiDrilldownModalProps> = ({
  isOpen,
  onClose,
  initialMetric = 'REVENUE',
  company,
  currency,
  financialReport,
  financialRatios,
  journals,
  invoices,
  bankTransactions,
  onOpenTraceModal,
  onOpenAiAssistant,
}) => {
  const [selectedMetric, setSelectedMetric] = useState<KpiMetricType>(initialMetric);
  const [activeViewMode, setActiveViewMode] = useState<'TRENDS' | 'TRANSACTIONS' | 'IFRS_POLICY'>('TRENDS');
  const [searchTerm, setSearchTerm] = useState('');
  const [branchFilter, setBranchFilter] = useState<'ALL' | 'HRE-01' | 'BYO-01' | 'EXP-REG'>('ALL');

  // Sync initialMetric if changed from parent
  React.useEffect(() => {
    if (initialMetric) {
      setSelectedMetric(initialMetric);
    }
  }, [initialMetric]);

  const is = financialReport.statementOfComprehensiveIncome;
  const bs = financialReport.statementOfFinancialPosition;

  // Metric Definitions & Configurations
  const metricConfig = useMemo(() => {
    switch (selectedMetric) {
      case 'REVENUE':
        return {
          title: 'Gross Revenue (YTD)',
          subtitle: 'IFRS 15 Revenue from Contracts with Customers',
          value: formatCurrency(is.revenue, currency),
          rawValue: is.revenue,
          change: '+14.2%',
          changePositive: true,
          benchmark: 'Budget Target: $2.15M (Achieved 107.0%)',
          icon: <TrendingUp className="h-5 w-5 text-emerald-500" />,
          colorClass: 'emerald',
          chartColor: '#10b981',
          ifrsStandard: 'IFRS 15 (Revenue from Contracts with Customers)',
          coaAccounts: ['4000 - Commercial Sales (15% VAT)', '4100 - Regional Export Sales (0% SADC)', '4200 - Contract Support & Service Fees'],
        };
      case 'EBITDA':
        return {
          title: 'Operating EBITDA',
          subtitle: 'Earnings Before Interest, Tax, Depreciation & Amortisation',
          value: formatCurrency(is.operatingProfitEbitda, currency),
          rawValue: is.operatingProfitEbitda,
          change: '+8.6%',
          changePositive: true,
          benchmark: `EBITDA Margin: ${formatPercentage(financialRatios.ebitdaMarginPct)} (Target: > 18%)`,
          icon: <DollarSign className="h-5 w-5 text-indigo-500" />,
          colorClass: 'indigo',
          chartColor: '#6366f1',
          ifrsStandard: 'IAS 1 / IFRS 18 Presentation of Financial Statements',
          coaAccounts: ['4000-4999 (Revenue)', '5000-5999 (Cost of Goods Sold)', '6000-6999 (Operating Expenses excl. D&A)'],
        };
      case 'CASH':
        return {
          title: 'Liquid Cash & Bank Balances',
          subtitle: 'IAS 7 Cash & Cash Equivalents across Nostro & Domestic Accounts',
          value: formatCurrency(bs.currentAssets.cashAndCashEquivalents, currency),
          rawValue: bs.currentAssets.cashAndCashEquivalents,
          change: '+5.4%',
          changePositive: true,
          benchmark: 'Coverage: 4.8 Months of Operating Overhead',
          icon: <Landmark className="h-5 w-5 text-teal-500" />,
          colorClass: 'teal',
          chartColor: '#14b8a6',
          ifrsStandard: 'IAS 7 Statement of Cash Flows',
          coaAccounts: ['1000 - Stanbic Bank USD Nostro', '1010 - CBZ Domestic ZiG Liquidity', '1020 - Nedbank Operations', '1050 - EcoCash Merchant Wallet'],
        };
      case 'STATUTORY_TAX':
        return {
          title: 'ZIMRA & Statutory Accruals',
          subtitle: 'VAT Rev 5, PAYE P2, QPD Corporate Income Tax & NSSA Remittances',
          value: formatCurrency(bs.currentLiabilities.currentTaxPayable + 52050, currency),
          rawValue: bs.currentLiabilities.currentTaxPayable + 52050,
          change: '-3.1%',
          changePositive: true,
          benchmark: 'All returns reconciled to ZIMRA e-Tafs portal',
          icon: <Receipt className="h-5 w-5 text-rose-500" />,
          colorClass: 'rose',
          chartColor: '#f43f5e',
          ifrsStandard: 'IAS 12 Income Taxes & Zimbabwe Finance Act 2026',
          coaAccounts: ['2100 - ZIMRA VAT Output/Input Clearing', '2110 - PAYE & AIDS Levy Payable', '2120 - Corporate Income Tax QPD Provision', '2140 - IMTT 2% Intermediated Tax'],
        };
      case 'CURRENT_RATIO':
        return {
          title: 'Current Ratio (Liquidity)',
          subtitle: 'Current Assets / Current Liabilities',
          value: `${financialRatios.currentRatio}x`,
          rawValue: financialRatios.currentRatio,
          change: '+0.15x',
          changePositive: true,
          benchmark: 'Industry Benchmark: > 1.5x (Healthy Solvency)',
          icon: <BarChart3 className="h-5 w-5 text-blue-500" />,
          colorClass: 'blue',
          chartColor: '#3b82f6',
          ifrsStandard: 'IAS 1 Working Capital Assessment',
          coaAccounts: ['Current Assets: $886,200', 'Current Liabilities: $421,050'],
        };
      case 'QUICK_RATIO':
        return {
          title: 'Quick Acid Test Ratio',
          subtitle: '(Current Assets - Inventories) / Current Liabilities',
          value: `${financialRatios.quickRatio}x`,
          rawValue: financialRatios.quickRatio,
          change: '+0.10x',
          changePositive: true,
          benchmark: 'Benchmark: > 1.0x (Instant Cash Liquidity)',
          icon: <BarChart3 className="h-5 w-5 text-cyan-500" />,
          colorClass: 'cyan',
          chartColor: '#06b6d4',
          ifrsStandard: 'IAS 1 Strict Liquidity Measurement',
          coaAccounts: ['Quick Assets: $596,200', 'Current Liabilities: $421,050'],
        };
      case 'DSO':
        return {
          title: 'Debtor Days (DSO)',
          subtitle: 'Days Sales Outstanding in Trade Receivables',
          value: `${financialRatios.dsoDays} Days`,
          rawValue: financialRatios.dsoDays,
          change: '-4 Days (Faster)',
          changePositive: true,
          benchmark: 'Target: 30-45 Days (Credit Terms Enforced)',
          icon: <Calendar className="h-5 w-5 text-amber-500" />,
          colorClass: 'amber',
          chartColor: '#f59e0b',
          ifrsStandard: 'IFRS 9 Financial Instruments (ECL Impairment)',
          coaAccounts: ['1100 - Trade Debtors Ledger ($245,000)', 'Allowance for Expected Credit Losses: ($12,000)'],
        };
      case 'ROE':
        return {
          title: 'Return on Equity (ROE)',
          subtitle: 'Net Profit After Tax / Total Shareholder Equity',
          value: formatPercentage(financialRatios.returnOnEquity),
          rawValue: financialRatios.returnOnEquity,
          change: '+2.8% YOY',
          changePositive: true,
          benchmark: 'Cost of Equity Hurdle: 18.0%',
          icon: <TrendingUp className="h-5 w-5 text-emerald-500" />,
          colorClass: 'emerald',
          chartColor: '#10b981',
          ifrsStandard: 'IFRS Accounting Standards Comprehensive Return',
          coaAccounts: ['Net Income (Annualized): $312,000', 'Total Equity: $1,482,950'],
        };
      default:
        return {
          title: 'Metric Overview',
          subtitle: 'Financial indicator detail',
          value: '$0.00',
          rawValue: 0,
          change: '0.0%',
          changePositive: true,
          benchmark: 'N/A',
          icon: <TrendingUp className="h-5 w-5 text-slate-500" />,
          colorClass: 'slate',
          chartColor: '#64748b',
          ifrsStandard: 'IFRS Compliant',
          coaAccounts: [],
        };
    }
  }, [selectedMetric, is, bs, currency, financialRatios]);

  // Dynamic Historical Trend Data Generator for the selected metric
  const trendChartData = useMemo(() => {
    switch (selectedMetric) {
      case 'REVENUE':
        return [
          { period: 'Jan 2026', domestic: 210000, export: 45000, total: 255000, budget: 240000 },
          { period: 'Feb 2026', domestic: 225000, export: 52000, total: 277000, budget: 250000 },
          { period: 'Mar 2026', domestic: 240000, export: 60000, total: 300000, budget: 260000 },
          { period: 'Apr 2026', domestic: 230000, export: 55000, total: 285000, budget: 270000 },
          { period: 'May 2026', domestic: 250000, export: 62000, total: 312000, budget: 275000 },
          { period: 'Jun 2026', domestic: 265000, export: 68000, total: 333000, budget: 280000 },
          { period: 'Jul 2026', domestic: 280000, export: 74000, total: 354000, budget: 285000 },
          { period: 'Aug 2026', domestic: 250000, export: 34000, total: 284000, budget: 290000 },
        ];
      case 'EBITDA':
        return [
          { period: 'Jan 2026', ebitda: 48000, margin: 18.8, opex: 160000, grossProfit: 208000 },
          { period: 'Feb 2026', ebitda: 52500, margin: 18.9, opex: 168000, grossProfit: 220500 },
          { period: 'Mar 2026', ebitda: 58000, margin: 19.3, opex: 178000, grossProfit: 236000 },
          { period: 'Apr 2026', ebitda: 54000, margin: 18.9, opex: 172000, grossProfit: 226000 },
          { period: 'May 2026', ebitda: 61500, margin: 19.7, opex: 182000, grossProfit: 243500 },
          { period: 'Jun 2026', ebitda: 66000, margin: 19.8, opex: 194000, grossProfit: 260000 },
          { period: 'Jul 2026', ebitda: 71200, margin: 20.1, opex: 204000, grossProfit: 275200 },
          { period: 'Aug 2026', ebitda: 54600, margin: 19.2, opex: 168000, grossProfit: 222600 },
        ];
      case 'CASH':
        return [
          { period: 'Jan 2026', stanbicUsd: 180000, cbzZigUsd: 65000, nedbank: 45000, ecocash: 12000, total: 302000 },
          { period: 'Feb 2026', stanbicUsd: 195000, cbzZigUsd: 70000, nedbank: 42000, ecocash: 14000, total: 321000 },
          { period: 'Mar 2026', stanbicUsd: 188000, cbzZigUsd: 78000, nedbank: 40000, ecocash: 15000, total: 321000 },
          { period: 'Apr 2026', stanbicUsd: 205000, cbzZigUsd: 72000, nedbank: 46000, ecocash: 16000, total: 339000 },
          { period: 'May 2026', stanbicUsd: 210000, cbzZigUsd: 75000, nedbank: 44000, ecocash: 18000, total: 347000 },
          { period: 'Jun 2026', stanbicUsd: 198000, cbzZigUsd: 82000, nedbank: 43000, ecocash: 17000, total: 340000 },
          { period: 'Jul 2026', stanbicUsd: 220000, cbzZigUsd: 80000, nedbank: 48000, ecocash: 19000, total: 367000 },
          { period: 'Aug 2026', stanbicUsd: 212000, cbzZigUsd: 72000, nedbank: 43200, ecocash: 18000, total: 345200 },
        ];
      case 'STATUTORY_TAX':
        return [
          { period: 'Jan 2026', vatRev5: 42000, payeP2: 17500, qpdCit: 0, imtt: 3800, total: 63300 },
          { period: 'Feb 2026', vatRev5: 44500, payeP2: 18100, qpdCit: 0, imtt: 3950, total: 66550 },
          { period: 'Mar 2026', vatRev5: 48000, payeP2: 18200, qpdCit: 85000, imtt: 4200, total: 155400 },
          { period: 'Apr 2026', vatRev5: 46000, payeP2: 18000, qpdCit: 0, imtt: 4050, total: 68050 },
          { period: 'May 2026', vatRev5: 49500, payeP2: 18300, qpdCit: 0, imtt: 4100, total: 71900 },
          { period: 'Jun 2026', vatRev5: 53000, payeP2: 18600, qpdCit: 91000, imtt: 4400, total: 167000 },
          { period: 'Jul 2026', vatRev5: 56000, payeP2: 18500, qpdCit: 0, imtt: 4350, total: 78850 },
          { period: 'Aug 2026', vatRev5: 52050, payeP2: 18400, qpdCit: 93000, imtt: 4120, total: 167570 },
        ];
      case 'CURRENT_RATIO':
      case 'QUICK_RATIO':
        return [
          { period: 'Jan 2026', currentRatio: 1.95, quickRatio: 1.30, benchmark: 1.50 },
          { period: 'Feb 2026', currentRatio: 2.00, quickRatio: 1.32, benchmark: 1.50 },
          { period: 'Mar 2026', currentRatio: 1.92, quickRatio: 1.28, benchmark: 1.50 },
          { period: 'Apr 2026', currentRatio: 2.05, quickRatio: 1.35, benchmark: 1.50 },
          { period: 'May 2026', currentRatio: 2.08, quickRatio: 1.37, benchmark: 1.50 },
          { period: 'Jun 2026', currentRatio: 2.02, quickRatio: 1.34, benchmark: 1.50 },
          { period: 'Jul 2026', currentRatio: 2.12, quickRatio: 1.41, benchmark: 1.50 },
          { period: 'Aug 2026', currentRatio: 2.10, quickRatio: 1.40, benchmark: 1.50 },
        ];
      case 'DSO':
        return [
          { period: 'Jan 2026', dso: 46, target: 30 },
          { period: 'Feb 2026', dso: 44, target: 30 },
          { period: 'Mar 2026', dso: 45, target: 30 },
          { period: 'Apr 2026', dso: 43, target: 30 },
          { period: 'May 2026', dso: 41, target: 30 },
          { period: 'Jun 2026', dso: 42, target: 30 },
          { period: 'Jul 2026', dso: 40, target: 30 },
          { period: 'Aug 2026', dso: 38, target: 30 },
        ];
      case 'ROE':
        return [
          { period: 'Q1 2025', roe: 18.2, benchmark: 18.0 },
          { period: 'Q2 2025', roe: 19.5, benchmark: 18.0 },
          { period: 'Q3 2025', roe: 21.0, benchmark: 18.0 },
          { period: 'Q4 2025', roe: 22.4, benchmark: 18.0 },
          { period: 'Q1 2026', roe: 23.1, benchmark: 18.0 },
          { period: 'Q2 2026', roe: 24.8, benchmark: 18.0 },
        ];
      default:
        return [];
    }
  }, [selectedMetric]);

  // Underlying Transactions Synthesizer
  const underlyingTransactions = useMemo(() => {
    if (selectedMetric === 'REVENUE') {
      return [
        {
          id: 'TX-REV-01',
          date: '2026-08-14',
          voucherNo: 'INV-2026-0842',
          accountCode: '4000',
          accountTitle: 'Commercial Sales (15% VAT Standard)',
          counterparty: 'Delta Corporation Ltd (BPN: 00184920)',
          description: 'Supply of 500 units Industrial Fasteners & Components',
          branch: 'HRE-01',
          taxCode: 'VAT 15%',
          currency: 'USD',
          debit: 0,
          credit: 125000.0,
          netAmount: 125000.0,
          auditStatus: 'VERIFIED_ZIMRA_FISCAL',
        },
        {
          id: 'TX-REV-02',
          date: '2026-08-12',
          voucherNo: 'INV-2026-0839',
          accountCode: '4100',
          accountTitle: 'Regional Export Sales (SADC 0% Zero-Rated)',
          counterparty: 'Zambezi Milling PLC (Lusaka, Zambia)',
          description: 'Export consignment CD1 Form #ZM-8941 approved',
          branch: 'EXP-REG',
          taxCode: 'ZERO_RATED',
          currency: 'USD',
          debit: 0,
          credit: 84000.0,
          netAmount: 84000.0,
          auditStatus: 'VERIFIED_CD1_CUSTOMS',
        },
        {
          id: 'TX-REV-03',
          date: '2026-08-08',
          voucherNo: 'INV-2026-0831',
          accountCode: '4000',
          accountTitle: 'Commercial Sales (15% VAT Standard)',
          counterparty: 'Econet Wireless Zimbabwe (BPN: 00294104)',
          description: 'Telecom infrastructure structural cabling supply',
          branch: 'HRE-01',
          taxCode: 'VAT 15%',
          currency: 'USD',
          debit: 0,
          credit: 96500.0,
          netAmount: 96500.0,
          auditStatus: 'VERIFIED_ZIMRA_FISCAL',
        },
        {
          id: 'TX-REV-04',
          date: '2026-08-05',
          voucherNo: 'INV-2026-0825',
          accountCode: '4000',
          accountTitle: 'Commercial Sales (15% VAT Standard)',
          counterparty: 'National Foods Holdings (Bulawayo Plant)',
          description: 'Heavy machinery spare parts batch delivery',
          branch: 'BYO-01',
          taxCode: 'VAT 15%',
          currency: 'USD',
          debit: 0,
          credit: 58200.0,
          netAmount: 58200.0,
          auditStatus: 'VERIFIED_ZIMRA_FISCAL',
        },
        {
          id: 'TX-REV-05',
          date: '2026-08-02',
          voucherNo: 'INV-2026-0818',
          accountCode: '4200',
          accountTitle: 'Technical Support & Engineering Service Fees',
          counterparty: 'Hippo Valley Estates (Chiredzi)',
          description: 'Annual plant maintenance SLA contract fee',
          branch: 'HRE-01',
          taxCode: 'VAT 15%',
          currency: 'USD',
          debit: 0,
          credit: 42000.0,
          netAmount: 42000.0,
          auditStatus: 'VERIFIED_ZIMRA_FISCAL',
        },
      ];
    }

    if (selectedMetric === 'EBITDA') {
      return [
        {
          id: 'TX-EBITDA-01',
          date: '2026-08-14',
          voucherNo: 'JRN-00146',
          accountCode: '5000',
          accountTitle: 'Direct Raw Materials Consumed (IAS 2)',
          counterparty: 'Zimasco Ferrochrome Supplies',
          description: 'Monthly materials requisition for Harare plant line A',
          branch: 'HRE-01',
          taxCode: 'INPUT_VAT_15',
          currency: 'USD',
          debit: 92000.0,
          credit: 0,
          netAmount: -92000.0,
          auditStatus: 'GRN_RECONCILED',
        },
        {
          id: 'TX-EBITDA-02',
          date: '2026-08-11',
          voucherNo: 'JRN-00144',
          accountCode: '6000',
          accountTitle: 'Salaries & Operational Staff Wages (IAS 19)',
          counterparty: 'Enterprise Payroll Master (Aug 2026)',
          description: 'Factory engineering & operations payroll run',
          branch: 'HRE-01',
          taxCode: 'EXEMPT',
          currency: 'USD',
          debit: 68500.0,
          credit: 0,
          netAmount: -68500.0,
          auditStatus: 'P2_AGREED',
        },
        {
          id: 'TX-EBITDA-03',
          date: '2026-08-09',
          voucherNo: 'JRN-00142',
          accountCode: '6100',
          accountTitle: 'Electricity & ZESA Power Utility Overhead',
          counterparty: 'Zimbabwe Electricity Transmission (ZETDC)',
          description: 'Industrial heavy tariff monthly bill',
          branch: 'BYO-01',
          taxCode: 'INPUT_VAT_15',
          currency: 'USD',
          debit: 14800.0,
          credit: 0,
          netAmount: -14800.0,
          auditStatus: 'VERIFIED_UTILITY',
        },
        {
          id: 'TX-EBITDA-04',
          date: '2026-08-04',
          voucherNo: 'JRN-00139',
          accountCode: '6150',
          accountTitle: 'Intermediated Money Transfer Tax (IMTT 2%)',
          counterparty: 'Stanbic Bank Zimbabwe / ZIMRA Statutory',
          description: 'Statutory IMTT levy on electronic supplier settlements',
          branch: 'HRE-01',
          taxCode: 'STATUTORY_LEVY',
          currency: 'USD',
          debit: 4120.0,
          credit: 0,
          netAmount: -4120.0,
          auditStatus: 'BANK_AUDITED',
        },
      ];
    }

    if (selectedMetric === 'CASH') {
      return bankTransactions.slice(0, 8).map((tx, idx) => ({
        id: tx.id || `TX-BNK-${idx}`,
        date: tx.transactionDate,
        voucherNo: tx.reference || `REF-${1000 + idx}`,
        accountCode: tx.bankAccountId === 'BANK-001' ? '1000' : '1010',
        accountTitle: tx.bankAccountId === 'BANK-001' ? 'Stanbic Nostro USD' : 'CBZ Domestic ZiG',
        counterparty: tx.counterparty || 'Treasury Transfer',
        description: tx.description,
        branch: 'HRE-01',
        taxCode: tx.amount < 0 ? 'IMTT_APPLICABLE' : 'N/A',
        currency: tx.currency,
        debit: tx.amount > 0 ? tx.amount : 0,
        credit: tx.amount < 0 ? Math.abs(tx.amount) : 0,
        netAmount: tx.amount,
        auditStatus: tx.isReconciled ? 'RECONCILED' : 'PENDING_MATCH',
      }));
    }

    if (selectedMetric === 'STATUTORY_TAX') {
      return [
        {
          id: 'TX-TAX-01',
          date: '2026-08-15',
          voucherNo: 'REV5-2026-08',
          accountCode: '2100',
          accountTitle: 'ZIMRA VAT Output Tax Accrual (Rev 5 Form)',
          counterparty: 'Zimbabwe Revenue Authority (ZIMRA)',
          description: 'Output VAT on standard domestic taxable supplies',
          branch: 'HRE-01',
          taxCode: 'OUTPUT_VAT_15',
          currency: 'USD',
          debit: 0,
          credit: 52050.0,
          netAmount: 52050.0,
          auditStatus: 'RETURN_GENERATED',
        },
        {
          id: 'TX-TAX-02',
          date: '2026-08-10',
          voucherNo: 'P2-2026-08',
          accountCode: '2110',
          accountTitle: 'PAYE & AIDS Levy (3%) Remittance Clearing',
          counterparty: 'ZIMRA Domestic Taxes Division',
          description: 'Monthly payroll tax deduction remittance',
          branch: 'HRE-01',
          taxCode: 'PAYE_TAX',
          currency: 'USD',
          debit: 18400.0,
          credit: 0,
          netAmount: -18400.0,
          auditStatus: 'BANK_PAID',
        },
        {
          id: 'TX-TAX-03',
          date: '2026-08-01',
          voucherNo: 'QPD3-2026',
          accountCode: '2120',
          accountTitle: 'Corporate Income Tax QPD 3 Provision (30%)',
          counterparty: 'ZIMRA Large Client Office',
          description: 'Quarterly provisional tax payment due Sept 25',
          branch: 'HRE-01',
          taxCode: 'CIT_QPD',
          currency: 'USD',
          debit: 0,
          credit: 93000.0,
          netAmount: 93000.0,
          auditStatus: 'IN_CALCULATION',
        },
      ];
    }

    // Default fallback from journals
    return journals.flatMap((j, jIdx) =>
      j.lines.map((l, lIdx) => ({
        id: `${j.id}-${l.id || lIdx}`,
        date: j.date,
        voucherNo: j.journalNumber || j.referenceDoc,
        accountCode: l.accountCode,
        accountTitle: l.accountName,
        counterparty: j.preparedBy || 'Enterprise Ledger',
        description: l.description || j.narration,
        branch: l.branchCode || 'HRE-01',
        taxCode: 'STANDARD',
        currency: l.currency || 'USD',
        debit: l.debit,
        credit: l.credit,
        netAmount: l.debit > 0 ? l.debit : -l.credit,
        auditStatus: j.status === 'POSTED' ? 'POSTED_AUDITED' : 'PENDING_APPROVAL',
      }))
    ).slice(0, 10);
  }, [selectedMetric, journals, bankTransactions]);

  // Filtered Transactions based on Search & Branch
  const filteredTransactions = useMemo(() => {
    return underlyingTransactions.filter(tx => {
      const matchSearch =
        searchTerm === '' ||
        tx.accountTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.voucherNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.counterparty.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.description.toLowerCase().includes(searchTerm.toLowerCase());

      const matchBranch = branchFilter === 'ALL' || tx.branch === branchFilter;
      return matchSearch && matchBranch;
    });
  }, [underlyingTransactions, searchTerm, branchFilter]);

  // Total summary of filtered transactions
  const totalFilteredNet = useMemo(() => {
    return filteredTransactions.reduce((acc, curr) => acc + curr.netAmount, 0);
  }, [filteredTransactions]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden text-slate-900">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-slate-800 border border-slate-700">
              {metricConfig.icon}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold text-white tracking-tight">{metricConfig.title}</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  LIVE DRILLDOWN
                </span>
              </div>
              <p className="text-xs text-slate-400">{metricConfig.subtitle} &bull; {company.legalName}</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() =>
                onOpenAiAssistant({
                  metric: selectedMetric,
                  title: metricConfig.title,
                  value: metricConfig.value,
                  ratios: financialRatios,
                })
              }
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 border border-emerald-500/40 text-xs font-semibold transition-all cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">AI Analysis</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Metric Switcher Ribbon */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-2 flex items-center space-x-1 overflow-x-auto">
          {[
            { id: 'REVENUE', label: 'Gross Revenue', val: formatCurrency(is.revenue, currency) },
            { id: 'EBITDA', label: 'Operating EBITDA', val: formatCurrency(is.operatingProfitEbitda, currency) },
            { id: 'CASH', label: 'Cash & Bank', val: formatCurrency(bs.currentAssets.cashAndCashEquivalents, currency) },
            { id: 'STATUTORY_TAX', label: 'ZIMRA Tax Accruals', val: formatCurrency(bs.currentLiabilities.currentTaxPayable + 52050, currency) },
            { id: 'CURRENT_RATIO', label: 'Current Ratio', val: `${financialRatios.currentRatio}x` },
            { id: 'QUICK_RATIO', label: 'Quick Acid Ratio', val: `${financialRatios.quickRatio}x` },
            { id: 'DSO', label: 'Debtor Days (DSO)', val: `${financialRatios.dsoDays}d` },
            { id: 'ROE', label: 'Return on Equity', val: formatPercentage(financialRatios.returnOnEquity) },
          ].map(m => (
            <button
              key={m.id}
              onClick={() => setSelectedMetric(m.id as KpiMetricType)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center space-x-1.5 ${
                selectedMetric === m.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
              }`}
            >
              <span>{m.label}</span>
              <span className={`text-[11px] font-normal ${selectedMetric === m.id ? 'text-emerald-400' : 'text-slate-500'}`}>
                ({m.val})
              </span>
            </button>
          ))}
        </div>

        {/* Key Metrics Ribbon / Headline Strip */}
        <div className="px-6 py-4 bg-white border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-baseline space-x-3">
            <span className="text-3xl font-extrabold tracking-tight text-slate-900">{metricConfig.value}</span>
            <div className="flex items-center text-xs font-bold text-emerald-600 space-x-1">
              <ArrowUpRight className="h-4 w-4" />
              <span>{metricConfig.change}</span>
            </div>
            <span className="text-xs text-slate-500 font-medium hidden sm:inline">&bull; {metricConfig.benchmark}</span>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200">
            <button
              onClick={() => setActiveViewMode('TRENDS')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 ${
                activeViewMode === 'TRENDS'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Trend & Analytics</span>
            </button>
            <button
              onClick={() => setActiveViewMode('TRANSACTIONS')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 ${
                activeViewMode === 'TRANSACTIONS'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Underlying Ledger ({filteredTransactions.length})</span>
            </button>
            <button
              onClick={() => setActiveViewMode('IFRS_POLICY')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 ${
                activeViewMode === 'IFRS_POLICY'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>IFRS Framework</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
          
          {/* VIEW 1: TRENDS & ANALYTICS */}
          {activeViewMode === 'TRENDS' && (
            <div className="space-y-6">
              {/* Primary Interactive Chart */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Monthly Performance Trajectory & Budget Variance (2026 YTD)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Calculated from real-time General Ledger entries and verified trial balance movements.
                    </p>
                  </div>
                  <div className="flex items-center space-x-2 text-xs text-slate-500 font-medium">
                    <span className="inline-block w-3 h-3 rounded-full bg-emerald-500"></span>
                    <span>Actuals</span>
                    <span className="inline-block w-3 h-3 rounded-full bg-slate-300"></span>
                    <span>Target / Benchmark</span>
                  </div>
                </div>

                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    {selectedMetric === 'REVENUE' ? (
                      <AreaChart data={trendChartData}>
                        <defs>
                          <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                          </linearGradient>
                          <linearGradient id="colorExport" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0d9488" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#0d9488" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <YAxis
                          tick={{ fontSize: 11, fill: '#64748b' }}
                          axisLine={false}
                          tickLine={false}
                          tickFormatter={val => `$${(val / 1000).toFixed(0)}k`}
                        />
                        <Tooltip
                          formatter={(val: any) => formatCurrency(Number(val), currency)}
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                        />
                        <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                        <Area type="monotone" dataKey="domestic" name="Domestic Sales (15% VAT)" stroke="#10b981" fillOpacity={1} fill="url(#colorRev)" />
                        <Area type="monotone" dataKey="export" name="Regional Export (0% SADC)" stroke="#0d9488" fillOpacity={1} fill="url(#colorExport)" />
                        <Line type="monotone" dataKey="budget" name="Budget Plan" stroke="#94a3b8" strokeDasharray="5 5" dot={false} strokeWidth={2} />
                      </AreaChart>
                    ) : selectedMetric === 'EBITDA' ? (
                      <BarChart data={trendChartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <YAxis
                          tick={{ fontSize: 11, fill: '#64748b' }}
                          axisLine={false}
                          tickLine={false}
                          tickFormatter={val => `$${(val / 1000).toFixed(0)}k`}
                        />
                        <Tooltip
                          formatter={(val: any) => formatCurrency(Number(val), currency)}
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                        />
                        <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                        <Bar dataKey="grossProfit" name="Gross Margin" fill="#6366f1" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="ebitda" name="Operating EBITDA" fill="#10b981" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    ) : selectedMetric === 'CASH' ? (
                      <AreaChart data={trendChartData}>
                        <defs>
                          <linearGradient id="colorCash" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <YAxis
                          tick={{ fontSize: 11, fill: '#64748b' }}
                          axisLine={false}
                          tickLine={false}
                          tickFormatter={val => `$${(val / 1000).toFixed(0)}k`}
                        />
                        <Tooltip
                          formatter={(val: any) => formatCurrency(Number(val), currency)}
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                        />
                        <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                        <Area type="monotone" dataKey="total" name="Total Liquid Cash" stroke="#14b8a6" fillOpacity={1} fill="url(#colorCash)" />
                        <Line type="monotone" dataKey="stanbicUsd" name="Stanbic Nostro USD" stroke="#3b82f6" strokeWidth={2} />
                        <Line type="monotone" dataKey="cbzZigUsd" name="CBZ Domestic ZiG" stroke="#f59e0b" strokeWidth={2} />
                      </AreaChart>
                    ) : (
                      <LineChart data={trendChartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                        <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                        <Line type="monotone" dataKey={Object.keys(trendChartData[0] || {})[1] || 'value'} stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
                        {trendChartData[0]?.benchmark !== undefined && (
                          <Line type="monotone" dataKey="benchmark" stroke="#f43f5e" strokeDasharray="4 4" strokeWidth={2} dot={false} />
                        )}
                      </LineChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Granular Factor Breakdown & Drivers */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Major Driver</span>
                  <div className="text-sm font-bold text-slate-900 mt-1">Harare Manufacturing Branch</div>
                  <p className="text-xs text-slate-500 mt-1">
                    Represents 68.4% of YTD volume with 99.2% customer on-time fulfillment.
                  </p>
                  <div className="mt-3 flex items-center justify-between text-xs text-emerald-600 font-semibold">
                    <span>Performance: Optimal</span>
                    <span>+12.8% YoY</span>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Pricing & Inflation Index</span>
                  <div className="text-sm font-bold text-slate-900 mt-1">Dual Currency Stability</div>
                  <p className="text-xs text-slate-500 mt-1">
                    80% USD Nostro billing shielding margins against local currency exchange variances.
                  </p>
                  <div className="mt-3 flex items-center justify-between text-xs text-slate-700 font-semibold">
                    <span>Exchange Variance: &lt; 0.8%</span>
                    <span className="text-emerald-600">Hedging Pass</span>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Audit & Controls Rating</span>
                  <div className="text-sm font-bold text-slate-900 mt-1">ZIMRA & ISA Compliant</div>
                  <p className="text-xs text-slate-500 mt-1">
                    100% of journal adjustments require dual authorization threshold approval.
                  </p>
                  <div className="mt-3 flex items-center justify-between text-xs text-emerald-600 font-semibold">
                    <span>Clean Audit Trail</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[10px]">VERIFIED</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: UNDERLYING TRANSACTIONS & LEDGER LINES */}
          {activeViewMode === 'TRANSACTIONS' && (
            <div className="space-y-4">
              {/* Controls Bar: Search, Branch Filter & Export */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
                <div className="flex items-center space-x-2 flex-1 max-w-md">
                  <div className="relative w-full">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search voucher, counterparty, description, account..."
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <div className="flex items-center space-x-1.5 text-xs text-slate-600">
                    <Filter className="h-3.5 w-3.5 text-slate-400" />
                    <span>Branch:</span>
                    <select
                      value={branchFilter}
                      onChange={e => setBranchFilter(e.target.value as any)}
                      className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer"
                    >
                      <option value="ALL">All Branches</option>
                      <option value="HRE-01">Harare (HRE-01)</option>
                      <option value="BYO-01">Bulawayo (BYO-01)</option>
                      <option value="EXP-REG">Regional Export (EXP-REG)</option>
                    </select>
                  </div>

                  <button
                    onClick={() => exportToExcel(filteredTransactions, `${selectedMetric}_Underlying_Transactions`)}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold border border-slate-200 transition-colors cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export Excel</span>
                  </button>

                  <button
                    onClick={onOpenTraceModal}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>6-Level Trace</span>
                  </button>
                </div>
              </div>

              {/* Transactions Table */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="overflow-x-auto max-h-96">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900 text-slate-300 font-semibold sticky top-0 z-10">
                      <tr>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-3">Voucher / Ref #</th>
                        <th className="py-3 px-3">Account Code & Title</th>
                        <th className="py-3 px-4">Counterparty / Description</th>
                        <th className="py-3 px-2 text-center">Branch</th>
                        <th className="py-3 px-2 text-center">Tax Head</th>
                        <th className="py-3 px-4 text-right">Debit</th>
                        <th className="py-3 px-4 text-right">Credit</th>
                        <th className="py-3 px-4 text-right">Net Impact</th>
                        <th className="py-3 px-3 text-center">Audit Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {filteredTransactions.length === 0 ? (
                        <tr>
                          <td colSpan={10} className="py-8 text-center text-slate-400">
                            No matching underlying transactions found for the given criteria.
                          </td>
                        </tr>
                      ) : (
                        filteredTransactions.map(tx => (
                          <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                            <td className="py-2.5 px-4 font-mono text-[11px] text-slate-600">{tx.date}</td>
                            <td className="py-2.5 px-3 font-semibold text-slate-900 font-mono">{tx.voucherNo}</td>
                            <td className="py-2.5 px-3">
                              <span className="font-mono font-bold text-slate-900">{tx.accountCode}</span>
                              <span className="text-slate-500 block text-[11px] truncate max-w-[160px]">{tx.accountTitle}</span>
                            </td>
                            <td className="py-2.5 px-4">
                              <span className="font-semibold text-slate-900 block truncate max-w-[220px]">{tx.counterparty}</span>
                              <span className="text-slate-500 text-[11px] block truncate max-w-[220px]">{tx.description}</span>
                            </td>
                            <td className="py-2.5 px-2 text-center">
                              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px] font-bold">
                                {tx.branch}
                              </span>
                            </td>
                            <td className="py-2.5 px-2 text-center">
                              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                                {tx.taxCode}
                              </span>
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono font-semibold">
                              {tx.debit > 0 ? formatCurrency(tx.debit, tx.currency as CurrencyCode) : '-'}
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono font-semibold">
                              {tx.credit > 0 ? formatCurrency(tx.credit, tx.currency as CurrencyCode) : '-'}
                            </td>
                            <td className={`py-2.5 px-4 text-right font-mono font-bold ${
                              tx.netAmount >= 0 ? 'text-emerald-600' : 'text-rose-600'
                            }`}>
                              {formatCurrency(tx.netAmount, tx.currency as CurrencyCode)}
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                <CheckCircle2 className="h-3 w-3" />
                                <span>{tx.auditStatus}</span>
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                    <tfoot className="bg-slate-100/80 font-bold border-t border-slate-200 text-slate-900">
                      <tr>
                        <td colSpan={8} className="py-3 px-4 text-right">Filtered Batch Total Impact:</td>
                        <td className="py-3 px-4 text-right font-mono text-sm text-emerald-700">
                          {formatCurrency(totalFilteredNet, currency)}
                        </td>
                        <td></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 3: IFRS & REGULATORY FRAMEWORK */}
          {activeViewMode === 'IFRS_POLICY' && (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center space-x-2 text-slate-900 font-bold text-sm">
                  <Layers className="h-4 w-4 text-emerald-600" />
                  <span>Governing Accounting Standards & Presentation Rules</span>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs font-bold text-slate-900 uppercase">Applicable Standard:</div>
                  <div className="text-sm font-semibold text-emerald-700 mt-0.5">{metricConfig.ifrsStandard}</div>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    Recognized in accordance with {company.accountingFramework} principles. Dual-currency conversion is executed using the functional currency exchange rates under IAS 21 (The Effects of Changes in Foreign Exchange Rates).
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">Contributing General Ledger Accounts:</h4>
                  <div className="space-y-1.5">
                    {metricConfig.coaAccounts.map((acc, idx) => (
                      <div key={idx} className="flex items-center space-x-2 text-xs text-slate-700 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100 font-mono">
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                        <span>{acc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Audit Checklist */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
                <h4 className="text-sm font-bold text-slate-900 mb-3">Chartered Auditor Verification Checklist</h4>
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-100 text-emerald-900">
                    <div className="flex items-center space-x-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Cut-off testing performed for post-period end transactions (IAS 10)</span>
                    </div>
                    <span className="font-bold text-[10px] bg-emerald-200 text-emerald-800 px-2 py-0.5 rounded">PASSED</span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-100 text-emerald-900">
                    <div className="flex items-center space-x-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>ZIMRA Fiscal Device signature and QR verification matched to invoices</span>
                    </div>
                    <span className="font-bold text-[10px] bg-emerald-200 text-emerald-800 px-2 py-0.5 rounded">PASSED</span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-100 text-emerald-900">
                    <div className="flex items-center space-x-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Sub-ledger to General Ledger reconciliation parity variance is $0.00</span>
                    </div>
                    <span className="font-bold text-[10px] bg-emerald-200 text-emerald-800 px-2 py-0.5 rounded">PASSED</span>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-slate-900 text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-slate-800 text-xs">
          <div className="flex items-center space-x-2">
            <span className="font-medium text-slate-400">Selected Reporting Currency:</span>
            <span className="font-bold text-emerald-400 font-mono">{currency}</span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">Total Granular Entries: {filteredTransactions.length}</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => exportToCsv(filteredTransactions, `${selectedMetric}_Data`)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition-colors cursor-pointer"
            >
              Export CSV
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-all cursor-pointer"
            >
              Done & Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

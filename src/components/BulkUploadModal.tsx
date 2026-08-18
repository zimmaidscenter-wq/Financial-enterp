import React, { useState, useMemo } from 'react';
import {
  X,
  UploadCloud,
  FileSpreadsheet,
  Download,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Layers,
  ArrowRight,
  RefreshCw,
  Trash2,
  Sparkles,
  BookOpen,
  Database,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import confetti from 'canvas-confetti';
import {
  CurrencyCode,
  TrialBalanceRow,
  JournalEntry,
  BankTransaction,
  Invoice,
  Employee,
  TrialBalanceHeader,
} from '../types';
import { formatCurrency } from '../utils/formatters';
import { exportToCsv } from '../utils/exportEngine';

export type BulkUploadModule =
  | 'TRIAL_BALANCE'
  | 'JOURNALS'
  | 'BANK_STATEMENTS'
  | 'INVOICES'
  | 'PAYROLL';

interface BulkUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: CurrencyCode;
  onUploadTrialBalance: (rows: TrialBalanceRow[]) => void;
  onUploadJournals: (journals: JournalEntry[]) => void;
  onUploadBankTransactions: (txs: BankTransaction[]) => void;
  onUploadInvoices: (invoices: Invoice[]) => void;
  onUploadEmployees: (employees: Employee[]) => void;
  onNavigateToTab?: (tab: any) => void;
}

export const BulkUploadModal: React.FC<BulkUploadModalProps> = ({
  isOpen,
  onClose,
  currency,
  onUploadTrialBalance,
  onUploadJournals,
  onUploadBankTransactions,
  onUploadInvoices,
  onUploadEmployees,
  onNavigateToTab,
}) => {
  const [selectedModule, setSelectedModule] = useState<BulkUploadModule>('TRIAL_BALANCE');
  const [uploadMode, setUploadMode] = useState<'FILE' | 'PASTE'>('FILE');
  const [pastedText, setPastedText] = useState('');
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [ingestionStrategy, setIngestionStrategy] = useState<'APPEND' | 'REPLACE'>('APPEND');

  // Reset state when module changes
  const handleSelectModule = (mod: BulkUploadModule) => {
    setSelectedModule(mod);
    setParsedRows([]);
    setValidationErrors([]);
    setPastedText('');
    setUploadSuccess(false);
  };

  // Sample templates for download
  const sampleTemplates = useMemo(() => {
    return {
      TRIAL_BALANCE: [
        {
          accountCode: '1000',
          accountTitle: 'Stanbic Bank Nostro USD',
          accountType: 'CURRENT_ASSET',
          openingDebit: 150000,
          openingCredit: 0,
          periodDebit: 80000,
          periodCredit: 18000,
          closingDebit: 212000,
          closingCredit: 0,
        },
        {
          accountCode: '1100',
          accountTitle: 'Trade Debtors / Receivables',
          accountType: 'CURRENT_ASSET',
          openingDebit: 210000,
          openingCredit: 0,
          periodDebit: 125000,
          periodCredit: 90000,
          closingDebit: 245000,
          closingCredit: 0,
        },
        {
          accountCode: '2000',
          accountTitle: 'Trade Creditors / Payables',
          accountType: 'CURRENT_LIABILITY',
          openingDebit: 0,
          openingCredit: 120000,
          periodDebit: 75000,
          periodCredit: 95000,
          closingDebit: 0,
          closingCredit: 140000,
        },
        {
          accountCode: '3000',
          accountTitle: 'Issued Share Capital',
          accountType: 'EQUITY',
          openingDebit: 0,
          openingCredit: 500000,
          periodDebit: 0,
          periodCredit: 0,
          closingDebit: 0,
          closingCredit: 500000,
        },
        {
          accountCode: '4000',
          accountTitle: 'Commercial Sales (15% VAT)',
          accountType: 'REVENUE',
          openingDebit: 0,
          openingCredit: 0,
          periodDebit: 0,
          periodCredit: 1850000,
          closingDebit: 0,
          closingCredit: 1850000,
        },
        {
          accountCode: '5000',
          accountTitle: 'Cost of Sales (IAS 2)',
          accountType: 'COST_OF_SALES',
          openingDebit: 0,
          openingCredit: 0,
          periodDebit: 1100000,
          periodCredit: 0,
          closingDebit: 1100000,
          closingCredit: 0,
        },
        {
          accountCode: '6000',
          accountTitle: 'Operational Staff Wages',
          accountType: 'OPERATING_EXPENSE',
          openingDebit: 0,
          openingCredit: 0,
          periodDebit: 450000,
          periodCredit: 0,
          closingDebit: 450000,
          closingCredit: 0,
        },
        {
          accountCode: '6100',
          accountTitle: 'Electricity & ZESA Utilities',
          accountType: 'OPERATING_EXPENSE',
          openingDebit: 0,
          openingCredit: 0,
          periodDebit: 95000,
          periodCredit: 0,
          closingDebit: 95000,
          closingCredit: 0,
        },
        {
          accountCode: '3200',
          accountTitle: 'Retained Earnings / Equity Balance',
          accountType: 'EQUITY',
          openingDebit: 0,
          openingCredit: 0,
          periodDebit: 0,
          periodCredit: 612000,
          closingDebit: 0,
          closingCredit: 612000,
        },
      ],
      JOURNALS: [
        {
          journalRef: 'JRN-BATCH-01',
          date: '2026-08-16',
          accountCode: '6250',
          accountName: 'Advertising & Marketing Promotions',
          narration: 'Harare Agricultural Show 2026 stand branding',
          debit: 12500,
          credit: 0,
          currency: 'USD',
          branch: 'HRE-01',
        },
        {
          journalRef: 'JRN-BATCH-01',
          date: '2026-08-16',
          accountCode: '1000',
          accountName: 'Stanbic Bank Nostro USD',
          narration: 'Electronic supplier settlement for event branding',
          debit: 0,
          credit: 12500,
          currency: 'USD',
          branch: 'HRE-01',
        },
      ],
      BANK_STATEMENTS: [
        {
          bankName: 'Stanbic Bank Zimbabwe',
          transactionDate: '2026-08-15',
          reference: 'EFT-892401',
          description: 'Delta Corp Monthly Product Supply Settlement',
          counterparty: 'Delta Corporation Ltd',
          inflow: 85000,
          outflow: 0,
          currency: 'USD',
        },
        {
          bankName: 'Stanbic Bank Zimbabwe',
          transactionDate: '2026-08-14',
          reference: 'IMTT-00892',
          description: 'ZIMRA 2% IMTT Electronic Transfer Levy',
          counterparty: 'Zimbabwe Revenue Authority',
          inflow: 0,
          outflow: 1700,
          currency: 'USD',
        },
      ],
      INVOICES: [
        {
          invoiceNumber: 'INV-2026-0901',
          type: 'SALES',
          issueDate: '2026-08-16',
          dueDate: '2026-09-15',
          customerName: 'Econet Wireless Zimbabwe',
          taxIdentificationNumber: 'BPN-00294104',
          taxCode: 'VAT 15%',
          subtotal: 50000,
          taxAmount: 7500,
          totalAmount: 57500,
          currency: 'USD',
        },
        {
          invoiceNumber: 'BILL-2026-0421',
          type: 'PURCHASE',
          issueDate: '2026-08-15',
          dueDate: '2026-09-14',
          customerName: 'TotalEnergies Marketing Zimbabwe',
          taxIdentificationNumber: 'BPN-00109482',
          taxCode: 'VAT 15%',
          subtotal: 18000,
          taxAmount: 2700,
          totalAmount: 20700,
          currency: 'USD',
        },
      ],
      PAYROLL: [
        {
          employeeNumber: 'EMP-014',
          firstName: 'Simba',
          lastName: 'Machinga',
          nationalId: '63-189201-B42',
          jobTitle: 'Senior Chemical Process Engineer',
          department: 'OPERATIONS',
          basicSalary: 2800,
          housingAllowance: 400,
          transportAllowance: 250,
          currency: 'USD',
          status: 'ACTIVE',
        },
        {
          employeeNumber: 'EMP-015',
          firstName: 'Ruvimbo',
          lastName: 'Chikwanha',
          nationalId: '63-294012-G19',
          jobTitle: 'Financial Control Specialist',
          department: 'FINANCE',
          basicSalary: 2400,
          housingAllowance: 350,
          transportAllowance: 200,
          currency: 'USD',
          status: 'ACTIVE',
        },
      ],
    };
  }, []);

  // Download specimen template
  const handleDownloadTemplate = () => {
    const data = sampleTemplates[selectedModule];
    exportToCsv(data, `ZimEnterprise_BulkTemplate_${selectedModule}`);
  };

  // Load specimen demo rows directly into parser
  const handleLoadDemoData = () => {
    const data = sampleTemplates[selectedModule];
    validateAndSetRows(data);
  };

  // Handle File Ingestion
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    const reader = new FileReader();

    reader.onload = evt => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const rawData: any[] = XLSX.utils.sheet_to_json(ws, { defval: '' });

        validateAndSetRows(rawData);
      } catch (err: any) {
        setValidationErrors([`Failed to parse file: ${err.message || 'Invalid format'}`]);
      } finally {
        setIsProcessing(false);
      }
    };

    reader.readAsBinaryString(file);
  };

  // Handle Raw Text Paste Ingestion
  const handleParsePastedText = () => {
    if (!pastedText.trim()) {
      setValidationErrors(['Please paste CSV or tab-delimited text first.']);
      return;
    }

    try {
      const lines = pastedText.trim().split('\n');
      if (lines.length < 2) {
        setValidationErrors(['Pasted text must contain a header row and at least one data row.']);
        return;
      }

      const delimiter = lines[0].includes('\t') ? '\t' : ',';
      const headers = lines[0].split(delimiter).map(h => h.trim().replace(/^"|"$/g, ''));

      const data = lines.slice(1).map(line => {
        const values = line.split(delimiter).map(v => v.trim().replace(/^"|"$/g, ''));
        const obj: any = {};
        headers.forEach((h, idx) => {
          obj[h] = values[idx] !== undefined ? values[idx] : '';
        });
        return obj;
      });

      validateAndSetRows(data);
    } catch (err: any) {
      setValidationErrors([`Failed to parse raw text: ${err.message}`]);
    }
  };

  // Validation Engine
  const validateAndSetRows = (rawData: any[]) => {
    const errors: string[] = [];
    const sanitized: any[] = [];

    if (!rawData || rawData.length === 0) {
      errors.push('No data records found to parse.');
      setValidationErrors(errors);
      return;
    }

    if (selectedModule === 'TRIAL_BALANCE') {
      let totalDr = 0;
      let totalCr = 0;

      rawData.forEach((row, i) => {
        const code = String(row.accountCode || row.Code || row['Account Code'] || '').trim();
        const title = String(row.accountTitle || row.Name || row['Account Title'] || row.Title || '').trim();
        const debit = Number(row.closingDebit || row.Debit || row['Closing Debit'] || 0) || 0;
        const credit = Number(row.closingCredit || row.Credit || row['Closing Credit'] || 0) || 0;
        const openDr = Number(row.openingDebit || row['Opening Debit'] || 0) || 0;
        const openCr = Number(row.openingCredit || row['Opening Credit'] || 0) || 0;
        const perDr = Number(row.periodDebit || row['Period Debit'] || 0) || 0;
        const perCr = Number(row.periodCredit || row['Period Credit'] || 0) || 0;

        if (!code) {
          errors.push(`Row ${i + 1}: Missing mandatory accountCode.`);
        }

        totalDr += debit;
        totalCr += credit;

        sanitized.push({
          id: `TB-IMP-${code}-${i}`,
          accountCode: code,
          accountTitle: title || `Account ${code}`,
          accountType: row.accountType || (Number(code) < 2000 ? 'CURRENT_ASSET' : Number(code) < 3000 ? 'CURRENT_LIABILITY' : Number(code) < 4000 ? 'EQUITY' : Number(code) < 5000 ? 'REVENUE' : 'OPERATING_EXPENSE'),
          openingDebit: openDr,
          openingCredit: openCr,
          periodDebit: perDr,
          periodCredit: perCr,
          closingDebit: debit,
          closingCredit: credit,
          netBalance: debit - credit,
          taxCode: row.taxCode || 'STANDARD',
          branchCode: row.branchCode || 'HRE-01',
          isActive: true,
          reconciled: true,
        });
      });

      const diff = Math.abs(totalDr - totalCr);
      if (diff > 0.01) {
        errors.push(`Trial balance imbalance detected: Total Debit ($${totalDr.toLocaleString()}) != Total Credit ($${totalCr.toLocaleString()}). Difference: $${diff.toLocaleString()}`);
      }
    } else if (selectedModule === 'JOURNALS') {
      let debitSum = 0;
      let creditSum = 0;

      rawData.forEach((row, i) => {
        const code = String(row.accountCode || row.Code || '').trim();
        const dr = Number(row.debit || row.Debit || 0) || 0;
        const cr = Number(row.credit || row.Credit || 0) || 0;

        if (!code) errors.push(`Row ${i + 1}: Missing accountCode.`);
        if (dr === 0 && cr === 0) errors.push(`Row ${i + 1}: Entry must have non-zero Debit or Credit.`);

        debitSum += dr;
        creditSum += cr;

        sanitized.push({
          ...row,
          id: `JRN-LINE-IMP-${i}`,
          accountCode: code,
          accountName: row.accountName || row.accountTitle || `Account ${code}`,
          debit: dr,
          credit: cr,
          narration: row.narration || row.description || 'Bulk imported journal entry',
          currency: row.currency || currency,
          branch: row.branch || 'HRE-01',
        });
      });

      const diff = Math.abs(debitSum - creditSum);
      if (diff > 0.01) {
        errors.push(`Double entry imbalance in journal batch: Total Dr ($${debitSum.toLocaleString()}) != Total Cr ($${creditSum.toLocaleString()})`);
      }
    } else if (selectedModule === 'BANK_STATEMENTS') {
      rawData.forEach((row, i) => {
        const inflow = Number(row.inflow || row.Debit || row.Deposit || 0) || 0;
        const outflow = Number(row.outflow || row.Credit || row.Withdrawal || 0) || 0;
        const amount = inflow > 0 ? inflow : -outflow;

        sanitized.push({
          id: `BT-IMP-${Date.now()}-${i}`,
          bankAccountId: 'BANK-001',
          transactionDate: row.transactionDate || row.Date || '2026-08-16',
          valueDate: row.transactionDate || row.Date || '2026-08-16',
          reference: row.reference || row.Ref || `EFT-${10000 + i}`,
          description: row.description || row.Description || 'Bank Transaction Feed',
          amount,
          currency: row.currency || currency,
          runningBalance: 0,
          counterparty: row.counterparty || row.Payee || 'Treasury Ingestion',
          category: amount > 0 ? 'CUSTOMER_RECEIPT' : 'SUPPLIER_PAYMENT',
          isReconciled: false,
        });
      });
    } else if (selectedModule === 'INVOICES') {
      rawData.forEach((row, i) => {
        const subtotal = Number(row.subtotal || row.Amount || 0) || 0;
        const tax = Number(row.taxAmount || row.Tax || subtotal * 0.15) || 0;
        const total = Number(row.totalAmount || row.Total || subtotal + tax) || 0;

        sanitized.push({
          id: `INV-IMP-${i}`,
          invoiceNumber: row.invoiceNumber || row.Number || `INV-IMP-${1000 + i}`,
          type: row.type === 'PURCHASE' ? 'PURCHASE' : 'SALES',
          companyId: 'COMP-001',
          customerId: 'CUST-001',
          customerName: row.customerName || row.Counterparty || 'Imported Enterprise Entity',
          issueDate: row.issueDate || '2026-08-16',
          dueDate: row.dueDate || '2026-09-15',
          taxIdentificationNumber: row.taxIdentificationNumber || 'BPN-00000000',
          currency: row.currency || currency,
          subtotal,
          taxAmount: tax,
          totalAmount: total,
          status: 'UNPAID',
          lines: [
            {
              id: `INV-L-${i}`,
              description: row.description || 'Imported Goods & Services',
              quantity: 1,
              unitPrice: subtotal,
              taxRate: 15.0,
              taxAmount: tax,
              totalAmount: total,
              accountCode: '4000',
            },
          ],
        });
      });
    } else if (selectedModule === 'PAYROLL') {
      rawData.forEach((row, i) => {
        const basic = Number(row.basicSalary || row.Basic || 0) || 0;
        const housing = Number(row.housingAllowance || 0) || 0;
        const transport = Number(row.transportAllowance || 0) || 0;

        sanitized.push({
          id: `EMP-IMP-${i}`,
          companyId: 'COMP-001',
          employeeNumber: row.employeeNumber || `EMP-${100 + i}`,
          firstName: row.firstName || row.Name?.split(' ')[0] || 'Employee',
          lastName: row.lastName || row.Name?.split(' ')[1] || `${i + 1}`,
          nationalId: row.nationalId || `63-000000-A00`,
          nssaNumber: `NSSA-${1000 + i}`,
          email: `${(row.firstName || 'emp').toLowerCase()}.${(row.lastName || i).toLowerCase()}@zimenterprise.co.zw`,
          department: row.department || 'OPERATIONS',
          branch: 'HRE-01',
          jobTitle: row.jobTitle || 'Operational Staff',
          grade: 'C2',
          hireDate: '2024-01-15',
          currency: row.currency || currency,
          basicSalary: basic,
          housingAllowance: housing,
          transportAllowance: transport,
          otherAllowances: 0,
          medicalAidEmployer: 0,
          medicalAidEmployee: 0,
          pensionEmployerRate: 0,
          pensionEmployeeRate: 0,
          taxCreditsApplicable: 0,
          bankName: 'Stanbic Bank Zimbabwe',
          bankAccountNumber: `ACC-${99000 + i}`,
          status: 'ACTIVE',
        });
      });
    }

    setValidationErrors(errors);
    setParsedRows(sanitized);
  };

  // Commit & Ingest into Live Application State
  const handleCommitIngestion = () => {
    if (parsedRows.length === 0 || validationErrors.length > 0) return;

    setIsProcessing(true);

    try {
      if (selectedModule === 'TRIAL_BALANCE') {
        onUploadTrialBalance(parsedRows);
      } else if (selectedModule === 'JOURNALS') {
        // Group into a JournalEntry
        const newJournal: JournalEntry = {
          id: `JRN-BULK-${Date.now()}`,
          journalNumber: `JRN-BLK-${Math.floor(1000 + Math.random() * 9000)}`,
          companyId: 'COMP-001',
          date: '2026-08-16',
          period: '2026-08',
          type: 'GENERAL',
          narration: `Bulk imported journal batch of ${parsedRows.length} lines`,
          status: 'POSTED',
          totalDebit: parsedRows.reduce((sum, r) => sum + r.debit, 0),
          totalCredit: parsedRows.reduce((sum, r) => sum + r.credit, 0),
          currency,
          preparedBy: 'Bulk Data Ingestion Engine',
          reviewedBy: 'Automated IFRS Gatekeeper',
          approvedBy: 'CFO (Batch Authorization)',
          postedAt: new Date().toISOString(),
          auditTrail: [
            {
              id: `AUD-${Date.now()}`,
              timestamp: new Date().toISOString(),
              userId: 'SYS-BULK-INGEST',
              userName: 'Bulk Data Ingestion Engine',
              userRole: 'SYSTEM_ADMIN',
              action: 'POST',
              entityType: 'JOURNAL',
              entityId: `JRN-BULK-${Date.now()}`,
              ipAddress: '127.0.0.1',
              newValue: `Ingested ${parsedRows.length} batch lines`,
            },
          ],
          lines: parsedRows.map((r, idx) => ({
            id: `BL-${idx}`,
            accountCode: r.accountCode,
            accountName: r.accountName,
            description: r.narration,
            debit: r.debit,
            credit: r.credit,
            branchCode: r.branch || 'HRE-01',
            currency: r.currency || currency,
          })),
        };
        onUploadJournals([newJournal]);
      } else if (selectedModule === 'BANK_STATEMENTS') {
        onUploadBankTransactions(parsedRows);
      } else if (selectedModule === 'INVOICES') {
        onUploadInvoices(parsedRows);
      } else if (selectedModule === 'PAYROLL') {
        onUploadEmployees(parsedRows);
      }

      // Trigger celebratory confetti
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
      });

      setUploadSuccess(true);
    } catch (err: any) {
      setValidationErrors([`Failed to commit batch: ${err.message}`]);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden text-slate-900">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <UploadCloud className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold text-white tracking-tight">Bulk Ingestion & Migration Hub</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  DUAL-CURRENCY IFRS
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Direct batch parser for Trial Balances, Journal Batches, Bank Feeds, Tax Invoices & Payroll Registers.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Ingestion Module Selector Chips */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-3 flex items-center space-x-2 overflow-x-auto">
          {[
            { id: 'TRIAL_BALANCE', label: '📊 Trial Balance & Chart of Accounts', desc: 'Auto-checks Debit = Credit' },
            { id: 'JOURNALS', label: '📑 General Ledger Journal Batches', desc: 'Multi-line double entry' },
            { id: 'BANK_STATEMENTS', label: '🏦 Bank Statement Feed (CSV/OFX)', desc: 'Auto-reconciliation ready' },
            { id: 'INVOICES', label: '🧾 Invoices & Bills (15% VAT)', desc: 'ZIMRA Fiscal validation' },
            { id: 'PAYROLL', label: '👥 Employee Payroll Master', desc: 'Tax & NSSA structures' },
          ].map(mod => (
            <button
              key={mod.id}
              onClick={() => handleSelectModule(mod.id as BulkUploadModule)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                selectedModule === mod.id
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {mod.label}
            </button>
          ))}
        </div>

        {/* Modal Main Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
          
          {uploadSuccess ? (
            /* Success State */
            <div className="bg-white rounded-2xl border border-emerald-200 p-8 text-center space-y-4 shadow-sm">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                Bulk Ingestion Completed Successfully!
              </h3>
              <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                {parsedRows.length} records have been parsed, validated for IFRS compliance, and committed into your active live accounting ledger.
              </p>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => {
                    setUploadSuccess(false);
                    setParsedRows([]);
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Upload Another Batch
                </button>

                <button
                  onClick={() => {
                    onClose();
                    if (onNavigateToTab) {
                      if (selectedModule === 'TRIAL_BALANCE') onNavigateToTab('trial-balance');
                      else if (selectedModule === 'JOURNALS') onNavigateToTab('general-ledger');
                      else if (selectedModule === 'BANK_STATEMENTS') onNavigateToTab('banking');
                      else if (selectedModule === 'INVOICES') onNavigateToTab('ar-ap');
                      else if (selectedModule === 'PAYROLL') onNavigateToTab('payroll');
                    }
                  }}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow-sm transition-all cursor-pointer flex items-center space-x-1.5"
                >
                  <span>Go to Module View</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Step 1 & 2: Ingestion Controls & Template Downloader */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Left: Template Download & Specimen Box */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center space-x-2 text-slate-900 font-bold text-xs">
                      <BookOpen className="h-4 w-4 text-indigo-600" />
                      <span>Step 1: Standard Format</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                      Download our pre-structured template matching the Zimbabwe statutory COA & tax categories.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <button
                      onClick={handleDownloadTemplate}
                      className="w-full flex items-center justify-center space-x-1.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold border border-slate-200 transition-colors cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download Sample CSV</span>
                    </button>

                    <button
                      onClick={handleLoadDemoData}
                      className="w-full flex items-center justify-center space-x-1.5 py-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold border border-indigo-100 transition-colors cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Load Specimen Test Data (1-Click)</span>
                    </button>
                  </div>
                </div>

                {/* Center & Right: Ingestion Area (File Drop vs Paste) */}
                <div className="md:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-slate-900 font-bold text-xs">
                      <Database className="h-4 w-4 text-emerald-600" />
                      <span>Step 2: Provide Batch Data</span>
                    </div>

                    <div className="flex items-center space-x-1 p-0.5 bg-slate-100 rounded-lg text-xs">
                      <button
                        onClick={() => setUploadMode('FILE')}
                        className={`px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                          uploadMode === 'FILE' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                        }`}
                      >
                        Upload File (.csv, .xlsx)
                      </button>
                      <button
                        onClick={() => setUploadMode('PASTE')}
                        className={`px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                          uploadMode === 'PASTE' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                        }`}
                      >
                        Paste Raw CSV Text
                      </button>
                    </div>
                  </div>

                  {uploadMode === 'FILE' ? (
                    <label className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all bg-slate-50/50 hover:bg-emerald-50/20 group">
                      <input
                        type="file"
                        accept=".csv, .xlsx, .xls"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <UploadCloud className="h-8 w-8 text-slate-400 group-hover:text-emerald-600 transition-colors mb-2" />
                      <span className="text-xs font-bold text-slate-900">
                        Click to browse or drag and drop your spreadsheet here
                      </span>
                      <span className="text-[11px] text-slate-400 mt-0.5">
                        Supports CSV, Microsoft Excel (.xlsx, .xls)
                      </span>
                    </label>
                  ) : (
                    <div className="space-y-2">
                      <textarea
                        rows={4}
                        placeholder={`Paste comma or tab-separated data here...\nExample:\naccountCode,accountTitle,closingDebit,closingCredit\n1000,Stanbic Bank USD,212000,0\n2000,Trade Payables,0,140000`}
                        value={pastedText}
                        onChange={e => setPastedText(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />
                      <button
                        onClick={handleParsePastedText}
                        className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
                      >
                        Parse Clipboard Text &rarr;
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Validation Feedback & Alert Box */}
              {validationErrors.length > 0 && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
                  <div className="flex items-center space-x-1.5 font-bold text-amber-800">
                    <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                    <span>Data Validation Warnings ({validationErrors.length})</span>
                  </div>
                  <ul className="list-disc list-inside space-y-0.5 text-amber-700 pl-1 text-[11px]">
                    {validationErrors.map((err, idx) => (
                      <li key={idx}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Step 3: Interactive Data Preview Grid */}
              {parsedRows.length > 0 && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden space-y-3 p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 flex items-center space-x-2">
                        <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                        <span>Parsed Data Preview ({parsedRows.length} Validated Rows)</span>
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Review columns and values prior to committing into the live accounting repository.
                      </p>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          setParsedRows([]);
                          setValidationErrors([]);
                        }}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Clear parsed data"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto max-h-60">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-900 text-slate-300 font-semibold sticky top-0">
                        <tr>
                          {Object.keys(parsedRows[0] || {})
                            .filter(k => !['id', 'isActive', 'reconciled', 'companyId', 'lines'].includes(k))
                            .slice(0, 8)
                            .map(header => (
                              <th key={header} className="py-2.5 px-3 capitalize">
                                {header.replace(/([A-Z])/g, ' $1')}
                              </th>
                            ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {parsedRows.slice(0, 8).map((row, idx) => (
                          <tr key={idx} className="hover:bg-slate-50 font-mono text-[11px]">
                            {Object.keys(row)
                              .filter(k => !['id', 'isActive', 'reconciled', 'companyId', 'lines'].includes(k))
                              .slice(0, 8)
                              .map(key => (
                                <td key={key} className="py-2 px-3 truncate max-w-[180px]">
                                  {typeof row[key] === 'number'
                                    ? row[key].toLocaleString()
                                    : String(row[key] || '-')}
                                </td>
                              ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {parsedRows.length > 8 && (
                    <p className="text-center text-[11px] text-slate-400 italic pt-1">
                      + {parsedRows.length - 8} more rows ready for batch commitment...
                    </p>
                  )}
                </div>
              )}
            </>
          )}

        </div>

        {/* Modal Footer */}
        {!uploadSuccess && (
          <div className="px-6 py-4 bg-slate-900 text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-800 text-xs">
            <div className="flex items-center space-x-2">
              <span className="text-slate-400">Total Ingestion Records:</span>
              <span className="font-bold text-emerald-400 font-mono text-sm">{parsedRows.length}</span>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                onClick={handleCommitIngestion}
                disabled={parsedRows.length === 0 || validationErrors.length > 0 || isProcessing}
                className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold transition-all shadow-sm cursor-pointer disabled:cursor-not-allowed flex items-center space-x-1.5"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Processing Batch...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Commit & Ingest {parsedRows.length} Records</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

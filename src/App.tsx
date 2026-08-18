import React, { useState, useMemo } from 'react';
import {
  sampleCompanies,
  sampleCompany,
  sampleChartOfAccounts,
  sampleJournals,
  sampleRegulatoryRules,
  sampleStatutoryFilings,
  sampleEmployees,
  sampleCustomers,
  sampleSuppliers,
  sampleInvoices,
  sampleBankAccounts,
  sampleBankTransactions,
  sampleFixedAssets,
  sampleInventory,
  sampleAuditEngagement,
} from './data/sampleOperationalData';
import { generateSampleTrialBalanceHeader } from './data/sampleTrialBalanceData';
import {
  Company,
  CurrencyCode,
  OperatingMode,
  UserRole,
  Account,
  JournalEntry,
  RegulatoryRule,
  StatutoryFilingItem,
  Employee,
  Customer,
  Supplier,
  Invoice,
  BankAccount,
  BankTransaction,
  FixedAsset,
  InventoryItem,
  AuditEngagement,
  TrialBalanceHeader,
  TrialBalanceRow,
} from './types';
import {
  compileFinancialStatements,
  calculateFinancialRatios,
} from './engine/financialStatementCompiler';
import { Navigation } from './components/Navigation';
import { Sidebar, ActiveTab } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { TrialBalanceView } from './components/TrialBalanceView';
import { GeneralLedgerView } from './components/GeneralLedgerView';
import { TaxComplianceView } from './components/TaxComplianceView';
import { PayrollView } from './components/PayrollView';
import { FinancialStatementsView } from './components/FinancialStatementsView';
import { BankingReconciliationView } from './components/BankingReconciliationView';
import { AccountsReceivablePayableView } from './components/AccountsReceivablePayableView';
import { FixedAssetsInventoryView } from './components/FixedAssetsInventoryView';
import { AuditAssuranceView } from './components/AuditAssuranceView';
import { BoardPackGeneratorView } from './components/BoardPackGeneratorView';
import { RegulatoryConfigCentreView } from './components/RegulatoryConfigCentreView';
import { CloseManagementView } from './components/CloseManagementView';
import { AnomalyDetectionView } from './components/AnomalyDetectionView';
import { AiAssistantModal } from './components/AiAssistantModal';
import { DocumentIntelligenceModal } from './components/DocumentIntelligenceModal';
import { TraceTransactionModal } from './components/TraceTransactionModal';

export default function App() {
  // Core Operational State
  const [currentCompany, setCurrentCompany] = useState<Company>(sampleCompany);
  const [operatingMode, setOperatingMode] = useState<OperatingMode>('ENTERPRISE');
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode>('USD');
  const [currentUserRole, setCurrentUserRole] = useState<UserRole>('CFO');
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');

  // Ledger & TB State
  const [tbHeader, setTbHeader] = useState<TrialBalanceHeader>(() =>
    generateSampleTrialBalanceHeader(sampleCompany.id, false)
  );
  const [accounts, setAccounts] = useState<Account[]>(sampleChartOfAccounts);
  const [journals, setJournals] = useState<JournalEntry[]>(sampleJournals);
  const [regulatoryRules, setRegulatoryRules] = useState<RegulatoryRule[]>(sampleRegulatoryRules);
  const [statutoryFilings, setStatutoryFilings] = useState<StatutoryFilingItem[]>(sampleStatutoryFilings);
  const [employees, setEmployees] = useState<Employee[]>(sampleEmployees);
  const [customers] = useState<Customer[]>(sampleCustomers);
  const [suppliers] = useState<Supplier[]>(sampleSuppliers);
  const [invoices, setInvoices] = useState<Invoice[]>(sampleInvoices);
  const [bankAccounts] = useState<BankAccount[]>(sampleBankAccounts);
  const [bankTransactions, setBankTransactions] = useState<BankTransaction[]>(sampleBankTransactions);
  const [fixedAssets] = useState<FixedAsset[]>(sampleFixedAssets);
  const [inventory] = useState<InventoryItem[]>(sampleInventory);
  const [auditEngagement] = useState<AuditEngagement>(sampleAuditEngagement);

  // Modals & Interactive Context
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiContextData, setAiContextData] = useState<any>(null);
  const [isDocIntelligenceOpen, setIsDocIntelligenceOpen] = useState(false);
  const [isTraceModalOpen, setIsTraceModalOpen] = useState(false);
  const [initialNewJournal, setInitialNewJournal] = useState<Partial<JournalEntry> | null>(null);

  // Derived Financial Reports & Ratios
  const financialReport = useMemo(() => {
    return compileFinancialStatements(
      tbHeader.rows,
      currentCompany.legalName,
      currentCompany.regNumber,
      `31 August ${currentCompany.currentFinancialYear}`,
      selectedCurrency,
      currentCompany.accountingFramework
    );
  }, [tbHeader.rows, currentCompany, selectedCurrency]);

  const financialRatios = useMemo(() => {
    return calculateFinancialRatios(financialReport);
  }, [financialReport]);

  // Handlers
  const handleSaveJournal = (newJournal: JournalEntry) => {
    setJournals(prev => [newJournal, ...prev]);

    // Reflect impact on TB rows
    setTbHeader(prevHeader => {
      const updatedRows = prevHeader.rows.map(row => {
        const line = newJournal.lines.find(l => l.accountCode === row.accountCode);
        if (line) {
          const newDebit = (row.closingDebit || 0) + line.debit;
          const newCredit = (row.closingCredit || 0) + line.credit;
          return {
            ...row,
            periodDebit: (row.periodDebit || 0) + line.debit,
            periodCredit: (row.periodCredit || 0) + line.credit,
            closingDebit: newDebit,
            closingCredit: newCredit,
          };
        }
        return row;
      });

      const totalDebit = updatedRows.reduce((sum, r) => sum + (Number(r.closingDebit) || 0), 0);
      const totalCredit = updatedRows.reduce((sum, r) => sum + (Number(r.closingCredit) || 0), 0);
      const difference = Math.abs(totalDebit - totalCredit);
      const isBalanced = difference < 0.01;

      return {
        ...prevHeader,
        rows: updatedRows,
        totalDebit,
        totalCredit,
        difference,
        isBalanced,
      };
    });
  };

  const handleBulkUploadTrialBalance = (rows: TrialBalanceRow[]) => {
    const totalDebit = rows.reduce((sum, r) => sum + (Number(r.closingDebit) || 0), 0);
    const totalCredit = rows.reduce((sum, r) => sum + (Number(r.closingCredit) || 0), 0);
    const difference = Math.abs(totalDebit - totalCredit);
    const isBalanced = difference < 0.01;

    setTbHeader(prev => ({
      ...prev,
      rows,
      totalDebit,
      totalCredit,
      difference,
      isBalanced,
    }));
  };

  const handleBulkUploadJournals = (newJournals: JournalEntry[]) => {
    newJournals.forEach(j => handleSaveJournal(j));
  };

  const handleBulkUploadBankTransactions = (newTxs: BankTransaction[]) => {
    setBankTransactions(prev => [...newTxs, ...prev]);
  };

  const handleBulkUploadInvoices = (newInvoices: Invoice[]) => {
    setInvoices(prev => [...newInvoices, ...prev]);
  };

  const handleBulkUploadEmployees = (newEmployees: Employee[]) => {
    setEmployees(prev => [...newEmployees, ...prev]);
  };

  const handleUpdateRule = (updatedRule: RegulatoryRule) => {
    setRegulatoryRules(prev =>
      prev.map(r => (r.id === updatedRule.id ? updatedRule : r))
    );
  };

  const handleUpdateFilings = (newFilings: StatutoryFilingItem[]) => {
    setStatutoryFilings(newFilings);
  };

  const handleGenerateAdjustingJournal = (difference: number, suspiciousAccountCode: string) => {
    const adjJournal: Partial<JournalEntry> = {
      narration: `Proposed Audit Adjusting Journal: Resolve Trial Balance imbalance of $${difference.toLocaleString()}`,
      type: 'AUDIT_ADJUSTMENT',
      lines: [
        {
          id: 'ADJ-L1',
          accountCode: suspiciousAccountCode || '9999',
          accountName: 'Suspense / Audit Clearing Account',
          description: `Adjustment for TB parity clearance`,
          debit: 0,
          credit: difference,
          currency: selectedCurrency,
        },
        {
          id: 'ADJ-L2',
          accountCode: '3200',
          accountName: 'Retained Earnings / Current Period Profit Adjustment',
          description: `Balancing entry to equity`,
          debit: difference,
          credit: 0,
          currency: selectedCurrency,
        },
      ],
    };
    setInitialNewJournal(adjJournal);
    setActiveTab('general-ledger');
  };

  const handleOpenAiWithContext = (context: any) => {
    setAiContextData(context);
    setIsAiModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans text-slate-100 antialiased selection:bg-emerald-500 selection:text-white">
      {/* Top Header Navigation */}
      <Navigation
        currentCompany={currentCompany}
        companies={sampleCompanies}
        onSelectCompany={company => {
          setCurrentCompany(company);
          setTbHeader(generateSampleTrialBalanceHeader(company.id, false));
        }}
        operatingMode={operatingMode}
        onSelectOperatingMode={setOperatingMode}
        currentUserRole={currentUserRole}
        onSelectUserRole={setCurrentUserRole}
        selectedCurrency={selectedCurrency}
        onSelectCurrency={setSelectedCurrency}
        onOpenAiAssistant={() => {
          setAiContextData({
            currentTab: activeTab,
            tbVariance: tbHeader.difference,
            revenue: financialReport.statementOfComprehensiveIncome.revenue,
            ebitda: financialReport.statementOfComprehensiveIncome.operatingProfitEbitda,
          });
          setIsAiModalOpen(true);
        }}
        onOpenDocIntelligence={() => setIsDocIntelligenceOpen(true)}
        tbDifference={tbHeader.difference}
        onNavigateToTb={() => setActiveTab('trial-balance')}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />

      {/* Main Workspace Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          operatingMode={operatingMode}
          tbDifference={tbHeader.difference}
        />

        {/* Dynamic Module Content View Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-slate-100 text-slate-900">
          <div className="max-w-7xl mx-auto w-full">
            {activeTab === 'dashboard' && (
              <DashboardView
                company={currentCompany}
                currency={selectedCurrency}
                userRole={currentUserRole}
                financialReport={financialReport}
                financialRatios={financialRatios}
                journals={journals}
                invoices={invoices}
                bankTransactions={bankTransactions}
                onNavigateToTab={setActiveTab}
                onOpenAiAssistant={(ctx?: any) => {
                  setAiContextData(ctx || {
                    topic: 'Executive Dashboard Review',
                    ratios: financialRatios,
                  });
                  setIsAiModalOpen(true);
                }}
                onOpenTraceModal={() => setIsTraceModalOpen(true)}
                onUploadTrialBalance={handleBulkUploadTrialBalance}
                onUploadJournals={handleBulkUploadJournals}
                onUploadBankTransactions={handleBulkUploadBankTransactions}
                onUploadInvoices={handleBulkUploadInvoices}
                onUploadEmployees={handleBulkUploadEmployees}
              />
            )}

            {activeTab === 'trial-balance' && (
              <TrialBalanceView
                tbHeader={tbHeader}
                onUpdateTbHeader={setTbHeader}
                currency={selectedCurrency}
                onGenerateAdjustingJournal={handleGenerateAdjustingJournal}
                onOpenAiDiagnostic={handleOpenAiWithContext}
              />
            )}

            {activeTab === 'general-ledger' && (
              <GeneralLedgerView
                journals={journals}
                onSaveJournal={handleSaveJournal}
                currency={selectedCurrency}
                userRole={currentUserRole}
                chartOfAccounts={accounts}
                initialNewJournal={initialNewJournal}
                onClearInitialJournal={() => setInitialNewJournal(null)}
              />
            )}

            {activeTab === 'tax-compliance' && (
              <TaxComplianceView
                tbRows={tbHeader.rows}
                regulatoryRules={regulatoryRules}
                statutoryFilings={statutoryFilings}
                onUpdateFilings={handleUpdateFilings}
                currency={selectedCurrency}
                accountingProfit={financialReport.statementOfComprehensiveIncome.profitBeforeTax}
              />
            )}

            {activeTab === 'payroll' && (
              <PayrollView
                employees={employees}
                regulatoryRules={regulatoryRules}
                currency={selectedCurrency}
                onPostPayrollJournal={handleSaveJournal}
              />
            )}

            {activeTab === 'financial-statements' && (
              <FinancialStatementsView
                report={financialReport}
                ratios={financialRatios}
                currency={selectedCurrency}
              />
            )}

            {activeTab === 'banking' && (
              <BankingReconciliationView
                bankAccounts={bankAccounts}
                transactions={bankTransactions}
                onUpdateTransactions={setBankTransactions}
                currency={selectedCurrency}
              />
            )}

            {activeTab === 'ar-ap' && (
              <AccountsReceivablePayableView
                customers={customers}
                suppliers={suppliers}
                invoices={invoices}
                currency={selectedCurrency}
              />
            )}

            {activeTab === 'assets-inventory' && (
              <FixedAssetsInventoryView
                assets={fixedAssets}
                inventory={inventory}
                currency={selectedCurrency}
              />
            )}

            {activeTab === 'audit-module' && (
              <AuditAssuranceView
                engagement={auditEngagement}
                currency={selectedCurrency}
                onOpenTraceModal={() => setIsTraceModalOpen(true)}
              />
            )}

            {activeTab === 'board-packs' && (
              <BoardPackGeneratorView
                company={currentCompany}
                financialReport={financialReport}
                ratios={financialRatios}
                currency={selectedCurrency}
              />
            )}

            {activeTab === 'regulatory-rules' && (
              <RegulatoryConfigCentreView
                rules={regulatoryRules}
                onUpdateRule={handleUpdateRule}
                currency={selectedCurrency}
              />
            )}

            {activeTab === 'doc-intelligence' && (
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Document Intelligence & OCR</h2>
                    <p className="text-xs text-slate-500">Extract, validate, and post supplier tax invoices directly to the General Ledger.</p>
                  </div>
                  <button
                    onClick={() => setIsDocIntelligenceOpen(true)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    Open Document Scanner &rarr;
                  </button>
                </div>
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-lg text-xs text-slate-600">
                  Click above to scan tax invoices with automated ZIMRA ITF263 validation and 15% VAT calculation.
                </div>
              </div>
            )}

            {activeTab === 'close-management' && (
              <CloseManagementView currency={selectedCurrency} />
            )}

            {activeTab === 'anomalies' && (
              <AnomalyDetectionView currency={selectedCurrency} />
            )}
          </div>
        </main>
      </div>

      {/* Modals */}
      <AiAssistantModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        company={currentCompany}
        currency={selectedCurrency}
        userRole={currentUserRole}
        contextData={aiContextData}
      />

      <DocumentIntelligenceModal
        isOpen={isDocIntelligenceOpen}
        onClose={() => setIsDocIntelligenceOpen(false)}
        onPostJournal={handleSaveJournal}
        currency={selectedCurrency}
      />

      <TraceTransactionModal
        isOpen={isTraceModalOpen}
        onClose={() => setIsTraceModalOpen(false)}
        currency={selectedCurrency}
      />
    </div>
  );
}

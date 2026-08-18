// ==========================================
// ZIMBABWE ENTERPRISE FINANCIAL PLATFORM TYPES
// ==========================================

export type OperatingMode = 'SMALL_BUSINESS' | 'SME' | 'ENTERPRISE' | 'ACCOUNTING_FIRM';

export type UserRole =
  | 'SUPER_ADMIN'
  | 'SYSTEM_ADMIN'
  | 'COMPANY_ADMIN'
  | 'CFO'
  | 'FINANCE_DIRECTOR'
  | 'FINANCE_MANAGER'
  | 'FINANCIAL_ACCOUNTANT'
  | 'MANAGEMENT_ACCOUNTANT'
  | 'BOOKKEEPER'
  | 'TAX_ACCOUNTANT'
  | 'PAYROLL_ADMIN'
  | 'PAYROLL_REVIEWER'
  | 'INTERNAL_AUDITOR'
  | 'EXTERNAL_AUDITOR'
  | 'AUDIT_MANAGER'
  | 'ACCOUNTS_RECEIVABLE'
  | 'ACCOUNTS_PAYABLE'
  | 'PROCUREMENT'
  | 'HR'
  | 'CEO'
  | 'DIRECTOR'
  | 'BOARD_VIEWER'
  | 'READ_ONLY';

export type CurrencyCode = 'USD' | 'ZiG' | 'ZWL' | 'ZAR' | 'GBP' | 'EUR';

export interface ExchangeRate {
  id: string;
  fromCurrency: CurrencyCode;
  toCurrency: CurrencyCode;
  rate: number;
  effectiveDate: string;
  source: 'RBZ_INTERBANK' | 'MARKET_RATE' | 'CUSTOM';
  createdBy: string;
  approvedBy?: string;
}

export interface Company {
  id: string;
  legalName: string;
  tradingName: string;
  regNumber: string;
  bpn: string; // Business Partner Number (ZIMRA)
  vatNumber?: string;
  taxClearanceNumber?: string;
  taxClearanceExpiry?: string;
  industry: string;
  businessType: 'PRIVATE_LIMITED' | 'PUBLIC_LISTED' | 'NGO' | 'TRUST' | 'SOLE_PROP' | 'PARTNERSHIP';
  companySize: 'MICRO' | 'SMALL' | 'MEDIUM' | 'LARGE' | 'MULTINATIONAL';
  address: string;
  city: string;
  contactEmail: string;
  contactPhone: string;
  financialYearEndMonth: number; // 1-12 (e.g. 12 for December)
  currentFinancialYear: number; // e.g. 2026
  functionalCurrency: CurrencyCode;
  reportingCurrency: CurrencyCode;
  accountingFramework: 'IFRS' | 'IFRS_FOR_SMES' | 'TAX_BASIS';
  vatRegistered: boolean;
  vatCategory: 'CATEGORY_A' | 'CATEGORY_B' | 'CATEGORY_C' | 'EXEMPT';
  branches: Branch[];
  departments: Department[];
  costCentres: CostCentre[];
  bankAccounts: BankAccount[];
}

export interface Branch {
  id: string;
  name: string;
  code: string;
  city: string;
  isHeadOffice: boolean;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  headName?: string;
}

export interface CostCentre {
  id: string;
  name: string;
  code: string;
  departmentId?: string;
}

// ----------------------------------------------------
// REGULATORY RULES ENGINE (ZIMBABWE CONFIGURABLE LAWS)
// ----------------------------------------------------

export type RegulatoryAuthority = 'ZIMRA' | 'NSSA' | 'ZIMDEF' | 'NEC' | 'PRAZ' | 'SECZIM' | 'PAAB' | 'RBZ';

export type RegulatoryRuleType =
  | 'VAT_STANDARD_RATE'
  | 'VAT_SPECIAL_RATE'
  | 'CORPORATE_TAX_RATE'
  | 'AIDS_LEVY_RATE'
  | 'WITHHOLDING_TAX_NO_ITF263'
  | 'WITHHOLDING_TAX_DIVIDENDS'
  | 'WITHHOLDING_TAX_INTEREST'
  | 'WITHHOLDING_TAX_ROYALTIES'
  | 'PAYE_TAX_BANDS'
  | 'NSSA_POBS_EMPLOYEE_RATE'
  | 'NSSA_POBS_EMPLOYER_RATE'
  | 'NSSA_CEILING_USD'
  | 'NSSA_CEILING_ZIG'
  | 'NSSA_APWCS_RATE'
  | 'ZIMDEF_LEVY_RATE'
  | 'NEC_LEVY_RATE'
  | 'IMTT_USD_RATE'
  | 'IMTT_ZIG_RATE'
  | 'CAPITAL_GAINS_TAX_RATE'
  | 'CAPITAL_ALLOWANCE_SIA'
  | 'CAPITAL_ALLOWANCE_WEAR_TEAR';

export interface PayeBand {
  min: number;
  max: number | null; // null for highest bracket
  rate: number; // percentage (e.g. 20 for 20%)
  deductionAmount: number; // constant cumulative deduction
}

export interface RegulatoryRule {
  id: string;
  name: string;
  authority: RegulatoryAuthority;
  statutoryAuthority?: RegulatoryAuthority;
  ruleType: RegulatoryRuleType;
  currency: CurrencyCode | 'ALL';
  value: number; // rate or scalar limit
  bands?: PayeBand[]; // for graduated PAYE schedules
  effectiveFrom: string;
  effectiveTo?: string;
  sourceReference: string; // e.g. "Finance Act No. 13 of 2024; SI 120/2024"
  version: string;
  status: 'ACTIVE' | 'DRAFT' | 'SUPERSEDED' | 'REJECTED';
  createdBy: string;
  approvedBy: string;
  dateCreated: string;
  dateApproved: string;
  changeNotes: string;
}

// ----------------------------------------------------
// CHART OF ACCOUNTS & TRIAL BALANCE
// ----------------------------------------------------

export type AccountCategory =
  | 'ASSET'
  | 'LIABILITY'
  | 'EQUITY'
  | 'REVENUE'
  | 'COST_OF_SALES'
  | 'OPERATING_EXPENSE'
  | 'OTHER_INCOME'
  | 'OTHER_EXPENSE'
  | 'TAXATION'
  | 'SUSPENSE'
  | 'CONTROL';

export interface Account {
  id: string;
  code: string;
  name: string;
  category: AccountCategory;
  subCategory: string; // e.g. "Current Assets", "Property, Plant & Equipment", "Trade Payables"
  currency: CurrencyCode;
  taxCode?: string;
  isControlAccount: boolean;
  isActive: boolean;
  balance?: number;
  updatedAt?: string;
  parentCode?: string;
  description?: string;
  notes?: string;
}

export interface TrialBalanceRow {
  id: string;
  accountCode: string;
  accountName: string;
  category: AccountCategory;
  openingDebit: number;
  openingCredit: number;
  periodDebit: number;
  periodCredit: number;
  closingDebit: number;
  closingCredit: number;
  departmentCode?: string;
  branchCode?: string;
  costCentreCode?: string;
  currency: CurrencyCode;
  taxCode?: string;
  notes?: string;
  isMapped: boolean;
  hasWarning?: boolean;
  warningMessage?: string;
}

export type TbStatus = 'DRAFT' | 'VALIDATING' | 'REVIEW_REQUIRED' | 'APPROVED' | 'POSTED' | 'LOCKED';

export interface TrialBalanceHeader {
  id: string;
  companyId: string;
  financialYear: number;
  periodName: string; // e.g. "2026-Q1", "2026-Month 08", "2026-Annual"
  currency: CurrencyCode;
  status: TbStatus;
  totalDebit: number;
  totalCredit: number;
  difference: number;
  isBalanced: boolean;
  rowCount: number;
  importedAt?: string;
  importMethod?: 'MANUAL' | 'EXCEL' | 'CSV' | 'PASTE' | 'ROLLFORWARD';
  preparedBy: string;
  reviewedBy?: string;
  approvedBy?: string;
  rows: TrialBalanceRow[];
  reviewNotes: ReviewNote[];
}

export interface ReviewNote {
  id: string;
  author: string;
  role: string;
  createdAt: string;
  comment: string;
  resolved: boolean;
}

// ----------------------------------------------------
// GENERAL LEDGER & JOURNALS
// ----------------------------------------------------

export type JournalType =
  | 'GENERAL'
  | 'PURCHASE'
  | 'SALES'
  | 'PAYROLL'
  | 'BANK'
  | 'DEPRECIATION'
  | 'RECURRING'
  | 'REVERSING'
  | 'ACCRUAL'
  | 'PREPAYMENT'
  | 'CORRECTION'
  | 'RECLASSIFICATION'
  | 'INTERCOMPANY'
  | 'AUDIT_ADJUSTMENT'
  | 'TAX_ADJUSTMENT'
  | 'MANAGEMENT_ADJUSTMENT'
  | 'YEAR_END_CLOSING';

export type JournalStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'POSTED' | 'REJECTED' | 'REVERSED';

export interface JournalLine {
  id: string;
  accountCode: string;
  accountName: string;
  description: string;
  debit: number;
  credit: number;
  departmentCode?: string;
  branchCode?: string;
  costCentreCode?: string;
  taxCode?: string;
  currency: CurrencyCode;
  exchangeRate?: number;
}

export interface JournalEntry {
  id: string;
  journalNumber: string;
  companyId: string;
  date: string;
  period: string;
  type: JournalType;
  narration: string;
  referenceDoc?: string;
  status: JournalStatus;
  lines: JournalLine[];
  totalDebit: number;
  totalCredit: number;
  currency: CurrencyCode;
  preparedBy: string;
  reviewedBy?: string;
  approvedBy?: string;
  postedAt?: string;
  rejectionReason?: string;
  supportingDocUrl?: string;
  auditTrail: AuditLogEntry[];
}

// ----------------------------------------------------
// ACCOUNTS RECEIVABLE & PAYABLE
// ----------------------------------------------------

export interface Customer {
  id: string;
  code: string;
  name: string;
  bpn: string;
  vatNumber?: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  creditLimit: number;
  paymentTermsDays: number;
  currency: CurrencyCode;
  currentBalance: number;
  taxClearanceVerified: boolean;
  status: 'ACTIVE' | 'ON_HOLD' | 'INACTIVE';
}

export interface Supplier {
  id: string;
  code: string;
  name: string;
  bpn: string;
  vatNumber?: string;
  itf263Valid: boolean; // Has valid ZIMRA tax clearance
  itf263ExpiryDate?: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  paymentTermsDays: number;
  currency: CurrencyCode;
  currentBalance: number;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  type: 'SALES_INVOICE' | 'PURCHASE_INVOICE' | 'CREDIT_NOTE' | 'DEBIT_NOTE';
  entityType: 'CUSTOMER' | 'SUPPLIER';
  partyId: string;
  partyName: string;
  date: string;
  dueDate: string;
  currency: CurrencyCode;
  subtotal: number;
  vatRate: number;
  vatAmount: number;
  withholdingTaxAmount?: number; // 10% if supplier has no ITF263
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  status: 'DRAFT' | 'ISSUED' | 'PARTIALLY_PAID' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  zimraFiscalSign?: string;
  lineItems: InvoiceLine[];
}

export interface InvoiceLine {
  id: string;
  description: string;
  accountCode: string;
  quantity: number;
  unitPrice: number;
  vatRate: number;
  vatAmount: number;
  total: number;
}

// ----------------------------------------------------
// BANKING & RECONCILIATION
// ----------------------------------------------------

export interface BankAccount {
  id: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  branchName: string;
  currency: CurrencyCode;
  glAccountCode: string;
  currentBookBalance: number;
  currentStatementBalance: number;
  lastReconciledDate: string;
}

export interface BankTransaction {
  id: string;
  bankAccountId: string;
  date: string;
  reference: string;
  description: string;
  amount: number; // positive = credit/deposit, negative = debit/withdrawal
  type: 'DEPOSIT' | 'PAYMENT' | 'BANK_CHARGES' | 'INTEREST' | 'IMTT_TAX' | 'TRANSFER';
  isMatched: boolean;
  matchedGlTransactionId?: string;
  matchType?: 'EXACT' | 'FUZZY' | 'RULE' | 'MANUAL';
  notes?: string;
}

export interface BankReconciliationRecord {
  id: string;
  bankAccountId: string;
  reconciliationDate: string;
  statementEndingBalance: number;
  glEndingBalance: number;
  outstandingDeposits: number;
  unpresentedChequesPayments: number;
  unrecordedBankCharges: number;
  unrecordedInterest: number;
  reconciledBankBalance: number;
  difference: number;
  status: 'RECONCILED' | 'DIFFERENCE_FLAGGED' | 'IN_PROGRESS' | 'APPROVED';
  preparedBy: string;
  approvedBy?: string;
}

// ----------------------------------------------------
// FIXED ASSETS & DEPRECIATION
// ----------------------------------------------------

export interface FixedAsset {
  id: string;
  assetTag: string;
  name: string;
  category: 'LAND_BUILDINGS' | 'PLANT_MACHINERY' | 'MOTOR_VEHICLES' | 'OFFICE_EQUIPMENT' | 'COMPUTERS' | 'LEASEHOLD';
  purchaseDate: string;
  cost: number;
  currency: CurrencyCode;
  usefulLifeYears: number;
  residualValue: number;
  depreciationMethod: 'STRAIGHT_LINE' | 'REDUCING_BALANCE' | 'UNITS_OF_PRODUCTION';
  taxDepreciationType: 'SIA_25_PERCENT' | 'WEAR_AND_TEAR' | 'NONE';
  accumulatedDepreciation: number;
  carryingAmount: number;
  location: string;
  custodian: string;
  status: 'ACTIVE' | 'DISPOSED' | 'WRITTEN_OFF' | 'UNDER_MAINTENANCE';
}

// ----------------------------------------------------
// INVENTORY
// ----------------------------------------------------

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  valuationMethod: 'WEIGHTED_AVERAGE' | 'FIFO' | 'STANDARD_COST';
  currentStock: number;
  reorderLevel: number;
  unitCost: number;
  sellingPrice: number;
  totalValuation: number;
  location: string;
  currency: CurrencyCode;
}

// ----------------------------------------------------
// PAYROLL ENGINE
// ----------------------------------------------------

export interface Employee {
  id: string;
  employeeNumber: string;
  firstName: string;
  lastName: string;
  nationalId: string;
  nssaNumber: string;
  email: string;
  department: string;
  branch: string;
  jobTitle: string;
  grade: string;
  employmentType: 'PERMANENT' | 'CONTRACT' | 'EXPATRIATE';
  currency: CurrencyCode;
  basicSalary: number;
  housingAllowance: number;
  transportAllowance: number;
  otherAllowances?: number;
  medicalAidEmployer?: number;
  medicalAidEmployee?: number;
  pensionEmployerRate?: number; // %
  pensionEmployeeRate?: number; // %
  taxCreditsApplicable?: number; // Elderly, disability credits
  bankName?: string;
  bankAccountNumber?: string;
  status: 'ACTIVE' | 'TERMINATED' | 'ON_LEAVE';
}

export interface PayslipRecord {
  id: string;
  payrollRunId: string;
  employeeId: string;
  employeeName: string;
  employeeNumber: string;
  department: string;
  currency: CurrencyCode;
  basicSalary: number;
  allowances: number;
  grossSalary: number;
  taxableIncome: number;
  payeCalculated: number;
  aidsLevy: number; // 3% of PAYE
  nssaEmployee: number; // 4.5% up to ceiling
  nssaEmployer: number;
  pensionEmployee: number;
  pensionEmployer: number;
  medicalAidEmployee: number;
  necEmployee: number;
  necEmployer: number;
  zimdefEmployer: number; // 1% of gross wage bill
  totalEmployeeDeductions: number;
  netPay: number;
  totalEmployerCost: number;
}

export interface PayrollRun {
  id: string;
  month: string; // e.g. "2026-08"
  currency: CurrencyCode;
  status: 'DRAFT' | 'CALCULATED' | 'REVIEWED' | 'APPROVED' | 'POSTED_TO_GL';
  employeeCount: number;
  totalGross: number;
  totalPaye: number;
  totalAidsLevy: number;
  totalNssaEmployee: number;
  totalNssaEmployer: number;
  totalZimdef: number;
  totalNec: number;
  totalNetPay: number;
  totalEmployerCost: number;
  processedAt?: string;
  approvedBy?: string;
  payslips: PayslipRecord[];
}

// ----------------------------------------------------
// TAX MANAGEMENT & STATUTORY FORMS
// ----------------------------------------------------

export interface StatutoryFilingItem {
  id: string;
  statutoryBody: RegulatoryAuthority;
  formCode: string; // "Rev 5", "P2", "ITF 12B", "ITF 12C", "P4"
  obligationName: string;
  period: string; // e.g. "July 2026"
  dueDate: string;
  responsiblePerson: string;
  amountDue: number;
  currency: CurrencyCode;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'READY_FOR_REVIEW' | 'APPROVED' | 'SUBMITTED' | 'PAID' | 'OVERDUE';
  submissionReference?: string;
  paymentReference?: string;
  supportingDocName?: string;
}

export interface TaxReconciliation {
  accountingProfitBeforeTax: number;
  disallowableExpenses: { name: string; amount: number }[];
  allowableDeductions: { name: string; amount: number }[];
  capitalAllowancesClaimed: number;
  taxableIncome: number;
  grossCorporateTax: number;
  aidsLevy: number;
  taxCreditsApplied: number;
  qpdPaymentsPaid: number;
  withholdingTaxCredits: number;
  netTaxPayableOrRefund: number;
}

// ----------------------------------------------------
// AUDIT MANAGEMENT & WORKING PAPERS
// ----------------------------------------------------

export interface AuditEngagement {
  id: string;
  title: string;
  financialYear: number;
  engagementType: 'EXTERNAL_AUDIT' | 'INTERNAL_AUDIT' | 'SPECIAL_REVIEW' | 'TAX_AUDIT';
  leadPartner: string;
  auditManager: string;
  materialityBenchmark: 'PROFIT_BEFORE_TAX' | 'REVENUE' | 'TOTAL_ASSETS';
  benchmarkPercentage: number;
  overallMateriality: number;
  performanceMateriality: number;
  trivialThreshold: number;
  status: 'PLANNING' | 'FIELDWORK' | 'REVIEW' | 'COMPLETED' | 'SIGN_OFF';
  workingPapers: AuditWorkingPaper[];
  findings: AuditFinding[];
}

export interface AuditWorkingPaper {
  id: string;
  refCode: string; // e.g. "B-01 Debtors Circularisation", "F-02 Fixed Asset Register Audit"
  title: string;
  section: 'CASH_BANK' | 'DEBTORS' | 'CREDITORS' | 'INVENTORY' | 'FIXED_ASSETS' | 'REVENUE' | 'EXPENSES' | 'PAYROLL' | 'TAX' | 'EQUITY';
  preparedBy: string;
  reviewedBy?: string;
  datePrepared: string;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'UNDER_REVIEW' | 'APPROVED';
  objective: string;
  proceduresPerformed: string;
  auditConclusion: string;
  leadScheduleRef?: string;
  evidenceAttachmentsCount: number;
}

export interface AuditFinding {
  id: string;
  wpRef: string;
  title: string;
  riskRating: 'HIGH' | 'MEDIUM' | 'LOW' | 'INFORMATIONAL';
  condition: string;
  criteria: string;
  cause: string;
  financialImpact: number;
  recommendation: string;
  managementResponse?: string;
  remediationStatus: 'OPEN' | 'IN_PROGRESS' | 'REMEDIATED' | 'ACCEPTED_RISK';
}

// ----------------------------------------------------
// FINANCIAL STATEMENTS
// ----------------------------------------------------

export interface FinancialStatementReport {
  companyName: string;
  regNumber: string;
  periodEnded: string;
  reportingCurrency: CurrencyCode;
  framework: string;
  statementOfComprehensiveIncome: {
    revenue: number;
    costOfSales: number;
    grossProfit: number;
    otherOperatingIncome: number;
    administrativeExpenses: number;
    operatingProfitEbitda: number;
    depreciationAmortisation: number;
    operatingProfitEbit: number;
    financeCosts: number;
    profitBeforeTax: number;
    incomeTaxExpense: number;
    profitForThePeriod: number;
  };
  statementOfFinancialPosition: {
    nonCurrentAssets: {
      propertyPlantEquipment: number;
      intangibleAssets: number;
      investments: number;
      totalNonCurrentAssets: number;
    };
    currentAssets: {
      inventories: number;
      tradeAndOtherReceivables: number;
      cashAndCashEquivalents: number;
      totalCurrentAssets: number;
    };
    totalAssets: number;
    equity: {
      shareCapital: number;
      revaluationReserves: number;
      retainedEarnings: number;
      totalEquity: number;
    };
    nonCurrentLiabilities: {
      longTermBorrowings: number;
      deferredTaxLiability: number;
      totalNonCurrentLiabilities: number;
    };
    currentLiabilities: {
      tradeAndOtherPayables: number;
      shortTermBorrowings: number;
      currentTaxPayable: number;
      totalCurrentLiabilities: number;
    };
    totalEquityAndLiabilities: number;
  };
}

// ----------------------------------------------------
// AUDIT LOGS & TRACEABILITY
// ----------------------------------------------------

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'POST' | 'APPROVE' | 'REJECT' | 'REVERSE' | 'EXPORT' | 'REOPEN_PERIOD';
  entityType: string;
  entityId: string;
  oldValue?: string;
  newValue?: string;
  reason?: string;
  ipAddress?: string;
}

// ----------------------------------------------------
// TYPE ALIASES & NAVIGATION
// ----------------------------------------------------
export type WorkingPaper = AuditWorkingPaper;
export type StatutoryFiling = StatutoryFilingItem;

export type NavigationModule =
  | 'dashboard'
  | 'trial-balance'
  | 'general-ledger'
  | 'tax-compliance'
  | 'payroll'
  | 'financial-statements'
  | 'banking'
  | 'ar-ap'
  | 'assets-inventory'
  | 'audit-module'
  | 'board-packs'
  | 'regulatory-rules'
  | 'doc-intelligence'
  | 'close-management'
  | 'anomalies';


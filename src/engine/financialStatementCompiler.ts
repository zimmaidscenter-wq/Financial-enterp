import { TrialBalanceRow, FinancialStatementReport, CurrencyCode } from '../types';

export function compileFinancialStatements(
  tbRows: TrialBalanceRow[],
  companyName: string = 'Apex Industrial Holdings Zimbabwe (Pvt) Ltd',
  regNumber: string = '10482/2012',
  periodEnded: string = '31 August 2026',
  currency: CurrencyCode = 'USD',
  framework: string = 'International Financial Reporting Standards (IFRS)'
): FinancialStatementReport {
  // Helper to sum closing balances for account categories or codes
  const getCredit = (code: string) => tbRows.find(r => r.accountCode === code)?.closingCredit || 0;
  const getDebit = (code: string) => tbRows.find(r => r.accountCode === code)?.closingDebit || 0;

  // 1. Revenue
  const revenue = getCredit('4000') + getCredit('4010');

  // 2. Cost of Sales
  const rawMaterials = getDebit('5000');
  const directLabor = getDebit('5010');
  const freight = getDebit('5020');
  const costOfSales = rawMaterials + directLabor + freight;

  const grossProfit = revenue - costOfSales;

  // 3. Other Operating Income
  const fxGain = getCredit('4800') - getDebit('4800');
  const otherOperatingIncome = Math.max(0, fxGain);

  // 4. Operating Expenses
  const salaries = getDebit('6000');
  const nssaEmp = getDebit('6010');
  const zimdef = getDebit('6020');
  const rent = getDebit('6100');
  const utilities = getDebit('6150');
  const auditLegal = getDebit('6250');
  const bankCharges = getDebit('6400');
  const eclCharge = getDebit('6450');

  const administrativeExpenses = salaries + nssaEmp + zimdef + rent + utilities + auditLegal + bankCharges + eclCharge;

  const operatingProfitEbitda = grossProfit + otherOperatingIncome - administrativeExpenses;

  // 5. Depreciation
  const depreciationAmortisation = getDebit('6200');
  const operatingProfitEbit = operatingProfitEbitda - depreciationAmortisation;

  // 6. Finance Costs
  const financeCosts = getDebit('7000');
  const profitBeforeTax = operatingProfitEbit - financeCosts;

  // 7. Tax Expense
  const incomeTaxExpense = getDebit('7500');
  const profitForThePeriod = profitBeforeTax - incomeTaxExpense;

  // Statement of Financial Position
  // Non-Current Assets
  const landBuildings = getDebit('1000');
  const plantMachinery = getDebit('1050');
  const vehicles = getDebit('1060');
  const itEquipment = getDebit('1070');
  const accumDep = getCredit('1080');

  const propertyPlantEquipment = landBuildings + plantMachinery + vehicles + itEquipment - accumDep;
  const intangibleAssets = 0;
  const investments = 0;
  const totalNonCurrentAssets = propertyPlantEquipment + intangibleAssets + investments;

  // Current Assets
  const rawMatInv = getDebit('1100');
  const finGoodsInv = getDebit('1150');
  const inventories = rawMatInv + finGoodsInv;

  const tradeDebtors = getDebit('1200') - getCredit('1210');
  const vatInput = getDebit('1400');
  const whtRecoverable = getDebit('1450');
  const tradeAndOtherReceivables = tradeDebtors + vatInput + whtRecoverable;

  const bankUsd = getDebit('1300');
  const pettyCash = getDebit('1350');
  const cashAndCashEquivalents = bankUsd + pettyCash;

  const totalCurrentAssets = inventories + tradeAndOtherReceivables + cashAndCashEquivalents;
  const totalAssets = totalNonCurrentAssets + totalCurrentAssets;

  // Equity
  const shareCapital = getCredit('3000');
  const revaluationReserves = getCredit('3100');
  const retainedEarnings = getCredit('3200') + profitForThePeriod; // Including current period profit
  const totalEquity = shareCapital + revaluationReserves + retainedEarnings;

  // Non-Current Liabilities
  const longTermBorrowings = getCredit('2800');
  const deferredTaxLiability = 0;
  const totalNonCurrentLiabilities = longTermBorrowings + deferredTaxLiability;

  // Current Liabilities
  const tradePayables = getCredit('2000');
  const vatOutput = getCredit('2100');
  const payePayable = getCredit('2150');
  const aidsLevy = getCredit('2160');
  const nssaPayable = getCredit('2200');
  const zimdefPayable = getCredit('2210');
  const accruals = getCredit('2500');
  const tradeAndOtherPayables = tradePayables + vatOutput + payePayable + aidsLevy + nssaPayable + zimdefPayable + accruals;

  const shortTermBorrowings = 0;
  const currentTaxPayable = getCredit('2400');
  const totalCurrentLiabilities = tradeAndOtherPayables + shortTermBorrowings + currentTaxPayable;

  const totalEquityAndLiabilities = totalEquity + totalNonCurrentLiabilities + totalCurrentLiabilities;

  return {
    companyName,
    regNumber,
    periodEnded,
    reportingCurrency: currency,
    framework,
    statementOfComprehensiveIncome: {
      revenue,
      costOfSales,
      grossProfit,
      otherOperatingIncome,
      administrativeExpenses,
      operatingProfitEbitda,
      depreciationAmortisation,
      operatingProfitEbit,
      financeCosts,
      profitBeforeTax,
      incomeTaxExpense,
      profitForThePeriod,
    },
    statementOfFinancialPosition: {
      nonCurrentAssets: {
        propertyPlantEquipment,
        intangibleAssets,
        investments,
        totalNonCurrentAssets,
      },
      currentAssets: {
        inventories,
        tradeAndOtherReceivables,
        cashAndCashEquivalents,
        totalCurrentAssets,
      },
      totalAssets,
      equity: {
        shareCapital,
        revaluationReserves,
        retainedEarnings,
        totalEquity,
      },
      nonCurrentLiabilities: {
        longTermBorrowings,
        deferredTaxLiability,
        totalNonCurrentLiabilities,
      },
      currentLiabilities: {
        tradeAndOtherPayables,
        shortTermBorrowings,
        currentTaxPayable,
        totalCurrentLiabilities,
      },
      totalEquityAndLiabilities,
    },
  };
}

export function calculateFinancialRatios(report: FinancialStatementReport) {
  const is = report.statementOfComprehensiveIncome;
  const bs = report.statementOfFinancialPosition;

  const currentRatio = Number((bs.currentAssets.totalCurrentAssets / bs.currentLiabilities.totalCurrentLiabilities).toFixed(2));
  const quickRatio = Number(
    ((bs.currentAssets.cashAndCashEquivalents + bs.currentAssets.tradeAndOtherReceivables) / bs.currentLiabilities.totalCurrentLiabilities).toFixed(2)
  );

  const grossMarginPct = Number(((is.grossProfit / (is.revenue || 1)) * 100).toFixed(1));
  const ebitdaMarginPct = Number(((is.operatingProfitEbitda / (is.revenue || 1)) * 100).toFixed(1));
  const netMarginPct = Number(((is.profitForThePeriod / (is.revenue || 1)) * 100).toFixed(1));

  const returnOnEquity = Number(((is.profitForThePeriod / (bs.equity.totalEquity || 1)) * 100).toFixed(1));
  const returnOnAssets = Number(((is.profitForThePeriod / (bs.totalAssets || 1)) * 100).toFixed(1));

  const totalDebt = bs.nonCurrentLiabilities.totalNonCurrentLiabilities + bs.currentLiabilities.shortTermBorrowings;
  const debtToEquity = Number((totalDebt / (bs.equity.totalEquity || 1)).toFixed(2));
  const interestCoverage = Number((is.operatingProfitEbit / (is.financeCosts || 1)).toFixed(1));

  const dsoDays = Number(((bs.currentAssets.tradeAndOtherReceivables / (is.revenue || 1)) * 365).toFixed(0));
  const dpoDays = Number(((bs.currentLiabilities.tradeAndOtherPayables / (is.costOfSales || 1)) * 365).toFixed(0));
  const inventoryDays = Number(((bs.currentAssets.inventories / (is.costOfSales || 1)) * 365).toFixed(0));
  const cashConversionCycle = Number((Number(dsoDays) + Number(inventoryDays) - Number(dpoDays)).toFixed(0));

  return {
    currentRatio,
    quickRatio,
    grossMarginPct,
    ebitdaMarginPct,
    netMarginPct,
    returnOnEquity,
    returnOnAssets,
    debtToEquity,
    interestCoverage,
    dsoDays,
    dpoDays,
    inventoryDays,
    cashConversionCycle,
  };
}

export const calculateComprehensiveRatios = calculateFinancialRatios;


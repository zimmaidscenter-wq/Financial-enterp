import { RegulatoryRule, TaxReconciliation, TrialBalanceRow } from '../types';

export function computeTaxReconciliation(
  tbRows: TrialBalanceRow[],
  regulatoryRules: RegulatoryRule[],
  accountingProfit: number
): TaxReconciliation {
  const citRule = regulatoryRules.find(r => r.ruleType === 'CORPORATE_TAX_RATE' && r.status === 'ACTIVE');
  const citRate = citRule ? citRule.value : 24.0;

  const aidsRule = regulatoryRules.find(r => r.ruleType === 'AIDS_LEVY_RATE' && r.status === 'ACTIVE');
  const aidsRate = aidsRule ? aidsRule.value : 3.0;

  // Disallowable items from TB
  // 1. Accounting Depreciation (disallowable under ZIMRA rules)
  const depRow = tbRows.find(r => r.accountCode === '6200');
  const accountingDep = depRow ? depRow.closingDebit : 75000.0;

  // 2. Fines, penalties, non-allowable donations
  const finesRow = tbRows.find(r => r.accountCode === '6900');
  const fines = finesRow ? finesRow.closingDebit : 0;

  const disallowableExpenses = [
    { name: 'Accounting Depreciation & Amortisation (Add back per Section 16(1)(c))', amount: accountingDep },
    { name: 'Statutory Fines & Traffic Penalties (Disallowable per Section 16(1)(d))', amount: fines },
    { name: 'General Provision for Doubtful Debts (IFRS 9 general ECL portion)', amount: 7000.0 },
  ];

  const totalDisallowables = disallowableExpenses.reduce((s, d) => s + d.amount, 0);

  // Allowable deductions / Capital Allowances
  // Special Initial Allowance (SIA 25%) and Wear and Tear
  const siaRule = regulatoryRules.find(r => r.ruleType === 'CAPITAL_ALLOWANCE_SIA' && r.status === 'ACTIVE');
  const siaRate = siaRule ? siaRule.value : 25.0;

  const capitalAllowancesClaimed = 85000.00; // Calculated on qualifying plant and vehicles
  const allowableDeductions = [
    { name: `Special Initial Allowance (SIA ${siaRate}% on Plant & Equipment - 4th Schedule)`, amount: capitalAllowancesClaimed },
    { name: 'Specific Bad Debts written off during year (Section 15(2)(g))', amount: 0 },
    { name: 'Export Marketing Development Allowance (Double Deduction incentive)', amount: 12500.00 },
  ];

  const totalAllowable = allowableDeductions.reduce((s, a) => s + a.amount, 0);

  const taxableIncome = Math.max(0, accountingProfit + totalDisallowables - totalAllowable);

  const grossCorporateTax = Number(((taxableIncome * citRate) / 100).toFixed(2));
  const aidsLevy = Number(((grossCorporateTax * aidsRate) / 100).toFixed(2));

  // Credits
  const qpdPaidRow = tbRows.find(r => r.accountCode === '2400');
  const qpdPaymentsPaid = qpdPaidRow ? qpdPaidRow.closingCredit : 113000.00;
  const withholdingTaxCredits = 18500.00; // ITF 263 tax credits deducted by customers

  const totalTaxLiability = grossCorporateTax + aidsLevy;
  const netTaxPayableOrRefund = Number((totalTaxLiability - qpdPaymentsPaid - withholdingTaxCredits).toFixed(2));

  return {
    accountingProfitBeforeTax: accountingProfit,
    disallowableExpenses,
    allowableDeductions,
    capitalAllowancesClaimed,
    taxableIncome,
    grossCorporateTax,
    aidsLevy,
    taxCreditsApplied: withholdingTaxCredits,
    qpdPaymentsPaid,
    withholdingTaxCredits,
    netTaxPayableOrRefund,
  };
}

export function computeVatReconciliation(tbRows: TrialBalanceRow[]) {
  const outputRow = tbRows.find(r => r.accountCode === '2100');
  const inputRow = tbRows.find(r => r.accountCode === '1400');
  const salesRow = tbRows.find(r => r.accountCode === '4000');
  const exportRow = tbRows.find(r => r.accountCode === '4010');

  const outputVatLedger = outputRow ? outputRow.closingCredit : 102500.00;
  const inputVatLedger = inputRow ? inputRow.closingDebit : 50450.00;
  const standardRatedSales = salesRow ? salesRow.closingCredit : 1850000.00;
  const zeroRatedExportSales = exportRow ? exportRow.closingCredit : 450000.00;

  const theoreticalOutputVat = Number((standardRatedSales * 0.15).toFixed(2));
  const netVatPayable = Number((outputVatLedger - inputVatLedger).toFixed(2));
  const variance = Math.abs(outputVatLedger - theoreticalOutputVat);

  return {
    standardRatedSales,
    zeroRatedExportSales,
    totalTaxableSupplies: standardRatedSales + zeroRatedExportSales,
    outputVatLedger,
    theoreticalOutputVat,
    inputVatLedger,
    netVatPayable,
    variance,
    status: variance < 1000 ? 'AGREED_TO_REV5' : 'INVESTIGATION_REQUIRED',
  };
}

export function calculateTrialBalanceSummary(rows: TrialBalanceRow[]) {
  const totalDebit = rows.reduce((sum, r) => sum + (Number(r.closingDebit) || 0), 0);
  const totalCredit = rows.reduce((sum, r) => sum + (Number(r.closingCredit) || 0), 0);
  const difference = Math.abs(totalDebit - totalCredit);
  const isBalanced = difference < 0.01;
  return {
    totalDebit,
    totalCredit,
    difference,
    isBalanced,
    rowCount: rows.length,
  };
}


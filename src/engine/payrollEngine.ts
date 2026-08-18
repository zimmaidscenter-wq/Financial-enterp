import { Employee, PayslipRecord, PayrollRun, RegulatoryRule, CurrencyCode } from '../types';

export function calculateEmployeePayslip(
  employee: Employee,
  regulatoryRules: RegulatoryRule[],
  payrollRunId: string = 'RUN-CURRENT'
): PayslipRecord {
  const currency = employee.currency;
  const grossSalary =
    employee.basicSalary +
    (employee.housingAllowance || 0) +
    (employee.transportAllowance || 0) +
    (employee.otherAllowances || 0);

  // 1. Employee Pension
  const pensionEmployee = (grossSalary * (employee.pensionEmployeeRate || 0)) / 100;
  const pensionEmployer = (grossSalary * (employee.pensionEmployerRate || 0)) / 100;

  // 2. NSSA POBS
  const nssaRule = regulatoryRules.find(r => r.ruleType === 'NSSA_POBS_EMPLOYEE_RATE' && r.status === 'ACTIVE');
  const nssaRate = nssaRule ? nssaRule.value : 4.5;

  const ceilingRule = regulatoryRules.find(
    r => (currency === 'USD' ? r.ruleType === 'NSSA_CEILING_USD' : r.ruleType === 'NSSA_CEILING_ZIG') && r.status === 'ACTIVE'
  );
  const nssaCeiling = ceilingRule ? ceilingRule.value : currency === 'USD' ? 700.0 : 9450.0;

  const insurableEarnings = Math.min(grossSalary, nssaCeiling);
  const nssaEmployee = Number(((insurableEarnings * nssaRate) / 100).toFixed(2));
  const nssaEmployer = Number(((insurableEarnings * nssaRate) / 100).toFixed(2));

  // 3. Taxable Income
  // Allowable deductions for PAYE: NSSA employee contribution + approved pension contribution
  const allowableDeductions = nssaEmployee + pensionEmployee;
  const taxableIncome = Math.max(0, grossSalary - allowableDeductions);

  // 4. PAYE Calculation using Configurable Bands
  const payeRule = regulatoryRules.find(
    r => r.ruleType === 'PAYE_TAX_BANDS' && (r.currency === currency || r.currency === 'ALL') && r.status === 'ACTIVE'
  );

  let payeCalculated = 0;
  if (payeRule && payeRule.bands && payeRule.bands.length > 0) {
    // Find matching bracket
    const band = payeRule.bands.find(b => {
      if (b.max === null) {
        return taxableIncome >= b.min;
      }
      return taxableIncome >= b.min && taxableIncome <= b.max;
    });

    if (band) {
      if (band.rate === 0) {
        payeCalculated = 0;
      } else {
        // Standard Zimbabwe tax formula: (Taxable Income * Rate%) - Cumulative Constant Deduction
        const rawTax = (taxableIncome * band.rate) / 100 - (band.deductionAmount || 0);
        payeCalculated = Math.max(0, Number(rawTax.toFixed(2)));
      }
    }
  } else {
    // Fallback standard rate
    payeCalculated = taxableIncome > 100 ? (taxableIncome - 100) * 0.25 : 0;
  }

  // Deduct tax credits (elderly, disability, medical)
  payeCalculated = Math.max(0, payeCalculated - (employee.taxCreditsApplicable || 0));

  // 5. AIDS Levy (3% of Net PAYE)
  const aidsRule = regulatoryRules.find(r => r.ruleType === 'AIDS_LEVY_RATE' && r.status === 'ACTIVE');
  const aidsRate = aidsRule ? aidsRule.value : 3.0;
  const aidsLevy = Number(((payeCalculated * aidsRate) / 100).toFixed(2));

  // 6. Medical Aid
  const medicalAidEmployee = employee.medicalAidEmployee || 0;

  // 7. NEC & ZIMDEF
  const zimdefRule = regulatoryRules.find(r => r.ruleType === 'ZIMDEF_LEVY_RATE' && r.status === 'ACTIVE');
  const zimdefRate = zimdefRule ? zimdefRule.value : 1.0;
  const zimdefEmployer = Number(((grossSalary * zimdefRate) / 100).toFixed(2));

  // Standard NEC rates (approx 1.5% employee / 1.5% employer for industrial sector)
  const necEmployee = Number(((grossSalary * 1.5) / 100).toFixed(2));
  const necEmployer = Number(((grossSalary * 1.5) / 100).toFixed(2));

  // 8. Totals
  const totalEmployeeDeductions = Number(
    (payeCalculated + aidsLevy + nssaEmployee + pensionEmployee + medicalAidEmployee + necEmployee).toFixed(2)
  );
  const netPay = Number((grossSalary - totalEmployeeDeductions).toFixed(2));

  const totalEmployerCost = Number(
    (grossSalary + nssaEmployer + pensionEmployer + (employee.medicalAidEmployer || 0) + zimdefEmployer + necEmployer).toFixed(2)
  );

  return {
    id: `PS-${employee.id}-${payrollRunId}`,
    payrollRunId,
    employeeId: employee.id,
    employeeName: `${employee.firstName} ${employee.lastName}`,
    employeeNumber: employee.employeeNumber,
    department: employee.department,
    currency,
    basicSalary: employee.basicSalary,
    allowances: grossSalary - employee.basicSalary,
    grossSalary,
    taxableIncome,
    payeCalculated,
    aidsLevy,
    nssaEmployee,
    nssaEmployer,
    pensionEmployee,
    pensionEmployer,
    medicalAidEmployee,
    necEmployee,
    necEmployer,
    zimdefEmployer,
    totalEmployeeDeductions,
    netPay,
    totalEmployerCost,
  };
}

export function executeFullPayrollRun(
  employees: Employee[],
  regulatoryRules: RegulatoryRule[],
  month: string = '2026-08',
  currency: CurrencyCode = 'USD'
): PayrollRun {
  const activeEmployees = employees.filter(e => e.status === 'ACTIVE' && e.currency === currency);
  const runId = `RUN-${month}-${currency}`;

  const payslips = activeEmployees.map(emp => calculateEmployeePayslip(emp, regulatoryRules, runId));

  const totalGross = payslips.reduce((s, p) => s + p.grossSalary, 0);
  const totalPaye = payslips.reduce((s, p) => s + p.payeCalculated, 0);
  const totalAidsLevy = payslips.reduce((s, p) => s + p.aidsLevy, 0);
  const totalNssaEmployee = payslips.reduce((s, p) => s + p.nssaEmployee, 0);
  const totalNssaEmployer = payslips.reduce((s, p) => s + p.nssaEmployer, 0);
  const totalZimdef = payslips.reduce((s, p) => s + p.zimdefEmployer, 0);
  const totalNec = payslips.reduce((s, p) => s + p.necEmployee + p.necEmployer, 0);
  const totalNetPay = payslips.reduce((s, p) => s + p.netPay, 0);
  const totalEmployerCost = payslips.reduce((s, p) => s + p.totalEmployerCost, 0);

  return {
    id: runId,
    month,
    currency,
    status: 'REVIEWED',
    employeeCount: activeEmployees.length,
    totalGross,
    totalPaye,
    totalAidsLevy,
    totalNssaEmployee,
    totalNssaEmployer,
    totalZimdef,
    totalNec,
    totalNetPay,
    totalEmployerCost,
    processedAt: new Date().toISOString(),
    approvedBy: 'Farai Moyo, CA(Z)',
    payslips,
  };
}

import React, { useState } from 'react';
import {
  Users,
  Play,
  Download,
  FileSpreadsheet,
  Plus,
  Search,
  CheckCircle,
  FileText,
  DollarSign,
  Printer,
  Sparkles,
} from 'lucide-react';
import {
  Employee,
  PayrollRun,
  PayslipRecord,
  RegulatoryRule,
  CurrencyCode,
  JournalEntry,
} from '../types';
import { executeFullPayrollRun, calculateEmployeePayslip } from '../engine/payrollEngine';
import { formatCurrency } from '../utils/formatters';
import { exportToExcel } from '../utils/exportEngine';

interface PayrollViewProps {
  employees: Employee[];
  regulatoryRules: RegulatoryRule[];
  currency: CurrencyCode;
  onPostPayrollJournal: (journal: JournalEntry) => void;
}

export const PayrollView: React.FC<PayrollViewProps> = ({
  employees,
  regulatoryRules,
  currency,
  onPostPayrollJournal,
}) => {
  const [payrollMonth, setPayrollMonth] = useState('2026-08');
  const [currentRun, setCurrentRun] = useState<PayrollRun>(() =>
    executeFullPayrollRun(employees, regulatoryRules, '2026-08', currency)
  );
  const [selectedPayslip, setSelectedPayslip] = useState<PayslipRecord | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [bulkTestStatus, setBulkTestStatus] = useState<string | null>(null);

  const handleRunPayroll = () => {
    const run = executeFullPayrollRun(employees, regulatoryRules, payrollMonth, currency);
    setCurrentRun(run);
  };

  const handleGenerateJournal = () => {
    const journal: JournalEntry = {
      id: `JRN-PAY-${Date.now()}`,
      journalNumber: `JRN-PAY-${payrollMonth}`,
      companyId: 'COMP-001',
      date: `${payrollMonth}-25`,
      period: payrollMonth,
      type: 'PAYROLL',
      narration: `Monthly Gross Payroll, PAYE, AIDS Levy, NSSA & Statutory Remittance for ${payrollMonth}`,
      referenceDoc: `PAY-RUN-${payrollMonth}`,
      status: 'POSTED',
      totalDebit: currentRun.totalEmployerCost,
      totalCredit: currentRun.totalEmployerCost,
      currency,
      preparedBy: 'Payroll Administrator',
      approvedBy: 'Farai Moyo, CA(Z) (Finance Manager)',
      postedAt: new Date().toISOString(),
      lines: [
        {
          id: 'PL-01',
          accountCode: '6000',
          accountName: 'Salaries & Wages Expense',
          description: `Gross Salaries - ${payrollMonth}`,
          debit: currentRun.totalGross,
          credit: 0,
          currency,
        },
        {
          id: 'PL-02',
          accountCode: '6010',
          accountName: 'NSSA & Statutory Pension Contributions (Employer)',
          description: `NSSA POBS Employer 4.5%`,
          debit: currentRun.totalNssaEmployer,
          credit: 0,
          currency,
        },
        {
          id: 'PL-03',
          accountCode: '6020',
          accountName: 'ZIMDEF Manpower Training Levy (1%)',
          description: `ZIMDEF 1% Levy`,
          debit: currentRun.totalZimdef,
          credit: 0,
          currency,
        },
        {
          id: 'PL-04',
          accountCode: '2150',
          accountName: 'PAYE Tax Payable to ZIMRA',
          description: `PAYE Deductions`,
          debit: 0,
          credit: currentRun.totalPaye,
          currency,
        },
        {
          id: 'PL-05',
          accountCode: '2160',
          accountName: 'AIDS Levy Payable to ZIMRA (3%)',
          description: `3% AIDS Levy on PAYE`,
          debit: 0,
          credit: currentRun.totalAidsLevy,
          currency,
        },
        {
          id: 'PL-06',
          accountCode: '2200',
          accountName: 'NSSA Statutory Contributions Payable',
          description: `NSSA Employee + Employer`,
          debit: 0,
          credit: currentRun.totalNssaEmployee + currentRun.totalNssaEmployer,
          currency,
        },
        {
          id: 'PL-07',
          accountCode: '2210',
          accountName: 'ZIMDEF Levy Payable (1%)',
          description: `ZIMDEF 1% Remittance`,
          debit: 0,
          credit: currentRun.totalZimdef,
          currency,
        },
        {
          id: 'PL-08',
          accountCode: '1300',
          accountName: 'Stanbic Bank - Corporate USD Operating Account',
          description: `Net Salary Disbursements via EFT`,
          debit: 0,
          credit: currentRun.totalNetPay,
          currency,
        },
      ],
      auditTrail: [
        {
          id: `AT-${Date.now()}`,
          timestamp: new Date().toISOString(),
          userId: 'USR-PAY',
          userName: 'Payroll Admin',
          userRole: 'PAYROLL_ADMIN',
          action: 'POST',
          entityType: 'JOURNAL',
          entityId: `JRN-PAY-${payrollMonth}`,
          reason: 'Monthly Payroll Run Posting',
        },
      ],
    };

    onPostPayrollJournal(journal);
    alert('Payroll General Ledger Journal posted successfully to GL & Trial Balance!');
  };

  const handleRunBulkBenchmark = () => {
    setBulkTestStatus('Simulating 10,000 Employee Payroll Calculations...');
    const t0 = performance.now();
    const bulkEmployees: Employee[] = [];
    for (let i = 0; i < 10000; i++) {
      bulkEmployees.push({
        id: `BULK-EMP-${i}`,
        employeeNumber: `EMP-${10000 + i}`,
        firstName: `Worker_${i}`,
        lastName: 'Apex',
        nationalId: `63-${100000 + i}-A-01`,
        nssaNumber: `NSSA-${i}`,
        email: `emp${i}@apex.co.zw`,
        department: i % 2 === 0 ? 'Manufacturing Operations' : 'Commercial Sales',
        branch: 'Harare Graniteside HQ',
        jobTitle: 'Plant Operator',
        grade: 'B1',
        employmentType: 'PERMANENT',
        currency: 'USD',
        basicSalary: 600 + (i % 2000),
        housingAllowance: 100,
        transportAllowance: 80,
        otherAllowances: 0,
        medicalAidEmployer: 0,
        medicalAidEmployee: 0,
        pensionEmployerRate: 0,
        pensionEmployeeRate: 0,
        taxCreditsApplicable: 0,
        bankName: 'Stanbic Bank',
        bankAccountNumber: `ACC-${i}`,
        status: 'ACTIVE',
      });
    }

    const run = executeFullPayrollRun(bulkEmployees, regulatoryRules, '2026-08', 'USD');
    const t1 = performance.now();
    setBulkTestStatus(
      `✓ Processed 10,000 employees in ${(t1 - t0).toFixed(1)}ms! Total Gross Payroll: $${run.totalGross.toLocaleString()}`
    );
  };

  const filteredPayslips = currentRun.payslips.filter(p =>
    p.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.employeeNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-teal-50 text-teal-700 rounded-lg">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Zimbabwe Enterprise Payroll Engine</h1>
              <p className="text-xs text-slate-500">
                PAYE Brackets, 3% AIDS Levy, NSSA POBS 4.5%, ZIMDEF 1%, NEC and multi-currency payslip generation.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center space-x-1.5">
              <input
                type="month"
                value={payrollMonth}
                onChange={e => setPayrollMonth(e.target.value)}
                className="bg-slate-50 border border-slate-300 rounded-md px-2.5 py-1.5 text-xs font-semibold text-slate-800"
              />
              <button
                onClick={handleRunPayroll}
                className="flex items-center space-x-1 px-3 py-1.5 rounded-md bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                <Play className="h-3 w-3 fill-current" />
                <span>Calculate Run</span>
              </button>
            </div>

            <button
              onClick={handleGenerateJournal}
              className="flex items-center space-x-1 px-3 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs cursor-pointer"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Post GL Journal</span>
            </button>

            <button
              onClick={() => exportToExcel(currentRun.payslips, `Payroll_Run_${payrollMonth}`)}
              className="px-3 py-1.5 rounded-md bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs cursor-pointer"
            >
              Export P2 Schedule
            </button>
          </div>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 font-mono">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-sans text-slate-500 font-bold uppercase">Total Gross Salaries</div>
          <div className="text-base font-bold text-slate-900 mt-1">{formatCurrency(currentRun.totalGross, currency)}</div>
          <div className="text-[10px] font-sans text-slate-400 mt-0.5">{currentRun.employeeCount} Active Staff</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-sans text-slate-500 font-bold uppercase">PAYE Tax Deductions</div>
          <div className="text-base font-bold text-slate-900 mt-1">{formatCurrency(currentRun.totalPaye, currency)}</div>
          <div className="text-[10px] font-sans text-indigo-600 font-medium mt-0.5">ZIMRA Form P2</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-sans text-slate-500 font-bold uppercase">AIDS Levy (3%)</div>
          <div className="text-base font-bold text-slate-900 mt-1">{formatCurrency(currentRun.totalAidsLevy, currency)}</div>
          <div className="text-[10px] font-sans text-slate-400 mt-0.5">3% on PAYE</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-sans text-slate-500 font-bold uppercase">NSSA Contributions</div>
          <div className="text-base font-bold text-slate-900 mt-1">
            {formatCurrency(currentRun.totalNssaEmployee + currentRun.totalNssaEmployer, currency)}
          </div>
          <div className="text-[10px] font-sans text-teal-600 font-medium mt-0.5">POBS + APWCS</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-sans text-slate-500 font-bold uppercase">Net Pay Remittance</div>
          <div className="text-base font-bold text-emerald-700 mt-1">
            {formatCurrency(currentRun.totalNetPay, currency)}
          </div>
          <div className="text-[10px] font-sans text-emerald-700 font-medium mt-0.5">EFT Direct to Banks</div>
        </div>
      </div>

      {/* Bulk 10,000 Employees Simulation Bar */}
      <div className="bg-slate-100 rounded-xl p-3 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div className="flex items-center space-x-2">
          <span className="font-bold text-slate-800">Enterprise High-Volume Stress Test:</span>
          <span className="text-slate-600">
            {bulkTestStatus || 'Verify high-throughput speed on 10,000 concurrent employee payroll calculations.'}
          </span>
        </div>
        <button
          onClick={handleRunBulkBenchmark}
          className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-white rounded font-bold text-xs cursor-pointer shrink-0"
        >
          ⚡ Run 10,000 Employee Test
        </button>
      </div>

      {/* Payslips Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-3 border-b border-slate-200 bg-slate-50/60 flex items-center justify-between">
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search staff name, employee #, dept..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-md pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs divide-y divide-slate-200">
            <thead className="bg-slate-100 text-slate-700 font-bold">
              <tr>
                <th className="py-2.5 px-3">Emp #</th>
                <th className="py-2.5 px-3">Employee Name</th>
                <th className="py-2.5 px-3">Department</th>
                <th className="py-2.5 px-3 text-right">Gross Salary</th>
                <th className="py-2.5 px-3 text-right">Taxable</th>
                <th className="py-2.5 px-3 text-right">PAYE</th>
                <th className="py-2.5 px-3 text-right">AIDS Levy</th>
                <th className="py-2.5 px-3 text-right">NSSA</th>
                <th className="py-2.5 px-3 text-right">Total Ded</th>
                <th className="py-2.5 px-3 text-right font-bold text-emerald-800">Net Pay</th>
                <th className="py-2.5 px-3 text-center">Payslip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white font-mono">
              {filteredPayslips.map(p => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-bold text-slate-900">{p.employeeNumber}</td>
                  <td className="py-2.5 px-3 font-sans font-medium text-slate-900">{p.employeeName}</td>
                  <td className="py-2.5 px-3 font-sans text-slate-600">{p.department}</td>
                  <td className="py-2.5 px-3 text-right font-semibold">{formatCurrency(p.grossSalary, p.currency)}</td>
                  <td className="py-2.5 px-3 text-right text-slate-600">{formatCurrency(p.taxableIncome, p.currency)}</td>
                  <td className="py-2.5 px-3 text-right text-indigo-700 font-semibold">
                    {formatCurrency(p.payeCalculated, p.currency)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-600">{formatCurrency(p.aidsLevy, p.currency)}</td>
                  <td className="py-2.5 px-3 text-right text-slate-600">{formatCurrency(p.nssaEmployee, p.currency)}</td>
                  <td className="py-2.5 px-3 text-right text-rose-700">
                    {formatCurrency(p.totalEmployeeDeductions, p.currency)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-emerald-700 bg-emerald-50/40">
                    {formatCurrency(p.netPay, p.currency)}
                  </td>
                  <td className="py-2.5 px-3 text-center font-sans">
                    <button
                      onClick={() => setSelectedPayslip(p)}
                      className="px-2.5 py-1 rounded bg-teal-50 hover:bg-teal-100 text-teal-800 text-[11px] font-semibold cursor-pointer"
                    >
                      View Slip
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Individual Payslip Modal */}
      {selectedPayslip && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-xl w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Apex Industrial Holdings Zimbabwe (Pvt) Ltd</h3>
                <p className="text-xs text-slate-500">Confidential Employee Payslip &bull; Month: {payrollMonth}</p>
              </div>
              <button
                onClick={() => setSelectedPayslip(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-lg">
                <div>
                  <span className="text-slate-500">Employee:</span>{' '}
                  <span className="font-bold text-slate-900">{selectedPayslip.employeeName}</span>
                </div>
                <div>
                  <span className="text-slate-500">Employee Number:</span>{' '}
                  <span className="font-mono font-bold">{selectedPayslip.employeeNumber}</span>
                </div>
                <div>
                  <span className="text-slate-500">Department:</span>{' '}
                  <span className="text-slate-800">{selectedPayslip.department}</span>
                </div>
                <div>
                  <span className="text-slate-500">Currency:</span>{' '}
                  <span className="font-mono font-bold">{selectedPayslip.currency}</span>
                </div>
              </div>

              {/* Earnings & Deductions Breakdown */}
              <div className="grid grid-cols-2 gap-4">
                {/* Earnings */}
                <div className="border border-slate-200 rounded-lg p-3 space-y-1.5 font-mono">
                  <div className="font-sans font-bold text-slate-900 text-xs border-b pb-1">Earnings</div>
                  <div className="flex justify-between text-slate-700">
                    <span className="font-sans">Basic Salary:</span>
                    <span>{formatCurrency(selectedPayslip.basicSalary, selectedPayslip.currency)}</span>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span className="font-sans">Allowances:</span>
                    <span>{formatCurrency(selectedPayslip.allowances, selectedPayslip.currency)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-900 pt-1 border-t">
                    <span className="font-sans">Gross Salary:</span>
                    <span>{formatCurrency(selectedPayslip.grossSalary, selectedPayslip.currency)}</span>
                  </div>
                </div>

                {/* Deductions */}
                <div className="border border-slate-200 rounded-lg p-3 space-y-1.5 font-mono">
                  <div className="font-sans font-bold text-slate-900 text-xs border-b pb-1">Deductions</div>
                  <div className="flex justify-between text-slate-700">
                    <span className="font-sans">PAYE Tax:</span>
                    <span>{formatCurrency(selectedPayslip.payeCalculated, selectedPayslip.currency)}</span>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span className="font-sans">AIDS Levy (3%):</span>
                    <span>{formatCurrency(selectedPayslip.aidsLevy, selectedPayslip.currency)}</span>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span className="font-sans">NSSA POBS (4.5%):</span>
                    <span>{formatCurrency(selectedPayslip.nssaEmployee, selectedPayslip.currency)}</span>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span className="font-sans">Pension (5%):</span>
                    <span>{formatCurrency(selectedPayslip.pensionEmployee, selectedPayslip.currency)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-rose-700 pt-1 border-t">
                    <span className="font-sans">Total Deductions:</span>
                    <span>{formatCurrency(selectedPayslip.totalEmployeeDeductions, selectedPayslip.currency)}</span>
                  </div>
                </div>
              </div>

              {/* Net Pay Banner */}
              <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200 flex justify-between items-center">
                <span className="font-sans font-bold text-emerald-950 text-sm">NET TAKE-HOME SALARY</span>
                <span className="font-mono font-bold text-emerald-800 text-lg">
                  {formatCurrency(selectedPayslip.netPay, selectedPayslip.currency)}
                </span>
              </div>
            </div>

            <div className="flex justify-end space-x-2 mt-4 pt-3 border-t border-slate-200">
              <button
                onClick={() => window.print()}
                className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print Payslip</span>
              </button>
              <button
                onClick={() => setSelectedPayslip(null)}
                className="px-4 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

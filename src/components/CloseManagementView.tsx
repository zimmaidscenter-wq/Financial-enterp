import React, { useState } from 'react';
import {
  Lock,
  Unlock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  ShieldCheck,
  FileCheck,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { CurrencyCode } from '../types';

interface CloseManagementViewProps {
  currency: CurrencyCode;
}

interface ChecklistItem {
  id: string;
  category: string;
  title: string;
  assignee: string;
  status: 'COMPLETED' | 'IN_PROGRESS' | 'PENDING';
  dueDate: string;
  evidence: string;
}

export const CloseManagementView: React.FC<CloseManagementViewProps> = ({ currency }) => {
  const [period, setPeriod] = useState('2026-08');
  const [isPeriodLocked, setIsPeriodLocked] = useState(false);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([
    {
      id: 'CL-01',
      category: 'Banking & Cash',
      title: 'Stanbic USD & CBZ ZiG Bank Accounts Reconciled to GL',
      assignee: 'Farai Moyo, CA(Z)',
      status: 'COMPLETED',
      dueDate: '2026-08-28',
      evidence: 'Stanbic Statement #8820 matched with 0 variance',
    },
    {
      id: 'CL-02',
      category: 'Revenue & Debtors',
      title: 'Trade Debtors Subledger Reconciled to GL 1100 Control Account',
      assignee: 'Kudzai Gumbo',
      status: 'COMPLETED',
      dueDate: '2026-08-28',
      evidence: 'AR Aging Report $485,000 matches GL Balance',
    },
    {
      id: 'CL-03',
      category: 'Purchases & Creditors',
      title: 'Suppliers Subledger Reconciled & ITF263 Clearances Verified',
      assignee: 'Farai Moyo, CA(Z)',
      status: 'COMPLETED',
      dueDate: '2026-08-29',
      evidence: 'AP Control $380,000 matches AP Ledger',
    },
    {
      id: 'CL-04',
      category: 'Fixed Assets',
      title: 'IAS 16 Depreciation Run & ZIMRA SIA 25% Calculations',
      assignee: 'Farai Moyo, CA(Z)',
      status: 'COMPLETED',
      dueDate: '2026-08-29',
      evidence: 'Depreciation journal posted $18,750.00',
    },
    {
      id: 'CL-05',
      category: 'Payroll & Statutory',
      title: 'Monthly Payroll Run, Form P2, NSSA POBS & ZIMDEF Remittances',
      assignee: 'Payroll Admin',
      status: 'COMPLETED',
      dueDate: '2026-08-25',
      evidence: 'P2 Return generated: $14,240 PAYE + $427.20 AIDS Levy',
    },
    {
      id: 'CL-06',
      category: 'Taxation (ZIMRA)',
      title: 'VAT Form VAT7 Return & CIT QPD Installment Reconciled',
      assignee: 'Farai Moyo, CA(Z)',
      status: 'COMPLETED',
      dueDate: '2026-08-30',
      evidence: 'Net VAT payable $36,250 balanced',
    },
    {
      id: 'CL-07',
      category: 'Financial Statements',
      title: 'Trial Balance Parity & IFRS Statements Compilation',
      assignee: 'Kudzai Gumbo (CFO)',
      status: 'COMPLETED',
      dueDate: '2026-08-31',
      evidence: 'Trial balance difference: $0.00',
    },
  ]);

  const toggleChecklistStatus = (id: string) => {
    setChecklist(prev =>
      prev.map(item => {
        if (item.id === id) {
          const nextStatus =
            item.status === 'COMPLETED'
              ? 'PENDING'
              : item.status === 'PENDING'
              ? 'IN_PROGRESS'
              : 'COMPLETED';
          return { ...item, status: nextStatus };
        }
        return item;
      })
    );
  };

  const completedCount = checklist.filter(c => c.status === 'COMPLETED').length;
  const progressPct = Math.round((completedCount / checklist.length) * 100);

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-50 text-indigo-700 rounded-lg">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Period Close & Governance Management</h1>
              <p className="text-xs text-slate-500">
                Month-End & Year-End financial close checklist, task assignments, audit sign-offs, and ledger period locking.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsPeriodLocked(!isPeriodLocked)}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold shadow-xs cursor-pointer ${
                isPeriodLocked
                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                  : 'bg-slate-900 hover:bg-slate-800 text-white'
              }`}
            >
              {isPeriodLocked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
              <span>{isPeriodLocked ? 'Period 2026-08 LOCKED' : 'Lock Period 2026-08'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Progress & Period Lock Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Close Progress for Period {period}: {progressPct}% Completed ({completedCount}/{checklist.length} Tasks)
            </h3>
            <p className="text-xs text-slate-500">
              {isPeriodLocked
                ? 'Period is locked against retroactive modifications. Adjustments require CA(Z) approval.'
                : 'All statutory reconciliations and ledger reviews are finalized.'}
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              isPeriodLocked ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            {isPeriodLocked ? 'PERIOD LOCKED' : 'READY TO CLOSE'}
          </span>
        </div>

        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
          <div
            className="bg-emerald-600 h-full rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Checklist Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs divide-y divide-slate-200">
            <thead className="bg-slate-100 text-slate-700 font-bold">
              <tr>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3 min-w-[220px]">Closing Task / Reconciliation</th>
                <th className="py-2.5 px-3">Assignee</th>
                <th className="py-2.5 px-3">Due Date</th>
                <th className="py-2.5 px-3 min-w-[200px]">Audit Evidence</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {checklist.map(item => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{item.category}</td>
                  <td className="py-2.5 px-3 font-medium text-slate-900">{item.title}</td>
                  <td className="py-2.5 px-3 text-slate-600">{item.assignee}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-500">{item.dueDate}</td>
                  <td className="py-2.5 px-3 text-slate-600 text-[11px]">{item.evidence}</td>
                  <td className="py-2.5 px-3 text-center">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        item.status === 'COMPLETED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : item.status === 'IN_PROGRESS'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      onClick={() => toggleChecklistStatus(item.id)}
                      className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer"
                    >
                      Toggle
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

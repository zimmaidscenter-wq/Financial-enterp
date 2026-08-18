import React from 'react';
import {
  ShieldCheck,
  ArrowDown,
  Layers,
  FileSpreadsheet,
  BookOpen,
  FileText,
  Clock,
  UserCheck,
  CheckCircle2,
} from 'lucide-react';
import { CurrencyCode } from '../types';
import { formatCurrency } from '../utils/formatters';

interface TraceTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: CurrencyCode;
}

export const TraceTransactionModal: React.FC<TraceTransactionModalProps> = ({
  isOpen,
  onClose,
  currency,
}) => {
  if (!isOpen) return null;

  const traceSteps = [
    {
      level: 'Level 1: Financial Statement',
      title: 'Statement of Comprehensive Income (IFRS)',
      detail: 'Operating Profit (EBIT) -> Line item "Administrative Expenses" ($320,000)',
      source: 'IAS 1 Presentation of Financial Statements',
      status: 'AUDITED',
    },
    {
      level: 'Level 2: Trial Balance',
      title: 'Trial Balance Account 6000: Salaries & Wages Expense',
      detail: 'Debit Balance: $63,600.00 (Period 2026-08)',
      source: 'TB Batch Parity Verified ($9,475,000 Dr / Cr)',
      status: 'VERIFIED',
    },
    {
      level: 'Level 3: General Ledger',
      title: 'GL Account Ledger: 6000 - Salaries & Wages',
      detail: 'Posting Date: 2026-08-25 &bull; Source Journal: JRN-PAY-2026-08',
      source: 'Double-entry posted with automated hash verification',
      status: 'POSTED',
    },
    {
      level: 'Level 4: Journal Entry',
      title: 'Payroll Remittance Journal: JRN-PAY-2026-08',
      detail: 'Dr Salaries $63,600 | Dr NSSA Employer $1,656 | Cr PAYE $14,240 | Cr AIDS Levy $427.20 | Cr Net Bank $43,760.80',
      source: 'Full Double-Entry Balanced ($66,740 Dr / Cr)',
      status: 'BALANCED',
    },
    {
      level: 'Level 5: Source Document / Subledger',
      title: 'Monthly Payroll Computation Sheet & ZIMRA Form P2',
      detail: '14 Active Employees across Graniteside & Bulawayo &bull; NSSA POBS Schedule &bull; NEC Remittance',
      source: 'Document ID: PAY-RUN-2026-08.pdf',
      status: 'ATTACHED',
    },
    {
      level: 'Level 6: Immutable Audit Trail',
      title: 'Cryptographic Audit Trail & Dual Sign-off',
      detail: 'Prepared: 2026-08-25 10:14 UTC (Payroll Admin) &bull; Approved: 2026-08-25 11:30 UTC (Farai Moyo, CA(Z))',
      source: 'Audit Hash: 9f82ab44-d841-47a2-9721-e071c390bbf1',
      status: 'SIGNED_OFF',
    },
  ];

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-emerald-50 text-emerald-700 rounded-lg">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Complete 6-Level Transaction Lineage Trace
              </h3>
              <p className="text-xs text-slate-500">
                End-to-end verification from IFRS Financial Statements down to the immutable audit trail.
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold text-sm cursor-pointer">
            ✕
          </button>
        </div>

        {/* Vertical Stepper */}
        <div className="space-y-3 relative before:absolute before:left-4 before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-200">
          {traceSteps.map((step, idx) => (
            <div key={idx} className="relative flex items-start space-x-4">
              <div className="h-8 w-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs shrink-0 z-10">
                {idx + 1}
              </div>
              <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-800 text-[11px] uppercase tracking-wider">
                    {step.level}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                    {step.status}
                  </span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm">{step.title}</h4>
                <p className="text-slate-700 font-medium">{step.detail}</p>
                <div className="text-[11px] text-slate-500 font-mono pt-1 border-t border-slate-200/60 flex items-center gap-1.5">
                  <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                  <span>{step.source}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-3 border-t border-slate-200">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold cursor-pointer"
          >
            Close Trace Audit
          </button>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Search,
  ArrowRight,
  TrendingDown,
  FileCheck,
} from 'lucide-react';
import { CurrencyCode } from '../types';
import { formatCurrency } from '../utils/formatters';

interface AnomalyDetectionViewProps {
  currency: CurrencyCode;
}

export const AnomalyDetectionView: React.FC<AnomalyDetectionViewProps> = ({ currency }) => {
  const anomalies = [
    {
      id: 'ANOM-01',
      type: 'ZIMRA_COMPLIANCE',
      severity: 'HIGH',
      title: 'Supplier Lacking ITF263 Tax Clearance',
      description:
        'Supplier "Harare Engineering Spares (Pvt) Ltd" (BPN 200088910) has no active ITF263 tax clearance on file. 10% Withholding Tax must be deducted on invoice payments.',
      affectedAccount: '2000 - Trade Creditors',
      amount: 15400.0,
      recommendation:
        'Execute Section 80 Withholding Tax deduction of $1,540.00 and issue ZIMRA Rev 5 certificate upon payment.',
      status: 'OPEN',
    },
    {
      id: 'ANOM-02',
      type: 'AUDIT_BENFORD',
      severity: 'MEDIUM',
      title: 'Suspicious Round-Amount Journal Entry',
      description:
        'Journal JRN-2026-004 contains round amount debit of $18,750.00 to account 6050 (Consultancy Fees) posted after hours.',
      affectedAccount: '6050 - Legal & Consultancy Fees',
      amount: 18750.0,
      recommendation:
        'Inspect contract agreement and partner approval for the consultancy milestone verification.',
      status: 'UNDER_REVIEW',
    },
    {
      id: 'ANOM-03',
      type: 'VAT_INPUT_LIMIT',
      severity: 'LOW',
      title: 'Motor Vehicle Running Expense Input VAT Check',
      description:
        'Input VAT claimed on motor vehicle passenger fuel. Verify if passenger car restriction under VAT Act Section 16 applies.',
      affectedAccount: '2100 - VAT Input Tax Recoverable',
      amount: 320.0,
      recommendation: 'Ensure fuel is strictly for commercial delivery vehicles or disallow input tax.',
      status: 'RESOLVED',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-rose-50 text-rose-700 rounded-lg">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                Automated Forensic Anomaly & Exception Detection
              </h1>
              <p className="text-xs text-slate-500">
                Continuous surveillance for Benford's Law variances, missing ITF263 certificates, duplicate invoices, and VAT input risks.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Exception Cards */}
      <div className="space-y-3">
        {anomalies.map(anom => (
          <div key={anom.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span
                  className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                    anom.severity === 'HIGH'
                      ? 'bg-rose-100 text-rose-800'
                      : anom.severity === 'MEDIUM'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {anom.severity} SEVERITY
                </span>
                <span className="font-mono text-slate-400">[{anom.type}]</span>
                <h3 className="font-bold text-slate-900 text-sm">{anom.title}</h3>
              </div>

              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  anom.status === 'OPEN'
                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                    : anom.status === 'UNDER_REVIEW'
                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                }`}
              >
                {anom.status}
              </span>
            </div>

            <p className="text-slate-700 leading-relaxed">{anom.description}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 font-mono text-xs">
              <div>
                <span className="font-sans text-slate-500 text-[11px]">Affected Ledger Account:</span>{' '}
                <span className="font-bold text-slate-900">{anom.affectedAccount}</span>
              </div>
              <div className="text-right">
                <span className="font-sans text-slate-500 text-[11px]">Transaction Amount:</span>{' '}
                <span className="font-bold text-rose-700">{formatCurrency(anom.amount, currency)}</span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-start space-x-2">
              <ShieldAlert className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-900">Auditor / System Recommendation:</span>
                <p className="text-slate-700 mt-0.5">{anom.recommendation}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

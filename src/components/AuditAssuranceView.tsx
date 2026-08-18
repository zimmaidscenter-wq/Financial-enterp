import React, { useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  FileCheck,
  Download,
  CheckCircle,
  AlertTriangle,
  FileText,
  Search,
  Plus,
  ArrowRight,
  TrendingDown,
} from 'lucide-react';
import { AuditEngagement, WorkingPaper, AuditFinding, CurrencyCode } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';
import { exportToExcel } from '../utils/exportEngine';

interface AuditAssuranceViewProps {
  engagement: AuditEngagement;
  currency: CurrencyCode;
  onOpenTraceModal: () => void;
}

export const AuditAssuranceView: React.FC<AuditAssuranceViewProps> = ({
  engagement,
  currency,
  onOpenTraceModal,
}) => {
  const [activeTab, setActiveTab] = useState<'WORKING_PAPERS' | 'MATERIALITY' | 'FINDINGS'>('WORKING_PAPERS');
  const [selectedWp, setSelectedWp] = useState<WorkingPaper | null>(null);

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-rose-50 text-rose-700 rounded-lg">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">{engagement.title}</h1>
              <p className="text-xs text-slate-500">
                Lead Partner: {engagement.leadPartner} &bull; Manager: {engagement.auditManager} &bull; International Standards on Auditing (ISA)
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={onOpenTraceModal}
              className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs cursor-pointer"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>Trace 6-Step Audit Lineage</span>
            </button>
            <button
              onClick={() => exportToExcel(engagement.workingPapers, 'Audit_Working_Papers_Index')}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs cursor-pointer"
            >
              Export Workpaper Pack
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 space-x-2">
        <button
          onClick={() => setActiveTab('WORKING_PAPERS')}
          className={`pb-2.5 px-3.5 text-xs font-bold transition-colors border-b-2 cursor-pointer ${
            activeTab === 'WORKING_PAPERS'
              ? 'border-rose-600 text-rose-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Working Papers & Audit Evidence ({engagement.workingPapers.length})
        </button>
        <button
          onClick={() => setActiveTab('MATERIALITY')}
          className={`pb-2.5 px-3.5 text-xs font-bold transition-colors border-b-2 cursor-pointer ${
            activeTab === 'MATERIALITY'
              ? 'border-rose-600 text-rose-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Materiality Benchmarks (ISA 320)
        </button>
        <button
          onClick={() => setActiveTab('FINDINGS')}
          className={`pb-2.5 px-3.5 text-xs font-bold transition-colors border-b-2 cursor-pointer ${
            activeTab === 'FINDINGS'
              ? 'border-rose-600 text-rose-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Audit Exceptions & Recommendations ({engagement.findings.length})
        </button>
      </div>

      {/* Working Papers List */}
      {activeTab === 'WORKING_PAPERS' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-slate-200">
              <thead className="bg-slate-100 text-slate-700 font-bold">
                <tr>
                  <th className="py-2.5 px-3">WP Ref</th>
                  <th className="py-2.5 px-3 min-w-[200px]">Working Paper Title</th>
                  <th className="py-2.5 px-3">Section</th>
                  <th className="py-2.5 px-3">Prepared By</th>
                  <th className="py-2.5 px-3">Reviewed By</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-3 text-center">Attachments</th>
                  <th className="py-2.5 px-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {engagement.workingPapers.map(wp => (
                  <tr key={wp.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-mono font-bold text-rose-700">{wp.refCode}</td>
                    <td className="py-2.5 px-3 font-medium text-slate-900">{wp.title}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] text-slate-700 font-medium">
                        {wp.section}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">{wp.preparedBy}</td>
                    <td className="py-2.5 px-3 text-slate-600">{wp.reviewedBy || 'Pending'}</td>
                    <td className="py-2.5 px-3 text-center">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          wp.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {wp.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono">{wp.evidenceAttachmentsCount} files</td>
                    <td className="py-2.5 px-3 text-center">
                      <button
                        onClick={() => setSelectedWp(wp)}
                        className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer"
                      >
                        Inspect WP
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Materiality Calculator */}
      {activeTab === 'MATERIALITY' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-base font-bold text-slate-900">Audit Materiality Framework (ISA 320 & ISA 450)</h2>
            <p className="text-xs text-slate-500">Benchmark: 5.0% of Profit Before Taxation ($1,300,000 PBT Base)</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
              <div className="text-xs font-sans font-bold text-slate-500 uppercase">Overall Materiality (OM)</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">
                {formatCurrency(engagement.overallMateriality, currency)}
              </div>
              <div className="text-[11px] font-sans text-slate-500 mt-1">5% of Profit Before Tax (ISA 320.10)</div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
              <div className="text-xs font-sans font-bold text-slate-500 uppercase">Performance Materiality (PM)</div>
              <div className="text-2xl font-bold text-indigo-700 mt-1">
                {formatCurrency(engagement.performanceMateriality, currency)}
              </div>
              <div className="text-[11px] font-sans text-slate-500 mt-1">75% of Overall Materiality (ISA 320.11)</div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
              <div className="text-xs font-sans font-bold text-slate-500 uppercase">Clearly Trivial Threshold (CTT)</div>
              <div className="text-2xl font-bold text-emerald-700 mt-1">
                {formatCurrency(engagement.trivialThreshold, currency)}
              </div>
              <div className="text-[11px] font-sans text-slate-500 mt-1">5% of Overall Materiality (ISA 450.A2)</div>
            </div>
          </div>
        </div>
      )}

      {/* Findings Tab */}
      {activeTab === 'FINDINGS' && (
        <div className="space-y-3">
          {engagement.findings.map(f => (
            <div key={f.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="font-mono font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded">{f.wpRef}</span>
                  <h3 className="font-bold text-slate-900 text-sm">{f.title}</h3>
                </div>
                <span
                  className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                    f.riskRating === 'HIGH'
                      ? 'bg-rose-100 text-rose-800'
                      : f.riskRating === 'MEDIUM'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {f.riskRating} RISK
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <div>
                  <span className="font-bold text-slate-700">Audit Condition:</span>
                  <p className="text-slate-600 mt-0.5">{f.condition}</p>
                </div>
                <div>
                  <span className="font-bold text-slate-700">Statutory / Policy Criteria:</span>
                  <p className="text-slate-600 mt-0.5">{f.criteria}</p>
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 mt-2">
                <span className="font-bold text-slate-800">Auditor Recommendation:</span>
                <p className="text-slate-700 mt-0.5">{f.recommendation}</p>
              </div>

              <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-100">
                <span className="font-bold text-emerald-950">Management Action & Status ({f.remediationStatus}):</span>
                <p className="text-emerald-900 mt-0.5">{f.managementResponse}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Working Paper Detail Modal */}
      {selectedWp && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <div>
                <span className="font-mono text-xs font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded">
                  WP Ref: {selectedWp.refCode}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1">{selectedWp.title}</h3>
              </div>
              <button
                onClick={() => setSelectedWp(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="font-bold text-slate-800">Audit Objective:</span>
                <p className="text-slate-600 mt-0.5">{selectedWp.objective}</p>
              </div>
              <div>
                <span className="font-bold text-slate-800">Procedures Performed:</span>
                <p className="text-slate-600 mt-0.5">{selectedWp.proceduresPerformed}</p>
              </div>
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                <span className="font-bold text-emerald-950">Audit Conclusion & Opinion:</span>
                <p className="text-emerald-900 mt-0.5 font-medium">{selectedWp.auditConclusion}</p>
              </div>
            </div>

            <div className="flex justify-end mt-4 pt-3 border-t border-slate-200">
              <button
                onClick={() => setSelectedWp(null)}
                className="px-4 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-semibold cursor-pointer"
              >
                Close Workpaper
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

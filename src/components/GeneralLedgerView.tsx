import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  CheckCircle,
  Clock,
  Shield,
  FileText,
  Search,
  Filter,
  Download,
  Trash2,
  Lock,
  ArrowRight,
} from 'lucide-react';
import { JournalEntry, JournalLine, CurrencyCode, UserRole, Account } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';
import { exportToExcel } from '../utils/exportEngine';

interface GeneralLedgerViewProps {
  journals: JournalEntry[];
  onSaveJournal: (journal: JournalEntry) => void;
  currency: CurrencyCode;
  userRole: UserRole;
  chartOfAccounts: Account[];
  initialNewJournal?: Partial<JournalEntry> | null;
  onClearInitialJournal?: () => void;
}

export const GeneralLedgerView: React.FC<GeneralLedgerViewProps> = ({
  journals,
  onSaveJournal,
  currency,
  userRole,
  chartOfAccounts,
  initialNewJournal,
  onClearInitialJournal,
}) => {
  const [showCreateModal, setShowCreateModal] = useState(!!initialNewJournal);
  const [selectedJournal, setSelectedJournal] = useState<JournalEntry | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('ALL');

  // Form State for New Journal
  const [narration, setNarration] = useState(initialNewJournal?.narration || '');
  const [referenceDoc, setReferenceDoc] = useState(initialNewJournal?.referenceDoc || '');
  const [journalType, setJournalType] = useState<any>(initialNewJournal?.type || 'GENERAL');
  const [journalDate, setJournalDate] = useState(initialNewJournal?.date || '2026-08-17');
  const [lines, setLines] = useState<JournalLine[]>(
    initialNewJournal?.lines || [
      {
        id: 'L1',
        accountCode: '6200',
        accountName: 'Depreciation & Amortisation Expense (IAS 16)',
        description: '',
        debit: 0,
        credit: 0,
        currency,
      },
      {
        id: 'L2',
        accountCode: '1080',
        accountName: 'Accumulated Depreciation - Plant & Vehicles',
        description: '',
        debit: 0,
        credit: 0,
        currency,
      },
    ]
  );

  const totalDebit = lines.reduce((s, l) => s + (Number(l.debit) || 0), 0);
  const totalCredit = lines.reduce((s, l) => s + (Number(l.credit) || 0), 0);
  const isBalanced = Math.abs(totalDebit - totalCredit) < 0.01 && totalDebit > 0;

  const handleAddLine = () => {
    setLines([
      ...lines,
      {
        id: `L-${Date.now()}`,
        accountCode: '1000',
        accountName: 'Land & Factory Buildings (IAS 16)',
        description: '',
        debit: 0,
        credit: 0,
        currency,
      },
    ]);
  };

  const handleRemoveLine = (index: number) => {
    if (lines.length > 2) {
      setLines(lines.filter((_, i) => i !== index));
    }
  };

  const handleLineChange = (index: number, field: keyof JournalLine, value: any) => {
    const updated = [...lines];
    if (field === 'accountCode') {
      const acc = chartOfAccounts.find(a => a.code === value);
      updated[index].accountCode = value;
      updated[index].accountName = acc?.name || 'Selected Account';
    } else {
      updated[index] = { ...updated[index], [field]: value };
    }
    setLines(updated);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBalanced) return;

    // Dual approval required if > $10,000
    const needsDual = totalDebit > 10000;
    const newEntry: JournalEntry = {
      id: `JRN-2026-${Date.now().toString().slice(-4)}`,
      journalNumber: `JRN-00${journals.length + 150}`,
      companyId: 'COMP-001',
      date: journalDate,
      period: '2026-08',
      type: journalType,
      narration,
      referenceDoc,
      status: needsDual ? 'PENDING_APPROVAL' : 'POSTED',
      totalDebit,
      totalCredit,
      currency,
      preparedBy: 'Financial Accountant',
      approvedBy: needsDual ? undefined : 'System Auto-Approved (< $10k)',
      postedAt: needsDual ? undefined : new Date().toISOString(),
      lines,
      auditTrail: [
        {
          id: `AT-${Date.now()}`,
          timestamp: new Date().toISOString(),
          userId: 'USR-01',
          userName: 'System User',
          userRole,
          action: 'CREATE',
          entityType: 'JOURNAL',
          entityId: `JRN-2026-${Date.now().toString().slice(-4)}`,
          reason: narration,
        },
      ],
    };

    onSaveJournal(newEntry);
    setShowCreateModal(false);
    if (onClearInitialJournal) onClearInitialJournal();
  };

  const handleApproveJournal = (journal: JournalEntry) => {
    const updated: JournalEntry = {
      ...journal,
      status: 'POSTED',
      reviewedBy: 'Finance Manager / CA(Z)',
      approvedBy: 'Kudzai Gumbo (CFO)',
      postedAt: new Date().toISOString(),
      auditTrail: [
        ...journal.auditTrail,
        {
          id: `AT-${Date.now()}`,
          timestamp: new Date().toISOString(),
          userId: 'USR-CFO',
          userName: 'Kudzai Gumbo (CFO)',
          userRole: 'CFO',
          action: 'APPROVE',
          entityType: 'JOURNAL',
          entityId: journal.id,
          reason: 'Dual threshold CFO approval granted.',
        },
      ],
    };
    onSaveJournal(updated);
    setSelectedJournal(null);
  };

  const filteredJournals = journals.filter(j => {
    const matchSearch =
      j.journalNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      j.narration.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (j.referenceDoc || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchType = filterType === 'ALL' || j.type === filterType;
    return matchSearch && matchType;
  });

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-emerald-50 text-emerald-700 rounded-lg">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">General Ledger & Double-Entry Journals</h1>
              <p className="text-xs text-slate-500">
                Audited journal vouchers, dual-signoff thresholds, period closing locks, and immutable trail.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create Journal Voucher</span>
            </button>
            <button
              onClick={() => exportToExcel(journals, 'General_Ledger_Journals')}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by journal #, narration, or doc reference..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center space-x-2">
            <select
              value={filterType}
              onChange={e => setFilterType(e.target.value)}
              className="bg-white border border-slate-200 rounded-md px-2.5 py-1.5 text-xs text-slate-700 font-medium"
            >
              <option value="ALL">All Journal Types</option>
              <option value="GENERAL">General Operational</option>
              <option value="AUDIT_ADJUSTMENT">Audit Adjustments (ISA 450)</option>
              <option value="TAX_ADJUSTMENT">Tax & ZIMRA Adjustments</option>
              <option value="ACCRUAL">Accruals & Prepayments</option>
              <option value="PAYROLL">Payroll Postings</option>
            </select>
          </div>
        </div>
      </div>

      {/* Journals List Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs divide-y divide-slate-200">
            <thead className="bg-slate-50 text-slate-700 font-bold">
              <tr>
                <th className="py-2.5 px-3">Journal #</th>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3 min-w-[240px]">Narration</th>
                <th className="py-2.5 px-3">Ref Doc</th>
                <th className="py-2.5 px-3 text-right">Debit Total</th>
                <th className="py-2.5 px-3 text-right">Credit Total</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {filteredJournals.map(j => (
                <tr key={j.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{j.journalNumber}</td>
                  <td className="py-2.5 px-3 text-slate-600">{formatDate(j.date)}</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700">
                      {j.type}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-800 font-medium truncate max-w-xs">{j.narration}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">{j.referenceDoc || '-'}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                    {formatCurrency(j.totalDebit, j.currency)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                    {formatCurrency(j.totalCredit, j.currency)}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        j.status === 'POSTED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : j.status === 'PENDING_APPROVAL'
                          ? 'bg-amber-100 text-amber-800 animate-pulse'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {j.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      onClick={() => setSelectedJournal(j)}
                      className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-semibold text-[11px] cursor-pointer"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Journal Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-4xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-base font-bold text-slate-900">Create Double-Entry Journal Voucher</h3>
                <p className="text-xs text-slate-500">
                  Strict debit/credit parity enforcement. Dual CFO approval automatically assigned for entries &gt; $10,000.
                </p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Journal Type</label>
                  <select
                    value={journalType}
                    onChange={e => setJournalType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-md px-2.5 py-1.5 text-xs text-slate-800"
                  >
                    <option value="GENERAL">General Ledger Posting</option>
                    <option value="AUDIT_ADJUSTMENT">Audit Adjustment (ISA 450)</option>
                    <option value="TAX_ADJUSTMENT">ZIMRA Tax Adjustment</option>
                    <option value="ACCRUAL">Accrual / Prepayment</option>
                    <option value="PAYROLL">Payroll Journal</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Posting Date</label>
                  <input
                    type="date"
                    value={journalDate}
                    onChange={e => setJournalDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-md px-2.5 py-1.5 text-xs text-slate-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Reference Document / Voucher</label>
                  <input
                    type="text"
                    placeholder="e.g. AUD-WP-04 or INV-882"
                    value={referenceDoc}
                    onChange={e => setReferenceDoc(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-md px-2.5 py-1.5 text-xs text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Narration & Business Rationale</label>
                <textarea
                  rows={2}
                  placeholder="Detailed commercial or accounting explanation..."
                  value={narration}
                  onChange={e => setNarration(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-md p-2 text-xs text-slate-800"
                  required
                />
              </div>

              {/* Journal Lines Table */}
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full text-left text-xs divide-y divide-slate-200">
                  <thead className="bg-slate-100 text-slate-700 font-bold">
                    <tr>
                      <th className="py-2 px-3 min-w-[220px]">Account</th>
                      <th className="py-2 px-3">Description</th>
                      <th className="py-2 px-3 text-right w-28">Debit ({currency})</th>
                      <th className="py-2 px-3 text-right w-28">Credit ({currency})</th>
                      <th className="py-2 px-2 text-center w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {lines.map((line, idx) => (
                      <tr key={line.id}>
                        <td className="py-1.5 px-3">
                          <select
                            value={line.accountCode}
                            onChange={e => handleLineChange(idx, 'accountCode', e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs"
                          >
                            {chartOfAccounts.map(a => (
                              <option key={a.id} value={a.code}>
                                {a.code} - {a.name} ({a.category})
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-1.5 px-3">
                          <input
                            type="text"
                            placeholder="Line narration..."
                            value={line.description}
                            onChange={e => handleLineChange(idx, 'description', e.target.value)}
                            className="w-full border border-slate-200 rounded px-2 py-1 text-xs"
                          />
                        </td>
                        <td className="py-1.5 px-3 text-right">
                          <input
                            type="number"
                            step="0.01"
                            value={line.debit || ''}
                            onChange={e => handleLineChange(idx, 'debit', parseFloat(e.target.value) || 0)}
                            className="w-full text-right border border-slate-200 rounded px-2 py-1 font-mono text-xs"
                          />
                        </td>
                        <td className="py-1.5 px-3 text-right">
                          <input
                            type="number"
                            step="0.01"
                            value={line.credit || ''}
                            onChange={e => handleLineChange(idx, 'credit', parseFloat(e.target.value) || 0)}
                            className="w-full text-right border border-slate-200 rounded px-2 py-1 font-mono text-xs"
                          />
                        </td>
                        <td className="py-1.5 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveLine(idx)}
                            className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-slate-50 font-mono font-bold text-xs">
                    <tr>
                      <td colSpan={2} className="py-2.5 px-3 text-right font-sans">
                        Totals:
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-900">{formatCurrency(totalDebit, currency)}</td>
                      <td className="py-2.5 px-3 text-right text-slate-900">{formatCurrency(totalCredit, currency)}</td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={handleAddLine}
                  className="flex items-center space-x-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-semibold cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Line</span>
                </button>

                <div className="flex items-center space-x-2">
                  {!isBalanced && (
                    <span className="text-rose-600 text-xs font-semibold">
                      ⚠ Imbalanced by {formatCurrency(Math.abs(totalDebit - totalCredit), currency)}
                    </span>
                  )}
                  {isBalanced && <span className="text-emerald-600 text-xs font-semibold">✓ Debits Equal Credits</span>}
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!isBalanced}
                  className={`px-5 py-2 rounded-lg text-white text-xs font-bold shadow-sm transition-colors cursor-pointer ${
                    isBalanced ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-slate-400 cursor-not-allowed'
                  }`}
                >
                  {totalDebit > 10000 ? 'Submit for CFO Dual Approval' : 'Post Journal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Selected Journal Detail Modal */}
      {selectedJournal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <div>
                <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                  {selectedJournal.journalNumber}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1">{selectedJournal.narration}</h3>
              </div>
              <span
                className={`px-2.5 py-1 rounded text-xs font-bold ${
                  selectedJournal.status === 'POSTED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}
              >
                {selectedJournal.status}
              </span>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg">
                <div>
                  <span className="text-slate-500">Date:</span> <span className="font-semibold">{formatDate(selectedJournal.date)}</span>
                </div>
                <div>
                  <span className="text-slate-500">Reference:</span> <span className="font-mono font-semibold">{selectedJournal.referenceDoc || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-500">Prepared By:</span> <span className="font-medium">{selectedJournal.preparedBy}</span>
                </div>
                <div>
                  <span className="text-slate-500">Approved By:</span> <span className="font-medium">{selectedJournal.approvedBy || 'Pending'}</span>
                </div>
              </div>

              {/* Lines */}
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full text-left divide-y divide-slate-200">
                  <thead className="bg-slate-100 text-slate-700 font-bold">
                    <tr>
                      <th className="py-2 px-3">Account</th>
                      <th className="py-2 px-3">Description</th>
                      <th className="py-2 px-3 text-right">Debit</th>
                      <th className="py-2 px-3 text-right">Credit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-mono">
                    {selectedJournal.lines.map((l, i) => (
                      <tr key={i}>
                        <td className="py-2 px-3 font-sans">
                          <span className="font-mono font-bold text-slate-900 mr-1.5">{l.accountCode}</span>
                          {l.accountName}
                        </td>
                        <td className="py-2 px-3 font-sans text-slate-500">{l.description || '-'}</td>
                        <td className="py-2 px-3 text-right font-bold">{l.debit ? formatCurrency(l.debit, l.currency) : '-'}</td>
                        <td className="py-2 px-3 text-right font-bold">{l.credit ? formatCurrency(l.credit, l.currency) : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Dual Approval Button for CFO/Manager if pending */}
              {selectedJournal.status === 'PENDING_APPROVAL' && (userRole === 'CFO' || userRole === 'FINANCE_MANAGER') && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center justify-between">
                  <div className="text-amber-900 font-medium">
                    This journal exceeds the $10,000 threshold and requires executive dual sign-off.
                  </div>
                  <button
                    onClick={() => handleApproveJournal(selectedJournal)}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-bold text-xs cursor-pointer"
                  >
                    Grant CFO Approval & Post
                  </button>
                </div>
              )}
            </div>

            <div className="flex justify-end mt-4 pt-3 border-t border-slate-200">
              <button
                onClick={() => setSelectedJournal(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-white text-xs font-semibold cursor-pointer"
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

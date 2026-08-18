import React, { useState, useMemo } from 'react';
import {
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Upload,
  Download,
  Plus,
  Trash2,
  RefreshCw,
  Search,
  Filter,
  Check,
  Lock,
  ArrowRight,
  MessageSquare,
  Wand2,
  FileText,
  SlidersHorizontal,
  Info,
} from 'lucide-react';
import { TrialBalanceHeader, TrialBalanceRow, CurrencyCode, TbStatus, AccountCategory, JournalEntry } from '../types';
import { formatCurrency } from '../utils/formatters';
import { exportToExcel, exportToCsv } from '../utils/exportEngine';

interface TrialBalanceViewProps {
  tbHeader: TrialBalanceHeader;
  onUpdateTbHeader: (header: TrialBalanceHeader) => void;
  currency: CurrencyCode;
  onGenerateAdjustingJournal: (difference: number, suspiciousAccountCode: string) => void;
  onOpenAiDiagnostic: (contextData: any) => void;
}

export const TrialBalanceView: React.FC<TrialBalanceViewProps> = ({
  tbHeader,
  onUpdateTbHeader,
  currency,
  onGenerateAdjustingJournal,
  onOpenAiDiagnostic,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pasteData, setPasteData] = useState('');
  const [selectedRowForDetail, setSelectedRowForDetail] = useState<TrialBalanceRow | null>(null);

  // Recalculate totals
  const rows = tbHeader.rows;
  const totalDebit = useMemo(() => rows.reduce((sum, r) => sum + (Number(r.closingDebit) || 0), 0), [rows]);
  const totalCredit = useMemo(() => rows.reduce((sum, r) => sum + (Number(r.closingCredit) || 0), 0), [rows]);
  const difference = useMemo(() => Math.abs(totalDebit - totalCredit), [totalDebit, totalCredit]);
  const isBalanced = difference < 0.01;

  // Filtered rows
  const filteredRows = useMemo(() => {
    return rows.filter(r => {
      const matchSearch =
        r.accountCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.accountName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (r.departmentCode || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (r.taxCode || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchCat = selectedCategory === 'ALL' || r.category === selectedCategory;
      return matchSearch && matchCat;
    });
  }, [rows, searchTerm, selectedCategory]);

  // Handle cell edit
  const handleCellChange = (rowId: string, field: keyof TrialBalanceRow, val: any) => {
    const updated = rows.map(r => {
      if (r.id === rowId) {
        const newRow = { ...r, [field]: val };
        // Recalculate closing debit/credit if movements changed
        if (field === 'openingDebit' || field === 'openingCredit' || field === 'periodDebit' || field === 'periodCredit') {
          const netDebit = (Number(newRow.openingDebit) || 0) + (Number(newRow.periodDebit) || 0);
          const netCredit = (Number(newRow.openingCredit) || 0) + (Number(newRow.periodCredit) || 0);
          if (netDebit >= netCredit) {
            newRow.closingDebit = netDebit - netCredit;
            newRow.closingCredit = 0;
          } else {
            newRow.closingDebit = 0;
            newRow.closingCredit = netCredit - netDebit;
          }
        }
        return newRow;
      }
      return r;
    });

    const newTotalDebit = updated.reduce((s, r) => s + (Number(r.closingDebit) || 0), 0);
    const newTotalCredit = updated.reduce((s, r) => s + (Number(r.closingCredit) || 0), 0);
    const newDiff = Math.abs(newTotalDebit - newTotalCredit);

    onUpdateTbHeader({
      ...tbHeader,
      rows: updated,
      totalDebit: newTotalDebit,
      totalCredit: newTotalCredit,
      difference: newDiff,
      isBalanced: newDiff < 0.01,
      status: newDiff < 0.01 ? (tbHeader.status === 'REVIEW_REQUIRED' ? 'APPROVED' : tbHeader.status) : 'REVIEW_REQUIRED',
    });
  };

  // Add new row
  const handleAddRow = () => {
    const newRow: TrialBalanceRow = {
      id: `TB-NEW-${Date.now()}`,
      accountCode: '9999',
      accountName: 'New Unassigned Ledger Account',
      category: 'OPERATING_EXPENSE',
      openingDebit: 0,
      openingCredit: 0,
      periodDebit: 0,
      periodCredit: 0,
      closingDebit: 0,
      closingCredit: 0,
      currency,
      isMapped: true,
    };
    onUpdateTbHeader({
      ...tbHeader,
      rows: [...rows, newRow],
      rowCount: rows.length + 1,
    });
  };

  // Delete row
  const handleDeleteRow = (id: string) => {
    const updated = rows.filter(r => r.id !== id);
    const newTotalDebit = updated.reduce((s, r) => s + (Number(r.closingDebit) || 0), 0);
    const newTotalCredit = updated.reduce((s, r) => s + (Number(r.closingCredit) || 0), 0);
    const newDiff = Math.abs(newTotalDebit - newTotalCredit);

    onUpdateTbHeader({
      ...tbHeader,
      rows: updated,
      rowCount: updated.length,
      totalDebit: newTotalDebit,
      totalCredit: newTotalCredit,
      difference: newDiff,
      isBalanced: newDiff < 0.01,
    });
  };

  // Status workflow progression
  const handleAdvanceStatus = () => {
    const sequence: TbStatus[] = ['DRAFT', 'VALIDATING', 'REVIEW_REQUIRED', 'APPROVED', 'POSTED', 'LOCKED'];
    const currentIndex = sequence.indexOf(tbHeader.status);
    if (currentIndex < sequence.length - 1) {
      const nextStatus = sequence[currentIndex + 1];
      onUpdateTbHeader({
        ...tbHeader,
        status: nextStatus,
        reviewedBy: nextStatus === 'APPROVED' ? 'Senior Partner / CFO' : tbHeader.reviewedBy,
      });
    }
  };

  // Trigger test discrepancy or balance
  const handleToggleTestDiscrepancy = () => {
    const updated = JSON.parse(JSON.stringify(rows)) as TrialBalanceRow[];
    const invRow = updated.find(r => r.accountCode === '1100');
    if (invRow) {
      if (isBalanced) {
        // Inject $36,000 difference
        invRow.closingDebit += 36000;
        invRow.hasWarning = true;
        invRow.warningMessage = 'Inventory valuation physical-to-book reconciliation variance of $36,000.';
      } else {
        // Fix difference
        invRow.closingDebit = 355000;
        invRow.hasWarning = false;
        invRow.warningMessage = undefined;
      }
    }
    const newTotalDebit = updated.reduce((s, r) => s + (Number(r.closingDebit) || 0), 0);
    const newTotalCredit = updated.reduce((s, r) => s + (Number(r.closingCredit) || 0), 0);
    const newDiff = Math.abs(newTotalDebit - newTotalCredit);

    onUpdateTbHeader({
      ...tbHeader,
      rows: updated,
      totalDebit: newTotalDebit,
      totalCredit: newTotalCredit,
      difference: newDiff,
      isBalanced: newDiff < 0.01,
      status: newDiff < 0.01 ? 'APPROVED' : 'REVIEW_REQUIRED',
    });
  };

  // Parse Excel text paste
  const handleProcessPaste = () => {
    if (!pasteData.trim()) return;
    const lines = pasteData.trim().split('\n');
    const newRows: TrialBalanceRow[] = [];

    lines.forEach((line, idx) => {
      const cols = line.split('\t');
      if (cols.length >= 2) {
        const code = cols[0]?.trim() || `ACC-${idx + 100}`;
        const name = cols[1]?.trim() || 'Imported Account';
        const opDr = parseFloat(cols[2]?.replace(/[^0-9.-]+/g, '')) || 0;
        const opCr = parseFloat(cols[3]?.replace(/[^0-9.-]+/g, '')) || 0;
        const clDr = parseFloat(cols[4]?.replace(/[^0-9.-]+/g, '')) || opDr;
        const clCr = parseFloat(cols[5]?.replace(/[^0-9.-]+/g, '')) || opCr;

        newRows.push({
          id: `TB-PST-${Date.now()}-${idx}`,
          accountCode: code,
          accountName: name,
          category: 'OPERATING_EXPENSE',
          openingDebit: opDr,
          openingCredit: opCr,
          periodDebit: Math.max(0, clDr - opDr),
          periodCredit: Math.max(0, clCr - opCr),
          closingDebit: clDr,
          closingCredit: clCr,
          currency,
          isMapped: true,
        });
      }
    });

    if (newRows.length > 0) {
      const newTotalDebit = newRows.reduce((s, r) => s + (Number(r.closingDebit) || 0), 0);
      const newTotalCredit = newRows.reduce((s, r) => s + (Number(r.closingCredit) || 0), 0);
      const newDiff = Math.abs(newTotalDebit - newTotalCredit);

      onUpdateTbHeader({
        ...tbHeader,
        rows: newRows,
        rowCount: newRows.length,
        totalDebit: newTotalDebit,
        totalCredit: newTotalCredit,
        difference: newDiff,
        isBalanced: newDiff < 0.01,
        importMethod: 'PASTE',
        status: newDiff < 0.01 ? 'APPROVED' : 'REVIEW_REQUIRED',
      });
      setShowPasteModal(false);
      setPasteData('');
    }
  };

  const suspiciousRows = rows.filter(r => r.hasWarning || r.accountCode === '9999');

  return (
    <div className="space-y-4">
      {/* Top Header Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2.5">
              <div className="p-2 bg-emerald-50 text-emerald-700 rounded-lg">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  Trial Balance Input & Diagnostic Grid
                  <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                    {tbHeader.periodName}
                  </span>
                </h1>
                <p className="text-xs text-slate-500">
                  Double-entry verification, column mapping, live difference inspection, and audit roll-forward.
                </p>
              </div>
            </div>
          </div>

          {/* Workflow Status Bar & Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Status Pill */}
            <div className="flex items-center bg-slate-100 border border-slate-200 rounded-lg p-1 text-xs">
              <span className="text-slate-500 px-2 font-medium">Status:</span>
              <span
                className={`font-bold px-2 py-0.5 rounded ${
                  tbHeader.status === 'LOCKED'
                    ? 'bg-slate-800 text-white'
                    : tbHeader.status === 'APPROVED' || tbHeader.status === 'POSTED'
                    ? 'bg-emerald-600 text-white'
                    : tbHeader.status === 'REVIEW_REQUIRED'
                    ? 'bg-amber-500 text-white'
                    : 'bg-slate-600 text-white'
                }`}
              >
                {tbHeader.status}
              </span>
            </div>

            {/* Advance Status Button */}
            {tbHeader.status !== 'LOCKED' && (
              <button
                onClick={handleAdvanceStatus}
                className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
              >
                <span>Advance Workflow</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}

            {/* Paste from Excel */}
            <button
              onClick={() => setShowPasteModal(true)}
              className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 text-slate-500" />
              <span>Paste / Import</span>
            </button>

            {/* Export Excel */}
            <button
              onClick={() => exportToExcel(rows, `Trial_Balance_${tbHeader.periodName}`)}
              className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-slate-500" />
              <span>Export Excel</span>
            </button>

            {/* Test Discrepancy Toggle */}
            <button
              onClick={handleToggleTestDiscrepancy}
              className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer ${
                isBalanced
                  ? 'bg-amber-50 border border-amber-300 text-amber-800 hover:bg-amber-100'
                  : 'bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-emerald-100'
              }`}
              title="Toggle $36,000 sample test discrepancy to demonstrate the intelligent diagnostic engine"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{isBalanced ? '⚡ Inject $36k Test Discrepancy' : '✨ Restore Clean Balance'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Validation Panel (Prominent requirement from prompt section 9) */}
      <div
        className={`rounded-xl border p-4 shadow-sm transition-all ${
          isBalanced
            ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
            : 'bg-amber-50/90 border-amber-300 text-amber-950'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start space-x-3">
            <div
              className={`p-2 rounded-lg mt-0.5 ${
                isBalanced ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white'
              }`}
            >
              {isBalanced ? <CheckCircle2 className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-bold text-sm">
                  {isBalanced ? '✓ Trial Balance Balances (Debits Equal Credits)' : '⚠ Trial Balance Does Not Balance'}
                </h3>
                <span className="text-[11px] px-2 py-0.2 rounded font-semibold bg-white/80 border border-current/20">
                  {rows.length} Accounts Mapped
                </span>
              </div>
              <p className="text-xs opacity-90 mt-0.5">
                {isBalanced
                  ? 'Mathematical parity verified. Ready for IFRS Financial Statement compilation and tax schedules.'
                  : `Discrepancy of ${formatCurrency(difference, currency)} detected between Total Debits and Total Credits.`}
              </p>
            </div>
          </div>

          {/* Quick Debit / Credit / Difference Metrics */}
          <div className="flex items-center gap-4 bg-white/80 border border-current/10 rounded-lg p-2.5 text-xs font-mono">
            <div>
              <div className="text-[10px] text-slate-500 font-sans uppercase font-bold">Total Debits</div>
              <div className="font-bold text-slate-900">{formatCurrency(totalDebit, currency)}</div>
            </div>
            <div className="h-7 w-px bg-slate-300"></div>
            <div>
              <div className="text-[10px] text-slate-500 font-sans uppercase font-bold">Total Credits</div>
              <div className="font-bold text-slate-900">{formatCurrency(totalCredit, currency)}</div>
            </div>
            <div className="h-7 w-px bg-slate-300"></div>
            <div>
              <div className="text-[10px] text-slate-500 font-sans uppercase font-bold">Difference</div>
              <div
                className={`font-bold ${
                  isBalanced ? 'text-emerald-700' : 'text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded'
                }`}
              >
                {formatCurrency(difference, currency)}
              </div>
            </div>

            {/* Auto Fix / AI Assistant button if difference */}
            {!isBalanced && (
              <div className="flex items-center gap-1.5 ml-2">
                <button
                  onClick={() => onGenerateAdjustingJournal(difference, suspiciousRows[0]?.accountCode || '1100')}
                  className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded font-sans font-semibold text-[11px] shadow-xs cursor-pointer flex items-center gap-1"
                >
                  <Wand2 className="h-3 w-3" />
                  <span>Create Adjusting Journal</span>
                </button>
                <button
                  onClick={() =>
                    onOpenAiDiagnostic({
                      totalDebit,
                      totalCredit,
                      difference,
                      suspiciousAccounts: suspiciousRows,
                    })
                  }
                  className="px-2.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded font-sans font-semibold text-[11px] shadow-xs cursor-pointer"
                >
                  AI Diagnostic
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Highlight Suspicious Accounts causing discrepancy */}
        {!isBalanced && suspiciousRows.length > 0 && (
          <div className="mt-3 pt-3 border-t border-amber-200/80 text-xs flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-amber-900">Potential Cause:</span>
              <span className="bg-amber-100/90 text-amber-900 px-2 py-0.5 rounded font-mono font-semibold">
                Account {suspiciousRows[0].accountCode} - {suspiciousRows[0].accountName}
              </span>
              <span className="text-amber-800">
                {suspiciousRows[0].warningMessage || 'Variance identified during physical inventory verification.'}
              </span>
            </div>
            <button
              onClick={() => setSelectedRowForDetail(suspiciousRows[0])}
              className="text-amber-900 underline font-semibold text-[11px] hover:text-amber-950 cursor-pointer"
            >
              Drill into difference &rarr;
            </button>
          </div>
        )}
      </div>

      {/* Main Table Controls */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-3 border-b border-slate-200 bg-slate-50/60 flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search and Category Filter */}
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Filter accounts..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-md pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="bg-white border border-slate-300 rounded-md px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
            >
              <option value="ALL">All Categories ({rows.length})</option>
              <option value="ASSET">Assets</option>
              <option value="LIABILITY">Liabilities</option>
              <option value="EQUITY">Equity</option>
              <option value="REVENUE">Revenue</option>
              <option value="COST_OF_SALES">Cost of Sales</option>
              <option value="OPERATING_EXPENSE">Operating Expenses</option>
              <option value="TAXATION">Taxation</option>
              <option value="SUSPENSE">Suspense</option>
            </select>
          </div>

          {/* Quick Table Actions */}
          <div className="flex items-center space-x-2">
            <button
              onClick={handleAddRow}
              className="flex items-center space-x-1 px-2.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Account Row</span>
            </button>
            <button
              onClick={() => exportToCsv(rows, 'Trial_Balance_Raw')}
              className="px-2.5 py-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium cursor-pointer"
            >
              CSV
            </button>
          </div>
        </div>

        {/* Excel-like Data Table */}
        <div className="overflow-x-auto max-h-[600px]">
          <table className="w-full text-left text-xs font-mono divide-y divide-slate-200">
            <thead className="bg-slate-100 text-slate-700 font-sans font-bold sticky top-0 z-10 shadow-xs">
              <tr>
                <th className="py-2.5 px-3">Code</th>
                <th className="py-2.5 px-3 min-w-[220px]">Account Name</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3 text-right">Opening Dr</th>
                <th className="py-2.5 px-3 text-right">Opening Cr</th>
                <th className="py-2.5 px-3 text-right">Movement Dr</th>
                <th className="py-2.5 px-3 text-right">Movement Cr</th>
                <th className="py-2.5 px-3 text-right bg-emerald-50/50 text-emerald-950 font-bold">Closing Dr</th>
                <th className="py-2.5 px-3 text-right bg-emerald-50/50 text-emerald-950 font-bold">Closing Cr</th>
                <th className="py-2.5 px-3">Dept / CC</th>
                <th className="py-2.5 px-3">Tax Code</th>
                <th className="py-2.5 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {filteredRows.map(row => {
                const isEditing = editingRowId === row.id;
                const hasWarning = row.hasWarning;

                return (
                  <tr
                    key={row.id}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      hasWarning ? 'bg-amber-50/50 font-semibold text-amber-950' : ''
                    }`}
                  >
                    {/* Account Code */}
                    <td className="py-2 px-3 font-bold text-slate-800">
                      {isEditing ? (
                        <input
                          type="text"
                          value={row.accountCode}
                          onChange={e => handleCellChange(row.id, 'accountCode', e.target.value)}
                          className="w-16 border border-slate-300 rounded px-1 py-0.5 font-mono text-xs"
                        />
                      ) : (
                        <button
                          onClick={() => setSelectedRowForDetail(row)}
                          className="hover:text-emerald-700 hover:underline cursor-pointer text-left"
                        >
                          {row.accountCode}
                        </button>
                      )}
                    </td>

                    {/* Account Name */}
                    <td className="py-2 px-3 font-sans text-slate-900 font-medium">
                      {isEditing ? (
                        <input
                          type="text"
                          value={row.accountName}
                          onChange={e => handleCellChange(row.id, 'accountName', e.target.value)}
                          className="w-full border border-slate-300 rounded px-1.5 py-0.5 text-xs font-sans"
                        />
                      ) : (
                        <div className="flex items-center space-x-1.5">
                          <span>{row.accountName}</span>
                          {hasWarning && (
                            <span className="inline-block p-0.5 bg-amber-500 text-white rounded text-[9px] font-sans font-bold">
                              ALERT
                            </span>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Category */}
                    <td className="py-2 px-3 font-sans text-[11px] text-slate-600">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 font-medium">{row.category}</span>
                    </td>

                    {/* Opening Dr */}
                    <td className="py-2 px-3 text-right text-slate-700">
                      {isEditing ? (
                        <input
                          type="number"
                          value={row.openingDebit || ''}
                          onChange={e => handleCellChange(row.id, 'openingDebit', parseFloat(e.target.value) || 0)}
                          className="w-24 text-right border border-slate-300 rounded px-1 py-0.5 text-xs"
                        />
                      ) : row.openingDebit ? (
                        formatCurrency(row.openingDebit, currency)
                      ) : (
                        '-'
                      )}
                    </td>

                    {/* Opening Cr */}
                    <td className="py-2 px-3 text-right text-slate-700">
                      {isEditing ? (
                        <input
                          type="number"
                          value={row.openingCredit || ''}
                          onChange={e => handleCellChange(row.id, 'openingCredit', parseFloat(e.target.value) || 0)}
                          className="w-24 text-right border border-slate-300 rounded px-1 py-0.5 text-xs"
                        />
                      ) : row.openingCredit ? (
                        formatCurrency(row.openingCredit, currency)
                      ) : (
                        '-'
                      )}
                    </td>

                    {/* Movement Dr */}
                    <td className="py-2 px-3 text-right text-slate-700">
                      {isEditing ? (
                        <input
                          type="number"
                          value={row.periodDebit || ''}
                          onChange={e => handleCellChange(row.id, 'periodDebit', parseFloat(e.target.value) || 0)}
                          className="w-24 text-right border border-slate-300 rounded px-1 py-0.5 text-xs"
                        />
                      ) : row.periodDebit ? (
                        formatCurrency(row.periodDebit, currency)
                      ) : (
                        '-'
                      )}
                    </td>

                    {/* Movement Cr */}
                    <td className="py-2 px-3 text-right text-slate-700">
                      {isEditing ? (
                        <input
                          type="number"
                          value={row.periodCredit || ''}
                          onChange={e => handleCellChange(row.id, 'periodCredit', parseFloat(e.target.value) || 0)}
                          className="w-24 text-right border border-slate-300 rounded px-1 py-0.5 text-xs"
                        />
                      ) : row.periodCredit ? (
                        formatCurrency(row.periodCredit, currency)
                      ) : (
                        '-'
                      )}
                    </td>

                    {/* Closing Dr */}
                    <td className="py-2 px-3 text-right font-bold text-slate-900 bg-emerald-50/30">
                      {row.closingDebit ? formatCurrency(row.closingDebit, currency) : '-'}
                    </td>

                    {/* Closing Cr */}
                    <td className="py-2 px-3 text-right font-bold text-slate-900 bg-emerald-50/30">
                      {row.closingCredit ? formatCurrency(row.closingCredit, currency) : '-'}
                    </td>

                    {/* Dept / CC */}
                    <td className="py-2 px-3 font-sans text-[11px] text-slate-500">
                      {row.departmentCode || row.costCentreCode || '-'}
                    </td>

                    {/* Tax Code */}
                    <td className="py-2 px-3 font-sans text-[11px]">
                      {row.taxCode ? (
                        <span className="px-1.5 py-0.5 rounded font-mono text-[10px] bg-slate-100 text-slate-700">
                          {row.taxCode}
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>

                    {/* Action */}
                    <td className="py-2 px-3 text-center">
                      <div className="flex items-center justify-center space-x-1">
                        <button
                          onClick={() => setEditingRowId(isEditing ? null : row.id)}
                          className="p-1 text-slate-500 hover:text-emerald-700 rounded hover:bg-slate-100 cursor-pointer"
                          title={isEditing ? 'Save Row' : 'Edit Row Values'}
                        >
                          {isEditing ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <SlidersHorizontal className="h-3.5 w-3.5" />}
                        </button>
                        <button
                          onClick={() => handleDeleteRow(row.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-slate-100 cursor-pointer"
                          title="Delete Row"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            {/* Table Footer Totals */}
            <tfoot className="bg-slate-900 text-white font-bold sticky bottom-0 z-10 font-mono">
              <tr>
                <td colSpan={7} className="py-3 px-4 font-sans text-right uppercase tracking-wider text-xs">
                  Grand Totals (Parity Validation):
                </td>
                <td className="py-3 px-3 text-right text-emerald-400 text-sm">{formatCurrency(totalDebit, currency)}</td>
                <td className="py-3 px-3 text-right text-emerald-400 text-sm">{formatCurrency(totalCredit, currency)}</td>
                <td colSpan={3} className="py-3 px-3 text-right font-sans text-xs">
                  {isBalanced ? (
                    <span className="text-emerald-400 font-bold">✓ BALANCED</span>
                  ) : (
                    <span className="text-amber-400 font-bold">⚠ DIFF: {formatCurrency(difference, currency)}</span>
                  )}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Paste from Excel Modal */}
      {showPasteModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Copy & Paste Trial Balance from Excel / Sage / QuickBooks
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              Copy columns from your spreadsheet: Account Code [Tab] Account Name [Tab] Opening Dr [Tab] Opening Cr [Tab] Closing Dr [Tab] Closing Cr
            </p>

            <textarea
              rows={8}
              value={pasteData}
              onChange={e => setPasteData(e.target.value)}
              placeholder="Paste tab-delimited Excel rows here...
1000	Land and Buildings	1850000	0	1850000	0
1100	Inventory	290000	0	355000	0
1200	Trade Debtors	520000	0	630000	0"
              className="w-full font-mono text-xs p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />

            <div className="flex items-center justify-end space-x-3 mt-4">
              <button
                onClick={() => setShowPasteModal(false)}
                className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleProcessPaste}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
              >
                Import & Recalculate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Row Detail / Drill-down Modal */}
      {selectedRowForDetail && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-slate-900">
                Account Inspection: {selectedRowForDetail.accountCode}
              </h3>
              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-xs font-bold font-mono">
                {selectedRowForDetail.category}
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-800 mb-2">{selectedRowForDetail.accountName}</p>

            <div className="bg-slate-50 rounded-lg p-3 text-xs space-y-2 mb-4">
              <div className="flex justify-between">
                <span className="text-slate-500">Opening Debit:</span>
                <span className="font-mono font-bold">{formatCurrency(selectedRowForDetail.openingDebit, currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Period Movement Debit:</span>
                <span className="font-mono font-bold">{formatCurrency(selectedRowForDetail.periodDebit, currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Closing Balance:</span>
                <span className="font-mono font-bold text-emerald-700">
                  {formatCurrency(selectedRowForDetail.closingDebit || selectedRowForDetail.closingCredit, currency)}
                </span>
              </div>
              {selectedRowForDetail.warningMessage && (
                <div className="p-2 rounded bg-amber-100 text-amber-900 text-xs font-sans font-medium mt-2">
                  ⚠ {selectedRowForDetail.warningMessage}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end space-x-2">
              <button
                onClick={() => setSelectedRowForDetail(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-white text-xs font-semibold cursor-pointer"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

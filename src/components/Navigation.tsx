import React from 'react';
import {
  Building2,
  ShieldCheck,
  Sparkles,
  Search,
  UserCheck,
  ChevronDown,
  Layers,
  FileSpreadsheet,
  AlertTriangle,
} from 'lucide-react';
import { Company, CurrencyCode, OperatingMode, UserRole } from '../types';

interface NavigationProps {
  currentCompany: Company;
  companies: Company[];
  onSelectCompany: (company: Company) => void;
  operatingMode: OperatingMode;
  onSelectOperatingMode: (mode: OperatingMode) => void;
  currentUserRole: UserRole;
  onSelectUserRole: (role: UserRole) => void;
  selectedCurrency: CurrencyCode;
  onSelectCurrency: (currency: CurrencyCode) => void;
  onOpenAiAssistant: () => void;
  onOpenDocIntelligence: () => void;
  tbDifference: number;
  onNavigateToTb: () => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentCompany,
  companies,
  onSelectCompany,
  operatingMode,
  onSelectOperatingMode,
  currentUserRole,
  onSelectUserRole,
  selectedCurrency,
  onSelectCurrency,
  onOpenAiAssistant,
  onOpenDocIntelligence,
  tbDifference,
  onNavigateToTb,
  searchTerm,
  onSearchChange,
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Entity Branding */}
          <div className="flex items-center space-x-3 shrink-0">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center font-bold text-white tracking-wider shadow-inner text-lg">
              ZE
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-base tracking-tight text-white">ZimEnterprise</span>
                <span className="text-xs px-2 py-0.5 rounded font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  FINANCIALS
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">Zimbabwe Statutory & IFRS Core</p>
            </div>
          </div>

          {/* Global Search */}
          <div className="hidden md:flex flex-1 max-w-md relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search accounts, journals, ZIMRA tax codes, employees, vouchers..."
              value={searchTerm}
              onChange={e => onSearchChange(e.target.value)}
              className="w-full bg-slate-800/80 border border-slate-700 rounded-md pl-9 pr-4 py-1.5 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
            />
          </div>

          {/* Quick TB Diagnostics Badge */}
          {tbDifference > 0.01 && (
            <button
              onClick={onNavigateToTb}
              className="hidden lg:flex items-center space-x-1.5 px-2.5 py-1 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs hover:bg-amber-500/30 transition-colors animate-pulse"
              title="Click to resolve Trial Balance discrepancy"
            >
              <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
              <span>TB Imbalance: ${tbDifference.toLocaleString()}</span>
            </button>
          )}

          {/* Control Bar: Mode, Company, Role, Currency, AI */}
          <div className="flex items-center space-x-2.5">
            {/* Operating Mode Selector */}
            <div className="relative">
              <select
                value={operatingMode}
                onChange={e => onSelectOperatingMode(e.target.value as OperatingMode)}
                className="bg-slate-800 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium cursor-pointer"
                title="Switch Operating Environment"
              >
                <option value="ENTERPRISE">🏢 Enterprise Mode</option>
                <option value="SME">🏬 SME Mode</option>
                <option value="SMALL_BUSINESS">🏪 Small Business</option>
                <option value="ACCOUNTING_FIRM">📑 Audit & Firm Portal</option>
              </select>
            </div>

            {/* Company Selector */}
            <div className="relative">
              <select
                value={currentCompany.id}
                onChange={e => {
                  const found = companies.find(c => c.id === e.target.value);
                  if (found) onSelectCompany(found);
                }}
                className="bg-slate-800 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium cursor-pointer max-w-[170px] truncate"
                title="Current Entity"
              >
                {companies.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.legalName}
                  </option>
                ))}
              </select>
            </div>

            {/* Currency Selector */}
            <div className="relative">
              <select
                value={selectedCurrency}
                onChange={e => onSelectCurrency(e.target.value as CurrencyCode)}
                className="bg-slate-800 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-semibold cursor-pointer"
                title="Reporting Currency"
              >
                <option value="USD">USD ($)</option>
                <option value="ZiG">ZiG (Gold)</option>
                <option value="ZAR">ZAR (R)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>

            {/* Role Persona Switcher */}
            <div className="relative hidden sm:block">
              <select
                value={currentUserRole}
                onChange={e => onSelectUserRole(e.target.value as UserRole)}
                className="bg-slate-800 border border-slate-700 rounded-md px-2.5 py-1.5 text-xs text-emerald-300 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium cursor-pointer"
                title="Simulate User Role Access"
              >
                <option value="CFO">👑 CFO (Full Auth)</option>
                <option value="FINANCE_MANAGER">💼 Finance Manager</option>
                <option value="FINANCIAL_ACCOUNTANT">📊 Financial Accountant</option>
                <option value="EXTERNAL_AUDITOR">🔍 External Auditor</option>
                <option value="TAX_ACCOUNTANT">📑 ZIMRA Tax Specialist</option>
                <option value="PAYROLL_ADMIN">👥 Payroll Administrator</option>
                <option value="INTERNAL_AUDITOR">🛡️ Internal Auditor</option>
                <option value="BOARD_VIEWER">📋 Board Director</option>
              </select>
            </div>

            {/* AI Assistant Quick Trigger */}
            <button
              onClick={onOpenAiAssistant}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-md bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
              title="Open AI Chartered Accountant & Tax Advisor"
            >
              <Sparkles className="h-3.5 w-3.5 animate-spin-slow" />
              <span className="hidden md:inline">AI Financial Copilot</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

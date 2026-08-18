import React from 'react';
import {
  LayoutDashboard,
  FileSpreadsheet,
  BookOpen,
  Receipt,
  Users,
  BarChart3,
  Landmark,
  ArrowLeftRight,
  Boxes,
  ShieldAlert,
  FileText,
  Sliders,
  ScanText,
  CheckSquare,
  AlertCircle,
  FolderSync,
} from 'lucide-react';
import { OperatingMode } from '../types';

export type ActiveTab =
  | 'dashboard'
  | 'trial-balance'
  | 'general-ledger'
  | 'tax-compliance'
  | 'payroll'
  | 'financial-statements'
  | 'banking'
  | 'ar-ap'
  | 'assets-inventory'
  | 'audit-module'
  | 'board-packs'
  | 'regulatory-rules'
  | 'doc-intelligence'
  | 'close-management'
  | 'anomalies';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  operatingMode: OperatingMode;
  tbDifference: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  operatingMode,
  tbDifference,
}) => {
  const isSmallBusiness = operatingMode === 'SMALL_BUSINESS';

  const navItems = [
    {
      id: 'dashboard' as ActiveTab,
      label: 'Executive Dashboard',
      icon: LayoutDashboard,
      badge: null,
      showAlways: true,
    },
    {
      id: 'trial-balance' as ActiveTab,
      label: 'Trial Balance Grid',
      icon: FileSpreadsheet,
      badge: tbDifference > 0.01 ? 'Unbalanced' : 'Balanced',
      badgeColor: tbDifference > 0.01 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800',
      showAlways: true,
      priority: true,
    },
    {
      id: 'general-ledger' as ActiveTab,
      label: 'General Ledger & Journals',
      icon: BookOpen,
      badge: null,
      showAlways: true,
    },
    {
      id: 'tax-compliance' as ActiveTab,
      label: 'ZIMRA Tax & Statutory',
      icon: Receipt,
      badge: 'Rev 5 / P2',
      badgeColor: 'bg-indigo-100 text-indigo-800',
      showAlways: true,
    },
    {
      id: 'payroll' as ActiveTab,
      label: 'Enterprise Payroll',
      icon: Users,
      badge: 'NSSA/ZIMDEF',
      badgeColor: 'bg-teal-100 text-teal-800',
      showAlways: true,
    },
    {
      id: 'financial-statements' as ActiveTab,
      label: 'IFRS Financial Statements',
      icon: BarChart3,
      badge: null,
      showAlways: true,
    },
    {
      id: 'banking' as ActiveTab,
      label: 'Banking & Auto-Reconciliation',
      icon: Landmark,
      badge: null,
      showAlways: true,
    },
    {
      id: 'ar-ap' as ActiveTab,
      label: 'Receivables & Payables (AR/AP)',
      icon: ArrowLeftRight,
      badge: 'ITF263 Check',
      badgeColor: 'bg-sky-100 text-sky-800',
      showAlways: true,
    },
    {
      id: 'assets-inventory' as ActiveTab,
      label: 'Fixed Assets & Inventory',
      icon: Boxes,
      badge: 'SIA 25%',
      badgeColor: 'bg-purple-100 text-purple-800',
      showAlways: !isSmallBusiness,
    },
    {
      id: 'audit-module' as ActiveTab,
      label: 'Audit & Assurance (ISA)',
      icon: ShieldAlert,
      badge: 'Lead Partner',
      badgeColor: 'bg-rose-100 text-rose-800',
      showAlways: !isSmallBusiness,
    },
    {
      id: 'board-packs' as ActiveTab,
      label: 'Board Pack Generator',
      icon: FileText,
      badge: '1-Click',
      badgeColor: 'bg-emerald-100 text-emerald-800',
      showAlways: !isSmallBusiness,
    },
    {
      id: 'regulatory-rules' as ActiveTab,
      label: 'Regulatory Rules Engine',
      icon: Sliders,
      badge: 'Configurable',
      badgeColor: 'bg-slate-200 text-slate-700',
      showAlways: true,
    },
    {
      id: 'doc-intelligence' as ActiveTab,
      label: 'Document Intelligence / OCR',
      icon: ScanText,
      badge: 'AI Smart',
      badgeColor: 'bg-amber-100 text-amber-800',
      showAlways: true,
    },
    {
      id: 'close-management' as ActiveTab,
      label: 'Month/Year-End Close',
      icon: CheckSquare,
      badge: null,
      showAlways: !isSmallBusiness,
    },
    {
      id: 'anomalies' as ActiveTab,
      label: 'Data Quality & Anomalies',
      icon: AlertCircle,
      badge: 'Active',
      badgeColor: 'bg-orange-100 text-orange-800',
      showAlways: !isSmallBusiness,
    },
  ];

  return (
    <aside className="w-64 bg-slate-900/95 border-r border-slate-800 shrink-0 min-h-[calc(100vh-4rem)] flex flex-col justify-between p-3 select-none">
      <div className="space-y-1">
        <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Core Financial Modules
        </div>

        {navItems
          .filter(item => item.showAlways)
          .map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all text-left cursor-pointer ${
                  isActive
                    ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 shadow-sm font-semibold'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                } ${item.priority && !isActive ? 'bg-slate-800/40 text-slate-200 border border-slate-700/60' : ''}`}
              >
                <div className="flex items-center space-x-2.5 truncate">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-emerald-400' : item.priority ? 'text-emerald-400' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold shrink-0 ml-1.5 ${item.badgeColor || 'bg-slate-700 text-slate-300'}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
      </div>

      {/* System Status Footer in Sidebar */}
      <div className="pt-4 mt-4 border-t border-slate-800 px-3 pb-2 text-[11px] text-slate-400">
        <div className="flex items-center justify-between mb-1">
          <span className="font-medium text-slate-300">Regulatory Rules:</span>
          <span className="text-emerald-400 font-semibold">2026.1 Active</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-medium text-slate-300">Audit Status:</span>
          <span className="text-emerald-400 font-semibold">ISA 315 Ready</span>
        </div>
      </div>
    </aside>
  );
};

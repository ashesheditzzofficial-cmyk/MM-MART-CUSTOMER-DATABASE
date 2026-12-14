import { FileSpreadsheet, Download, X, Users, UserCheck, UserMinus, Filter } from 'lucide-react';
import { AgeCategory, CustomerRecord, ExportScope } from '../types/customer';

interface ExportExcelModalProps {
  isOpen: boolean;
  allCustomers: CustomerRecord[];
  filteredCustomers: CustomerRecord[];
  hasActiveFilters: boolean;
  onClose: () => void;
  onExport: (scope: ExportScope) => void;
}

export function ExportExcelModal({
  isOpen,
  allCustomers,
  filteredCustomers,
  hasActiveFilters,
  onClose,
  onExport,
}: ExportExcelModalProps) {
  if (!isOpen) return null;

  const above18Count = allCustomers.filter(
    (c) => c.ageCategory === AgeCategory.ABOVE_18,
  ).length;
  const below18Count = allCustomers.filter(
    (c) => c.ageCategory === AgeCategory.BELOW_18,
  ).length;

  const options: {
    scope: ExportScope;
    title: string;
    description: string;
    count: number;
    icon: typeof Users;
    highlight?: boolean;
  }[] = [
    {
      scope: 'all',
      title: 'Export All Registered Customers',
      description: 'Complete MM Mart customer database with registration dates.',
      count: allCustomers.length,
      icon: Users,
      highlight: !hasActiveFilters,
    },
    {
      scope: 'above_18',
      title: 'Export Above 18 Years Only',
      description: 'Only customers categorized as Above 18 Years.',
      count: above18Count,
      icon: UserCheck,
    },
    {
      scope: 'below_18',
      title: 'Export Below 18 Years Only',
      description: 'Only customers categorized as Below 18 Years.',
      count: below18Count,
      icon: UserMinus,
    },
    {
      scope: 'filtered',
      title: 'Export Current Filtered / Searched Results',
      description: hasActiveFilters
        ? 'Exports only the records matching your active search or age filter.'
        : 'Exports the current directory view.',
      count: filteredCustomers.length,
      icon: Filter,
      highlight: hasActiveFilters,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1F17]/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-excel-title"
    >
      <div className="w-full max-w-lg bg-white border border-[#DCE5DF] rounded-xl shadow-lg overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#E2E8E4]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#F0FDF4] text-[#14532D] flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="export-excel-title"
                className="font-display text-lg font-bold text-[#0F1F17]"
              >
                Export to Excel (.xlsx)
              </h2>
              <p className="text-xs text-[#64746B]">
                Choose which customer records to download as an Excel spreadsheet.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export dialog"
            className="p-2 rounded-lg text-[#475A50] hover:bg-[#F1F5F2] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-3">
          {options.map((opt) => {
            const Icon = opt.icon;
            const isDisabled = opt.count === 0;
            return (
              <button
                key={opt.scope}
                type="button"
                disabled={isDisabled}
                onClick={() => {
                  onExport(opt.scope);
                  onClose();
                }}
                className={`w-full text-left p-4 rounded-xl border flex items-center justify-between gap-4 transition-colors ${
                  isDisabled
                    ? 'border-[#EEF2EF] bg-[#F8FAF9] opacity-60 cursor-not-allowed'
                    : opt.highlight
                      ? 'border-[#14532D] bg-[#F0FDF4]/60 hover:bg-[#F0FDF4] cursor-pointer'
                      : 'border-[#DCE5DF] bg-white hover:border-[#14532D] hover:bg-[#F8FAF9] cursor-pointer'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-white border border-[#E2E8E4] text-[#14532D] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#0F1F17]">
                      {opt.title}
                    </div>
                    <div className="text-xs text-[#475A50] mt-0.5">
                      {opt.description}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-mono font-semibold text-[#14532D] tabular-nums">
                    {opt.count} {opt.count === 1 ? 'record' : 'records'}
                  </span>
                  <Download className="w-4 h-4 text-[#14532D]" />
                </div>
              </button>
            );
          })}
        </div>

        <div className="px-6 py-3.5 bg-[#F8FAF9] border-t border-[#E2E8E4] text-xs text-[#64746B]">
          Columns included: Customer ID, Full Name, Contact Number, Complete Address, Age Category, and Registration Date.
        </div>
      </div>
    </div>
  );
}

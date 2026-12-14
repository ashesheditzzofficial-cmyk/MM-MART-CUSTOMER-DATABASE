import { Download, FileSpreadsheet, Users, UserCheck, UserMinus, Filter } from 'lucide-react';
import { AgeCategory, CustomerRecord, ExportScope } from '../types/customer';

interface ExportCenterViewProps {
  allCustomers: CustomerRecord[];
  filteredCustomers: CustomerRecord[];
  hasActiveFilters: boolean;
  onExport: (scope: ExportScope) => void;
}

export function ExportCenterView({
  allCustomers,
  filteredCustomers,
  hasActiveFilters,
  onExport,
}: ExportCenterViewProps) {
  const above18Count = allCustomers.filter(
    (c) => c.ageCategory === AgeCategory.ABOVE_18,
  ).length;
  const below18Count = allCustomers.filter(
    (c) => c.ageCategory === AgeCategory.BELOW_18,
  ).length;

  const cards: {
    scope: ExportScope;
    title: string;
    subtitle: string;
    count: number;
    icon: typeof Users;
    buttonLabel: string;
  }[] = [
    {
      scope: 'all',
      title: 'All Registered Customers',
      subtitle: 'Download the complete MM Mart customer database as an Excel (.xlsx) workbook.',
      count: allCustomers.length,
      icon: Users,
      buttonLabel: 'Download All (.xlsx)',
    },
    {
      scope: 'above_18',
      title: 'Customers Above 18 Years',
      subtitle: 'Export only registered customers in the Above 18 Years category.',
      count: above18Count,
      icon: UserCheck,
      buttonLabel: 'Download Above 18 (.xlsx)',
    },
    {
      scope: 'below_18',
      title: 'Customers Below 18 Years',
      subtitle: 'Export only registered customers in the Below 18 Years category.',
      count: below18Count,
      icon: UserMinus,
      buttonLabel: 'Download Below 18 (.xlsx)',
    },
    {
      scope: 'filtered',
      title: 'Current Filtered / Searched Results',
      subtitle: hasActiveFilters
        ? 'Export only the records currently matching your directory search or filter.'
        : 'Matches your active directory view (currently showing all records).',
      count: filteredCustomers.length,
      icon: Filter,
      buttonLabel: 'Download Filtered (.xlsx)',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E2E8E4] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-lg bg-[#F0FDF4] text-[#14532D] flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F1F17]">
              Excel Export Center
            </h2>
            <p className="text-sm text-[#475A50] mt-0.5">
              Generate real Excel (.xlsx) spreadsheets containing customer names, mobile numbers,
              complete addresses, age categories, and registration dates.
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={allCustomers.length === 0}
          onClick={() => onExport('all')}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          Export All Customers
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          const disabled = card.count === 0;
          return (
            <div
              key={card.scope}
              className="bg-white border border-[#E2E8E4] rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="w-9 h-9 rounded-lg bg-[#F0FDF4] text-[#14532D] flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="font-mono text-sm font-semibold text-[#0F1F17] tabular-nums">
                    {card.count.toLocaleString()} {card.count === 1 ? 'customer' : 'customers'}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-[#0F1F17]">
                  {card.title}
                </h3>
                <p className="text-sm text-[#475A50] mt-1 leading-relaxed">
                  {card.subtitle}
                </p>
              </div>

              <button
                type="button"
                disabled={disabled}
                onClick={() => onExport(card.scope)}
                className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-[#14532D] bg-[#F0FDF4] border border-[#BBF7D0] hover:bg-[#DCFCE7] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                {card.buttonLabel}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

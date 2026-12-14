import { Users, UserCheck, UserMinus, Clock } from 'lucide-react';
import { AgeCategory, AgeFilter } from '../types/customer';

interface DashboardStatsProps {
  totalCount: number;
  above18Count: number;
  below18Count: number;
  recent7DaysCount: number;
  activeFilter: AgeFilter;
  onSelectFilter: (filter: AgeFilter) => void;
  loading: boolean;
}

export function DashboardStats({
  totalCount,
  above18Count,
  below18Count,
  recent7DaysCount,
  activeFilter,
  onSelectFilter,
  loading,
}: DashboardStatsProps) {
  const abovePct = totalCount > 0 ? Math.round((above18Count / totalCount) * 100) : 0;
  const belowPct = totalCount > 0 ? Math.round((below18Count / totalCount) * 100) : 0;

  return (
    <section aria-label="Customer Summary Metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {/* Total Registered Customers */}
      <button
        type="button"
        onClick={() => onSelectFilter('all')}
        className={`text-left p-5 rounded-xl border bg-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] ${
          activeFilter === 'all'
            ? 'border-[#14532D] ring-1 ring-[#14532D]/15'
            : 'border-[#E2E8E4] hover:border-[#B6C8BD]'
        }`}
      >
        <div className="flex items-center justify-between gap-3 mb-3">
          <span className="text-sm font-medium text-[#475A50]">Total Customers</span>
          <div className="w-9 h-9 rounded-lg bg-[#F0FDF4] text-[#14532D] flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </div>
        </div>
        <div className="font-display text-3xl font-bold text-[#0F1F17] tabular-nums mb-1">
          {loading ? '—' : totalCount.toLocaleString()}
        </div>
        <p className="text-xs text-[#64746B]">
          All registered shop records
        </p>
      </button>

      {/* Above 18 Years */}
      <button
        type="button"
        onClick={() => onSelectFilter(AgeCategory.ABOVE_18)}
        className={`text-left p-5 rounded-xl border bg-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] ${
          activeFilter === AgeCategory.ABOVE_18
            ? 'border-[#14532D] ring-1 ring-[#14532D]/15'
            : 'border-[#E2E8E4] hover:border-[#B6C8BD]'
        }`}
      >
        <div className="flex items-center justify-between gap-3 mb-3">
          <span className="text-sm font-medium text-[#475A50]">Above 18 Years</span>
          <div className="w-9 h-9 rounded-lg bg-[#F0FDF4] text-[#15803D] flex items-center justify-center shrink-0">
            <UserCheck className="w-4 h-4" />
          </div>
        </div>
        <div className="font-display text-3xl font-bold text-[#0F1F17] tabular-nums mb-1">
          {loading ? '—' : above18Count.toLocaleString()}
        </div>
        <p className="text-xs text-[#64746B] tabular-nums">
          {abovePct}% of registered customers
        </p>
      </button>

      {/* Below 18 Years */}
      <button
        type="button"
        onClick={() => onSelectFilter(AgeCategory.BELOW_18)}
        className={`text-left p-5 rounded-xl border bg-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] ${
          activeFilter === AgeCategory.BELOW_18
            ? 'border-[#14532D] ring-1 ring-[#14532D]/15'
            : 'border-[#E2E8E4] hover:border-[#B6C8BD]'
        }`}
      >
        <div className="flex items-center justify-between gap-3 mb-3">
          <span className="text-sm font-medium text-[#475A50]">Below 18 Years</span>
          <div className="w-9 h-9 rounded-lg bg-[#F5F7F5] text-[#355242] flex items-center justify-center shrink-0">
            <UserMinus className="w-4 h-4" />
          </div>
        </div>
        <div className="font-display text-3xl font-bold text-[#0F1F17] tabular-nums mb-1">
          {loading ? '—' : below18Count.toLocaleString()}
        </div>
        <p className="text-xs text-[#64746B] tabular-nums">
          {belowPct}% of registered customers
        </p>
      </button>

      {/* Recently Added (Last 7 Days) */}
      <div className="p-5 rounded-xl border border-[#E2E8E4] bg-white">
        <div className="flex items-center justify-between gap-3 mb-3">
          <span className="text-sm font-medium text-[#475A50]">Added Last 7 Days</span>
          <div className="w-9 h-9 rounded-lg bg-[#F0FDF4] text-[#14532D] flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </div>
        </div>
        <div className="font-display text-3xl font-bold text-[#0F1F17] tabular-nums mb-1">
          {loading ? '—' : recent7DaysCount.toLocaleString()}
        </div>
        <p className="text-xs text-[#64746B]">
          New registrations this week
        </p>
      </div>
    </section>
  );
}

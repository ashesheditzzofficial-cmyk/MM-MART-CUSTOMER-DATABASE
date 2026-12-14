import { ArrowRight } from 'lucide-react';
import { formatAgeCategoryLabel, formatDisplayDate } from '../lib/validation';
import { CustomerRecord } from '../types/customer';

interface RecentlyAddedSectionProps {
  customers: CustomerRecord[];
  loading: boolean;
  onSelectCustomer: (customer: CustomerRecord) => void;
  onViewAll: () => void;
}

export function RecentlyAddedSection({
  customers,
  loading,
  onSelectCustomer,
  onViewAll,
}: RecentlyAddedSectionProps) {
  const recent = customers.slice(0, 5);

  return (
    <section
      aria-label="Recently Added Customers"
      className="bg-white border border-[#E2E8E4] rounded-xl overflow-hidden"
    >
      <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#E2E8E4]">
        <div>
          <h2 className="font-display text-base font-bold text-[#0F1F17]">
            Recently Added Customers
          </h2>
          <p className="text-xs text-[#64746B]">
            Latest registrations in the MM Mart directory
          </p>
        </div>
        {customers.length > 0 && (
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D] hover:text-[#166534] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            View full directory
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {loading ? (
        <div className="divide-y divide-[#EEF2EF]">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="px-5 py-3.5 flex items-center justify-between animate-pulse">
              <div className="h-4 bg-[#E9EFEA] rounded w-40" />
              <div className="h-3 bg-[#F1F5F2] rounded w-24" />
            </div>
          ))}
        </div>
      ) : recent.length === 0 ? (
        <div className="px-5 py-6 text-sm text-[#64746B]">
          No recent customer registrations yet. Click &ldquo;Add Customer&rdquo; to register your first customer.
        </div>
      ) : (
        <div className="divide-y divide-[#EEF2EF]">
          {recent.map((customer) => (
            <button
              key={customer.id}
              type="button"
              onClick={() => onSelectCustomer(customer)}
              className="w-full text-left px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#F7FAF8] transition-colors cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-sm font-medium text-[#0F1F17] truncate">
                  {customer.fullName}
                </div>
                <div className="flex items-center gap-2 text-xs text-[#475A50] mt-0.5">
                  <span className="font-mono tabular-nums">{customer.contactNumber}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatAgeCategoryLabel(customer.ageCategory)}</span>
                </div>
              </div>
              <span className="text-xs font-mono text-[#64746B] tabular-nums shrink-0">
                {formatDisplayDate(customer.createdAt)}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

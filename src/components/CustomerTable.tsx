import { Eye, Pencil, Trash2, UserPlus, SearchX } from 'lucide-react';
import { formatAgeCategoryLabel, formatDisplayDate } from '../lib/validation';
import { AgeCategory, CustomerRecord } from '../types/customer';

interface CustomerTableProps {
  customers: CustomerRecord[];
  totalDatabaseCount: number;
  loading: boolean;
  hasActiveFilters: boolean;
  onView: (customer: CustomerRecord) => void;
  onEdit: (customer: CustomerRecord) => void;
  onDelete: (customer: CustomerRecord) => void;
  onAddNew: () => void;
  onClearFilters: () => void;
}

export function CustomerTable({
  customers,
  totalDatabaseCount,
  loading,
  hasActiveFilters,
  onView,
  onEdit,
  onDelete,
  onAddNew,
  onClearFilters,
}: CustomerTableProps) {
  if (loading) {
    return (
      <div className="bg-white border border-[#E2E8E4] rounded-xl overflow-hidden">
        <div className="divide-y divide-[#EEF2EF]">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="px-6 py-4 flex items-center justify-between gap-4 animate-pulse">
              <div className="space-y-2 flex-1">
                <div className="h-4 bg-[#E9EFEA] rounded w-44" />
                <div className="h-3 bg-[#F1F5F2] rounded w-64" />
              </div>
              <div className="h-4 bg-[#E9EFEA] rounded w-28" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (totalDatabaseCount === 0) {
    return (
      <div className="bg-white border border-[#E2E8E4] rounded-xl p-10 text-center">
        <div className="w-12 h-12 rounded-xl bg-[#F0FDF4] text-[#14532D] flex items-center justify-center mx-auto mb-4">
          <UserPlus className="w-6 h-6" />
        </div>
        <h3 className="font-display text-lg font-bold text-[#0F1F17] mb-1.5">
          No Customers Registered Yet
        </h3>
        <p className="text-sm text-[#475A50] max-w-md mx-auto mb-6">
          Start building your MM Mart customer directory by registering your first customer.
          Records are stored permanently and can be exported to Excel anytime.
        </p>
        <button
          type="button"
          onClick={onAddNew}
          className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          Register First Customer
        </button>
      </div>
    );
  }

  if (customers.length === 0) {
    return (
      <div className="bg-white border border-[#E2E8E4] rounded-xl p-10 text-center">
        <div className="w-12 h-12 rounded-xl bg-[#F5F7F5] text-[#475A50] flex items-center justify-center mx-auto mb-4">
          <SearchX className="w-6 h-6" />
        </div>
        <h3 className="font-display text-lg font-bold text-[#0F1F17] mb-1.5">
          No Matching Customers Found
        </h3>
        <p className="text-sm text-[#475A50] max-w-md mx-auto mb-6">
          No customer records matched your current search or age category filter.
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#14532D] bg-[#F0FDF4] border border-[#BBF7D0] hover:bg-[#DCFCE7] rounded-lg transition-colors cursor-pointer"
          >
            Clear Search & Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#E2E8E4] rounded-xl overflow-hidden">
      {/* Desktop / Tablet Data Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E2E8E4] bg-[#F8FAF9] text-xs font-semibold text-[#475A50]">
              <th className="py-3.5 px-5">Customer Name</th>
              <th className="py-3.5 px-4">Contact Number</th>
              <th className="py-3.5 px-4">Complete Address</th>
              <th className="py-3.5 px-4">Age Category</th>
              <th className="py-3.5 px-4">Registered</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF2EF] text-sm">
            {customers.map((customer) => (
              <tr
                key={customer.id}
                onClick={() => onView(customer)}
                className="hover:bg-[#F7FAF8] transition-colors cursor-pointer group"
              >
                <td className="py-3.5 px-5 font-medium text-[#0F1F17] whitespace-nowrap">
                  {customer.fullName}
                </td>
                <td className="py-3.5 px-4 font-mono text-xs text-[#23382C] tabular-nums whitespace-nowrap">
                  {customer.contactNumber}
                </td>
                <td className="py-3.5 px-4 text-[#475A50] max-w-[260px]">
                  <div className="truncate" title={customer.address}>
                    {customer.address}
                  </div>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span
                    className={`text-xs font-medium ${
                      customer.ageCategory === AgeCategory.ABOVE_18
                        ? 'text-[#14532D]'
                        : 'text-[#475A50]'
                    }`}
                  >
                    {formatAgeCategoryLabel(customer.ageCategory)}
                  </span>
                </td>
                <td className="py-3.5 px-4 font-mono text-xs text-[#64746B] tabular-nums whitespace-nowrap">
                  {formatDisplayDate(customer.createdAt)}
                </td>
                <td
                  className="py-3.5 px-5 text-right whitespace-nowrap"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="inline-flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onView(customer)}
                      title="View details"
                      aria-label={`View details for ${customer.fullName}`}
                      className="p-2 rounded-lg text-[#475A50] hover:text-[#14532D] hover:bg-[#F0FDF4] transition-colors cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(customer)}
                      title="Edit customer"
                      aria-label={`Edit ${customer.fullName}`}
                      className="p-2 rounded-lg text-[#475A50] hover:text-[#14532D] hover:bg-[#F0FDF4] transition-colors cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(customer)}
                      title="Delete customer"
                      aria-label={`Delete ${customer.fullName}`}
                      className="p-2 rounded-lg text-[#64746B] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden divide-y divide-[#EEF2EF]">
        {customers.map((customer) => (
          <div key={customer.id} className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() => onView(customer)}
                  className="text-left font-semibold text-[#0F1F17] hover:text-[#14532D] truncate block w-full cursor-pointer"
                >
                  {customer.fullName}
                </button>
                <div className="flex items-center gap-2 text-xs text-[#475A50] mt-1">
                  <span className="font-mono tabular-nums">{customer.contactNumber}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      customer.ageCategory === AgeCategory.ABOVE_18
                        ? 'font-medium text-[#14532D]'
                        : 'text-[#475A50]'
                    }
                  >
                    {formatAgeCategoryLabel(customer.ageCategory)}
                  </span>
                </div>
              </div>
              <span className="text-xs font-mono text-[#64746B] tabular-nums shrink-0">
                {formatDisplayDate(customer.createdAt)}
              </span>
            </div>

            <p className="text-xs text-[#475A50] line-clamp-2 leading-relaxed">
              {customer.address}
            </p>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onView(customer)}
                className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0F1F17] border border-[#DCE5DF] hover:bg-[#F8FAF9] rounded-lg transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                View
              </button>
              <button
                type="button"
                onClick={() => onEdit(customer)}
                className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#14532D] border border-[#DCE5DF] hover:bg-[#F0FDF4] rounded-lg transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(customer)}
                className="min-h-[40px] inline-flex items-center justify-center px-3 py-1.5 text-xs font-medium text-[#B91C1C] border border-[#FECACA] hover:bg-[#FEF2F2] rounded-lg transition-colors cursor-pointer"
                aria-label={`Delete ${customer.fullName}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

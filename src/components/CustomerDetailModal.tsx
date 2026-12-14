import { useState } from 'react';
import { X, Phone, MapPin, Calendar, Pencil, Trash2, Copy, Check, User } from 'lucide-react';
import { formatAgeCategoryLabel, formatDisplayDateTime } from '../lib/validation';
import { AgeCategory, CustomerRecord } from '../types/customer';

interface CustomerDetailModalProps {
  customer: CustomerRecord | null;
  onClose: () => void;
  onEdit: (customer: CustomerRecord) => void;
  onDelete: (customer: CustomerRecord) => void;
}

export function CustomerDetailModal({
  customer,
  onClose,
  onEdit,
  onDelete,
}: CustomerDetailModalProps) {
  const [copiedField, setCopiedField] = useState<'phone' | 'address' | null>(null);

  if (!customer) return null;

  const handleCopy = async (text: string, field: 'phone' | 'address') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1F17]/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-detail-title"
    >
      <div className="w-full max-w-lg bg-white border border-[#DCE5DF] rounded-xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#E2E8E4]">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-lg bg-[#F0FDF4] text-[#14532D] flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="customer-detail-title"
                className="font-display text-lg font-bold text-[#0F1F17] truncate"
              >
                {customer.fullName}
              </h2>
              <div className="flex items-center gap-2 text-xs text-[#475A50] mt-1">
                <span
                  className={
                    customer.ageCategory === AgeCategory.ABOVE_18
                      ? 'font-medium text-[#14532D]'
                      : 'font-medium text-[#355242]'
                  }
                >
                  {formatAgeCategoryLabel(customer.ageCategory)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-[#64746B] truncate">{customer.id}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="p-2 rounded-lg text-[#475A50] hover:bg-[#F1F5F2] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Details Body */}
        <div className="p-6 space-y-5">
          {/* Contact Number */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EEF2EF]">
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#14532D] mt-0.5 shrink-0" />
              <div>
                <div className="text-xs font-medium text-[#64746B]">Contact Number</div>
                <div className="text-sm font-mono font-medium text-[#0F1F17] tabular-nums mt-0.5">
                  {customer.contactNumber}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(customer.contactNumber, 'phone')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#14532D] border border-[#DCE5DF] hover:bg-[#F0FDF4] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copiedField === 'phone' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copiedField === 'phone' ? 'Copied' : 'Copy'}
            </button>
          </div>

          {/* Complete Address */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EEF2EF]">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#14532D] mt-0.5 shrink-0" />
              <div>
                <div className="text-xs font-medium text-[#64746B]">Complete Address</div>
                <p className="text-sm text-[#0F1F17] leading-relaxed mt-0.5 whitespace-pre-line">
                  {customer.address}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(customer.address, 'address')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#14532D] border border-[#DCE5DF] hover:bg-[#F0FDF4] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copiedField === 'address' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copiedField === 'address' ? 'Copied' : 'Copy'}
            </button>
          </div>

          {/* Timestamps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-2.5">
              <Calendar className="w-4 h-4 text-[#64746B] mt-0.5 shrink-0" />
              <div>
                <div className="text-xs font-medium text-[#64746B]">Registration Date</div>
                <div className="text-xs font-mono text-[#0F1F17] tabular-nums mt-0.5">
                  {formatDisplayDateTime(customer.createdAt)}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Calendar className="w-4 h-4 text-[#64746B] mt-0.5 shrink-0" />
              <div>
                <div className="text-xs font-medium text-[#64746B]">Last Updated</div>
                <div className="text-xs font-mono text-[#0F1F17] tabular-nums mt-0.5">
                  {formatDisplayDateTime(customer.updatedAt)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 bg-[#F8FAF9] border-t border-[#E2E8E4]">
          <button
            type="button"
            onClick={() => {
              onClose();
              onDelete(customer);
            }}
            className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#B91C1C] bg-white border border-[#FECACA] hover:bg-[#FEF2F2] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-4 h-4" />
            Delete Record
          </button>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-4 py-2 text-sm font-medium text-[#355242] bg-white border border-[#CBD5CE] hover:bg-[#F1F5F2] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(customer);
              }}
              className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Pencil className="w-4 h-4" />
              Edit Customer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

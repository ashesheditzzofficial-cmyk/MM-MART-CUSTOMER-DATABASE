import { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { CustomerRecord } from '../types/customer';

interface DeleteConfirmModalProps {
  customer: CustomerRecord | null;
  onClose: () => void;
  onConfirm: (customer: CustomerRecord) => Promise<void>;
}

export function DeleteConfirmModal({
  customer,
  onClose,
  onConfirm,
}: DeleteConfirmModalProps) {
  const [deleting, setDeleting] = useState(false);

  if (!customer) return null;

  const handleConfirm = async () => {
    setDeleting(true);
    try {
      await onConfirm(customer);
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1F17]/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-confirm-title"
    >
      <div className="w-full max-w-md bg-white border border-[#DCE5DF] rounded-xl shadow-lg overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#E2E8E4]">
          <div className="flex items-center gap-2.5 text-[#B91C1C]">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <h2 id="delete-confirm-title" className="font-display text-base font-bold text-[#0F1F17]">
              Confirm Customer Deletion
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            aria-label="Close dialog"
            className="p-1.5 rounded-lg text-[#475A50] hover:bg-[#F1F5F2] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          <p className="text-sm text-[#475A50] leading-relaxed mb-4">
            Are you sure you want to permanently remove this customer record from the MM Mart
            database? This action cannot be undone.
          </p>
          <div className="p-3.5 rounded-lg bg-[#F8FAF9] border border-[#E2E8E4] space-y-1">
            <div className="text-sm font-semibold text-[#0F1F17]">{customer.fullName}</div>
            <div className="text-xs font-mono text-[#475A50] tabular-nums">
              {customer.contactNumber}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-[#F8FAF9] border-t border-[#E2E8E4]">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="min-h-[40px] px-4 py-2 text-sm font-medium text-[#355242] bg-white border border-[#CBD5CE] hover:bg-[#F1F5F2] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={deleting}
            className="min-h-[40px] px-4 py-2 text-sm font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {deleting ? 'Deleting...' : 'Delete Permanently'}
          </button>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { X, AlertCircle, Check } from 'lucide-react';
import {
  normalizePhoneNumber,
  validateCustomerInput,
  type CustomerValidationErrors,
} from '../lib/validation';
import {
  AgeCategory,
  CustomerFormInput,
  CustomerRecord,
  VALIDATION_BOUNDS,
} from '../types/customer';

interface CustomerFormModalProps {
  isOpen: boolean;
  editingCustomer: CustomerRecord | null;
  existingCustomers: CustomerRecord[];
  onClose: () => void;
  onSubmit: (input: CustomerFormInput, editingCustomer: CustomerRecord | null) => Promise<void>;
}

export function CustomerFormModal({
  isOpen,
  editingCustomer,
  existingCustomers,
  onClose,
  onSubmit,
}: CustomerFormModalProps) {
  const [fullName, setFullName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [address, setAddress] = useState('');
  const [ageCategory, setAgeCategory] = useState<AgeCategory | ''>('');
  const [errors, setErrors] = useState<CustomerValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingCustomer) {
      setFullName(editingCustomer.fullName);
      setContactNumber(editingCustomer.contactNumber);
      setAddress(editingCustomer.address);
      setAgeCategory(editingCustomer.ageCategory);
    } else {
      setFullName('');
      setContactNumber('');
      setAddress('');
      setAgeCategory('');
    }
    setErrors({});
    setSubmitError(null);
    setSaving(false);
  }, [isOpen, editingCustomer]);

  const duplicateMatch = useMemo(() => {
    const norm = normalizePhoneNumber(contactNumber);
    if (norm.length < VALIDATION_BOUNDS.normalizedPhone.minLength) return null;
    return (
      existingCustomers.find(
        (c) => c.normalizedPhone === norm && c.id !== editingCustomer?.id,
      ) ?? null
    );
  }, [contactNumber, existingCustomers, editingCustomer]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const formInput: CustomerFormInput = {
      fullName,
      contactNumber,
      address,
      ageCategory,
    };

    const validation = validateCustomerInput(formInput);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    if (duplicateMatch) {
      setErrors({
        contactNumber: `This mobile number is already registered to ${duplicateMatch.fullName}.`,
      });
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      await onSubmit(formInput, editingCustomer);
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save customer record.';
      if (msg.startsWith('DUPLICATE_PHONE:')) {
        setErrors({ contactNumber: msg.replace('DUPLICATE_PHONE:', '').trim() });
      } else {
        setSubmitError(msg);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1F17]/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-form-title"
    >
      <div className="w-full max-w-xl bg-white border border-[#DCE5DF] rounded-xl shadow-lg overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#E2E8E4]">
          <div>
            <h2
              id="customer-form-title"
              className="font-display text-lg font-bold text-[#0F1F17]"
            >
              {editingCustomer ? 'Edit Customer Record' : 'Register New Customer'}
            </h2>
            <p className="text-xs text-[#64746B] mt-0.5">
              All fields marked with * are required. Duplicate mobile numbers are blocked.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close form"
            className="p-2 rounded-lg text-[#475A50] hover:bg-[#F1F5F2] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {submitError && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] flex items-start gap-2.5 text-sm text-[#991B1B]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          {/* 1. Customer Full Name */}
          <div>
            <label
              htmlFor="customer-full-name"
              className="block text-sm font-medium text-[#0F1F17] mb-1.5"
            >
              Customer Full Name <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="customer-full-name"
              type="text"
              required
              maxLength={VALIDATION_BOUNDS.fullName.maxLength}
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
              }}
              placeholder="e.g., Rajesh Kumar"
              className={`w-full min-h-[44px] px-3.5 py-2.5 text-sm text-[#0F1F17] bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-[#14532D]/20 ${
                errors.fullName
                  ? 'border-[#DC2626] focus:border-[#DC2626]'
                  : 'border-[#CBD5CE] focus:border-[#14532D]'
              }`}
            />
            {errors.fullName && (
              <p className="mt-1.5 text-xs text-[#B91C1C]">{errors.fullName}</p>
            )}
          </div>

          {/* 2. Contact Number */}
          <div>
            <label
              htmlFor="customer-contact-number"
              className="block text-sm font-medium text-[#0F1F17] mb-1.5"
            >
              Contact Number <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="customer-contact-number"
              type="tel"
              required
              maxLength={VALIDATION_BOUNDS.contactNumber.maxLength}
              value={contactNumber}
              onChange={(e) => {
                setContactNumber(e.target.value);
                if (errors.contactNumber) {
                  setErrors((prev) => ({ ...prev, contactNumber: undefined }));
                }
              }}
              placeholder="e.g., 9876543210"
              className={`w-full min-h-[44px] px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0F1F17] bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-[#14532D]/20 ${
                errors.contactNumber || duplicateMatch
                  ? 'border-[#DC2626] focus:border-[#DC2626]'
                  : 'border-[#CBD5CE] focus:border-[#14532D]'
              }`}
            />
            {duplicateMatch && !errors.contactNumber && (
              <p className="mt-1.5 text-xs text-[#B91C1C] flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                Already registered to {duplicateMatch.fullName}. Duplicate mobile numbers are not allowed.
              </p>
            )}
            {errors.contactNumber && (
              <p className="mt-1.5 text-xs text-[#B91C1C]">{errors.contactNumber}</p>
            )}
          </div>

          {/* 3. Complete Address */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="customer-address"
                className="block text-sm font-medium text-[#0F1F17]"
              >
                Complete Address <span className="text-[#B91C1C]">*</span>
              </label>
              <span className="text-xs text-[#64746B] tabular-nums">
                {address.length}/{VALIDATION_BOUNDS.address.maxLength}
              </span>
            </div>
            <textarea
              id="customer-address"
              required
              rows={3}
              maxLength={VALIDATION_BOUNDS.address.maxLength}
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                if (errors.address) setErrors((prev) => ({ ...prev, address: undefined }));
              }}
              placeholder="House/Flat No., Street, Landmark, City, PIN Code"
              className={`w-full px-3.5 py-2.5 text-sm text-[#0F1F17] bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-[#14532D]/20 resize-y ${
                errors.address
                  ? 'border-[#DC2626] focus:border-[#DC2626]'
                  : 'border-[#CBD5CE] focus:border-[#14532D]'
              }`}
            />
            {errors.address && (
              <p className="mt-1.5 text-xs text-[#B91C1C]">{errors.address}</p>
            )}
          </div>

          {/* 4. Age Category (Mutually Exclusive Radio Cards) */}
          <fieldset>
            <legend className="block text-sm font-medium text-[#0F1F17] mb-2">
              Age Category <span className="text-[#B91C1C]">*</span>
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`relative flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                  ageCategory === AgeCategory.ABOVE_18
                    ? 'border-[#14532D] bg-[#F0FDF4]'
                    : 'border-[#CBD5CE] bg-white hover:border-[#94A89B]'
                }`}
              >
                <input
                  type="radio"
                  name="ageCategory"
                  value={AgeCategory.ABOVE_18}
                  checked={ageCategory === AgeCategory.ABOVE_18}
                  onChange={() => {
                    setAgeCategory(AgeCategory.ABOVE_18);
                    if (errors.ageCategory) {
                      setErrors((prev) => ({ ...prev, ageCategory: undefined }));
                    }
                  }}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                    ageCategory === AgeCategory.ABOVE_18
                      ? 'border-[#14532D] bg-[#14532D] text-white'
                      : 'border-[#94A89B] bg-white'
                  }`}
                >
                  {ageCategory === AgeCategory.ABOVE_18 && <Check className="w-3 h-3" />}
                </span>
                <div>
                  <span className="block text-sm font-semibold text-[#0F1F17]">
                    Above 18 Years
                  </span>
                  <span className="block text-xs text-[#475A50] mt-0.5">
                    Adult customer (18+ years)
                  </span>
                </div>
              </label>

              <label
                className={`relative flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                  ageCategory === AgeCategory.BELOW_18
                    ? 'border-[#14532D] bg-[#F0FDF4]'
                    : 'border-[#CBD5CE] bg-white hover:border-[#94A89B]'
                }`}
              >
                <input
                  type="radio"
                  name="ageCategory"
                  value={AgeCategory.BELOW_18}
                  checked={ageCategory === AgeCategory.BELOW_18}
                  onChange={() => {
                    setAgeCategory(AgeCategory.BELOW_18);
                    if (errors.ageCategory) {
                      setErrors((prev) => ({ ...prev, ageCategory: undefined }));
                    }
                  }}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                    ageCategory === AgeCategory.BELOW_18
                      ? 'border-[#14532D] bg-[#14532D] text-white'
                      : 'border-[#94A89B] bg-white'
                  }`}
                >
                  {ageCategory === AgeCategory.BELOW_18 && <Check className="w-3 h-3" />}
                </span>
                <div>
                  <span className="block text-sm font-semibold text-[#0F1F17]">
                    Below 18 Years
                  </span>
                  <span className="block text-xs text-[#475A50] mt-0.5">
                    Minor customer (under 18)
                  </span>
                </div>
              </label>
            </div>
            {errors.ageCategory && (
              <p className="mt-1.5 text-xs text-[#B91C1C]">{errors.ageCategory}</p>
            )}
          </fieldset>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2E8E4]">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="min-h-[42px] px-4 py-2 text-sm font-medium text-[#355242] bg-white border border-[#CBD5CE] hover:bg-[#F1F5F2] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || Boolean(duplicateMatch)}
              className="min-h-[42px] px-5 py-2 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {saving
                ? editingCustomer
                  ? 'Saving Changes...'
                  : 'Registering...'
                : editingCustomer
                  ? 'Save Changes'
                  : 'Register Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

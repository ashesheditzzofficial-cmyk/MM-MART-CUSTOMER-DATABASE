import { AgeCategory, CustomerFormInput, VALIDATION_BOUNDS } from '../types/customer';

export interface CustomerValidationErrors {
  fullName?: string;
  contactNumber?: string;
  address?: string;
  ageCategory?: string;
}

export function normalizePhoneNumber(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function sanitizeCustomerInput(input: CustomerFormInput): {
  fullName: string;
  contactNumber: string;
  normalizedPhone: string;
  address: string;
  ageCategory: AgeCategory | '';
} {
  return {
    fullName: input.fullName.trim().replace(/\s+/g, ' '),
    contactNumber: input.contactNumber.trim(),
    normalizedPhone: normalizePhoneNumber(input.contactNumber),
    address: input.address.trim(),
    ageCategory: input.ageCategory,
  };
}

export function validateCustomerInput(input: CustomerFormInput): {
  isValid: boolean;
  errors: CustomerValidationErrors;
  sanitized: ReturnType<typeof sanitizeCustomerInput>;
} {
  const sanitized = sanitizeCustomerInput(input);
  const errors: CustomerValidationErrors = {};

  if (
    sanitized.fullName.length < VALIDATION_BOUNDS.fullName.minLength ||
    sanitized.fullName.length > VALIDATION_BOUNDS.fullName.maxLength
  ) {
    errors.fullName = `Full name must be between ${VALIDATION_BOUNDS.fullName.minLength} and ${VALIDATION_BOUNDS.fullName.maxLength} characters.`;
  }

  if (!sanitized.contactNumber) {
    errors.contactNumber = 'Contact number is required.';
  } else if (!VALIDATION_BOUNDS.contactNumber.pattern.test(sanitized.contactNumber)) {
    errors.contactNumber = 'Contact number can only include digits, spaces, +, -, and parentheses.';
  } else if (
    sanitized.normalizedPhone.length < VALIDATION_BOUNDS.normalizedPhone.minLength ||
    sanitized.normalizedPhone.length > VALIDATION_BOUNDS.normalizedPhone.maxLength
  ) {
    errors.contactNumber = `Phone number must contain between ${VALIDATION_BOUNDS.normalizedPhone.minLength} and ${VALIDATION_BOUNDS.normalizedPhone.maxLength} digits.`;
  }

  if (
    sanitized.address.length < VALIDATION_BOUNDS.address.minLength ||
    sanitized.address.length > VALIDATION_BOUNDS.address.maxLength
  ) {
    errors.address = `Complete address must be between ${VALIDATION_BOUNDS.address.minLength} and ${VALIDATION_BOUNDS.address.maxLength} characters.`;
  }

  if (
    sanitized.ageCategory !== AgeCategory.ABOVE_18 &&
    sanitized.ageCategory !== AgeCategory.BELOW_18
  ) {
    errors.ageCategory = 'Please select an age category (Above 18 Years or Below 18 Years).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized,
  };
}

export function formatAgeCategoryLabel(category: AgeCategory): string {
  return category === AgeCategory.ABOVE_18 ? 'Above 18 Years' : 'Below 18 Years';
}

export function formatDisplayDate(date: Date | null): string {
  if (!date) return 'Pending...';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDisplayDateTime(date: Date | null): string {
  if (!date) return 'Pending...';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export enum AgeCategory {
  ABOVE_18 = 'above_18',
  BELOW_18 = 'below_18',
}

export type AgeFilter = 'all' | AgeCategory;

export type SortOption = 'newest' | 'oldest' | 'name_asc' | 'name_desc';

export type ExportScope = 'all' | 'above_18' | 'below_18' | 'filtered';

export type ActiveTab = 'overview' | 'customers' | 'export' | 'admins';

/**
 * Validation constants synchronized verbatim with firebase-blueprint.json and firestore.rules
 */
export const VALIDATION_BOUNDS = {
  fullName: {
    minLength: 2,
    maxLength: 100,
  },
  contactNumber: {
    minLength: 7,
    maxLength: 20,
    pattern: /^[0-9+\-\s()]{7,20}$/,
  },
  normalizedPhone: {
    minLength: 7,
    maxLength: 15,
    pattern: /^[0-9]{7,15}$/,
  },
  address: {
    minLength: 5,
    maxLength: 400,
  },
  id: {
    minLength: 1,
    maxLength: 128,
    pattern: /^[a-zA-Z0-9_\-]+$/,
  },
  adminDisplayName: {
    minLength: 2,
    maxLength: 80,
  },
  adminEmail: {
    minLength: 5,
    maxLength: 120,
  },
} as const;

export interface CustomerRecord {
  id: string;
  fullName: string;
  contactNumber: string;
  normalizedPhone: string;
  address: string;
  ageCategory: AgeCategory;
  createdAt: Date | null;
  updatedAt: Date | null;
  createdBy: string;
  updatedBy: string;
}

export interface CustomerFormInput {
  fullName: string;
  contactNumber: string;
  address: string;
  ageCategory: AgeCategory | '';
}

export interface AdminRecord {
  uid: string;
  displayName: string;
  email: string;
  role: 'admin';
  addedAt: Date | null;
  addedBy: string;
}

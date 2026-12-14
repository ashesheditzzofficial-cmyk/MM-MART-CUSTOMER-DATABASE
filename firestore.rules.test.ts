/**
 * Security Rules Verification Suite (Dirty Dozen Scenarios)
 * Documents expected PERMISSION_DENIED assertions against firestore.rules.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  expected: 'PERMISSION_DENIED';
  reason: string;
}

export const DIRTY_DOZEN_CASES: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Customer Read',
    operation: 'get',
    path: '/customers/cust_1',
    expected: 'PERMISSION_DENIED',
    reason: 'request.auth is null; global safety net and isAdmin() reject.',
  },
  {
    id: 2,
    name: 'Non-Admin Signed-In List Customers',
    operation: 'list',
    path: '/customers',
    expected: 'PERMISSION_DENIED',
    reason: 'User is not master admin and has no /admins/{uid} doc.',
  },
  {
    id: 3,
    name: 'Unverified Email Admin Spoof',
    operation: 'create',
    path: '/customers/cust_1',
    expected: 'PERMISSION_DENIED',
    reason: 'request.auth.token.email_verified != true.',
  },
  {
    id: 4,
    name: 'Shadow Field Injection on Create',
    operation: 'create',
    path: '/customers/cust_1',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidCustomer rejects unknown keys via keys().hasOnly(...).',
  },
  {
    id: 5,
    name: 'Forged createdAt Timestamp',
    operation: 'create',
    path: '/customers/cust_1',
    expected: 'PERMISSION_DENIED',
    reason: 'incoming().createdAt != request.time.',
  },
  {
    id: 6,
    name: 'Invalid Age Category Enum',
    operation: 'create',
    path: '/customers/cust_1',
    expected: 'PERMISSION_DENIED',
    reason: "ageCategory must be strictly 'above_18' or 'below_18'.",
  },
  {
    id: 7,
    name: 'Customer Create Without Atomic Phone Index',
    operation: 'create',
    path: '/customers/cust_1',
    expected: 'PERMISSION_DENIED',
    reason: 'existsAfter(/phone_index/{normalizedPhone}) is false.',
  },
  {
    id: 8,
    name: 'Duplicate Phone Index Overwrite',
    operation: 'update',
    path: '/phone_index/9876543210',
    expected: 'PERMISSION_DENIED',
    reason: 'phone_index has allow update: if false.',
  },
  {
    id: 9,
    name: 'Immutable createdBy Modification',
    operation: 'update',
    path: '/customers/cust_1',
    expected: 'PERMISSION_DENIED',
    reason: 'incoming().createdBy != existing().createdBy and affectedKeys check blocks it.',
  },
  {
    id: 10,
    name: 'Oversized Address String (> 400 chars)',
    operation: 'create',
    path: '/customers/cust_1',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidCustomer enforces address.size() <= 400.',
  },
  {
    id: 11,
    name: 'Path Variable ID Poisoning',
    operation: 'create',
    path: '/customers/bad$doc!id',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidId(customerId) enforces ^[a-zA-Z0-9_\\-]+$.',
  },
  {
    id: 12,
    name: 'Self-Assigned Admin Escalation',
    operation: 'create',
    path: '/admins/attacker_uid',
    expected: 'PERMISSION_DENIED',
    reason: 'Only isMasterAdmin() may create documents in /admins.',
  },
];

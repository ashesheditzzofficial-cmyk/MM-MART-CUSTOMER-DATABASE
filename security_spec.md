# Security Specification — MM Mart Customer Management System

## 1. Data Invariants
1. **Admin-Only PII Access**: Customer names, phone numbers, and complete addresses in `/customers/{customerId}` and `/phone_index/{normalizedPhone}` are never readable, listable, or writable by unauthenticated users or unverified/non-admin accounts.
2. **Verified Email Requirement**: Every administrator must have `request.auth != null && request.auth.token.email_verified == true`.
3. **Atomic Duplicate Prevention**: Every `/customers/{customerId}` record must have a matching `/phone_index/{normalizedPhone}` document referencing `customerId`, enforced atomically via `existsAfter` / `getAfter` and `allow update: if false` on `/phone_index`.
4. **Immutable Provenance**: `createdAt` and `createdBy` on `/customers`, as well as `uid` and `addedAt` on `/admins`, cannot be modified after creation.
5. **Strict Server Timestamps**: `createdAt`, `updatedAt`, and `addedAt` must equal `request.time`.
6. **Strict Schema & Bounds**: All strings have explicit min/max lengths, IDs match `^[a-zA-Z0-9_\\-]+$`, `ageCategory` is strictly `'above_18'` or `'below_18'`, and extra/ghost fields are rejected via `hasOnly`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Read**: `get(/customers/cust_1)` with `auth: null`.
2. **Non-Admin Signed-In List**: `list(/customers)` with `auth: { uid: 'random_user', token: { email: 'stranger@gmail.com', email_verified: true } }`.
3. **Unverified Master Admin Spoof**: `create(/customers/cust_1)` with `auth: { uid: 'spoof', token: { email: 'ashesheditzzofficial@gmail.com', email_verified: false } }`.
4. **Shadow/Ghost Field Injection**: `create(/customers/cust_1)` by valid admin including extra key `{ isVip: true }`.
5. **Client Timestamp Forgery**: `create(/customers/cust_1)` with `createdAt: Timestamp(2020-01-01)` instead of `request.time`.
6. **Invalid Age Category**: `create(/customers/cust_1)` with `ageCategory: 'senior_citizen'`.
7. **Orphan Customer Without Phone Index**: `create(/customers/cust_1)` without an atomic write to `/phone_index/{normalizedPhone}`.
8. **Duplicate Phone Overwrite Attempt**: `update(/phone_index/9876543210)` attempting to reassign an existing phone number to a different `customerId`.
9. **Immutable `createdBy` Tampering**: `update(/customers/cust_1)` trying to change `createdBy` or `createdAt`.
10. **Oversized Address Payload (DoW Guard)**: `create(/customers/cust_1)` with a 2,000-character `address` string.
11. **ID Poisoning**: `create(/customers/invalid$id)` with characters outside `^[a-zA-Z0-9_\\-]+$`.
12. **Privilege Escalation**: Non-master admin attempting `create(/admins/attacker_uid)` to grant themselves admin rights.

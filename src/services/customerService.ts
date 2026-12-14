import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, MASTER_ADMIN_EMAIL, OperationType } from '../lib/firebase';
import { validateCustomerInput } from '../lib/validation';
import {
  AdminRecord,
  AgeCategory,
  CustomerFormInput,
  CustomerRecord,
  VALIDATION_BOUNDS,
} from '../types/customer';

function parseTimestamp(val: unknown): Date | null {
  if (val instanceof Timestamp) {
    return val.toDate();
  }
  return null;
}

function generateCustomerId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `cust_${crypto.randomUUID().replace(/-/g, '').slice(0, 20)}`;
  }
  return `cust_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export async function verifyAdminAccess(user: User): Promise<{
  isAdmin: boolean;
  isMasterAdmin: boolean;
}> {
  if (!user.emailVerified) {
    return { isAdmin: false, isMasterAdmin: false };
  }
  if (user.email?.toLowerCase() === MASTER_ADMIN_EMAIL.toLowerCase()) {
    return { isAdmin: true, isMasterAdmin: true };
  }
  const adminPath = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return { isAdmin: snap.exists(), isMasterAdmin: false };
  } catch {
    // Non-admins get permission-denied if admins doc doesn't exist when checking; treat as unauthorized
    console.warn(`Admin verification check returned unauthorized for ${adminPath}`);
    return { isAdmin: false, isMasterAdmin: false };
  }
}

export function subscribeToCustomers(
  onData: (customers: CustomerRecord[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const path = 'customers';
  const customersQuery = query(
    collection(db, path),
    orderBy('createdAt', 'desc'),
    limit(1000),
  );

  return onSnapshot(
    customersQuery,
    (snapshot) => {
      const records: CustomerRecord[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          fullName: String(data.fullName ?? ''),
          contactNumber: String(data.contactNumber ?? ''),
          normalizedPhone: String(data.normalizedPhone ?? ''),
          address: String(data.address ?? ''),
          ageCategory:
            data.ageCategory === AgeCategory.BELOW_18
              ? AgeCategory.BELOW_18
              : AgeCategory.ABOVE_18,
          createdAt: parseTimestamp(data.createdAt),
          updatedAt: parseTimestamp(data.updatedAt),
          createdBy: String(data.createdBy ?? ''),
          updatedBy: String(data.updatedBy ?? ''),
        };
      });
      onData(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function findDuplicateCustomerByPhone(
  normalizedPhone: string,
  excludeCustomerId?: string,
): Promise<{ exists: boolean; conflictingCustomerId?: string }> {
  if (!VALIDATION_BOUNDS.normalizedPhone.pattern.test(normalizedPhone)) {
    return { exists: false };
  }
  const path = `phone_index/${normalizedPhone}`;
  try {
    const snap = await getDoc(doc(db, 'phone_index', normalizedPhone));
    if (!snap.exists()) {
      return { exists: false };
    }
    const data = snap.data();
    const ownerId = String(data.customerId ?? '');
    if (excludeCustomerId && ownerId === excludeCustomerId) {
      return { exists: false };
    }
    return { exists: true, conflictingCustomerId: ownerId };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createCustomer(
  input: CustomerFormInput,
  adminUid: string,
): Promise<string> {
  const { isValid, errors, sanitized } = validateCustomerInput(input);
  if (!isValid || !sanitized.ageCategory) {
    const firstError = Object.values(errors)[0] ?? 'Invalid customer details provided.';
    throw new Error(firstError);
  }

  const duplicate = await findDuplicateCustomerByPhone(sanitized.normalizedPhone);
  if (duplicate.exists) {
    throw new Error(
      `DUPLICATE_PHONE: A customer with contact number "${sanitized.contactNumber}" is already registered.`,
    );
  }

  const customerId = generateCustomerId();
  const batch = writeBatch(db);
  const customerRef = doc(db, 'customers', customerId);
  const phoneIndexRef = doc(db, 'phone_index', sanitized.normalizedPhone);

  batch.set(customerRef, {
    fullName: sanitized.fullName,
    contactNumber: sanitized.contactNumber,
    normalizedPhone: sanitized.normalizedPhone,
    address: sanitized.address,
    ageCategory: sanitized.ageCategory,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    createdBy: adminUid,
    updatedBy: adminUid,
  });

  batch.set(phoneIndexRef, {
    customerId,
    createdAt: serverTimestamp(),
    createdBy: adminUid,
  });

  try {
    await batch.commit();
    return customerId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `customers/${customerId}`);
  }
}

export async function updateCustomer(
  existingCustomer: CustomerRecord,
  input: CustomerFormInput,
  adminUid: string,
): Promise<void> {
  const { isValid, errors, sanitized } = validateCustomerInput(input);
  if (!isValid || !sanitized.ageCategory) {
    const firstError = Object.values(errors)[0] ?? 'Invalid customer details provided.';
    throw new Error(firstError);
  }

  const phoneChanged = sanitized.normalizedPhone !== existingCustomer.normalizedPhone;

  if (phoneChanged) {
    const duplicate = await findDuplicateCustomerByPhone(
      sanitized.normalizedPhone,
      existingCustomer.id,
    );
    if (duplicate.exists) {
      throw new Error(
        `DUPLICATE_PHONE: Another customer is already registered with contact number "${sanitized.contactNumber}".`,
      );
    }
  }

  const batch = writeBatch(db);
  const customerRef = doc(db, 'customers', existingCustomer.id);

  if (phoneChanged) {
    const oldPhoneRef = doc(db, 'phone_index', existingCustomer.normalizedPhone);
    const newPhoneRef = doc(db, 'phone_index', sanitized.normalizedPhone);
    batch.delete(oldPhoneRef);
    batch.set(newPhoneRef, {
      customerId: existingCustomer.id,
      createdAt: serverTimestamp(),
      createdBy: adminUid,
    });
    batch.update(customerRef, {
      fullName: sanitized.fullName,
      contactNumber: sanitized.contactNumber,
      normalizedPhone: sanitized.normalizedPhone,
      address: sanitized.address,
      ageCategory: sanitized.ageCategory,
      updatedAt: serverTimestamp(),
      updatedBy: adminUid,
    });
  } else {
    batch.update(customerRef, {
      fullName: sanitized.fullName,
      contactNumber: sanitized.contactNumber,
      address: sanitized.address,
      ageCategory: sanitized.ageCategory,
      updatedAt: serverTimestamp(),
      updatedBy: adminUid,
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `customers/${existingCustomer.id}`);
  }
}

export async function deleteCustomer(customer: CustomerRecord): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'customers', customer.id));
  if (customer.normalizedPhone) {
    batch.delete(doc(db, 'phone_index', customer.normalizedPhone));
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `customers/${customer.id}`);
  }
}

export async function listAuthorizedAdmins(): Promise<AdminRecord[]> {
  const path = 'admins';
  try {
    const q = query(collection(db, path), orderBy('addedAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid ?? d.id),
        displayName: String(data.displayName ?? ''),
        email: String(data.email ?? ''),
        role: 'admin',
        addedAt: parseTimestamp(data.addedAt),
        addedBy: String(data.addedBy ?? ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function grantAdminAccess(
  targetUid: string,
  displayName: string,
  email: string,
  masterAdminUid: string,
): Promise<void> {
  const cleanUid = targetUid.trim();
  const cleanName = displayName.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (!VALIDATION_BOUNDS.id.pattern.test(cleanUid)) {
    throw new Error('User ID must contain only letters, numbers, hyphens, or underscores.');
  }
  if (
    cleanName.length < VALIDATION_BOUNDS.adminDisplayName.minLength ||
    cleanName.length > VALIDATION_BOUNDS.adminDisplayName.maxLength
  ) {
    throw new Error('Display name must be between 2 and 80 characters.');
  }
  if (
    cleanEmail.length < VALIDATION_BOUNDS.adminEmail.minLength ||
    cleanEmail.length > VALIDATION_BOUNDS.adminEmail.maxLength ||
    !cleanEmail.includes('@')
  ) {
    throw new Error('Please enter a valid email address.');
  }

  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      displayName: cleanName,
      email: cleanEmail,
      role: 'admin',
      addedAt: serverTimestamp(),
      addedBy: masterAdminUid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function revokeAdminAccess(targetUid: string): Promise<void> {
  const path = `admins/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'admins', targetUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

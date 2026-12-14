import { formatAgeCategoryLabel } from '../lib/validation';
import { CustomerRecord } from '../types/customer';

function formatExcelDate(date: Date | null): string {
  if (!date) return '';
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export async function exportCustomersToExcel(
  customers: CustomerRecord[],
  scopeSlug: string,
): Promise<{ filename: string; count: number }> {
  if (customers.length === 0) {
    throw new Error('No customer records match the selected export filter.');
  }

  const XLSX = await import('xlsx');

  const rows = customers.map((customer, index) => ({
    'S.No': index + 1,
    'Customer ID': customer.id,
    'Customer Full Name': customer.fullName,
    'Contact Number': customer.contactNumber,
    'Complete Address': customer.address,
    'Age Category': formatAgeCategoryLabel(customer.ageCategory),
    'Registration Date': formatExcelDate(customer.createdAt),
    'Last Updated': formatExcelDate(customer.updatedAt),
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);

  worksheet['!cols'] = [
    { wch: 6 },
    { wch: 24 },
    { wch: 28 },
    { wch: 18 },
    { wch: 46 },
    { wch: 18 },
    { wch: 22 },
    { wch: 22 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'MM Mart Customers');

  const today = new Date().toISOString().slice(0, 10);
  const safeScope = scopeSlug.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
  const filename = `MM_Mart_Customers_${safeScope}_${today}.xlsx`;

  XLSX.writeFile(workbook, filename);

  return { filename, count: customers.length };
}

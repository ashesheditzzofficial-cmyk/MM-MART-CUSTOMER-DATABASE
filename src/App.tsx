import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import {
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { AccessDeniedScreen } from './components/AccessDeniedScreen';
import { AdminAccessView } from './components/AdminAccessView';
import { CustomerDetailModal } from './components/CustomerDetailModal';
import { CustomerFormModal } from './components/CustomerFormModal';
import { CustomerTable } from './components/CustomerTable';
import { DashboardStats } from './components/DashboardStats';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExportCenterView } from './components/ExportCenterView';
import { ExportExcelModal } from './components/ExportExcelModal';
import { LoginScreen } from './components/LoginScreen';
import { MMMartLogo } from './components/MMMartLogo';
import { RecentlyAddedSection } from './components/RecentlyAddedSection';
import { Toast, type ToastMessage } from './components/Toast';
import { auth, firebaseInitError } from './lib/firebase';
import { normalizePhoneNumber } from './lib/validation';
import {
  createCustomer,
  deleteCustomer,
  subscribeToCustomers,
  updateCustomer,
  verifyAdminAccess,
} from './services/customerService';
import { exportCustomersToExcel } from './services/excelExport';
import {
  ActiveTab,
  AgeCategory,
  AgeFilter,
  CustomerFormInput,
  CustomerRecord,
  ExportScope,
  SortOption,
} from './types/customer';

function DashboardApp() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [adminStatus, setAdminStatus] = useState<{
    checking: boolean;
    isAdmin: boolean;
    isMasterAdmin: boolean;
  }>({
    checking: true,
    isAdmin: false,
    isMasterAdmin: false,
  });

  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [customersLoading, setCustomersLoading] = useState(true);
  const [customersError, setCustomersError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [ageFilter, setAgeFilter] = useState<AgeFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const [formOpen, setFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerRecord | null>(null);
  const [viewingCustomer, setViewingCustomer] = useState<CustomerRecord | null>(null);
  const [deletingCustomer, setDeletingCustomer] = useState<CustomerRecord | null>(null);
  const [exportModalOpen, setExportModalOpen] = useState(false);

  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = (type: 'success' | 'error', message: string) => {
    const id = `${Date.now()}`;
    setToast({ id, type, message });
    window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 4500);
  };

  // 1. Auth Readiness Gate (with error & timeout safety so page never hangs blank)
  useEffect(() => {
    if (firebaseInitError || !auth) {
      setAuthReady(true);
      setAdminStatus({ checking: false, isAdmin: false, isMasterAdmin: false });
      setCustomersLoading(false);
      return;
    }

    const fallbackTimer = window.setTimeout(() => {
      setAuthReady(true);
    }, 3000);

    const unsubscribe = onAuthStateChanged(
      auth,
      async (nextUser) => {
        window.clearTimeout(fallbackTimer);
        setUser(nextUser);
        setAuthReady(true);

        if (!nextUser) {
          setAdminStatus({ checking: false, isAdmin: false, isMasterAdmin: false });
          setCustomers([]);
          setCustomersLoading(false);
          return;
        }

        setAdminStatus({ checking: true, isAdmin: false, isMasterAdmin: false });
        try {
          const access = await verifyAdminAccess(nextUser);
          setAdminStatus({
            checking: false,
            isAdmin: access.isAdmin,
            isMasterAdmin: access.isMasterAdmin,
          });
        } catch {
          setAdminStatus({ checking: false, isAdmin: false, isMasterAdmin: false });
        }
      },
      () => {
        window.clearTimeout(fallbackTimer);
        setAuthReady(true);
        setAdminStatus({ checking: false, isAdmin: false, isMasterAdmin: false });
        setCustomersLoading(false);
      },
    );

    return () => {
      window.clearTimeout(fallbackTimer);
      unsubscribe();
    };
  }, []);

  // 2. Live Firestore Subscription (gated strictly on verified admin auth)
  useEffect(() => {
    if (!authReady || !user || !adminStatus.isAdmin) {
      return;
    }

    setCustomersLoading(true);
    setCustomersError(null);

    const unsubscribe = subscribeToCustomers(
      (records) => {
        setCustomers(records);
        setCustomersLoading(false);
      },
      (err) => {
        setCustomersLoading(false);
        setCustomersError(err.message);
      },
    );

    return unsubscribe;
  }, [authReady, user?.uid, adminStatus.isAdmin]);

  // 3. Derived Metrics & Filtered Results
  const stats = useMemo(() => {
    const now = Date.now();
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    let above18 = 0;
    let below18 = 0;
    let recent7Days = 0;

    for (const c of customers) {
      if (c.ageCategory === AgeCategory.ABOVE_18) above18 += 1;
      else below18 += 1;
      if (c.createdAt && now - c.createdAt.getTime() <= sevenDaysMs) {
        recent7Days += 1;
      }
    }

    return {
      total: customers.length,
      above18,
      below18,
      recent7Days,
    };
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    const queryDigits = normalizePhoneNumber(searchQuery);

    const list = customers.filter((c) => {
      if (ageFilter !== 'all' && c.ageCategory !== ageFilter) {
        return false;
      }
      if (!trimmed) return true;

      const nameMatch = c.fullName.toLowerCase().includes(trimmed);
      const formattedPhoneMatch = c.contactNumber.toLowerCase().includes(trimmed);
      const digitPhoneMatch =
        queryDigits.length > 0 && c.normalizedPhone.includes(queryDigits);

      return nameMatch || formattedPhoneMatch || digitPhoneMatch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name_asc') {
        return a.fullName.localeCompare(b.fullName);
      }
      if (sortBy === 'name_desc') {
        return b.fullName.localeCompare(a.fullName);
      }
      const timeA = a.createdAt?.getTime() ?? 0;
      const timeB = b.createdAt?.getTime() ?? 0;
      return sortBy === 'oldest' ? timeA - timeB : timeB - timeA;
    });
  }, [customers, searchQuery, ageFilter, sortBy]);

  const hasActiveFilters = searchQuery.trim().length > 0 || ageFilter !== 'all';

  // 4. Handlers
  const handleOpenAddModal = () => {
    setEditingCustomer(null);
    setFormOpen(true);
  };

  const handleOpenEditModal = (customer: CustomerRecord) => {
    setEditingCustomer(customer);
    setFormOpen(true);
  };

  const handleSaveCustomer = async (
    input: CustomerFormInput,
    existing: CustomerRecord | null,
  ) => {
    if (!user) return;
    if (existing) {
      await updateCustomer(existing, input, user.uid);
      showToast('success', `Updated customer record for ${input.fullName.trim()}.`);
    } else {
      await createCustomer(input, user.uid);
      showToast('success', `Registered ${input.fullName.trim()} in MM Mart database.`);
    }
  };

  const handleDeleteCustomer = async (customer: CustomerRecord) => {
    try {
      await deleteCustomer(customer);
      showToast('success', `Deleted customer record for ${customer.fullName}.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to delete customer.';
      showToast('error', msg);
      throw err;
    }
  };

  const handleExport = async (scope: ExportScope) => {
    try {
      let dataset: CustomerRecord[] = customers;
      let slug = 'all';

      if (scope === 'above_18') {
        dataset = customers.filter((c) => c.ageCategory === AgeCategory.ABOVE_18);
        slug = 'above_18_years';
      } else if (scope === 'below_18') {
        dataset = customers.filter((c) => c.ageCategory === AgeCategory.BELOW_18);
        slug = 'below_18_years';
      } else if (scope === 'filtered') {
        dataset = filteredCustomers;
        slug = hasActiveFilters ? 'filtered_results' : 'directory_view';
      }

      const result = await exportCustomersToExcel(dataset, slug);
      showToast(
        'success',
        `Downloaded ${result.filename} (${result.count} ${result.count === 1 ? 'record' : 'records'}).`,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to export Excel file.';
      showToast('error', msg);
    }
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setAgeFilter('all');
  };

  if (firebaseInitError) {
    return (
      <div className="min-h-screen bg-[#F8FAF9] flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white border border-[#DCE5DF] rounded-xl p-8 space-y-3">
          <MMMartLogo />
          <h1 className="font-display text-lg font-bold text-[#0F1F17]">
            Firebase Configuration Required
          </h1>
          <p className="text-sm text-[#475A50] leading-relaxed">{firebaseInitError}</p>
        </div>
      </div>
    );
  }

  // Loading Gate
  if (!authReady || (user && adminStatus.checking)) {
    return (
      <div className="min-h-screen bg-[#F8FAF9] flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <MMMartLogo compact />
          <p className="text-sm text-[#475A50]">Loading MM Mart Customer Portal...</p>
        </div>
      </div>
    );
  }

  // Unauthenticated Gate
  if (!user) {
    return <LoginScreen />;
  }

  // Non-Admin Gate
  if (!adminStatus.isAdmin) {
    return <AccessDeniedScreen user={user} />;
  }

  // Surface critical Firestore permission errors to ErrorBoundary
  if (customersError) {
    throw new Error(customersError);
  }

  const navItems: { id: ActiveTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'customers', label: 'Customer Directory', icon: Users },
    { id: 'export', label: 'Excel Export', icon: FileSpreadsheet },
    ...(adminStatus.isMasterAdmin
      ? [{ id: 'admins' as const, label: 'Admin Access', icon: ShieldCheck }]
      : []),
  ];

  const pageTitles: Record<ActiveTab, string> = {
    overview: 'Dashboard Overview',
    customers: 'Customer Directory',
    export: 'Excel Export Center',
    admins: 'Authorized Administrators',
  };

  return (
    <div className="min-h-screen bg-[#F8FAF9] text-[#0F1F17] flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0F1F17]/40 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-[#E2E8E4] flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="h-16 px-6 flex items-center justify-between border-b border-[#E2E8E4]">
            <MMMartLogo />
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation menu"
              className="lg:hidden p-1.5 rounded-lg text-[#475A50] hover:bg-[#F1F5F2] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav aria-label="Primary Sidebar" className="p-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full min-h-[42px] flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#14532D] text-white'
                      : 'text-[#355242] hover:bg-[#F0FDF4] hover:text-[#14532D]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Admin Profile & Sign Out */}
        <div className="p-4 border-t border-[#E2E8E4] space-y-3">
          <div className="px-2">
            <div className="text-sm font-semibold text-[#0F1F17] truncate">
              {user.displayName ?? 'MM Mart Admin'}
            </div>
            <div className="text-xs text-[#64746B] truncate">{user.email}</div>
            <div className="text-xs font-medium text-[#14532D] mt-0.5">
              {adminStatus.isMasterAdmin ? 'Master Administrator' : 'Shop Administrator'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 px-3.5 py-2 text-sm font-medium text-[#355242] bg-[#F8FAF9] border border-[#DCE5DF] hover:bg-[#F1F5F2] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E2E8E4] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-[#355242] hover:bg-[#F1F5F2] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-bold text-[#0F1F17] truncate">
                {pageTitles[activeTab]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setExportModalOpen(true)}
              disabled={customers.length === 0}
              className="min-h-[40px] inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-[#14532D] bg-[#F0FDF4] border border-[#BBF7D0] hover:bg-[#DCFCE7] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">EXPORT TO EXCEL</span>
              <span className="sm:hidden">Export</span>
            </button>

            <button
              type="button"
              onClick={handleOpenAddModal}
              className="min-h-[40px] inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <UserPlus className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Add New Customer</span>
              <span className="sm:hidden">Add</span>
            </button>
          </div>
        </header>

        {/* Workspace Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto space-y-6">
          {activeTab === 'overview' && (
            <>
              <DashboardStats
                totalCount={stats.total}
                above18Count={stats.above18}
                below18Count={stats.below18}
                recent7DaysCount={stats.recent7Days}
                activeFilter={ageFilter}
                onSelectFilter={(nextFilter) => setAgeFilter(nextFilter)}
                loading={customersLoading}
              />

              <RecentlyAddedSection
                customers={customers}
                loading={customersLoading}
                onSelectCustomer={(c) => setViewingCustomer(c)}
                onViewAll={() => setActiveTab('customers')}
              />
            </>
          )}

          {(activeTab === 'overview' || activeTab === 'customers') && (
            <section aria-label="Customer Directory Controls and Table" className="space-y-4">
              {/* Search, Age Filter & Sort Toolbar */}
              <div className="bg-white border border-[#E2E8E4] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                {/* Search by Name or Mobile Number */}
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[#64746B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by customer name or mobile number..."
                    aria-label="Search customers by name or mobile number"
                    className="w-full min-h-[42px] pl-10 pr-9 py-2 text-sm text-[#0F1F17] bg-[#F8FAF9] border border-[#DCE5DF] rounded-lg focus:outline-none focus:bg-white focus:border-[#14532D]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="p-1 rounded text-[#64746B] hover:text-[#0F1F17] absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Segmented Age Filter + Sort */}
                <div className="flex flex-wrap items-center gap-3">
                  <div
                    role="group"
                    aria-label="Filter by age category"
                    className="inline-flex items-center p-1 bg-[#F1F5F2] rounded-lg"
                  >
                    <button
                      type="button"
                      onClick={() => setAgeFilter('all')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        ageFilter === 'all'
                          ? 'bg-white text-[#0F1F17] shadow-xs'
                          : 'text-[#475A50] hover:text-[#0F1F17]'
                      }`}
                    >
                      All ({stats.total})
                    </button>
                    <button
                      type="button"
                      onClick={() => setAgeFilter(AgeCategory.ABOVE_18)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        ageFilter === AgeCategory.ABOVE_18
                          ? 'bg-white text-[#14532D] shadow-xs'
                          : 'text-[#475A50] hover:text-[#0F1F17]'
                      }`}
                    >
                      Above 18 ({stats.above18})
                    </button>
                    <button
                      type="button"
                      onClick={() => setAgeFilter(AgeCategory.BELOW_18)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        ageFilter === AgeCategory.BELOW_18
                          ? 'bg-white text-[#14532D] shadow-xs'
                          : 'text-[#475A50] hover:text-[#0F1F17]'
                      }`}
                    >
                      Below 18 ({stats.below18})
                    </button>
                  </div>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    aria-label="Sort customers"
                    className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-[#0F1F17] bg-white border border-[#DCE5DF] rounded-lg focus:outline-none focus:border-[#14532D] cursor-pointer"
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="name_asc">Name A–Z</option>
                    <option value="name_desc">Name Z–A</option>
                  </select>
                </div>
              </div>

              {/* Result count line */}
              <div className="flex items-center justify-between gap-4 px-1 text-xs text-[#64746B]">
                <span className="tabular-nums">
                  Showing {filteredCustomers.length} of {customers.length} registered{' '}
                  {customers.length === 1 ? 'customer' : 'customers'}
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="font-medium text-[#14532D] hover:underline cursor-pointer"
                  >
                    Reset filters
                  </button>
                )}
              </div>

              <CustomerTable
                customers={filteredCustomers}
                totalDatabaseCount={customers.length}
                loading={customersLoading}
                hasActiveFilters={hasActiveFilters}
                onView={(c) => setViewingCustomer(c)}
                onEdit={handleOpenEditModal}
                onDelete={(c) => setDeletingCustomer(c)}
                onAddNew={handleOpenAddModal}
                onClearFilters={handleClearFilters}
              />
            </section>
          )}

          {activeTab === 'export' && (
            <ExportCenterView
              allCustomers={customers}
              filteredCustomers={filteredCustomers}
              hasActiveFilters={hasActiveFilters}
              onExport={handleExport}
            />
          )}

          {activeTab === 'admins' && adminStatus.isMasterAdmin && (
            <AdminAccessView
              currentUserUid={user.uid}
              onNotify={showToast}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <CustomerFormModal
        isOpen={formOpen}
        editingCustomer={editingCustomer}
        existingCustomers={customers}
        onClose={() => {
          setFormOpen(false);
          setEditingCustomer(null);
        }}
        onSubmit={handleSaveCustomer}
      />

      <CustomerDetailModal
        customer={viewingCustomer}
        onClose={() => setViewingCustomer(null)}
        onEdit={handleOpenEditModal}
        onDelete={(c) => setDeletingCustomer(c)}
      />

      <DeleteConfirmModal
        customer={deletingCustomer}
        onClose={() => setDeletingCustomer(null)}
        onConfirm={handleDeleteCustomer}
      />

      <ExportExcelModal
        isOpen={exportModalOpen}
        allCustomers={customers}
        filteredCustomers={filteredCustomers}
        hasActiveFilters={hasActiveFilters}
        onClose={() => setExportModalOpen(false)}
        onExport={handleExport}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <DashboardApp />
    </ErrorBoundary>
  );
}

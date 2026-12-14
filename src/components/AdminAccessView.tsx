import { useEffect, useState, type FormEvent } from 'react';
import { ShieldCheck, UserPlus, Trash2, AlertCircle } from 'lucide-react';
import { MASTER_ADMIN_EMAIL } from '../lib/firebase';
import { formatDisplayDate } from '../lib/validation';
import {
  grantAdminAccess,
  listAuthorizedAdmins,
  revokeAdminAccess,
} from '../services/customerService';
import { AdminRecord } from '../types/customer';

interface AdminAccessViewProps {
  currentUserUid: string;
  onNotify: (type: 'success' | 'error', message: string) => void;
}

export function AdminAccessView({ currentUserUid, onNotify }: AdminAccessViewProps) {
  const [admins, setAdmins] = useState<AdminRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [uid, setUid] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAdmins = async () => {
    setLoading(true);
    try {
      const list = await listAuthorizedAdmins();
      setAdmins(list);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to load authorized admins.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAdmins();
  }, []);

  const handleGrant = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await grantAdminAccess(uid, displayName, email, currentUserUid);
      onNotify('success', `Administrator access granted to ${displayName.trim()}.`);
      setUid('');
      setDisplayName('');
      setEmail('');
      await loadAdmins();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to grant admin access.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevoke = async (record: AdminRecord) => {
    try {
      await revokeAdminAccess(record.uid);
      onNotify('success', `Revoked admin access for ${record.displayName}.`);
      setAdmins((prev) => prev.filter((a) => a.uid !== record.uid));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to revoke admin access.';
      onNotify('error', msg);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E2E8E4] rounded-xl p-6">
        <div className="flex items-start gap-3.5 mb-5">
          <div className="w-10 h-10 rounded-lg bg-[#F0FDF4] text-[#14532D] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F1F17]">
              Authorized Shop Administrators
            </h2>
            <p className="text-sm text-[#475A50] mt-0.5">
              Master Administrator: <span className="font-medium text-[#0F1F17]">{MASTER_ADMIN_EMAIL}</span>.
              Add staff Google User IDs (UIDs) below to allow additional employees to manage MM Mart customers.
            </p>
          </div>
        </div>

        <form onSubmit={handleGrant} className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-[#EEF2EF]">
          <div>
            <label htmlFor="staff-uid" className="block text-xs font-medium text-[#0F1F17] mb-1.5">
              Staff Firebase UID
            </label>
            <input
              id="staff-uid"
              type="text"
              required
              value={uid}
              onChange={(e) => setUid(e.target.value)}
              placeholder="Paste user UID"
              className="w-full min-h-[42px] px-3 py-2 text-sm font-mono border border-[#CBD5CE] rounded-lg focus:outline-none focus:border-[#14532D]"
            />
          </div>
          <div>
            <label htmlFor="staff-name" className="block text-xs font-medium text-[#0F1F17] mb-1.5">
              Staff Full Name
            </label>
            <input
              id="staff-name"
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g., Priya Sharma"
              className="w-full min-h-[42px] px-3 py-2 text-sm border border-[#CBD5CE] rounded-lg focus:outline-none focus:border-[#14532D]"
            />
          </div>
          <div>
            <label htmlFor="staff-email" className="block text-xs font-medium text-[#0F1F17] mb-1.5">
              Staff Google Email
            </label>
            <input
              id="staff-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@example.com"
              className="w-full min-h-[42px] px-3 py-2 text-sm border border-[#CBD5CE] rounded-lg focus:outline-none focus:border-[#14532D]"
            />
          </div>

          {error && (
            <div className="md:col-span-3 p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] flex items-center gap-2 text-xs text-[#991B1B]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="md:col-span-3 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <UserPlus className="w-4 h-4" />
              {submitting ? 'Authorizing...' : 'Authorize Staff Admin'}
            </button>
          </div>
        </form>
      </div>

      {/* Staff List */}
      <div className="bg-white border border-[#E2E8E4] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8E4]">
          <h3 className="font-display text-base font-bold text-[#0F1F17]">
            Additional Authorized Staff ({admins.length})
          </h3>
        </div>
        {loading ? (
          <div className="p-6 text-sm text-[#64746B]">Loading staff accounts...</div>
        ) : admins.length === 0 ? (
          <div className="p-6 text-sm text-[#64746B]">
            Only the Master Administrator currently has access.
          </div>
        ) : (
          <div className="divide-y divide-[#EEF2EF]">
            {admins.map((admin) => (
              <div
                key={admin.uid}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#0F1F17]">{admin.displayName}</div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#475A50] mt-0.5">
                    <span>{admin.email}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[#64746B]">{admin.uid}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[#64746B] tabular-nums">
                      Added {formatDisplayDate(admin.addedAt)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRevoke(admin)}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-[#B91C1C] border border-[#FECACA] hover:bg-[#FEF2F2] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Revoke Access
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

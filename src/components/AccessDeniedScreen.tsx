import { useState } from 'react';
import type { User } from 'firebase/auth';
import { signOut } from 'firebase/auth';
import { ShieldAlert, Copy, Check, LogOut } from 'lucide-react';
import { auth, MASTER_ADMIN_EMAIL } from '../lib/firebase';
import { MMMartLogo } from './MMMartLogo';

interface AccessDeniedScreenProps {
  user: User;
}

export function AccessDeniedScreen({ user }: AccessDeniedScreenProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyUid = async () => {
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard fallback
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAF9] flex flex-col justify-between">
      <header className="w-full px-6 py-5 bg-white border-b border-[#E2E8E4]">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-8">
          <MMMartLogo />
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#0F1F17] border border-[#D4DFD8] hover:bg-[#F1F5F2] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white border border-[#E2E8E4] rounded-xl p-8">
          <div className="w-11 h-11 rounded-lg bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center mb-5">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h1 className="font-display text-xl font-bold text-[#0F1F17] mb-2">
            Administrator Access Required
          </h1>
          <p className="text-sm text-[#475A50] leading-relaxed mb-6">
            Your account <span className="font-medium text-[#0F1F17]">{user.email}</span> is
            signed in, but it has not been authorized as an MM Mart shop administrator yet.
          </p>

          <div className="p-4 rounded-lg bg-[#F8FAF9] border border-[#E2E8E4] mb-6 space-y-2">
            <div className="text-xs font-medium text-[#475A50]">
              Your User ID (share with Master Admin: {MASTER_ADMIN_EMAIL})
            </div>
            <div className="flex items-center justify-between gap-3">
              <code className="font-mono text-xs text-[#0F1F17] break-all">
                {user.uid}
              </code>
              <button
                type="button"
                onClick={handleCopyUid}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#14532D] bg-white border border-[#D4DFD8] hover:bg-[#F0FDF4] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy UID'}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => signOut(auth)}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Switch Google Account
          </button>
        </div>
      </main>
    </div>
  );
}

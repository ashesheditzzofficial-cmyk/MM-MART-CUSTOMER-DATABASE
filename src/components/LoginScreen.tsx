import { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { ShieldCheck, FileSpreadsheet, Users, Lock, AlertCircle } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { MMMartLogo } from './MMMartLogo';

export function LoginScreen() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user') {
        setError('Sign-in window was closed before completing login. Please try again.');
      } else if (code === 'auth/popup-blocked') {
        setError('Pop-up was blocked by your browser. Please allow pop-ups for this site and try again.');
      } else if (code === 'auth/unauthorized-domain') {
        setError(
          `This domain (${window.location.hostname}) is not authorized in Firebase Authentication. Add it under Firebase Console → Authentication → Settings → Authorized domains.`,
        );
      } else {
        setError('Unable to sign in with Google right now. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAF9] flex flex-col justify-between">
      <header className="w-full px-6 sm:px-10 py-5 bg-white border-b border-[#E2E8E4]">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-8">
          <MMMartLogo />
          <span className="text-sm text-[#475A50] whitespace-nowrap">
            Administrator Portal
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12">
        <div className="w-full max-w-4xl bg-white border border-[#E2E8E4] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Panel: Store Context */}
          <div className="lg:col-span-7 p-8 sm:p-10 bg-[#14532D] text-white flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#BBF7D0] mb-3">
                Internal Store Operations
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight text-balance mb-4">
                MM Mart Customer Management System
              </h1>
              <p className="text-sm sm:text-base text-[#DCFCE7] leading-relaxed mb-8 max-w-md">
                A dedicated workspace for shop administrators to register customers,
                prevent duplicate mobile entries, and export clean Excel records.
              </p>
            </div>

            <div className="space-y-4 pt-6 border-t border-[#1E6B3C]">
              <div className="flex items-start gap-3">
                <Users className="w-5 h-5 text-[#86EFAC] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-white">
                    Centralized Customer Directory
                  </p>
                  <p className="text-xs text-[#BBF7D0]">
                    Search instantly by customer name or mobile number with age bracket tracking.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FileSpreadsheet className="w-5 h-5 text-[#86EFAC] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-white">
                    One-Click Excel (.xlsx) Export
                  </p>
                  <p className="text-xs text-[#BBF7D0]">
                    Download all customers, age-group subsets, or filtered search results.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#86EFAC] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-white">
                    Restricted Administrator Access
                  </p>
                  <p className="text-xs text-[#BBF7D0]">
                    Customer addresses and contact numbers are locked behind verified admin login.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Sign-in Card */}
          <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-center bg-white">
            <div className="w-10 h-10 rounded-lg bg-[#F0FDF4] text-[#14532D] flex items-center justify-center mb-6">
              <Lock className="w-5 h-5" />
            </div>
            <h2 className="font-display text-xl font-bold text-[#0F1F17] mb-2">
              Admin Sign In
            </h2>
            <p className="text-sm text-[#475A50] leading-relaxed mb-6">
              Sign in with your authorized MM Mart Google administrator account to access
              the customer database.
            </p>

            {error && (
              <div
                role="alert"
                className="mb-5 p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] flex items-start gap-2.5 text-sm text-[#991B1B]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-3 px-5 py-3 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] disabled:opacity-60 rounded-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#FFFFFF"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              <span>{loading ? 'Signing in...' : 'Sign in with Google'}</span>
            </button>

            <p className="mt-6 text-xs text-[#64746B] leading-relaxed">
              This portal is strictly for internal MM Mart staff. Unauthorized sign-in
              attempts cannot view or modify customer records.
            </p>
          </div>
        </div>
      </main>

      <footer className="px-6 py-4 text-center text-xs text-[#64746B]">
        MM Mart Customer Management System · Internal Store Administration
      </footer>
    </div>
  );
}

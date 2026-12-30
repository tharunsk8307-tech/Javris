import React, { useState } from 'react';
import {
  KeyRound,
  ShieldCheck,
  User,
  LogIn,
  LogOut,
  Mail,
  Lock,
  UserPlus,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface AuthPageProps {
  effectiveAccentColor?: string;
  onOpenAuthModal?: (mode: 'login' | 'register') => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  effectiveAccentColor = '#06b6d4',
  onOpenAuthModal,
}) => {
  const { currentUser, userProfile, signInWithGoogle, signOut, loginWithEmail, registerWithEmail } = useAuth();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [callsign, setCallsign] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setIsSubmitting(true);
    try {
      if (isRegisterMode) {
        await registerWithEmail(callsign || 'Operative', email, password);
      } else {
        await loginWithEmail(email, password);
      }
    } catch (err: any) {
      setAuthError(err.message || 'Authentication error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-4 font-mono text-slate-200">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-cyan-950/70 bg-slate-950/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border border-cyan-500/40"
            style={{ backgroundColor: 'rgba(6, 182, 212, 0.12)' }}
          >
            <KeyRound className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-bold tracking-widest text-cyan-200">
              OPERATIVE SECURITY CLEARANCE // AUTHENTICATION
            </h1>
            <div className="text-xs text-slate-400 mt-0.5">
              Role-Based Access Control · Encrypted OAuth Token In-Memory · Firestore Profiles
            </div>
          </div>
        </div>

        {currentUser && (
          <span className="text-xs px-2.5 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            LEVEL 7 CLEARANCE AUTHENTICATED
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* User Profile Card (if logged in) */}
        {currentUser ? (
          <div className="lg:col-span-8 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-4">
            <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950 pb-2">
              <span>AUTHENTICATED OPERATIVE IDENTITY</span>
              <button
                type="button"
                onClick={() => signOut()}
                className="flex items-center gap-1 text-[11px] text-rose-400 hover:text-rose-200 cursor-pointer"
              >
                <LogOut className="w-3 h-3" />
                <span>Sign Out</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                <div className="text-slate-500">Callsign / Operator:</div>
                <div className="text-base font-bold text-cyan-200">
                  {userProfile?.displayName || currentUser.displayName || 'Sir Tharun'}
                </div>
              </div>

              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                <div className="text-slate-500">Encrypted Email Uplink:</div>
                <div className="text-sm font-bold text-slate-200">
                  {currentUser.email || 'tharunsk8307@gmail.com'}
                </div>
              </div>

              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                <div className="text-slate-500">Security Clearance Level:</div>
                <div className="text-sm font-bold text-emerald-400">
                  {userProfile?.securityClearance || 'THARUN_CLEARANCE_LVL_7'}
                </div>
              </div>

              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                <div className="text-slate-500">Account UID:</div>
                <div className="text-[11px] font-mono text-slate-400 truncate">
                  {currentUser.uid}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Login / Register Form */
          <div className="lg:col-span-6 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-4">
            <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950 pb-2">
              <span>{isRegisterMode ? 'CREATE OPERATIVE ACCOUNT' : 'ENTER SECURITY CREDENTIALS'}</span>
              <button
                type="button"
                onClick={() => setIsRegisterMode(!isRegisterMode)}
                className="text-[10px] text-cyan-400 hover:underline"
              >
                {isRegisterMode ? 'Already registered? Log in' : 'Create new account'}
              </button>
            </div>

            {authError && (
              <div className="p-2.5 rounded bg-rose-950/80 border border-rose-600 text-xs text-rose-200">
                {authError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              {isRegisterMode && (
                <div className="space-y-1">
                  <label className="text-slate-400">Preferred Callsign:</label>
                  <input
                    type="text"
                    value={callsign}
                    onChange={(e) => setCallsign(e.target.value)}
                    placeholder="e.g. Sir Tharun, Captain Dhoni..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-400"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-slate-400">Operative Email:</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tharunsk8307@gmail.com"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400">Access Key (Password):</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
              >
                {isSubmitting ? 'Authenticating...' : isRegisterMode ? 'Register Account' : 'Authenticate Credentials'}
              </button>
            </form>

            <div className="pt-2 border-t border-slate-900">
              <button
                type="button"
                onClick={() => signInWithGoogle()}
                className="w-full py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Continue with Google Workspace OAuth</span>
              </button>
            </div>
          </div>
        )}

        {/* Security & Cryptography Policy Details */}
        <div className="lg:col-span-6 space-y-4">
          <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3 text-xs">
            <div className="text-cyan-300 font-bold border-b border-cyan-950 pb-2">
              SECURITY CLEARANCE POLICY & COMPLIANCE
            </div>
            <ul className="space-y-2 text-slate-300 text-[11px]">
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Level 7 clearance grants autonomous sentinel voice calling and computer automation.</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>OAuth tokens are strictly kept in runtime memory and never exposed in browser storage.</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Biometric facial hashes are salted and verified with explicit operator consent.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

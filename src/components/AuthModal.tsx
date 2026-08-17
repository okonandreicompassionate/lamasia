import React, { useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { sound } from '../utils/sound';
import { User, LogIn, UserPlus, LogOut, KeyRound, ShieldCheck, Mail, Lock, Sparkles, X, Database } from 'lucide-react';
import { User as SupabaseUser } from '@supabase/supabase-js';

interface AuthModalProps {
  currentUser: SupabaseUser | null;
  onClose: () => void;
  onAuthSuccess: (user: SupabaseUser) => void;
  onSignOut: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  currentUser,
  onClose,
  onAuthSuccess,
  onSignOut,
}) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!supabase) {
      // Demo / offline mode simulation
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        sound.playQuestSuccess();
        setSuccessMessage(`Demo session authenticated as ${email || 'Prodigy Culer'}!`);
        setTimeout(() => {
          onClose();
        }, 1200);
      }, 700);
      return;
    }

    if (!email || !password) {
      setErrorMessage('Please enter both email and password.');
      return;
    }

    setIsLoading(true);
    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: displayName || email.split('@')[0],
            },
          },
        });

        if (error) throw error;
        if (data.user) {
          sound.playQuestSuccess();
          setSuccessMessage('Account created successfully! Checking session...');
          onAuthSuccess(data.user);
          setTimeout(() => onClose(), 1200);
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
        if (data.user) {
          sound.playQuestSuccess();
          setSuccessMessage('Welcome back to La Masia!');
          onAuthSuccess(data.user);
          setTimeout(() => onClose(), 1000);
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Authentication error. Please verify credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    sound.playClick();
    if (supabase) {
      await supabase.auth.signOut();
    }
    onSignOut();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md rounded-2xl border-2 border-[#EDBB00] bg-[#001224] shadow-2xl overflow-hidden text-white">
        {/* Header */}
        <div className="border-b-4 border-[#EDBB00] p-5 bg-[#A50044] flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#004D98] border-2 border-white text-xl shadow font-black text-[#EDBB00]">
              FCB
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#EDBB00]">
                La Masia Cloud Portal
              </span>
              <h2 className="text-xl font-black text-white uppercase italic tracking-tight">
                {currentUser ? 'Academy Passport' : isSignUp ? 'New Player Registration' : 'Culer Login'}
              </h2>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="rounded-full bg-black/30 p-2 text-white/80 hover:text-white hover:bg-black/50 border border-white/20 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-4 bg-[#001E3C]">
          {/* Supabase Status Banner */}
          <div className="rounded-xl border border-[#004D98]/60 bg-[#001224] p-3 flex items-center justify-between text-xs font-bold">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-[#EDBB00]" />
              <span>Database Sync</span>
            </div>
            <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
              isSupabaseConfigured 
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
            }`}>
              {isSupabaseConfigured ? 'Supabase Active' : 'Local + Offline Mode'}
            </span>
          </div>

          {errorMessage && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/20 p-3 text-xs font-bold text-rose-200">
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div className="rounded-xl border border-emerald-400 bg-emerald-600/30 p-3 text-xs font-bold text-emerald-300">
              {successMessage}
            </div>
          )}

          {currentUser ? (
            /* Logged in state */
            <div className="space-y-4">
              <div className="rounded-xl border border-white/10 bg-[#001224] p-4 space-y-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#004D98] border border-white/20 text-2xl">
                    👑
                  </div>
                  <div>
                    <div className="text-sm font-black text-white">
                      {currentUser.user_metadata?.display_name || currentUser.email?.split('@')[0]}
                    </div>
                    <div className="text-xs text-slate-300 font-medium">{currentUser.email}</div>
                  </div>
                </div>
                <div className="pt-2 border-t border-white/10 text-[11px] text-[#EDBB00] font-bold">
                  ✓ Cloud career saves and multiplayer stats enabled
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-[#A50044] hover:bg-[#b8004c] py-2.5 text-xs font-black uppercase text-white shadow-lg transition-all"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            /* Login / Signup Form */
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {isSignUp && (
                <div>
                  <label className="text-[11px] font-black uppercase text-slate-300 block mb-1">
                    Player Name / Gamer Tag
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={e => setDisplayName(e.target.value)}
                    placeholder="e.g. Lamine Vega"
                    className="w-full rounded-xl border border-white/20 bg-[#001224] px-3 py-2 text-xs text-white placeholder-slate-400 focus:border-[#EDBB00] focus:outline-none font-bold"
                  />
                </div>
              )}

              <div>
                <label className="text-[11px] font-black uppercase text-slate-300 block mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="prodigy@fcbarcelona.cat"
                    required
                    className="w-full rounded-xl border border-white/20 bg-[#001224] pl-9 pr-3 py-2 text-xs text-white placeholder-slate-400 focus:border-[#EDBB00] focus:outline-none font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-black uppercase text-slate-300 block mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    required
                    className="w-full rounded-xl border border-white/20 bg-[#001224] pl-9 pr-3 py-2 text-xs text-white placeholder-slate-400 focus:border-[#EDBB00] focus:outline-none font-medium"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#EDBB00] hover:bg-[#ffe359] py-3 text-xs font-black uppercase text-black shadow-lg active:scale-95 disabled:opacity-50 transition-all tracking-wider"
              >
                {isLoading ? (
                  <span>Authenticating...</span>
                ) : isSignUp ? (
                  <>
                    <UserPlus className="h-4 w-4 text-black" />
                    <span>Create Academy Account</span>
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4 text-black" />
                    <span>Enter La Masia Portal</span>
                  </>
                )}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setIsSignUp(!isSignUp);
                    setErrorMessage(null);
                  }}
                  className="text-xs font-bold text-[#EDBB00] hover:underline"
                >
                  {isSignUp
                    ? 'Already have an academy account? Sign In'
                    : 'New Wonderkid? Register for La Masia'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

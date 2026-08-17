import React from 'react';
import { PlayerProfile } from '../types/game';
import { sound } from '../utils/sound';
import { 
  Volume2, 
  VolumeX, 
  ShoppingBag, 
  FileText, 
  Sparkles, 
  Image as ImageIcon, 
  Save, 
  User, 
  Zap, 
  Coins, 
  Trophy,
  Brain,
  LogIn,
  ShieldCheck
} from 'lucide-react';
import { User as SupabaseUser } from '@supabase/supabase-js';

interface NavbarProps {
  player: PlayerProfile;
  currentUser: SupabaseUser | null;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenShop: () => void;
  onOpenNegotiation: () => void;
  onOpenImageStudio: () => void;
  onOpenSaveLoad: () => void;
  onOpenCharacterEdit: () => void;
  onOpenAuth: () => void;
  modelPreference: 'fast' | 'balanced' | 'pro';
  onChangeModelPreference: (mode: 'fast' | 'balanced' | 'pro') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  player,
  currentUser,
  isMuted,
  onToggleMute,
  onOpenShop,
  onOpenNegotiation,
  onOpenImageStudio,
  onOpenSaveLoad,
  onOpenCharacterEdit,
  onOpenAuth,
  modelPreference,
  onChangeModelPreference,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b-4 border-[#EDBB00] bg-[#A50044] text-white px-4 py-2.5 shadow-2xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        {/* Brand & Stage */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#004D98] border-2 border-white font-black text-xl italic text-white shadow-lg">
            <span>LM</span>
            <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#EDBB00] text-[9px] font-black text-black">
              ✓
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black uppercase tracking-tight italic text-white drop-shadow">
                La Masia <span className="text-[#EDBB00] font-black">El Futuro</span>
              </h1>
              <span className="hidden rounded-full border border-white/30 bg-black/20 px-2.5 py-0.5 text-[10px] font-black tracking-wider uppercase text-[#EDBB00] sm:inline-block">
                {player.stage}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-white/80 font-medium">
              <span className="font-bold text-[#EDBB00]">W{player.careerWeek}</span>
              <span>•</span>
              <span className="truncate max-w-[130px] sm:max-w-[200px]">{player.currentSeason}</span>
              <span>•</span>
              <span className="font-bold text-white bg-black/20 px-1.5 py-0.2 rounded">{player.position} #{player.avatarStyle.jerseyNumber}</span>
            </div>
          </div>
        </div>

        {/* Player Finances & Vital Badges */}
        <div className="hidden lg:flex items-center gap-3">
          {/* Bank Account */}
          <button
            onClick={() => {
              sound.playClick();
              onOpenShop();
            }}
            className="flex items-center gap-2 rounded-xl border border-white/20 bg-black/20 hover:bg-black/35 px-3 py-1.5 transition-all shadow-inner active:scale-95 text-white"
            title="Open Lifestyle & Equipment Store"
          >
            <Coins className="h-4 w-4 text-[#EDBB00]" />
            <div className="text-left">
              <div className="text-[10px] uppercase font-bold text-white/80 leading-none">Bank Account</div>
              <div className="text-xs font-black text-[#EDBB00]">€{player.bankBalance.toLocaleString()}</div>
            </div>
            <span className="ml-1 rounded bg-[#EDBB00] px-1.5 py-0.5 text-[10px] font-black text-black">+Shop</span>
          </button>

          {/* Wage / Contract */}
          <button
            onClick={() => {
              sound.playClick();
              onOpenNegotiation();
            }}
            className="flex items-center gap-2 rounded-xl border border-white/20 bg-black/20 hover:bg-black/35 px-3 py-1.5 transition-all shadow-inner active:scale-95 text-white"
            title="Contract & Sponsor Negotiations"
          >
            <FileText className="h-4 w-4 text-blue-200" />
            <div className="text-left">
              <div className="text-[10px] uppercase font-bold text-white/80 leading-none">Weekly Wage</div>
              <div className="text-xs font-black text-white">€{player.weeklyWage.toLocaleString()}/wk</div>
            </div>
            <span className="ml-1 rounded bg-[#004D98] border border-white/30 px-1.5 py-0.5 text-[10px] font-black text-white">Contract</span>
          </button>

          {/* Overall Rating Pill */}
          <div className="flex items-center gap-1.5 rounded-xl border border-white/25 bg-black/30 px-3 py-1.5 shadow-inner">
            <Trophy className="h-4 w-4 text-[#EDBB00]" />
            <div className="text-xs font-black text-white">
              OVR <span className="text-[#EDBB00] text-sm">{player.stats.overall}</span>
            </div>
          </div>
        </div>

        {/* Action Controls, Auth, & AI Model Speed Picker */}
        <div className="flex items-center gap-2">
          {/* AI Model Speed Selector */}
          <div className="hidden sm:flex items-center rounded-xl border border-white/20 bg-black/25 p-0.5 text-xs font-bold text-white shadow-inner">
            <button
              onClick={() => {
                sound.playClick();
                onChangeModelPreference('fast');
              }}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 transition-all ${
                modelPreference === 'fast'
                  ? 'bg-[#EDBB00] text-black font-black shadow-md'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
              title="Fast low-latency responses (gemini-3.1-flash-lite)"
            >
              <Zap className="h-3 w-3" />
              <span>Lite</span>
            </button>
            <button
              onClick={() => {
                sound.playClick();
                onChangeModelPreference('balanced');
              }}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 transition-all ${
                modelPreference === 'balanced'
                  ? 'bg-[#004D98] text-white border border-white/30 font-black shadow-md'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
              title="Balanced generation (gemini-3.7-flash)"
            >
              <Sparkles className="h-3 w-3" />
              <span>Flash</span>
            </button>
            <button
              onClick={() => {
                sound.playClick();
                onChangeModelPreference('pro');
              }}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 transition-all ${
                modelPreference === 'pro'
                  ? 'bg-white text-[#A50044] font-black shadow-md'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
              title="Pro tactical depth (gemini-3.1-pro-preview)"
            >
              <Brain className="h-3 w-3" />
              <span>Pro</span>
            </button>
          </div>

          {/* Login / Supabase Account Button */}
          <button
            onClick={() => {
              sound.playClick();
              onOpenAuth();
            }}
            className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-black uppercase transition-all shadow-md active:scale-95 ${
              currentUser
                ? 'bg-[#EDBB00] text-black border-white/40 hover:bg-[#ffe359]'
                : 'bg-black/30 text-white border-white/30 hover:bg-black/50'
            }`}
            title={currentUser ? `Logged in as ${currentUser.email}` : 'Sign In or Register for Supabase Cloud Saves'}
          >
            {currentUser ? (
              <>
                <ShieldCheck className="h-4 w-4 text-black" />
                <span className="hidden md:inline">{currentUser.user_metadata?.display_name || 'Passport'}</span>
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4 text-[#EDBB00]" />
                <span className="hidden md:inline">Sign In</span>
              </>
            )}
          </button>

          {/* Image Studio Button */}
          <button
            onClick={() => {
              sound.playClick();
              onOpenImageStudio();
            }}
            className="flex items-center gap-1.5 rounded-xl border border-white/30 bg-[#004D98] px-3 py-1.5 text-xs font-bold text-white shadow-md transition-all hover:bg-[#005bb5] active:scale-95"
            title="Open Image Generation Studio (1K/2K/4K resolution)"
          >
            <ImageIcon className="h-4 w-4 text-[#EDBB00]" />
            <span className="hidden md:inline">Studio</span>
          </button>

          {/* Shop Button for Mobile / Small Screens */}
          <button
            onClick={() => {
              sound.playClick();
              onOpenShop();
            }}
            className="flex lg:hidden items-center gap-1 rounded-xl border border-white/30 bg-black/25 p-2 text-[#EDBB00] active:scale-95"
            title="Lifestyle & Equipment Store"
          >
            <ShoppingBag className="h-4 w-4 text-[#EDBB00]" />
          </button>

          {/* Audio Mute Toggle */}
          <button
            onClick={() => {
              onToggleMute();
              sound.playClick();
            }}
            className="rounded-xl border border-white/20 bg-black/25 p-2 text-white/90 transition-colors hover:bg-black/40 hover:text-white active:scale-95"
            title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-[#EDBB00]" />}
          </button>

          {/* Save / Load */}
          <button
            onClick={() => {
              sound.playClick();
              onOpenSaveLoad();
            }}
            className="rounded-xl border border-white/20 bg-black/25 p-2 text-white/90 transition-colors hover:bg-black/40 hover:text-white active:scale-95"
            title="Save or Load Career Progress"
          >
            <Save className="h-4 w-4" />
          </button>

          {/* Profile Card Trigger */}
          <button
            onClick={() => {
              sound.playClick();
              onOpenCharacterEdit();
            }}
            className="flex items-center gap-1.5 rounded-xl border border-white/30 bg-[#004D98] px-2.5 py-1.5 text-xs font-bold text-white shadow-md transition-all hover:bg-[#005bb5] active:scale-95"
            title="View Player Profile & Trait"
          >
            <User className="h-4 w-4 text-[#EDBB00]" />
            <span className="hidden sm:inline font-bold">{player.firstName}</span>
          </button>
        </div>
      </div>
    </header>
  );
};

import React, { useState } from 'react';
import { PlayerProfile, TransferRumor } from '../types/game';
import { sound } from '../utils/sound';
import {
  Flame,
  TrendingUp,
  Radio,
  Sparkles,
  RefreshCw,
  AlertTriangle,
  DollarSign,
  ShieldCheck,
  Building2,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Eye,
  Megaphone,
  Briefcase,
  ChevronRight,
  Info,
  Award,
  Zap,
  Globe,
  Lock
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface TransferRumorsWidgetProps {
  player: PlayerProfile;
  rumors?: TransferRumor[];
  onRefreshRumors: () => Promise<void>;
  isLoading?: boolean;
  onInteractRumor?: (rumorId: string, actionType: 'leverage' | 'loyalty' | 'leak') => void;
}

type RumorFilter = 'all' | 'high_tier' | 'official' | 'clause';

export const TransferRumorsWidget: React.FC<TransferRumorsWidgetProps> = ({
  player,
  rumors = [],
  onRefreshRumors,
  isLoading = false,
  onInteractRumor,
}) => {
  const [activeFilter, setActiveFilter] = useState<RumorFilter>('all');
  const [selectedRumor, setSelectedRumor] = useState<TransferRumor | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{ id: string; message: string; type: 'success' | 'warning' | 'info' } | null>(null);
  const [interactedRumors, setInteractedRumors] = useState<Record<string, 'leveraged' | 'pledged' | 'leaked'>>({});

  const hypeScore = player.stats.mediaHype;

  // Filter rumors
  const filteredRumors = rumors.filter(rumor => {
    if (activeFilter === 'high_tier') return rumor.hypeRequired >= 65 || rumor.proposedWeeklyWage >= 6000;
    if (activeFilter === 'official') return rumor.interestLevel === 'Official Approach' || rumor.interestLevel === 'Formal Inquiry';
    if (activeFilter === 'clause') return rumor.interestLevel === 'Release Clause Threat' || rumor.interestLevel === 'Record Bid';
    return true;
  });

  const getInterestBadge = (level: TransferRumor['interestLevel']) => {
    switch (level) {
      case 'Record Bid':
        return {
          color: 'bg-gradient-to-r from-amber-500 to-yellow-400 text-black font-black border-amber-300',
          icon: <Award className="h-3 w-3 inline mr-1" />,
          label: 'RECORD MEGA BID',
        };
      case 'Release Clause Threat':
        return {
          color: 'bg-rose-600 text-white font-black border-rose-400 animate-pulse',
          icon: <AlertTriangle className="h-3 w-3 inline mr-1" />,
          label: 'BUYOUT CLAUSE ALERT',
        };
      case 'Official Approach':
        return {
          color: 'bg-emerald-600 text-white font-bold border-emerald-400',
          icon: <CheckCircle2 className="h-3 w-3 inline mr-1" />,
          label: 'OFFICIAL APPROACH',
        };
      case 'Formal Inquiry':
        return {
          color: 'bg-blue-600 text-white font-bold border-blue-400',
          icon: <Building2 className="h-3 w-3 inline mr-1" />,
          label: 'FORMAL INQUIRY',
        };
      default:
        return {
          color: 'bg-purple-900/80 text-purple-200 border-purple-500/50',
          icon: <Eye className="h-3 w-3 inline mr-1" />,
          label: 'SCOUT WATCHING',
        };
    }
  };

  const getBoardStanceBadge = (stance: TransferRumor['boardStance']) => {
    switch (stance) {
      case 'Untouchable':
        return 'bg-blue-900/60 text-blue-300 border-blue-500/40';
      case 'Panicking to renew':
        return 'bg-rose-950/80 text-rose-300 border-rose-500/50 animate-pulse';
      case 'Firm No':
        return 'bg-amber-950/60 text-amber-300 border-amber-500/40';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-600';
    }
  };

  const handleAction = (rumor: TransferRumor, actionType: 'leverage' | 'loyalty' | 'leak') => {
    sound.playClick();

    if (actionType === 'leverage') {
      sound.playCashMoney();
      setInteractedRumors(prev => ({ ...prev, [rumor.id]: 'leveraged' }));
      setActionFeedback({
        id: rumor.id,
        message: `Agent Jorge Méndez met with Deco! Contract leverage gained. (+5 Hype, +Morale)`,
        type: 'success',
      });
    } else if (actionType === 'loyalty') {
      sound.playQuestSuccess();
      setInteractedRumors(prev => ({ ...prev, [rumor.id]: 'pledged' }));
      setActionFeedback({
        id: rumor.id,
        message: `Publicly declared love for Barça! Fans and coach are ecstatic. (+8 Fan Loyalty, +5 Coach Trust)`,
        type: 'info',
      });
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#004D98', '#A50044', '#EDBB00'],
      });
    } else if (actionType === 'leak') {
      sound.playWhistle();
      setInteractedRumors(prev => ({ ...prev, [rumor.id]: 'leaked' }));
      setActionFeedback({
        id: rumor.id,
        message: `Leaked interest to Diario SPORT! Huge media frenzy sparked. (+10 Hype, -5 Coach Trust)`,
        type: 'warning',
      });
    }

    if (onInteractRumor) {
      onInteractRumor(rumor.id, actionType);
    }
  };

  return (
    <div className="space-y-3.5">
      {/* Header & Market Scan Trigger */}
      <div className="rounded-xl border border-rose-500/30 bg-gradient-to-r from-rose-950/40 via-[#001E3C]/80 to-[#001224] p-3 shadow-md">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-rose-600/30 border border-rose-500/50 text-rose-400">
              <Radio className="h-4 w-4 animate-pulse" />
              <span className="absolute -top-1 -right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-xs font-black uppercase tracking-wider text-white">European Transfer Radar</h3>
                <span className="bg-[#EDBB00] text-[#001E3C] text-[9px] font-black px-1.5 py-0.2 rounded-full uppercase">
                  Gemini AI
                </span>
              </div>
              <p className="text-[10.5px] text-slate-300">
                Live scouting reports, buyout alerts & contract approaches
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onRefreshRumors();
            }}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white text-[11px] font-black uppercase tracking-tight shadow-md transition-all active:scale-95 disabled:opacity-50"
            title="Scan the European market using Gemini AI"
          >
            <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? 'Scanning...' : 'Scan Market'}</span>
          </button>
        </div>

        {/* Media Hype Unlock Bar */}
        <div className="mt-3 pt-2.5 border-t border-rose-500/20">
          <div className="flex items-center justify-between text-[10px] mb-1">
            <span className="font-bold text-slate-300 flex items-center gap-1">
              <Flame className="h-3 w-3 text-amber-400" />
              Media Hype Magnetism:
              <span className="font-black text-[#EDBB00]">{hypeScore}/100</span>
            </span>
            <span className="text-slate-400 text-[9.5px]">
              {hypeScore >= 80 ? '🔥 Tier 1 Giants Active' : hypeScore >= 55 ? '⚡ Continental Watch' : '👀 Emerging Interest'}
            </span>
          </div>

          <div className="w-full bg-slate-900/80 rounded-full h-2 overflow-hidden border border-slate-700/60 flex">
            <div
              className={`h-full transition-all duration-700 ${
                hypeScore >= 80
                  ? 'bg-gradient-to-r from-amber-500 via-rose-500 to-yellow-400 animate-pulse'
                  : hypeScore >= 55
                  ? 'bg-gradient-to-r from-blue-500 to-amber-400'
                  : 'bg-gradient-to-r from-slate-500 to-blue-400'
              }`}
              style={{ width: `${Math.min(100, Math.max(5, hypeScore))}%` }}
            />
          </div>

          <div className="grid grid-cols-4 gap-1 text-[8.5px] text-slate-400 mt-1.5 text-center font-bold">
            <div className={`p-0.5 rounded ${hypeScore >= 35 ? 'text-blue-300 bg-blue-900/30' : 'opacity-40'}`}>
              35+ Loans/Ajax
            </div>
            <div className={`p-0.5 rounded ${hypeScore >= 55 ? 'text-emerald-300 bg-emerald-900/30' : 'opacity-40'}`}>
              55+ Bundesliga/PL
            </div>
            <div className={`p-0.5 rounded ${hypeScore >= 75 ? 'text-amber-300 bg-amber-900/30' : 'opacity-40'}`}>
              75+ Man City/Arsenal
            </div>
            <div className={`p-0.5 rounded ${hypeScore >= 85 ? 'text-rose-300 bg-rose-900/40 font-black' : 'opacity-40'}`}>
              85+ PSG/Buyout
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[10px]">
        <button
          onClick={() => setActiveFilter('all')}
          className={`px-2.5 py-1 rounded-md font-bold transition-all ${
            activeFilter === 'all'
              ? 'bg-[#004D98] text-white border border-[#EDBB00]/60'
              : 'bg-slate-900/60 text-slate-400 hover:text-white'
          }`}
        >
          All ({rumors.length})
        </button>
        <button
          onClick={() => setActiveFilter('clause')}
          className={`px-2.5 py-1 rounded-md font-bold transition-all ${
            activeFilter === 'clause'
              ? 'bg-rose-900/80 text-rose-200 border border-rose-500/60'
              : 'bg-slate-900/60 text-slate-400 hover:text-white'
          }`}
        >
          ⚠️ Buyout Threats
        </button>
        <button
          onClick={() => setActiveFilter('high_tier')}
          className={`px-2.5 py-1 rounded-md font-bold transition-all ${
            activeFilter === 'high_tier'
              ? 'bg-amber-900/80 text-amber-200 border border-amber-500/60'
              : 'bg-slate-900/60 text-slate-400 hover:text-white'
          }`}
        >
          💰 Top Bids (€5k+/wk)
        </button>
        <button
          onClick={() => setActiveFilter('official')}
          className={`px-2.5 py-1 rounded-md font-bold transition-all ${
            activeFilter === 'official'
              ? 'bg-emerald-900/80 text-emerald-200 border border-emerald-500/60'
              : 'bg-slate-900/60 text-slate-400 hover:text-white'
          }`}
        >
          📄 Formal Inquiries
        </button>
      </div>

      {/* Action Feedback Banner */}
      {actionFeedback && (
        <div
          className={`p-2.5 rounded-xl border text-[11px] font-semibold flex items-center justify-between gap-2 animate-fadeIn ${
            actionFeedback.type === 'success'
              ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-200'
              : actionFeedback.type === 'warning'
              ? 'bg-amber-950/80 border-amber-500/50 text-amber-200'
              : 'bg-blue-950/80 border-blue-500/50 text-blue-200'
          }`}
        >
          <span>{actionFeedback.message}</span>
          <button
            onClick={() => setActionFeedback(null)}
            className="text-slate-400 hover:text-white text-xs font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Rumors List */}
      {filteredRumors.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-[#00172D]/60 p-6 text-center">
          <Globe className="h-8 w-8 text-slate-500 mx-auto mb-2 opacity-50" />
          <p className="text-xs font-bold text-slate-300">No transfer inquiries matching filter</p>
          <p className="text-[11px] text-slate-500 mt-1">
            Increase your match ratings and Media Hype in story scenes to attract top European suitors!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredRumors.map(rumor => {
            const badge = getInterestBadge(rumor.interestLevel);
            const isInteracted = interactedRumors[rumor.id];
            const isLocked = hypeScore < rumor.hypeRequired;
            const wageMultiplier = Math.round(rumor.proposedWeeklyWage / Math.max(1, player.weeklyWage));

            return (
              <div
                key={rumor.id}
                className={`relative rounded-xl border transition-all overflow-hidden ${
                  rumor.interestLevel === 'Release Clause Threat'
                    ? 'border-rose-500/50 bg-gradient-to-b from-rose-950/30 to-[#00172D] shadow-lg shadow-rose-950/20'
                    : rumor.interestLevel === 'Record Bid'
                    ? 'border-amber-500/50 bg-gradient-to-b from-amber-950/30 to-[#00172D] shadow-lg shadow-amber-950/20'
                    : 'border-[#004D98]/40 bg-[#00172D]/90 hover:border-[#EDBB00]/50'
                }`}
              >
                {/* Card Header */}
                <div className="p-3 border-b border-slate-800/80 flex items-start justify-between gap-2 bg-white/5">
                  <div className="flex items-center gap-2">
                    <span className="text-xl" role="img" aria-label="badge">
                      {rumor.clubBadgeEmoji || '⚽'}
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-black text-white tracking-tight">{rumor.clubName}</span>
                        <span className="text-[9.5px] font-semibold text-slate-400">({rumor.league})</span>
                      </div>
                      <div className="text-[9.5px] text-slate-400 flex items-center gap-1">
                        <span>Source:</span>
                        <span className="font-bold text-sky-400">{rumor.source}</span>
                        <span>•</span>
                        <span>{rumor.timestamp}</span>
                      </div>
                    </div>
                  </div>

                  <span className={`text-[9px] px-2 py-0.5 rounded-full border ${badge.color}`}>
                    {badge.icon}
                    {badge.label}
                  </span>
                </div>

                {/* Card Body */}
                <div className="p-3 space-y-2.5">
                  {/* Headline */}
                  <h4 className="text-xs font-bold text-slate-100 leading-snug">
                    "{rumor.headline}"
                  </h4>

                  {/* Financial Terms Bar */}
                  <div className="grid grid-cols-3 gap-1.5 p-2 rounded-lg bg-[#001224] border border-slate-800 text-center">
                    <div>
                      <div className="text-[8.5px] font-bold text-slate-400 uppercase">Fee Proposal</div>
                      <div className="text-xs font-black text-[#EDBB00]">
                        €{(rumor.transferFeeOffer / 1000000).toFixed(1)}M
                      </div>
                    </div>
                    <div>
                      <div className="text-[8.5px] font-bold text-slate-400 uppercase">Offered Salary</div>
                      <div className="text-xs font-black text-emerald-400">
                        €{rumor.proposedWeeklyWage.toLocaleString()}<span className="text-[8px] font-normal text-slate-400">/wk</span>
                      </div>
                      {wageMultiplier > 1 && (
                        <div className="text-[8px] font-black text-emerald-300">
                          {wageMultiplier}x current wage
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="text-[8.5px] font-bold text-slate-400 uppercase">Contract</div>
                      <div className="text-xs font-black text-sky-300">
                        {rumor.contractYears} Years
                      </div>
                      {rumor.signingBonus && (
                        <div className="text-[8px] text-amber-300 font-semibold">
                          +€{(rumor.signingBonus / 1000).toFixed(0)}k bonus
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Scout Report Quote */}
                  <div className="p-2 rounded-lg bg-blue-950/30 border border-blue-800/30 text-[10.5px] text-slate-300 italic">
                    <span className="font-bold text-blue-400 not-italic mr-1">Scout Verdict:</span>
                    "{rumor.scoutReport}"
                  </div>

                  {/* Agent Memo & Board Stance */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[10px] pt-1">
                    <div className="text-slate-300 flex items-start gap-1">
                      <Briefcase className="h-3 w-3 text-amber-400 shrink-0 mt-0.5" />
                      <span className="italic">{rumor.agentReaction}</span>
                    </div>
                    <div className="shrink-0">
                      <span className={`text-[8.5px] px-1.5 py-0.5 rounded border font-bold ${getBoardStanceBadge(rumor.boardStance)}`}>
                        Barça Board: {rumor.boardStance}
                      </span>
                    </div>
                  </div>

                  {/* Interactive Action Buttons */}
                  <div className="pt-2 border-t border-slate-800/80">
                    {isInteracted ? (
                      <div className="flex items-center justify-between p-1.5 rounded-lg bg-white/5 border border-slate-700 text-[10.5px]">
                        <span className="font-bold text-slate-300 flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                          Action Taken:{' '}
                          <span className="text-[#EDBB00] capitalize">
                            {isInteracted === 'leveraged'
                              ? 'Used as Contract Leverage'
                              : isInteracted === 'pledged'
                              ? 'Pledged Barça Loyalty'
                              : 'Leaked to Media'}
                          </span>
                        </span>
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          onClick={() => handleAction(rumor, 'leverage')}
                          className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-blue-600/30 hover:bg-blue-600/50 border border-blue-500/40 text-blue-200 text-[9.5px] font-black uppercase transition-all active:scale-95"
                          title="Instruct your agent to use this proposal to demand higher wages from Barcelona"
                        >
                          <TrendingUp className="h-3 w-3 text-blue-400" />
                          <span>Leverage</span>
                        </button>

                        <button
                          onClick={() => handleAction(rumor, 'loyalty')}
                          className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-emerald-600/30 hover:bg-emerald-600/50 border border-emerald-500/40 text-emerald-200 text-[9.5px] font-black uppercase transition-all active:scale-95"
                          title="Reject interest publicly to win over fans and coaching staff"
                        >
                          <ShieldCheck className="h-3 w-3 text-emerald-400" />
                          <span>Pledge Loyalty</span>
                        </button>

                        <button
                          onClick={() => handleAction(rumor, 'leak')}
                          className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-rose-600/30 hover:bg-rose-600/50 border border-rose-500/40 text-rose-200 text-[9.5px] font-black uppercase transition-all active:scale-95"
                          title="Leak offer details to Diario SPORT for massive viral media hype"
                        >
                          <Megaphone className="h-3 w-3 text-rose-400" />
                          <span>Leak to Press</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

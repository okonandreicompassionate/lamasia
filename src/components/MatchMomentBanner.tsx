import React from 'react';
import { MatchState } from '../types/game';
import { Shield, Target, Flame, Activity } from 'lucide-react';

interface MatchMomentBannerProps {
  match: MatchState;
}

export const MatchMomentBanner: React.FC<MatchMomentBannerProps> = ({ match }) => {
  return (
    <div className="relative overflow-hidden rounded-2xl border-2 border-[#EDBB00] bg-gradient-to-r from-[#004D98] via-[#001224] to-[#A50044] p-4 shadow-2xl mb-4">
      {/* Subtle Pitch Grass Overlay Lines */}
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[repeating-linear-gradient(90deg,transparent,transparent_40px,rgba(255,255,255,0.05)_40px,rgba(255,255,255,0.05)_80px)]" />

      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Match Header / Competition */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-2">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#EDBB00] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[#EDBB00]"></span>
            </span>
            <span className="text-xs font-black uppercase tracking-widest text-[#EDBB00]">
              MATCHDAY LIVE • {match.minute}' MIN
            </span>
          </div>

          <span className="rounded-full bg-black/40 border border-white/20 px-3 py-0.5 text-[10px] font-black uppercase text-white">
            {match.competition}
          </span>
        </div>

        {/* Live Scoreboard */}
        <div className="flex items-center gap-4 bg-[#001224] border-2 border-white/20 px-6 py-2.5 rounded-xl shadow-2xl">
          <div className="text-right">
            <span className="text-xs font-black text-sky-300 block uppercase">{match.userTeam}</span>
            <span className="text-[10px] font-bold text-slate-400">HOME</span>
          </div>

          <div className="text-3xl font-black text-[#EDBB00] tracking-widest font-mono">
            {match.homeScore} - {match.awayScore}
          </div>

          <div className="text-left">
            <span className="text-xs font-black text-rose-300 block uppercase">{match.opponent}</span>
            <span className="text-[10px] font-bold text-slate-400">AWAY</span>
          </div>
        </div>

        {/* Player Match Stats */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-xs font-black text-white bg-emerald-600 border border-emerald-400 px-3 py-1.5 rounded-xl shadow-sm">
            <Target className="h-3.5 w-3.5" />
            <span>{match.playerGoals}G</span>
          </div>

          <div className="flex items-center gap-1 text-xs font-black text-white bg-[#004D98] border border-blue-400 px-3 py-1.5 rounded-xl shadow-sm">
            <Flame className="h-3.5 w-3.5 text-[#EDBB00]" />
            <span>{match.playerAssists}A</span>
          </div>

          <div className="flex items-center gap-1 text-xs font-black text-black bg-[#EDBB00] border border-white px-3 py-1.5 rounded-xl shadow-sm">
            <Activity className="h-3.5 w-3.5" />
            <span>{match.playerRating.toFixed(1)} ★</span>
          </div>
        </div>
      </div>

      {match.matchEvent && (
        <div className="mt-3 text-xs font-bold text-white bg-black/40 rounded-xl p-2.5 border border-white/15 flex items-center gap-2">
          <span className="text-[#EDBB00] font-black uppercase">⚡ Match Event:</span>
          <span>{match.matchEvent}</span>
        </div>
      )}
    </div>
  );
};

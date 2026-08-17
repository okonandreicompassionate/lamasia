import React, { useState } from 'react';
import { PlayerProfile, ContractProposal } from '../types/game';
import { sound } from '../utils/sound';
import { 
  FileText, 
  X, 
  Sparkles, 
  Coins, 
  Building2, 
  CheckCircle2, 
  AlertTriangle, 
  Award,
  DollarSign
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ContractNegotiationModalProps {
  player: PlayerProfile;
  onClose: () => void;
  onContractSigned: (proposal: ContractProposal) => void;
}

export const ContractNegotiationModal: React.FC<ContractNegotiationModalProps> = ({
  player,
  onClose,
  onContractSigned,
}) => {
  const [weeklyWage, setWeeklyWage] = useState(player.weeklyWage * 2);
  const [lengthYears, setLengthYears] = useState(3);
  const [releaseClause, setReleaseClause] = useState(50000000); // 50M
  const [signingBonus, setSigningBonus] = useState(25000);
  const [goalBonus, setGoalBonus] = useState(2000);
  const [agentFeePercent, setAgentFeePercent] = useState(10);
  const [negotiator, setNegotiator] = useState('President Joan Laporta & Deco');

  const [isLoading, setIsLoading] = useState(false);
  const [boardFeedback, setBoardFeedback] = useState<string | null>(null);
  const [outcomeStatus, setOutcomeStatus] = useState<'IDLE' | 'ACCEPTED' | 'COUNTER_OFFER' | 'REJECTED'>('IDLE');

  const handleNegotiateSubmit = async () => {
    setIsLoading(true);
    sound.playTension();

    const proposal: ContractProposal = {
      clubOrBrand: 'FC Barcelona',
      weeklyWage,
      lengthYears,
      releaseClause,
      signingBonus,
      goalBonus,
      agentFeePercent,
      roleOffered: player.stats.overall >= 80 ? 'First Team Starter' : 'Youth Prospect',
      extraClauses: ['First team call-up bonus', 'La Liga winner bonus clause'],
    };

    try {
      const res = await fetch('/api/negotiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player,
          proposal,
          negotiator,
        }),
      });

      const data = await res.json();
      setBoardFeedback(data.comment || 'The board has reviewed your demands.');

      if (data.decision === 'ACCEPTED') {
        sound.playQuestSuccess();
        confetti({
          particleCount: 70,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#EDBB00', '#004D98', '#A50044'],
        });
        setOutcomeStatus('ACCEPTED');
        onContractSigned(proposal);
      } else if (data.decision === 'COUNTER_OFFER') {
        setOutcomeStatus('COUNTER_OFFER');
        if (data.adjustedProposal) {
          setWeeklyWage(data.adjustedProposal.weeklyWage);
          setSigningBonus(data.adjustedProposal.signingBonus);
        }
      } else {
        setOutcomeStatus('REJECTED');
      }
    } catch (err) {
      console.error('Negotiation error:', err);
      // Fallback acceptance for gameplay flow
      setBoardFeedback(`"You represent the future of this club, ${player.firstName}. We accept your terms."`);
      setOutcomeStatus('ACCEPTED');
      onContractSigned(proposal);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="flex flex-col h-[90vh] w-full max-w-3xl rounded-2xl border-2 border-[#EDBB00] bg-[#001224] shadow-2xl overflow-hidden text-white">
        {/* Header */}
        <div className="border-b-4 border-[#EDBB00] p-5 bg-[#A50044] flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#004D98] border-2 border-white text-2xl shadow-lg text-white">
              💼
            </div>
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-[#EDBB00]">
                Spotify Camp Nou Boardroom 1899
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white uppercase italic tracking-tight">
                Professional Contract Negotiation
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
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-[#001E3C]">
          {/* Current Contract Overview */}
          <div className="rounded-xl border-2 border-[#004D98]/60 bg-[#001224] p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center shadow-inner">
            <div>
              <span className="text-[10px] uppercase font-black tracking-wider text-slate-400 block">Current Wage</span>
              <span className="text-sm font-black text-sky-300">€{player.weeklyWage}/wk</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-black tracking-wider text-slate-400 block">Contract Left</span>
              <span className="text-sm font-black text-white">{player.contractYearsRemaining} Years</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-black tracking-wider text-slate-400 block">Release Clause</span>
              <span className="text-sm font-black text-[#EDBB00]">€{(player.releaseClause / 1000000).toFixed(0)}M</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-black tracking-wider text-slate-400 block">Standing</span>
              <span className="text-sm font-black text-emerald-400 uppercase">{player.stage}</span>
            </div>
          </div>

          {/* Sliders & Negotiation Terms */}
          <div className="space-y-4 rounded-xl border-2 border-[#004D98]/60 bg-[#001224] p-4 shadow-md">
            <h3 className="text-xs font-black uppercase tracking-widest text-[#EDBB00] flex items-center gap-1.5">
              <DollarSign className="h-4 w-4 text-[#EDBB00]" />
              <span>Proposed Contract Demands</span>
            </h3>

            {/* Weekly Wage Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-200">Demanded Weekly Wage</span>
                <span className="text-sm font-black text-[#EDBB00]">€{weeklyWage.toLocaleString()} / week</span>
              </div>
              <input
                type="range"
                min="500"
                max="150000"
                step="500"
                value={weeklyWage}
                onChange={e => setWeeklyWage(Number(e.target.value))}
                className="w-full accent-[#EDBB00] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                <span>€500 (Youth Standard)</span>
                <span>€25,000 (First Team Debut)</span>
                <span>€150,000 (Superstar)</span>
              </div>
            </div>

            {/* Contract Duration */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-200">Contract Duration</span>
                <span className="text-sm font-black text-sky-300">{lengthYears} Years (Until 2029)</span>
              </div>
              <input
                type="range"
                min="1"
                max="6"
                step="1"
                value={lengthYears}
                onChange={e => setLengthYears(Number(e.target.value))}
                className="w-full accent-blue-400 cursor-pointer"
              />
            </div>

            {/* Release Clause */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-200">Buyout / Release Clause</span>
                <span className="text-sm font-black text-purple-300">
                  €{(releaseClause / 1000000).toFixed(0)} Million
                </span>
              </div>
              <input
                type="range"
                min="15000000"
                max="1000000000"
                step="25000000"
                value={releaseClause}
                onChange={e => setReleaseClause(Number(e.target.value))}
                className="w-full accent-purple-400 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                <span>€15M (Vulnerable)</span>
                <span>€100M (Solid)</span>
                <span>€1,000M (€1 Billion Untouchable)</span>
              </div>
            </div>

            {/* Signing Bonus */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-200">Upfront Signing Bonus (Cash)</span>
                <span className="text-sm font-black text-emerald-400">€{signingBonus.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="0"
                max="500000"
                step="5000"
                value={signingBonus}
                onChange={e => setSigningBonus(Number(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Board Feedback Display */}
          {boardFeedback && (
            <div
              className={`rounded-xl border-2 p-4 text-xs sm:text-sm leading-relaxed ${
                outcomeStatus === 'ACCEPTED'
                  ? 'border-emerald-400 bg-emerald-950/30 text-emerald-100'
                  : outcomeStatus === 'COUNTER_OFFER'
                  ? 'border-[#EDBB00] bg-[#001224] text-[#EDBB00]'
                  : 'border-[#A50044] bg-rose-950/40 text-rose-200'
              }`}
            >
              <div className="font-black text-white mb-1 flex items-center gap-1.5 uppercase tracking-wider">
                <Building2 className="h-4 w-4 text-[#EDBB00]" />
                <span>{negotiator} Statement:</span>
              </div>
              <p className="italic font-medium">{boardFeedback}</p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="border-t-2 border-[#004D98]/50 bg-[#001224] p-4 flex gap-3">
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="flex-1 rounded-xl border border-white/20 bg-[#001E3C] py-3 text-xs font-black uppercase text-slate-200 hover:bg-[#002b54]"
          >
            {outcomeStatus === 'ACCEPTED' ? 'Return to Career' : 'Walk Away From Table'}
          </button>

          {outcomeStatus !== 'ACCEPTED' && (
            <button
              onClick={handleNegotiateSubmit}
              disabled={isLoading}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-[#EDBB00] hover:bg-[#ffe359] py-3 text-xs sm:text-sm font-black text-black shadow-lg active:scale-95 disabled:opacity-50 transition-all uppercase tracking-wider"
            >
              <Sparkles className="h-4 w-4 text-black" />
              <span>{isLoading ? 'Deliberating in Boardroom...' : 'Submit Official Proposal'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

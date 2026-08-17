import React, { useState } from 'react';
import { StoryScene, StoryChoice, PlayerProfile } from '../types/game';
import { MatchMomentBanner } from './MatchMomentBanner';
import { sound } from '../utils/sound';
import { 
  Sparkles, 
  Send, 
  MapPin, 
  Calendar, 
  Image as ImageIcon, 
  ZoomIn, 
  RefreshCw, 
  ShieldAlert, 
  TrendingUp, 
  Zap,
  ArrowRight,
  Maximize2,
  X
} from 'lucide-react';

interface StoryAdventureProps {
  currentScene: StoryScene;
  player: PlayerProfile;
  isLoading: boolean;
  onMakeChoice: (choiceText: string) => void;
  onGenerateImageForScene: (prompt: string, size: '1K' | '2K' | '4K') => void;
  imageSize: '1K' | '2K' | '4K';
  onChangeImageSize: (size: '1K' | '2K' | '4K') => void;
  stylePreset: string;
}

export const StoryAdventure: React.FC<StoryAdventureProps> = ({
  currentScene,
  player,
  isLoading,
  onMakeChoice,
  onGenerateImageForScene,
  imageSize,
  onChangeImageSize,
  stylePreset,
}) => {
  const [customActionText, setCustomActionText] = useState('');
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);

  const handleSubmitCustomAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customActionText.trim() || isLoading) return;
    sound.playClick();
    onMakeChoice(customActionText.trim());
    setCustomActionText('');
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'High Risk':
        return 'bg-[#A50044] text-white border-white/20 font-black';
      case 'Moderate':
        return 'bg-[#EDBB00] text-black border-white/20 font-black';
      default:
        return 'bg-emerald-500 text-slate-950 border-white/20 font-black';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Tactical':
        return 'bg-[#004D98] text-white border-white/20 font-black';
      case 'Skill':
        return 'bg-[#A50044] text-white border-white/20 font-black';
      case 'Lifestyle':
        return 'bg-[#EDBB00] text-black border-white/20 font-black';
      case 'Family':
        return 'bg-pink-600 text-white border-white/20 font-black';
      case 'Business':
        return 'bg-emerald-600 text-white border-white/20 font-black';
      case 'Reckless':
        return 'bg-rose-700 text-white border-white/20 font-black';
      default:
        return 'bg-slate-800 text-white border-white/20 font-black';
    }
  };

  const getChoiceButtonStyle = (index: number) => {
    if (index === 0) {
      return 'bg-white text-[#001E3C] border-b-4 border-slate-300 hover:bg-slate-100 hover:shadow-lg';
    } else if (index === 1) {
      return 'bg-[#004D98] text-white border-b-4 border-[#002d5a] hover:bg-[#005bb5] hover:shadow-lg';
    } else if (index === 2) {
      return 'bg-[#A50044] text-white border-b-4 border-[#6a002c] hover:bg-[#b8004c] hover:shadow-lg';
    } else {
      return 'bg-[#001E3C] text-white border-b-4 border-[#001224] hover:bg-[#002b54] hover:shadow-lg';
    }
  };

  return (
    <div className="flex flex-col space-y-4">
      {/* If current moment is a match, render match HUD */}
      {currentScene.matchState?.isMatchActive && (
        <MatchMomentBanner match={currentScene.matchState} />
      )}

      {/* Main Narrative Card */}
      <div className="relative rounded-2xl border-2 border-[#004D98]/50 bg-[#001224] p-5 sm:p-6 shadow-2xl space-y-5">
        {/* Scene Location & Metadata Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#004D98]/40 pb-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
            <span className="flex items-center gap-1 text-[#EDBB00] font-black uppercase">
              <MapPin className="h-4 w-4" />
              <span>{currentScene.location}</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-white/90">
              <Calendar className="h-4 w-4 text-blue-300" />
              <span>Week {currentScene.week}</span>
            </span>
          </div>

          <span className="rounded-full border-2 border-[#EDBB00] bg-[#EDBB00] px-3.5 py-0.5 text-xs font-black uppercase text-black shadow-md">
            Chapter {currentScene.chapterNumber}
          </span>
        </div>

        {/* Scene Title */}
        <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight italic drop-shadow">
          {currentScene.title}
        </h2>

        {/* Scene Artwork / Image Generator */}
        <div className="relative overflow-hidden rounded-xl border-2 border-[#004D98]/60 bg-[#001E3C] shadow-lg group">
          {currentScene.imageUrl ? (
            <div className="relative aspect-video w-full overflow-hidden bg-[#001224]">
              <img
                src={currentScene.imageUrl}
                alt={currentScene.title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#001224]/90 via-transparent to-transparent pointer-events-none" />

              {/* Floating Quick Action overlay */}
              <div className="absolute bottom-2 right-2 flex items-center gap-2">
                <button
                  onClick={() => setIsImageModalOpen(true)}
                  className="flex items-center gap-1 rounded-xl bg-[#001E3C]/90 backdrop-blur-md px-3 py-1.5 text-xs font-black text-white border border-white/20 hover:bg-[#002b54] transition-all shadow-md"
                  title="View full resolution image"
                >
                  <Maximize2 className="h-3.5 w-3.5 text-[#EDBB00]" />
                  <span>Zoom</span>
                </button>

                <button
                  onClick={() => {
                    sound.playClick();
                    onGenerateImageForScene(currentScene.imagePrompt || currentScene.title, imageSize);
                  }}
                  disabled={currentScene.isImageLoading}
                  className="flex items-center gap-1 rounded-xl bg-[#EDBB00] px-3 py-1.5 text-xs font-black text-black hover:bg-[#ffe359] transition-all shadow-md"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${currentScene.isImageLoading ? 'animate-spin' : ''}`} />
                  <span>{currentScene.isImageLoading ? 'Rendering...' : 'Regen'}</span>
                </button>
              </div>

              {/* Resolution tag */}
              <div className="absolute top-2 left-2 flex items-center gap-1 rounded-lg bg-[#001E3C]/80 backdrop-blur-md px-2.5 py-1 text-[10px] font-black text-[#EDBB00] border border-[#EDBB00]/40 shadow-sm">
                <span>HD {imageSize}</span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-8 text-center bg-[#001E3C]/60">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#004D98] text-[#EDBB00] mb-3 border-2 border-white/20 shadow-md">
                <ImageIcon className="h-6 w-6" />
              </div>
              <h4 className="text-sm font-black text-white uppercase tracking-wider mb-1">Generate High-Quality Scene Illustration</h4>
              <p className="text-xs text-slate-300 max-w-md mb-4">
                Render a consistent stylized visual for this story event using Gemini AI.
              </p>

              {/* Image Size Selection Affordance (1K, 2K, 4K) */}
              <div className="flex flex-wrap items-center justify-center gap-3">
                <div className="flex items-center rounded-xl border border-white/20 bg-[#001224] p-1 text-xs font-bold text-white shadow-inner">
                  <span className="text-[11px] text-slate-400 px-2 font-bold uppercase">Res:</span>
                  {(['1K', '2K', '4K'] as const).map(size => (
                    <button
                      key={size}
                      onClick={() => onChangeImageSize(size)}
                      className={`px-3 py-1 rounded-lg transition-all ${
                        imageSize === size
                          ? 'bg-[#EDBB00] text-black font-black shadow-md'
                          : 'text-white/80 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => {
                    sound.playClick();
                    onGenerateImageForScene(currentScene.imagePrompt || currentScene.title, imageSize);
                  }}
                  disabled={currentScene.isImageLoading}
                  className="flex items-center gap-2 rounded-xl bg-[#EDBB00] px-4 py-2 text-xs font-black text-black shadow-lg hover:bg-[#ffe359] active:scale-95 transition-all uppercase tracking-wider"
                >
                  <Sparkles className="h-4 w-4 text-black" />
                  <span>{currentScene.isImageLoading ? 'Generating Scene Image...' : `Generate ${imageSize} Visual`}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Narrative Prose */}
        <div className="space-y-3 text-white text-sm sm:text-base leading-relaxed whitespace-pre-line font-medium bg-[#001E3C]/40 p-4 rounded-xl border border-white/10">
          {currentScene.narrativeText}
        </div>

        {/* Recent Stat Gains Indicator */}
        {currentScene.statChangesSummary && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 p-2.5 text-xs text-emerald-300 font-bold flex items-center gap-2">
            <TrendingUp className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{currentScene.statChangesSummary}</span>
          </div>
        )}

        {/* ================= ADVENTURE CHOICES ================= */}
        <div className="pt-2 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-widest text-[#EDBB00] flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-[#EDBB00]" />
              <span>Choose Your Next Move</span>
            </h3>
            <span className="text-[11px] font-bold text-slate-400">Every decision reshapes your career</span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {currentScene.choices.map((choice, index) => {
              const buttonStyle = getChoiceButtonStyle(index);
              const isDarkText = index === 0;

              return (
                <button
                  key={choice.id || index}
                  disabled={isLoading}
                  onClick={() => {
                    sound.playClick();
                    onMakeChoice(choice.text);
                  }}
                  className={`group relative flex flex-col sm:flex-row sm:items-center justify-between rounded-xl p-4 text-left transition-all active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed ${buttonStyle}`}
                >
                  <div className="flex-1 pr-3">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span
                        className={`rounded px-2 py-0.5 text-[9px] font-black uppercase border ${getCategoryColor(
                          choice.category
                        )}`}
                      >
                        {choice.category}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-[9px] font-black uppercase border ${getRiskColor(
                          choice.risk
                        )}`}
                      >
                        {choice.risk}
                      </span>
                      {choice.statHint && (
                        <span className={`text-[10px] font-black uppercase ${isDarkText ? 'text-[#004D98]' : 'text-[#EDBB00]'}`}>
                          {choice.statHint}
                        </span>
                      )}
                    </div>

                    <p className={`text-xs sm:text-sm font-black leading-snug ${isDarkText ? 'text-[#001E3C]' : 'text-white'}`}>
                      {choice.text}
                    </p>

                    {choice.consequencePreview && (
                      <p className={`text-[11px] mt-1 font-medium ${isDarkText ? 'text-slate-600' : 'text-white/80'}`}>
                        {choice.consequencePreview}
                      </p>
                    )}
                  </div>

                  <div className={`mt-2 sm:mt-0 flex items-center text-xs font-black uppercase group-hover:translate-x-1 transition-all shrink-0 ${isDarkText ? 'text-[#004D98]' : 'text-[#EDBB00]'}`}>
                    <span>Execute</span>
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* ================= CUSTOM ACTION INPUT BOX ================= */}
          <div className="pt-2">
            <form onSubmit={handleSubmitCustomAction} className="relative">
              <input
                type="text"
                value={customActionText}
                onChange={e => setCustomActionText(e.target.value)}
                placeholder="Or take any custom action (e.g. 'Execute a Cruyff turn, pass to the overlapping fullback, then sprint into the box')..."
                disabled={isLoading}
                className="w-full rounded-xl border-2 border-[#004D98]/60 bg-[#001E3C] py-3.5 pl-4 pr-24 text-xs sm:text-sm text-white placeholder-slate-400 focus:border-[#EDBB00] focus:outline-none shadow-inner font-medium"
              />
              <button
                type="submit"
                disabled={!customActionText.trim() || isLoading}
                className="absolute right-1.5 top-1.5 bottom-1.5 flex items-center gap-1.5 rounded-lg bg-[#EDBB00] px-4 text-xs font-black text-black hover:bg-[#ffe359] disabled:opacity-40 disabled:cursor-not-allowed transition-all uppercase"
              >
                <span>Act</span>
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>

        {/* Loading Spinner overlay */}
        {isLoading && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-2xl bg-[#001224]/90 backdrop-blur-md p-6 text-center">
            <div className="relative mb-4">
              <div className="h-16 w-16 rounded-full border-4 border-[#004D98] border-t-[#EDBB00] animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center font-black text-[#EDBB00] text-xs">
                FCB
              </div>
            </div>
            <h4 className="text-base font-black text-white mb-1 uppercase tracking-wider">Simulating La Masia Career Event...</h4>
            <p className="text-xs text-slate-300 max-w-sm italic">
              "In football, the result is an impostor. You can do things really well but not win. There is something greater than the result: our legacy."
            </p>
          </div>
        )}
      </div>

      {/* Fullscreen Image Zoom Modal */}
      {isImageModalOpen && currentScene.imageUrl && (
        <div
          onClick={() => setIsImageModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 cursor-pointer"
        >
          <div className="relative max-w-5xl max-h-[90vh] overflow-hidden rounded-2xl border-2 border-[#EDBB00] shadow-2xl bg-[#001224]">
            <img
              src={currentScene.imageUrl}
              alt={currentScene.title}
              className="w-full h-auto object-contain max-h-[85vh]"
            />
            <button
              onClick={() => setIsImageModalOpen(false)}
              className="absolute top-3 right-3 rounded-full bg-[#001E3C] p-2 text-white hover:bg-[#A50044] border border-white/20"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

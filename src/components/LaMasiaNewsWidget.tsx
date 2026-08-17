import React, { useState } from 'react';
import { PlayerProfile, NewsItem } from '../types/game';
import { sound } from '../utils/sound';
import {
  Newspaper,
  Flame,
  Sparkles,
  TrendingUp,
  ExternalLink,
  MessageCircle,
  Share2,
  RefreshCw,
  X,
  AlertCircle,
  ThumbsUp,
  Radio,
  Eye,
  Zap,
  Award
} from 'lucide-react';

interface LaMasiaNewsWidgetProps {
  player: PlayerProfile;
  newsFeed: NewsItem[];
  onRefreshNews: () => Promise<void>;
  isLoading?: boolean;
  compact?: boolean;
}

type NewsCategoryFilter = 'All' | 'Match Report' | 'Transfer Rumors' | 'Wonderkid Spotlight' | 'Tactical Breakdown' | 'Viral & Social' | 'Contract & Board';

export const LaMasiaNewsWidget: React.FC<LaMasiaNewsWidgetProps> = ({
  player,
  newsFeed,
  onRefreshNews,
  isLoading = false,
  compact = false,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<NewsCategoryFilter>('All');
  const [selectedArticle, setSelectedArticle] = useState<NewsItem | null>(null);
  const [likedComments, setLikedComments] = useState<Record<string, boolean>>({});
  const [copiedLink, setCopiedLink] = useState(false);

  const filteredNews = selectedCategory === 'All'
    ? newsFeed
    : newsFeed.filter(item => item.category === selectedCategory);

  const getOutletBadgeStyle = (outlet: NewsItem['outlet']) => {
    switch (outlet) {
      case 'Diario SPORT':
        return 'bg-[#ED1C24] text-white border-red-400/30';
      case 'Mundo Deportivo':
        return 'bg-[#003366] text-[#EDBB00] border-blue-400/40';
      case 'Fabrizio Romano':
        return 'bg-gradient-to-r from-blue-700 to-indigo-900 text-white border-sky-400/50 shadow-sm';
      case 'Barça TV+':
        return 'bg-gradient-to-r from-[#004D98] to-[#A50044] text-white border-[#EDBB00]/40';
      case 'Cadena SER':
        return 'bg-yellow-400 text-black border-yellow-500/50 font-black';
      case 'L\'Esportiu':
        return 'bg-emerald-700 text-white border-emerald-400/30';
      case 'Marca':
        return 'bg-rose-900 text-rose-100 border-rose-500/40';
      default:
        return 'bg-[#001E3C] text-[#EDBB00] border-white/20';
    }
  };

  const getSentimentBadge = (sentiment: NewsItem['sentiment']) => {
    switch (sentiment) {
      case 'hype':
        return { label: '🔥 VIRAL BUZZ', style: 'bg-gradient-to-r from-amber-500 to-rose-600 text-black font-black' };
      case 'rumor':
        return { label: '👀 TRANSFER RUMOR', style: 'bg-purple-600/30 text-purple-300 border border-purple-500/40' };
      case 'positive':
        return { label: '⭐ RISING STAR', style: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' };
      case 'warning':
        return { label: '⚠️ ACADEMY WATCH', style: 'bg-amber-500/20 text-amber-300 border border-amber-500/40' };
      default:
        return { label: '📋 OFFICIAL', style: 'bg-blue-500/20 text-blue-300 border border-blue-500/40' };
    }
  };

  const getHypeDescription = (hype: number) => {
    if (hype >= 85) return { title: 'GLOBAL PHENOMENON', color: 'text-[#EDBB00]', desc: 'Front page across Europe. Millions watching every touch.' };
    if (hype >= 65) return { title: 'CAMP NOU RADAR', color: 'text-amber-400', desc: 'Catalan press clamoring for First Team inclusion.' };
    if (hype >= 45) return { title: 'LA MASIA TALKING POINT', color: 'text-blue-400', desc: 'Dominating academy match reports and youth scout logs.' };
    return { title: 'QUIET WORKHORSE', color: 'text-slate-400', desc: 'Under-the-radar prospect focused on fundamentals.' };
  };

  const hypeInfo = getHypeDescription(player.stats.mediaHype);

  const toggleCommentLike = (commentId: string) => {
    sound.playClick();
    setLikedComments(prev => ({
      ...prev,
      [commentId]: !prev[commentId]
    }));
  };

  const handleShareStory = (headline: string) => {
    sound.playClick();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`🚨 [La Masia News] ${headline} - FC Barcelona Wonderkid Simulation`);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  return (
    <div className="flex flex-col h-full space-y-3.5">
      {/* Media Hype Header & Live Ticker */}
      <div className="rounded-xl border-2 border-[#004D98]/60 bg-[#001E3C] p-3 shadow-md space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#A50044] text-[#EDBB00] shadow">
              <Newspaper className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black uppercase tracking-wider text-white">
                  La Masia Press Center
                </span>
                <span className="flex h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
              </div>
              <div className="text-[10px] font-bold text-slate-300">
                Catalan Sports Daily & Transfer Desk
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onRefreshNews();
            }}
            disabled={isLoading}
            className="flex items-center gap-1.5 rounded-lg border border-[#EDBB00]/50 bg-[#001224] px-2.5 py-1 text-[11px] font-black uppercase text-[#EDBB00] hover:bg-[#004D98] hover:text-white transition-all disabled:opacity-50 shadow-sm"
            title="Generate and scan the latest media headlines & rumors with Gemini AI"
          >
            <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin text-[#EDBB00]' : ''}`} />
            <span>{isLoading ? 'Scanning...' : 'Scan Press'}</span>
          </button>
        </div>

        {/* Media Hype Gauge */}
        <div className="rounded-lg bg-[#001224] p-2 border border-white/10 space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-black text-slate-300 flex items-center gap-1">
              <Flame className="h-3.5 w-3.5 text-[#EDBB00]" />
              <span>Media Hype Index:</span>
            </span>
            <span className="font-black text-[#EDBB00]">{player.stats.mediaHype}/100</span>
          </div>

          <div className="h-2 w-full rounded-full bg-[#001E3C] border border-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-[#EDBB00] to-rose-500 transition-all duration-700"
              style={{ width: `${Math.max(5, Math.min(100, player.stats.mediaHype))}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[10px]">
            <span className={`font-black uppercase tracking-wider ${hypeInfo.color}`}>
              {hypeInfo.title}
            </span>
            <span className="text-slate-400 italic text-[9px]">{hypeInfo.desc}</span>
          </div>
        </div>

        {/* Breaking Live Marquee */}
        {newsFeed.length > 0 && (
          <div
            onClick={() => setSelectedArticle(newsFeed[0])}
            className="cursor-pointer flex items-center gap-2 rounded-lg bg-[#A50044]/30 border border-[#A50044]/60 px-2.5 py-1.5 hover:bg-[#A50044]/50 transition-all"
          >
            <span className="flex items-center gap-1 rounded bg-[#EDBB00] px-1.5 py-0.5 text-[9px] font-black uppercase text-black shrink-0">
              <Radio className="h-2.5 w-2.5 animate-pulse" />
              <span>LIVE</span>
            </span>
            <span className="text-[11px] font-bold text-white truncate">
              {newsFeed[0].headline}
            </span>
            <ExternalLink className="h-3 w-3 text-[#EDBB00] shrink-0 ml-auto" />
          </div>
        )}
      </div>

      {/* Category Filter Pills */}
      {!compact && (
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {(['All', 'Match Report', 'Transfer Rumors', 'Wonderkid Spotlight', 'Tactical Breakdown', 'Viral & Social'] as const).map(cat => (
            <button
              key={cat}
              onClick={() => {
                sound.playClick();
                setSelectedCategory(cat);
              }}
              className={`shrink-0 rounded-lg px-2.5 py-1 text-[10px] font-black uppercase transition-all ${
                selectedCategory === cat
                  ? 'bg-[#EDBB00] text-black shadow-sm'
                  : 'border border-[#004D98]/50 bg-[#001E3C] text-slate-300 hover:bg-[#002a52] hover:text-white'
              }`}
            >
              {cat === 'All' ? 'All Press' : cat}
            </button>
          ))}
        </div>
      )}

      {/* News Articles Stream */}
      <div className="flex-1 overflow-y-auto space-y-2.5 pr-0.5">
        {filteredNews.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed border-[#004D98]/40 bg-[#001E3C]/50 p-6 text-center space-y-2">
            <Newspaper className="h-8 w-8 text-[#EDBB00]/40 mx-auto" />
            <div className="text-xs font-black uppercase text-slate-300">No Headlines in this Category</div>
            <p className="text-[11px] text-slate-400">
              Press "Scan Press" to generate breaking stories tailored to {player.firstName}'s latest matches and rumors.
            </p>
          </div>
        ) : (
          filteredNews.map(item => {
            const sentimentData = getSentimentBadge(item.sentiment);
            return (
              <div
                key={item.id}
                onClick={() => {
                  sound.playClick();
                  setSelectedArticle(item);
                }}
                className="group relative cursor-pointer rounded-xl border-2 border-[#004D98]/50 bg-[#001E3C] p-3 transition-all hover:border-[#EDBB00] hover:bg-[#002347] hover:shadow-lg space-y-2"
              >
                {/* Meta Top: Outlet & Category & Timestamp */}
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`rounded px-2 py-0.5 text-[9px] font-black uppercase tracking-wider border ${getOutletBadgeStyle(
                        item.outlet
                      )}`}
                    >
                      {item.outlet}
                    </span>
                    <span className="rounded bg-[#001224] px-1.5 py-0.5 text-[9px] font-bold text-slate-300 border border-white/10">
                      {item.category}
                    </span>
                  </div>

                  <span className="text-[9px] font-bold text-slate-400 shrink-0">
                    {item.timestamp}
                  </span>
                </div>

                {/* Main Headline */}
                <h4 className="text-xs font-black text-white leading-snug group-hover:text-[#EDBB00] transition-colors line-clamp-2">
                  {item.headline}
                </h4>

                {/* Preview Snippet */}
                <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed font-medium">
                  {item.snippet}
                </p>

                {/* Bottom Footer: Sentiment & Viral Score & Comments count */}
                <div className="flex items-center justify-between pt-1 border-t border-white/10 text-[10px]">
                  <span className={`rounded px-1.5 py-0.2 text-[8.5px] ${sentimentData.style}`}>
                    {sentimentData.label}
                  </span>

                  <div className="flex items-center gap-2.5 text-slate-300 font-bold">
                    <span className="flex items-center gap-1 text-[#EDBB00]">
                      <TrendingUp className="h-3 w-3" />
                      <span>+{item.hypeImpact} Hype</span>
                    </span>

                    {item.viralScore && (
                      <span className="flex items-center gap-0.5 text-rose-400">
                        <Flame className="h-3 w-3" />
                        <span>{item.viralScore}%</span>
                      </span>
                    )}

                    {item.comments && item.comments.length > 0 && (
                      <span className="flex items-center gap-1 text-slate-400">
                        <MessageCircle className="h-3 w-3" />
                        <span>{item.comments.length}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Full Article Reader Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto">
          <div className="w-full max-w-2xl my-6 rounded-2xl border-2 border-[#EDBB00] bg-[#001224] shadow-2xl overflow-hidden text-white space-y-0">
            {/* Modal Header: Outlet Brand Banner */}
            <div className="border-b-4 border-[#EDBB00] p-4 bg-[#A50044] flex items-center justify-between shadow-lg">
              <div className="flex items-center gap-2.5">
                <span
                  className={`rounded-lg px-2.5 py-1 text-xs font-black uppercase tracking-wider border shadow ${getOutletBadgeStyle(
                    selectedArticle.outlet
                  )}`}
                >
                  {selectedArticle.outlet}
                </span>
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-[#EDBB00]">
                    La Masia Special Report
                  </div>
                  <div className="text-xs font-bold text-white">
                    Published: {selectedArticle.timestamp}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleShareStory(selectedArticle.headline)}
                  className="rounded-lg bg-black/30 p-2 text-white hover:bg-black/50 border border-white/20 transition-all text-xs font-bold flex items-center gap-1"
                  title="Copy Headline"
                >
                  <Share2 className="h-4 w-4 text-[#EDBB00]" />
                  <span className="hidden sm:inline">{copiedLink ? 'Copied!' : 'Share'}</span>
                </button>

                <button
                  onClick={() => {
                    sound.playClick();
                    setSelectedArticle(null);
                  }}
                  className="rounded-full bg-black/30 p-2 text-white/80 hover:text-white hover:bg-black/50 border border-white/20 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-6 space-y-4 max-h-[70vh] overflow-y-auto bg-[#001E3C]">
              {/* Category & Sentiment Tag */}
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#001224] border border-[#004D98] px-3 py-1 text-[10px] font-black uppercase text-[#EDBB00]">
                  {selectedArticle.category}
                </span>
                <span className="text-xs font-black text-rose-400 flex items-center gap-1">
                  <Flame className="h-4 w-4" />
                  <span>{selectedArticle.viralScore}% Trending in Barcelona</span>
                </span>
              </div>

              {/* Huge Headline */}
              <h2 className="text-lg sm:text-2xl font-black text-white leading-snug tracking-tight">
                {selectedArticle.headline}
              </h2>

              {/* Full Article Text */}
              <div className="rounded-xl border-2 border-[#004D98]/60 bg-[#001224] p-4 text-xs sm:text-sm text-slate-200 leading-relaxed font-medium space-y-3 shadow-inner">
                <p>{selectedArticle.fullArticle || selectedArticle.snippet}</p>
                <p className="text-slate-300 text-xs italic">
                  Reported directly from Ciutat Esportiva Joan Gamper and Camp Nou administrative offices.
                </p>
              </div>

              {/* Highlighted Press Quotes */}
              {selectedArticle.quotes && selectedArticle.quotes.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-black uppercase tracking-wider text-[#EDBB00] flex items-center gap-1.5">
                    <Award className="h-4 w-4 text-[#EDBB00]" />
                    <span>Official Press Quotes</span>
                  </div>
                  <div className="space-y-2">
                    {selectedArticle.quotes.map((q, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border-l-4 border-[#EDBB00] bg-[#001224] p-3 border border-white/10 text-xs text-white space-y-1"
                      >
                        <div className="font-black text-[#EDBB00]">{q.speaker}</div>
                        <div className="italic text-slate-200">"{q.text}"</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Fan Reactions / Social Media Chatter Section */}
              <div className="space-y-2.5 pt-2">
                <div className="flex items-center justify-between text-xs font-black uppercase tracking-wider text-[#EDBB00]">
                  <div className="flex items-center gap-1.5">
                    <MessageCircle className="h-4 w-4 text-[#EDBB00]" />
                    <span>Social Media Chatter & Fan Reactions</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400">Trending on X / Barça TikTok</span>
                </div>

                <div className="space-y-2">
                  {selectedArticle.comments && selectedArticle.comments.length > 0 ? (
                    selectedArticle.comments.map((comment, cIdx) => {
                      const cKey = `${selectedArticle.id}_comment_${cIdx}`;
                      const isLiked = likedComments[cKey];
                      return (
                        <div
                          key={cIdx}
                          className="rounded-xl border border-white/10 bg-[#001224] p-3 space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-[11px]">
                            <div className="flex items-center gap-1.5">
                              <span className="font-black text-white">{comment.author}</span>
                              <span className="text-slate-400 font-medium">{comment.handle}</span>
                            </div>
                            <button
                              onClick={() => toggleCommentLike(cKey)}
                              className={`flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold transition-all ${
                                isLiked
                                  ? 'bg-[#A50044] text-white border border-[#EDBB00]'
                                  : 'text-slate-400 hover:text-white bg-white/5'
                              }`}
                            >
                              <ThumbsUp className="h-3 w-3" />
                              <span>{comment.likes + (isLiked ? 1 : 0)}</span>
                            </button>
                          </div>
                          <p className="text-xs text-slate-200">{comment.text}</p>
                        </div>
                      );
                    })
                  ) : (
                    <div className="rounded-xl border border-white/10 bg-[#001224] p-3 text-xs text-slate-400 italic text-center">
                      Fans are reacting to this breaking news across Catalan social networks.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t-2 border-[#004D98]/50 bg-[#001224] p-4 flex items-center justify-between">
              <div className="text-xs font-bold text-slate-300">
                Media Impact: <span className="font-black text-[#EDBB00]">+{selectedArticle.hypeImpact} Hype Rating</span>
              </div>
              <button
                onClick={() => {
                  sound.playClick();
                  setSelectedArticle(null);
                }}
                className="rounded-xl bg-[#EDBB00] px-5 py-2 text-xs font-black uppercase text-black hover:bg-[#ffe359] shadow-md transition-all"
              >
                Done Reading
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

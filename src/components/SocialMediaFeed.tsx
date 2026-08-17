import React, { useState } from 'react';
import { PlayerProfile, SocialPost } from '../types/game';
import { sound } from '../utils/sound';
import {
  Heart,
  Repeat2,
  MessageCircle,
  Share2,
  Flame,
  TrendingUp,
  RefreshCw,
  Send,
  Sparkles,
  CheckCircle2,
  X,
  BadgeAlert,
  Hash,
  Smile,
  AtSign
} from 'lucide-react';

interface SocialMediaFeedProps {
  player: PlayerProfile;
  posts: SocialPost[];
  onRefreshFeed: () => Promise<void>;
  isLoading?: boolean;
  onAddPlayerPost?: (text: string) => void;
}

type FeedFilterType = 'all' | 'fans' | 'teammates' | 'media' | 'haters';

export const SocialMediaFeed: React.FC<SocialMediaFeedProps> = ({
  player,
  posts,
  onRefreshFeed,
  isLoading = false,
  onAddPlayerPost,
}) => {
  const [filter, setFilter] = useState<FeedFilterType>('all');
  const [postLikes, setPostLikes] = useState<Record<string, boolean>>({});
  const [postReposts, setPostReposts] = useState<Record<string, boolean>>({});
  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [replyInputText, setReplyInputText] = useState('');
  const [playerDraftText, setPlayerDraftText] = useState('');
  const [showCompose, setShowCompose] = useState(false);
  const [localReplies, setLocalReplies] = useState<Record<string, Array<{
    id: string;
    author: string;
    handle: string;
    avatar: string;
    content: string;
    timestamp: string;
    likes: number;
    userLiked?: boolean;
  }>>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredPosts = posts.filter(post => {
    if (filter === 'all') return true;
    if (filter === 'fans') return post.authorType === 'fan' || post.authorType === 'club';
    if (filter === 'teammates') return post.authorType === 'teammate' || post.authorType === 'legend';
    if (filter === 'media') return post.authorType === 'media';
    if (filter === 'haters') return post.authorType === 'hater';
    return true;
  });

  const toggleLike = (postId: string) => {
    sound.playClick();
    setPostLikes(prev => ({
      ...prev,
      [postId]: !prev[postId],
    }));
  };

  const toggleRepost = (postId: string) => {
    sound.playClick();
    setPostReposts(prev => ({
      ...prev,
      [postId]: !prev[postId],
    }));
  };

  const handleShare = (postId: string, content: string) => {
    sound.playClick();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`📲 [BarçaFeed] "${content}" - @${player.firstName}${player.lastName}10`);
      setCopiedId(postId);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleSendReply = (postId: string) => {
    if (!replyInputText.trim()) return;
    sound.playQuestSuccess();

    const newReply = {
      id: `local_rep_${Date.now()}`,
      author: `${player.firstName} ${player.lastName}`,
      handle: `@${player.firstName}${player.lastName}10`,
      avatar: '👑',
      content: replyInputText.trim(),
      timestamp: 'Just now',
      likes: 1,
      userLiked: true,
    };

    setLocalReplies(prev => ({
      ...prev,
      [postId]: [...(prev[postId] || []), newReply],
    }));

    setReplyInputText('');
    setReplyOpenId(null);
  };

  const handlePublishPlayerPost = () => {
    if (!playerDraftText.trim()) return;
    sound.playQuestSuccess();
    if (onAddPlayerPost) {
      onAddPlayerPost(playerDraftText.trim());
    }
    setPlayerDraftText('');
    setShowCompose(false);
  };

  const getAuthorBadge = (type: SocialPost['authorType']) => {
    switch (type) {
      case 'club':
        return { label: 'FC BARCELONA', style: 'bg-gradient-to-r from-[#004D98] to-[#A50044] text-[#EDBB00] border-[#EDBB00]/40' };
      case 'teammate':
        return { label: 'TEAMMATE', style: 'bg-emerald-600/30 text-emerald-300 border-emerald-500/40' };
      case 'media':
        return { label: 'VERIFIED MEDIA', style: 'bg-sky-600/30 text-sky-300 border-sky-500/40' };
      case 'legend':
        return { label: 'BARÇA LEGEND', style: 'bg-[#EDBB00]/20 text-[#EDBB00] border-[#EDBB00]/40' };
      case 'hater':
        return { label: 'RIVAL FAN', style: 'bg-rose-500/20 text-rose-300 border-rose-500/30' };
      default:
        return { label: 'CULER FAN', style: 'bg-blue-500/20 text-blue-300 border-blue-500/30' };
    }
  };

  const getReactionIcon = (reaction: SocialPost['hypeReaction']) => {
    switch (reaction) {
      case 'fire':
        return <Flame className="h-3.5 w-3.5 text-rose-500 fill-rose-500" />;
      case 'hype':
        return <Sparkles className="h-3.5 w-3.5 text-[#EDBB00] fill-[#EDBB00]" />;
      case 'admiring':
        return <Heart className="h-3.5 w-3.5 text-pink-500 fill-pink-500" />;
      case 'skeptical':
        return <TrendingUp className="h-3.5 w-3.5 text-amber-400" />;
      case 'troll':
        return <BadgeAlert className="h-3.5 w-3.5 text-rose-400" />;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col h-full space-y-3">
      {/* Top Banner: BarçaFeed & Viral Meter */}
      <div className="rounded-xl border-2 border-[#004D98]/60 bg-[#001E3C] p-3 shadow-md space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-tr from-[#004D98] via-[#A50044] to-[#EDBB00] text-white shadow font-black text-xs">
              𝕏
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black uppercase tracking-wider text-white">
                  BarçaFeed Live
                </span>
                <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <div className="text-[10px] font-bold text-slate-300">
                Catalan Social Chatter & Fan Reactions
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                sound.playClick();
                setShowCompose(!showCompose);
              }}
              className="rounded-lg border border-[#EDBB00]/60 bg-[#EDBB00] px-2.5 py-1 text-[11px] font-black uppercase text-black hover:bg-[#ffe359] transition-all shadow-sm flex items-center gap-1"
            >
              <span>+ Post</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                onRefreshFeed();
              }}
              disabled={isLoading}
              className="flex items-center gap-1 rounded-lg border border-white/20 bg-[#001224] px-2 py-1 text-[11px] font-black uppercase text-[#EDBB00] hover:bg-[#004D98] hover:text-white transition-all disabled:opacity-50"
              title="Fetch new viral social posts via Gemini AI"
            >
              <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Live Social Sentiment Bar */}
        <div className="rounded-lg bg-[#001224] p-2 border border-white/10 space-y-1">
          <div className="flex items-center justify-between text-[10px] font-black">
            <span className="text-slate-300 flex items-center gap-1">
              <Flame className="h-3 w-3 text-[#EDBB00]" />
              <span>Viral Hype Score:</span>
            </span>
            <span className="text-[#EDBB00]">{player.stats.mediaHype}/100</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#001E3C] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-[#EDBB00] to-rose-500 transition-all duration-700"
              style={{ width: `${Math.max(5, Math.min(100, player.stats.mediaHype))}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[9px] text-slate-400 font-bold">
            <span>Trending: #{player.firstName}{player.lastName}10</span>
            <span>Fan Loyalty: {player.stats.fanLoyalty}%</span>
          </div>
        </div>

        {/* Compose Quick Post Box */}
        {showCompose && (
          <div className="rounded-xl border-2 border-[#EDBB00] bg-[#001224] p-3 space-y-2 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between text-xs">
              <span className="font-black text-[#EDBB00] flex items-center gap-1">
                <span>👑 Post as @{player.firstName}{player.lastName}10</span>
              </span>
              <button
                onClick={() => setShowCompose(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <textarea
              value={playerDraftText}
              onChange={e => setPlayerDraftText(e.target.value)}
              placeholder="Share thoughts with Blaugrana fans (e.g. 'Focused on the next match! Visca el Barça! 🔴🔵')"
              rows={2}
              className="w-full rounded-lg border border-white/20 bg-[#001E3C] p-2 text-xs text-white placeholder-slate-400 focus:border-[#EDBB00] focus:outline-none resize-none font-medium"
            />
            <div className="flex items-center justify-between">
              <div className="flex gap-1">
                {['#ViscaElBarça', '#LaMasia', '#LaPausa'].map(tag => (
                  <button
                    key={tag}
                    onClick={() => setPlayerDraftText(prev => `${prev} ${tag}`.trim())}
                    className="rounded bg-[#001E3C] px-1.5 py-0.5 text-[9px] font-bold text-slate-300 hover:text-[#EDBB00] border border-white/10"
                  >
                    {tag}
                  </button>
                ))}
              </div>
              <button
                onClick={handlePublishPlayerPost}
                disabled={!playerDraftText.trim()}
                className="rounded-lg bg-[#EDBB00] px-3 py-1 text-xs font-black uppercase text-black hover:bg-[#ffe359] transition-all disabled:opacity-40 flex items-center gap-1"
              >
                <Send className="h-3 w-3" />
                <span>Publish</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none">
        {(['all', 'fans', 'teammates', 'media', 'haters'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => {
              sound.playClick();
              setFilter(tab);
            }}
            className={`shrink-0 rounded-lg px-2.5 py-1 text-[10px] font-black uppercase transition-all ${
              filter === tab
                ? 'bg-[#EDBB00] text-black shadow-sm'
                : 'border border-[#004D98]/50 bg-[#001E3C] text-slate-300 hover:bg-[#002a52] hover:text-white'
            }`}
          >
            {tab === 'all' ? 'All Feed' : tab}
          </button>
        ))}
      </div>

      {/* Feed Posts Container */}
      <div className="flex-1 overflow-y-auto space-y-2.5 pr-0.5">
        {filteredPosts.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed border-[#004D98]/40 bg-[#001E3C]/50 p-6 text-center space-y-2">
            <MessageCircle className="h-8 w-8 text-[#EDBB00]/40 mx-auto" />
            <div className="text-xs font-black uppercase text-slate-300">No Posts in this feed</div>
            <p className="text-[11px] text-slate-400">
              Hit refresh to scan for latest tweets, locker room chatter, and media hype.
            </p>
          </div>
        ) : (
          filteredPosts.map(post => {
            const isLiked = !!postLikes[post.id];
            const isReposted = !!postReposts[post.id];
            const totalLikes = post.likes + (isLiked ? 1 : 0);
            const totalReposts = post.reposts + (isReposted ? 1 : 0);
            const badge = getAuthorBadge(post.authorType);
            const isReplyOpen = replyOpenId === post.id;
            const extraReplies = localReplies[post.id] || [];
            const allReplies = [...(post.replies || []), ...extraReplies];

            return (
              <div
                key={post.id}
                className="rounded-xl border-2 border-[#004D98]/50 bg-[#001E3C] p-3 space-y-2 transition-all hover:border-[#004D98] hover:bg-[#002347]"
              >
                {/* Author Info Bar */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#001224] border border-white/20 text-base shrink-0 shadow-inner">
                      {post.avatar || '👤'}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-black text-white leading-tight">
                          {post.author}
                        </span>
                        {post.isVerified && (
                          <CheckCircle2 className="h-3 w-3 text-sky-400 fill-sky-400" />
                        )}
                        <span className={`rounded px-1.5 py-0.2 text-[8px] font-black uppercase tracking-wider border ${badge.style}`}>
                          {badge.label}
                        </span>
                      </div>
                      <div className="text-[10px] font-medium text-slate-400">
                        {post.handle} • {post.timestamp}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {getReactionIcon(post.hypeReaction)}
                    {post.mediaBadge && (
                      <span className="rounded bg-[#A50044] px-1.5 py-0.5 text-[8.5px] font-black uppercase text-white border border-[#EDBB00]/30 shadow-sm">
                        {post.mediaBadge}
                      </span>
                    )}
                  </div>
                </div>

                {/* Content */}
                <p className="text-xs text-slate-100 font-medium leading-relaxed">
                  {post.content}
                </p>

                {/* Tag Pill */}
                {post.tag && (
                  <div className="flex items-center gap-1">
                    <span className="rounded bg-[#001224] px-2 py-0.5 text-[9.5px] font-bold text-[#EDBB00] border border-white/10 flex items-center gap-0.5">
                      <Hash className="h-2.5 w-2.5" />
                      <span>{post.tag.replace('#', '')}</span>
                    </span>
                  </div>
                )}

                {/* Interaction Footer */}
                <div className="flex items-center justify-between pt-1 border-t border-white/10 text-slate-400 text-xs">
                  {/* Reply Button */}
                  <button
                    onClick={() => {
                      sound.playClick();
                      setReplyOpenId(isReplyOpen ? null : post.id);
                    }}
                    className="flex items-center gap-1.5 hover:text-sky-400 transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span className="text-[11px] font-bold">{allReplies.length}</span>
                  </button>

                  {/* Repost Button */}
                  <button
                    onClick={() => toggleRepost(post.id)}
                    className={`flex items-center gap-1.5 transition-colors ${
                      isReposted ? 'text-emerald-400 font-black' : 'hover:text-emerald-400'
                    }`}
                  >
                    <Repeat2 className="h-3.5 w-3.5" />
                    <span className="text-[11px] font-bold">{totalReposts}</span>
                  </button>

                  {/* Like Button */}
                  <button
                    onClick={() => toggleLike(post.id)}
                    className={`flex items-center gap-1.5 transition-colors ${
                      isLiked ? 'text-rose-500 font-black' : 'hover:text-rose-400'
                    }`}
                  >
                    <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
                    <span className="text-[11px] font-bold">{totalLikes}</span>
                  </button>

                  {/* Share Button */}
                  <button
                    onClick={() => handleShare(post.id, post.content)}
                    className="flex items-center gap-1 hover:text-[#EDBB00] transition-colors"
                    title="Share Post"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    <span className="text-[10px] font-bold">
                      {copiedId === post.id ? 'Copied!' : ''}
                    </span>
                  </button>
                </div>

                {/* Replies Thread */}
                {allReplies.length > 0 && (
                  <div className="space-y-1.5 pt-1.5 border-t border-white/5 pl-3 border-l-2 border-[#004D98]">
                    {allReplies.map(reply => (
                      <div key={reply.id} className="rounded-lg bg-[#001224]/80 p-2 text-xs space-y-1">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-black text-white flex items-center gap-1">
                            <span>{reply.avatar}</span>
                            <span>{reply.author}</span>
                            <span className="text-slate-400 font-medium">{reply.handle}</span>
                          </span>
                          <span className="text-slate-400">{reply.timestamp}</span>
                        </div>
                        <p className="text-[11px] text-slate-200">{reply.content}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Inline Reply Input Box */}
                {isReplyOpen && (
                  <div className="pt-2 flex items-center gap-2">
                    <input
                      type="text"
                      value={replyInputText}
                      onChange={e => setReplyInputText(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSendReply(post.id)}
                      placeholder={`Reply to ${post.handle}...`}
                      className="flex-1 rounded-lg border border-white/20 bg-[#001224] px-2.5 py-1 text-xs text-white placeholder-slate-400 focus:border-[#EDBB00] focus:outline-none"
                    />
                    <button
                      onClick={() => handleSendReply(post.id)}
                      disabled={!replyInputText.trim()}
                      className="rounded-lg bg-[#EDBB00] px-3 py-1 text-xs font-black uppercase text-black hover:bg-[#ffe359] transition-all disabled:opacity-40"
                    >
                      Reply
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

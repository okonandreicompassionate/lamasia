import React, { useState } from 'react';
import { PlayerProfile, InventoryItem, Quest, Relationship, NewsItem, SocialPost, TransferRumor } from '../types/game';
import { RadarChart } from './RadarChart';
import { LaMasiaNewsWidget } from './LaMasiaNewsWidget';
import { SocialMediaFeed } from './SocialMediaFeed';
import { TransferRumorsWidget } from './TransferRumorsWidget';
import { sound } from '../utils/sound';
import { 
  Activity, 
  Briefcase, 
  Compass, 
  Users, 
  Sparkles, 
  MessageSquare, 
  ShoppingBag, 
  CheckCircle2, 
  Lock, 
  ChevronRight,
  TrendingUp,
  Heart,
  Award,
  DollarSign,
  Newspaper,
  Flame,
  Radio,
  Share2,
  AtSign
} from 'lucide-react';

interface DynamicSidebarProps {
  player: PlayerProfile;
  newsFeed?: NewsItem[];
  socialFeed?: SocialPost[];
  rumors?: TransferRumor[];
  onRefreshNews?: () => Promise<void>;
  onRefreshSocialFeed?: () => Promise<void>;
  onRefreshRumors?: () => Promise<void>;
  isNewsLoading?: boolean;
  isSocialLoading?: boolean;
  isRumorsLoading?: boolean;
  onInteractRumor?: (rumorId: string, actionType: 'leverage' | 'loyalty' | 'leak') => void;
  onAddPlayerPost?: (text: string) => void;
  onEquipItem: (itemId: string) => void;
  onOpenShop: () => void;
  onOpenChatWithCharacter: (relationship: Relationship) => void;
}

type TabType = 'attributes' | 'social' | 'rumors' | 'news' | 'inventory' | 'quests' | 'relationships';

export const DynamicSidebar: React.FC<DynamicSidebarProps> = ({
  player,
  newsFeed = [],
  socialFeed = [],
  rumors = [],
  onRefreshNews = async () => {},
  onRefreshSocialFeed = async () => {},
  onRefreshRumors = async () => {},
  isNewsLoading = false,
  isSocialLoading = false,
  isRumorsLoading = false,
  onInteractRumor,
  onAddPlayerPost,
  onEquipItem,
  onOpenShop,
  onOpenChatWithCharacter,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('attributes');
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

  const activeNewsFeed = newsFeed.length > 0 ? newsFeed : (player.newsFeed || []);
  const activeSocialFeed = socialFeed.length > 0 ? socialFeed : (player.socialFeed || []);
  const activeRumors = rumors.length > 0 ? rumors : (player.transferRumors || []);
  const latestNews = activeNewsFeed[0];

  const getRarityBadgeColor = (rarity: string) => {
    switch (rarity) {
      case 'legendary':
        return 'border-amber-400/50 bg-amber-500/20 text-amber-300';
      case 'epic':
        return 'border-purple-400/50 bg-purple-500/20 text-purple-300';
      case 'rare':
        return 'border-blue-400/50 bg-blue-500/20 text-blue-300';
      default:
        return 'border-slate-600 bg-slate-800/60 text-slate-300';
    }
  };

  const getAffinityColor = (affinity: number) => {
    if (affinity >= 70) return 'text-emerald-400 bg-emerald-500/20 border-emerald-500/30';
    if (affinity >= 40) return 'text-blue-400 bg-blue-500/20 border-blue-500/30';
    if (affinity >= 0) return 'text-amber-400 bg-amber-500/20 border-amber-500/30';
    return 'text-rose-400 bg-rose-500/20 border-rose-500/30';
  };

  return (
    <aside className="flex flex-col h-full rounded-2xl border-2 border-[#004D98]/50 bg-[#001224] shadow-2xl overflow-hidden">
      {/* Sidebar Header with Player Snapshot */}
      <div className="border-b border-[#004D98]/40 p-3.5 bg-gradient-to-r from-[#A50044]/60 via-[#004D98]/50 to-[#001224]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EDBB00] border-2 border-white font-black text-black shadow-md">
              <span className="text-base font-black">#{player.avatarStyle.jerseyNumber}</span>
            </div>
            <div>
              <div className="text-sm font-black text-white leading-tight uppercase tracking-tight">
                {player.firstName} <span className="text-[#EDBB00]">{player.lastName}</span>
              </div>
              <div className="text-[11px] font-bold text-blue-200">
                {player.archetype} • <span className="text-white bg-[#A50044] px-1.5 py-0.2 rounded font-black">{player.position}</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] font-black uppercase tracking-widest text-white/80">Overall</div>
            <div className="text-2xl font-black text-[#EDBB00] leading-none">{player.stats.overall}</div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs (7 Tabs) */}
      <div className="grid grid-cols-7 border-b border-[#004D98]/40 bg-[#001E3C] p-1 gap-0.5">
        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('attributes');
          }}
          className={`flex flex-col items-center justify-center py-2 rounded-lg text-[9px] font-black uppercase tracking-tight transition-all ${
            activeTab === 'attributes'
              ? 'bg-[#004D98] text-white border-b-2 border-[#EDBB00] shadow-md'
              : 'text-slate-400 hover:bg-white/5 hover:text-white'
          }`}
        >
          <Activity className="h-3.5 w-3.5 mb-0.5 text-[#EDBB00]" />
          <span>Stats</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('social');
          }}
          className={`relative flex flex-col items-center justify-center py-2 rounded-lg text-[9px] font-black uppercase tracking-tight transition-all ${
            activeTab === 'social'
              ? 'bg-[#004D98] text-white border-b-2 border-[#EDBB00] shadow-md'
              : 'text-slate-400 hover:bg-white/5 hover:text-white'
          }`}
        >
          <Share2 className="h-3.5 w-3.5 mb-0.5 text-[#EDBB00]" />
          <span>Feed</span>
          {activeSocialFeed.length > 0 && (
            <span className="absolute top-1 right-1 flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          )}
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('rumors');
          }}
          className={`relative flex flex-col items-center justify-center py-2 rounded-lg text-[9px] font-black uppercase tracking-tight transition-all ${
            activeTab === 'rumors'
              ? 'bg-rose-900/80 text-white border-b-2 border-[#EDBB00] shadow-md'
              : 'text-slate-400 hover:bg-white/5 hover:text-white'
          }`}
        >
          <Flame className={`h-3.5 w-3.5 mb-0.5 ${player.stats.mediaHype >= 70 ? 'text-rose-400 animate-bounce' : 'text-[#EDBB00]'}`} />
          <span>Rumors</span>
          {activeRumors.length > 0 && (
            <span className={`absolute top-1 right-0.5 flex h-2 w-2 rounded-full ${player.stats.mediaHype >= 70 ? 'bg-rose-500 animate-ping' : 'bg-amber-400'}`} />
          )}
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('news');
          }}
          className={`relative flex flex-col items-center justify-center py-2 rounded-lg text-[9px] font-black uppercase tracking-tight transition-all ${
            activeTab === 'news'
              ? 'bg-[#004D98] text-white border-b-2 border-[#EDBB00] shadow-md'
              : 'text-slate-400 hover:bg-white/5 hover:text-white'
          }`}
        >
          <Newspaper className="h-3.5 w-3.5 mb-0.5 text-[#EDBB00]" />
          <span>News</span>
          {activeNewsFeed.length > 0 && (
            <span className="absolute top-1 right-1 flex h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
          )}
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('inventory');
          }}
          className={`relative flex flex-col items-center justify-center py-2 rounded-lg text-[9px] font-black uppercase tracking-tight transition-all ${
            activeTab === 'inventory'
              ? 'bg-[#004D98] text-white border-b-2 border-[#EDBB00] shadow-md'
              : 'text-slate-400 hover:bg-white/5 hover:text-white'
          }`}
        >
          <Briefcase className="h-3.5 w-3.5 mb-0.5 text-[#EDBB00]" />
          <span>Gear</span>
          {player.inventory.some(i => i.rarity === 'legendary') && (
            <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-[#EDBB00] animate-ping" />
          )}
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('quests');
          }}
          className={`relative flex flex-col items-center justify-center py-2 rounded-lg text-[9px] font-black uppercase tracking-tight transition-all ${
            activeTab === 'quests'
              ? 'bg-[#004D98] text-white border-b-2 border-[#EDBB00] shadow-md'
              : 'text-slate-400 hover:bg-white/5 hover:text-white'
          }`}
        >
          <Compass className="h-3.5 w-3.5 mb-0.5 text-[#EDBB00]" />
          <span>Quests</span>
          <span className="absolute top-1 right-0.5 flex h-3 w-3 items-center justify-center rounded-full bg-[#A50044] text-[7px] font-black text-white">
            {player.quests.filter(q => !q.isCompleted).length}
          </span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('relationships');
          }}
          className={`flex flex-col items-center justify-center py-2 rounded-lg text-[9px] font-black uppercase tracking-tight transition-all ${
            activeTab === 'relationships'
              ? 'bg-[#004D98] text-white border-b-2 border-[#EDBB00] shadow-md'
              : 'text-slate-400 hover:bg-white/5 hover:text-white'
          }`}
        >
          <Users className="h-3.5 w-3.5 mb-0.5 text-[#EDBB00]" />
          <span>Contacts</span>
        </button>
      </div>

      {/* Tab Content Body */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* ================= TAB 1: ATTRIBUTES & RADAR ================= */}
        {activeTab === 'attributes' && (
          <div className="space-y-4">
            {/* Mini Breaking Press Ticker inside Stats tab */}
            {latestNews && (
              <div
                onClick={() => {
                  sound.playClick();
                  setActiveTab('news');
                }}
                className="cursor-pointer rounded-xl border border-[#EDBB00]/40 bg-gradient-to-r from-[#A50044]/30 to-[#001E3C] p-2.5 hover:border-[#EDBB00] transition-all flex items-center justify-between gap-2 shadow-sm"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EDBB00] text-black font-black">
                    <Radio className="h-3.5 w-3.5 animate-pulse" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[9px] font-black uppercase tracking-widest text-[#EDBB00] flex items-center gap-1">
                      <span>{latestNews.outlet}</span>
                      <span>•</span>
                      <span className="text-white">+{latestNews.hypeImpact} Hype</span>
                    </div>
                    <div className="text-[11px] font-bold text-white truncate">
                      {latestNews.headline}
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#EDBB00] shrink-0" />
              </div>
            )}

            {/* Visual Radar Polygon */}
            <div className="rounded-xl border border-[#004D98]/50 bg-[#001E3C]/80 p-2.5 shadow-inner">
              <div className="text-[11px] font-black uppercase tracking-widest text-[#EDBB00] text-center mb-1">
                La Masia Skill Radar
              </div>
              <RadarChart stats={player.stats} size={200} />
            </div>

            {/* 8 Key Attributes Grid */}
            <div>
              <div className="text-xs font-black uppercase tracking-widest text-[#EDBB00] mb-2 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#EDBB00]" />
                <span>Core Football Attributes</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Pace (PAC)', value: player.stats.pace, color: 'text-sky-300' },
                  { label: 'Shooting (SHO)', value: player.stats.shooting, color: 'text-rose-400' },
                  { label: 'Passing (PAS)', value: player.stats.passing, color: 'text-blue-300' },
                  { label: 'Dribbling (DRI)', value: player.stats.dribbling, color: 'text-[#EDBB00]' },
                  { label: 'Defending (DEF)', value: player.stats.defending, color: 'text-emerald-400' },
                  { label: 'Physical (PHY)', value: player.stats.physical, color: 'text-purple-300' },
                  { label: 'Vision / DNA (VIS)', value: player.stats.vision, color: 'text-[#EDBB00] font-black' },
                  { label: 'Composure (CMP)', value: player.stats.composure, color: 'text-indigo-200' },
                ].map(attr => (
                  <div
                    key={attr.label}
                    className="flex items-center justify-between rounded-lg border border-[#004D98]/60 bg-[#001E3C] px-2.5 py-1.5 shadow-sm"
                  >
                    <span className="text-[11px] font-bold text-white/90">{attr.label}</span>
                    <span className={`text-xs font-black ${attr.color}`}>{attr.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Psychological & Academy Status Bars */}
            <div className="space-y-2.5 pt-1">
              <div className="text-xs font-black uppercase tracking-widest text-[#EDBB00] flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5 text-[#004D98]" />
                <span>Vitals & Academy Standing</span>
              </div>

              {[
                { label: 'Energy / Match Fitness', value: player.stats.stamina, color: 'bg-emerald-400', icon: '⚡' },
                { label: 'Morale & Confidence', value: player.stats.morale, color: 'bg-[#EDBB00]', icon: '🔥' },
                { label: 'Míster Belmonte Trust', value: player.stats.coachTrust, color: 'bg-blue-400', icon: '📋' },
                { label: 'Media Hype & Stardom', value: player.stats.mediaHype, color: 'bg-purple-400', icon: '🎙️' },
                { label: 'Fan Loyalty & Respect', value: player.stats.fanLoyalty, color: 'bg-[#A50044]', icon: '👑' },
                { label: 'Family Happiness', value: player.stats.familyHappiness, color: 'bg-pink-400', icon: '❤️' },
              ].map(stat => (
                <div key={stat.label} className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span className="text-white/90 flex items-center gap-1">
                      <span>{stat.icon}</span>
                      <span>{stat.label}</span>
                    </span>
                    <span className="font-black text-white">{stat.value}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#001E3C] border border-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${stat.color} transition-all duration-500`}
                      style={{ width: `${Math.max(5, Math.min(100, stat.value))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 2: BARÇAFEED SOCIAL MEDIA ================= */}
        {activeTab === 'social' && (
          <SocialMediaFeed
            player={player}
            posts={activeSocialFeed}
            onRefreshFeed={onRefreshSocialFeed}
            isLoading={isSocialLoading}
            onAddPlayerPost={onAddPlayerPost}
          />
        )}

        {/* ================= TAB 3: TRANSFER RUMORS & INQUIRIES ================= */}
        {activeTab === 'rumors' && (
          <TransferRumorsWidget
            player={player}
            rumors={activeRumors}
            onRefreshRumors={onRefreshRumors}
            isLoading={isRumorsLoading}
            onInteractRumor={onInteractRumor}
          />
        )}

        {/* ================= TAB 4: LA MASIA NEWS & HEADLINES ================= */}
        {activeTab === 'news' && (
          <LaMasiaNewsWidget
            player={player}
            newsFeed={activeNewsFeed}
            onRefreshNews={onRefreshNews}
            isLoading={isNewsLoading}
          />
        )}

        {/* ================= TAB 4: INVENTORY & EQUIPMENT ================= */}
        {activeTab === 'inventory' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-widest text-[#EDBB00]">
                Possessions & Gear ({player.inventory.length})
              </span>
              <button
                onClick={() => {
                  sound.playClick();
                  onOpenShop();
                }}
                className="flex items-center gap-1 text-[11px] font-black text-[#EDBB00] hover:underline"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Spend Store</span>
              </button>
            </div>

            {/* Inventory Items List */}
            <div className="space-y-2">
              {player.inventory.map(item => (
                <div
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className={`group relative flex items-start gap-3 rounded-xl border p-2.5 transition-all cursor-pointer ${
                    item.equipped
                      ? 'border-[#EDBB00] bg-[#004D98]/30 shadow-md'
                      : 'border-[#004D98]/40 bg-[#001E3C] hover:border-[#004D98] hover:bg-[#002a52]'
                  }`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#001224] text-xl border border-white/15">
                    {item.icon}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-black text-white truncate">{item.name}</span>
                      <span
                        className={`rounded px-1.5 py-0.2 text-[9px] font-black uppercase border ${getRarityBadgeColor(
                          item.rarity
                        )}`}
                      >
                        {item.rarity}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-300 line-clamp-1 mt-0.5">{item.description}</p>

                    {/* Stat buffs display */}
                    {item.statBuffs && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {Object.entries(item.statBuffs).map(([statName, val]) => (
                          <span
                            key={statName}
                            className="rounded bg-emerald-500/20 border border-emerald-500/40 px-1 text-[9px] font-black text-emerald-300"
                          >
                            +{val} {statName.toUpperCase()}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {item.category === 'boots' && (
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        sound.playClick();
                        onEquipItem(item.id);
                      }}
                      className={`shrink-0 rounded-lg px-2 py-1 text-[10px] font-black uppercase transition-colors ${
                        item.equipped
                          ? 'bg-[#EDBB00] text-black shadow-sm'
                          : 'bg-[#004D98] text-white hover:bg-[#005bb5]'
                      }`}
                    >
                      {item.equipped ? 'Equipped' : 'Equip'}
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Item Inspector Modal Popup if clicked */}
            {selectedItem && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                <div className="w-full max-w-sm rounded-2xl border-2 border-[#EDBB00] bg-[#001224] p-5 shadow-2xl space-y-4 text-white">
                  <div className="flex items-center gap-3">
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#001E3C] text-3xl border border-white/20">
                      {selectedItem.icon}
                    </div>
                    <div>
                      <div className="text-base font-black text-white">{selectedItem.name}</div>
                      <span
                        className={`inline-block rounded px-2 py-0.5 text-[10px] font-black uppercase border mt-1 ${getRarityBadgeColor(
                          selectedItem.rarity
                        )}`}
                      >
                        {selectedItem.rarity} {selectedItem.category}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-200 leading-relaxed">{selectedItem.description}</p>

                  {selectedItem.statBuffs && (
                    <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 p-3 space-y-1.5">
                      <div className="text-[11px] font-black uppercase text-emerald-300">Stat Enhancements</div>
                      <div className="grid grid-cols-2 gap-2 text-xs font-bold text-emerald-100">
                        {Object.entries(selectedItem.statBuffs).map(([k, v]) => (
                          <div key={k}>
                            • +{v} {k.toUpperCase()}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedItem.passiveBonusDescription && (
                    <div className="rounded-xl border border-[#EDBB00]/40 bg-[#EDBB00]/15 p-2.5 text-xs text-[#EDBB00]">
                      ✨ <span className="font-black">Trait Perk:</span> {selectedItem.passiveBonusDescription}
                    </div>
                  )}

                  <div className="flex gap-2 pt-2">
                    {selectedItem.category === 'boots' && (
                      <button
                        onClick={() => {
                          sound.playClick();
                          onEquipItem(selectedItem.id);
                          setSelectedItem(null);
                        }}
                        className="flex-1 rounded-xl bg-[#EDBB00] py-2.5 text-xs font-black text-black hover:bg-[#ffe359] shadow-md uppercase"
                      >
                        {selectedItem.equipped ? 'Unequip Cleats' : 'Equip For Matches'}
                      </button>
                    )}
                    <button
                      onClick={() => setSelectedItem(null)}
                      className="flex-1 rounded-xl border border-white/20 bg-[#001E3C] py-2.5 text-xs font-black text-white hover:bg-[#002a52] uppercase"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 3: QUESTS & OBJECTIVES ================= */}
        {activeTab === 'quests' && (
          <div className="space-y-3">
            <div className="text-xs font-black uppercase tracking-widest text-[#EDBB00] flex items-center justify-between">
              <span>Active Quests & Milestones</span>
              <span className="text-[11px] font-bold text-blue-200">
                {player.quests.filter(q => q.isCompleted).length}/{player.quests.length} Done
              </span>
            </div>

            <div className="space-y-2.5">
              {player.quests.map(quest => (
                <div
                  key={quest.id}
                  className={`rounded-xl border p-3 transition-all ${
                    quest.isCompleted
                      ? 'border-emerald-500/50 bg-emerald-500/10'
                      : 'border-[#004D98]/50 bg-[#001E3C]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {quest.isCompleted ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Award className="h-4 w-4 text-[#EDBB00] shrink-0" />
                      )}
                      <span
                        className={`text-xs font-black ${
                          quest.isCompleted ? 'text-emerald-300 line-through' : 'text-white'
                        }`}
                      >
                        {quest.title}
                      </span>
                    </div>
                    <span className="rounded bg-[#001224] px-1.5 py-0.5 text-[9px] font-black uppercase text-slate-300 border border-white/10">
                      {quest.category}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-300 mt-1 leading-normal">{quest.description}</p>

                  <div className="mt-2 space-y-1">
                    <div className="flex justify-between text-[10px] font-bold text-slate-300">
                      <span>Target: {quest.target}</span>
                      <span className="font-black text-[#EDBB00]">{quest.progress}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#001224] border border-white/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          quest.isCompleted ? 'bg-emerald-400' : 'bg-[#EDBB00]'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(5, quest.progress))}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-2 rounded-lg bg-[#001224] p-1.5 text-[10px] text-[#EDBB00] font-bold flex items-center justify-between border border-white/10">
                    <span>🎁 Reward: {quest.rewardText}</span>
                    {quest.rewardMoney && (
                      <span className="font-black text-emerald-400">+€{quest.rewardMoney}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 4: RELATIONSHIPS & CONTACTS ================= */}
        {activeTab === 'relationships' && (
          <div className="space-y-3">
            <div className="text-xs font-black uppercase tracking-widest text-[#EDBB00] flex items-center justify-between">
              <span>Inner Circle & Contacts</span>
              <span className="text-[10px] font-bold text-slate-400">Tap to Call / Chat</span>
            </div>

            <div className="space-y-2">
              {player.relationships.map(rel => (
                <div
                  key={rel.id}
                  className="rounded-xl border border-[#004D98]/50 bg-[#001E3C] p-2.5 transition-all hover:border-[#004D98]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{rel.avatar}</span>
                      <div>
                        <div className="text-xs font-black text-white">{rel.name}</div>
                        <div className="text-[10px] font-bold text-blue-200">{rel.role}</div>
                      </div>
                    </div>

                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-black uppercase ${getAffinityColor(
                        rel.affinity
                      )}`}
                    >
                      {rel.status} ({rel.affinity})
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-300 mt-1.5 line-clamp-2">{rel.description}</p>

                  {rel.lastMessage && (
                    <div className="mt-2 rounded-lg bg-[#001224] p-2 text-[10px] italic text-slate-200 border-l-2 border-[#EDBB00]">
                      "{rel.lastMessage}"
                    </div>
                  )}

                  <div className="mt-2 flex justify-end">
                    <button
                      onClick={() => {
                        sound.playClick();
                        onOpenChatWithCharacter(rel);
                      }}
                      className="flex items-center gap-1.5 rounded-lg border border-white/20 bg-[#004D98] px-3 py-1 text-[11px] font-black text-white hover:bg-[#005bb5] active:scale-95 transition-all shadow-sm"
                    >
                      <MessageSquare className="h-3 w-3 text-[#EDBB00]" />
                      <span>Chat / Call</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sidebar Footer: Quick Action Buttons */}
      <div className="border-t border-[#004D98]/40 bg-[#001E3C] p-3 flex gap-2">
        <button
          onClick={() => {
            sound.playClick();
            onOpenShop();
          }}
          className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-[#A50044] hover:bg-[#b8004c] py-2.5 text-xs font-black text-white active:scale-95 transition-all shadow-md uppercase tracking-wider"
        >
          <DollarSign className="h-3.5 w-3.5 text-[#EDBB00]" />
          <span>Spend Money</span>
        </button>
      </div>
    </aside>
  );
};

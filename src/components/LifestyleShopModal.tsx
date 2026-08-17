import React, { useState } from 'react';
import { PlayerProfile, InventoryItem, ItemCategory } from '../types/game';
import { SHOP_CATALOGUE } from '../data/defaultData';
import { sound } from '../utils/sound';
import { 
  ShoppingBag, 
  X, 
  Coins, 
  Sparkles, 
  Check, 
  Lock, 
  TrendingUp, 
  Heart, 
  Home, 
  Zap, 
  Crown,
  Car
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface LifestyleShopModalProps {
  player: PlayerProfile;
  onClose: () => void;
  onPurchaseItem: (item: InventoryItem) => void;
}

export const LifestyleShopModal: React.FC<LifestyleShopModalProps> = ({
  player,
  onClose,
  onPurchaseItem,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ItemCategory | 'all'>('all');
  const [purchaseSuccessItem, setPurchaseSuccessItem] = useState<string | null>(null);

  const categories: Array<{ id: ItemCategory | 'all'; label: string; icon: string }> = [
    { id: 'all', label: 'All Items', icon: '🛍️' },
    { id: 'boots', label: 'Pro Boots', icon: '👟' },
    { id: 'tech', label: 'Recovery Tech', icon: '🦺' },
    { id: 'luxury', label: 'Lifestyle & Staff', icon: '⌚' },
    { id: 'gift', label: 'Family & Charity', icon: '🏡' },
    { id: 'vehicle', label: 'Supercars', icon: '🏎️' },
    { id: 'real_estate', label: 'Luxury Villas', icon: '🏰' },
  ];

  const filteredItems = selectedCategory === 'all'
    ? SHOP_CATALOGUE
    : SHOP_CATALOGUE.filter(i => i.category === selectedCategory);

  const handleBuy = (item: InventoryItem) => {
    if (!item.price || player.bankBalance < item.price) {
      sound.playTension();
      return;
    }

    sound.playCashMoney();
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#EDBB00', '#004D98', '#A50044'],
    });

    onPurchaseItem(item);
    setPurchaseSuccessItem(item.name);
    setTimeout(() => setPurchaseSuccessItem(null), 3000);
  };

  const getRarityBadge = (rarity: string) => {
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="flex flex-col h-[90vh] w-full max-w-4xl rounded-2xl border-2 border-[#EDBB00] bg-[#001224] shadow-2xl overflow-hidden text-white">
        {/* Shop Header */}
        <div className="border-b-4 border-[#EDBB00] p-5 bg-[#A50044] flex flex-wrap items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#004D98] border-2 border-white text-2xl shadow-lg text-white">
              🛍️
            </div>
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-[#EDBB00]">
                Passeig de Gràcia & Sports Tech Hub
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white uppercase italic tracking-tight">
                Lifestyle & Performance Store
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Live Bank Balance Display */}
            <div className="flex items-center gap-2 rounded-xl border border-white/30 bg-black/30 px-4 py-2 shadow-inner">
              <Coins className="h-5 w-5 text-[#EDBB00]" />
              <div>
                <div className="text-[10px] uppercase font-black text-white/80 leading-none">Your Balance</div>
                <div className="text-base font-black text-[#EDBB00]">€{player.bankBalance.toLocaleString()}</div>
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
        </div>

        {/* Category Pills */}
        <div className="border-b border-[#004D98]/40 bg-[#001E3C] p-2.5 flex items-center gap-2 overflow-x-auto">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => {
                sound.playClick();
                setSelectedCategory(cat.id);
              }}
              className={`flex items-center gap-1.5 shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-black uppercase tracking-tight transition-all ${
                selectedCategory === cat.id
                  ? 'bg-[#EDBB00] text-black shadow-md'
                  : 'border border-[#004D98]/60 bg-[#001224] text-slate-300 hover:bg-[#004D98] hover:text-white'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Purchase Notification banner */}
        {purchaseSuccessItem && (
          <div className="bg-emerald-600/30 border-b border-emerald-400 p-2 text-center text-xs font-black text-emerald-300 uppercase">
            🎉 Successfully purchased {purchaseSuccessItem}! Added to your inventory & stats boosted.
          </div>
        )}

        {/* Items Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#001E3C]">
          {filteredItems.map(item => {
            const isOwned = player.inventory.some(i => i.id === item.id || i.name === item.name);
            const canAfford = player.bankBalance >= (item.price || 0);

            return (
              <div
                key={item.id}
                className={`relative flex flex-col justify-between rounded-2xl border-2 p-4 transition-all ${
                  isOwned
                    ? 'border-emerald-500/50 bg-emerald-950/20 opacity-90'
                    : 'border-[#004D98]/60 bg-[#001224] hover:border-[#004D98] shadow-md'
                }`}
              >
                <div>
                  {/* Top Bar: Icon, Name, Rarity */}
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#001E3C] text-2xl border border-white/20 shadow">
                        {item.icon}
                      </div>
                      <div>
                        <div className="text-sm font-black text-white">{item.name}</div>
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-[9px] font-black uppercase border mt-0.5 ${getRarityBadge(
                            item.rarity
                          )}`}
                        >
                          {item.rarity} {item.category}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-sm font-black text-[#EDBB00]">
                        €{item.price?.toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed mb-3">{item.description}</p>

                  {/* Stat Boosts & Perks */}
                  {item.statBuffs && (
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {Object.entries(item.statBuffs).map(([stat, val]) => (
                        <span
                          key={stat}
                          className="rounded-md bg-emerald-500/20 border border-emerald-500/40 px-2 py-0.5 text-[10px] font-black text-emerald-300"
                        >
                          +{val} {stat.toUpperCase()}
                        </span>
                      ))}
                    </div>
                  )}

                  {item.passiveBonusDescription && (
                    <div className="rounded-lg bg-[#EDBB00]/15 border border-[#EDBB00]/30 p-2 text-[11px] text-[#EDBB00] mb-3 font-bold">
                      ✨ <span className="font-black">Perk:</span> {item.passiveBonusDescription}
                    </div>
                  )}
                </div>

                {/* Purchase Button */}
                <div className="pt-3 border-t border-white/10 flex justify-end">
                  {isOwned ? (
                    <button
                      disabled
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 px-4 py-2 text-xs font-black text-emerald-300 cursor-default uppercase"
                    >
                      <Check className="h-4 w-4" />
                      <span>Owned & Active</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleBuy(item)}
                      disabled={!canAfford}
                      className={`flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-black uppercase transition-all ${
                        canAfford
                          ? 'bg-[#EDBB00] text-black hover:bg-[#ffe359] shadow-md active:scale-95'
                          : 'bg-[#001E3C] text-slate-500 border border-white/10 cursor-not-allowed'
                      }`}
                    >
                      <ShoppingBag className="h-4 w-4" />
                      <span>{canAfford ? 'Purchase' : 'Insufficient Funds'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect, useCallback } from 'react';
import { 
  PlayerProfile, 
  StoryScene, 
  Relationship, 
  InventoryItem, 
  ContractProposal,
  Quest,
  SocialPost,
  TransferRumor
} from './types/game';
import { INITIAL_PLAYER_PROFILE, INITIAL_NEWS_FEED, INITIAL_SOCIAL_FEED, INITIAL_TRANSFER_RUMORS } from './data/defaultData';
import { Navbar } from './components/Navbar';
import { DynamicSidebar } from './components/DynamicSidebar';
import { StoryAdventure } from './components/StoryAdventure';
import { CharacterCreator } from './components/CharacterCreator';
import { CharacterChatModal } from './components/CharacterChatModal';
import { LifestyleShopModal } from './components/LifestyleShopModal';
import { ContractNegotiationModal } from './components/ContractNegotiationModal';
import { ImageGenerationStudioModal } from './components/ImageGenerationStudioModal';
import { SaveLoadModal } from './components/SaveLoadModal';
import { AuthModal } from './components/AuthModal';
import { supabase, isSupabaseConfigured } from './lib/supabaseClient';
import { 
  savePlayerProfileToSupabase, 
  loadPlayerProfileFromSupabase,
  saveGameStateToSupabase 
} from './services/supabaseStorage';
import { User as SupabaseUser } from '@supabase/supabase-js';
import { sound } from './utils/sound';
import confetti from 'canvas-confetti';

const INITIAL_SCENE: StoryScene = {
  id: 'scene_init_1',
  chapterNumber: 1,
  week: 1,
  title: 'Induction at Ciutat Esportiva: The Cruyffian Trial',
  location: 'Ciutat Esportiva Joan Gamper - Pitch 3 (Sant Joan Despí)',
  narrativeText: `The morning mist rises off the immaculate hybrid turf of Pitch 3. You stand in your crisp Blaugrana training bib alongside fifteen of the world's most gifted teenage prospects. At the center circle, veteran Juvenil A Head Coach Carles Belmonte taps a ball with his boot, his whistle glinting in the Mediterranean sun.

"Welcome to Juvenil A," Belmonte's voice booms across the pitch. "Forget how many followers you have on TikTok. Forget what your agents promised your families. In this academy, there is only one religion: Position, Possession, and Pressure. In 30 seconds, we begin the high-intensity 8v2 rondo. The ball moves faster than any human can sprint. Show me if you possess the DNA."

Behind the perimeter fencing, several first-team scouts and your agent Jorge "El Tiburón" Méndez are already watching intently with espresso cups in hand.`,
  choices: [
    {
      id: 'choice_1',
      text: 'Step into the middle of the rondo with single-touch "La Pausa" distribution to dictate the tempo',
      category: 'Tactical',
      risk: 'Safe',
      statHint: '+2 Vision, +Coach Trust',
      consequencePreview: 'Shows positional intelligence and earns immediate respect from the coaching staff.',
    },
    {
      id: 'choice_2',
      text: 'Pull off an audacious nutmeg on the pressing defender followed by a no-look through pass',
      category: 'Skill',
      risk: 'Moderate',
      statHint: '+3 Dribbling, +Media Hype',
      consequencePreview: 'Electric highlight moment that makes scouts gasp, but risks coach critique if misjudged.',
    },
    {
      id: 'choice_3',
      text: 'Show relentless physical intensity: Slide-tackle cleanly to win back possession and spray out to the wing',
      category: 'Tactical',
      risk: 'Moderate',
      statHint: '+2 Defending, +2 Composure',
      consequencePreview: 'Establishes commanding leadership and fearlessness on the pitch.',
    },
  ],
  matchState: undefined,
  imagePrompt: 'A 16 year old soccer prodigy in FC Barcelona training kit controlling the ball with masterclass vision during an intense 8v2 rondo drill on a sun-drenched Catalan training pitch.',
  timestamp: 'Week 1',
};

export function App() {
  // Supabase Auth state
  const [currentUser, setCurrentUser] = useState<SupabaseUser | null>(null);

  useEffect(() => {
    if (supabase) {
      // Get initial session
      supabase.auth.getSession().then(async ({ data: { session } }) => {
        const user = session?.user ?? null;
        setCurrentUser(user);

        // If user is already logged in, try loading cloud profile
        if (user && isSupabaseConfigured) {
          const res = await loadPlayerProfileFromSupabase(user.id, INITIAL_PLAYER_PROFILE);
          if (res.success && res.player) {
            setPlayer(res.player);
          }
        }
      });

      // Listen for auth state changes
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange(async (_event, session) => {
        const user = session?.user ?? null;
        setCurrentUser(user);

        if (user && isSupabaseConfigured) {
          const res = await loadPlayerProfileFromSupabase(user.id, INITIAL_PLAYER_PROFILE);
          if (res.success && res.player) {
            setPlayer(res.player);
          }
        }
      });

      return () => subscription.unsubscribe();
    }
  }, []);

  // Main game state
  const [player, setPlayer] = useState<PlayerProfile>(() => {
    try {
      const saved = localStorage.getItem('lamasia_autosave_player');
      return saved ? JSON.parse(saved) : INITIAL_PLAYER_PROFILE;
    } catch {
      return INITIAL_PLAYER_PROFILE;
    }
  });

  const [currentScene, setCurrentScene] = useState<StoryScene>(() => {
    try {
      const saved = localStorage.getItem('lamasia_autosave_scene');
      return saved ? JSON.parse(saved) : INITIAL_SCENE;
    } catch {
      return INITIAL_SCENE;
    }
  });

  const [isMuted, setIsMuted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [modelPreference, setModelPreference] = useState<'fast' | 'balanced' | 'pro'>('fast');
  const [imageSize, setImageSize] = useState<'1K' | '2K' | '4K'>('1K');
  const [stylePreset, setStylePreset] = useState('concept_art');
  const [isNewsLoading, setIsNewsLoading] = useState(false);
  const [isSocialLoading, setIsSocialLoading] = useState(false);
  const [isRumorsLoading, setIsRumorsLoading] = useState(false);

  // Modals state
  const [isShopOpen, setIsShopOpen] = useState(false);
  const [isNegotiationOpen, setIsNegotiationOpen] = useState(false);
  const [isImageStudioOpen, setIsImageStudioOpen] = useState(false);
  const [isSaveLoadOpen, setIsSaveLoadOpen] = useState(false);
  const [isCharacterEditOpen, setIsCharacterEditOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [activeChatCharacter, setActiveChatCharacter] = useState<Relationship | null>(null);

  // Auto-save on changes (Local Storage + Supabase Cloud Auto-Save)
  useEffect(() => {
    try {
      localStorage.setItem('lamasia_autosave_player', JSON.stringify(player));
      localStorage.setItem('lamasia_autosave_scene', JSON.stringify(currentScene));
    } catch {
      // Ignore
    }

    // Debounced sync to Supabase if user is logged in
    if (currentUser && isSupabaseConfigured) {
      const timer = setTimeout(() => {
        savePlayerProfileToSupabase(currentUser.id, player);
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [player, currentScene, currentUser]);

  // Handle player making a narrative choice
  const handleMakeChoice = async (choiceText: string) => {
    setIsLoading(true);

    try {
      const res = await fetch('/api/story/step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player,
          action: choiceText,
          previousScene: currentScene,
          modelPreference,
        }),
      });

      const data = await res.json();

      if (data.scene) {
        sound.playWhistle();
        setCurrentScene(data.scene);

        // Update player stats if returned
        if (data.playerStatsDelta) {
          setPlayer(prev => {
            const nextStats = { ...prev.stats };
            Object.entries(data.playerStatsDelta).forEach(([key, val]) => {
              if (typeof val === 'number' && key in nextStats) {
                // @ts-ignore
                nextStats[key] = Math.max(1, Math.min(99, (nextStats[key] || 50) + val));
              }
            });

            const nextWeek = prev.careerWeek + 1;

            // Recalculate OVR
            const calculatedOvr = Math.round(
              (nextStats.pace * 0.1) +
              (nextStats.shooting * 0.15) +
              (nextStats.passing * 0.25) +
              (nextStats.dribbling * 0.2) +
              (nextStats.defending * 0.05) +
              (nextStats.physical * 0.1) +
              (nextStats.vision * 0.15)
            );
            nextStats.overall = calculatedOvr;

            const updatedHistory = [
              ...prev.careerLog,
              {
                week: nextWeek,
                title: data.scene.title,
                decision: choiceText,
                outcomeSummary: data.scene.statChangesSummary || 'Progressed career',
                statsAtTime: { ...nextStats },
              },
            ];

            return {
              ...prev,
              careerWeek: nextWeek,
              stats: nextStats,
              bankBalance: prev.bankBalance + prev.weeklyWage,
              careerLog: updatedHistory,
            };
          });

          // Check if milestone achieved or trophy
          if (data.scene.matchState?.isMatchActive && data.scene.matchState.playerGoals >= 2) {
            confetti({
              particleCount: 80,
              spread: 70,
              origin: { y: 0.6 },
              colors: ['#004D98', '#A50044', '#EDBB00'],
            });
          }
        }
      }
    } catch (err) {
      console.error('Error progressing story:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Refresh and generate breaking La Masia headlines & rumors via Gemini AI
  const handleRefreshNews = async () => {
    setIsNewsLoading(true);
    try {
      const res = await fetch('/api/news/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player,
          recentContext: {
            lastMatch: currentScene.matchState,
            sceneTitle: currentScene.title,
          },
        }),
      });

      const data = await res.json();
      if (data.newsItems && Array.isArray(data.newsItems)) {
        setPlayer(prev => ({
          ...prev,
          newsFeed: [...data.newsItems, ...(prev.newsFeed || INITIAL_NEWS_FEED)].slice(0, 20),
        }));
        sound.playQuestSuccess();
      }
    } catch (err) {
      console.error('Error refreshing news:', err);
    } finally {
      setIsNewsLoading(false);
    }
  };

  // Refresh and generate dynamic viral social media feed via Gemini AI
  const handleRefreshSocialFeed = async () => {
    setIsSocialLoading(true);
    try {
      const res = await fetch('/api/social/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player,
          recentContext: {
            lastMatch: currentScene.matchState,
            sceneTitle: currentScene.title,
          },
        }),
      });

      const data = await res.json();
      if (data.posts && Array.isArray(data.posts)) {
        setPlayer(prev => ({
          ...prev,
          socialFeed: [...data.posts, ...(prev.socialFeed || INITIAL_SOCIAL_FEED)].slice(0, 30),
        }));
        sound.playQuestSuccess();
      }
    } catch (err) {
      console.error('Error refreshing social feed:', err);
    } finally {
      setIsSocialLoading(false);
    }
  };

  // Refresh and generate European transfer rumors & contract inquiries via Gemini AI
  const handleRefreshRumors = async () => {
    setIsRumorsLoading(true);
    try {
      const res = await fetch('/api/rumors/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player,
          recentContext: {
            lastMatch: currentScene.matchState,
            sceneTitle: currentScene.title,
          },
        }),
      });

      const data = await res.json();
      if (data.rumors && Array.isArray(data.rumors)) {
        setPlayer(prev => ({
          ...prev,
          transferRumors: [...data.rumors, ...(prev.transferRumors || INITIAL_TRANSFER_RUMORS)].slice(0, 15),
        }));
        sound.playQuestSuccess();
      }
    } catch (err) {
      console.error('Error refreshing transfer rumors:', err);
    } finally {
      setIsRumorsLoading(false);
    }
  };

  // Handle player interactions with rumors (Leverage in talks, Pledge loyalty, Leak to press)
  const handleInteractRumor = (rumorId: string, actionType: 'leverage' | 'loyalty' | 'leak') => {
    setPlayer(prev => {
      const nextStats = { ...prev.stats };
      if (actionType === 'leverage') {
        nextStats.mediaHype = Math.min(100, nextStats.mediaHype + 5);
        nextStats.morale = Math.min(100, nextStats.morale + 5);
      } else if (actionType === 'loyalty') {
        nextStats.fanLoyalty = Math.min(100, nextStats.fanLoyalty + 8);
        nextStats.coachTrust = Math.min(100, nextStats.coachTrust + 5);
        nextStats.mediaHype = Math.max(10, nextStats.mediaHype - 2);
      } else if (actionType === 'leak') {
        nextStats.mediaHype = Math.min(100, nextStats.mediaHype + 10);
        nextStats.coachTrust = Math.max(10, nextStats.coachTrust - 5);
        nextStats.familyHappiness = Math.max(10, nextStats.familyHappiness - 4);
      }

      const updatedRumors = (prev.transferRumors || INITIAL_TRANSFER_RUMORS).map(r => {
        if (r.id === rumorId) {
          return {
            ...r,
            status: (actionType === 'leverage' ? 'in_discussion' : actionType === 'loyalty' ? 'rejected' : 'active') as TransferRumor['status'],
          };
        }
        return r;
      });

      return {
        ...prev,
        stats: nextStats,
        transferRumors: updatedRumors,
      };
    });
  };

  // Player posts custom update to social feed
  const handleAddPlayerPost = (content: string) => {
    const newPost: SocialPost = {
      id: `player_post_${Date.now()}`,
      author: `${player.firstName} ${player.lastName}`,
      handle: `@${player.firstName}${player.lastName}10`,
      authorType: 'teammate',
      avatar: '👑',
      isVerified: true,
      content,
      tag: '#LaMasia',
      timestamp: 'Just now',
      likes: Math.floor(player.stats.mediaHype * 18 + 120),
      reposts: Math.floor(player.stats.mediaHype * 4 + 25),
      repliesCount: Math.floor(player.stats.mediaHype * 2 + 10),
      userLiked: true,
      mediaBadge: 'OFFICIAL PLAYER',
      hypeReaction: 'fire',
      replies: [
        {
          id: `rep_auto_${Date.now()}`,
          author: 'Mateo Ruiz',
          handle: '@mateo_ruiz11',
          avatar: '⚡',
          content: 'Let\'s get it brother! Vamos! 🔴🔵',
          timestamp: '1m ago',
          likes: 45,
        }
      ]
    };

    setPlayer(prev => ({
      ...prev,
      socialFeed: [newPost, ...(prev.socialFeed || INITIAL_SOCIAL_FEED)].slice(0, 30),
      stats: {
        ...prev.stats,
        mediaHype: Math.min(100, prev.stats.mediaHype + 2),
        fanLoyalty: Math.min(100, prev.stats.fanLoyalty + 2),
      }
    }));
  };

  // Generate image for scene using Gemini
  const handleGenerateImageForScene = async (prompt: string, size: '1K' | '2K' | '4K') => {
    setCurrentScene(prev => ({ ...prev, isImageLoading: true }));
    try {
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          characterVisuals: {
            skinTone: player.avatarStyle.skinTone,
            hairStyle: player.avatarStyle.hairStyle,
            hairColor: player.avatarStyle.hairColor,
            jerseyNumber: player.avatarStyle.jerseyNumber,
          },
          stylePreset,
          imageSize: size,
          model: 'gemini-3-pro-image-preview',
        }),
      });

      const data = await res.json();
      if (data.imageUrl) {
        sound.playQuestSuccess();
        setCurrentScene(prev => ({
          ...prev,
          imageUrl: data.imageUrl,
          isImageLoading: false,
        }));
      }
    } catch (err) {
      console.error('Failed generating scene image:', err);
    } finally {
      setCurrentScene(prev => ({ ...prev, isImageLoading: false }));
    }
  };

  // Equip item
  const handleEquipItem = (itemId: string) => {
    sound.playClick();
    setPlayer(prev => {
      const target = prev.inventory.find(i => i.id === itemId);
      if (!target) return prev;

      const updatedInventory = prev.inventory.map(item => {
        if (item.category === target.category) {
          return { ...item, isEquipped: item.id === itemId ? !item.isEquipped : false };
        }
        return item;
      });

      // Recalculate stats from equipped items
      const newStats = { ...prev.stats };

      // Apply bonuses
      if (!target.isEquipped && target.statBonuses) {
        Object.entries(target.statBonuses).forEach(([stat, val]) => {
          if (typeof val === 'number' && stat in newStats) {
            // @ts-ignore
            newStats[stat] = Math.min(99, (newStats[stat] || 50) + val);
          }
        });
      }

      return {
        ...prev,
        inventory: updatedInventory,
        stats: newStats,
      };
    });
  };

  // Purchase item
  const handlePurchaseItem = (item: InventoryItem) => {
    if (player.bankBalance < item.price) return;
    sound.playCashMoney();

    setPlayer(prev => ({
      ...prev,
      bankBalance: prev.bankBalance - item.price,
      inventory: [...prev.inventory, { ...item, isEquipped: true }],
    }));
  };

  // Contract signed
  const handleContractSigned = (proposal: ContractProposal) => {
    sound.playQuestSuccess();
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.5 },
      colors: ['#004D98', '#A50044', '#EDBB00'],
    });

    setPlayer(prev => ({
      ...prev,
      weeklyWage: proposal.weeklyWage,
      contractYearsRemaining: proposal.lengthYears,
      releaseClause: proposal.releaseClause,
      bankBalance: prev.bankBalance + proposal.signingBonus,
      stats: {
        ...prev.stats,
        mediaHype: Math.min(100, prev.stats.mediaHype + 15),
        coachTrust: Math.min(100, prev.stats.coachTrust + 10),
      },
      careerLog: [
        ...prev.careerLog,
        {
          week: prev.careerWeek,
          title: `Signed New ${proposal.clubOrBrand} Contract!`,
          decision: `Accepted €${proposal.weeklyWage.toLocaleString()}/wk with €${(proposal.releaseClause / 1000000).toFixed(0)}M release clause`,
          outcomeSummary: `Secured future through ${prev.careerWeek + proposal.lengthYears * 52} weeks`,
          statsAtTime: { ...prev.stats },
        },
      ],
    }));
  };

  // Relationship affinity update
  const handleUpdateAffinity = (characterId: string, delta: number) => {
    setPlayer(prev => ({
      ...prev,
      relationships: prev.relationships.map(r =>
        r.id === characterId
          ? {
              ...r,
              affinity: Math.max(0, Math.min(100, r.affinity + delta)),
              status:
                r.affinity + delta >= 75
                  ? 'Devoted'
                  : r.affinity + delta >= 40
                  ? 'Friendly'
                  : r.affinity + delta >= 0
                  ? 'Neutral'
                  : 'Hostile',
            }
          : r
      ),
    }));
  };

  // Reset career
  const handleResetNewCareer = () => {
    localStorage.removeItem('lamasia_autosave_player');
    localStorage.removeItem('lamasia_autosave_scene');
    setPlayer(INITIAL_PLAYER_PROFILE);
    setCurrentScene(INITIAL_SCENE);
    setIsCharacterEditOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#001E3C] text-white flex flex-col selection:bg-[#EDBB00] selection:text-[#001E3C] bg-pitch-pattern">
      {/* Top Navbar */}
      <Navbar
        player={player}
        currentUser={currentUser}
        isMuted={isMuted}
        onToggleMute={() => {
          const muted = sound.toggleMute();
          setIsMuted(muted);
        }}
        onOpenShop={() => setIsShopOpen(true)}
        onOpenNegotiation={() => setIsNegotiationOpen(true)}
        onOpenImageStudio={() => setIsImageStudioOpen(true)}
        onOpenSaveLoad={() => setIsSaveLoadOpen(true)}
        onOpenCharacterEdit={() => setIsCharacterEditOpen(true)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        modelPreference={modelPreference}
        onChangeModelPreference={setModelPreference}
      />

      {/* Main Game Stage Layout */}
      <main className="flex-1 mx-auto max-w-7xl w-full p-3 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left / Center Story & Match Adventure Column */}
        <div className="lg:col-span-8 space-y-4">
          <StoryAdventure
            currentScene={currentScene}
            player={player}
            isLoading={isLoading}
            onMakeChoice={handleMakeChoice}
            onGenerateImageForScene={prompt => handleGenerateImageForScene(prompt, imageSize)}
            imageSize={imageSize}
            onChangeImageSize={setImageSize}
            stylePreset={stylePreset}
          />
        </div>

        {/* Right Dynamic Live Inventory & Stats Sidebar */}
        <div className="lg:col-span-4 h-[750px] lg:sticky lg:top-20">
          <DynamicSidebar
            player={player}
            newsFeed={player.newsFeed || INITIAL_NEWS_FEED}
            socialFeed={player.socialFeed || INITIAL_SOCIAL_FEED}
            rumors={player.transferRumors || INITIAL_TRANSFER_RUMORS}
            onRefreshNews={handleRefreshNews}
            onRefreshSocialFeed={handleRefreshSocialFeed}
            onRefreshRumors={handleRefreshRumors}
            isNewsLoading={isNewsLoading}
            isSocialLoading={isSocialLoading}
            isRumorsLoading={isRumorsLoading}
            onInteractRumor={handleInteractRumor}
            onAddPlayerPost={handleAddPlayerPost}
            onEquipItem={handleEquipItem}
            onOpenShop={() => setIsShopOpen(true)}
            onOpenChatWithCharacter={rel => setActiveChatCharacter(rel)}
          />
        </div>
      </main>

      {/* Modals */}
      {isAuthModalOpen && (
        <AuthModal
          currentUser={currentUser}
          onClose={() => setIsAuthModalOpen(false)}
          onAuthSuccess={user => setCurrentUser(user)}
          onSignOut={() => setCurrentUser(null)}
        />
      )}

      {isShopOpen && (
        <LifestyleShopModal
          player={player}
          onClose={() => setIsShopOpen(false)}
          onPurchaseItem={handlePurchaseItem}
        />
      )}

      {isNegotiationOpen && (
        <ContractNegotiationModal
          player={player}
          onClose={() => setIsNegotiationOpen(false)}
          onContractSigned={handleContractSigned}
        />
      )}

      {isImageStudioOpen && (
        <ImageGenerationStudioModal
          player={player}
          onClose={() => setIsImageStudioOpen(false)}
          onApplyImageToScene={url => {
            setCurrentScene(prev => ({ ...prev, imageUrl: url }));
          }}
        />
      )}

      {isSaveLoadOpen && (
        <SaveLoadModal
          currentPlayer={player}
          currentScene={currentScene}
          currentUser={currentUser}
          onClose={() => setIsSaveLoadOpen(false)}
          onLoadGame={(loadedPlayer, loadedScene) => {
            setPlayer(loadedPlayer);
            setCurrentScene(loadedScene);
          }}
          onResetNewCareer={handleResetNewCareer}
          onOpenAuth={() => setIsAuthModalOpen(true)}
        />
      )}

      {isCharacterEditOpen && (
        <CharacterCreator
          initialProfile={player}
          onSaveProfile={updated => setPlayer(updated)}
          onClose={() => setIsCharacterEditOpen(false)}
        />
      )}

      {activeChatCharacter && (
        <CharacterChatModal
          character={activeChatCharacter}
          player={player}
          onClose={() => setActiveChatCharacter(null)}
          onUpdateAffinity={handleUpdateAffinity}
        />
      )}
    </div>
  );
}

export default App;

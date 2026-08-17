export type Position = 'LW' | 'ST' | 'RW' | 'CAM' | 'CM' | 'CDM' | 'CB' | 'LB' | 'RB';

export type AcademyStage = 
  | 'Cadete B (U15)'
  | 'Cadete A (U16)'
  | 'Juvenil B (U17)'
  | 'Juvenil A (U19 - UEFA Youth League)'
  | 'Barça Atlètic (Reserve Team)'
  | 'FC Barcelona First Team (Camp Nou)'
  | 'World Superstar & Ballon d\'Or Contender';

export interface PlayerStats {
  overall: number;
  pace: number;
  shooting: number;
  passing: number;
  dribbling: number;
  defending: number;
  physical: number;
  vision: number; // "La Masia DNA"
  composure: number;
  stamina: number; // 0 - 100
  morale: number; // 0 - 100
  coachTrust: number; // 0 - 100
  mediaHype: number; // 0 - 100
  fanLoyalty: number; // 0 - 100
  familyHappiness: number; // 0 - 100
}

export type ItemCategory = 'boots' | 'tech' | 'luxury' | 'real_estate' | 'vehicle' | 'contract' | 'trophy' | 'gift';
export type ItemRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface InventoryItem {
  id: string;
  name: string;
  category: ItemCategory;
  rarity: ItemRarity;
  description: string;
  icon: string;
  statBuffs?: Partial<Record<keyof PlayerStats, number>>;
  price?: number;
  equipped?: boolean;
  acquiredAt?: string;
  passiveBonusDescription?: string;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  category: 'academy' | 'first_team' | 'financial' | 'family' | 'media' | 'trophy';
  progress: number; // 0 - 100
  target: string;
  rewardText: string;
  isCompleted: boolean;
  rewardMoney?: number;
  rewardStats?: Partial<Record<keyof PlayerStats, number>>;
  rewardItem?: InventoryItem;
}

export interface Relationship {
  id: string;
  name: string;
  role: 'Agent' | 'Head Coach' | 'Mother' | 'Father' | 'Roommate / Rival' | 'Captain' | 'Journalist' | 'Club President' | 'Love Interest';
  avatar: string;
  affinity: number; // -100 to +100
  status: 'Hostile' | 'Strained' | 'Neutral' | 'Friendly' | 'Devoted' | 'Mentor';
  description: string;
  lastMessage?: string;
}

export interface PlayerProfile {
  id: string;
  firstName: string;
  lastName: string;
  nickname: string;
  age: number;
  nationality: string;
  position: Position;
  preferredFoot: 'Left' | 'Right' | 'Both';
  archetype: string;
  trait: string;
  avatarStyle: {
    skinTone: string;
    hairStyle: string;
    hairColor: string;
    bootBrand: string;
    jerseyNumber: number;
    accessories: string[];
  };
  backstory: string;
  stage: AcademyStage;
  currentSeason: string;
  careerWeek: number;
  bankBalance: number; // in Euros €
  weeklyWage: number; // in Euros €
  contractYearsRemaining: number;
  releaseClause: number; // in Euros €
  agentCommissionPercent: number;
  sponsorName: string;
  sponsorWeeklyPay: number;
  stats: PlayerStats;
  inventory: InventoryItem[];
  quests: Quest[];
  relationships: Relationship[];
  newsFeed?: NewsItem[];
  socialFeed?: SocialPost[];
  transferRumors?: TransferRumor[];
  careerLog: Array<{
    week: number;
    title: string;
    description: string;
    date: string;
    type: 'match' | 'transfer' | 'lifestyle' | 'family' | 'trophy' | 'drama';
  }>;
}

export interface NewsItem {
  id: string;
  headline: string;
  outlet: 'Diario SPORT' | 'Mundo Deportivo' | 'Fabrizio Romano' | 'L\'Esportiu' | 'Cadena SER' | 'Marca' | 'La Masia Insider' | 'Barça TV+';
  outletLogo?: string;
  category: 'Match Report' | 'Transfer Rumors' | 'Wonderkid Spotlight' | 'Tactical Breakdown' | 'Viral & Social' | 'Contract & Board';
  snippet: string;
  fullArticle?: string;
  timestamp: string;
  hypeImpact: number;
  sentiment: 'positive' | 'neutral' | 'hype' | 'warning' | 'rumor';
  viralScore: number; // 0 - 100
  quotes?: Array<{ speaker: string; text: string }>;
  comments?: Array<{ author: string; handle: string; text: string; likes: number }>;
}

export interface SocialPost {
  id: string;
  author: string;
  handle: string;
  authorType: 'fan' | 'teammate' | 'media' | 'legend' | 'club' | 'hater';
  avatar: string;
  isVerified?: boolean;
  content: string;
  tag?: string;
  timestamp: string;
  likes: number;
  reposts: number;
  repliesCount: number;
  userLiked?: boolean;
  userReposted?: boolean;
  mediaBadge?: string;
  hypeReaction: 'fire' | 'hype' | 'skeptical' | 'troll' | 'admiring';
  imageAttachedUrl?: string;
  replies?: Array<{
    id: string;
    author: string;
    handle: string;
    avatar: string;
    content: string;
    timestamp: string;
    likes: number;
    userLiked?: boolean;
  }>;
}

export interface StoryChoice {
  id: string;
  text: string;
  category: 'Tactical' | 'Skill' | 'Lifestyle' | 'Diplomacy' | 'Reckless' | 'Family' | 'Business';
  risk: 'Safe' | 'Moderate' | 'High Risk';
  statHint?: string;
  consequencePreview?: string;
}

export interface MatchState {
  isMatchActive: boolean;
  minute: number;
  opponent: string;
  competition: string;
  homeScore: number;
  awayScore: number;
  isHome: boolean;
  userTeam: string;
  playerGoals: number;
  playerAssists: number;
  playerRating: number; // e.g. 7.8
  matchEvent?: string;
}

export interface StoryScene {
  id: string;
  chapterNumber: number;
  week: number;
  title: string;
  location: string;
  narrativeText: string;
  choices: StoryChoice[];
  matchState?: MatchState;
  imagePrompt?: string;
  imageUrl?: string;
  isImageLoading?: boolean;
  statChangesSummary?: string;
  recentGains?: Array<{ label: string; value: string; isPositive: boolean }>;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  characterId: string;
  senderName: string;
  senderRole: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}

export interface ContractProposal {
  clubOrBrand: string;
  weeklyWage: number;
  lengthYears: number;
  releaseClause: number;
  signingBonus: number;
  goalBonus: number;
  agentFeePercent: number;
  roleOffered: 'Youth Prospect' | 'Squad Rotation' | 'First Team Starter' | 'Key Player' | 'Franchise Icon';
  extraClauses: string[];
}

export interface TransferRumor {
  id: string;
  clubName: string;
  clubCountry: string;
  clubBadgeEmoji: string;
  league: string;
  interestLevel: 'Scout Watching' | 'Formal Inquiry' | 'Official Approach' | 'Release Clause Threat' | 'Record Bid';
  hypeRequired: number;
  transferFeeOffer: number; // in Euros €
  proposedWeeklyWage: number; // in Euros €
  contractYears: number;
  signingBonus?: number; // in Euros €
  headline: string;
  scoutReport: string;
  source: string;
  agentReaction: string;
  boardStance: 'Untouchable' | 'Firm No' | 'Panicking to renew' | 'Willing to listen';
  status: 'active' | 'rejected' | 'in_discussion' | 'stalled';
  timestamp: string;
}


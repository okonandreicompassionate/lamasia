import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { PlayerProfile, StoryScene } from '../types/game';

export interface CloudSaveSlot {
  id: string;
  user_id?: string;
  slot_number: number;
  slot_name: string;
  saved_at: string;
  player_data: PlayerProfile;
  scene_data: StoryScene;
}

export interface PlayerCareerRecord {
  id?: string;
  user_id: string;
  first_name: string;
  last_name: string;
  nickname: string;
  nationality: string;
  age: number;
  position: string;
  archetype: string;
  trait: string;
  preferred_foot: string;
  stage: string;
  current_season: string;
  career_week: number;
  bank_balance: number;
  weekly_wage: number;
  contract_years_left: number;
  release_clause: number;
  stats: PlayerProfile['stats'];
  avatar_style: PlayerProfile['avatarStyle'];
  inventory: PlayerProfile['inventory'];
  quests: PlayerProfile['quests'];
  relationships: PlayerProfile['relationships'];
  career_log: PlayerProfile['careerLog'];
  created_at?: string;
  updated_at?: string;
}

/**
 * Maps a PlayerProfile state to a database-friendly record format
 */
export function mapPlayerToDatabaseRecord(userId: string, player: PlayerProfile): PlayerCareerRecord {
  return {
    user_id: userId,
    first_name: player.firstName,
    last_name: player.lastName,
    nickname: player.nickname,
    nationality: player.nationality,
    age: player.age,
    position: player.position,
    archetype: player.archetype,
    trait: player.trait,
    preferred_foot: player.preferredFoot,
    stage: player.stage,
    current_season: player.currentSeason,
    career_week: player.careerWeek,
    bank_balance: player.bankBalance,
    weekly_wage: player.weeklyWage,
    contract_years_left: player.contractYearsRemaining,
    release_clause: player.releaseClause,
    stats: player.stats,
    avatar_style: player.avatarStyle,
    inventory: player.inventory,
    quests: player.quests,
    relationships: player.relationships,
    career_log: player.careerLog,
    updated_at: new Date().toISOString(),
  };
}

/**
 * Converts a database record back into a typed PlayerProfile
 */
export function mapDatabaseRecordToPlayer(record: any, fallback: PlayerProfile): PlayerProfile {
  if (!record) return fallback;
  return {
    id: record.id || fallback.id,
    firstName: record.first_name ?? fallback.firstName,
    lastName: record.last_name ?? fallback.lastName,
    nickname: record.nickname ?? fallback.nickname,
    nationality: record.nationality ?? fallback.nationality,
    age: record.age ?? fallback.age,
    position: record.position ?? fallback.position,
    archetype: record.archetype ?? fallback.archetype,
    trait: record.trait ?? fallback.trait,
    preferredFoot: record.preferred_foot ?? fallback.preferredFoot,
    stage: record.stage ?? fallback.stage,
    currentSeason: record.current_season ?? fallback.currentSeason,
    careerWeek: record.career_week ?? fallback.careerWeek,
    bankBalance: Number(record.bank_balance ?? fallback.bankBalance),
    weeklyWage: Number(record.weekly_wage ?? fallback.weeklyWage),
    contractYearsRemaining: Number(record.contract_years_left ?? fallback.contractYearsRemaining),
    releaseClause: Number(record.release_clause ?? fallback.releaseClause),
    backstory: record.backstory ?? fallback.backstory,
    agentCommissionPercent: Number(record.agent_commission_percent ?? fallback.agentCommissionPercent),
    sponsorName: record.sponsor_name ?? fallback.sponsorName,
    sponsorWeeklyPay: Number(record.sponsor_weekly_pay ?? fallback.sponsorWeeklyPay),
    stats: record.stats ? { ...fallback.stats, ...record.stats } : fallback.stats,
    avatarStyle: record.avatar_style ? { ...fallback.avatarStyle, ...record.avatar_style } : fallback.avatarStyle,
    inventory: Array.isArray(record.inventory) ? record.inventory : fallback.inventory,
    quests: Array.isArray(record.quests) ? record.quests : fallback.quests,
    relationships: Array.isArray(record.relationships) ? record.relationships : fallback.relationships,
    careerLog: Array.isArray(record.career_log) ? record.career_log : fallback.careerLog,
    newsFeed: fallback.newsFeed,
    socialFeed: fallback.socialFeed,
    transferRumors: fallback.transferRumors,
  };
}

/**
 * Saves or updates the primary active player profile for an authenticated user in Supabase
 */
export async function savePlayerProfileToSupabase(
  userId: string,
  player: PlayerProfile
): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    if (!supabase || !isSupabaseConfigured) {
      return { success: false, error: 'Supabase client is not configured.' };
    }

    const payload = mapPlayerToDatabaseRecord(userId, player);

    // Upsert into player_careers table for user_id
    const { data: existing } = await supabase
      .from('player_careers')
      .select('id')
      .eq('user_id', userId)
      .limit(1)
      .maybeSingle();

    if (existing?.id) {
      const { data, error } = await supabase
        .from('player_careers')
        .update(payload)
        .eq('id', existing.id)
        .select()
        .single();

      if (error) throw error;
      return { success: true, data };
    } else {
      const { data, error } = await supabase
        .from('player_careers')
        .insert([payload])
        .select()
        .single();

      if (error) throw error;
      return { success: true, data };
    }
  } catch (err: any) {
    console.error('Error saving player profile to Supabase:', err);
    return { success: false, error: err.message || 'Failed to save profile.' };
  }
}

/**
 * Loads the active player profile for an authenticated user from Supabase
 */
export async function loadPlayerProfileFromSupabase(
  userId: string,
  fallbackProfile: PlayerProfile
): Promise<{ success: boolean; player?: PlayerProfile; error?: string }> {
  try {
    if (!supabase || !isSupabaseConfigured) {
      return { success: false, error: 'Supabase client is not configured.' };
    }

    const { data, error } = await supabase
      .from('player_careers')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return { success: false, error: 'No player profile found for this user.' };
    }

    const player = mapDatabaseRecordToPlayer(data, fallbackProfile);
    return { success: true, player };
  } catch (err: any) {
    console.error('Error loading player profile from Supabase:', err);
    return { success: false, error: err.message || 'Failed to load profile.' };
  }
}

/**
 * Saves a full game state (player + currentScene) to a specific cloud save slot (1-5)
 */
export async function saveGameStateToSupabase(
  userId: string,
  slotNumber: number,
  player: PlayerProfile,
  scene: StoryScene,
  slotName?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!supabase || !isSupabaseConfigured) {
      return { success: false, error: 'Supabase is not configured.' };
    }

    const defaultSlotName = slotName || `${player.firstName} ${player.lastName} - Week ${player.careerWeek} (${player.stage})`;

    const { error } = await supabase
      .from('career_saves')
      .upsert(
        {
          user_id: userId,
          slot_number: slotNumber,
          slot_name: defaultSlotName,
          player_data: player,
          scene_data: scene,
          saved_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,slot_number' }
      );

    if (error) throw error;
    return { success: true };
  } catch (err: any) {
    console.warn('Supabase cloud game save failed:', err);
    return { success: false, error: err.message || 'Save operation failed.' };
  }
}

/**
 * Loads a specific game save slot for the authenticated user
 */
export async function loadGameStateFromSupabase(
  userId: string,
  slotNumber: number
): Promise<{ success: boolean; player?: PlayerProfile; scene?: StoryScene; error?: string }> {
  try {
    if (!supabase || !isSupabaseConfigured) {
      return { success: false, error: 'Supabase is not configured.' };
    }

    const { data, error } = await supabase
      .from('career_saves')
      .select('*')
      .eq('user_id', userId)
      .eq('slot_number', slotNumber)
      .single();

    if (error) throw error;
    if (!data) return { success: false, error: 'Save slot is empty.' };

    return {
      success: true,
      player: data.player_data as PlayerProfile,
      scene: data.scene_data as StoryScene,
    };
  } catch (err: any) {
    console.warn('Error loading game state from Supabase slot:', err);
    return { success: false, error: err.message || 'Load operation failed.' };
  }
}

/**
 * Fetches all save slots (1-5) belonging to an authenticated user
 */
export async function fetchSupabaseSaves(userId: string): Promise<CloudSaveSlot[]> {
  try {
    if (supabase && isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('career_saves')
        .select('*')
        .eq('user_id', userId)
        .order('slot_number', { ascending: true });

      if (error) throw error;
      return data || [];
    }
  } catch (err) {
    console.warn('Could not fetch Supabase saves:', err);
  }
  return [];
}

/**
 * Deletes a game save slot in Supabase
 */
export async function deleteSupabaseSave(userId: string, slotNumber: number): Promise<boolean> {
  try {
    if (supabase && isSupabaseConfigured) {
      const { error } = await supabase
        .from('career_saves')
        .delete()
        .eq('user_id', userId)
        .eq('slot_number', slotNumber);

      return !error;
    }
  } catch (err) {
    console.warn('Could not delete Supabase save:', err);
  }
  return false;
}

// Backward-compatible alias for existing modal components
export const saveCareerToSupabase = saveGameStateToSupabase;

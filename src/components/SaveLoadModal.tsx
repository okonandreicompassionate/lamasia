import React, { useState, useEffect } from 'react';
import { PlayerProfile, StoryScene } from '../types/game';
import { sound } from '../utils/sound';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { saveCareerToSupabase, fetchSupabaseSaves, deleteSupabaseSave } from '../services/supabaseStorage';
import { 
  Save, 
  Download, 
  Upload, 
  Trash2, 
  X, 
  RotateCcw, 
  Clock, 
  Database,
  Cloud,
  HardDrive
} from 'lucide-react';
import { User as SupabaseUser } from '@supabase/supabase-js';

interface SaveSlot {
  id: string;
  savedAt: string;
  player: PlayerProfile;
  scene: StoryScene;
  isCloud?: boolean;
}

interface SaveLoadModalProps {
  currentPlayer: PlayerProfile;
  currentScene: StoryScene;
  currentUser: SupabaseUser | null;
  onClose: () => void;
  onLoadGame: (player: PlayerProfile, scene: StoryScene) => void;
  onResetNewCareer: () => void;
  onOpenAuth: () => void;
}

export const SaveLoadModal: React.FC<SaveLoadModalProps> = ({
  currentPlayer,
  currentScene,
  currentUser,
  onClose,
  onLoadGame,
  onResetNewCareer,
  onOpenAuth,
}) => {
  const [slots, setSlots] = useState<Record<string, SaveSlot>>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  // Load from local storage and Supabase on mount
  useEffect(() => {
    loadAllSlots();
  }, [currentUser]);

  const loadAllSlots = async () => {
    let combinedSlots: Record<string, SaveSlot> = {};

    // 1. Read local storage
    try {
      const savedData = localStorage.getItem('lamasia_save_slots');
      if (savedData) {
        combinedSlots = JSON.parse(savedData);
      }
    } catch (e) {
      console.warn('Failed reading local saves', e);
    }

    // 2. Fetch from Supabase if logged in
    if (currentUser && isSupabaseConfigured) {
      setIsSyncing(true);
      try {
        const cloudSaves = await fetchSupabaseSaves(currentUser.id);
        cloudSaves.forEach(cs => {
          const key = `slot_${cs.slot_number}`;
          combinedSlots[key] = {
            id: key,
            savedAt: new Date(cs.saved_at).toLocaleString(),
            player: cs.player_data,
            scene: cs.scene_data,
            isCloud: true,
          };
        });
      } catch (err) {
        console.error('Error loading Supabase cloud saves:', err);
      } finally {
        setIsSyncing(false);
      }
    }

    setSlots(combinedSlots);
  };

  const saveToSlot = async (slotKey: string, slotNumber: number) => {
    sound.playCashMoney();
    const newSlot: SaveSlot = {
      id: slotKey,
      savedAt: new Date().toLocaleString(),
      player: currentPlayer,
      scene: currentScene,
      isCloud: Boolean(currentUser && isSupabaseConfigured),
    };

    // Update local state and local storage
    const updated = { ...slots, [slotKey]: newSlot };
    setSlots(updated);
    localStorage.setItem('lamasia_save_slots', JSON.stringify(updated));

    // Save to Supabase Cloud if authenticated
    if (currentUser && isSupabaseConfigured) {
      setIsSyncing(true);
      const res = await saveCareerToSupabase(currentUser.id, slotNumber, currentPlayer, currentScene);
      setIsSyncing(false);
      if (res.success) {
        setStatusMessage(`☁️ Saved to Supabase Cloud (Slot ${slotNumber})!`);
      } else {
        setStatusMessage(`💾 Saved locally (Cloud sync warning: ${res.error})`);
      }
    } else {
      setStatusMessage(`💾 Saved locally to Slot ${slotNumber}!`);
    }

    setTimeout(() => setStatusMessage(null), 3500);
  };

  const loadFromSlot = (slotKey: string) => {
    const slot = slots[slotKey];
    if (!slot) return;
    sound.playQuestSuccess();
    onLoadGame(slot.player, slot.scene);
    onClose();
  };

  const deleteSlot = async (slotKey: string, slotNumber: number) => {
    sound.playClick();
    const updated = { ...slots };
    delete updated[slotKey];
    setSlots(updated);
    localStorage.setItem('lamasia_save_slots', JSON.stringify(updated));

    if (currentUser && isSupabaseConfigured) {
      await deleteSupabaseSave(currentUser.id, slotNumber);
    }
  };

  const exportSaveJson = () => {
    sound.playClick();
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(
      JSON.stringify({ player: currentPlayer, scene: currentScene, exportDate: new Date() }, null, 2)
    );
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `LaMasia_${currentPlayer.firstName}_${currentPlayer.lastName}_Save.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = event => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (imported.player && imported.scene) {
          sound.playQuestSuccess();
          onLoadGame(imported.player, imported.scene);
          onClose();
        } else {
          setStatusMessage('Invalid save file format');
        }
      } catch {
        setStatusMessage('Failed to parse save file JSON');
      }
    };
    reader.readAsText(file);
  };

  const slotKeys = [
    { key: 'slot_1', num: 1 },
    { key: 'slot_2', num: 2 },
    { key: 'slot_3', num: 3 },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="flex flex-col h-[88vh] w-full max-w-2xl rounded-2xl border-2 border-[#EDBB00] bg-[#001224] shadow-2xl overflow-hidden text-white">
        {/* Header */}
        <div className="border-b-4 border-[#EDBB00] p-5 bg-[#A50044] flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#004D98] border-2 border-white text-2xl shadow-lg text-white">
              💾
            </div>
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-[#EDBB00]">
                Cloud & Local Career Manager
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white uppercase italic tracking-tight">
                Save & Load Progress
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
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 bg-[#001E3C]">
          {/* Supabase Cloud Status Card */}
          <div className="rounded-xl border border-[#004D98]/60 bg-[#001224] p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              {currentUser && isSupabaseConfigured ? (
                <Cloud className="h-4 w-4 text-emerald-400" />
              ) : (
                <HardDrive className="h-4 w-4 text-amber-400" />
              )}
              <span className="font-bold">
                {currentUser
                  ? `Logged in: ${currentUser.email}`
                  : 'Playing as Guest (Local Saves)'}
              </span>
            </div>

            {!currentUser && (
              <button
                onClick={() => {
                  sound.playClick();
                  onOpenAuth();
                }}
                className="rounded-lg bg-[#EDBB00] px-2.5 py-1 text-[11px] font-black uppercase text-black hover:bg-[#ffe359] transition-all"
              >
                Connect Account for Cloud Saves
              </button>
            )}
          </div>

          {statusMessage && (
            <div className="rounded-xl border border-emerald-400 bg-emerald-600/30 p-3 text-center text-xs font-black text-emerald-300 uppercase">
              {statusMessage}
            </div>
          )}

          {/* Slots List */}
          <div className="space-y-3">
            {slotKeys.map(({ key, num }) => {
              const slot = slots[key];
              return (
                <div
                  key={key}
                  className="rounded-xl border-2 border-[#004D98]/60 bg-[#001224] p-4 transition-all hover:border-[#004D98] space-y-3 shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black uppercase tracking-widest text-[#EDBB00]">
                        Slot {num}
                      </span>
                      {slot?.isCloud && (
                        <span className="rounded bg-emerald-500/20 px-1.5 py-0.2 text-[9px] font-bold text-emerald-300 border border-emerald-500/40">
                          ☁️ Supabase Cloud
                        </span>
                      )}
                    </div>
                    {slot && (
                      <span className="flex items-center gap-1 text-[11px] font-bold text-slate-400">
                        <Clock className="h-3.5 w-3.5 text-[#EDBB00]" />
                        <span>{slot.savedAt}</span>
                      </span>
                    )}
                  </div>

                  {slot ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#001E3C] rounded-xl p-3 border border-white/10">
                      <div>
                        <div className="text-sm font-black text-white">
                          {slot.player.firstName} "{slot.player.nickname}" {slot.player.lastName}
                        </div>
                        <div className="text-xs text-slate-300 font-bold">
                          {slot.player.stage} • Week {slot.player.careerWeek} • OVR {slot.player.stats.overall} • €{slot.player.bankBalance.toLocaleString()}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => loadFromSlot(key)}
                          className="rounded-xl bg-[#004D98] px-3.5 py-1.5 text-xs font-black uppercase text-white hover:bg-[#005bb5] shadow"
                        >
                          Load
                        </button>
                        <button
                          onClick={() => saveToSlot(key, num)}
                          disabled={isSyncing}
                          className="rounded-xl border border-[#EDBB00] bg-[#EDBB00]/15 px-3.5 py-1.5 text-xs font-black uppercase text-[#EDBB00] hover:bg-[#EDBB00]/30"
                        >
                          Overwrite
                        </button>
                        <button
                          onClick={() => deleteSlot(key, num)}
                          className="rounded-xl border border-rose-500/40 bg-rose-500/20 p-1.5 text-rose-300 hover:bg-[#A50044]"
                          title="Delete save slot"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between bg-[#001E3C]/60 rounded-xl p-3 border-2 border-dashed border-[#004D98]/50">
                      <span className="text-xs text-slate-400 font-bold italic">Empty Slot</span>
                      <button
                        onClick={() => saveToSlot(key, num)}
                        disabled={isSyncing}
                        className="flex items-center gap-1 rounded-xl bg-[#EDBB00] px-3.5 py-1.5 text-xs font-black uppercase text-black hover:bg-[#ffe359] shadow"
                      >
                        <Save className="h-3.5 w-3.5" />
                        <span>Save Current Career</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Export / Import & New Career Options */}
          <div className="border-t-2 border-[#004D98]/50 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={exportSaveJson}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-[#001224] py-3 text-xs font-black uppercase text-slate-200 hover:bg-[#002b54]"
            >
              <Download className="h-4 w-4 text-[#EDBB00]" />
              <span>Export JSON Backup</span>
            </button>

            <label className="flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-[#001224] py-3 text-xs font-black uppercase text-slate-200 hover:bg-[#002b54] cursor-pointer">
              <Upload className="h-4 w-4 text-sky-400" />
              <span>Import Save JSON</span>
              <input type="file" accept=".json" onChange={handleImportJson} className="hidden" />
            </label>
          </div>

          {/* Reset Career Warning */}
          <div className="border-t-2 border-[#004D98]/50 pt-4">
            <button
              onClick={() => {
                if (confirm('Start a fresh new wonderkid career at La Masia? Unsaved progress will be lost.')) {
                  sound.playClick();
                  onResetNewCareer();
                  onClose();
                }
              }}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-[#A50044]/30 py-3 text-xs font-black uppercase text-rose-200 hover:bg-[#A50044]/60"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Start Brand New Career (New Wonderkid)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

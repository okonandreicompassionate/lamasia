import React, { useState } from 'react';
import { PlayerProfile, Position } from '../types/game';
import { ARCHETYPES, INITIAL_PLAYER_PROFILE } from '../data/defaultData';
import { sound } from '../utils/sound';
import { Sparkles, Shield, User, Award, Check, RefreshCw } from 'lucide-react';

interface CharacterCreatorProps {
  initialProfile?: PlayerProfile;
  onSaveProfile: (profile: PlayerProfile) => void;
  onClose?: () => void;
  isInitialCreation?: boolean;
}

const POSITIONS: Array<{ id: Position; label: string; role: string }> = [
  { id: 'CAM', label: 'CAM - Attacking Playmaker', role: 'No. 10 Visionary' },
  { id: 'LW', label: 'LW - Inverted Winger', role: 'Left Wing Speed & Cut-In' },
  { id: 'RW', label: 'RW - Left-Footed Inside Forward', role: 'Right Wing Maestro' },
  { id: 'ST', label: 'ST - Clinical Finisher', role: 'No. 9 Target Man / Poacher' },
  { id: 'CM', label: 'CM - Central Maestro', role: 'Box-to-Box / Tiki-Taka' },
  { id: 'CDM', label: 'CDM - Deep-Lying Pivot', role: 'Busquets Anchor' },
  { id: 'LB', label: 'LB - Attacking Fullback', role: 'Jordi Alba Engine' },
  { id: 'RB', label: 'RB - Inverted Wingback', role: 'Dani Alves Overlap' },
  { id: 'CB', label: 'CB - Ball-Playing Defender', role: 'Puyol & Piqué Leader' },
];

const NATIONALITIES = [
  'Spain', 'Argentina', 'Brazil', 'France', 'England', 'Germany',
  'Netherlands', 'Morocco', 'Nigeria', 'Japan', 'Portugal', 'Italy', 'USA', 'Colombia'
];

const TRAIT_OPTIONS = [
  { name: 'La Pausa (Dictate Tempo)', desc: 'Mastery over game speed, freezing defenders before releasing the killer through ball.' },
  { name: 'Ankle Breaker & Cut-Inside Curler', desc: 'Devastating 1v1 dribble followed by a curling top-corner finish.' },
  { name: 'Fox in the Box (Lethal Finishing)', desc: 'Poacher instincts, razor-sharp reaction time inside the penalty area.' },
  { name: 'Cruyffian Turn & Spatial IQ', desc: 'Effortless deception turning defenders inside out using body feints.' },
  { name: 'Thunder Strike & Set Piece Virtuoso', desc: 'Deadly bending free kicks and long-range rockets from outside the box.' },
  { name: 'Relentless High Press Engine', desc: 'Stamina that never runs dry, winning the ball in the final third.' },
];

const BACKSTORY_PRESETS = [
  {
    title: 'The Suburb Cage Prodigy',
    text: 'Raised playing in concrete cages in the outskirts. Spotted by La Masia scouts for your raw street intelligence and fearless 1v1 flair.',
  },
  {
    title: 'The Catalan Local Son',
    text: 'Born within earshot of Camp Nou. Joined the Prebenjamín academy at age 7 and grew up breathing Johan Cruyff football philosophy.',
  },
  {
    title: 'The Overseas Diaspora Jewel',
    text: 'Traveled across continents with your family chasing the dream. Overcame language barriers through the universal language of ball mastery.',
  },
  {
    title: 'The Grassroots Fighter',
    text: 'Rejected by three other regional academies for being too small, before La Masia saw your superhuman vision and signed you immediately.',
  },
];

export const CharacterCreator: React.FC<CharacterCreatorProps> = ({
  initialProfile = INITIAL_PLAYER_PROFILE,
  onSaveProfile,
  onClose,
  isInitialCreation = false,
}) => {
  const [firstName, setFirstName] = useState(initialProfile.firstName);
  const [lastName, setLastName] = useState(initialProfile.lastName);
  const [nickname, setNickname] = useState(initialProfile.nickname);
  const [nationality, setNationality] = useState(initialProfile.nationality);
  const [position, setPosition] = useState<Position>(initialProfile.position);
  const [preferredFoot, setPreferredFoot] = useState<'Left' | 'Right' | 'Both'>(initialProfile.preferredFoot);
  const [selectedArchetype, setSelectedArchetype] = useState(initialProfile.archetype);
  const [trait, setTrait] = useState(initialProfile.trait);
  const [jerseyNumber, setJerseyNumber] = useState(initialProfile.avatarStyle.jerseyNumber);
  const [skinTone, setSkinTone] = useState(initialProfile.avatarStyle.skinTone);
  const [hairStyle, setHairStyle] = useState(initialProfile.avatarStyle.hairStyle);
  const [backstory, setBackstory] = useState(initialProfile.backstory);

  const handleArchetypeSelect = (arch: typeof ARCHETYPES[0]) => {
    setSelectedArchetype(arch.name);
    setPosition(arch.position as Position);
    setTrait(arch.trait);
  };

  const handleSave = () => {
    sound.playQuestSuccess();
    const archetypeObj = ARCHETYPES.find(a => a.name === selectedArchetype) || ARCHETYPES[0];

    const updated: PlayerProfile = {
      ...initialProfile,
      firstName: firstName.trim() || 'Alejandro',
      lastName: lastName.trim() || 'Vega',
      nickname: nickname.trim() || 'El Mago',
      nationality,
      position,
      preferredFoot,
      archetype: selectedArchetype,
      trait,
      backstory,
      avatarStyle: {
        ...initialProfile.avatarStyle,
        jerseyNumber: Number(jerseyNumber) || 10,
        skinTone,
        hairStyle,
      },
      stats: {
        ...initialProfile.stats,
        ...archetypeObj.baseStats,
      },
    };

    onSaveProfile(updated);
    if (onClose) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto">
      <div className="w-full max-w-3xl my-8 rounded-2xl border-2 border-[#EDBB00] bg-[#001224] p-6 shadow-2xl space-y-6 text-white">
        {/* Header */}
        <div className="border-b-4 border-[#EDBB00] pb-4 flex items-center justify-between">
          <div>
            <span className="text-xs font-black uppercase tracking-widest text-[#EDBB00]">
              La Masia Academy Induction
            </span>
            <h2 className="text-2xl font-black text-white uppercase italic tracking-tight">
              {isInitialCreation ? 'Create Your Football Prodigy' : 'Edit Wonderkid Identity'}
            </h2>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#004D98] border-2 border-white font-black text-[#EDBB00] text-lg shadow-lg">
            FCB
          </div>
        </div>

        {/* Identity Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-black uppercase tracking-wider text-slate-300 block mb-1">First Name</label>
            <input
              type="text"
              value={firstName}
              onChange={e => setFirstName(e.target.value)}
              className="w-full rounded-xl border-2 border-[#004D98]/60 bg-[#001E3C] px-3 py-2 text-sm text-white focus:border-[#EDBB00] focus:outline-none font-bold"
              placeholder="e.g. Lamine / Alejandro"
            />
          </div>

          <div>
            <label className="text-xs font-black uppercase tracking-wider text-slate-300 block mb-1">Last Name</label>
            <input
              type="text"
              value={lastName}
              onChange={e => setLastName(e.target.value)}
              className="w-full rounded-xl border-2 border-[#004D98]/60 bg-[#001E3C] px-3 py-2 text-sm text-white focus:border-[#EDBB00] focus:outline-none font-bold"
              placeholder="e.g. Yamal / Vega"
            />
          </div>

          <div>
            <label className="text-xs font-black uppercase tracking-wider text-slate-300 block mb-1">Nickname</label>
            <input
              type="text"
              value={nickname}
              onChange={e => setNickname(e.target.value)}
              className="w-full rounded-xl border-2 border-[#004D98]/60 bg-[#001E3C] px-3 py-2 text-sm text-white focus:border-[#EDBB00] focus:outline-none font-bold"
              placeholder="e.g. El Mago / Golden Boy"
            />
          </div>
        </div>

        {/* Position & Nationality & Foot */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-black uppercase tracking-wider text-slate-300 block mb-1">Position</label>
            <select
              value={position}
              onChange={e => setPosition(e.target.value as Position)}
              className="w-full rounded-xl border-2 border-[#004D98]/60 bg-[#001E3C] px-3 py-2 text-sm text-white focus:border-[#EDBB00] focus:outline-none font-bold"
            >
              {POSITIONS.map(p => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-black uppercase tracking-wider text-slate-300 block mb-1">Nationality</label>
            <select
              value={nationality}
              onChange={e => setNationality(e.target.value)}
              className="w-full rounded-xl border-2 border-[#004D98]/60 bg-[#001E3C] px-3 py-2 text-sm text-white focus:border-[#EDBB00] focus:outline-none font-bold"
            >
              {NATIONALITIES.map(n => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-black uppercase tracking-wider text-slate-300 block mb-1">Preferred Foot & Jersey #</label>
            <div className="flex gap-2">
              <select
                value={preferredFoot}
                onChange={e => setPreferredFoot(e.target.value as 'Left' | 'Right' | 'Both')}
                className="w-1/2 rounded-xl border-2 border-[#004D98]/60 bg-[#001E3C] px-2 py-2 text-sm text-white focus:border-[#EDBB00] focus:outline-none font-bold"
              >
                <option value="Left">Left Foot</option>
                <option value="Right">Right Foot</option>
                <option value="Both">Both Feet (5★)</option>
              </select>
              <input
                type="number"
                min="1"
                max="99"
                value={jerseyNumber}
                onChange={e => setJerseyNumber(parseInt(e.target.value) || 10)}
                className="w-1/2 rounded-xl border-2 border-[#004D98]/60 bg-[#001E3C] px-3 py-2 text-sm text-white focus:border-[#EDBB00] focus:outline-none text-center font-black"
              />
            </div>
          </div>
        </div>

        {/* Archetype Selector */}
        <div>
          <label className="text-xs font-black uppercase tracking-widest text-[#EDBB00] block mb-2">Select Playing Archetype</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {ARCHETYPES.map(arch => (
              <div
                key={arch.id}
                onClick={() => handleArchetypeSelect(arch)}
                className={`cursor-pointer rounded-xl border-2 p-3 transition-all ${
                  selectedArchetype === arch.name
                    ? 'border-[#EDBB00] bg-[#004D98]/40 shadow-lg'
                    : 'border-[#004D98]/60 bg-[#001E3C] hover:border-[#004D98]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-black text-white">{arch.name}</span>
                  <span className="rounded bg-[#A50044] text-white text-[10px] font-black px-2 py-0.5 border border-white/20">
                    {arch.position}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed font-medium">{arch.description}</p>
                <div className="mt-2 text-[10px] font-black text-[#EDBB00]">
                  ⚡ Trait: {arch.trait}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Signature Trait Selector */}
        <div>
          <label className="text-xs font-black uppercase tracking-widest text-[#EDBB00] block mb-2">Signature Weapon / Trait</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {TRAIT_OPTIONS.map(t => (
              <div
                key={t.name}
                onClick={() => setTrait(t.name)}
                className={`cursor-pointer rounded-xl border-2 p-2.5 transition-all text-left ${
                  trait === t.name
                    ? 'border-[#EDBB00] bg-[#EDBB00]/15 shadow-md'
                    : 'border-[#004D98]/50 bg-[#001E3C] hover:border-[#004D98]'
                }`}
              >
                <div className="text-xs font-black text-white">{t.name}</div>
                <div className="text-[11px] text-slate-300 mt-0.5 font-medium">{t.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Backstory Origins */}
        <div>
          <label className="text-xs font-black uppercase tracking-widest text-[#EDBB00] block mb-1">Childhood Backstory</label>
          <div className="grid grid-cols-2 gap-2 mb-2">
            {BACKSTORY_PRESETS.map(preset => (
              <button
                key={preset.title}
                type="button"
                onClick={() => setBackstory(preset.text)}
                className="text-left rounded-xl border border-white/10 bg-[#001E3C] p-2.5 text-[11px] hover:border-[#EDBB00]"
              >
                <span className="font-black text-[#EDBB00] block uppercase">{preset.title}</span>
              </button>
            ))}
          </div>
          <textarea
            value={backstory}
            onChange={e => setBackstory(e.target.value)}
            rows={2}
            className="w-full rounded-xl border-2 border-[#004D98]/60 bg-[#001E3C] p-2.5 text-xs text-white focus:border-[#EDBB00] focus:outline-none font-medium"
            placeholder="Describe your background and family story..."
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-2">
          {onClose && !isInitialCreation && (
            <button
              onClick={onClose}
              className="flex-1 rounded-xl border border-white/20 bg-[#001E3C] py-3 text-xs font-black uppercase text-slate-200 hover:bg-[#002b54]"
            >
              Cancel
            </button>
          )}
          <button
            onClick={handleSave}
            className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-[#EDBB00] hover:bg-[#ffe359] py-3.5 text-sm font-black uppercase tracking-wider text-black shadow-lg active:scale-95 transition-all"
          >
            <Sparkles className="h-4 w-4 text-black" />
            <span>{isInitialCreation ? 'Enter La Masia Academy' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

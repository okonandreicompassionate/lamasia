import React, { useState } from 'react';
import { PlayerProfile } from '../types/game';
import { sound } from '../utils/sound';
import { 
  Image as ImageIcon, 
  X, 
  Sparkles, 
  Download, 
  Layers, 
  Maximize2, 
  RefreshCw,
  Palette
} from 'lucide-react';

interface ImageGenerationStudioModalProps {
  player: PlayerProfile;
  onClose: () => void;
  onApplyImageToScene: (imageUrl: string) => void;
}

export const ImageGenerationStudioModal: React.FC<ImageGenerationStudioModalProps> = ({
  player,
  onClose,
  onApplyImageToScene,
}) => {
  const [customPrompt, setCustomPrompt] = useState(
    `Dramatic stoppage-time free kick at Spotify Camp Nou with full 90,000 culé fans cheering behind the goal.`
  );
  const [selectedResolution, setSelectedResolution] = useState<'1K' | '2K' | '4K'>('1K');
  const [selectedModel, setSelectedModel] = useState<'gemini-3-pro-image-preview' | 'gemini-3.1-flash-image' | 'gemini-3.1-flash-lite-image'>('gemini-3-pro-image-preview');
  const [selectedStyle, setSelectedStyle] = useState('concept_art');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const stylePresets = [
    {
      id: 'concept_art',
      name: 'Blaugrana Concept Art',
      description: 'Cinematic golden-hour lighting, dramatic sports concept art, painterly digital illustration.',
    },
    {
      id: 'manga',
      name: 'Sports Manga / Anime Graphic Novel',
      description: 'High contrast dynamic action lines, anime aesthetic like Blue Lock / Captain Tsubasa.',
    },
    {
      id: 'realistic',
      name: 'Photorealistic EA Sports FC 8K Render',
      description: 'Ultra-detailed stadium floodlight reflections, blade-of-grass textures, hyperrealistic photo.',
    },
  ];

  const handleGenerate = async () => {
    if (!customPrompt.trim() || isLoading) return;
    setIsLoading(true);
    sound.playClick();

    try {
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: customPrompt,
          characterVisuals: {
            skinTone: player.avatarStyle.skinTone,
            hairStyle: player.avatarStyle.hairStyle,
            hairColor: player.avatarStyle.hairColor,
            jerseyNumber: player.avatarStyle.jerseyNumber,
          },
          stylePreset: selectedStyle,
          imageSize: selectedResolution,
          model: selectedModel,
        }),
      });

      const data = await res.json();
      if (data.imageUrl) {
        sound.playQuestSuccess();
        setGeneratedImage(data.imageUrl);
      }
    } catch (err) {
      console.error('Image Studio error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="flex flex-col h-[90vh] w-full max-w-4xl rounded-2xl border-2 border-[#EDBB00] bg-[#001224] shadow-2xl overflow-hidden text-white">
        {/* Header */}
        <div className="border-b-4 border-[#EDBB00] p-5 bg-[#A50044] flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#004D98] border-2 border-white text-2xl shadow-lg text-white">
              🎨
            </div>
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-[#EDBB00]">
                AI Visual Art & Scene Generator
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white uppercase italic tracking-tight">
                La Masia Image Studio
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

        {/* Studio Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-[#001E3C]">
          {/* Output Preview Window */}
          <div className="relative aspect-video w-full rounded-2xl border-2 border-[#004D98]/60 bg-[#001224] overflow-hidden flex items-center justify-center shadow-inner">
            {generatedImage ? (
              <img
                src={generatedImage}
                alt="Generated Scene"
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="text-center p-6 space-y-2">
                <ImageIcon className="h-12 w-12 text-[#EDBB00]/60 mx-auto" />
                <div className="text-sm font-black text-white uppercase">Ready to Render Art</div>
                <p className="text-xs text-slate-300 max-w-sm">
                  Customize the prompt, select resolution (1K, 2K, 4K), and generate consistent scenes for {player.firstName}'s career.
                </p>
              </div>
            )}

            {isLoading && (
              <div className="absolute inset-0 bg-[#001224]/90 backdrop-blur-sm flex flex-col items-center justify-center space-y-3">
                <div className="h-12 w-12 rounded-full border-4 border-[#004D98] border-t-[#EDBB00] animate-spin" />
                <span className="text-xs font-black text-[#EDBB00] uppercase tracking-wider">
                  Synthesizing {selectedResolution} Artwork with {selectedModel}...
                </span>
              </div>
            )}
          </div>

          {/* Controls: Resolution Affordance (1K, 2K, 4K) & Model */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Resolution Affordance */}
            <div className="rounded-xl border-2 border-[#004D98]/60 bg-[#001224] p-4 space-y-2">
              <label className="text-xs font-black uppercase text-[#EDBB00] block">
                Output Resolution
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['1K', '2K', '4K'] as const).map(res => (
                  <button
                    key={res}
                    onClick={() => {
                      sound.playClick();
                      setSelectedResolution(res);
                    }}
                    className={`py-2 rounded-xl text-xs font-black uppercase transition-all ${
                      selectedResolution === res
                        ? 'bg-[#EDBB00] text-black shadow-md'
                        : 'border border-white/20 bg-[#001E3C] text-slate-300 hover:bg-[#002b54]'
                    }`}
                  >
                    {res} {res === '4K' ? 'Ultra HD' : res === '2K' ? 'QHD' : 'HD'}
                  </button>
                ))}
              </div>
            </div>

            {/* Model Selection */}
            <div className="rounded-xl border-2 border-[#004D98]/60 bg-[#001224] p-4 space-y-2">
              <label className="text-xs font-black uppercase text-[#EDBB00] block">
                Gemini Image Model
              </label>
              <select
                value={selectedModel}
                onChange={e => setSelectedModel(e.target.value as typeof selectedModel)}
                className="w-full rounded-xl border-2 border-[#004D98]/60 bg-[#001E3C] px-3 py-2 text-xs font-bold text-white focus:border-[#EDBB00] focus:outline-none"
              >
                <option value="gemini-3-pro-image-preview">gemini-3-pro-image-preview (Highest Quality)</option>
                <option value="gemini-3.1-flash-image">gemini-3.1-flash-image (High Speed 4K)</option>
                <option value="gemini-3.1-flash-lite-image">gemini-3.1-flash-lite-image (Instant)</option>
              </select>
            </div>
          </div>

          {/* Style Presets */}
          <div className="space-y-2">
            <label className="text-xs font-black uppercase text-[#EDBB00] block flex items-center gap-1.5">
              <Palette className="h-4 w-4 text-[#EDBB00]" />
              <span>Consistent Visual Style Preset</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {stylePresets.map(preset => (
                <div
                  key={preset.id}
                  onClick={() => setSelectedStyle(preset.id)}
                  className={`cursor-pointer rounded-xl border-2 p-3 transition-all ${
                    selectedStyle === preset.id
                      ? 'border-[#EDBB00] bg-[#004D98]/40 shadow-md'
                      : 'border-[#004D98]/50 bg-[#001224] hover:border-[#004D98]'
                  }`}
                >
                  <div className="text-xs font-black text-white">{preset.name}</div>
                  <div className="text-[11px] text-slate-300 mt-1 line-clamp-2">{preset.description}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Custom Scene Prompt */}
          <div className="space-y-2">
            <label className="text-xs font-black uppercase text-[#EDBB00] block">
              Describe Scene / Action Moment
            </label>
            <textarea
              value={customPrompt}
              onChange={e => setCustomPrompt(e.target.value)}
              rows={3}
              className="w-full rounded-xl border-2 border-[#004D98]/60 bg-[#001224] p-3 text-xs sm:text-sm text-white focus:border-[#EDBB00] focus:outline-none font-medium"
              placeholder="e.g. Alejandro Vega celebrating with the Juvenil A trophy in front of the Barça supporters section..."
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t-2 border-[#004D98]/50 bg-[#001224] p-4 flex gap-3">
          {generatedImage && (
            <button
              onClick={() => {
                sound.playClick();
                onApplyImageToScene(generatedImage);
                onClose();
              }}
              className="rounded-xl border border-emerald-400 bg-emerald-600 px-4 py-2.5 text-xs font-black text-white hover:bg-emerald-500 uppercase"
            >
              Apply to Active Scene
            </button>
          )}

          <button
            onClick={handleGenerate}
            disabled={isLoading || !customPrompt.trim()}
            className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-[#EDBB00] hover:bg-[#ffe359] py-3 text-xs sm:text-sm font-black text-black shadow-lg active:scale-95 disabled:opacity-50 transition-all uppercase tracking-wider"
          >
            <Sparkles className="h-4 w-4 text-black" />
            <span>{isLoading ? 'Generating Visual...' : `Generate ${selectedResolution} Scene`}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

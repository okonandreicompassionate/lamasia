import React, { useState, useEffect, useRef } from 'react';
import { PlayerProfile, Relationship, ChatMessage } from '../types/game';
import { sound } from '../utils/sound';
import { 
  Send, 
  X, 
  Sparkles, 
  Zap, 
  Brain, 
  Phone, 
  Shield, 
  TrendingUp,
  MessageSquare,
  Bot
} from 'lucide-react';

interface CharacterChatModalProps {
  character: Relationship;
  player: PlayerProfile;
  onClose: () => void;
  onUpdateAffinity: (characterId: string, delta: number) => void;
}

export const CharacterChatModal: React.FC<CharacterChatModalProps> = ({
  character,
  player,
  onClose,
  onUpdateAffinity,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init_1',
      characterId: character.id,
      senderName: character.name,
      senderRole: character.role,
      role: 'model',
      content: character.lastMessage || `Hey ${player.firstName}, glad you reached out. What's on your mind?`,
      timestamp: 'Just now',
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [modelSpeed, setModelSpeed] = useState<'gemini-3.1-flash-lite' | 'gemini-3.7-flash' | 'gemini-3.1-pro-preview'>('gemini-3.1-flash-lite');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isLoading) return;

    const userText = inputMessage.trim();
    setInputMessage('');
    sound.playClick();

    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      characterId: character.id,
      senderName: player.firstName,
      senderRole: 'Player',
      role: 'user',
      content: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedHistory = [...messages, newMsg];
    setMessages(updatedHistory);
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          characterId: character.id,
          roleName: character.role,
          characterName: character.name,
          affinity: character.affinity,
          player,
          history: updatedHistory,
          userMessage: userText,
          modelPreference: modelSpeed,
        }),
      });

      const data = await res.json();
      if (data.reply) {
        setMessages(prev => [
          ...prev,
          {
            id: `reply_${Date.now()}`,
            characterId: character.id,
            senderName: character.name,
            senderRole: character.role,
            role: 'model',
            content: data.reply,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);

        if (data.affinityDelta) {
          onUpdateAffinity(character.id, data.affinityDelta);
        }
      }
    } catch (err) {
      console.error('Chat error:', err);
      setMessages(prev => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          characterId: character.id,
          senderName: character.name,
          senderRole: character.role,
          role: 'model',
          content: `I hear you, ${player.firstName}. Let's keep pushing on the training ground and make things happen.`,
          timestamp: 'Just now',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const getRoleTheme = (role: string) => {
    switch (role) {
      case 'Agent':
        return 'from-amber-600 to-slate-900 border-amber-500/30';
      case 'Head Coach':
        return 'from-blue-700 to-slate-900 border-blue-500/30';
      case 'Mother':
        return 'from-rose-600 to-slate-900 border-rose-500/30';
      case 'Roommate / Rival':
        return 'from-purple-600 to-slate-900 border-purple-500/30';
      case 'Journalist':
        return 'from-emerald-700 to-slate-900 border-emerald-500/30';
      default:
        return 'from-slate-700 to-slate-900 border-slate-700';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="flex flex-col h-[85vh] w-full max-w-2xl rounded-2xl border-2 border-[#EDBB00] bg-[#001224] shadow-2xl overflow-hidden text-white">
        {/* Chat Header */}
        <div className="border-b-4 border-[#EDBB00] p-4 bg-[#A50044] flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#004D98] text-2xl border-2 border-white shadow-md text-white">
              {character.avatar}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-white">{character.name}</h3>
                <span className="rounded-full bg-black/40 border border-white/20 px-2.5 py-0.5 text-[10px] font-black uppercase text-[#EDBB00]">
                  {character.role}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-200">
                <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-bold">Affinity: {character.affinity}/100 • {character.status}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Model Speed Picker */}
            <div className="hidden sm:flex items-center rounded-xl border border-white/20 bg-black/40 p-0.5 text-[11px] font-bold text-slate-300">
              <button
                onClick={() => setModelSpeed('gemini-3.1-flash-lite')}
                className={`px-2 py-1 rounded-lg transition-all ${
                  modelSpeed === 'gemini-3.1-flash-lite' ? 'bg-[#EDBB00] text-black font-black' : 'hover:text-white'
                }`}
                title="Low latency quick banter (gemini-3.1-flash-lite)"
              >
                Fast Lite
              </button>
              <button
                onClick={() => setModelSpeed('gemini-3.7-flash')}
                className={`px-2 py-1 rounded-lg transition-all ${
                  modelSpeed === 'gemini-3.7-flash' ? 'bg-[#004D98] text-white font-black' : 'hover:text-white'
                }`}
                title="General conversation (gemini-3.7-flash)"
              >
                Flash
              </button>
              <button
                onClick={() => setModelSpeed('gemini-3.1-pro-preview')}
                className={`px-2 py-1 rounded-lg transition-all ${
                  modelSpeed === 'gemini-3.1-pro-preview' ? 'bg-[#EDBB00] text-black font-black' : 'hover:text-white'
                }`}
                title="Complex negotiation / reasoning (gemini-3.1-pro-preview)"
              >
                Pro
              </button>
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

        {/* Scrollable Conversation Thread */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#001E3C]">
          <div className="text-center">
            <span className="rounded-full bg-[#001224] px-3.5 py-1 text-[10px] font-black uppercase tracking-wider text-[#EDBB00] border border-white/10">
              Encrypted La Masia Messenger • Powered by Gemini AI
            </span>
          </div>

          {messages.map(msg => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-center gap-1.5 mb-1 px-1">
                <span className="text-[10px] font-black uppercase text-slate-300">
                  {msg.role === 'user' ? player.firstName : msg.senderName}
                </span>
                <span className="text-[9px] text-slate-400">• {msg.timestamp}</span>
              </div>

              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed shadow-md ${
                  msg.role === 'user'
                    ? 'rounded-tr-sm bg-[#EDBB00] text-black font-bold'
                    : 'rounded-tl-sm border-2 border-[#004D98]/60 bg-[#001224] text-white font-medium'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-[#EDBB00] italic p-2 bg-[#001224] rounded-xl border border-white/10 max-w-xs font-bold">
              <Bot className="h-4 w-4 text-[#EDBB00] animate-spin" />
              <span>{character.name} is typing...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Quick Prompts */}
        <div className="border-t border-[#004D98]/40 bg-[#001224] px-3 py-2 flex items-center gap-2 overflow-x-auto">
          <span className="text-[10px] font-black uppercase text-[#EDBB00] shrink-0">Topics:</span>
          {character.role === 'Agent' && (
            <>
              <button
                onClick={() => setInputMessage('Can we push Barcelona for a wage bump and higher signing bonus?')}
                className="shrink-0 rounded-full border border-white/20 bg-[#001E3C] px-3 py-1 text-[11px] font-bold text-slate-200 hover:border-[#EDBB00] hover:text-[#EDBB00]"
              >
                💰 Wage Bump
              </button>
              <button
                onClick={() => setInputMessage('Any news from Nike or Adidas about a sponsor boot deal?')}
                className="shrink-0 rounded-full border border-white/20 bg-[#001E3C] px-3 py-1 text-[11px] font-bold text-slate-200 hover:border-[#EDBB00] hover:text-[#EDBB00]"
              >
                👟 Boot Deal
              </button>
            </>
          )}
          {character.role === 'Head Coach' && (
            <>
              <button
                onClick={() => setInputMessage('Míster, how can I improve my pressing and tactical positioning?')}
                className="shrink-0 rounded-full border border-white/20 bg-[#001E3C] px-3 py-1 text-[11px] font-bold text-slate-200 hover:border-[#EDBB00] hover:text-[#EDBB00]"
              >
                📋 Tactical Advice
              </button>
              <button
                onClick={() => setInputMessage('Am I close to a First Team training callup with Hansi Flick?')}
                className="shrink-0 rounded-full border border-white/20 bg-[#001E3C] px-3 py-1 text-[11px] font-bold text-slate-200 hover:border-[#EDBB00] hover:text-[#EDBB00]"
              >
                ⚡ First Team Status
              </button>
            </>
          )}
          {character.role === 'Mother' && (
            <>
              <button
                onClick={() => setInputMessage('Mama, I am sending €5,000 home this week to help with the house!')}
                className="shrink-0 rounded-full border border-white/20 bg-[#001E3C] px-3 py-1 text-[11px] font-bold text-slate-200 hover:border-[#EDBB00] hover:text-[#EDBB00]"
              >
                🏡 Sending Money
              </button>
              <button
                onClick={() => setInputMessage('Mama, I played great today and dedicated my goal to you.')}
                className="shrink-0 rounded-full border border-white/20 bg-[#001E3C] px-3 py-1 text-[11px] font-bold text-slate-200 hover:border-[#EDBB00] hover:text-[#EDBB00]"
              >
                ❤️ Goal Dedication
              </button>
            </>
          )}
          {character.role === 'Roommate / Rival' && (
            <button
              onClick={() => setInputMessage('Mateo, ready for the derby this weekend? We are going to tear up the wings!')}
              className="shrink-0 rounded-full border border-white/20 bg-[#001E3C] px-3 py-1 text-[11px] font-bold text-slate-200 hover:border-[#EDBB00] hover:text-[#EDBB00]"
            >
              ⚽ Match Hype
            </button>
          )}
          {character.role === 'Journalist' && (
            <button
              onClick={() => setInputMessage('I am 100% committed to FC Barcelona and won\'t comment on transfer gossip.')}
              className="shrink-0 rounded-full border border-white/20 bg-[#001E3C] px-3 py-1 text-[11px] font-bold text-slate-200 hover:border-[#EDBB00] hover:text-[#EDBB00]"
            >
              🎙️ Official Press Reply
            </button>
          )}
        </div>

        {/* Input Form */}
        <form onSubmit={handleSendMessage} className="border-t-2 border-[#004D98]/50 bg-[#001224] p-3 flex gap-2">
          <input
            type="text"
            value={inputMessage}
            onChange={e => setInputMessage(e.target.value)}
            placeholder={`Message ${character.name}...`}
            disabled={isLoading}
            className="flex-1 rounded-xl border-2 border-[#004D98]/60 bg-[#001E3C] px-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-400 focus:border-[#EDBB00] focus:outline-none font-medium"
          />
          <button
            type="submit"
            disabled={!inputMessage.trim() || isLoading}
            className="flex items-center gap-1.5 rounded-xl bg-[#EDBB00] hover:bg-[#ffe359] px-5 py-2.5 text-xs font-black text-black uppercase disabled:opacity-40 transition-all shadow-md"
          >
            <span>Send</span>
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};

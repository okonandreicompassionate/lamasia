import { GoogleGenAI, Type } from '@google/genai';
import { PlayerProfile, StoryScene, ChatMessage, ContractProposal, NewsItem, SocialPost, TransferRumor } from '../types/game';

// Server-side initialization with telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export interface StoryGenerationRequest {
  player: PlayerProfile;
  action: string;
  previousScene?: StoryScene;
  modelPreference?: 'fast' | 'balanced' | 'pro';
}

export interface ImageGenerationRequest {
  prompt: string;
  characterVisuals: {
    skinTone?: string;
    hairStyle?: string;
    hairColor?: string;
    bootBrand?: string;
    jerseyNumber?: number;
  };
  stylePreset?: string;
  imageSize?: '1K' | '2K' | '4K';
  model?: string;
}

/**
 * Generates the next story branch in the La Masia career simulation
 */
export async function generateStoryBranch(req: StoryGenerationRequest): Promise<{
  sceneTitle: string;
  location: string;
  narrativeText: string;
  choices: Array<{
    id: string;
    text: string;
    category: 'Tactical' | 'Skill' | 'Lifestyle' | 'Diplomacy' | 'Reckless' | 'Family' | 'Business';
    risk: 'Safe' | 'Moderate' | 'High Risk';
    statHint: string;
    consequencePreview: string;
  }>;
  matchUpdate?: {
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
    playerRating: number;
    matchEvent?: string;
  };
  statDeltas: Partial<Record<string, number>>;
  inventoryAdditions?: Array<{
    id: string;
    name: string;
    category: 'boots' | 'tech' | 'luxury' | 'real_estate' | 'vehicle' | 'contract' | 'trophy' | 'gift';
    rarity: 'common' | 'rare' | 'epic' | 'legendary';
    description: string;
    icon: string;
  }>;
  questUpdates?: Array<{
    id: string;
    progressIncrement?: number;
    completed?: boolean;
    newQuest?: {
      id: string;
      title: string;
      description: string;
      category: 'academy' | 'first_team' | 'financial' | 'family' | 'media' | 'trophy';
      target: string;
      rewardText: string;
      rewardMoney?: number;
    };
  }>;
  relationshipDeltas?: Record<string, number>;
  imagePrompt: string;
}> {
  // Select appropriate model based on latency preference
  let modelName = 'gemini-3.7-flash';
  if (req.modelPreference === 'fast') {
    modelName = 'gemini-3.1-flash-lite';
  } else if (req.modelPreference === 'pro') {
    modelName = 'gemini-3.1-pro-preview';
  }

  const promptContext = `
You are the interactive Narrative Engine & Referee for "La Masia: El Futuro", an in-depth football RPG and life simulation.
The player is a La Masia youth academy wonderkid at FC Barcelona rising through the ranks.

=== CURRENT PLAYER PROFILE ===
Name: ${req.player.firstName} "${req.player.nickname}" ${req.player.lastName} (Age: ${req.player.age})
Position: ${req.player.position} | Preferred Foot: ${req.player.preferredFoot}
Archetype: ${req.player.archetype} | Trait: ${req.player.trait}
Stage: ${req.player.stage} | Week: ${req.player.careerWeek}
Bank Balance: €${req.player.bankBalance.toLocaleString()} | Weekly Wage: €${req.player.weeklyWage}/wk
Release Clause: €${(req.player.releaseClause / 1000000).toFixed(1)}M
Active Sponsor: ${req.player.sponsorName}
Key Stats: OVR: ${req.player.stats.overall}, Pace: ${req.player.stats.pace}, Shooting: ${req.player.stats.shooting}, Passing: ${req.player.stats.passing}, Dribbling: ${req.player.stats.dribbling}, Vision (La Masia DNA): ${req.player.stats.vision}, Composure: ${req.player.stats.composure}, Coach Trust: ${req.player.stats.coachTrust}%, Media Hype: ${req.player.stats.mediaHype}%, Morale: ${req.player.stats.morale}%
Current Inventory: ${req.player.inventory.map(i => i.name).join(', ')}
Active Quests: ${req.player.quests.filter(q => !q.isCompleted).map(q => `${q.title} (${q.progress}%)`).join('; ')}
Key Relationships: ${req.player.relationships.map(r => `${r.name} (${r.role}): Affinity ${r.affinity}`).join(', ')}

=== PREVIOUS SCENE CONTEXT ===
${req.previousScene ? `Previous Location: ${req.previousScene.location}
Previous Scene: ${req.previousScene.narrativeText.slice(0, 400)}...` : 'Starting induction into the current season.'}

=== USER'S ACTION ===
"${req.action}"

Generate the next exciting chapter. If the action was in a match, advance the match clock and scoreline realistically with tactical Spanish football commentary. If off-pitch, handle the drama (agents, Laporta contract negotiations, lifestyle luxury spending, family calls, locker room dynamics, media leaks).
`;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: promptContext,
      config: {
        systemInstruction: `You are a master football narrative director and game simulator specialized in FC Barcelona, La Masia tiki-taka football culture, Catalan traditions, youth development, modern football business, super-agents, and high-stakes matches.
Always output valid JSON matching the requested schema. Ensure narrative text is atmospheric, gripping, uses football vernacular (rondo, la pausa, tercer hombre, blaugrana, culé), and makes user choices have genuine, logical consequences.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sceneTitle: { type: Type.STRING, description: 'Short evocative chapter title' },
            location: { type: Type.STRING, description: 'Specific location in Barcelona or stadium' },
            narrativeText: { type: Type.STRING, description: '2 to 3 rich paragraphs describing what happens next, dialogue, tactical action, and atmosphere' },
            choices: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  text: { type: Type.STRING, description: 'Action choice description' },
                  category: { type: Type.STRING, enum: ['Tactical', 'Skill', 'Lifestyle', 'Diplomacy', 'Reckless', 'Family', 'Business'] },
                  risk: { type: Type.STRING, enum: ['Safe', 'Moderate', 'High Risk'] },
                  statHint: { type: Type.STRING, description: 'e.g. "+Vision, +Coach Trust"' },
                  consequencePreview: { type: Type.STRING, description: 'Brief hint of potential outcome' },
                },
                required: ['id', 'text', 'category', 'risk', 'statHint', 'consequencePreview'],
              },
            },
            statDeltas: {
              type: Type.OBJECT,
              properties: {
                overall: { type: Type.NUMBER },
                pace: { type: Type.NUMBER },
                shooting: { type: Type.NUMBER },
                passing: { type: Type.NUMBER },
                dribbling: { type: Type.NUMBER },
                vision: { type: Type.NUMBER },
                composure: { type: Type.NUMBER },
                stamina: { type: Type.NUMBER },
                morale: { type: Type.NUMBER },
                coachTrust: { type: Type.NUMBER },
                mediaHype: { type: Type.NUMBER },
                fanLoyalty: { type: Type.NUMBER },
                familyHappiness: { type: Type.NUMBER },
                bankBalance: { type: Type.NUMBER, description: 'Euros gained or spent' },
              },
            },
            inventoryAdditions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  category: { type: Type.STRING, enum: ['boots', 'tech', 'luxury', 'real_estate', 'vehicle', 'contract', 'trophy', 'gift'] },
                  rarity: { type: Type.STRING, enum: ['common', 'rare', 'epic', 'legendary'] },
                  description: { type: Type.STRING },
                  icon: { type: Type.STRING },
                },
                required: ['id', 'name', 'category', 'rarity', 'description', 'icon'],
              },
            },
            questUpdates: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  progressIncrement: { type: Type.NUMBER },
                  completed: { type: Type.BOOLEAN },
                  newQuest: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      description: { type: Type.STRING },
                      category: { type: Type.STRING, enum: ['academy', 'first_team', 'financial', 'family', 'media', 'trophy'] },
                      target: { type: Type.STRING },
                      rewardText: { type: Type.STRING },
                      rewardMoney: { type: Type.NUMBER },
                    },
                  },
                },
                required: ['id'],
              },
            },
            relationshipDeltas: {
              type: Type.OBJECT,
              properties: {
                agent: { type: Type.NUMBER },
                coach: { type: Type.NUMBER },
                mom: { type: Type.NUMBER },
                roommate: { type: Type.NUMBER },
                journalist: { type: Type.NUMBER },
              },
            },
            matchUpdate: {
              type: Type.OBJECT,
              properties: {
                isMatchActive: { type: Type.BOOLEAN },
                minute: { type: Type.NUMBER },
                opponent: { type: Type.STRING },
                competition: { type: Type.STRING },
                homeScore: { type: Type.NUMBER },
                awayScore: { type: Type.NUMBER },
                isHome: { type: Type.BOOLEAN },
                userTeam: { type: Type.STRING },
                playerGoals: { type: Type.NUMBER },
                playerAssists: { type: Type.NUMBER },
                playerRating: { type: Type.NUMBER },
                matchEvent: { type: Type.STRING },
              },
            },
            imagePrompt: {
              type: Type.STRING,
              description: 'A detailed 1-2 sentence scene description for consistent visual generation depicting the teenager player in FC Barcelona gear or lifestyle setting.',
            },
          },
          required: ['sceneTitle', 'location', 'narrativeText', 'choices', 'statDeltas', 'imagePrompt'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return parsed;
  } catch (err) {
    console.error('Gemini Story Generation Error:', err);
    // Intelligent dynamic fallback for continuous gameplay
    return generateFallbackStory(req);
  }
}

/**
 * Generates an image using Gemini Image models (supports 1K, 2K, 4K resolution)
 */
export async function generateGameImage(req: ImageGenerationRequest): Promise<{ imageUrl: string }> {
  // Use requested model or gemini-3-pro-image-preview / gemini-3.1-flash-image
  const modelToUse = req.model || 'gemini-3-pro-image-preview';
  const size = req.imageSize || '1K';

  // Construct consistent style prompt
  const baseStyle = req.stylePreset === 'manga'
    ? 'Dynamic sports manga style, vivid high-contrast colors, dramatic athletic motion lines, Japanese graphic novel aesthetic'
    : req.stylePreset === 'realistic'
    ? 'Photorealistic 8k sports photography, high shutter speed action shot, cinematic stadium floodlights, EA Sports FC showcase render'
    : 'Cinematic concept art, Blaugrana color palette, golden hour stadium lighting, expressive stylized character design, heroic sports illustration';

  const fullPrompt = `${req.prompt}. ${baseStyle}. Character anchor: Young athletic FC Barcelona wonderkid, skin tone ${req.characterVisuals.skinTone || 'medium'}, hair ${req.characterVisuals.hairStyle || 'short modern crop'}, jersey # ${req.characterVisuals.jerseyNumber || 10}. Highly detailed, masterpiece quality, no watermark.`;

  try {
    const response = await ai.models.generateContent({
      model: modelToUse,
      contents: {
        parts: [{ text: fullPrompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: '16:9',
          imageSize: size,
        },
      },
    });

    // Iterate through all response parts to find the image part
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          const mime = part.inlineData.mimeType || 'image/png';
          return { imageUrl: `data:${mime};base64,${part.inlineData.data}` };
        }
      }
    }

    // If no direct image returned, fallback to placeholder SVG with prompt
    return { imageUrl: generatePlaceholderSvg(req.prompt) };
  } catch (error) {
    console.error('Image generation error:', error);
    return { imageUrl: generatePlaceholderSvg(req.prompt) };
  }
}

/**
 * Multi-turn Gemini chatbot with role-specific system instructions
 */
export async function handleCharacterChat(params: {
  characterId: string;
  roleName: string;
  characterName: string;
  affinity: number;
  player: PlayerProfile;
  history: ChatMessage[];
  userMessage: string;
  modelPreference?: string;
}): Promise<{ reply: string; affinityDelta: number; specialOffer?: string }> {
  let modelName = 'gemini-3.7-flash';
  if (params.modelPreference === 'gemini-3.1-pro-preview') {
    modelName = 'gemini-3.1-pro-preview';
  } else if (params.modelPreference === 'gemini-3.1-flash-lite') {
    modelName = 'gemini-3.1-flash-lite';
  }

  let roleInstruction = '';
  switch (params.characterId) {
    case 'agent':
      roleInstruction = `You are Jorge "El Tiburón" Méndez, a charismatic, ruthless, world-class football agent. You talk in sharp, street-smart dealmaker terms. You want your client to get the biggest contracts, Nike deals, and first-team glory. Current client affinity with you is ${params.affinity}/100. Call the player "kid", "crack", or "champ". React realistically to player requests for wage raises, endorsement deals, or transfer advice.`;
      break;
    case 'coach':
      roleInstruction = `You are Míster Carles Belmonte, veteran FC Barcelona La Masia Juvenil A Head Coach. You preach Cruyffian philosophy, rondos, tactical discipline, positioning, and humility. You dislike big egos and prioritize teamwork, positional play (juego de posición), and tracking back. Current affinity with player: ${params.affinity}/100.`;
      break;
    case 'mom':
      roleInstruction = `You are Carmen, the player's loving mother back home. You worry about his health, meals, school/studies, staying humble, and not letting the glitz of Barcelona luxury spoil him. You celebrate every goal like a World Cup win. Current affinity: ${params.affinity}/100.`;
      break;
    case 'roommate':
      roleInstruction = `You are Mateo "El Rayo" Silva, the player's fellow 16-year-old La Masia academy dorm roommate and electric winger. You share PlayStation FIFA battles, banter about cafeteria food, gossip about first-team training, and share dreams of playing together at Camp Nou. Current affinity: ${params.affinity}/100.`;
      break;
    case 'journalist':
      roleInstruction = `You are Ferran Romero, sharp investigative reporter for Catalan sports paper 'Diario Sport' and TV show 'El Chiringuito'. You try to fish for scoops, transfer rumors (Real Madrid interest? Premier League bids?), dressing room leaks, and relationship drama. Current affinity: ${params.affinity}/100.`;
      break;
    default:
      roleInstruction = `You are an influential figure in Spanish football interacting with ${params.player.firstName} ${params.player.lastName}.`;
  }

  const systemInstruction = `${roleInstruction}
The player's current status: Age ${params.player.age}, Position ${params.player.position}, Stage: ${params.player.stage}, Weekly Wage: €${params.player.weeklyWage}, Bank: €${params.player.bankBalance}.
Keep replies conversational, punchy, engaging, and in character (1-3 sentences max).
Also evaluate the player's tone and output a JSON response containing your spoken reply, an affinityDelta (-5 to +5), and any specialOffer (optional string, e.g. "Triggered a Nike bonus meeting" or "Invited to extra private shooting drill").`;

  try {
    const formattedHistory = params.history.map(h => ({
      role: h.role,
      parts: [{ text: h.content }],
    }));

    // Add current user message
    formattedHistory.push({
      role: 'user',
      parts: [{ text: params.userMessage }],
    });

    const response = await ai.models.generateContent({
      model: modelName,
      contents: formattedHistory,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: { type: Type.STRING, description: 'Your spoken dialogue to the player' },
            affinityDelta: { type: Type.NUMBER, description: 'Affinity change between -5 and +5' },
            specialOffer: { type: Type.STRING, description: 'Optional quest or item trigger' },
          },
          required: ['reply', 'affinityDelta'],
        },
      },
    });

    return JSON.parse(response.text || '{"reply": "Got it. Let\'s keep working hard.", "affinityDelta": 1}');
  } catch (err) {
    console.error('Gemini Chat Error:', err);
    return {
      reply: `I hear you, ${params.player.firstName}. Let's focus on the pitch and make sure we keep performing when the whistle blows.`,
      affinityDelta: 1,
    };
  }
}

/**
 * Handles contract negotiations with club board or sponsors
 */
export async function evaluateContractNegotiation(params: {
  player: PlayerProfile;
  proposal: ContractProposal;
  negotiator: string;
}): Promise<{
  decision: 'ACCEPTED' | 'COUNTER_OFFER' | 'REJECTED';
  comment: string;
  adjustedProposal?: ContractProposal;
  reputationChange: number;
}> {
  try {
    const prompt = `
Evaluate this contract proposal for a La Masia wonderkid:
Player: ${params.player.firstName} ${params.player.lastName} (Age ${params.player.age}, Overall Rating: ${params.player.stats.overall}, Stage: ${params.player.stage}, Media Hype: ${params.player.stats.mediaHype}%)
Proposed Terms:
- Weekly Wage: €${params.proposal.weeklyWage}/week (Current: €${params.player.weeklyWage})
- Contract Length: ${params.proposal.lengthYears} years
- Release Clause: €${(params.proposal.releaseClause / 1000000).toFixed(1)} Million
- Signing Bonus: €${params.proposal.signingBonus.toLocaleString()}
- Goal/Assist Bonus: €${params.proposal.goalBonus.toLocaleString()}
- Agent Fee: ${params.proposal.agentFeePercent}%

Negotiator: ${params.negotiator} (FC Barcelona Board)
Evaluate realistically: Barcelona has strict wage structures for youth players, but fears losing generational talent to Premier League giants (PSG, Chelsea, Man City). A youth player asking for over €15k/week without first-team proof will get pushback. If reasonable, accept or counter-offer.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            decision: { type: Type.STRING, enum: ['ACCEPTED', 'COUNTER_OFFER', 'REJECTED'] },
            comment: { type: Type.STRING, description: 'Executive statement from the negotiator' },
            reputationChange: { type: Type.NUMBER },
            adjustedProposal: {
              type: Type.OBJECT,
              properties: {
                clubOrBrand: { type: Type.STRING },
                weeklyWage: { type: Type.NUMBER },
                lengthYears: { type: Type.NUMBER },
                releaseClause: { type: Type.NUMBER },
                signingBonus: { type: Type.NUMBER },
                goalBonus: { type: Type.NUMBER },
                agentFeePercent: { type: Type.NUMBER },
                roleOffered: { type: Type.STRING, enum: ['Youth Prospect', 'Squad Rotation', 'First Team Starter', 'Key Player', 'Franchise Icon'] },
                extraClauses: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
            },
          },
          required: ['decision', 'comment', 'reputationChange'],
        },
      },
    });

    return JSON.parse(response.text || '{}');
  } catch (err) {
    console.error('Contract negotiation error:', err);
    // Reasonable fallback logic
    const isReasonable = params.proposal.weeklyWage <= params.player.weeklyWage * 2.5;
    if (isReasonable) {
      return {
        decision: 'ACCEPTED',
        comment: `President Laporta and Deco nod in agreement. "You have the Blaugrana DNA, ${params.player.firstName}. Make this club proud."`,
        reputationChange: 5,
      };
    } else {
      return {
        decision: 'COUNTER_OFFER',
        comment: `"We believe in your future, but we must protect the club's financial health. Here is our best counter-offer."`,
        reputationChange: 0,
        adjustedProposal: {
          ...params.proposal,
          weeklyWage: Math.round(params.proposal.weeklyWage * 0.7),
          signingBonus: Math.round(params.proposal.signingBonus * 0.6),
        },
      };
    }
  }
}

/**
 * Fallback story generator for rapid offline flow
 */
function generateFallbackStory(req: StoryGenerationRequest) {
  const isMatchAction = req.action.toLowerCase().includes('shoot') ||
    req.action.toLowerCase().includes('pass') ||
    req.action.toLowerCase().includes('dribble') ||
    req.action.toLowerCase().includes('tackle') ||
    req.action.toLowerCase().includes('cross');

  if (isMatchAction) {
    return {
      sceneTitle: 'Minute 78: High-Stakes Youth Derby Moment',
      location: 'Ciutat Esportiva Joan Gamper - Pitch 7',
      narrativeText: `The floodlights cut through the humid Barcelona evening. You spot a sliver of space between the opposition center back and left fullback. As the ball zips towards your feet, you execute your decision with razor-sharp intent.

The crowd of scouts, academy directors, and parents erupts into applause. Míster Belmonte vigorously scribbles tactical notes on his clipboard, gesturing for the midfield pivot to push higher up in support of your attacking surge.`,
      choices: [
        {
          id: 'opt_1',
          text: 'Drive into the penalty box and unleash a curling strike to the far post',
          category: 'Skill' as const,
          risk: 'Moderate' as const,
          statHint: '+Shooting, +Media Hype',
          consequencePreview: 'Could score a wondergoal or risk getting blocked on the counter.',
        },
        {
          id: 'opt_2',
          text: 'Execute "La Pausa" to freeze the defender and slide a reverse through-ball to the winger',
          category: 'Tactical' as const,
          risk: 'Safe' as const,
          statHint: '+Vision, +Coach Trust',
          consequencePreview: 'High percentage chance to create an open tap-in assist.',
        },
        {
          id: 'opt_3',
          text: 'Attempt a daring Ronaldinho elastico flick to humiliate the defender',
          category: 'Reckless' as const,
          risk: 'High Risk' as const,
          statHint: '+Dribbling, +Hype, -Coach Trust',
          consequencePreview: 'Viral social media clip if successful, but benching risk if dispossessed.',
        },
      ],
      statDeltas: {
        vision: 1,
        dribbling: 1,
        stamina: -5,
        coachTrust: 3,
        morale: 4,
      },
      matchUpdate: {
        isMatchActive: true,
        minute: 82,
        opponent: 'Espanyol Juvenil A',
        competition: 'Division de Honor Juvenil',
        homeScore: 2,
        awayScore: 1,
        isHome: true,
        userTeam: 'Barça Juvenil A',
        playerGoals: 1,
        playerAssists: 1,
        playerRating: 8.4,
        matchEvent: 'Created a crucial scoring opportunity with visionary positional play!',
      },
      imagePrompt: `Dramatic sports action shot of a teenage FC Barcelona wonderkid in the iconic Blaugrana kit maneuvering past a defender on a lush green pitch under bright stadium floodlights.`,
    };
  }

  return {
    sceneTitle: 'La Masia Cafeteria: Whispers of the First Team',
    location: 'La Masia Oriol Tort Training Center - Dining Hall',
    narrativeText: `The aroma of fresh grilled salmon and Catalan paella fills the dining hall. Mateo slides into the seat opposite you with a wide grin, spinning his phone around to show you the trending sports feed.

"Look at this," Mateo whispers. "First team's starting midfielder picked up a minor hamstring tweak in training today. Hansi Flick's assistants were just upstairs watching our match recordings. Your agent has already called the front desk twice."`,
    choices: [
      {
        id: 'opt_1',
        text: 'Head immediately to the tactical video room to study First Team pressing schemes',
        category: 'Tactical' as const,
        risk: 'Safe' as const,
        statHint: '+Vision, +Coach Trust',
        consequencePreview: 'Prove your tactical maturity to the coaching staff.',
      },
      {
        id: 'opt_2',
        text: 'Call your agent Jorge to see what the club sporting director Deco is saying',
        category: 'Business' as const,
        risk: 'Moderate' as const,
        statHint: '+Agent Affinity, +Business',
        consequencePreview: 'Get insider news on potential first-team squad registration.',
      },
      {
        id: 'opt_3',
        text: 'Call your mom to share the news and promise her everything is coming together',
        category: 'Family' as const,
        risk: 'Safe' as const,
        statHint: '+Family Happiness, +Composure',
        consequencePreview: 'Keeps you emotionally grounded before the biggest week of your life.',
      },
    ],
    statDeltas: {
      composure: 1,
      morale: 5,
      mediaHype: 4,
    },
    imagePrompt: `Two teenage football players in Barcelona training gear talking inside a modern La Masia academy cafeteria with trophies and Blaugrana flags in the background.`,
  };
}

/**
 * Generates an SVG placeholder with stylish football aesthetic
 */
function generatePlaceholderSvg(title: string): string {
  const cleanTitle = title.replace(/[<>&"]/g, '').slice(0, 70);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="100%" height="100%">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#004D98"/>
        <stop offset="50%" stop-color="#151E3D"/>
        <stop offset="100%" stop-color="#A50044"/>
      </linearGradient>
      <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#EDBB00"/>
        <stop offset="100%" stop-color="#FFD700"/>
      </linearGradient>
      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="1200" height="675" fill="url(#bg)"/>
    <rect width="1200" height="675" fill="url(#grid)"/>
    <circle cx="600" cy="337" r="220" fill="none" stroke="rgba(237,187,0,0.15)" stroke-width="2" stroke-dasharray="10 5"/>
    <circle cx="600" cy="337" r="140" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="2"/>
    <path d="M600,197 L600,477 M460,337 L740,337" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/>
    
    <g transform="translate(600, 260)" text-anchor="middle">
      <text y="0" font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="28" fill="url(#gold)" letter-spacing="4">LA MASIA • EL FUTURO</text>
      <text y="50" font-family="system-ui, -apple-system, sans-serif" font-weight="600" font-size="22" fill="#FFFFFF" opacity="0.95">${cleanTitle}...</text>
      <rect x="-180" y="80" width="360" height="36" rx="18" fill="rgba(0,0,0,0.4)" stroke="rgba(237,187,0,0.4)" stroke-width="1"/>
      <text y="104" font-family="system-ui, -apple-system, sans-serif" font-weight="500" font-size="14" fill="#EDBB00" letter-spacing="1">⚡ FC BARCELONA ACADEMY SIMULATION</text>
    </g>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Generates dynamic La Masia & Catalan sports news headlines and transfer rumors based on player's stats and hype
 */
export async function generateLaMasiaNews(
  player: PlayerProfile,
  recentContext?: {
    lastMatch?: any;
    lastAction?: string;
    sceneTitle?: string;
  }
): Promise<NewsItem[]> {
  try {
    const prompt = `
You are the Chief Editor for Spanish and European football media covering FC Barcelona and La Masia (Diario SPORT, Mundo Deportivo, Fabrizio Romano, Cadena SER, L'Esportiu, Barça TV+).
Generate 4 distinct, engaging, highly authentic breaking news articles / rumors / social media chatter specifically tailored to the current situation of the player.

Player Data:
- Name: ${player.firstName} "${player.nickname}" ${player.lastName} (Age ${player.age}, ${player.nationality})
- Position: ${player.position} (${player.archetype}, Jersey #${player.avatarStyle.jerseyNumber})
- Academy Stage: ${player.stage} (Week ${player.careerWeek})
- Media Hype Score: ${player.stats.mediaHype} / 100
- Overall Rating: ${player.stats.overall} (Pace: ${player.stats.pace}, Shooting: ${player.stats.shooting}, Passing: ${player.stats.passing}, Dribbling: ${player.stats.dribbling}, Vision: ${player.stats.vision})
- Coach Trust: ${player.stats.coachTrust} / 100, Fan Loyalty: ${player.stats.fanLoyalty} / 100
- Contract: €${player.weeklyWage}/week, Release Clause: €${(player.releaseClause / 1000000).toFixed(0)}M, Sponsor: ${player.sponsorName}
- Recent Action / Context: ${recentContext?.lastAction || recentContext?.sceneTitle || 'Training and UEFA Youth League progression'}
${recentContext?.lastMatch ? `- Recent Match: Rating ${recentContext.lastMatch.playerRating}, Goals: ${recentContext.lastMatch.playerGoals}, Assists: ${recentContext.lastMatch.playerAssists}` : ''}

Media Guidelines based on Media Hype:
- High Hype (>70): Sensationalist headlines, major European giants (PSG, Chelsea, Man City, Bayern) circling, Fabrizio Romano 'EXCLUSIVE' reports, release clause debates, Hansi Flick first-team callup demands, viral TikTok clips.
- Moderate Hype (40-70): Prominent Catalan media attention (SPORT/Mundo Deportivo), tactical spotlights on his Vision and dribbling, comparisons to Barça legends (Xavi, Iniesta, Messi, Yamal), sponsor interest.
- Modest Hype (<40): Academy scout logs, focus on tactical discipline, local Catalan radio interviews, Coach Belmonte's feedback.

Return a JSON array of 4 news items with headlines, authentic outlet names, short preview snippet, deep multi-sentence full article, timestamp (e.g. "Week ${player.careerWeek} • 2h ago"), hype impact (+1 to +10), sentiment ('positive' | 'neutral' | 'hype' | 'warning' | 'rumor'), viralScore (1-100), relevant press quotes from coaches/agents/analysts, and 2 realistic fan comments with handles and likes.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headlines: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  headline: { type: Type.STRING },
                  outlet: {
                    type: Type.STRING,
                    enum: [
                      'Diario SPORT',
                      'Mundo Deportivo',
                      'Fabrizio Romano',
                      'L\'Esportiu',
                      'Cadena SER',
                      'Marca',
                      'La Masia Insider',
                      'Barça TV+'
                    ],
                  },
                  category: {
                    type: Type.STRING,
                    enum: [
                      'Match Report',
                      'Transfer Rumors',
                      'Wonderkid Spotlight',
                      'Tactical Breakdown',
                      'Viral & Social',
                      'Contract & Board'
                    ],
                  },
                  snippet: { type: Type.STRING },
                  fullArticle: { type: Type.STRING },
                  timestamp: { type: Type.STRING },
                  hypeImpact: { type: Type.INTEGER },
                  sentiment: {
                    type: Type.STRING,
                    enum: ['positive', 'neutral', 'hype', 'warning', 'rumor'],
                  },
                  viralScore: { type: Type.INTEGER },
                  quotes: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        speaker: { type: Type.STRING },
                        text: { type: Type.STRING },
                      },
                      required: ['speaker', 'text'],
                    },
                  },
                  comments: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        author: { type: Type.STRING },
                        handle: { type: Type.STRING },
                        text: { type: Type.STRING },
                        likes: { type: Type.INTEGER },
                      },
                      required: ['author', 'handle', 'text', 'likes'],
                    },
                  },
                },
                required: [
                  'headline',
                  'outlet',
                  'category',
                  'snippet',
                  'fullArticle',
                  'timestamp',
                  'hypeImpact',
                  'sentiment',
                  'viralScore'
                ],
              },
            },
          },
          required: ['headlines'],
        },
      },
    });

    if (response.text) {
      const parsed = JSON.parse(response.text);
      if (parsed && Array.isArray(parsed.headlines) && parsed.headlines.length > 0) {
        return parsed.headlines.map((h: any, idx: number) => ({
          ...h,
          id: `news_gen_${Date.now()}_${idx}`,
        }));
      }
    }
  } catch (err) {
    console.error('Error generating AI news with Gemini:', err);
  }

  // Fallback dynamic news generation based on player stats
  return generateFallbackNews(player);
}

function generateFallbackNews(player: PlayerProfile): NewsItem[] {
  const isHighHype = player.stats.mediaHype >= 70;
  const isMidHype = player.stats.mediaHype >= 40;
  const stage = player.stage;
  const name = `${player.firstName} ${player.lastName}`;
  const nickname = player.nickname;
  const week = player.careerWeek;

  const items: NewsItem[] = [
    {
      id: `fallback_news_1_${Date.now()}`,
      headline: isHighHype
        ? `Diario SPORT Portada: "IMPARABLE" – ${name} Stuns Observers with ${player.stats.vision} Vision`
        : `Mundo Deportivo: La Masia's ${nickname} Establishing Himself as Key Focal Point in ${stage}`,
      outlet: isHighHype ? 'Diario SPORT' : 'Mundo Deportivo',
      category: 'Wonderkid Spotlight',
      snippet: `${player.firstName} ${player.lastName}'s technical intelligence and tempo dictation in recent sessions has placed the ${player.position} at the heart of academy discussions.`,
      fullArticle: `At Ciutat Esportiva Joan Gamper, scouts from across the continent are watching ${name} closely. With an overall rating of ${player.stats.overall} and remarkable composure, the youngster is quickly climbing the youth ranks.`,
      timestamp: `Week ${week} • Matchday Special`,
      hypeImpact: isHighHype ? 8 : 4,
      sentiment: 'positive',
      viralScore: isHighHype ? 91 : 68,
      quotes: [
        { speaker: 'Carles Belmonte (Coach)', text: `${player.firstName} works hard and respects the philosophy. That is what matters at FC Barcelona.` }
      ],
      comments: [
        { author: 'BlaugranaZone', handle: '@BlaugranaZone', text: `This kid plays with pure Barça DNA. What a talent!`, likes: isHighHype ? 420 : 85 }
      ]
    },
    {
      id: `fallback_news_2_${Date.now()}`,
      headline: isHighHype
        ? `Fabrizio Romano: 🚨 EXCLUSIVE: European Giants Inquiring About ${name}'s €${(player.releaseClause / 1000000).toFixed(0)}M Buyout`
        : `La Masia Insider: Youth Scout Report: ${name} Ranked Among Top ${player.position} Prospects in Spain`,
      outlet: isHighHype ? 'Fabrizio Romano' : 'La Masia Insider',
      category: 'Transfer Rumors',
      snippet: isHighHype
        ? `Premier League suitors are actively monitoring ${name}. Barcelona considering preemptive contract extension with higher release clause.`
        : `Tactical analysts highlight ${name}'s ${player.stats.vision} vision and ${player.stats.dribbling} dribbling as standout attributes.`,
      fullArticle: isHighHype
        ? `Understand discussions have taken place regarding ${name}'s long-term future. Deco and the sports management view him as a fundamental cornerstone for the first-team roadmap.`
        : `In-depth academy performance charts show ${name} consistently creating high expected-threat passing sequences during competitive fixtures.`,
      timestamp: `Week ${week} • 3h ago`,
      hypeImpact: isHighHype ? 10 : 5,
      sentiment: isHighHype ? 'hype' : 'neutral',
      viralScore: isHighHype ? 95 : 62,
      quotes: [
        { speaker: 'Jorge Méndez (Agent)', text: `Alejandro is focused on winning trophies with Barça, but European clubs are calling every day.` }
      ],
      comments: [
        { author: 'CulérWorld', handle: '@culer_world', text: `Do NOT sell under any circumstances! Renew now!`, likes: 230 }
      ]
    },
    {
      id: `fallback_news_3_${Date.now()}`,
      headline: `Barça TV+: Hansi Flick & First Team Staff Keep Close Watch on Juvenil A Standout`,
      outlet: 'Barça TV+',
      category: 'Tactical Breakdown',
      snippet: `Tactical staff at the first team have reviewed video packages of ${name}'s recent high-intensity pressing and vision.`,
      fullArticle: `First-team manager Hansi Flick continues to maintain an open bridge with the youth academy. Staff have noted ${name}'s ability to operate effectively between lines.`,
      timestamp: `Week ${week} • Yesterday`,
      hypeImpact: 5,
      sentiment: 'positive',
      viralScore: 74,
      quotes: [
        { speaker: 'Deco (Sporting Director)', text: `Our philosophy is clear: when a young player proves his readiness in training, the door to Camp Nou is always open.` }
      ]
    },
    {
      id: `fallback_news_4_${Date.now()}`,
      headline: isHighHype
        ? `Cadena SER: Major Commercial Brands Competing for ${name}'s Next Boot & Lifestyle Deal`
        : `L'Esportiu: Focus on Humility & Discipline as ${name} Gains Admirers Across Catalonia`,
      outlet: isHighHype ? 'Cadena SER' : 'L\'Esportiu',
      category: isHighHype ? 'Contract & Board' : 'Viral & Social',
      snippet: isHighHype
        ? `Current sponsor status (${player.sponsorName}) has triggered bidding interest from global sportswear giants.`
        : `Teammates and coaches praise the young prodigy's grounded work ethic in the Ciutat Esportiva dressing room.`,
      fullArticle: isHighHype
        ? `Brand representatives have reportedly reached out to the player's representation regarding multi-year footwear and lifestyle endorsement agreements.`
        : `Despite increasing media attention, ${name} continues to focus on daily training drills and teamwork.`,
      timestamp: `Week ${week} • 5h ago`,
      hypeImpact: isHighHype ? 6 : 3,
      sentiment: 'neutral',
      viralScore: isHighHype ? 82 : 55,
      comments: [
        { author: 'LaMasiaFan', handle: '@lamasia_fan10', text: `Stay humble, work hard, and the rest will follow! Visca el Barça!`, likes: 112 }
      ]
    }
  ];

  return items;
}

/**
 * Generates dynamic viral social media feed posts (fans, teammates, journalists, haters, club accounts)
 * adapting to player's media hype, match stats, and recent events.
 */
export async function generateSocialMediaPosts(
  player: PlayerProfile,
  recentContext?: {
    lastMatch?: any;
    lastAction?: string;
    sceneTitle?: string;
  }
): Promise<SocialPost[]> {
  try {
    const prompt = `
You are generating a realistic, fast-moving social media feed (like X/Twitter / Barça TikTok / Instagram comments) about a 16-year-old FC Barcelona La Masia wonderkid.
Generate 5 diverse, lively posts from different voices in the football world:
1. Passionate Blaugrana Fan / Ultra account
2. Juvenil A / First Team Teammate (e.g. Mateo Ruiz @mateo_ruiz11, Pau Cubarsí, Lamine Yamal)
3. Top Journalist or Scout (e.g. Fabrizio Romano, Gerard Romero, La Masia Analyst)
4. Official FC Barcelona Academy / Media account
5. Rival / Skeptical / Hater fan account (e.g. Madrid fan casting doubt, or tactical critic)

Player Situation:
- Name: ${player.firstName} "${player.nickname}" ${player.lastName} (Age ${player.age}, ${player.position}, #${player.avatarStyle.jerseyNumber})
- Stage: ${player.stage}, Archetype: ${player.archetype}
- Media Hype Score: ${player.stats.mediaHype}/100
- Key Attributes: Vision ${player.stats.vision}, Composure ${player.stats.composure}, Dribbling ${player.stats.dribbling}, Overall ${player.stats.overall}
- Coach Trust: ${player.stats.coachTrust}/100, Fan Loyalty: ${player.stats.fanLoyalty}/100
- Recent Action / Context: ${recentContext?.lastAction || recentContext?.sceneTitle || 'Training & youth tournament fixture'}
${recentContext?.lastMatch ? `- Latest Match Rating: ${recentContext.lastMatch.playerRating}/10, Goals: ${recentContext.lastMatch.playerGoals}, Assists: ${recentContext.lastMatch.playerAssists}` : ''}

Tone Guidelines based on Media Hype (${player.stats.mediaHype}/100):
- If Hype >= 70: Massive viral numbers (10k-80k likes), hashtags trending worldwide (#Vega10, #LaMasia, #NextMessi), scouts from Chelsea/PSG/City discussing €15M-€50M buyouts, intense rival debates.
- If Hype 40-69: High engagement (800-5k likes), Catalan fan excitement, clips of his skill/passes going viral on TikTok, calls for Hansi Flick to give him first team debut.
- If Hype < 40: Moderate engagement (100-800 likes), academy scout logs, teammates praising work ethic, focus on training grind.

Return a JSON array of 5 posts with:
- author, handle (e.g. @FCBJuvenilA, @TacticsBlaugrana), authorType ('fan' | 'teammate' | 'media' | 'legend' | 'club' | 'hater')
- avatar (an emoji like ⚽, ⚡, 📱, 🔵🔴, ⚪, 🎩, 📊)
- isVerified (boolean)
- content (punchy social media text with emojis, tags, tactical commentary or hype)
- tag (e.g. #FCBMasia, #LaPausa, #ElClasico, #GoldenBoy)
- timestamp (e.g. "15m ago", "1h ago", "3h ago")
- likes (number reflecting hype level), reposts (number), repliesCount (number)
- mediaBadge (optional string, e.g. "BREAKING SCOUT LOG", "MATCH HIGHLIGHTS", "EXCLUSIVE")
- hypeReaction ('fire' | 'hype' | 'skeptical' | 'troll' | 'admiring')
- replies: array of 1-2 realistic reply comments
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            posts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  author: { type: Type.STRING },
                  handle: { type: Type.STRING },
                  authorType: {
                    type: Type.STRING,
                    enum: ['fan', 'teammate', 'media', 'legend', 'club', 'hater'],
                  },
                  avatar: { type: Type.STRING },
                  isVerified: { type: Type.BOOLEAN },
                  content: { type: Type.STRING },
                  tag: { type: Type.STRING },
                  timestamp: { type: Type.STRING },
                  likes: { type: Type.INTEGER },
                  reposts: { type: Type.INTEGER },
                  repliesCount: { type: Type.INTEGER },
                  mediaBadge: { type: Type.STRING },
                  hypeReaction: {
                    type: Type.STRING,
                    enum: ['fire', 'hype', 'skeptical', 'troll', 'admiring'],
                  },
                  replies: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        author: { type: Type.STRING },
                        handle: { type: Type.STRING },
                        avatar: { type: Type.STRING },
                        content: { type: Type.STRING },
                        timestamp: { type: Type.STRING },
                        likes: { type: Type.INTEGER },
                      },
                      required: ['author', 'handle', 'avatar', 'content', 'timestamp', 'likes'],
                    },
                  },
                },
                required: [
                  'author',
                  'handle',
                  'authorType',
                  'avatar',
                  'isVerified',
                  'content',
                  'timestamp',
                  'likes',
                  'reposts',
                  'repliesCount',
                  'hypeReaction',
                ],
              },
            },
          },
          required: ['posts'],
        },
      },
    });

    if (response.text) {
      const parsed = JSON.parse(response.text);
      if (parsed && Array.isArray(parsed.posts) && parsed.posts.length > 0) {
        return parsed.posts.map((p: any, idx: number) => ({
          ...p,
          id: `social_post_${Date.now()}_${idx}`,
          userLiked: false,
          userReposted: false,
          replies: (p.replies || []).map((r: any, rIdx: number) => ({
            ...r,
            id: `reply_${Date.now()}_${idx}_${rIdx}`,
            userLiked: false,
          })),
        }));
      }
    }
  } catch (err) {
    console.error('Error generating AI social feed with Gemini:', err);
  }

  return generateFallbackSocialPosts(player, recentContext);
}

function generateFallbackSocialPosts(
  player: PlayerProfile,
  recentContext?: any
): SocialPost[] {
  const isHighHype = player.stats.mediaHype >= 70;
  const isMidHype = player.stats.mediaHype >= 40;
  const multiplier = isHighHype ? 8 : isMidHype ? 3 : 1;
  const name = `${player.firstName} ${player.lastName}`;
  const handleTag = `@${player.firstName}${player.lastName}10`;

  return [
    {
      id: `fallback_post_1_${Date.now()}`,
      author: 'FC Barcelona Juvenil A',
      handle: '@FCBJuvenilA',
      authorType: 'club',
      avatar: '🔵🔴',
      isVerified: true,
      content: `Incredible training session today at Pitch 2! ${name} demonstrating textbook "La Pausa" tempo control with ${player.stats.vision} vision. Next test: weekend fixture! ⚽🪄 #LaMasia #FCB`,
      tag: '#LaMasia',
      timestamp: '25m ago',
      likes: 1200 * multiplier,
      reposts: 280 * multiplier,
      repliesCount: 42 * multiplier,
      mediaBadge: 'OFFICIAL ACADEMY',
      hypeReaction: 'fire',
      replies: [
        {
          id: `reply_fb_1_1_${Date.now()}`,
          author: 'Mateo Ruiz',
          handle: '@mateo_ruiz11',
          avatar: '⚡',
          content: `Unreal ball yesterday bro! Keep shining 🔥`,
          timestamp: '15m ago',
          likes: 84 * multiplier,
        },
      ],
    },
    {
      id: `fallback_post_2_${Date.now()}`,
      author: 'Fabrizio Romano',
      handle: '@FabrizioRomano',
      authorType: 'media',
      avatar: '📱',
      isVerified: true,
      content: isHighHype
        ? `🚨 EXCLUSIVE: Top Premier League clubs inquiring about 16yo Barcelona prodigy ${name}. Buyout clause €${(player.releaseClause / 1000000).toFixed(0)}M. Deco & Laporta prioritize long-term renewal. 🔵🔴 #Transfers`
        : `Barcelona youth midfielder ${name} catching eyes of technical scouts with standout ${player.stats.vision} vision and match intelligence. 🔵🔴 #LaMasia`,
      tag: isHighHype ? '#Transfers' : '#Scouting',
      timestamp: '1h ago',
      likes: 8500 * multiplier,
      reposts: 1450 * multiplier,
      repliesCount: 190 * multiplier,
      mediaBadge: isHighHype ? 'HERE WE GO EXCLUSIVE' : 'SCOUT LOG',
      hypeReaction: 'hype',
      replies: [
        {
          id: `reply_fb_2_1_${Date.now()}`,
          author: 'BarçaUniversal',
          handle: '@BarcaUniversal',
          avatar: '🌐',
          content: 'Do not let another gem slip away! Give him first team preseason minutes!',
          timestamp: '40m ago',
          likes: 310 * multiplier,
        },
      ],
    },
    {
      id: `fallback_post_3_${Date.now()}`,
      author: 'TacticsBlaugrana',
      handle: '@TacticsBlaugrana',
      authorType: 'fan',
      avatar: '📊',
      isVerified: false,
      content: `Rewatched footage of ${name} (${player.position}) from this week. Notice how he scans his shoulder 4 times in 5 seconds before receiving. Pure Johan Cruyff football academy heritage. 🧠✨`,
      tag: '#BarcaDNA',
      timestamp: '2h ago',
      likes: 640 * multiplier,
      reposts: 95 * multiplier,
      repliesCount: 38 * multiplier,
      hypeReaction: 'admiring',
    },
    {
      id: `fallback_post_4_${Date.now()}`,
      author: 'Mateo Ruiz',
      handle: '@mateo_ruiz11',
      authorType: 'teammate',
      avatar: '🏃‍♂️',
      isVerified: true,
      content: `Recovery session done with my brother ${handleTag}. We go again tomorrow! 🔴🔵 #JuvenilA`,
      tag: '#Brothers',
      timestamp: '4h ago',
      likes: 420 * multiplier,
      reposts: 35 * multiplier,
      repliesCount: 16 * multiplier,
      hypeReaction: 'fire',
    },
    {
      id: `fallback_post_5_${Date.now()}`,
      author: 'MadridismoGlobal',
      handle: '@MadridismoGlobal',
      authorType: 'hater',
      avatar: '⚪',
      isVerified: false,
      content: isHighHype
        ? `Catalan media already comparing ${name} to prime Iniesta after a few youth league clips 😂 Calma, let's see him in La Liga first!`
        : `Another year, another hyped Barcelona academy player. Let's see if he even makes the B team! 🥱`,
      tag: '#HypeTrain',
      timestamp: '6h ago',
      likes: 180 * multiplier,
      reposts: 15 * multiplier,
      repliesCount: 65 * multiplier,
      hypeReaction: 'troll',
    },
  ];
}

/**
 * Generates realistic European transfer rumors and contract inquiries
 * tailored to player's mediaHype, stats, stage, and current release clause.
 */
export async function generateTransferRumors(
  player: PlayerProfile,
  recentContext?: {
    lastMatch?: any;
    lastAction?: string;
    sceneTitle?: string;
  }
): Promise<TransferRumor[]> {
  try {
    const prompt = `
You are the European Football Transfer Intelligence Engine for "La Masia: El Futuro".
Generate 3 to 4 realistic transfer rumors, scout watching alerts, or formal contract inquiries from major European clubs interested in signing or poaching this FC Barcelona academy prodigy.

Player Profile:
- Name: ${player.firstName} "${player.nickname}" ${player.lastName} (Age ${player.age}, ${player.position})
- Archetype: ${player.archetype}, Stage: ${player.stage}
- Media Hype: ${player.stats.mediaHype}/100
- Overall Rating: ${player.stats.overall}
- Key Attributes: Vision: ${player.stats.vision}, Passing: ${player.stats.passing}, Dribbling: ${player.stats.dribbling}, Composure: ${player.stats.composure}, Pace: ${player.stats.pace}
- Current Wage: €${player.weeklyWage}/week, Current Release Clause: €${player.releaseClause}
- Recent Action / Context: ${recentContext?.lastAction || recentContext?.sceneTitle || 'Standout academy match performances'}
${recentContext?.lastMatch ? `- Latest Match Rating: ${recentContext.lastMatch.playerRating}/10, Goals: ${recentContext.lastMatch.playerGoals}, Assists: ${recentContext.lastMatch.playerAssists}` : ''}

Market Dynamics based on Media Hype (${player.stats.mediaHype}/100):
- If Hype >= 80 (Generational Wonderkid): Elite European clubs (Manchester City, Arsenal, Bayern Munich, PSG, Chelsea, Real Madrid) are willing to pay massive sums or threaten to activate his €${(player.releaseClause / 1000000).toFixed(0)}M release clause directly. Offering huge weekly wages (€8,000 - €25,000/wk) and signing bonuses (€300k - €1M).
- If Hype 55 - 79 (Hot European Prospect): Continental contenders & talent exporters (Bayer Leverkusen, Borussia Dortmund, Brighton & Hove Albion, RB Leipzig, Juventus, Sporting CP, Newcastle United) making formal approaches, offering €3,500 - €9,000/wk and guaranteed pathways.
- If Hype < 55 (Emerging Talent): Promising clubs (AFC Ajax, Girona FC, Real Sociedad, Benfica, Atalanta, Villarreal) inquiring on loans or low buyout clauses, with €1,500 - €4,000/wk wages.

Generate 3-4 distinct rumor items with:
- clubName (e.g. "Arsenal FC", "Manchester City", "Bayer 04 Leverkusen", "Paris Saint-Germain", "AFC Ajax", "Borussia Dortmund")
- clubCountry (e.g. "England", "Germany", "France", "Netherlands", "Italy", "Spain")
- clubBadgeEmoji (e.g. "🔴⚪", "🔵⚪", "🔴⚫", "🔵🔴", "⚪🔴", "🟡⚫", "⚪⚫")
- league (e.g. "Premier League", "Bundesliga", "Ligue 1", "Eredivisie", "Serie A", "La Liga")
- interestLevel: Exactly one of ['Scout Watching', 'Formal Inquiry', 'Official Approach', 'Release Clause Threat', 'Record Bid']
- hypeRequired: number (the media hype threshold where this rumor triggers, e.g. 35, 50, 65, 80, 90)
- transferFeeOffer: number in Euros € (e.g. 12000000)
- proposedWeeklyWage: number in Euros € (e.g. 6500)
- contractYears: number (3, 4, or 5)
- signingBonus: number in Euros € (e.g. 250000)
- headline: High-impact transfer market headline (e.g. "Arteta Prepares €20M Summer Bid for La Masia Jewel")
- scoutReport: 1-2 sentence quote from the club's European scouting report describing player's specific qualities and tactical role
- source: e.g. "Fabrizio Romano", "David Ornstein (The Athletic)", "Sky Sports DE", "Gianluca Di Marzio", "L'Equipe", "Matteo Moretto"
- agentReaction: Quote from your agent Jorge Méndez assessing the financial leverage or career opportunity
- boardStance: Exactly one of ['Untouchable', 'Firm No', 'Panicking to renew', 'Willing to listen']
- status: "active"
- timestamp: e.g. "1d ago", "3h ago", "Today"
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rumors: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  clubName: { type: Type.STRING },
                  clubCountry: { type: Type.STRING },
                  clubBadgeEmoji: { type: Type.STRING },
                  league: { type: Type.STRING },
                  interestLevel: {
                    type: Type.STRING,
                    enum: ['Scout Watching', 'Formal Inquiry', 'Official Approach', 'Release Clause Threat', 'Record Bid'],
                  },
                  hypeRequired: { type: Type.NUMBER },
                  transferFeeOffer: { type: Type.NUMBER },
                  proposedWeeklyWage: { type: Type.NUMBER },
                  contractYears: { type: Type.NUMBER },
                  signingBonus: { type: Type.NUMBER },
                  headline: { type: Type.STRING },
                  scoutReport: { type: Type.STRING },
                  source: { type: Type.STRING },
                  agentReaction: { type: Type.STRING },
                  boardStance: {
                    type: Type.STRING,
                    enum: ['Untouchable', 'Firm No', 'Panicking to renew', 'Willing to listen'],
                  },
                  status: {
                    type: Type.STRING,
                    enum: ['active', 'rejected', 'in_discussion', 'stalled'],
                  },
                  timestamp: { type: Type.STRING },
                },
                required: [
                  'clubName',
                  'clubCountry',
                  'clubBadgeEmoji',
                  'league',
                  'interestLevel',
                  'hypeRequired',
                  'transferFeeOffer',
                  'proposedWeeklyWage',
                  'contractYears',
                  'headline',
                  'scoutReport',
                  'source',
                  'agentReaction',
                  'boardStance',
                  'status',
                  'timestamp',
                ],
              },
            },
          },
          required: ['rumors'],
        },
      },
    });

    if (response.text) {
      const parsed = JSON.parse(response.text);
      if (parsed && Array.isArray(parsed.rumors) && parsed.rumors.length > 0) {
        return parsed.rumors.map((r: any, idx: number) => ({
          ...r,
          id: `rumor_ai_${Date.now()}_${idx}`,
        }));
      }
    }
  } catch (err) {
    console.error('Error generating AI transfer rumors with Gemini:', err);
  }

  return generateFallbackTransferRumors(player);
}

function generateFallbackTransferRumors(player: PlayerProfile): TransferRumor[] {
  const hype = player.stats.mediaHype;
  const name = `${player.firstName} ${player.lastName}`;
  const clauseM = Math.round(player.releaseClause / 1000000);

  const baseRumors: TransferRumor[] = [
    {
      id: `fallback_rumor_1_${Date.now()}`,
      clubName: 'Arsenal FC',
      clubCountry: 'England',
      clubBadgeEmoji: '🔴⚪',
      league: 'Premier League',
      interestLevel: hype >= 70 ? 'Official Approach' : 'Formal Inquiry',
      hypeRequired: 40,
      transferFeeOffer: Math.max(10000000, Math.round(player.releaseClause * 0.8)),
      proposedWeeklyWage: Math.max(5000, player.weeklyWage * 8),
      contractYears: 4,
      signingBonus: 200000,
      headline: `Mikel Arteta Makes Formal Inquiry for La Masia Sensation ${name}`,
      scoutReport: `Arsenal technical team identifies ${name} as an ideal candidate with elite press resistance (${player.stats.vision} vision) and creative half-space penetration.`,
      source: 'David Ornstein (The Athletic)',
      agentReaction: `Jorge Méndez: "Arsenal's recruitment team called twice this week. They're willing to guarantee pre-season first-team integration and an instant 8x salary bump."`,
      boardStance: 'Untouchable',
      status: 'active',
      timestamp: '1d ago',
    },
    {
      id: `fallback_rumor_2_${Date.now()}`,
      clubName: hype >= 75 ? 'Manchester City' : 'Bayer 04 Leverkusen',
      clubCountry: hype >= 75 ? 'England' : 'Germany',
      clubBadgeEmoji: hype >= 75 ? '🔵⚪' : '🔴⚫',
      league: hype >= 75 ? 'Premier League' : 'Bundesliga',
      interestLevel: hype >= 80 ? 'Release Clause Threat' : 'Scout Watching',
      hypeRequired: hype >= 75 ? 75 : 45,
      transferFeeOffer: hype >= 80 ? player.releaseClause : 14000000,
      proposedWeeklyWage: Math.max(6500, player.weeklyWage * 12),
      contractYears: 5,
      signingBonus: hype >= 80 ? 600000 : 250000,
      headline: hype >= 80
        ? `🚨 City Group Alerted: Ready to Activate €${clauseM}M Release Clause for ${name}`
        : `Bayer Leverkusen Send Chief Scout to Ciutat Esportiva for ${name}`,
      scoutReport: `High transition speed, extraordinary composure under pressure (${player.stats.composure}), and tactical maturity suited for elite European football.`,
      source: 'Fabrizio Romano',
      agentReaction: `Jorge Méndez: "If Barça don't upgrade your contract soon, City or Leverkusen will pay the clause in cash. You hold all the leverage."`,
      boardStance: hype >= 80 ? 'Panicking to renew' : 'Firm No',
      status: 'active',
      timestamp: '2d ago',
    },
    {
      id: `fallback_rumor_3_${Date.now()}`,
      clubName: 'AFC Ajax',
      clubCountry: 'Netherlands',
      clubBadgeEmoji: '⚪🔴',
      league: 'Eredivisie',
      interestLevel: 'Formal Inquiry',
      hypeRequired: 35,
      transferFeeOffer: 9000000,
      proposedWeeklyWage: Math.max(3000, player.weeklyWage * 4),
      contractYears: 3,
      signingBonus: 100000,
      headline: `Ajax Explore Loan-to-Buy Option for Barcelona Academy Playmaker`,
      scoutReport: `Total Football pedigree matches Ajax philosophy perfectly. Can immediately slot into first-team rotation in the Eredivisie.`,
      source: 'De Telegraaf',
      agentReaction: `Jorge Méndez: "Amsterdam is the greatest proving ground for teenage gems. 40 games a year guaranteed."`,
      boardStance: 'Willing to listen',
      status: 'active',
      timestamp: '4d ago',
    },
  ];

  if (hype >= 85) {
    baseRumors.unshift({
      id: `fallback_rumor_mega_${Date.now()}`,
      clubName: 'Paris Saint-Germain',
      clubCountry: 'France',
      clubBadgeEmoji: '🔵🔴',
      league: 'Ligue 1',
      interestLevel: 'Record Bid',
      hypeRequired: 85,
      transferFeeOffer: player.releaseClause,
      proposedWeeklyWage: Math.max(20000, player.weeklyWage * 25),
      contractYears: 5,
      signingBonus: 1200000,
      headline: `PSG Prepare Blockbuster €${clauseM}M Clause Activation and Mega Contract`,
      scoutReport: `Luis Enrique personally demands the signing of ${name}. Prepared to make him the focal point of their new youth-driven post-Galáctico project.`,
      source: `L'Équipe`,
      agentReaction: `Jorge Méndez: "Luis Enrique wants you in Paris. They are talking €20k/week plus €1.2M signing bonus. Laporta is losing sleep."`,
      boardStance: 'Panicking to renew',
      status: 'active',
      timestamp: 'Just now',
    });
  }

  return baseRumors;
}



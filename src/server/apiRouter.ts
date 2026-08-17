import { Router, Request, Response } from 'express';
import {
  generateStoryBranch,
  generateGameImage,
  handleCharacterChat,
  evaluateContractNegotiation,
  generateLaMasiaNews,
  generateSocialMediaPosts,
  generateTransferRumors,
} from './geminiService';

export const apiRouter = Router();

// Story Branch Generation endpoint
apiRouter.post('/story/step', async (req: Request, res: Response) => {
  try {
    const { player, action, previousScene, modelPreference } = req.body;
    if (!player || !action) {
      res.status(400).json({ error: 'Missing required player or action parameter' });
      return;
    }

    const storyResult = await generateStoryBranch({
      player,
      action,
      previousScene,
      modelPreference,
    });

    res.json(storyResult);
  } catch (err: unknown) {
    console.error('Error in /api/story/step:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to generate story step' });
  }
});

// Image Generation endpoint (supports 1K, 2K, 4K resolution)
apiRouter.post('/generate-image', async (req: Request, res: Response) => {
  try {
    const { prompt, characterVisuals, stylePreset, imageSize, model } = req.body;
    if (!prompt) {
      res.status(400).json({ error: 'Missing prompt' });
      return;
    }

    const result = await generateGameImage({
      prompt,
      characterVisuals: characterVisuals || {},
      stylePreset,
      imageSize: imageSize || '1K',
      model: model || 'gemini-3-pro-image-preview',
    });

    res.json(result);
  } catch (err: unknown) {
    console.error('Error in /api/generate-image:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to generate image' });
  }
});

// Character Chat endpoint (multi-turn with role instructions)
apiRouter.post('/chat/message', async (req: Request, res: Response) => {
  try {
    const {
      characterId,
      roleName,
      characterName,
      affinity,
      player,
      history,
      userMessage,
      modelPreference,
    } = req.body;

    if (!characterId || !userMessage || !player) {
      res.status(400).json({ error: 'Missing required chat parameters' });
      return;
    }

    const chatResponse = await handleCharacterChat({
      characterId,
      roleName: roleName || 'Associate',
      characterName: characterName || 'Contact',
      affinity: affinity ?? 50,
      player,
      history: history || [],
      userMessage,
      modelPreference,
    });

    res.json(chatResponse);
  } catch (err: unknown) {
    console.error('Error in /api/chat/message:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to handle chat message' });
  }
});

// Contract & Endorsement Negotiation endpoint
apiRouter.post('/negotiate', async (req: Request, res: Response) => {
  try {
    const { player, proposal, negotiator } = req.body;
    if (!player || !proposal) {
      res.status(400).json({ error: 'Missing contract proposal data' });
      return;
    }

    const outcome = await evaluateContractNegotiation({
      player,
      proposal,
      negotiator: negotiator || 'FC Barcelona Executive Board',
    });

    res.json(outcome);
  } catch (err: unknown) {
    console.error('Error in /api/negotiate:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to evaluate contract' });
  }
});

// La Masia News & Rumors Generation endpoint
apiRouter.post('/news/generate', async (req: Request, res: Response) => {
  try {
    const { player, recentContext } = req.body;
    if (!player) {
      res.status(400).json({ error: 'Missing player profile' });
      return;
    }

    const newsItems = await generateLaMasiaNews(player, recentContext);
    res.json({ newsItems });
  } catch (err: unknown) {
    console.error('Error in /api/news/generate:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to generate news' });
  }
});

// Social Media Feed & Fan Reaction Generation endpoint
apiRouter.post('/social/generate', async (req: Request, res: Response) => {
  try {
    const { player, recentContext } = req.body;
    if (!player) {
      res.status(400).json({ error: 'Missing player profile' });
      return;
    }

    const posts = await generateSocialMediaPosts(player, recentContext);
    res.json({ posts });
  } catch (err: unknown) {
    console.error('Error in /api/social/generate:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to generate social posts' });
  }
});

// Transfer Rumors & Contract Inquiries endpoint
apiRouter.post('/rumors/generate', async (req: Request, res: Response) => {
  try {
    const { player, recentContext } = req.body;
    if (!player) {
      res.status(400).json({ error: 'Missing player profile' });
      return;
    }

    const rumors = await generateTransferRumors(player, recentContext);
    res.json({ rumors });
  } catch (err: unknown) {
    console.error('Error in /api/rumors/generate:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to generate transfer rumors' });
  }
});



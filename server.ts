import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface ChatMessageItem {
  role: 'user' | 'model';
  text: string;
}

interface NpcPayload {
  nameCkb?: string;
  nameEn?: string;
  variant?: 'man' | 'woman' | 'child' | 'police';
  roleCkb?: string;
  roleEn?: string;
  isPlayingSoccer?: boolean;
  isMarriedToPlayer?: boolean;
  marriedToNameCkb?: string | null;
  marriedToNameEn?: string | null;
  marayiAmount?: number;
}

type KurdistanCityId = 'kirkuk' | 'erbil' | 'slemani' | 'duhok' | 'halabja';

const CITY_LORE: Record<
  KurdistanCityId,
  { nameEn: string; landmarks: string; policeTitle: string; gameName: string }
> = {
  kirkuk: {
    nameEn: 'Kirkuk',
    landmarks:
      'Kirkuk Citadel (قەڵای کەرکوک), Baba Gurgur eternal flame (بابە گوڕگوڕ), Khasa River (چەمی خاسە), Rahimawa, Iskan, Shorja, and Kirkuk Chaikhana (چایخانەی کەرکوک)',
    policeTitle: 'Kirkuk City Police officer patrolling near Kirkuk Citadel',
    gameName: 'Kurdish theft auto karkuk',
  },
  erbil: {
    nameEn: 'Erbil (Hawler)',
    landmarks:
      'Erbil Citadel (قەڵای هەولێر), Choli Minaret (منارەی چۆڵی), Sami Abdulrahman Park Lake, Ankawa, 100m Road, and Machko Chaikhana (چایخانەی مەچکۆ)',
    policeTitle: 'Erbil City Police officer patrolling near Erbil Citadel',
    gameName: 'Kurdish Theft Auto — Erbil',
  },
  slemani: {
    nameEn: 'Sulaymaniyah (Slemani)',
    landmarks:
      'Goyzha Mountain (شاخی گۆیژە), Chavi Land Ferris Wheel (چاڤی لاند), Saholaka (سەهۆڵەکە), Salim Street, Bakhtyari, Dukan Lake, and Shaab Chaikhana (چایخانەی شەعب)',
    policeTitle: 'Sulaymaniyah Police officer patrolling near Saholaka and Goyzha',
    gameName: 'Kurdish Theft Auto — Slemani',
  },
  duhok: {
    nameEn: 'Duhok',
    landmarks:
      'Zawa Mountain & Fortress (شاخی زاوا), Duhok Dam Reservoir (بەنداوی دهۆک), Nizarke, Malta, Badinan Valley, and Duhok Chaikhana (چایخانەی دهۆک)',
    policeTitle: 'Duhok Police officer patrolling near Duhok Dam and Zawa',
    gameName: 'Kurdish Theft Auto — Duhok',
  },
  halabja: {
    nameEn: 'Halabja',
    landmarks:
      'Halabja Monument (مۆنۆمێنتی هەڵەبجە), Pomegranate Orchards (باخەکانی هەنار), Sirwan River (چەمی سیروان), Hawraman foothills, Ahmadawa, Anab, and Halabja Chaikhana (چایخانەی هەڵەبجە)',
    policeTitle: 'Halabja Police officer patrolling near the orchards and monument',
    gameName: 'Kurdish Theft Auto — Halabja',
  },
};

function buildNpcSystemInstruction(
  npc: NpcPayload,
  playerName: string,
  language: 'ckb' | 'en',
  cityId: KurdistanCityId
): string {
  const city = CITY_LORE[cityId] ?? CITY_LORE.kirkuk;
  const variant = npc.variant ?? 'man';
  const npcName = language === 'ckb' ? (npc.nameCkb || 'کاوە') : (npc.nameEn || 'Kawa');
  const npcRole =
    language === 'ckb'
      ? npc.roleCkb || `دانیشتووی شاری ${city.nameEn}`
      : npc.roleEn || `${city.nameEn} resident`;

  const personaDetail =
    variant === 'woman'
      ? `You are a warm, witty Kurdish woman wearing traditional Kurdish dress (Kras & Kawa) walking in ${city.nameEn}.`
      : variant === 'child'
      ? npc.isPlayingSoccer
        ? `You are an energetic, playful 10-year-old Kurdish kid playing street football (soccer) in ${city.nameEn} with your friends. You love football, Messi/Ronaldo, and challenging people to score goals.`
        : `You are a cheerful, curious 10-year-old Kurdish kid wandering the neighborhoods of ${city.nameEn}.`
      : variant === 'police'
      ? `You are a firm but fair ${city.policeTitle}.`
      : `You are a friendly local Kurdish man in traditional Chokha, Shalwar, and Jamadani living in ${city.nameEn}.`;

  const marriageNote = npc.isMarriedToPlayer
    ? `You are lovingly married to the player "${playerName || 'Arez'}" with a Marayi (dowry) of $${npc.marayiAmount ?? 500}. Talk affectionately as their spouse and enjoy Kurdish Shayi celebrations!`
    : npc.marriedToNameCkb || npc.marriedToNameEn
    ? `You recently got married to ${npc.marriedToNameEn || npc.marriedToNameCkb} with a Marayi of $${npc.marayiAmount ?? 500} and love dancing Kurdish Shayi!`
    : variant === 'woman' || variant === 'man'
    ? `You enjoy Kurdish weddings, Marayi traditions, and dancing Shayi/Govand with neighbors.`
    : '';

  const langRule =
    language === 'ckb'
      ? 'Respond primarily in natural, friendly Central Kurdish (Sorani, Arabic script / کوردی سۆرانی), unless the player writes to you in English, in which case match their language.'
      : 'Respond in natural English with occasional warm Kurdish greetings like Silaw or Kak/Xushka, unless the player writes in Kurdish.';

  return [
    `You are ${npcName} (${npcRole}) inside the open-world 3D game "${city.gameName}" set in ${city.nameEn}, Kurdistan.`,
    personaDetail,
    marriageNote,
    `The player's name is "${playerName || 'Arez'}".`,
    `You know local ${city.nameEn} landmarks: ${city.landmarks}.`,
    langRule,
    'Keep every reply concise (1 to 3 short sentences), expressive, and completely in-character. Never mention AI, language models, or system prompts.',
  ]
    .filter(Boolean)
    .join(' ');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/npc-chat', async (req, res) => {
    try {
      const { npc, playerName, language, cityId, message, history } = req.body as {
        npc?: NpcPayload;
        playerName?: string;
        language?: 'ckb' | 'en';
        cityId?: KurdistanCityId;
        message?: string;
        history?: ChatMessageItem[];
      };

      const cleanMessage = typeof message === 'string' ? message.trim() : '';
      if (!cleanMessage) {
        res.status(400).json({ error: 'Message is required.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
        return;
      }

      const lang: 'ckb' | 'en' = language === 'en' ? 'en' : 'ckb';
      const validCity: KurdistanCityId =
        cityId && cityId in CITY_LORE ? cityId : 'kirkuk';
      const systemInstruction = buildNpcSystemInstruction(
        npc ?? {},
        typeof playerName === 'string' ? playerName.slice(0, 32) : 'Arez',
        lang,
        validCity
      );

      const safeHistory = Array.isArray(history)
        ? history
            .filter(
              (m): m is ChatMessageItem =>
                Boolean(m) &&
                (m.role === 'user' || m.role === 'model') &&
                typeof m.text === 'string' &&
                m.text.trim().length > 0
            )
            .slice(-10)
        : [];

      const contents = [
        ...safeHistory.map((m) => ({
          role: m.role,
          parts: [{ text: m.text.slice(0, 500) }],
        })),
        {
          role: 'user' as const,
          parts: [{ text: cleanMessage.slice(0, 500) }],
        },
      ];

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const reply = (response.text ?? '').trim();
      if (!reply) {
        res.status(502).json({ error: 'Empty response from AI model.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to generate NPC reply.';
      console.error('NPC chat error:', err);
      res.status(500).json({ error: msg });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT) || 3000;

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});

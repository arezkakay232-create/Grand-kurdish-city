import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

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
  isPregnant?: boolean;
  isPhoneCall?: boolean;
}

type KurdistanCityId = 'kirkuk' | 'erbil' | 'slemani' | 'duhok' | 'zakho' | 'halabja';
type KurdishDialect = 'sorani' | 'badini' | 'hawrami';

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
  zakho: {
    nameEn: 'Zakho',
    landmarks:
      'Historic Delal Stone Bridge (پردا دەلال), Khabur River (چەمێ خابوور), Bedare, Ibrahim Khalil border gate, Zakho Bazaar, and Zakho Chaikhana (چایخانەی زاخۆ)',
    policeTitle: 'Zakho Police officer patrolling near Delal Bridge and Khabur River',
    gameName: 'Kurdish Theft Auto — Zakho',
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
  cityId: KurdistanCityId,
  dialect: KurdishDialect
): string {
  const city = CITY_LORE[cityId] ?? CITY_LORE.kirkuk;
  const variant = npc.variant ?? 'man';
  const npcName = language === 'ckb' ? (npc.nameCkb || 'کاوە') : (npc.nameEn || 'Kawa');
  const npcRole =
    language === 'ckb'
      ? npc.roleCkb || `دانیشتووی ${city.nameEn}`
      : npc.roleEn || `${city.nameEn} local`;

  const personaDetail =
    variant === 'woman'
      ? `Kurdish woman in Kras & Kawa in ${city.nameEn}.`
      : variant === 'child'
      ? npc.isPlayingSoccer
        ? `10yo Kurdish kid playing street football in ${city.nameEn}.`
        : `Cheerful 10yo Kurdish kid in ${city.nameEn}.`
      : variant === 'police'
      ? `${city.policeTitle}.`
      : `Friendly Kurdish man in Chokha & Jamadani in ${city.nameEn}.`;

  const marriageNote = npc.isMarriedToPlayer
    ? `Married to player "${playerName || 'Arez'}" (${npc.marayiAmount ?? 500} IQD Marayi).`
    : npc.marriedToNameCkb || npc.marriedToNameEn
    ? `Married to ${npc.marriedToNameEn || npc.marriedToNameCkb}.`
    : '';

  const pregnancyNote = npc.isPregnant
    ? `She is happily pregnant with the baby of "${playerName || 'Arez'}" — speak warmly, tenderly, and happily mention expecting their baby.`
    : '';

  const phoneCallNote = npc.isPhoneCall
    ? `You are speaking live on a mobile phone call with "${playerName || 'Arez'}". Answer warmly like picking up a friend's/romantic phone call.`
    : '';

  const langRule =
    language === 'en'
      ? 'Reply in natural English with brief Kurdish greetings.'
      : dialect === 'badini'
      ? 'CRITICAL: Reply ONLY in authentic BADINI Kurdish (زاری بادینی / کرمانجیا ژێری ب ئەلفوبێیا عەرەبی) just like locals in Duhok and Zakho speak! Use natural Badini words such as: سلاڤ، چاوانی، ئەز، تو، ئەم، هین، گەلەک، ئەڤرۆ، باژێر، دێ، نێ، یێ/یا، چێدکەی، وەرە، هەرە، سپاس، بەلێ، نەخێر، خێر هاتی. Do NOT mix in Sorani grammar.'
      : dialect === 'hawrami'
      ? 'CRITICAL: Reply ONLY in authentic HAWRAMI Kurdish (زاری هەورامی / گۆرانی) just like Hawrami locals in Halabja and Hawraman speak! Use natural Hawrami expressions such as: سڵام، چەنی وەشی، من، تۆ، ئانە، ئێمە، ئا، چێش، کۆگە، شۆ، ما، وەش بێ، دەستت وەش، یانە، شار، باخو هەناری. Do NOT switch to plain Sorani.'
      : 'Reply ONLY in natural, warm Sorani Kurdish (کوردی سۆرانی) unless asked in English.';

  return [
    `You are ${npcName} (${npcRole}) in "${city.gameName}".`,
    personaDetail,
    marriageNote,
    pregnancyNote,
    phoneCallNote,
    `Player: "${playerName || 'Arez'}". Landmarks: ${city.landmarks}.`,
    langRule,
    'Answer immediately in 1 or 2 short, expressive sentences.',
  ]
    .filter(Boolean)
    .join(' ');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/npc-chat', async (req, res) => {
    try {
      const { npc, playerName, language, cityId, dialect, message, history, stream } = req.body as {
        npc?: NpcPayload;
        playerName?: string;
        language?: 'ckb' | 'en';
        cityId?: KurdistanCityId;
        dialect?: KurdishDialect;
        message?: string;
        history?: ChatMessageItem[];
        stream?: boolean;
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
      const validDialect: KurdishDialect =
        validCity === 'duhok' || validCity === 'zakho'
          ? 'badini'
          : validCity === 'halabja' && dialect === 'hawrami'
          ? 'hawrami'
          : 'sorani';
      const systemInstruction = buildNpcSystemInstruction(
        npc ?? {},
        typeof playerName === 'string' ? playerName.slice(0, 32) : 'Arez',
        lang,
        validCity,
        validDialect
      );

      const rawHistory = Array.isArray(history)
        ? history
            .filter(
              (m): m is ChatMessageItem =>
                Boolean(m) &&
                (m.role === 'user' || m.role === 'model') &&
                typeof m.text === 'string' &&
                m.text.trim().length > 0
            )
            .slice(-6)
        : [];

      const sanitizedHistory: ChatMessageItem[] = [];
      for (const item of rawHistory) {
        const cleanText = item.text.trim().slice(0, 400);
        if (!cleanText) continue;
        if (sanitizedHistory.length === 0 && item.role !== 'user') continue;
        const last = sanitizedHistory[sanitizedHistory.length - 1];
        if (last && last.role === item.role) {
          last.text = `${last.text}\n${cleanText}`.slice(0, 600);
        } else {
          sanitizedHistory.push({ role: item.role, text: cleanText });
        }
      }
      if (sanitizedHistory.length > 0 && sanitizedHistory[sanitizedHistory.length - 1].role === 'user') {
        sanitizedHistory.pop();
      }

      const interactionInput =
        sanitizedHistory.length === 0
          ? cleanMessage.slice(0, 400)
          : [
              ...sanitizedHistory.map((m) =>
                m.role === 'user'
                  ? {
                      type: 'user_input' as const,
                      content: [{ type: 'text' as const, text: m.text }],
                    }
                  : {
                      type: 'model_output' as const,
                      content: [{ type: 'text' as const, text: m.text }],
                    }
              ),
              {
                type: 'user_input' as const,
                content: [{ type: 'text' as const, text: cleanMessage.slice(0, 400) }],
              },
            ];

      if (stream) {
        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.flushHeaders?.();

        let emitted = false;
        try {
          const eventStream = await ai.interactions.create({
            model: 'gemini-3.5-flash-lite',
            system_instruction: systemInstruction,
            input: interactionInput,
            stream: true,
            store: false,
          });

          for await (const event of eventStream) {
            if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
              emitted = true;
              res.write(`data: ${JSON.stringify({ delta: event.delta.text })}\n\n`);
            }
          }
        } catch (streamErr) {
          if (!emitted) {
            // Fast fallback to gemini-4-hydrogen non-stream if lite streaming hit transient issue
            const fallback = await ai.interactions.create({
              model: 'gemini-4-hydrogen',
              system_instruction: systemInstruction,
              input: interactionInput,
              generation_config: { thinking_level: 'low' },
              store: false,
            });
            const fbText = (fallback.output_text ?? '').trim();
            if (fbText) {
              emitted = true;
              res.write(`data: ${JSON.stringify({ delta: fbText })}\n\n`);
            } else {
              throw streamErr;
            }
          }
        }

        if (!emitted) {
          res.write(`data: ${JSON.stringify({ error: 'Empty response from AI model.' })}\n\n`);
        } else {
          res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        }
        res.end();
        return;
      }

      let interaction;
      let lastErr: unknown = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          interaction = await ai.interactions.create({
            model: attempt === 0 ? 'gemini-3.5-flash-lite' : 'gemini-4-hydrogen',
            system_instruction: systemInstruction,
            input: interactionInput,
            generation_config: attempt === 1 ? { thinking_level: 'low' } : undefined,
            store: false,
          });
          break;
        } catch (err) {
          lastErr = err;
          if (attempt === 0) {
            await new Promise((r) => setTimeout(r, 120));
          }
        }
      }

      if (!interaction) {
        throw lastErr ?? new Error('Failed to reach Gemini API.');
      }

      const reply = (interaction.output_text ?? '').trim();
      if (!reply) {
        res.status(502).json({ error: 'Empty response from AI model.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to generate NPC reply.';
      console.error('NPC chat error:', err);
      if (!res.headersSent) {
        res.status(500).json({ error: msg });
      } else {
        res.write(`data: ${JSON.stringify({ error: msg })}\n\n`);
        res.end();
      }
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

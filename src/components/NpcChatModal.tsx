import { useEffect, useRef, useState } from 'react';
import {
  Ambulance,
  Armchair,
  Baby,
  Coffee,
  Crown,
  Footprints,
  Heart,
  HeartHandshake,
  Home,
  Loader2,
  MessageCircle,
  MessageCircleWarning,
  Music2,
  Phone,
  PhoneCall,
  Send,
  Siren,
  Sparkles,
  X,
} from 'lucide-react';
import {
  BabyInfo,
  KurdistanCityId,
  Language,
  NpcConfrontationInfo,
  SpouseInfo,
  getKurdistanCity,
  getNpcDialect,
} from '../game/types';

interface NpcChatModalProps {
  language: Language;
  cityId?: KurdistanCityId;
  playerName: string;
  playerGender: 'boy' | 'girl';
  cash: number;
  playerSpouse: SpouseInfo | null;
  info: NpcConfrontationInfo;
  onApologize: () => void;
  onTellPolice: () => void;
  onMarryWithMarayi: (amount: number) => void;
  onArrangeNpcMarriage: () => void;
  onStartShayi: () => void;
  onAffectionBoost?: (amount: number) => void;
  onCollectPhoneNumber?: (npcIndex: number) => void;
  onCallGirlOnPhone?: (npcIndex: number) => void;
  onToggleSpouseFollow?: (mode: 'follow' | 'home') => void;
  onToggleChildFollow?: (mode: 'follow' | 'home') => void;
  onAskSpouseTea?: () => void;
  onCallAmbulance?: () => void;
  familyBaby?: BabyInfo | null;
  onClose: () => void;
}

interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

function NpcPortrait({ info }: { info: NpcConfrontationInfo }) {
  const isWoman = info.variant === 'woman';
  const isChild = info.variant === 'child';
  const isPolice = info.variant === 'police';

  return (
    <svg
      viewBox="0 0 80 80"
      className="w-16 h-16 rounded-2xl shrink-0 border-2 border-white/20 bg-slate-800 shadow"
    >
      {/* Shoulders / Dress / Jersey */}
      <rect x="14" y="54" width="52" height="28" rx="12" fill={info.shirtColor} />
      {isWoman ? <rect x="31" y="54" width="18" height="26" rx="4" fill="#facc15" opacity="0.45" /> : null}
      {/* Flowing long hair behind head for women */}
      {isWoman ? <rect x="16" y="20" width="48" height="44" rx="14" fill={info.hairColor} /> : null}
      {/* Neck & Head */}
      <rect x="33" y="44" width="14" height="14" fill={info.skinColor} />
      <rect
        x={isChild ? 20 : 22}
        y={isChild ? 19 : 18}
        width={isChild ? 40 : 36}
        height={isChild ? 35 : 34}
        rx={isChild ? 13 : 10}
        fill={info.skinColor}
      />

      {/* Headwear / Hair */}
      {isWoman ? (
        <>
          <path d="M 20 26 Q 40 12 60 26 L 62 34 L 18 34 Z" fill={info.hatColor} opacity="0.92" />
          <line x1="22" y1="27" x2="58" y2="27" stroke="#facc15" strokeWidth="2.5" />
        </>
      ) : isPolice ? (
        <>
          <rect x="20" y="10" width="40" height="13" rx="4" fill="#172554" />
          <rect x="20" y="20" width="44" height="4" rx="2" fill="#0f172a" />
          <circle cx="40" cy="16" r="3" fill="#facc15" />
        </>
      ) : isChild ? (
        <path d="M 21 24 Q 40 11 59 24 L 59 18 Q 40 9 21 18 Z" fill={info.hairColor} />
      ) : (
        <>
          <rect x="17" y="10" width="46" height="13" rx="6.5" fill="#1e293b" />
          <path d="M 19 16.5 L 61 16.5" stroke="#f8fafc" strokeWidth="2.5" strokeDasharray="4 3" />
        </>
      )}

      {/* Eyebrows */}
      {info.mode === 'confrontation' ? (
        <>
          <line x1="28" y1="28" x2="36" y2="30" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="52" y1="28" x2="44" y2="30" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <line x1="28" y1="29" x2="36" y2="28" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="52" y1="29" x2="44" y2="28" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}

      {/* Eyes */}
      <circle cx="33" cy="34" r="3.4" fill="#ffffff" />
      <circle cx="47" cy="34" r="3.4" fill="#ffffff" />
      <circle cx="33" cy="34" r="1.8" fill="#0f172a" />
      <circle cx="47" cy="34" r="1.8" fill="#0f172a" />

      {/* Mouth */}
      {info.mode === 'confrontation' ? (
        <path d="M 33 46 Q 40 41 47 46" stroke="#7f1d1d" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      ) : (
        <path
          d="M 34 43 Q 40 48 46 43"
          stroke={isWoman ? '#be185d' : '#7f1d1d'}
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
        />
      )}

      {/* Golden Wedding Ring Badge when Married */}
      {info.isMarriedToPlayer || info.marriedToNameCkb ? (
        <>
          <circle cx="65" cy="15" r="7" fill="none" stroke="#facc15" strokeWidth="2.4" />
          <circle cx="65" cy="8.5" r="2.6" fill="#f43f5e" />
        </>
      ) : null}
    </svg>
  );
}

const MARAYI_TIERS = [
  { amount: 250, labelCkb: 'ئەڵقەی زیو', labelEn: 'Silver Ring' },
  { amount: 500, labelCkb: 'گەردانەی زێڕ', labelEn: 'Gold Necklace' },
  { amount: 1000, labelCkb: 'زێڕی شاهانەی کوردی', labelEn: 'Royal Kurdish Gold' },
] as const;

export function NpcChatModal({
  language,
  cityId,
  playerName,
  playerGender,
  cash,
  playerSpouse,
  info,
  onApologize,
  onTellPolice,
  onMarryWithMarayi,
  onArrangeNpcMarriage,
  onStartShayi,
  onAffectionBoost,
  onCollectPhoneNumber,
  onCallGirlOnPhone,
  onToggleSpouseFollow,
  onToggleChildFollow,
  onAskSpouseTea,
  onCallAmbulance,
  familyBaby,
  onClose,
}: NpcChatModalProps) {
  const cityDef = getKurdistanCity(cityId);
  const dialect = getNpcDialect(cityDef.id, info.npcIndex);
  const dialectLabelCkb =
    dialect === 'badini' ? 'بادینی' : dialect === 'hawrami' ? 'هەورامی' : 'سۆرانی';
  const dialectLabelEn =
    dialect === 'badini' ? 'Badini' : dialect === 'hawrami' ? 'Hawrami' : 'Sorani';
  const dialectBadgeClass =
    dialect === 'badini'
      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
      : dialect === 'hawrami'
      ? 'bg-amber-500/20 text-amber-300 border-amber-400/30'
      : 'bg-violet-500/20 text-violet-300 border-violet-400/30';
  const [viewMode, setViewMode] = useState<'confrontation' | 'chat'>(info.mode);
  const [showMarayiPanel, setShowMarayiPanel] = useState(false);
  const [selectedMarayi, setSelectedMarayi] = useState<number>(500);
  const [affection, setAffection] = useState<number>(info.affection ?? 30);
  const [phoneSaved, setPhoneSaved] = useState<boolean>(Boolean(info.hasPhoneNumber));
  const [localFollowMode, setLocalFollowMode] = useState<'follow' | 'home'>(info.spouseFollowMode ?? 'follow');
  const [localChildMode, setLocalChildMode] = useState<'follow' | 'home'>(info.childFollowMode ?? 'follow');
  const isOppositeGender =
    (playerGender === 'boy' && info.variant === 'woman') ||
    (playerGender === 'girl' && info.variant === 'man');
  const canMalePropose =
    playerGender === 'girl' &&
    info.variant === 'man' &&
    !info.isMarriedToPlayer &&
    !info.marriedToNameCkb &&
    !playerSpouse;
  const [messages, setMessages] = useState<ChatTurn[]>(() => {
    const npcName = language === 'ckb' ? info.npcNameCkb : info.npcNameEn;
    const pName = playerName || (language === 'ckb' ? 'هەڤاڵ' : 'friend');
    const ckbGreeting =
      dialect === 'badini'
        ? info.isMarriedToPlayer
          ? `سلاڤ خۆشتڤیا من ${playerName || 'ئارێز'}! ئەز ${npcName} مە، هەڤژینێ تە یێ خۆشتڤی ل ${cityDef.nameCkb}. بێژە چاوانی، پێکڤە شاییەکێ بکەین؟`
          : info.marriedToNameCkb
          ? `سلاڤ ${pName}! ئەز ${npcName} مە، نووکە مە دگەل ${info.marriedToNameCkb} مارە بڕییە ل ${cityDef.nameCkb}!`
          : info.isPlayingSoccer
          ? `سلاڤ ${pName}! ئەز ${npcName} مە، ئەم یێ یاریا تەپا پێ دکەین ل تاخێ ${cityDef.nameCkb}! تە دڤێت باخڤین یان گۆلەکێ بێخی؟`
          : `سلاڤ ${pName}! ئەز ${npcName} مە، بخێر هاتی بۆ باژێڕێ ${cityDef.nameCkb}. چاوا دکارم هاریکاریا تە بکەم؟`
        : dialect === 'hawrami'
        ? info.isMarriedToPlayer
          ? `سڵاو ئازیزەکەم ${playerName || 'ئارێز'}! من ${npcName}ـنا، هاوسەرەکەت چەنە ${cityDef.nameCkb}. چەنی، پێوە شاییێو کەرمێ؟`
          : info.marriedToNameCkb
          ? `سڵاو ${playerName || 'هاوڕێ'}! من ${npcName}ـنا، تازە چەنی ${info.marriedToNameCkb} مارەییما بڕیەن چەنە ${cityDef.nameCkb}!`
          : info.isPlayingSoccer
          ? `سڵاو ${playerName || 'هاوڕێ'}! من ${npcName}ـنا، خەریکێ تۆپێنێنمێ چەنە گەڕەکەو ${cityDef.nameCkb}! گەرەکتەن قسێ کەرمێ یا گۆڵێو دەیمێ؟`
          : `سڵاو ${playerName || 'هاوڕێ'}! من ${npcName}ـنا، خاس ئامای پەی شاری ${cityDef.nameCkb}. چەنی متاوو یارمەتیت دەو؟`
        : info.isMarriedToPlayer
        ? `سڵاو ئازیزم ${playerName || 'ئارێز'}! من ${npcName}ـم، هاوسەرە خۆشەویستەکەت لە ${cityDef.nameCkb}. بڵێ چۆنی، پێکەوە شاییەک بکەین؟`
        : info.marriedToNameCkb
        ? `سڵاو ${playerName || 'هاوڕێ'}! من ${npcName}ـم، تازە لەگەڵ ${info.marriedToNameCkb} مارەیمان بڕیوە لە ${cityDef.nameCkb}!`
        : info.isPlayingSoccer
        ? `سڵاو ${playerName || 'هاوڕێ'}! من ${npcName}ـم، خەریکی یاری تۆپێنین لە گەڕەکی ${cityDef.nameCkb}! دەتەوێت قسە بکەین یان گۆڵێک تۆمار بکەیت؟`
        : `سڵاو ${playerName || 'هاوڕێ'}! من ${npcName}ـم، بەخێربێیت بۆ شاری ${cityDef.nameCkb}. چۆن دەتوانم یارمەتیت بدەم؟`;
    const greeting =
      language === 'ckb'
        ? ckbGreeting
        : info.isMarriedToPlayer
        ? `Silaw my dear ${playerName || 'Arez'}! It's ${npcName}, your spouse here in ${cityDef.nameEn}. Want to talk or dance Shayi together?`
        : info.marriedToNameEn
        ? `Hey ${playerName || 'friend'}! I'm ${npcName} — I recently got married to ${info.marriedToNameEn} right here in ${cityDef.nameEn}!`
        : info.isPlayingSoccer
        ? `Hey ${playerName || 'friend'}! I'm ${npcName}, we're playing street football here in ${cityDef.nameEn}! Wanna chat or take a shot?`
        : `Silaw ${playerName || 'friend'}! I'm ${npcName}. Welcome to ${cityDef.nameEn} — what's on your mind?`;
    return [{ role: 'model', text: greeting }];
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setPhoneSaved(Boolean(info.hasPhoneNumber));
  }, [info.hasPhoneNumber]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleGetGirlNumber = () => {
    if (info.variant !== 'woman') return;
    onCollectPhoneNumber?.(info.npcIndex);
    setPhoneSaved(true);
    const num = info.phoneNumber || '0770-310-4210';
    const replyText =
      language === 'ckb'
        ? dialect === 'badini'
          ? `فەرموو خۆشتڤی، ئەڤە ژمارا مۆبایلا منە: ${num} — دکاری د مۆبایلێ دا پەیوەندیێ ب من بکەی!`
          : dialect === 'hawrami'
          ? `فەرمە ئازیزم، ئانە ژمارەو مۆبایلەکەمەن: ${num} — متاوی چەنە مۆبایلەکەیت تەلەفۆنم پەی کەری!`
          : `فەرموو گیانەکەم، ئەمە ژمارەی مۆبایلەکەمە: ${num} — لە مۆبایلەکەتەوە دەتوانیت پەیوەندیم پێوە بکەیت!`
        : `Here is my phone number: ${num} — you can call and talk to me anytime from your phone!`;
    setMessages((curr) => [...curr, { role: 'model', text: replyText }]);
  };

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || loading) return;
    if (canMalePropose) {
      const isSweet = /خۆش|باش|جوان|دڵ|هاوسەر|love|like|sweet|cute|marry|handsome|❤️|💖/i.test(clean);
      const gain = isSweet ? 28 : 14;
      setAffection((prev) => Math.min(100, prev + gain));
      onAffectionBoost?.(gain);
    }
    setErrorMsg(null);
    const prevMessages = messages;
    const nextHistory = [...prevMessages, { role: 'user' as const, text: clean }];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    // Strip any leading synthetic greeting turns so conversation history always begins with a user turn
    const firstUserIdx = prevMessages.findIndex((m) => m.role === 'user');
    const apiHistory = firstUserIdx >= 0 ? prevMessages.slice(firstUserIdx) : [];

    try {
      const res = await fetch('/api/npc-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          npc: {
            nameCkb: info.npcNameCkb,
            nameEn: info.npcNameEn,
            variant: info.variant,
            roleCkb: info.roleCkb,
            roleEn: info.roleEn,
            isPlayingSoccer: info.isPlayingSoccer,
            isMarriedToPlayer: info.isMarriedToPlayer,
            isPregnant: info.isPregnant,
            marriedToNameCkb: info.marriedToNameCkb,
            marriedToNameEn: info.marriedToNameEn,
            marayiAmount: info.marayiAmount,
          },
          playerName: playerName || (language === 'ckb' ? 'ئارێز' : 'Arez'),
          language,
          cityId: cityDef.id,
          dialect,
          message: clean,
          history: apiHistory,
          stream: true,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errData.error || 'Failed to reach AI NPC');
      }

      if (contentType.includes('text/event-stream') && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let streamedText = '';
        let appended = false;

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('data:')) continue;
            const rawJson = trimmed.slice(5).trim();
            if (!rawJson) continue;
            try {
              const payload = JSON.parse(rawJson) as { delta?: string; error?: string; done?: boolean };
              if (payload.error) {
                throw new Error(payload.error);
              }
              if (payload.delta) {
                streamedText += payload.delta;
                setMessages((curr) => {
                  if (!appended) {
                    appended = true;
                    return [...curr, { role: 'model', text: streamedText }];
                  }
                  const copy = [...curr];
                  copy[copy.length - 1] = { role: 'model', text: streamedText };
                  return copy;
                });
              }
            } catch (parseErr) {
              if (parseErr instanceof Error && !parseErr.message.includes('JSON')) {
                throw parseErr;
              }
            }
          }
        }
        if (!streamedText.trim()) {
          throw new Error('Empty response from AI model.');
        }
      } else {
        const data = (await res.json()) as { reply?: string; error?: string };
        if (!data.reply) {
          throw new Error(data.error || 'Failed to reach AI NPC');
        }
        setMessages([...nextHistory, { role: 'model', text: data.reply }]);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Network error');
      setInput(clean);
    } finally {
      setLoading(false);
    }
  };

  const askForNpcPairDialogue = () => {
    const prompt =
      language === 'ckb'
        ? dialect === 'badini'
          ? `تۆ و هەڤالەکێ تە ل جادا ${cityDef.nameCkb} پێکڤە دئاخڤن — گۆتوبێژەکا کورت و راستەقینە دناڤبەرا دوو خەلکێ تاخی دا بنڤیسە!`
          : dialect === 'hawrami'
          ? `تۆ و هاوڕێێوت چەنە شەقامەو ${cityDef.nameCkb} پێوە قسێ کەردێ — گفتوگۆیێو کورت و ڕاستەقینەو بەینەو دوو خەڵکەو گەڕەکی بنویسە!`
          : `تۆ و هاوڕێیەکت لە شەقامی ${cityDef.nameCkb} بەیەکەوە قسە دەکەن — گفتوگۆیەکی کورت و ڕاستەقینەی نێوان دوو دانیشتووی گەڕەکەکەمان بۆ بنووسە!`
        : `Have a quick, natural street conversation right now with a passing neighbor in ${cityDef.nameEn} as two locals chatting!`;
    void sendMessage(prompt);
  };

  const quickPrompts =
    language === 'ckb'
      ? dialect === 'badini'
        ? info.isPlayingSoccer
          ? ['ئەنجامێ یاریێ چەندە؟', 'ئەز ژی یاریا تەپا پێ دگەل وە بکەم؟', 'حەز ژ چ یاریکەری دکەی؟']
          : [
              ...(info.variant === 'woman' && !phoneSaved ? ['دکارم ژمارا مۆبایلا تە وەرگرم؟ 📱'] : []),
              ...(info.isPregnant ? ['هەستێ تە چاوایە؟ ساخلەمییا تە باشە؟ 💛'] : []),
              ...(canMalePropose ? ['تو کوڕەکێ گەلەک باشی ❤️'] : []),
              `${cityDef.nameCkb} ئەڤرۆ چاوایە؟`,
              `${cityDef.landmark1Ckb} و ${cityDef.teahouseCkb} ل کیڤەنە؟`,
              'سەرهاتیەکا خۆش یا تاخی بۆ من بێژە!',
            ]
        : dialect === 'hawrami'
        ? info.isPlayingSoccer
          ? ['ئەنجامەو یارییەکەی چنەن؟', 'منیچ چەنیتا تۆپێنێ کەرو؟', 'حەزت چەنە چ یاریزانێوەن؟']
          : [
              ...(info.variant === 'woman' && !phoneSaved ? ['متاوو ژمارەو مۆبایلەکەیت وەرگێرو؟ 📱'] : []),
              ...(info.isPregnant ? ['هەستت چەنیەن؟ تەندروستیت خاسەن؟ 💛'] : []),
              ...(canMalePropose ? ['تۆ کوڕێو فرە خاسەنی ❤️'] : []),
              `${cityDef.nameCkb} ئارۆ چەنیەن؟`,
              `${cityDef.landmark1Ckb} و ${cityDef.teahouseCkb} کۆگەنێ؟`,
              'سەرهاتیێو وەشەو گەڕەکیمان پەی واچە!',
            ]
        : info.isPlayingSoccer
        ? ['ئەنجامی یارییەکە چەندە؟', 'منیش یاری تۆپێنتان لەگەڵ بکەم؟', 'حەزت لە چ یاریزانێکە؟']
        : [
            ...(info.variant === 'woman' && !phoneSaved ? ['دەکرێ ژمارەی مۆبایلەکەت وەربگرم؟ 📱'] : []),
            ...(info.isPregnant ? ['هەستت چۆنە؟ منداڵەکەمان باشە؟ 💛'] : []),
            ...(canMalePropose ? ['تۆ کوڕێکی زۆر باشیت ❤️'] : []),
            `${cityDef.nameCkb} ئەمڕۆ چۆنە؟`,
            `${cityDef.landmark1Ckb} و ${cityDef.teahouseCkb} لە کوێن؟`,
            'چیرۆکێکی خۆشی گەڕەکم پێ بڵێ!',
          ]
      : info.isPlayingSoccer
      ? ["What's the score?", 'Can I join your match?', 'Who is your favorite player?']
      : [
          ...(info.variant === 'woman' && !phoneSaved ? ['Can I have your phone number? 📱'] : []),
          ...(info.isPregnant ? ['How are you and our baby feeling? 💛'] : []),
          ...(canMalePropose ? ['I really like spending time with you ❤️'] : []),
          `How is ${cityDef.nameEn} today?`,
          `Where are ${cityDef.landmark1En} & ${cityDef.teahouseEn}?`,
          'Tell me about this neighborhood!',
        ];

  if (viewMode === 'confrontation') {
    const confrontLine =
      language === 'ckb'
        ? dialect === 'badini'
          ? '«ئەڤە بۆچی تە ل من دا؟! نوکە دێ داوا لێبورینێ کەی یان بێژمە پۆلیسان؟!»'
          : dialect === 'hawrami'
          ? '«ئانە پەی چێشی چەنەم دای؟! ئیسە داواو لێبوردەی کەری یا واچو پۆلیسێ؟!»'
          : '«ئەوە بۆچی لە منت دا؟! ئێستا داوای لێبووردن دەکەیت یان بە پۆلیس بڵێم؟!»'
        : '"Hey! Why did you hit me?! Are you going to apologize or should I tell the police?!"';
    return (
      <div className="fixed inset-0 z-30 flex items-end sm:items-center justify-center p-4 bg-slate-950/65 pointer-events-auto">
        <div className="w-full max-w-md bg-slate-900 border-2 border-amber-400 rounded-2xl shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold">
              <MessageCircleWarning className="w-4 h-4" />
              <span>{language === 'ckb' ? 'گفتوگۆی شەقام · NPC Chat' : 'Street Confrontation · NPC Chat'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${dialectBadgeClass}`}>
                {language === 'ckb' ? dialectLabelCkb : dialectLabelEn}
              </span>
              <span className="text-xs font-bold text-white">
                {language === 'ckb' ? info.npcNameCkb : info.npcNameEn}
              </span>
            </div>
          </div>

          <div className="p-4 flex items-start gap-3.5">
            <NpcPortrait info={info} />
            <div className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl p-3.5 text-sm text-slate-100 leading-relaxed">
              {confrontLine}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 px-4 pb-3 pt-1">
            <button
              onClick={onApologize}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs sm:text-sm shadow-lg active:scale-95 transition-transform min-h-[46px]"
            >
              <HeartHandshake className="w-4 h-4 shrink-0" />
              <span>{language === 'ckb' ? 'داوای لێبووردن دەکەم' : 'I Apologize (Sorry!)'}</span>
            </button>

            <button
              onClick={onTellPolice}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs sm:text-sm shadow-lg active:scale-95 transition-transform min-h-[46px]"
            >
              <Siren className="w-4 h-4 shrink-0" />
              <span>{language === 'ckb' ? 'بە پۆلیس بڵێ!' : 'Tell the Police!'}</span>
            </button>
          </div>

          <div className="px-4 pb-4">
            <button
              onClick={() => setViewMode('chat')}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{language === 'ckb' ? 'گفتوگۆی ئازاد بە چاتی AI' : 'Chat freely with AI'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-30 flex items-end sm:items-center justify-center p-3 sm:p-4 bg-slate-950/70 pointer-events-auto">
      <div className="w-full max-w-lg bg-slate-900 border-2 border-sky-400/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* AI Chat Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <NpcPortrait info={info} />
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-bold text-sm sm:text-base text-white">
                  {language === 'ckb' ? info.npcNameCkb : info.npcNameEn}
                </span>
                <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${dialectBadgeClass}`}>
                  {language === 'ckb' ? dialectLabelCkb : dialectLabelEn}
                </span>
                <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 text-[10px] font-bold flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  AI Chat
                </span>
                {info.isPregnant ? (
                  <span className="px-2 py-0.5 rounded bg-pink-500/20 border border-pink-400/40 text-pink-200 text-[10px] font-bold">
                    {language === 'ckb' ? 'دووگیانە 🤰' : 'Pregnant 🤰'}
                  </span>
                ) : null}
              </div>
              <div className="text-xs text-slate-400">
                {language === 'ckb' ? `${info.roleCkb} · ${cityDef.nameCkb}` : `${info.roleEn} · ${cityDef.nameEn}`}
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close chat"
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Marriage, Marayi & Shayi Action Strip */}
        <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-slate-300 flex items-center gap-1.5">
              {info.isMarriedToPlayer ? (
                <>
                  <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400 shrink-0" />
                  <span className="font-bold text-rose-200">
                    {language === 'ckb'
                      ? `هاوسەرتە · مارەیی ${info.marayiAmount ?? 0} دینار`
                      : `Your Spouse · Marayi ${info.marayiAmount ?? 0} IQD`}
                  </span>
                </>
              ) : info.marriedToNameCkb ? (
                <>
                  <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="font-semibold text-amber-200">
                    {language === 'ckb'
                      ? `هاوسەری ${info.marriedToNameCkb} · مارەیی ${info.marayiAmount ?? 0} دینار`
                      : `Married to ${info.marriedToNameEn} · Marayi ${info.marayiAmount ?? 0} IQD`}
                  </span>
                </>
              ) : (
                <span className="text-slate-400">
                  {language === 'ckb'
                    ? 'شایی کوردی و گرێبەستی مارەیی'
                    : 'Kurdish Shayi & Marayi Celebration'}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {info.variant === 'woman' ? (
                !phoneSaved ? (
                  <button
                    onClick={handleGetGirlNumber}
                    className="px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 min-h-[36px]"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>{language === 'ckb' ? 'وەرگرتنی ژمارەی مۆبایل' : 'Get Phone Number'}</span>
                  </button>
                ) : (
                  <button
                    onClick={() => onCallGirlOnPhone?.(info.npcIndex)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/50 text-emerald-200 text-xs font-bold flex items-center gap-1.5 min-h-[36px] tabular-nums"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{info.phoneNumber ?? '0770-310'}</span>
                    <span className="text-[10px] text-emerald-300">
                      · {language === 'ckb' ? 'پەیوەندی' : 'Call'}
                    </span>
                  </button>
                )
              ) : null}

              <button
                onClick={onStartShayi}
                className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 min-h-[36px]"
              >
                <Music2 className="w-3.5 h-3.5" />
                <span>{language === 'ckb' ? 'شایی بکەن' : 'Dance Shayi'}</span>
              </button>

              {isOppositeGender &&
              !info.isMarriedToPlayer &&
              !info.marriedToNameCkb &&
              !playerSpouse ? (
                <button
                  onClick={() => setShowMarayiPanel((v) => !v)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 min-h-[36px] ${
                    showMarayiPanel
                      ? 'bg-rose-500 text-white'
                      : 'bg-rose-600/90 hover:bg-rose-500 text-white'
                  }`}
                >
                  <Heart className="w-3.5 h-3.5" />
                  <span>{language === 'ckb' ? 'داوای هاوسەرگیری و مارەیی' : 'Marry & Marayi'}</span>
                </button>
              ) : null}

              {info.variant !== 'child' && info.variant !== 'police' ? (
                <button
                  onClick={onArrangeNpcMarriage}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 min-h-[36px]"
                >
                  <Crown className="w-3.5 h-3.5" />
                  <span>{language === 'ckb' ? 'مارەیی NPCـەکان' : 'NPC Wedding'}</span>
                </button>
              ) : null}
            </div>
          </div>

          {info.isMarriedToPlayer ? (
            <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-800/80">
              {onToggleSpouseFollow ? (
                <>
                  <button
                    onClick={() => {
                      setLocalFollowMode('follow');
                      onToggleSpouseFollow('follow');
                    }}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 border ${
                      localFollowMode === 'follow'
                        ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                    }`}
                  >
                    <Footprints className="w-3.5 h-3.5" />
                    <span>{language === 'ckb' ? 'لەگەڵم وەرە دەرەوە' : 'Follow Outside'}</span>
                  </button>
                  <button
                    onClick={() => {
                      setLocalFollowMode('home');
                      onToggleSpouseFollow('home');
                    }}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 border ${
                      localFollowMode === 'home'
                        ? 'bg-amber-400 text-slate-950 border-amber-200'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                    }`}
                  >
                    <Armchair className="w-3.5 h-3.5" />
                    <span>{language === 'ckb' ? 'لە ماڵ بمێنەرەوە و دابنیشە' : 'Stay & Sit Home'}</span>
                  </button>
                </>
              ) : null}

              {onAskSpouseTea ? (
                <button
                  onClick={() => {
                    onAskSpouseTea();
                    onClose();
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-amber-500/25 hover:bg-amber-500/40 border border-amber-400/50 text-amber-100 text-[11px] font-bold flex items-center gap-1.5"
                >
                  <Coffee className="w-3.5 h-3.5 text-amber-300" />
                  <span>{language === 'ckb' ? '☕ چام بۆ لێبنێ' : '☕ Make Me Tea'}</span>
                </button>
              ) : null}

              {info.isPregnant ? (
                <>
                  <span className="px-2 py-1 rounded-lg bg-pink-500/20 border border-pink-400/40 text-pink-200 text-[10px] font-extrabold">
                    {language === 'ckb'
                      ? `ڕۆژی ${info.pregnancyDays ?? 1}/3`
                      : `Day ${info.pregnancyDays ?? 1}/3`}
                  </span>
                  {onCallAmbulance ? (
                    <button
                      onClick={() => {
                        onCallAmbulance();
                        onClose();
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold flex items-center gap-1.5 ${
                        info.laborReady
                          ? 'bg-rose-600 hover:bg-rose-500 text-white animate-pulse'
                          : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                      }`}
                    >
                      <Ambulance className="w-3.5 h-3.5" />
                      <span>{language === 'ckb' ? '🚑 ئەنبوڵانس ١٢٢' : '🚑 Ambulance 122'}</span>
                    </button>
                  ) : null}
                </>
              ) : familyBaby ? (
                <button
                  onClick={() => {
                    const next = localChildMode === 'follow' ? 'home' : 'follow';
                    setLocalChildMode(next);
                    onToggleChildFollow?.(next);
                  }}
                  className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold flex items-center gap-1 ${
                    localChildMode === 'follow'
                      ? 'bg-sky-400 text-slate-950 border-sky-200'
                      : 'bg-slate-800 text-sky-200 border-sky-400/40'
                  }`}
                >
                  <Baby className="w-3 h-3 shrink-0" />
                  <span>
                    {familyBaby.name} ·{' '}
                    {localChildMode === 'follow'
                      ? language === 'ckb'
                        ? 'لەگەڵت دێتە دەرەوە'
                        : 'Outside w/ You'
                      : language === 'ckb'
                      ? 'لە ماڵەوە'
                      : 'At Home'}
                  </span>
                  <Home className="w-2.5 h-2.5 opacity-75" />
                </button>
              ) : null}
            </div>
          ) : null}

          {canMalePropose ? (
            <div className="flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl bg-rose-950/50 border border-rose-500/35">
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="text-rose-200 flex items-center gap-1">
                    <Heart className="w-3 h-3 text-rose-400 fill-rose-400" />
                    {language === 'ckb' ? 'خۆشەویستی بۆ تۆ' : 'His Love for You'}
                  </span>
                  <span className="text-rose-300 tabular-nums">{Math.round(affection)}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-400 transition-all duration-300"
                    style={{ width: `${Math.min(100, affection)}%` }}
                  />
                </div>
              </div>
              {affection >= 76 ? (
                <button
                  onClick={onClose}
                  className="px-3 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-[11px] font-extrabold shrink-0 animate-pulse"
                >
                  {language === 'ckb' ? 'داوای هاوسەرگیری دەکات!' : 'See His Proposal!'}
                </button>
              ) : null}
            </div>
          ) : null}

          {showMarayiPanel ? (
            <div className="p-3 rounded-xl bg-slate-950 border border-rose-500/40 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-rose-200">
                  {language === 'ckb'
                    ? 'بڕی مارەیی هەڵبژێرە بۆ گرێبەستی هاوسەرگیری:'
                    : 'Choose Marayi (dowry) tier for the marriage contract:'}
                </span>
                <span className="font-display font-bold text-emerald-400 tabular-nums">
                  {cash.toLocaleString()} {language === 'ckb' ? 'دینار' : 'IQD'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {MARAYI_TIERS.map((tier) => {
                  const selected = selectedMarayi === tier.amount;
                  const affordable = cash >= tier.amount;
                  return (
                    <button
                      key={tier.amount}
                      onClick={() => setSelectedMarayi(tier.amount)}
                      className={`px-2 py-2 rounded-xl border text-center transition-colors ${
                        selected
                          ? 'bg-rose-500/20 border-rose-400 text-white'
                          : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                      } ${!affordable ? 'opacity-55' : ''}`}
                    >
                      <div className="font-display font-bold text-sm text-amber-300">
                        {tier.amount} {language === 'ckb' ? 'دینار' : 'IQD'}
                      </div>
                      <div className="text-[11px] truncate">
                        {language === 'ckb' ? tier.labelCkb : tier.labelEn}
                      </div>
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => onMarryWithMarayi(selectedMarayi)}
                disabled={cash < selectedMarayi}
                className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 min-h-[42px]"
              >
                <Heart className="w-4 h-4" />
                <span>
                  {language === 'ckb'
                    ? `مارەیی ببڕە (${selectedMarayi} دینار) و ئاهەنگی شایی بگێڕن!`
                    : `Pay ${selectedMarayi} IQD Marayi & Celebrate Shayi!`}
                </span>
              </button>
            </div>
          ) : null}
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-950/60 min-h-[210px]">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-amber-400 text-slate-950 font-semibold'
                    : 'bg-slate-800 text-slate-100 border border-slate-700'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}

          {loading ? (
            <div className="flex justify-start">
              <div className="px-3.5 py-2 rounded-2xl bg-slate-800 border border-slate-700 text-sky-300 text-xs flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{language === 'ckb' ? 'بیر دەکاتەوە...' : 'Typing...'}</span>
              </div>
            </div>
          ) : null}

          {errorMsg ? (
            <div className="p-2.5 rounded-xl bg-rose-950/90 border border-rose-500/70 text-rose-200 text-xs">
              {errorMsg}
            </div>
          ) : null}
        </div>

        {/* Quick Prompts */}
        <div className="px-3 py-2 bg-slate-950 border-t border-slate-800 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={askForNpcPairDialogue}
            disabled={loading}
            className="px-2.5 py-1 rounded-lg bg-amber-400/20 border border-amber-400/50 hover:bg-amber-400/30 text-[11px] text-amber-200 font-semibold disabled:opacity-50"
          >
            {language === 'ckb' ? 'گفتوگۆی نێوان دوو NPC (AI)' : 'NPC-to-NPC Chat (AI)'}
          </button>
          {quickPrompts.map((qp) => (
            <button
              key={qp}
              onClick={() => sendMessage(qp)}
              disabled={loading}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-sky-200 font-medium disabled:opacity-50"
            >
              {qp}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex items-center gap-2 p-3 bg-slate-950 border-t border-slate-800"
        >
          <input
            type="text"
            dir="auto"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.stopPropagation()}
            placeholder={language === 'ckb' ? 'نامەیەک بنووسە بۆ قسەکردن...' : 'Type a message to chat...'}
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="h-11 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-sm flex items-center gap-1.5"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">{language === 'ckb' ? 'ناردن' : 'Send'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

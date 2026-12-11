import { useEffect, useRef, useState } from 'react';
import {
  Crown,
  Heart,
  HeartHandshake,
  Loader2,
  MessageCircle,
  MessageCircleWarning,
  Music2,
  Send,
  Siren,
  Sparkles,
  X,
} from 'lucide-react';
import {
  KurdistanCityId,
  Language,
  NpcConfrontationInfo,
  SpouseInfo,
  getKurdistanCity,
} from '../game/types';

interface NpcChatModalProps {
  language: Language;
  cityId?: KurdistanCityId;
  playerName: string;
  cash: number;
  playerSpouse: SpouseInfo | null;
  info: NpcConfrontationInfo;
  onApologize: () => void;
  onTellPolice: () => void;
  onMarryWithMarayi: (amount: number) => void;
  onArrangeNpcMarriage: () => void;
  onStartShayi: () => void;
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
  cash,
  playerSpouse,
  info,
  onApologize,
  onTellPolice,
  onMarryWithMarayi,
  onArrangeNpcMarriage,
  onStartShayi,
  onClose,
}: NpcChatModalProps) {
  const cityDef = getKurdistanCity(cityId);
  const [viewMode, setViewMode] = useState<'confrontation' | 'chat'>(info.mode);
  const [showMarayiPanel, setShowMarayiPanel] = useState(false);
  const [selectedMarayi, setSelectedMarayi] = useState<number>(500);
  const [messages, setMessages] = useState<ChatTurn[]>(() => {
    const npcName = language === 'ckb' ? info.npcNameCkb : info.npcNameEn;
    const greeting =
      language === 'ckb'
        ? info.isMarriedToPlayer
          ? `سڵاو ئازیزم ${playerName || 'ئارێز'}! من ${npcName}ـم، هاوسەرە خۆشەویستەکەت لە ${cityDef.nameCkb}. بڵێ چۆنی، پێکەوە شاییەک بکەین؟`
          : info.marriedToNameCkb
          ? `سڵاو ${playerName || 'هاوڕێ'}! من ${npcName}ـم، تازە لەگەڵ ${info.marriedToNameCkb} مارەیمان بڕیوە لە ${cityDef.nameCkb}!`
          : info.isPlayingSoccer
          ? `سڵاو ${playerName || 'هاوڕێ'}! من ${npcName}ـم، خەریکی یاری تۆپێنین لە گەڕەکی ${cityDef.nameCkb}! دەتەوێت قسە بکەین یان گۆڵێک تۆمار بکەیت؟`
          : `سڵاو ${playerName || 'هاوڕێ'}! من ${npcName}ـم، بەخێربێیت بۆ شاری ${cityDef.nameCkb}. چۆن دەتوانم یارمەتیت بدەم؟`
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
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || loading) return;
    setErrorMsg(null);
    const nextHistory = [...messages, { role: 'user' as const, text: clean }];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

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
            marriedToNameCkb: info.marriedToNameCkb,
            marriedToNameEn: info.marriedToNameEn,
            marayiAmount: info.marayiAmount,
          },
          playerName: playerName || (language === 'ckb' ? 'ئارێز' : 'Arez'),
          language,
          cityId: cityDef.id,
          message: clean,
          history: messages,
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Failed to reach AI NPC');
      }
      setMessages([...nextHistory, { role: 'model', text: data.reply }]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Network error');
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts =
    language === 'ckb'
      ? info.isPlayingSoccer
        ? ['ئەنجامی یارییەکە چەندە؟', 'منیش یاری تۆپێنتان لەگەڵ بکەم؟', 'حەزت لە چ یاریزانێکە؟']
        : [
            `${cityDef.nameCkb} ئەمڕۆ چۆنە؟`,
            `${cityDef.landmark1Ckb} و ${cityDef.teahouseCkb} لە کوێن؟`,
            'چیرۆکێکی خۆشی گەڕەکم پێ بڵێ!',
          ]
      : info.isPlayingSoccer
      ? ["What's the score?", 'Can I join your match?', 'Who is your favorite player?']
      : [
          `How is ${cityDef.nameEn} today?`,
          `Where are ${cityDef.landmark1En} & ${cityDef.teahouseEn}?`,
          'Tell me about this neighborhood!',
        ];

  if (viewMode === 'confrontation') {
    return (
      <div className="fixed inset-0 z-30 flex items-end sm:items-center justify-center p-4 bg-slate-950/65 pointer-events-auto">
        <div className="w-full max-w-md bg-slate-900 border-2 border-amber-400 rounded-2xl shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold">
              <MessageCircleWarning className="w-4 h-4" />
              <span>{language === 'ckb' ? 'گفتوگۆی شەقام · NPC Chat' : 'Street Confrontation · NPC Chat'}</span>
            </div>
            <span className="text-xs font-bold text-white">
              {language === 'ckb' ? info.npcNameCkb : info.npcNameEn}
            </span>
          </div>

          <div className="p-4 flex items-start gap-3.5">
            <NpcPortrait info={info} />
            <div className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl p-3.5 text-sm text-slate-100 leading-relaxed">
              {language === 'ckb'
                ? '«ئەوە بۆچی لە منت دا؟! ئێستا داوای لێبووردن دەکەیت یان بە پۆلیس بڵێم؟!»'
                : '"Hey! Why did you hit me?! Are you going to apologize or should I tell the police?!"'}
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
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm sm:text-base text-white">
                  {language === 'ckb' ? info.npcNameCkb : info.npcNameEn}
                </span>
                <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 text-[10px] font-bold flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  AI Chat
                </span>
              </div>
              <div className="text-xs text-slate-400">
                {language === 'ckb' ? info.roleCkb : info.roleEn}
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
                      ? `هاوسەرتە · مارەیی $${info.marayiAmount ?? 0}`
                      : `Your Spouse · Marayi $${info.marayiAmount ?? 0}`}
                  </span>
                </>
              ) : info.marriedToNameCkb ? (
                <>
                  <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="font-semibold text-amber-200">
                    {language === 'ckb'
                      ? `هاوسەری ${info.marriedToNameCkb} · مارەیی $${info.marayiAmount ?? 0}`
                      : `Married to ${info.marriedToNameEn} · Marayi $${info.marayiAmount ?? 0}`}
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
              <button
                onClick={onStartShayi}
                className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 min-h-[36px]"
              >
                <Music2 className="w-3.5 h-3.5" />
                <span>{language === 'ckb' ? 'شایی بکەن' : 'Dance Shayi'}</span>
              </button>

              {(info.variant === 'man' || info.variant === 'woman') &&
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

          {showMarayiPanel ? (
            <div className="p-3 rounded-xl bg-slate-950 border border-rose-500/40 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-rose-200">
                  {language === 'ckb'
                    ? 'بڕی مارەیی هەڵبژێرە بۆ گرێبەستی هاوسەرگیری:'
                    : 'Choose Marayi (dowry) tier for the marriage contract:'}
                </span>
                <span className="font-display font-bold text-emerald-400 tabular-nums">${cash}</span>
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
                      <div className="font-display font-bold text-sm text-amber-300">${tier.amount}</div>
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
                    ? `مارەیی ببڕە ($${selectedMarayi}) و ئاهەنگی شایی بگێڕن!`
                    : `Pay $${selectedMarayi} Marayi & Celebrate Shayi!`}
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
            value={input}
            onChange={(e) => setInput(e.target.value)}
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

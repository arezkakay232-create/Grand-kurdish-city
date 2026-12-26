import { useState } from 'react';
import { Baby, Heart, Home, Sparkles, Stethoscope } from 'lucide-react';
import { BirthAnnouncementInfo, Language } from '../game/types';

interface BabyBirthModalProps {
  language: Language;
  info: BirthAnnouncementInfo;
  onConfirmName: (name: string) => void;
}

const BOY_PRESETS = ['ئارام', 'شێرکۆ', 'زانا', 'ڕێبین', 'لاوان'];
const GIRL_PRESETS = ['باران', 'ژینۆ', 'هێلین', 'دڵنیا', 'شیلان'];

function DoctorBabyIllustration({ gender }: { gender: 'boy' | 'girl' }) {
  const swaddle = gender === 'girl' ? '#f472b6' : '#38bdf8';
  const ribbon = gender === 'girl' ? '#ec4899' : '#0284c7';

  return (
    <svg viewBox="0 0 180 118" className="w-44 h-28 mx-auto drop-shadow-lg">
      {/* Soft hospital glow */}
      <ellipse cx="90" cy="64" rx="74" ry="44" fill="#0f172a" opacity="0.65" />

      {/* Doctor Character (left) */}
      <g transform="translate(26, 12)">
        {/* White Medical Coat */}
        <rect x="14" y="42" width="38" height="44" rx="10" fill="#f8fafc" />
        {/* Teal scrub collar */}
        <path d="M 25 42 L 33 56 L 41 42 Z" fill="#0d9488" />
        {/* Stethoscope */}
        <path
          d="M 22 44 C 19 60, 26 68, 33 68 C 40 68, 47 60, 44 44"
          fill="none"
          stroke="#334155"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="33" cy="70" r="3.5" fill="#94a3b8" stroke="#1e293b" strokeWidth="1.2" />
        {/* Neck & Head */}
        <rect x="28" y="34" width="10" height="10" fill="#f1c27d" />
        <rect x="19" y="10" width="28" height="27" rx="9" fill="#f1c27d" />
        {/* Hair & Doctor Mirror/Cap Accent */}
        <path d="M 19 19 Q 33 6 47 19 L 47 13 Q 33 3 19 13 Z" fill="#1e293b" />
        {/* Warm smile & eyes */}
        <circle cx="28" cy="23" r="1.7" fill="#0f172a" />
        <circle cx="38" cy="23" r="1.7" fill="#0f172a" />
        <path d="M 28 30 Q 33 34 38 30" stroke="#7f1d1d" strokeWidth="2" fill="none" strokeLinecap="round" />
        {/* Arm extended offering newborn */}
        <path d="M 46 50 L 74 52" stroke="#f8fafc" strokeWidth="11" strokeLinecap="round" />
        <circle cx="75" cy="52" r="4.5" fill="#f1c27d" />
      </g>

      {/* Swaddled Newborn Baby held forward (center-right) */}
      <g transform="translate(88, 38) rotate(-8)">
        <rect x="4" y="16" width="54" height="28" rx="14" fill={swaddle} stroke="#ffffff" strokeWidth="2" />
        <path d="M 18 18 L 32 42" stroke={ribbon} strokeWidth="3" strokeLinecap="round" />
        <path d="M 32 18 L 18 42" stroke={ribbon} strokeWidth="3" strokeLinecap="round" />
        {/* Tiny baby head & cap */}
        <circle cx="14" cy="28" r="12" fill="#f5cfa0" stroke="#ffffff" strokeWidth="1.5" />
        <path d="M 4 23 Q 14 10 24 21 Z" fill={ribbon} />
        <circle cx="11" cy="27" r="1.3" fill="#0f172a" />
        <circle cx="17" cy="27" r="1.3" fill="#0f172a" />
        <path d="M 12 32 Q 14.5 34 17 32" stroke="#be185d" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </g>

      {/* Floating Celebration Hearts */}
      <circle cx="152" cy="28" r="3" fill="#fb7185" />
      <circle cx="138" cy="18" r="2.5" fill="#fbbf24" />
      <circle cx="42" cy="18" r="2.2" fill="#34d399" />
    </svg>
  );
}

export function BabyBirthModal({ language, info, onConfirmName }: BabyBirthModalProps) {
  const isGirl = info.gender === 'girl';
  const presets = isGirl ? GIRL_PRESETS : BOY_PRESETS;
  const [babyName, setBabyName] = useState(presets[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmName(babyName.trim() || presets[0]);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center p-3 sm:p-4 bg-slate-950/75 pointer-events-auto">
      <div
        className={`w-full max-w-md rounded-3xl bg-slate-900 border-2 shadow-2xl overflow-hidden ${
          isGirl ? 'border-pink-400/90' : 'border-sky-400/90'
        }`}
      >
        {/* Top Medical & Celebration Header */}
        <div
          className={`px-5 py-3.5 flex items-center justify-between border-b ${
            isGirl
              ? 'bg-gradient-to-r from-rose-950 via-slate-900 to-pink-950 border-pink-500/30'
              : 'bg-gradient-to-r from-sky-950 via-slate-900 to-emerald-950 border-sky-500/30'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-300">
            <Stethoscope className="w-4 h-4 shrink-0" />
            <span>{language === 'ckb' ? info.doctorNameCkb : info.doctorNameEn}</span>
          </div>
          <span
            className={`px-3 py-1 rounded-xl text-xs font-extrabold border ${
              isGirl
                ? 'bg-pink-500/20 border-pink-400 text-pink-200'
                : 'bg-sky-500/20 border-sky-400 text-sky-200'
            }`}
          >
            {isGirl
              ? language === 'ckb'
                ? '🎀 کچێکی جوان'
                : '🎀 Baby Girl'
              : language === 'ckb'
              ? '👶 کوڕێکی قۆز'
              : '👶 Baby Boy'}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <DoctorBabyIllustration gender={info.gender} />

          {/* Doctor Announcement Bubble */}
          <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-3.5 text-center space-y-1.5">
            <div className="text-sm sm:text-base font-extrabold text-white flex items-center justify-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                {language === 'ckb'
                  ? isGirl
                    ? 'پیرۆزە! منداڵەکەتان کچە!'
                    : 'پیرۆزە! منداڵەکەتان کوڕە!'
                  : isGirl
                  ? 'Congratulations! It is a Baby Girl!'
                  : 'Congratulations! It is a Baby Boy!'}
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {language === 'ckb'
                ? `دکتۆر منداڵە تازەلەدایکبووەکەی خستە ناو باوەشت. ${info.motherNameCkb} زۆر باشە و دڵخۆشە! ناوێکی جوان بۆ منداڵەکەتان بنێن — ڕۆژ بە ڕۆژ گەورە دەبێت.`
                : `The doctor gently placed your newborn in your arms. ${info.motherNameEn} is doing wonderfully! Choose a name for your child — they will grow day by day.`}
            </p>
          </div>

          {/* Quick Kurdish Name Chips */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-300">
              {language === 'ckb' ? 'ناوێک بۆ منداڵەکە هەڵبژێرە یان بنووسە:' : 'Pick or type a name for your baby:'}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {presets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setBabyName(preset)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                    babyName === preset
                      ? isGirl
                        ? 'bg-pink-500 border-pink-300 text-slate-950'
                        : 'bg-sky-400 border-sky-200 text-slate-950'
                      : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            <input
              type="text"
              dir="auto"
              value={babyName}
              onChange={(e) => setBabyName(e.target.value.slice(0, 24))}
              onKeyDown={(e) => e.stopPropagation()}
              placeholder={language === 'ckb' ? 'ناوی منداڵ بنووسە...' : 'Enter baby name...'}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm font-bold placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
            />
          </div>

          {/* Confirm & Take Baby Home */}
          <button
            type="submit"
            className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 active:scale-[0.99] transition-transform min-h-[48px]"
          >
            <Home className="w-4 h-4 shrink-0" />
            <Baby className="w-4 h-4 shrink-0" />
            <span>
              {language === 'ckb'
                ? `ناونان (${babyName.trim() || presets[0]}) و بردنەوە بۆ ماڵەوە`
                : `Name "${babyName.trim() || presets[0]}" & Welcome Home`}
            </span>
            <Heart className="w-4 h-4 fill-rose-600 text-rose-600 shrink-0" />
          </button>
        </form>
      </div>
    </div>
  );
}

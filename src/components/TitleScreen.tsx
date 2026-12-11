import { useState } from 'react';
import { FolderOpen, MapPin, Play, Settings, User } from 'lucide-react';
import {
  getKurdistanCity,
  KURDISTAN_CITIES,
  KurdistanCityId,
  Language,
  SaveSlotData,
  TEXT,
} from '../game/types';

interface TitleScreenProps {
  language: Language;
  playerName: string;
  selectedCity: KurdistanCityId;
  latestSave: SaveSlotData | null;
  onSelectCity: (cityId: KurdistanCityId) => void;
  onStartNew: (chosenName: string, chosenCity: KurdistanCityId) => void;
  onContinue: (save: SaveSlotData) => void;
  onOpenLoad: () => void;
  onOpenSettings: () => void;
}

export function TitleScreen({
  language,
  playerName,
  selectedCity,
  latestSave,
  onSelectCity,
  onStartNew,
  onContinue,
  onOpenLoad,
  onOpenSettings,
}: TitleScreenProps) {
  const t = TEXT[language];
  const activeCity = getKurdistanCity(selectedCity);
  const [nameInput, setNameInput] = useState(playerName);
  const [cityPickedThisSession, setCityPickedThisSession] = useState(false);
  const [askModalOpen, setAskModalOpen] = useState(false);

  const cityTitleEn = activeCity.id === 'kirkuk' ? 'KARKUK' : activeCity.nameEn.toUpperCase();

  const handleCityClick = (cityId: KurdistanCityId) => {
    setCityPickedThisSession(true);
    onSelectCity(cityId);
  };

  const handleStartClick = () => {
    const trimmed = nameInput.trim();
    if (!trimmed || !cityPickedThisSession) {
      setAskModalOpen(true);
      return;
    }
    onStartNew(trimmed, selectedCity);
  };

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-8 bg-gradient-to-b from-slate-950/75 via-slate-950/35 to-slate-950/85 pointer-events-auto overflow-y-auto">
      {/* Top Row: Minimal Settings trigger */}
      <div className="flex items-center justify-end shrink-0">
        <button
          onClick={onOpenSettings}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700 text-slate-100 hover:bg-slate-800 transition-colors text-sm font-semibold min-h-[44px] whitespace-nowrap shrink-0"
        >
          <Settings className="w-4 h-4 text-amber-400" />
          <span>{t.settings}</span>
        </button>
      </div>

      {/* Main Hero + Kurdistan City Selection Menu */}
      <div className="max-w-2xl my-auto py-3">
        <svg
          viewBox="0 0 640 165"
          className="w-full max-w-[500px] h-auto drop-shadow-[0_10px_24px_rgba(0,0,0,0.65)]"
          aria-label={`Kurdish theft auto ${cityTitleEn}`}
        >
          <defs>
            <linearGradient id="karkukGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="55%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#ef4444" />
            </linearGradient>
          </defs>
          <rect x="4" y="8" width="235" height="28" rx="6" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />
          <text x="121" y="27" textAnchor="middle" fill="#fde047" fontSize="13" fontWeight="700" fontFamily="Chakra Petch, sans-serif">
            OPEN WORLD · KURDISTAN
          </text>
          <text
            x="4"
            y="86"
            fill="url(#karkukGold)"
            fontSize="44"
            fontWeight="800"
            fontFamily="Chakra Petch, sans-serif"
            letterSpacing="1.5"
          >
            KURDISH THEFT AUTO
          </text>
          <text
            x="6"
            y="144"
            fill="#f8fafc"
            fontSize="48"
            fontWeight="800"
            fontFamily="Chakra Petch, sans-serif"
            letterSpacing="4"
          >
            {cityTitleEn}
          </text>
        </svg>

        {/* Kurdistan City Selector Menu — prominent right upon entering the game */}
        <div className="mt-4 bg-slate-900/92 border border-slate-700/90 rounded-2xl p-4 shadow-xl">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-sm sm:text-base">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>
                {language === 'ckb'
                  ? 'کامە شاری کوردستان هەڵدەبژێریت؟'
                  : 'Which city of Kurdistan do you want to explore?'}
              </span>
            </div>
            <span className="text-xs text-slate-400 whitespace-nowrap shrink-0">
              {language === 'ckb' ? activeCity.nameCkb : activeCity.nameEn}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {KURDISTAN_CITIES.map((city) => {
              const isSelected = selectedCity === city.id;
              return (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => handleCityClick(city.id)}
                  className={`flex flex-col items-start justify-between p-2.5 rounded-xl border text-start transition-transform active:scale-95 min-h-[68px] ${
                    isSelected
                      ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md'
                      : 'bg-slate-950/90 text-slate-100 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <span className="font-bold text-sm whitespace-nowrap">
                    {language === 'ckb' ? city.nameCkb : city.nameEn}
                  </span>
                  <span
                    className={`text-[11px] leading-tight mt-1 line-clamp-2 ${
                      isSelected ? 'text-slate-900 font-medium' : 'text-slate-400'
                    }`}
                  >
                    {language === 'ckb' ? city.landmark1Ckb : city.landmark1En}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-2.5 text-xs text-slate-300">
            {language === 'ckb' ? activeCity.taglineCkb : activeCity.taglineEn}
          </p>
        </div>

        {/* Player Name Input */}
        <div className="mt-3.5 max-w-md bg-slate-900/90 border border-slate-700 rounded-2xl p-3.5 shadow-lg">
          <label
            htmlFor="player-name-input"
            className="flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-300 mb-2"
          >
            <User className="w-4 h-4 shrink-0" />
            <span>
              {language === 'ckb'
                ? 'ناوت چییە؟ (لە تەلەفۆنی ئەرکەکاندا بەم ناوە بانگ دەکرێیت)'
                : 'What is your name? (Used in mission phone calls)'}
            </span>
          </label>
          <input
            id="player-name-input"
            type="text"
            maxLength={24}
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder={language === 'ckb' ? 'ناوی خۆت بنووسە...' : 'Enter your name...'}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none text-white text-sm font-semibold placeholder:text-slate-500"
          />
        </div>

        {/* Primary Action Cluster */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {latestSave ? (
            <button
              onClick={() => onContinue(latestSave)}
              className="flex items-center gap-2.5 px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-base shadow-lg transition-transform active:scale-95 min-h-[48px] whitespace-nowrap shrink-0"
            >
              <Play className="w-5 h-5 fill-slate-950" />
              <span>{t.continueGame}</span>
              <span className="text-xs font-display bg-slate-950/15 px-2 py-0.5 rounded-md tabular-nums">
                ${latestSave.cash}
              </span>
            </button>
          ) : null}

          <button
            onClick={handleStartClick}
            className={`flex items-center gap-2.5 px-6 py-3 rounded-xl font-bold text-base shadow-lg transition-transform active:scale-95 min-h-[48px] whitespace-nowrap shrink-0 ${
              latestSave
                ? 'bg-slate-900/95 hover:bg-slate-800 text-white border border-slate-700'
                : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
            }`}
          >
            <Play className={`w-5 h-5 ${latestSave ? 'fill-white' : 'fill-slate-950'}`} />
            <span>{t.startNew}</span>
          </button>

          <button
            onClick={onOpenLoad}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-100 border border-slate-700 font-semibold text-sm min-h-[48px] whitespace-nowrap shrink-0"
          >
            <FolderOpen className="w-4 h-4 text-sky-400" />
            <span>{t.loadGame}</span>
          </button>
        </div>
      </div>

      {/* Bottom single flat control hint */}
      <div className="text-xs sm:text-sm text-slate-300 border-t border-white/10 pt-3 shrink-0">
        {t.controlsHint}
      </div>

      {/* Interactive City + Name Confirmation Modal when pressing Start without picking */}
      {askModalOpen ? (
        <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/80">
          <div className="w-full max-w-md bg-slate-900 border-2 border-amber-400 rounded-2xl shadow-2xl p-5 space-y-4">
            <div className="flex items-center gap-2.5 text-amber-300 font-bold text-lg">
              <MapPin className="w-5 h-5 shrink-0" />
              <span>
                {language === 'ckb' ? 'کامە شاری کوردستان؟' : 'Which city of Kurdistan?'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {KURDISTAN_CITIES.map((city) => {
                const active = selectedCity === city.id;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => handleCityClick(city.id)}
                    className={`px-3 py-2.5 rounded-xl border text-start transition-colors min-h-[44px] ${
                      active
                        ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold'
                        : 'bg-slate-950 text-slate-200 border-slate-700 hover:border-slate-500 font-semibold'
                    }`}
                  >
                    <div className="text-sm whitespace-nowrap">
                      {language === 'ckb' ? city.nameCkb : city.nameEn}
                    </div>
                    <div className={`text-[11px] truncate ${active ? 'text-slate-900' : 'text-slate-400'}`}>
                      {language === 'ckb' ? city.landmark1Ckb : city.landmark1En}
                    </div>
                  </button>
                );
              })}
            </div>

            <div>
              <label htmlFor="modal-name-input" className="block text-xs font-bold text-slate-300 mb-1.5">
                {language === 'ckb' ? 'ناوت چییە؟' : 'What is your name?'}
              </label>
              <input
                id="modal-name-input"
                autoFocus
                type="text"
                maxLength={24}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    onStartNew(nameInput.trim() || (language === 'ckb' ? 'ئارێز' : 'Arez'), selectedCity);
                  }
                }}
                placeholder={language === 'ckb' ? 'ناوی خۆت بنووسە...' : 'Enter your name...'}
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none text-white text-sm font-bold"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setAskModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold min-h-[40px]"
              >
                {t.close}
              </button>
              <button
                onClick={() => {
                  setCityPickedThisSession(true);
                  onStartNew(nameInput.trim() || (language === 'ckb' ? 'ئارێز' : 'Arez'), selectedCity);
                }}
                className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold min-h-[40px]"
              >
                {language === 'ckb' ? `چوونە ناو ${activeCity.nameCkb}` : `Enter ${activeCity.nameEn}`}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

import { useState } from 'react';
import {
  Ambulance,
  Armchair,
  Baby,
  BedDouble,
  CheckCircle2,
  Coffee,
  DoorOpen,
  Footprints,
  Heart,
  Home,
  MapPin,
  Music2,
  Save,
  Scissors,
  ShieldCheck,
  Shirt,
  X,
} from 'lucide-react';
import { BabyInfo, CITY_HOUSES, getKurdistanCity, KurdistanCityId, Language, SpouseInfo, TEXT } from '../game/types';

interface HouseModalProps {
  language: Language;
  cityId: KurdistanCityId;
  cash: number;
  ownedHouses: string[];
  focusedHouseId: string | null;
  onClose: () => void;
  onBuyHouse: (houseId: string) => void;
  onEnterHouse: (houseId: string) => void;
  onSetGpsToHouse: (x: number, z: number) => void;
}

export function HouseModal({
  language,
  cityId,
  cash,
  ownedHouses,
  focusedHouseId,
  onClose,
  onBuyHouse,
  onEnterHouse,
  onSetGpsToHouse,
}: HouseModalProps) {
  const t = TEXT[language];
  const cityDef = getKurdistanCity(cityId);
  const [filter, setFilter] = useState<'all' | 'forsale' | 'owned'>('all');

  const visibleHouses = CITY_HOUSES.filter((house) => {
    const isOwned = ownedHouses.includes(house.id);
    if (filter === 'owned') return isOwned;
    if (filter === 'forsale') return !isOwned;
    return true;
  });

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/75 pointer-events-auto">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <Home className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-white">
              {t.housesShop}{' '}
              <span className="text-xs font-bold text-amber-300">({CITY_HOUSES.length})</span>
            </h2>
            <span className="font-display font-bold text-emerald-400 text-base tabular-nums">
              {cash.toLocaleString()} {language === 'ckb' ? 'دینار' : 'IQD'}
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Bar */}
        <div className="flex items-center gap-2 px-5 py-2.5 bg-slate-950/70 border-b border-slate-800">
          {(
            [
              { id: 'all', ckb: `هەمووی (${CITY_HOUSES.length})`, en: `All (${CITY_HOUSES.length})` },
              {
                id: 'forsale',
                ckb: `بۆ فرۆشتن (${CITY_HOUSES.length - ownedHouses.length})`,
                en: `For Sale (${CITY_HOUSES.length - ownedHouses.length})`,
              },
              { id: 'owned', ckb: `موڵکی خۆت (${ownedHouses.length})`, en: `Owned (${ownedHouses.length})` },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap ${
                filter === f.id ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {language === 'ckb' ? f.ckb : f.en}
            </button>
          ))}
        </div>

        <div className="p-5 overflow-y-auto space-y-3">
          {visibleHouses.map((house) => {
            const isOwned = ownedHouses.includes(house.id);
            const isFocused = focusedHouseId === house.id;
            const localized = cityDef.houseNames[house.id];
            return (
              <div
                key={house.id}
                className={`p-4 rounded-2xl bg-slate-950 border transition-colors ${
                  isFocused ? 'border-amber-400' : isOwned ? 'border-emerald-500/60' : 'border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 font-bold text-base text-white">
                      <span>{language === 'ckb' ? localized?.nameCkb ?? house.nameCkb : localized?.nameEn ?? house.nameEn}</span>
                      {isOwned ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : null}
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {language === 'ckb' ? localized?.descCkb ?? house.descCkb : localized?.descEn ?? house.descEn}
                    </p>
                  </div>
                  <span className="font-display font-bold text-sm text-amber-400 shrink-0">
                    {isOwned ? t.owned : `${house.price} ${language === 'ckb' ? 'دینار' : 'IQD'}`}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 mt-3 pt-3 border-t border-slate-800/80">
                  <button
                    onClick={() => {
                      onSetGpsToHouse(house.doorX, house.doorZ);
                      onClose();
                    }}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-bold flex items-center gap-1.5 min-h-[38px]"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{language === 'ckb' ? 'نیشانەی GPS' : 'Set GPS'}</span>
                  </button>

                  {isOwned ? (
                    <button
                      onClick={() => {
                        onEnterHouse(house.id);
                        onClose();
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 min-h-[38px]"
                    >
                      <DoorOpen className="w-4 h-4" />
                      <span>{language === 'ckb' ? 'چوونە ژوورەوە و خۆحەشاردان' : 'Enter & Hide'}</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => onBuyHouse(house.id)}
                      className={`px-4 py-2 rounded-xl text-xs font-extrabold min-h-[38px] ${
                        cash >= house.price
                          ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                          : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {t.buy} {house.price} {language === 'ckb' ? 'دینار' : 'IQD'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface SafehouseOverlayProps {
  language: Language;
  houseId: string;
  wantedStars: number;
  stealthProgress: number;
  playerSpouse?: SpouseInfo | null;
  gameDay?: number;
  hairGrowthDays?: number;
  spouseFollowMode?: 'follow' | 'home';
  childFollowMode?: 'follow' | 'home';
  teaServiceActive?: boolean;
  familyBaby?: BabyInfo | null;
  ambulanceLaborActive?: boolean;
  isDancingShayi?: boolean;
  isSleeping?: boolean;
  onToggleSpouseFollow?: (mode: 'follow' | 'home') => void;
  onToggleChildFollow?: (mode: 'follow' | 'home') => void;
  onAskSpouseTea?: () => void;
  onCallAmbulance?: () => void;
  onToggleShayi?: () => void;
  onRest: () => void;
  onOpenWardrobe: () => void;
  onOpenSave: () => void;
  onExit: () => void;
}

export function SafehouseOverlay({
  language,
  houseId,
  wantedStars,
  stealthProgress,
  playerSpouse,
  gameDay = 1,
  hairGrowthDays = 0,
  spouseFollowMode = 'follow',
  childFollowMode = 'follow',
  teaServiceActive = false,
  familyBaby,
  ambulanceLaborActive,
  isDancingShayi,
  isSleeping,
  onToggleSpouseFollow,
  onToggleChildFollow,
  onAskSpouseTea,
  onCallAmbulance,
  onToggleShayi,
  onRest,
  onOpenWardrobe,
  onOpenSave,
  onExit,
}: SafehouseOverlayProps) {
  const house = CITY_HOUSES.find((h) => h.id === houseId);

  if (isSleeping) {
    return (
      <div className="fixed inset-x-0 top-20 z-20 flex justify-center px-3 pointer-events-none">
        <div className="px-5 py-2.5 rounded-2xl bg-slate-950/95 border border-rose-400/60 shadow-2xl flex items-center gap-2.5 text-rose-100 text-xs sm:text-sm font-bold">
          <BedDouble className="w-4 h-4 text-amber-300 animate-pulse" />
          <span>
            {playerSpouse
              ? language === 'ckb'
                ? `لەگەڵ ${playerSpouse.nameCkb} پێکەوە دەخەون... 🌙`
                : `Sleeping together with ${playerSpouse.nameEn}... 🌙`
              : language === 'ckb'
              ? 'خەوتن و پشوودان... 🌙'
              : 'Sleeping & resting... 🌙'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-x-0 top-24 z-20 flex justify-center px-3 pointer-events-none">
      <div className="pointer-events-auto w-full max-w-md bg-slate-900/90 border border-emerald-500/75 rounded-2xl shadow-xl p-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-xs sm:text-sm text-white">
                {language === 'ckb' ? house?.nameCkb : house?.nameEn}
              </div>
              <div className="text-[11px] text-emerald-300">
                {wantedStars > 0
                  ? language === 'ckb'
                    ? 'لە ناو ماڵەکەت خۆت حەشارداوە — پۆلیس ناتدۆزێتەوە'
                    : 'Inside Safehouse — Police cannot reach you'
                  : playerSpouse
                  ? language === 'ckb'
                    ? `هاوسەرەکەت (${playerSpouse.nameCkb}) لە ژوورەوە لەگەڵتە`
                    : `${playerSpouse.nameEn} is relaxing inside with you`
                  : language === 'ckb'
                  ? 'لە ناو ژوورەکەتدایت · بە کامێرا و جۆیستیک بگەڕێ'
                  : 'Inside your home · Walk & look around freely'}
              </div>
            </div>
          </div>
          <button
            onClick={onExit}
            className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold flex items-center gap-1.5 min-h-[36px] shrink-0"
          >
            <DoorOpen className="w-3.5 h-3.5" />
            <span>{language === 'ckb' ? 'چوونە دەرەوە' : 'Exit'}</span>
          </button>
        </div>

        {playerSpouse ? (
          <div className="space-y-1.5 px-2.5 py-2 rounded-xl bg-rose-950/50 border border-rose-500/30 text-[11px] text-rose-200">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <Heart className="w-3 h-3 text-rose-400 fill-rose-400 shrink-0" />
                <span className="truncate font-bold">
                  {language === 'ckb'
                    ? `${playerSpouse.nameCkb} · ڕۆژی ${gameDay}`
                    : `${playerSpouse.nameEn} · Day ${gameDay}`}
                </span>
              </div>
              {playerSpouse.isPregnant ? (
                <span
                  className={`px-2 py-0.5 rounded border text-[10px] font-extrabold shrink-0 ${
                    playerSpouse.laborReady
                      ? 'bg-rose-500/30 border-rose-300 text-white animate-pulse'
                      : 'bg-pink-500/25 border-pink-400/50 text-pink-100'
                  }`}
                >
                  {playerSpouse.laborReady
                    ? language === 'ckb'
                      ? '🚨 کاتی منداڵبوونە!'
                      : '🚨 Labor Ready!'
                    : language === 'ckb'
                    ? `دووگیانە 🤰 (${playerSpouse.pregnancyDays ?? 1}/3)`
                    : `Pregnant 🤰 (${playerSpouse.pregnancyDays ?? 1}/3)`}
                </span>
              ) : null}
            </div>

            {onToggleSpouseFollow ? (
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => onToggleSpouseFollow('follow')}
                  className={`py-1.5 px-2 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 border ${
                    spouseFollowMode === 'follow'
                      ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                      : 'bg-slate-900/80 text-slate-200 border-slate-700 hover:bg-slate-800'
                  }`}
                >
                  <Footprints className="w-3 h-3 shrink-0" />
                  <span className="truncate">{language === 'ckb' ? 'لەگەڵم وەرە دەرەوە' : 'Follow Outside'}</span>
                </button>
                <button
                  onClick={() => onToggleSpouseFollow('home')}
                  className={`py-1.5 px-2 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 border ${
                    spouseFollowMode === 'home'
                      ? 'bg-amber-400 text-slate-950 border-amber-200'
                      : 'bg-slate-900/80 text-slate-200 border-slate-700 hover:bg-slate-800'
                  }`}
                >
                  <Armchair className="w-3 h-3 shrink-0" />
                  <span className="truncate">{language === 'ckb' ? 'لە ماڵ دابنیشە' : 'Stay & Sit Home'}</span>
                </button>
              </div>
            ) : null}

            {onAskSpouseTea ? (
              <button
                onClick={onAskSpouseTea}
                disabled={teaServiceActive}
                className="w-full py-1.5 px-2.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-100 text-[11px] font-bold flex items-center justify-center gap-1.5 disabled:opacity-70"
              >
                <Coffee className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>
                  {teaServiceActive
                    ? language === 'ckb'
                      ? 'خەریکە چا گەرم دەکاتەوە... ☕'
                      : 'Preparing hot tea... ☕'
                    : language === 'ckb'
                    ? '☕ داوای چای گەرم لە هاوسەرەکەت بکە'
                    : '☕ Ask Wife for Hot Kurdish Tea'}
                </span>
              </button>
            ) : null}

            {playerSpouse.isPregnant && onCallAmbulance ? (
              <button
                onClick={onCallAmbulance}
                disabled={Boolean(ambulanceLaborActive)}
                className={`w-full py-1.5 px-2.5 rounded-lg text-[11px] font-extrabold flex items-center justify-center gap-1.5 ${
                  playerSpouse.laborReady
                    ? 'bg-rose-600 hover:bg-rose-500 text-white animate-pulse shadow-lg'
                    : 'bg-sky-500/25 hover:bg-sky-500/40 border border-sky-400/50 text-sky-100'
                }`}
              >
                <Ambulance className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {ambulanceLaborActive
                    ? language === 'ckb'
                      ? 'ئەنبوڵانس بەڕێوەیە...'
                      : 'Ambulance Dispatched...'
                    : language === 'ckb'
                    ? '🚑 بانگکردنی ئەنبوڵانس (١٢٢) بۆ منداڵبوون'
                    : '🚑 Call Ambulance (122) for Delivery'}
                </span>
              </button>
            ) : null}
          </div>
        ) : null}

        {familyBaby ? (
          <div className="space-y-1.5 px-2.5 py-2 rounded-lg bg-sky-950/50 border border-sky-400/40 text-[11px] text-sky-100">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-bold truncate">
                <Baby className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>
                  {familyBaby.name} ·{' '}
                  {familyBaby.gender === 'girl'
                    ? language === 'ckb'
                      ? 'کچ'
                      : 'Girl'
                    : language === 'ckb'
                    ? 'کوڕ'
                    : 'Boy'}
                </span>
              </span>
              <span className="text-[10px] font-bold text-amber-300 shrink-0">
                {language === 'ckb'
                  ? `${familyBaby.ageDays} ڕۆژ · ${
                      familyBaby.stage === 'newborn'
                        ? 'ساوا'
                        : familyBaby.stage === 'infant'
                        ? 'کۆرپە'
                        : familyBaby.stage === 'toddler'
                        ? 'پێگرتوو'
                        : 'گەورەبوو'
                    }`
                  : `${familyBaby.ageDays}d · ${familyBaby.stage}`}
              </span>
            </div>
            {onToggleChildFollow ? (
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => onToggleChildFollow('follow')}
                  className={`py-1 px-2 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 border ${
                    childFollowMode === 'follow'
                      ? 'bg-sky-400 text-slate-950 border-sky-200'
                      : 'bg-slate-900/80 text-slate-200 border-slate-700 hover:bg-slate-800'
                  }`}
                >
                  <Footprints className="w-3 h-3 shrink-0" />
                  <span className="truncate">{language === 'ckb' ? 'منداڵ لەگەڵم بێتە دەرەوە' : 'Take Child Outside'}</span>
                </button>
                <button
                  onClick={() => onToggleChildFollow('home')}
                  className={`py-1 px-2 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 border ${
                    childFollowMode === 'home'
                      ? 'bg-amber-400 text-slate-950 border-amber-200'
                      : 'bg-slate-900/80 text-slate-200 border-slate-700 hover:bg-slate-800'
                  }`}
                >
                  <Home className="w-3 h-3 shrink-0" />
                  <span className="truncate">{language === 'ckb' ? 'لە ماڵەوە بمێنێتەوە' : 'Keep Child Home'}</span>
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        {hairGrowthDays > 0 ? (
          <div className="flex items-center justify-between gap-2 px-2.5 py-1 rounded-lg bg-cyan-950/45 border border-cyan-500/35 text-[10px] font-bold text-cyan-200">
            <span className="flex items-center gap-1.5">
              <Scissors className="w-3 h-3 text-cyan-300 shrink-0" />
              <span>
                {language === 'ckb'
                  ? `قژ و ڕیش گەشەی کردووە (+${hairGrowthDays} ڕۆژ)`
                  : `Hair & Beard Growth (+${hairGrowthDays} days)`}
              </span>
            </span>
            <span className="text-cyan-300/90">
              {language === 'ckb' ? 'سەرتاشخانە 💈' : 'Barbershop 💈'}
            </span>
          </div>
        ) : null}

        {wantedStars > 0 ? (
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-400 transition-all duration-100"
              style={{ width: `${Math.min(100, stealthProgress * 100)}%` }}
            />
          </div>
        ) : null}

        <div className="grid grid-cols-4 gap-1.5">
          <button
            onClick={onRest}
            className="py-1.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-[11px] font-bold flex items-center justify-center gap-1"
          >
            <BedDouble className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {playerSpouse
                ? language === 'ckb'
                  ? 'خەوتن پێکەوە'
                  : 'Sleep Together'
                : language === 'ckb'
                ? 'پشوودان'
                : 'Sleep'}
            </span>
          </button>
          <button
            onClick={onOpenWardrobe}
            className="py-1.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-pink-300 text-[11px] font-bold flex items-center justify-center gap-1"
          >
            <Shirt className="w-3.5 h-3.5" />
            <span>{language === 'ckb' ? 'جل گۆڕین' : 'Wardrobe'}</span>
          </button>
          <button
            onClick={onToggleShayi}
            className={`py-1.5 px-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 ${
              isDancingShayi
                ? 'bg-amber-400 text-slate-950'
                : 'bg-slate-800 hover:bg-slate-700 text-amber-300'
            }`}
          >
            <Music2 className="w-3.5 h-3.5" />
            <span>{language === 'ckb' ? 'شایی' : 'Shayi'}</span>
          </button>
          <button
            onClick={onOpenSave}
            className="py-1.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 text-[11px] font-bold flex items-center justify-center gap-1"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{language === 'ckb' ? 'پاشەکەوت' : 'Save'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

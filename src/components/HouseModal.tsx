import { BedDouble, CheckCircle2, DoorOpen, Heart, Home, MapPin, Music2, Save, ShieldCheck, Shirt, X } from 'lucide-react';
import { CITY_HOUSES, getKurdistanCity, KurdistanCityId, Language, SpouseInfo, TEXT } from '../game/types';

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

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/75 pointer-events-auto">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <Home className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-white">{t.housesShop}</h2>
            <span className="font-display font-bold text-emerald-400 text-base tabular-nums">
              ${cash}
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-3">
          {CITY_HOUSES.map((house) => {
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
                    {isOwned ? t.owned : `$${house.price}`}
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
                      {t.buy} ${house.price}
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
  isDancingShayi?: boolean;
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
  isDancingShayi,
  onToggleShayi,
  onRest,
  onOpenWardrobe,
  onOpenSave,
  onExit,
}: SafehouseOverlayProps) {
  const house = CITY_HOUSES.find((h) => h.id === houseId);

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
          <div className="flex items-center gap-1.5 text-[11px] text-rose-200 px-2 py-1 rounded-lg bg-rose-950/50 border border-rose-500/30">
            <Heart className="w-3 h-3 text-rose-400 fill-rose-400 shrink-0" />
            <span>
              {language === 'ckb'
                ? `${playerSpouse.nameCkb} · گرێبەستی مارەیی $${playerSpouse.marayiAmount}`
                : `${playerSpouse.nameEn} · Marayi $${playerSpouse.marayiAmount}`}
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
            <BedDouble className="w-3.5 h-3.5" />
            <span>{language === 'ckb' ? 'پشوودان' : 'Sleep'}</span>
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

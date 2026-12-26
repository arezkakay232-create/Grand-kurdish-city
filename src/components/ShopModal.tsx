import { useState } from 'react';
import {
  Car,
  Check,
  Coffee,
  Crosshair,
  Heart,
  Scissors,
  Shield,
  Shirt,
  Siren,
  Sparkles,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import {
  ActiveGadget,
  FoodDrinkItem,
  KurdistanCityId,
  Language,
  PlayerCustomization,
  ShopType,
  TEXT,
  VEHICLE_SPECS,
  VehicleType,
  getKurdistanCity,
} from '../game/types';

interface ShopModalProps {
  initialTab: ShopType;
  language: Language;
  cityId?: KurdistanCityId;
  cash: number;
  wantedStars?: number;
  customization: PlayerCustomization;
  ownedVehicles: VehicleType[];
  ownedGadgets: ActiveGadget[];
  activeGadget: ActiveGadget;
  onClose: () => void;
  onSaveCustom: (next: PlayerCustomization, cost: number) => void;
  onApplyHaircut: (patch: Partial<PlayerCustomization>, cost: number) => void;
  onBuySpawnVehicle: (type: VehicleType, color: string) => void;
  onBuyGadget: (gadget: ActiveGadget, price: number) => void;
  onBuyDrink: () => void;
  onBuyTea: (item: FoodDrinkItem) => void;
  onPoliceAction?: (action: 'patrol' | 'calm' | 'clear') => boolean;
}

const SHIRT_COLORS = ['#334155', '#475569', '#4d5e3c', '#78634a', '#1e3a5f', '#ef4444', '#f8fafc'];
const PANTS_COLORS = ['#475569', '#334155', '#1e293b', '#4d5e3c', '#78350f', '#0f766e'];
const SASH_COLORS = ['#dc2626', '#f59e0b', '#16a34a', '#0284c7', '#be185d', '#f8fafc'];
const SKIN_COLORS = ['#ffdbac', '#f1c27d', '#e0ac69', '#8d5524'];
const HAIR_COLORS = ['#111827', '#1f2937', '#451a03', '#78350f', '#b45309', '#be185d', '#9333ea', '#94a3b8'];
const LIPSTICK_COLORS = ['none', '#e11d48', '#be123c', '#db2777', '#f43f5e', '#9f1239', '#fb7185'];
const EYESHADOW_COLORS = ['none', '#a855f7', '#ec4899', '#0ea5e9', '#d97706', '#10b981', '#475569'];
const BLUSH_COLORS = ['none', '#fda4af', '#f472b6', '#fb923c', '#e11d48'];
const CAR_COLORS = ['#ef4444', '#3b82f6', '#10b981', '#facc15', '#a855f7', '#f97316', '#f8fafc', '#1e293b'];

export function ShopModal({
  initialTab,
  language,
  cityId,
  cash,
  wantedStars = 0,
  customization,
  ownedVehicles,
  ownedGadgets,
  activeGadget,
  onClose,
  onSaveCustom,
  onApplyHaircut,
  onBuySpawnVehicle,
  onBuyGadget,
  onBuyDrink,
  onBuyTea,
  onPoliceAction,
}: ShopModalProps) {
  const t = TEXT[language];
  const cityDef = getKurdistanCity(cityId);
  const teahouseTitle = language === 'ckb' ? cityDef.teahouseCkb : cityDef.teahouseEn;
  const [tab, setTab] = useState<ShopType>(initialTab);
  const [draft, setDraft] = useState<PlayerCustomization>({ ...customization });
  const [carColor, setCarColor] = useState<string>('#ef4444');

  const updateDraft = (patch: Partial<PlayerCustomization>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    onSaveCustom(next, 0);
  };

  const weapons: Array<{ id: ActiveGadget; nameCkb: string; nameEn: string; descCkb: string; descEn: string; price: number }> = [
    {
      id: 'pistol',
      nameCkb: 'دەمانچەی 9mm',
      nameEn: 'City Pistol 9mm',
      descCkb: 'دەمانچەیەکی سووک و خێرا بۆ تەقەکردن',
      descEn: 'Reliable semi-auto pistol with fast draw',
      price: 300,
    },
    {
      id: 'smg',
      nameCkb: 'ڕەشاشی سووک (SMG)',
      nameEn: 'Compact SMG',
      descCkb: 'تەقەی دوانە و خێرا بۆ کاتی ئاڵۆزی',
      descEn: 'Rapid twin-shot submachine blaster',
      price: 750,
    },
    {
      id: 'shotgun',
      nameCkb: 'تاپڕی قورس (Shotgun)',
      nameEn: 'Heavy Shotgun',
      descCkb: 'تەقەی فراوانی ٥ گولـلەیی بە هێزی زۆر',
      descEn: '5-pellet wide spread heavy blast',
      price: 1100,
    },
  ];

  const gadgets: Array<{ id: ActiveGadget; nameCkb: string; nameEn: string; descCkb: string; descEn: string; price: number }> = [
    {
      id: 'blaster',
      nameCkb: 'تفەنگی تۆپی یاری',
      nameEn: 'Toy Impulse Blaster',
      descCkb: 'تۆپێکی وزە بهاوێژە بۆ خۆشی و جوڵاندنی خەڵک',
      descEn: 'Launch bouncing impulse orbs around the city',
      price: 250,
    },
    {
      id: 'basketball',
      nameCkb: 'تۆپی باسکە',
      nameEn: 'Pro Basketball',
      descCkb: 'لە هەموو شوێنێک تۆپ بهاوێژە و لە پارک گۆڵ بکە',
      descEn: 'Shoot hoops anywhere or at the Park Court',
      price: 0,
    },
    {
      id: 'boost',
      nameCkb: 'پێڵاوی خێرا و بازدان',
      nameEn: 'Super Jump Sneakers',
      descCkb: 'بازدانی زۆر بەرز و وزەی زیادە لەسەر باڵەخانەکان',
      descEn: 'Mega jump power for rooftops and stunts',
      price: 400,
    },
  ];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/75 pointer-events-auto">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-white">
              {tab === 'clothes'
                ? t.clothesShop
                : tab === 'barber'
                ? t.barberShop
                : tab === 'salon'
                ? t.salonShop
                : tab === 'police_station'
                ? t.policeStation
                : tab === 'garage'
                ? t.garageShop
                : tab === 'weapons'
                ? t.weaponsShop
                : tab === 'teahouse'
                ? teahouseTitle
                : t.gadgetsShop}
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

        {/* Category Tabs */}
        <div className="flex items-center gap-2 px-5 py-3 bg-slate-950/60 border-b border-slate-800 overflow-x-auto">
          <button
            onClick={() => setTab('salon')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap ${
              tab === 'salon' ? 'bg-pink-500 text-white' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>{t.salonShop}</span>
          </button>
          <button
            onClick={() => setTab('police_station')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap ${
              tab === 'police_station' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>{t.policeStation}</span>
          </button>
          <button
            onClick={() => setTab('barber')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap ${
              tab === 'barber' ? 'bg-sky-500 text-slate-950' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <Scissors className="w-4 h-4" />
            <span>{t.barberShop}</span>
          </button>
          <button
            onClick={() => setTab('teahouse')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap ${
              tab === 'teahouse' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <Coffee className="w-4 h-4" />
            <span>{teahouseTitle}</span>
          </button>
          <button
            onClick={() => setTab('clothes')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap ${
              tab === 'clothes' ? 'bg-rose-500 text-white' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <Shirt className="w-4 h-4" />
            <span>{t.clothesShop}</span>
          </button>
          <button
            onClick={() => setTab('weapons')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap ${
              tab === 'weapons' ? 'bg-red-500 text-white' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <Crosshair className="w-4 h-4" />
            <span>{t.weaponsShop}</span>
          </button>
          <button
            onClick={() => setTab('garage')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap ${
              tab === 'garage' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <Car className="w-4 h-4" />
            <span>{t.garageShop}</span>
          </button>
          <button
            onClick={() => setTab('gadgets')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap ${
              tab === 'gadgets' ? 'bg-purple-500 text-white' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>{t.gadgetsShop}</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-5">
          {tab === 'salon' ? (
            <div className="space-y-4">
              {draft.gender !== 'girl' ? (
                <div className="p-3 rounded-xl bg-pink-950/50 border border-pink-500/50 flex items-center justify-between gap-3">
                  <span className="text-xs text-pink-100 font-semibold">
                    {language === 'ckb'
                      ? 'ئەم ساڵۆنە تایبەتە بە قژ و مەیکئەپی کچان — دەتەوێت بگۆڕیت بۆ کارەکتەری کچ؟'
                      : 'This beauty salon is styled for the Girl character — switch to Girl now?'}
                  </span>
                  <button
                    onClick={() =>
                      updateDraft({
                        gender: 'girl',
                        shirtColor: '#e11d48',
                        sashColor: '#fbbf24',
                        hairStyle: 'wavy',
                        beardStyle: 'none',
                        hatStyle: 'none',
                      })
                    }
                    className="px-3.5 py-2 rounded-xl bg-pink-500 hover:bg-pink-400 text-white text-xs font-extrabold whitespace-nowrap"
                  >
                    {language === 'ckb' ? 'گۆڕین بۆ کچ' : 'Switch to Girl'}
                  </button>
                </div>
              ) : null}

              <div>
                <div className="text-xs font-semibold text-pink-300 mb-2">
                  {language === 'ckb' ? 'ستایلی قژی کچان (Women Hairstyles)' : 'Girls Hairstyles'}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'wavy', ckb: 'قژی شەپۆلدار', en: 'Glam Waves' },
                      { id: 'braids', ckb: 'پرچی کوردی دوو لایە', en: 'Kurdish Braids' },
                      { id: 'bun', ckb: 'تۆپی سەر و زێڕ', en: 'Royal High Bun' },
                      { id: 'long', ckb: 'قژی درێژی ساف', en: 'Sleek Long' },
                      { id: 'classic', ckb: 'ستایلی کورتی رێک', en: 'Chic Classic' },
                    ] as const
                  ).map((h) => (
                    <button
                      key={h.id}
                      onClick={() => setDraft((prev) => ({ ...prev, hairStyle: h.id }))}
                      className={`px-3 py-2.5 rounded-xl text-xs font-bold min-h-[42px] ${
                        (draft.hairStyle ?? 'long') === h.id
                          ? 'bg-pink-500 text-white shadow'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                      }`}
                    >
                      {language === 'ckb' ? h.ckb : h.en}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-pink-300 mb-2">
                  {language === 'ckb' ? 'ڕەنگکردنی قژ (Hair Color)' : 'Hair Dye Shade'}
                </div>
                <div className="flex flex-wrap gap-2">
                  {HAIR_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setDraft((prev) => ({ ...prev, hairColor: c }))}
                      className={`w-10 h-10 rounded-xl border-2 ${
                        draft.hairColor === c ? 'border-pink-400 scale-105' : 'border-slate-700'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              {/* Makeup Section */}
              <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-pink-500/35 space-y-3">
                <div className="text-xs font-extrabold text-rose-300">
                  {language === 'ckb' ? 'مەیکئەپ و جوانکاری ڕووخسار (Makeup)' : 'Makeup Studio'}
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-slate-400 mb-1.5">
                    {language === 'ckb' ? 'سوراوی لێو (Lipstick)' : 'Lipstick'}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {LIPSTICK_COLORS.map((c) => {
                      const active = (draft.lipstickColor ?? 'none') === c;
                      return (
                        <button
                          key={c}
                          onClick={() => setDraft((prev) => ({ ...prev, lipstickColor: c }))}
                          className={`h-9 px-3 rounded-xl border-2 text-xs font-bold ${
                            active ? 'border-pink-400 scale-105' : 'border-slate-700'
                          } ${c === 'none' ? 'bg-slate-800 text-slate-200' : ''}`}
                          style={c === 'none' ? undefined : { backgroundColor: c }}
                        >
                          {c === 'none' ? (language === 'ckb' ? 'سروشتی' : 'Natural') : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-slate-400 mb-1.5">
                    {language === 'ckb' ? 'سێبەری چاو (Eyeshadow)' : 'Eyeshadow'}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {EYESHADOW_COLORS.map((c) => {
                      const active = (draft.eyeshadowColor ?? 'none') === c;
                      return (
                        <button
                          key={c}
                          onClick={() => setDraft((prev) => ({ ...prev, eyeshadowColor: c }))}
                          className={`h-9 px-3 rounded-xl border-2 text-xs font-bold ${
                            active ? 'border-pink-400 scale-105' : 'border-slate-700'
                          } ${c === 'none' ? 'bg-slate-800 text-slate-200' : ''}`}
                          style={c === 'none' ? undefined : { backgroundColor: c }}
                        >
                          {c === 'none' ? (language === 'ckb' ? 'بێ سێبەر' : 'Off') : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-slate-400 mb-1.5">
                    {language === 'ckb' ? 'سەرگۆنا / بڵاش (Blush)' : 'Cheek Blush'}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {BLUSH_COLORS.map((c) => {
                      const active = (draft.blushColor ?? 'none') === c;
                      return (
                        <button
                          key={c}
                          onClick={() => setDraft((prev) => ({ ...prev, blushColor: c }))}
                          className={`h-9 px-3 rounded-xl border-2 text-xs font-bold ${
                            active ? 'border-pink-400 scale-105' : 'border-slate-700'
                          } ${c === 'none' ? 'bg-slate-800 text-slate-200' : ''}`}
                          style={c === 'none' ? undefined : { backgroundColor: c }}
                        >
                          {c === 'none' ? (language === 'ckb' ? 'بێ بڵاش' : 'Off') : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-3">
                <div className="text-xs text-slate-400">
                  {language === 'ckb'
                    ? 'قژ و مەیکئەپەکە ڕاستەوخۆ لەسەر کارەکتەرەکەت دەردەکەوێت'
                    : 'Hair & full makeup apply live to your 3D character'}
                </div>
                <button
                  onClick={() =>
                    onApplyHaircut(
                      {
                        hairStyle: draft.hairStyle ?? 'wavy',
                        hairColor: draft.hairColor,
                        lipstickColor: draft.lipstickColor ?? 'none',
                        eyeshadowColor: draft.eyeshadowColor ?? 'none',
                        blushColor: draft.blushColor ?? 'none',
                        hatStyle: 'none',
                      },
                      40
                    )
                  }
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white font-extrabold text-xs sm:text-sm whitespace-nowrap flex items-center gap-2 min-h-[44px]"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{language === 'ckb' ? 'جوانکاری قژ و مەیکئەپ (40 دینار)' : 'Apply Hair & Makeup (40 IQD)'}</span>
                </button>
              </div>
            </div>
          ) : null}

          {tab === 'police_station' ? (
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-slate-950 border border-blue-500/40 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-blue-600/25 border border-blue-400/50 flex items-center justify-center text-blue-300 shrink-0">
                    <Shield className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-bold text-sm sm:text-base text-white">
                      {language === 'ckb' ? `بنکەی پۆلیسی ${cityDef.nameCkb}` : `${cityDef.nameEn} Central Police Station`}
                    </div>
                    <div className="text-xs text-slate-400">
                      {wantedStars > 0
                        ? language === 'ckb'
                          ? `${wantedStars} ئەستێرەی پۆلیست لەسەرە — دەتوانیت لێرە چارەسەری بکەیت`
                          : `Active Wanted Level: ${wantedStars} Star(s)`
                        : language === 'ckb'
                        ? 'دۆسیەکەت پاکە و دەوریەی پۆلیس ئامادەیە'
                        : 'Clean record — Police Patrol & Gear ready'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  onClick={() => onPoliceAction?.('clear')}
                  disabled={wantedStars <= 0}
                  className="flex items-center justify-between gap-2 p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-blue-400 disabled:opacity-50 text-start"
                >
                  <div>
                    <div className="font-bold text-xs sm:text-sm text-white">
                      {language === 'ckb' ? 'پاککردنەوەی سزای پۆلیس' : 'Settle Wanted Fine'}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {language === 'ckb' ? 'لابردنی هەموو ئەستێرەکان لە بنکە' : 'Clear all wanted stars inside precinct'}
                    </div>
                  </div>
                  <span className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-extrabold text-xs shrink-0">
                    100 {language === 'ckb' ? 'دینار' : 'IQD'}
                  </span>
                </button>

                <button
                  onClick={() => {
                    onPoliceAction?.('patrol');
                    onPoliceAction?.('calm');
                  }}
                  className="flex items-center justify-between gap-2 p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-blue-400 text-start"
                >
                  <div>
                    <div className="font-bold text-xs sm:text-sm text-white">
                      {language === 'ckb' ? 'بانگکردنی دەوریەی پۆلیس' : 'Dispatch Patrol Support'}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {language === 'ckb' ? 'ئۆتۆمبێلی پۆلیس و ئارامکردنەوەی شار' : 'Summon cruiser & calm city'}
                    </div>
                  </div>
                  <Siren className="w-5 h-5 text-blue-400 shrink-0" />
                </button>

                <button
                  onClick={() => onBuySpawnVehicle('police', '#1e293b')}
                  className="flex items-center justify-between gap-2 p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-400 text-start"
                >
                  <div>
                    <div className="font-bold text-xs sm:text-sm text-white">
                      {language === 'ckb' ? 'ئۆتۆمبێلی دەوریەی پۆلیس' : 'Police Cruiser'}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {ownedVehicles.includes('police')
                        ? language === 'ckb'
                          ? 'لە دەرەوەی بنکە ئامادەی دەبێت'
                          : 'Ready to spawn outside station'
                        : language === 'ckb'
                        ? 'کڕین و دەرکردن'
                        : 'Unlock & Drive'}
                    </div>
                  </div>
                  <span className="px-3 py-1.5 rounded-lg bg-cyan-500 text-slate-950 font-extrabold text-xs shrink-0">
                    {ownedVehicles.includes('police') ? t.spawnCar : `1,500 ${language === 'ckb' ? 'دینار' : 'IQD'}`}
                  </span>
                </button>

                <button
                  onClick={onBuyDrink}
                  className="flex items-center justify-between gap-2 p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-emerald-400 text-start"
                >
                  <div>
                    <div className="font-bold text-xs sm:text-sm text-white">
                      {language === 'ckb' ? 'کێڤلار و پڕکردنەوەی تەندروستی' : 'Tactical Armor & Health'}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {language === 'ckb' ? 'تەندروستی دەکاتەوە 100%' : 'Refills HP to 100%'}
                    </div>
                  </div>
                  <span className="px-3 py-1.5 rounded-lg bg-emerald-400 text-slate-950 font-extrabold text-xs shrink-0">
                    50 {language === 'ckb' ? 'دینار' : 'IQD'}
                  </span>
                </button>
              </div>
            </div>
          ) : null}

          {tab === 'barber' ? (
            <div className="space-y-4">
              <div>
                <div className="text-xs font-semibold text-slate-400 mb-2">
                  {language === 'ckb' ? 'ستایلی قژ (Hairstyle)' : 'Hairstyle'}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { id: 'classic', ckb: 'کلاسیکی رێک', en: 'Classic Cut' },
                      { id: 'fade', ckb: 'فەید مۆدێرن', en: 'High Fade' },
                      { id: 'spiky', ckb: 'قژی بەرز', en: 'Textured Spikes' },
                      { id: 'long', ckb: 'قژی درێژ', en: 'Long Style' },
                    ] as const
                  ).map((h) => (
                    <button
                      key={h.id}
                      onClick={() => setDraft((prev) => ({ ...prev, hairStyle: h.id }))}
                      className={`px-3 py-2.5 rounded-xl text-xs font-bold min-h-[44px] ${
                        (draft.hairStyle ?? 'classic') === h.id
                          ? 'bg-sky-500 text-slate-950'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                      }`}
                    >
                      {language === 'ckb' ? h.ckb : h.en}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-400 mb-2">
                  {language === 'ckb' ? 'ستایلی ڕیش و سمێڵ' : 'Beard & Grooming'}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'none', ckb: 'ساف (بێ ڕیش)', en: 'Clean Shaven' },
                      { id: 'stubble', ckb: 'ڕیشی کورت', en: 'Sharp Stubble' },
                      { id: 'full', ckb: 'ڕیشی پڕ', en: 'Full Beard' },
                    ] as const
                  ).map((b) => (
                    <button
                      key={b.id}
                      onClick={() => setDraft((prev) => ({ ...prev, beardStyle: b.id }))}
                      className={`px-3 py-2.5 rounded-xl text-xs font-bold min-h-[44px] ${
                        (draft.beardStyle ?? 'stubble') === b.id
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                      }`}
                    >
                      {language === 'ckb' ? b.ckb : b.en}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-400 mb-2">
                  {language === 'ckb' ? 'ڕەنگی قژ و ڕیش' : 'Hair & Beard Color'}
                </div>
                <div className="flex flex-wrap gap-2">
                  {HAIR_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setDraft((prev) => ({ ...prev, hairColor: c }))}
                      className={`w-10 h-10 rounded-xl border-2 ${
                        draft.hairColor === c ? 'border-sky-400 scale-105' : 'border-slate-700'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-3">
                <div className="text-xs text-slate-400">
                  {language === 'ckb'
                    ? 'بە ئەنیمەیشنی بڕینی قژ و دەنگی مقەست ستایلەکەت دێتە سەر کارەکتەرەکە'
                    : 'Watch your character style & admire the fresh cut with live snip effects'}
                </div>
                <button
                  onClick={() =>
                    onApplyHaircut(
                      {
                        hairStyle: draft.hairStyle ?? 'classic',
                        beardStyle: draft.beardStyle ?? 'stubble',
                        hairColor: draft.hairColor,
                      },
                      30
                    )
                  }
                  className="px-5 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs sm:text-sm whitespace-nowrap flex items-center gap-2 min-h-[44px]"
                >
                  <Scissors className="w-4 h-4" />
                  <span>{language === 'ckb' ? 'قژ بڕین و ستایل (30 دینار)' : 'Cut & Style (30 IQD)'}</span>
                </button>
              </div>
            </div>
          ) : null}

          {tab === 'weapons' ? (
            <div className="space-y-3">
              {weapons.map((w) => {
                const isOwned = ownedGadgets.includes(w.id);
                const isActive = activeGadget === w.id;
                return (
                  <div
                    key={w.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800"
                  >
                    <div className="flex items-center gap-3">
                      <Crosshair className="w-6 h-6 text-red-400 shrink-0" />
                      <div>
                        <div className="font-bold text-sm text-white">
                          {language === 'ckb' ? w.nameCkb : w.nameEn}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          {language === 'ckb' ? w.descCkb : w.descEn}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => onBuyGadget(w.id, w.price)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap min-h-[40px] ${
                        isActive
                          ? 'bg-emerald-500 text-slate-950'
                          : isOwned
                          ? 'bg-red-500 hover:bg-red-400 text-white'
                          : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                      }`}
                    >
                      {isActive ? '✓' : isOwned ? t.equip : `${t.buy} ${w.price} ${language === 'ckb' ? 'دینار' : 'IQD'}`}
                    </button>
                  </div>
                );
              })}

              <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <div className="flex items-center gap-3">
                  <Heart className="w-6 h-6 text-rose-500 shrink-0" />
                  <div>
                    <div className="font-bold text-sm text-white">
                      {language === 'ckb' ? 'درعی پاراستن و تەندروستی (100%)' : 'Armor & Health Refill (100%)'}
                    </div>
                    <div className="text-xs text-slate-400">
                      {language === 'ckb' ? 'تەندروستی یاریزانەکەت پڕ دەکاتەوە' : 'Restores full player health'}
                    </div>
                  </div>
                </div>
                <button
                  onClick={onBuyDrink}
                  className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold whitespace-nowrap min-h-[40px]"
                >
                  {t.buy} 50 {language === 'ckb' ? 'دینار' : 'IQD'}
                </button>
              </div>
            </div>
          ) : null}

          {tab === 'teahouse' ? (
            <div className="space-y-2.5">
              {(
                [
                  {
                    id: 'tea',
                    kind: 'drink',
                    nameCkb: 'چای کوردی بە هێل',
                    nameEn: 'Kurdish Cardamom Tea',
                    descCkb: 'ئستیکانی گەرم + ئەنیمەیشنی چایخواردنەوە (+35% تەندروستی)',
                    descEn: 'Hot traditional Istikan tea with sipping animation (+35% HP)',
                    price: 15,
                  },
                  {
                    id: 'mastaw',
                    kind: 'drink',
                    nameCkb: 'ماستاوی سارد و نەعنا',
                    nameEn: 'Chilled Mint Mastaw',
                    descCkb: 'خواردنەوەی ماستاوی سارد (+45% تەندروستی)',
                    descEn: 'Refreshing cold yogurt drink (+45% HP)',
                    price: 20,
                  },
                  {
                    id: 'coffee',
                    kind: 'drink',
                    nameCkb: 'قاوەی قەزوانی کوردی',
                    nameEn: 'Kurdish Qazwan Coffee',
                    descCkb: 'قاوەی گەرمی قەزوان لە کووپدا (+50% تەندروستی)',
                    descEn: 'Roasted Kurdish terebinth coffee (+50% HP)',
                    price: 25,
                  },
                  {
                    id: 'kulecha',
                    kind: 'eat',
                    nameCkb: `کولیچەی گەرمی ${cityDef.nameCkb}`,
                    nameEn: `${cityDef.nameEn} Warm Kulecha`,
                    descCkb: 'کولیچەی خورما و گوێز بە ئەنیمەیشنی خواردن (100% HP)',
                    descEn: 'Fresh baked pastry with eating animation (100% HP)',
                    price: 40,
                  },
                  {
                    id: 'kebab',
                    kind: 'eat',
                    nameCkb: 'کەبابی کوردی و نان',
                    nameEn: 'Grilled Kurdish Kebab Wrap',
                    descCkb: 'کەبابی سەر خەڵووز و نانی گەرم (100% تەندروستی)',
                    descEn: 'Char-grilled kebab & flatbread wrap (100% HP)',
                    price: 55,
                  },
                  {
                    id: 'kubba',
                    kind: 'eat',
                    nameCkb: 'کوبە و دۆڵمەی شار',
                    nameEn: 'Kurdish Kubba & Dolma',
                    descCkb: 'دۆڵمە و کوبەی خۆماڵی لە قاپدا (100% تەندروستی)',
                    descEn: 'Traditional stuffed grape leaves & kubba (100% HP)',
                    price: 65,
                  },
                  {
                    id: 'samovar',
                    kind: 'drink',
                    nameCkb: `چای سەماوەری ${cityDef.landmark1Ckb}`,
                    nameEn: `${cityDef.landmark1En} Samovar Special`,
                    descCkb: 'تەندروستی 100% + یەک ئەستێرەی پۆلیس کەمدەکاتەوە',
                    descEn: '100% Health + calms down 1 Police Wanted Star',
                    price: 80,
                  },
                ] as const
              ).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800"
                >
                  <div className="flex items-center gap-3">
                    {item.kind === 'eat' ? (
                      <UtensilsCrossed className="w-6 h-6 text-emerald-400 shrink-0" />
                    ) : (
                      <Coffee className="w-6 h-6 text-amber-400 shrink-0" />
                    )}
                    <div>
                      <div className="font-bold text-sm text-white">
                        {language === 'ckb' ? item.nameCkb : item.nameEn}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {language === 'ckb' ? item.descCkb : item.descEn}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => onBuyTea(item.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap min-h-[40px] ${
                      item.kind === 'eat'
                        ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
                        : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                    }`}
                  >
                    {language === 'ckb'
                      ? item.kind === 'eat'
                        ? `بخۆ ${item.price} دینار`
                        : `بخۆرەوە ${item.price} دینار`
                      : `${t.buy} ${item.price} IQD`}
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          {tab === 'clothes' ? (
            <div className="space-y-4">
              {/* Character Gender Switch */}
              <div>
                <div className="text-xs font-semibold text-slate-400 mb-2">
                  {language === 'ckb' ? 'کارەکتەر (کچ یان کوڕ)' : 'Character (Girl or Boy)'}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      updateDraft({
                        gender: 'boy',
                        shirtColor: '#334155',
                        sashColor: '#dc2626',
                        hairStyle: 'classic',
                        beardStyle: 'stubble',
                      })
                    }
                    className={`px-4 py-2 rounded-xl text-xs font-bold min-h-[40px] ${
                      (draft.gender ?? 'boy') === 'boy'
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {language === 'ckb' ? 'کوڕ' : 'Boy'}
                  </button>
                  <button
                    onClick={() =>
                      updateDraft({
                        gender: 'girl',
                        shirtColor: '#be185d',
                        sashColor: '#facc15',
                        hairStyle: 'long',
                        beardStyle: 'none',
                      })
                    }
                    className={`px-4 py-2 rounded-xl text-xs font-bold min-h-[40px] ${
                      draft.gender === 'girl'
                        ? 'bg-rose-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {language === 'ckb' ? 'کچ' : 'Girl'}
                  </button>
                </div>
              </div>

              {/* Kurdish Traditional vs Casual Outfit Switch */}
              <div>
                <div className="text-xs font-semibold text-slate-400 mb-2">
                  {language === 'ckb' ? 'جۆری جلوبەرگ' : 'Outfit Style'}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => updateDraft({ outfitStyle: 'kurdish', hatStyle: 'jamadani' })}
                    className={`px-4 py-2 rounded-xl text-xs font-bold ${
                      (draft.outfitStyle ?? 'kurdish') === 'kurdish'
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {draft.gender === 'girl'
                      ? language === 'ckb'
                        ? 'جلی کوردی (کراس و کەوا)'
                        : 'Kurdish Kras & Kawa'
                      : language === 'ckb'
                      ? 'جلی کوردی (چۆخە و شەڕواڵ)'
                      : 'Kurdish Attire'}
                  </button>
                  <button
                    onClick={() => updateDraft({ outfitStyle: 'casual', hatStyle: 'cap' })}
                    className={`px-4 py-2 rounded-xl text-xs font-bold ${
                      draft.outfitStyle === 'casual'
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {language === 'ckb' ? 'جلی ئاسایی' : 'Casual Style'}
                  </button>
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-400 mb-2">{t.shirt}</div>
                <div className="flex flex-wrap gap-2">
                  {SHIRT_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => updateDraft({ shirtColor: c })}
                      className={`w-10 h-10 rounded-xl border-2 ${
                        draft.shirtColor === c ? 'border-amber-400 scale-105' : 'border-slate-700'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-400 mb-2">{t.pants}</div>
                <div className="flex flex-wrap gap-2">
                  {PANTS_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => updateDraft({ pantsColor: c })}
                      className={`w-10 h-10 rounded-xl border-2 ${
                        draft.pantsColor === c ? 'border-amber-400 scale-105' : 'border-slate-700'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              {(draft.outfitStyle ?? 'kurdish') === 'kurdish' ? (
                <div>
                  <div className="text-xs font-semibold text-slate-400 mb-2">{t.sash}</div>
                  <div className="flex flex-wrap gap-2">
                    {SASH_COLORS.map((c) => (
                      <button
                        key={c}
                        onClick={() => updateDraft({ sashColor: c })}
                        className={`w-10 h-10 rounded-xl border-2 ${
                          (draft.sashColor ?? '#dc2626') === c ? 'border-amber-400 scale-105' : 'border-slate-700'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              ) : null}

              <div>
                <div className="text-xs font-semibold text-slate-400 mb-2">{t.skin}</div>
                <div className="flex flex-wrap gap-2">
                  {SKIN_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => updateDraft({ skinColor: c })}
                      className={`w-10 h-10 rounded-xl border-2 ${
                        draft.skinColor === c ? 'border-amber-400 scale-105' : 'border-slate-700'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-800">
                <div>
                  <div className="text-xs font-semibold text-slate-400 mb-2">{t.hat}</div>
                  <div className="flex flex-wrap gap-2">
                    {(['jamadani', 'none', 'cap', 'beanie'] as const).map((h) => (
                      <button
                        key={h}
                        onClick={() => updateDraft({ hatStyle: h })}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                          draft.hatStyle === h ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {h === 'jamadani'
                          ? language === 'ckb'
                            ? 'جەمەدانی'
                            : 'Jamadani'
                          : h === 'none'
                          ? language === 'ckb'
                            ? 'بێ کڵاو'
                            : 'None'
                          : h === 'cap'
                          ? language === 'ckb'
                            ? 'کڵاوی شەپقە'
                            : 'Cap'
                          : language === 'ckb'
                          ? 'کڵاوی زستانە'
                          : 'Beanie'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-slate-400 mb-2">{t.glasses}</div>
                  <button
                    onClick={() => updateDraft({ glasses: !draft.glasses })}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 ${
                      draft.glasses ? 'bg-sky-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {draft.glasses ? <Check className="w-4 h-4" /> : null}
                    <span>{draft.glasses ? (language === 'ckb' ? 'لەچاودایە' : 'On') : language === 'ckb' ? 'لادراوە' : 'Off'}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          {tab === 'garage' ? (
            <div className="space-y-4">
              <div>
                <div className="text-xs font-semibold text-slate-400 mb-2">{t.paintCar}</div>
                <div className="flex flex-wrap gap-2">
                  {CAR_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setCarColor(c)}
                      className={`w-9 h-9 rounded-xl border-2 ${
                        carColor === c ? 'border-amber-400 scale-105' : 'border-slate-700'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(Object.keys(VEHICLE_SPECS) as VehicleType[]).map((type) => {
                  const spec = VEHICLE_SPECS[type];
                  const isOwned = ownedVehicles.includes(type);
                  return (
                    <div
                      key={type}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800"
                    >
                      <div>
                        <div className="font-bold text-sm text-white">
                          {language === 'ckb' ? spec.nameCkb : spec.nameEn}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5 tabular-nums">
                          {Math.round(spec.maxSpeed * 3.4)} KM/H · {isOwned ? t.owned : `${spec.price} ${language === 'ckb' ? 'دینار' : 'IQD'}`}
                        </div>
                      </div>
                      <button
                        onClick={() => onBuySpawnVehicle(type, carColor)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap min-h-[40px] ${
                          isOwned
                            ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                            : cash >= spec.price
                            ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                            : 'bg-slate-800 text-slate-500'
                        }`}
                      >
                        {isOwned ? t.spawnCar : `${t.buy} ${spec.price} ${language === 'ckb' ? 'دینار' : 'IQD'}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          {tab === 'gadgets' ? (
            <div className="space-y-3">
              {gadgets.map((g) => {
                const isOwned = ownedGadgets.includes(g.id);
                const isActive = activeGadget === g.id;
                return (
                  <div
                    key={g.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800"
                  >
                    <div>
                      <div className="font-bold text-sm text-white">
                        {language === 'ckb' ? g.nameCkb : g.nameEn}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {language === 'ckb' ? g.descCkb : g.descEn}
                      </div>
                    </div>
                    <button
                      onClick={() => onBuyGadget(g.id, g.price)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap min-h-[40px] ${
                        isActive
                          ? 'bg-emerald-500 text-slate-950'
                          : isOwned
                          ? 'bg-purple-500 hover:bg-purple-400 text-white'
                          : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                      }`}
                    >
                      {isActive ? '✓' : isOwned ? t.equip : `${t.buy} ${g.price} ${language === 'ckb' ? 'دینار' : 'IQD'}`}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Car, Check, Coffee, Crosshair, Heart, Shirt, Sparkles, X } from 'lucide-react';
import {
  ActiveGadget,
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
  customization: PlayerCustomization;
  ownedVehicles: VehicleType[];
  ownedGadgets: ActiveGadget[];
  activeGadget: ActiveGadget;
  onClose: () => void;
  onSaveCustom: (next: PlayerCustomization, cost: number) => void;
  onBuySpawnVehicle: (type: VehicleType, color: string) => void;
  onBuyGadget: (gadget: ActiveGadget, price: number) => void;
  onBuyDrink: () => void;
  onBuyTea: (item: 'tea' | 'kulecha' | 'samovar') => void;
}

const SHIRT_COLORS = ['#334155', '#475569', '#4d5e3c', '#78634a', '#1e3a5f', '#ef4444', '#f8fafc'];
const PANTS_COLORS = ['#475569', '#334155', '#1e293b', '#4d5e3c', '#78350f', '#0f766e'];
const SASH_COLORS = ['#dc2626', '#f59e0b', '#16a34a', '#0284c7', '#be185d', '#f8fafc'];
const SKIN_COLORS = ['#ffdbac', '#f1c27d', '#e0ac69', '#8d5524'];
const CAR_COLORS = ['#ef4444', '#3b82f6', '#10b981', '#facc15', '#a855f7', '#f97316', '#f8fafc', '#1e293b'];

export function ShopModal({
  initialTab,
  language,
  cityId,
  cash,
  customization,
  ownedVehicles,
  ownedGadgets,
  activeGadget,
  onClose,
  onSaveCustom,
  onBuySpawnVehicle,
  onBuyGadget,
  onBuyDrink,
  onBuyTea,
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
                : tab === 'garage'
                ? t.garageShop
                : tab === 'weapons'
                ? t.weaponsShop
                : tab === 'teahouse'
                ? teahouseTitle
                : t.gadgetsShop}
            </h2>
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

        {/* Category Tabs */}
        <div className="flex items-center gap-2 px-5 py-3 bg-slate-950/60 border-b border-slate-800 overflow-x-auto">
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
              tab === 'clothes' ? 'bg-pink-500 text-white' : 'bg-slate-800 text-slate-300'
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
                      {isActive ? '✓' : isOwned ? t.equip : `${t.buy} $${w.price}`}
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
                  {t.buy} $50
                </button>
              </div>
            </div>
          ) : null}

          {tab === 'teahouse' ? (
            <div className="space-y-3">
              {[
                {
                  id: 'tea' as const,
                  nameCkb: 'چای کوردی بە هێل',
                  nameEn: 'Kurdish Cardamom Tea',
                  descCkb: 'چایەکی گەرم لە ئستیکاندا (+35% تەندروستی)',
                  descEn: 'Fresh hot black tea in traditional glass (+35% Health)',
                  price: 15,
                },
                {
                  id: 'kulecha' as const,
                  nameCkb: `چا و کولیچەی ${cityDef.nameCkb}`,
                  nameEn: `Tea & ${cityDef.nameEn} Kulecha`,
                  descCkb: 'تەندروستیت بە تەواوی پڕ دەکاتەوە (100% HP)',
                  descEn: 'Traditional tea with fresh Kulecha (Restores 100% Health)',
                  price: 40,
                },
                {
                  id: 'samovar' as const,
                  nameCkb: `چای سەماوەری ${cityDef.landmark1Ckb}`,
                  nameEn: `${cityDef.landmark1En} Samovar Special`,
                  descCkb: 'تەندروستی 100% + یەک ئەستێرەی پۆلیس کەمدەکاتەوە',
                  descEn: '100% Health + calms down 1 Police Wanted Star',
                  price: 80,
                },
              ].map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800"
                >
                  <div className="flex items-center gap-3">
                    <Coffee className="w-6 h-6 text-amber-400 shrink-0" />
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
                    className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold whitespace-nowrap min-h-[40px]"
                  >
                    {t.buy} ${item.price}
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          {tab === 'clothes' ? (
            <div className="space-y-4">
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
                    {language === 'ckb' ? 'جلی کوردی (چۆخە و شەڕواڵ)' : 'Kurdish Attire'}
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
                          {Math.round(spec.maxSpeed * 3.4)} KM/H · {isOwned ? t.owned : `$${spec.price}`}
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
                        {isOwned ? t.spawnCar : `${t.buy} $${spec.price}`}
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
                      {isActive ? '✓' : isOwned ? t.equip : `${t.buy} $${g.price}`}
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

import { Briefcase, Bus, Car, CheckCircle2, Coffee, Crosshair, Flag, Package, ShieldAlert, Shirt, Sparkles, Trophy, X } from 'lucide-react';
import { Language, MissionType, ShopType, TEXT } from '../game/types';

interface ActivityModalProps {
  language: Language;
  completedMissionTypes: MissionType[];
  onClose: () => void;
  onStartMission: (type: MissionType) => void;
  onOpenShop: (shop: ShopType) => void;
}

export function ActivityModal({
  language,
  completedMissionTypes,
  onClose,
  onStartMission,
  onOpenShop,
}: ActivityModalProps) {
  const t = TEXT[language];

  const missions: Array<{
    type: MissionType;
    num: string;
    title: string;
    desc: string;
    reward: string;
    icon: typeof Flag;
    accent: string;
  }> = [
    {
      type: 'race',
      num: '01',
      title: t.raceTitle,
      desc:
        language === 'ckb'
          ? 'ئۆتۆمبێلێکی وەرزشی وەربگرە و لە خاڵە سەوزەکانی شەقامدا کێبڕکێ بکە'
          : 'Hop in a Turbo GT and race through city checkpoints',
      reward: '$450',
      icon: Flag,
      accent: 'text-rose-400',
    },
    {
      type: 'delivery',
      num: '02',
      title: t.deliveryTitle,
      desc:
        language === 'ckb'
          ? 'پۆستەکان بگەیەنە بۆ گەڕەکە جیاوازەکانی شار پێش تەواوبوونی کات'
          : 'Deliver parcels across city districts before the clock runs out',
      reward: '$350',
      icon: Package,
      accent: 'text-sky-400',
    },
    {
      type: 'basketball',
      num: '03',
      title: t.basketballTitle,
      desc:
        language === 'ckb'
          ? 'لە یاریگای پارکەکە ٣ تۆپی باسکە بخە ناو سەبەتە'
          : 'Score 3 hoops at the Central Park basketball court',
      reward: '$280',
      icon: Trophy,
      accent: 'text-orange-400',
    },
    {
      type: 'stunts',
      num: '04',
      title: t.stuntsTitle,
      desc:
        language === 'ckb'
          ? 'بە خێرایی بەسەر ڕامپە زەردەکانی شاردا بازبدە'
          : 'Hit 2 big stunt ramp jumps in any vehicle',
      reward: '$380',
      icon: Car,
      accent: 'text-amber-400',
    },
    {
      type: 'cashhunt',
      num: '05',
      title: t.cashhuntTitle,
      desc:
        language === 'ckb'
          ? '٤ جانتای پارەی شاردراوە لە گەڕەک و کەنار دەریا بدۆزەرەوە'
          : 'Find 4 hidden cash briefcases scattered from downtown to the beach',
      reward: '$500',
      icon: Briefcase,
      accent: 'text-emerald-400',
    },
    {
      type: 'policeescape',
      num: '06',
      title: t.policeescapeTitle,
      desc:
        language === 'ckb'
          ? 'پۆلیس دەکەوێتە دوات — لێیان دوور بکەوەرەوە هەتا واز دەهێنن'
          : 'Survive a 2-star police chase and escape outside their search radius',
      reward: '$600',
      icon: ShieldAlert,
      accent: 'text-red-400',
    },
    {
      type: 'busroute',
      num: '07',
      title: t.busrouteTitle,
      desc:
        language === 'ckb'
          ? 'پاسی شار لێبخوڕە و سەرنشینەکان لە ٤ وێستگە دابەزێنە'
          : 'Drive the Metro Bus and hit all 4 city bus stops on time',
      reward: '$420',
      icon: Bus,
      accent: 'text-yellow-400',
    },
  ];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/75 pointer-events-auto">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-white">{t.activities}</h2>
            <span className="font-display text-xs font-bold text-emerald-400 tabular-nums">
              {completedMissionTypes.length} / {missions.length}
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div className="grid grid-cols-1 gap-2.5">
            {missions.map((m) => {
              const Icon = m.icon;
              const isDone = completedMissionTypes.includes(m.type);
              return (
                <div
                  key={m.type}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800"
                >
                  <div className="flex items-start gap-3">
                    <Icon className={`w-6 h-6 mt-0.5 shrink-0 ${m.accent}`} />
                    <div>
                      <div className="flex items-center gap-2 font-bold text-sm text-white">
                        <span className="font-display text-slate-400">{m.num}.</span>
                        <span>{m.title}</span>
                        <span className="text-emerald-400 font-display">{m.reward}</span>
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : null}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">{m.desc}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      onStartMission(m.type);
                      onClose();
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap min-h-[40px] ${
                      isDone
                        ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                        : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                    }`}
                  >
                    {t.startActivity}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-800">
            <div className="text-xs font-semibold text-slate-400 mb-2">
              {language === 'ckb' ? 'دوکانەکانی شار' : 'City Shops'}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <button
                onClick={() => {
                  onClose();
                  onOpenShop('teahouse');
                }}
                className="py-3 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-amber-300 flex flex-col items-center gap-1.5"
              >
                <Coffee className="w-5 h-5" />
                <span>{t.teahouseShop}</span>
              </button>
              <button
                onClick={() => {
                  onClose();
                  onOpenShop('weapons');
                }}
                className="py-3 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-rose-300 flex flex-col items-center gap-1.5"
              >
                <Crosshair className="w-5 h-5" />
                <span>{t.weaponsShop}</span>
              </button>
              <button
                onClick={() => {
                  onClose();
                  onOpenShop('clothes');
                }}
                className="py-3 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-pink-300 flex flex-col items-center gap-1.5"
              >
                <Shirt className="w-5 h-5" />
                <span>{t.clothesShop}</span>
              </button>
              <button
                onClick={() => {
                  onClose();
                  onOpenShop('garage');
                }}
                className="py-3 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-cyan-300 flex flex-col items-center gap-1.5"
              >
                <Car className="w-5 h-5" />
                <span>{t.garageShop}</span>
              </button>
              <button
                onClick={() => {
                  onClose();
                  onOpenShop('gadgets');
                }}
                className="py-3 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-purple-300 flex flex-col items-center gap-1.5"
              >
                <Sparkles className="w-5 h-5" />
                <span>{t.gadgetsShop}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

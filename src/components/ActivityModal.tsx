import {
  Bike,
  Briefcase,
  Bus,
  Car,
  CheckCircle2,
  Coffee,
  Compass,
  Crosshair,
  Crown,
  Flame,
  Flag,
  Landmark,
  Music,
  Package,
  Scissors,
  ShieldAlert,
  Shirt,
  ShoppingBag,
  Sparkles,
  Trophy,
  Truck,
  Waves,
  X,
} from 'lucide-react';
import { Language, MISSION_BRIEFINGS, MissionType, ShopType, TEXT } from '../game/types';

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
      desc: language === 'ckb' ? 'ئۆتۆمبێلێکی وەرزشی وەربگرە و لە خاڵە سەوزەکاندا کێبڕکێ بکە' : 'Hop in a Turbo GT and race through city checkpoints',
      reward: `${MISSION_BRIEFINGS.race.reward} ${language === 'ckb' ? 'دینار' : 'IQD'}`,
      icon: Flag,
      accent: 'text-rose-400',
    },
    {
      type: 'delivery',
      num: '02',
      title: t.deliveryTitle,
      desc: language === 'ckb' ? 'پۆستەکان بگەیەنە بۆ گەڕەکە جیاوازەکانی شار' : 'Deliver parcels across city districts on time',
      reward: `${MISSION_BRIEFINGS.delivery.reward} ${language === 'ckb' ? 'دینار' : 'IQD'}`,
      icon: Package,
      accent: 'text-sky-400',
    },
    {
      type: 'basketball',
      num: '03',
      title: t.basketballTitle,
      desc: language === 'ckb' ? 'لە یاریگای پارکەکە ٣ تۆپی باسکە بخە ناو سەبەتە' : 'Score 3 hoops at Central Park court',
      reward: `${MISSION_BRIEFINGS.basketball.reward} ${language === 'ckb' ? 'دینار' : 'IQD'}`,
      icon: Trophy,
      accent: 'text-orange-400',
    },
    {
      type: 'stunts',
      num: '04',
      title: t.stuntsTitle,
      desc: language === 'ckb' ? 'بە خێرایی بەسەر ڕامپە زەردەکاندا ٢ جار بازبدە' : 'Hit 2 big stunt ramp jumps in a vehicle',
      reward: `${MISSION_BRIEFINGS.stunts.reward} ${language === 'ckb' ? 'دینار' : 'IQD'}`,
      icon: Car,
      accent: 'text-amber-400',
    },
    {
      type: 'cashhunt',
      num: '05',
      title: t.cashhuntTitle,
      desc: language === 'ckb' ? '٤ جانتای پارەی شاردراوە بدۆزەرەوە' : 'Find 4 hidden cash briefcases around town',
      reward: `${MISSION_BRIEFINGS.cashhunt.reward} ${language === 'ckb' ? 'دینار' : 'IQD'}`,
      icon: Briefcase,
      accent: 'text-emerald-400',
    },
    {
      type: 'policeescape',
      num: '06',
      title: t.policeescapeTitle,
      desc: language === 'ckb' ? 'لە پۆلیسی ٢ ئەستێرە هەڵبێ یان خۆت بشارەوە' : 'Survive a 2-star pursuit and shake the cops',
      reward: `${MISSION_BRIEFINGS.policeescape.reward} ${language === 'ckb' ? 'دینار' : 'IQD'}`,
      icon: ShieldAlert,
      accent: 'text-red-400',
    },
    {
      type: 'busroute',
      num: '07',
      title: t.busrouteTitle,
      desc: language === 'ckb' ? 'پاسی شار لێبخوڕە و ٤ وێستگە تەواو بکە' : 'Drive the Metro Bus through all 4 stops',
      reward: `${MISSION_BRIEFINGS.busroute.reward} ${language === 'ckb' ? 'دینار' : 'IQD'}`,
      icon: Bus,
      accent: 'text-yellow-400',
    },
    {
      type: 'taxi',
      num: '08',
      title: language === 'ckb' ? 'تاکسی VIP' : 'VIP City Taxi',
      desc: language === 'ckb' ? '٤ سەرنشینی گرنگ لە ناوەندی شار بگەیەنە' : 'Complete 4 VIP passenger pickup drops',
      reward: `${MISSION_BRIEFINGS.taxi.reward} ${language === 'ckb' ? 'دینار' : 'IQD'}`,
      icon: Car,
      accent: 'text-amber-300',
    },
    {
      type: 'bmw_sprint',
      num: '09',
      title: language === 'ckb' ? 'خێرایی BMW 770i' : 'BMW 770i Sprint',
      desc: language === 'ckb' ? 'بە BMW 770i بە ٥ خاڵی خێرای شەقامدا تێپەڕە' : 'Drive the BMW 770i across 5 speed checkpoints',
      reward: `${MISSION_BRIEFINGS.bmw_sprint.reward} ${language === 'ckb' ? 'دینار' : 'IQD'}`,
      icon: Crown,
      accent: 'text-cyan-400',
    },
    {
      type: 'marziya_cargo',
      num: '10',
      title: language === 'ckb' ? 'بارهەڵگری مەرزیە' : 'Marziya Heavy Cargo',
      desc: language === 'ckb' ? 'بە پیکئەپی مەرزیە بار بگەیەنە بۆ ٤ ناوچە' : 'Haul heavy crates in the Marziya Pickup',
      reward: `${MISSION_BRIEFINGS.marziya_cargo.reward} ${language === 'ckb' ? 'دینار' : 'IQD'}`,
      icon: Truck,
      accent: 'text-lime-400',
    },
    {
      type: 'vectra_rally',
      num: '11',
      title: language === 'ckb' ? 'ڕالی ئۆپڵ ڤێکترا' : 'Opel Vectra Street Rally',
      desc: language === 'ckb' ? 'بە Opel Vectra ٥ پێچی شەقامی شار تەواو بکە' : 'Carve 5 technical corners in an Opel Vectra',
      reward: `${MISSION_BRIEFINGS.vectra_rally.reward} ${language === 'ckb' ? 'دینار' : 'IQD'}`,
      icon: Compass,
      accent: 'text-slate-300',
    },
    {
      type: 'honda_courier',
      num: '12',
      title: language === 'ckb' ? 'ماتۆڕی هۆندا ئێرانی' : 'Honda Irani Express',
      desc: language === 'ckb' ? 'بە ماتۆڕی هۆندا ئێرانی ٥ پاکەت بەپەلە بگەیەنە' : 'Weave through traffic on a Honda CG 125 Irani',
      reward: `${MISSION_BRIEFINGS.honda_courier.reward} ${language === 'ckb' ? 'دینار' : 'IQD'}`,
      icon: Bike,
      accent: 'text-orange-400',
    },
    {
      type: 'bazaarrun',
      num: '13',
      title: language === 'ckb' ? 'بازاڕکردنی خێرا' : 'Grand Bazaar Run',
      desc: language === 'ckb' ? '٤ وەسڵ لە دوکانەکانی ناوەندی شار کۆبکەرەوە' : 'Collect 4 receipts across the downtown shops',
      reward: `${MISSION_BRIEFINGS.bazaarrun.reward} ${language === 'ckb' ? 'دینار' : 'IQD'}`,
      icon: ShoppingBag,
      accent: 'text-pink-400',
    },
    {
      type: 'riverpatrol',
      num: '14',
      title: language === 'ckb' ? 'گەڕانی قەراغ چەم' : 'Waterfront Patrol',
      desc: language === 'ckb' ? '٤ خاڵی چاودێری لەسەر قەراغ ئاو و کەناراو بپشکنە' : 'Sweep 4 patrol checkpoints along the riverfront',
      reward: `${MISSION_BRIEFINGS.riverpatrol.reward} ${language === 'ckb' ? 'دینار' : 'IQD'}`,
      icon: Waves,
      accent: 'text-sky-400',
    },
    {
      type: 'citadel_tour',
      num: '15',
      title: language === 'ckb' ? 'گەشتی قەڵا و مۆنۆمێنت' : 'Landmark Photo Tour',
      desc: language === 'ckb' ? 'سەردانی ٤ شوێنە گرنگ و مێژووییەکانی شار بکە' : 'Visit 4 iconic cultural sights across the city',
      reward: `${MISSION_BRIEFINGS.citadel_tour.reward} ${language === 'ckb' ? 'دینار' : 'IQD'}`,
      icon: Landmark,
      accent: 'text-emerald-400',
    },
    {
      type: 'ambush_clear',
      num: '16',
      title: language === 'ckb' ? 'گەڕانی ٤ گۆشەی شار' : 'District Patrol Takedown',
      desc: language === 'ckb' ? 'بە خێرایی سەردانی هەر ٤ گۆشەی دەرەوەی شار بکە' : 'Inspect all 4 outer corner suspect dropzones',
      reward: `${MISSION_BRIEFINGS.ambush_clear.reward} ${language === 'ckb' ? 'دینار' : 'IQD'}`,
      icon: Crosshair,
      accent: 'text-violet-400',
    },
    {
      type: 'mega_stunt',
      num: '17',
      title: language === 'ckb' ? 'بازدانی شاهانە (٤ جار)' : 'Mega Stunt Show',
      desc: language === 'ckb' ? '٤ جار بە خێرایی زۆرەوە لە ڕامپە زەردەکان بازبدە' : 'Launch off city stunt ramps 4 times',
      reward: `${MISSION_BRIEFINGS.mega_stunt.reward} ${language === 'ckb' ? 'دینار' : 'IQD'}`,
      icon: Flame,
      accent: 'text-amber-500',
    },
    {
      type: 'night_chase',
      num: '18',
      title: language === 'ckb' ? 'ڕزگاربوونی ٣ ئەستێرە' : '3-Star Code Red Escape',
      desc: language === 'ckb' ? 'پۆلیس لە ٣ ئەستێرەوە بەدواتەوەن — ڕزگارت بێت!' : 'Shake a full 3-star police manhunt',
      reward: `${MISSION_BRIEFINGS.night_chase.reward} ${language === 'ckb' ? 'دینار' : 'IQD'}`,
      icon: ShieldAlert,
      accent: 'text-rose-500',
    },
    {
      type: 'wedding_convoy',
      num: '19',
      title: language === 'ckb' ? 'کاروانی بووک و زاوا' : 'Wedding Convoy & Shayi',
      desc: language === 'ckb' ? 'کاروانی ئۆتۆمبێل بگەیەنە و ئاهەنگی شایی دەستپێبکە' : 'Lead the wedding convoy and spark a Shayi dance!',
      reward: `${MISSION_BRIEFINGS.wedding_convoy.reward} ${language === 'ckb' ? 'دینار' : 'IQD'}`,
      icon: Music,
      accent: 'text-pink-400',
    },
    {
      type: 'tea_delivery',
      num: '20',
      title: language === 'ckb' ? 'گەیاندنی چای سەماوەر' : 'Chaikhana Supply',
      desc: language === 'ckb' ? 'سەماوەرە گەرمەکان بگەیەنە ٤ گۆڕەپانی شار' : 'Deliver hot Samovar tea urns to 4 plazas',
      reward: `${MISSION_BRIEFINGS.tea_delivery.reward} ${language === 'ckb' ? 'دینار' : 'IQD'}`,
      icon: Coffee,
      accent: 'text-amber-400',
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
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
              <button
                onClick={() => {
                  onClose();
                  onOpenShop('barber');
                }}
                className="py-3 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-sky-300 flex flex-col items-center gap-1.5"
              >
                <Scissors className="w-5 h-5" />
                <span>{t.barberShop}</span>
              </button>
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

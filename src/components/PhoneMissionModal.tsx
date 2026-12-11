import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Coffee,
  Home,
  Map,
  PhoneCall,
  PhoneOff,
  Play,
  ShoppingBag,
  Smartphone,
  X,
} from 'lucide-react';
import { Language, MISSION_BRIEFINGS, MissionType, ShopType, TEXT } from '../game/types';

interface PhoneMissionModalProps {
  language: Language;
  playerName: string;
  initialBriefingType: MissionType | null;
  completedMissionTypes: MissionType[];
  onBeginClose?: () => void;
  onClose: () => void;
  onAcceptMission: (type: MissionType) => void;
  onOpenMap: () => void;
  onOpenHouses: () => void;
  onOpenShop: (shop: ShopType) => void;
}

function CallerPortrait({ shirtColor, hatColor, bg }: { shirtColor: string; hatColor: string; bg: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      className="w-16 h-16 rounded-2xl shrink-0 border-2 border-white/20 shadow-lg"
      style={{ backgroundColor: bg }}
    >
      <rect x="14" y="54" width="52" height="28" rx="12" fill={shirtColor} />
      <rect x="33" y="44" width="14" height="14" fill="#f1c27d" />
      <rect x="22" y="18" width="36" height="34" rx="10" fill="#f1c27d" />
      <rect x="17" y="10" width="46" height="14" rx="7" fill={hatColor} />
      <path d="M 19 17 L 61 17" stroke="#f8fafc" strokeWidth="2.5" strokeDasharray="4 3" />
      <rect x="20" y="21" width="40" height="4" rx="2" fill="#0f172a" opacity="0.25" />
      <circle cx="33" cy="34" r="3.4" fill="#ffffff" />
      <circle cx="47" cy="34" r="3.4" fill="#ffffff" />
      <circle cx="33" cy="34" r="1.8" fill="#0f172a" />
      <circle cx="47" cy="34" r="1.8" fill="#0f172a" />
      <path d="M 34 44 Q 40 48 46 44" stroke="#7f1d1d" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function PhoneMissionModal({
  language,
  playerName,
  initialBriefingType,
  completedMissionTypes,
  onBeginClose,
  onClose,
  onAcceptMission,
  onOpenMap,
  onOpenHouses,
  onOpenShop,
}: PhoneMissionModalProps) {
  const t = TEXT[language];
  const [selectedMission, setSelectedMission] = useState<MissionType | null>(initialBriefingType);
  const [lineIndex, setLineIndex] = useState(0);
  const [isClosing, setIsClosing] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const displayName = playerName.trim() || (language === 'ckb' ? 'ئارێز' : 'Arez');

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const requestClose = (after?: () => void) => {
    if (isClosing) return;
    setIsClosing(true);
    onBeginClose?.();
    closeTimerRef.current = window.setTimeout(() => {
      if (after) {
        after();
      } else {
        onClose();
      }
    }, 200);
  };

  const missionKeys = Object.keys(MISSION_BRIEFINGS) as MissionType[];
  const activeBriefing = selectedMission ? MISSION_BRIEFINGS[selectedMission] : null;
  const briefingLines = activeBriefing
    ? (language === 'ckb' ? activeBriefing.linesCkb : activeBriefing.linesEn).map((line) =>
        line.replace(/\{name\}/g, displayName)
      )
    : [];
  const isLastLine = lineIndex >= briefingLines.length - 1;

  return (
    <div
      onClick={() => requestClose()}
      className="fixed inset-0 z-30 flex items-center justify-start p-3 sm:pl-6 bg-slate-950/15 pointer-events-auto"
    >
      {/* Medium Handheld Phone Docked on the Left Side of the Screen */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-[274px] sm:w-[306px] max-h-[80vh] sm:max-h-[540px] bg-slate-900 border-[3px] border-slate-700 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col origin-bottom-left ${
          isClosing ? 'animate-phone-out' : 'animate-phone-in'
        }`}
      >
        {/* Top Smartphone Bezel / Speaker Notch */}
        <div className="bg-slate-950 pt-2 pb-1 flex justify-center shrink-0">
          <div className="w-16 h-1.5 rounded-full bg-slate-800 border border-slate-700" />
        </div>

        {/* Phone Status & Title Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-950 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Smartphone className="w-4 h-4 text-sky-400 shrink-0" />
            <span className="font-bold text-xs sm:text-sm text-white truncate">
              {language === 'ckb' ? `مۆبایلی ${displayName}` : `${displayName}'s Phone`}
            </span>
          </div>
          <button
            onClick={() => requestClose()}
            aria-label={language === 'ckb' ? 'داخستن' : 'Close'}
            className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Phone Screen Body */}
        {selectedMission && activeBriefing ? (
          <div
            key={`call-${selectedMission}`}
            className="animate-phone-screen flex-1 min-h-0 flex flex-col justify-between overflow-y-auto bg-slate-900"
          >
            {/* Caller Header */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-slate-950/75 border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-1.5 text-emerald-400 text-[11px] font-bold">
                <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                <span className="whitespace-nowrap">
                  {language === 'ckb' ? 'پەیوەندی هاتوو' : 'Incoming Call'}
                </span>
              </div>
              <span className="font-display font-bold text-amber-400 text-xs tabular-nums">
                +${activeBriefing.reward}
              </span>
            </div>

            {/* Caller Details & Dialogue */}
            <div className="p-4 flex flex-col items-center text-center gap-3">
              <CallerPortrait
                shirtColor={activeBriefing.shirtColor}
                hatColor={activeBriefing.hatColor}
                bg={activeBriefing.avatarBg}
              />
              <div>
                <div className="font-bold text-base text-white">
                  {language === 'ckb' ? activeBriefing.callerCkb : activeBriefing.callerEn}
                </div>
                <div className="text-[11px] text-slate-400">
                  {language === 'ckb' ? activeBriefing.roleCkb : activeBriefing.roleEn}
                </div>
              </div>
              <div className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs sm:text-sm text-slate-100 leading-relaxed min-h-[76px] text-start">
                “{briefingLines[lineIndex]}”
              </div>
            </div>

            {/* Call Controls */}
            <div className="flex items-center justify-between gap-2 px-3.5 py-3 bg-slate-950/85 border-t border-slate-800 shrink-0">
              <button
                onClick={() => {
                  if (initialBriefingType) {
                    requestClose();
                  } else {
                    setSelectedMission(null);
                    setLineIndex(0);
                  }
                }}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold min-h-[40px] whitespace-nowrap shrink-0"
              >
                <PhoneOff className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span>{language === 'ckb' ? 'داخستن' : 'Decline'}</span>
              </button>

              <div className="flex items-center gap-1.5">
                {!isLastLine ? (
                  <button
                    onClick={() => setLineIndex((i) => i + 1)}
                    className="px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs min-h-[40px] whitespace-nowrap shrink-0"
                  >
                    {language === 'ckb' ? 'دواتر' : 'Next'}
                  </button>
                ) : null}
                <button
                  onClick={() => {
                    const m = selectedMission;
                    requestClose(() => {
                      onAcceptMission(m);
                      onClose();
                    });
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs shadow-lg min-h-[40px] whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5 fill-slate-950 shrink-0" />
                  <span>{t.startActivity}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div key="phone-home" className="animate-phone-screen flex-1 min-h-0 flex flex-col overflow-hidden">
            {/* Quick App Icons Row */}
            <div className="grid grid-cols-5 gap-1 p-2.5 bg-slate-950/60 border-b border-slate-800 shrink-0">
              <button
                onClick={() => requestClose(onOpenMap)}
                className="py-2 px-1 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-500/40 text-sky-300 text-[10px] font-bold flex flex-col items-center gap-1 min-h-[44px]"
              >
                <Map className="w-4 h-4 shrink-0" />
                <span className="truncate max-w-full">{language === 'ckb' ? 'نەخشە' : 'Map'}</span>
              </button>
              <button
                onClick={() => requestClose(onOpenHouses)}
                className="py-2 px-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold flex flex-col items-center gap-1 min-h-[44px]"
              >
                <Home className="w-4 h-4 shrink-0" />
                <span className="truncate max-w-full">{language === 'ckb' ? 'خانوو' : 'Houses'}</span>
              </button>
              <button
                onClick={() => requestClose(() => onOpenShop('teahouse'))}
                className="py-2 px-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-[10px] font-bold flex flex-col items-center gap-1 min-h-[44px]"
              >
                <Coffee className="w-4 h-4 shrink-0" />
                <span className="truncate max-w-full">{language === 'ckb' ? 'چایخانە' : 'Tea'}</span>
              </button>
              <button
                onClick={() => requestClose(() => onOpenShop('weapons'))}
                className="py-2 px-1 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 text-[10px] font-bold flex flex-col items-center gap-1 min-h-[44px]"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span className="truncate max-w-full">{language === 'ckb' ? 'چەک' : 'Guns'}</span>
              </button>
              <button
                onClick={() => requestClose(() => onOpenShop('garage'))}
                className="py-2 px-1 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 text-[10px] font-bold flex flex-col items-center gap-1 min-h-[44px]"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span className="truncate max-w-full">{language === 'ckb' ? 'گەراج' : 'Garage'}</span>
              </button>
            </div>

            {/* Contacts / Missions List */}
            <div className="p-3 overflow-y-auto space-y-2 flex-1 min-h-0">
              <div className="text-[11px] font-semibold text-slate-400 px-1">
                {language === 'ckb' ? 'پەیوەندییەکان · ئەرکەکان' : 'Contacts · Missions'}
              </div>
              {missionKeys.map((key) => {
                const b = MISSION_BRIEFINGS[key];
                const isDone = completedMissionTypes.includes(key);
                return (
                  <button
                    key={key}
                    onClick={() => {
                      setSelectedMission(key);
                      setLineIndex(0);
                    }}
                    className="w-full flex items-center justify-between gap-2.5 p-2.5 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-start transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0"
                        style={{ backgroundColor: b.avatarBg }}
                      >
                        <PhoneCall className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 font-bold text-xs sm:text-sm text-white truncate">
                          <span className="truncate">{language === 'ckb' ? b.callerCkb : b.callerEn}</span>
                          {isDone ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> : null}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {language === 'ckb' ? b.roleCkb : b.roleEn}
                        </div>
                      </div>
                    </div>
                    <span className="font-display font-bold text-xs text-emerald-400 tabular-nums shrink-0">
                      +${b.reward}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Smartphone Bottom Home Indicator Bar */}
        <div className="py-2 bg-slate-950 flex justify-center border-t border-slate-800/80 shrink-0">
          <div className="w-20 h-1 rounded-full bg-slate-700" />
        </div>
      </div>
    </div>
  );
}

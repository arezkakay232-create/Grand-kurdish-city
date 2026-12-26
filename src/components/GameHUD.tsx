import { useRef, useState } from 'react';
import {
  Ambulance,
  Armchair,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Baby,
  Car,
  CarTaxiFront,
  CloudRain,
  Coffee,
  Compass,
  Eye,
  EyeOff,
  Footprints,
  Heart,
  Home,
  MessageCircle,
  Music2,
  Pause,
  Scissors,
  Shirt,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Sun,
  Swords,
  Volume2,
} from 'lucide-react';
import { GameEngine } from '../game/engine';
import { ActiveGadget, HudState, Language, TEXT, VehicleGear } from '../game/types';
import { MiniMap } from './MiniMap';

interface GameHUDProps {
  hud: HudState;
  language: Language;
  engineRef: React.RefObject<GameEngine | null>;
  onPause: () => void;
  onOpenPhone: () => void;
  onOpenFullMap: () => void;
  onOpenHouses: () => void;
  onOpenActivities: () => void;
  onOpenWardrobe: () => void;
}

export function GameHUD({
  hud,
  language,
  engineRef,
  onPause,
  onOpenPhone,
  onOpenFullMap,
  onOpenHouses,
  onOpenActivities,
  onOpenWardrobe,
}: GameHUDProps) {
  const t = TEXT[language];
  const joyBaseRef = useRef<HTMLDivElement | null>(null);
  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0 });
  const joyPointerId = useRef<number | null>(null);

  const handleJoyStart = (e: React.PointerEvent) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    joyPointerId.current = e.pointerId;
    updateJoyFromEvent(e);
  };

  const handleJoyMove = (e: React.PointerEvent) => {
    if (joyPointerId.current !== e.pointerId) return;
    e.stopPropagation();
    updateJoyFromEvent(e);
  };

  const handleJoyEnd = (e: React.PointerEvent) => {
    if (joyPointerId.current !== e.pointerId) return;
    e.stopPropagation();
    joyPointerId.current = null;
    setJoyKnob({ x: 0, y: 0 });
    engineRef.current?.setJoystick(0, 0);
  };

  const updateJoyFromEvent = (e: React.PointerEvent) => {
    const el = joyBaseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setJoyKnob({ x: dx, y: dy });
    engineRef.current?.setJoystick(dx / maxR, dy / maxR);
  };

  const formatClock = (hoursFloat: number) => {
    const h = Math.floor(hoursFloat) % 24;
    const m = Math.floor((hoursFloat - Math.floor(hoursFloat)) * 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };

  const gadgetLabel = (g: ActiveGadget) => {
    if (g === 'hand') return language === 'ckb' ? 'دەست' : 'Hand';
    if (g === 'pistol') return language === 'ckb' ? 'دەمانچە' : 'Pistol';
    if (g === 'smg') return language === 'ckb' ? 'ڕەشاش' : 'SMG';
    if (g === 'shotgun') return language === 'ckb' ? 'شۆتگەن' : 'Shotgun';
    if (g === 'blaster') return language === 'ckb' ? 'تفەنگی یاری' : 'Blaster';
    if (g === 'basketball') return language === 'ckb' ? 'باسکە' : 'Ball';
    return language === 'ckb' ? 'بوست' : 'Boost';
  };

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-3 sm:p-4">
      {/* TOP BAR: Left Stats | Center Mission/Toast | Right Minimap + Pause */}
      <div className="flex items-start justify-between gap-3">
        {/* Top-Left Player Status */}
        <div className="pointer-events-auto flex flex-col gap-1.5 bg-slate-950/85 border border-slate-800 rounded-2xl px-3.5 py-2.5 shadow-lg min-w-[168px]">
          <div className="flex items-center justify-between gap-3">
            <span className="font-display font-bold text-emerald-400 text-lg sm:text-xl tabular-nums">
              {hud.cash.toLocaleString()} {language === 'ckb' ? 'دینار' : 'IQD'}
            </span>
            <div className="flex items-center gap-1.5 text-xs text-slate-300 tabular-nums">
              {hud.weather === 'rain' ? (
                <CloudRain className="w-3.5 h-3.5 text-sky-400" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              )}
              <span className="font-bold text-amber-300">
                {language === 'ckb' ? `ڕۆژی ${hud.gameDay}` : `Day ${hud.gameDay}`}
              </span>
              <span className="text-slate-500">·</span>
              <span>{formatClock(hud.timeOfDay)}</span>
              <span className="text-slate-500">·</span>
              <span className="font-display text-slate-400">{hud.fpsActual}fps</span>
            </div>
          </div>

          {hud.bankBalance > 0 || hud.hasAtmCard ? (
            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-amber-300 tabular-nums">
              <span>{language === 'ckb' ? 'بانک' : 'Bank'}: {hud.bankBalance.toLocaleString()} {language === 'ckb' ? 'دینار' : 'IQD'}</span>
              {hud.hasAtmCard ? (
                <span className={hud.salaryCooldownSec <= 0 ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                  {hud.salaryCooldownSec <= 0
                    ? language === 'ckb'
                      ? 'ATM مووچە ئامادەیە'
                      : 'Salary Ready'
                    : `ATM ${hud.salaryCooldownSec}s`}
                </span>
              ) : null}
            </div>
          ) : null}

          {/* Health Bar */}
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-rose-500 transition-all duration-150"
              style={{ width: `${hud.health}%` }}
            />
          </div>

          {/* Wanted Stars */}
          {hud.wantedStars > 0 ? (
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <div className="flex items-center gap-1 text-amber-400 text-xs font-bold">
                <ShieldAlert className="w-3.5 h-3.5 text-red-500" />
                <span>{'★'.repeat(hud.wantedStars)}</span>
              </div>
              {hud.cash >= 150 ? (
                <button
                  onClick={() => engineRef.current?.payBribe()}
                  className="text-[11px] px-2 py-0.5 rounded bg-red-600 hover:bg-red-500 text-white font-semibold"
                >
                  -150 {language === 'ckb' ? 'دینار' : 'IQD'}
                </button>
              ) : null}
            </div>
          ) : null}

          {hud.bustedProgress > 0.05 ? (
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-red-500"
                style={{ width: `${Math.min(100, hud.bustedProgress * 100)}%` }}
              />
            </div>
          ) : null}

          {/* Stealth / Hiding Police Status */}
          {hud.isHiding ? (
            <div className="pt-0.5 space-y-1">
              <div
                className={`text-[11px] font-bold flex items-center gap-1 ${
                  hud.spottedByPolice && hud.wantedStars > 0 ? 'text-amber-300' : 'text-emerald-400'
                }`}
              >
                <EyeOff className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {hud.spottedByPolice && hud.wantedStars > 0 ? t.spottedByPolice : t.hiddenFromPolice}
                </span>
              </div>
              {hud.wantedStars > 0 ? (
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 transition-all duration-100"
                    style={{ width: `${Math.min(100, hud.stealthClearProgress * 100)}%` }}
                  />
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Spouse, Baby & Hair Growth Summary */}
          {hud.playerSpouse ? (
            <div className="pt-0.5 space-y-1">
              <div className="flex items-center justify-between gap-1.5 text-[11px] font-semibold text-rose-300">
                <span className="flex items-center gap-1 truncate">
                  <Heart className="w-3 h-3 text-rose-400 fill-rose-400 shrink-0" />
                  <span className="truncate">{hud.playerSpouse.nameCkb}</span>
                  {hud.playerSpouse.isPregnant ? (
                    <span title={language === 'ckb' ? 'دووگیانە' : 'Pregnant'}>
                      🤰{hud.playerSpouse.pregnancyDays ?? 1}/3
                    </span>
                  ) : null}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => engineRef.current?.requestTeaFromSpouse()}
                    disabled={hud.teaServiceActive || hud.inVehicle || hud.isSleeping}
                    title={language === 'ckb' ? 'داوای چا لە هاوسەر' : 'Ask Wife for Tea'}
                    className="px-1.5 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-0.5 border bg-amber-500/20 hover:bg-amber-500/35 border-amber-400/50 text-amber-200 disabled:opacity-50"
                  >
                    <Coffee className="w-2.5 h-2.5" />
                    <span>{language === 'ckb' ? 'چا' : 'Tea'}</span>
                  </button>
                  <button
                    onClick={() =>
                      engineRef.current?.setSpouseFollowMode(
                        hud.spouseFollowMode === 'follow' ? 'home' : 'follow'
                      )
                    }
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1 border ${
                      hud.spouseFollowMode === 'follow'
                        ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                        : 'bg-amber-400/20 border-amber-400/50 text-amber-200'
                    }`}
                  >
                    {hud.spouseFollowMode === 'follow' ? (
                      <>
                        <Footprints className="w-2.5 h-2.5" />
                        <span>{language === 'ckb' ? 'لەگەڵتە' : 'With You'}</span>
                      </>
                    ) : (
                      <>
                        <Armchair className="w-2.5 h-2.5" />
                        <span>{language === 'ckb' ? 'لە ماڵە' : 'At Home'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
              {hud.familyBaby ? (
                <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-sky-200 bg-sky-500/15 border border-sky-400/35 rounded-lg px-2 py-0.5">
                  <span className="flex items-center gap-1 truncate">
                    <Baby className="w-3 h-3 text-amber-300 shrink-0" />
                    <span className="truncate">{hud.familyBaby.name}</span>
                    <span className="text-amber-300 shrink-0">
                      ({hud.familyBaby.ageDays}
                      {language === 'ckb' ? ' ڕۆژ' : 'd'})
                    </span>
                  </span>
                  <button
                    onClick={() =>
                      engineRef.current?.setChildFollowMode(
                        hud.childFollowMode === 'follow' ? 'home' : 'follow'
                      )
                    }
                    className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold shrink-0 border ${
                      hud.childFollowMode === 'follow'
                        ? 'bg-sky-400 text-slate-950 border-sky-200'
                        : 'bg-slate-800 text-slate-200 border-slate-600'
                    }`}
                  >
                    {hud.childFollowMode === 'follow'
                      ? language === 'ckb'
                        ? 'لەگەڵتە'
                        : 'Outside'
                      : language === 'ckb'
                      ? 'لە ماڵە'
                      : 'Home'}
                  </button>
                </div>
              ) : null}
            </div>
          ) : hud.npcMarriagesCount > 0 ? (
            <div className="pt-0.5 flex items-center gap-1 text-[11px] text-amber-300/90 font-semibold">
              <Heart className="w-3 h-3 text-rose-400 shrink-0" />
              <span>
                {language === 'ckb'
                  ? `مارەیی شار: ${hud.npcMarriagesCount}`
                  : `Weddings: ${hud.npcMarriagesCount}`}
              </span>
            </div>
          ) : null}

          {hud.hairGrowthDays > 0 ? (
            <div className="flex items-center justify-between gap-2 text-[10px] font-semibold text-cyan-200 bg-cyan-500/10 border border-cyan-500/25 rounded-lg px-2 py-0.5">
              <span className="flex items-center gap-1">
                <Scissors className="w-2.5 h-2.5 text-cyan-300 shrink-0" />
                <span>
                  {language === 'ckb'
                    ? `قژ و ڕیش: +${hud.hairGrowthDays} ڕۆژ`
                    : `Hair/Beard: +${hud.hairGrowthDays}d`}
                </span>
              </span>
              {hud.hairGrowthDays >= 3 ? (
                <span className="text-amber-300 font-bold">
                  {language === 'ckb' ? 'سەرتاش 💈' : 'Trim 💈'}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Top-Center Active Mission or Toast */}
        <div className="flex flex-col items-center gap-2 max-w-xs sm:max-w-sm">
          {hud.playerSpouse?.isPregnant &&
          hud.playerSpouse.laborReady &&
          !hud.ambulanceLaborActive &&
          !hud.isBirthScene ? (
            <button
              onClick={() => engineRef.current?.callAmbulanceForBirth()}
              className="pointer-events-auto flex items-center gap-2 px-4 py-2 rounded-2xl bg-rose-600 hover:bg-rose-500 border-2 border-amber-300 text-white text-xs sm:text-sm font-extrabold shadow-2xl animate-pulse active:scale-95 transition-transform"
            >
              <Ambulance className="w-4 h-4 shrink-0" />
              <span>
                {language === 'ckb'
                  ? '🚨 کاتی لەدایکبوونە! پەیوەندی بە ئەنبوڵانس (١٢٢) بکە'
                  : '🚨 Baby Coming! Call Ambulance (122) Now'}
              </span>
            </button>
          ) : null}

          {hud.activeMission ? (
            <div className="pointer-events-auto bg-slate-950/90 border border-emerald-500/50 rounded-2xl px-4 py-2 text-center shadow-lg">
              <div className="text-xs sm:text-sm font-bold text-emerald-400">
                {language === 'ckb' ? hud.activeMission.titleCkb : hud.activeMission.titleEn}
              </div>
              <div className="flex items-center justify-center gap-2.5 mt-0.5 text-xs text-slate-200 tabular-nums font-display">
                <span>{hud.activeMission.progressText}</span>
                {hud.activeMission.distanceMeters !== null ? (
                  <>
                    <span className="text-slate-500">·</span>
                    <span className="text-sky-300">{hud.activeMission.distanceMeters}m</span>
                  </>
                ) : null}
                <span className="text-slate-500">·</span>
                <span className="text-amber-400">{hud.activeMission.timeLeft}s</span>
                <span className="text-slate-500">·</span>
                <span className="text-emerald-300">+{hud.activeMission.reward} {language === 'ckb' ? 'دینار' : 'IQD'}</span>
                <button
                  onClick={() => engineRef.current?.cancelMission()}
                  className="ml-1 text-rose-400 hover:text-rose-300 font-sans underline"
                >
                  ✕
                </button>
              </div>
            </div>
          ) : null}

          {hud.activeShayiLabel ? (
            <div className="pointer-events-auto flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-slate-950/92 border border-amber-400/75 text-amber-200 text-xs font-bold shadow-lg">
              <Music2 className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{language === 'ckb' ? hud.activeShayiLabel.ckb : hud.activeShayiLabel.en}</span>
              {!hud.inVehicle ? (
                <button
                  onClick={() => engineRef.current?.toggleShayi()}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold shrink-0 ${
                    hud.isDancingShayi
                      ? 'bg-rose-500 text-white'
                      : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                  }`}
                >
                  {hud.isDancingShayi ? t.stopShayi : t.shayi}
                </button>
              ) : null}
            </div>
          ) : null}

          {hud.taxiState.phase !== 'idle' ? (
            <div className="pointer-events-auto flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-slate-950/92 border border-amber-400 text-amber-100 text-xs font-bold shadow-lg">
              <CarTaxiFront className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="truncate">
                {hud.taxiState.phase === 'approaching'
                  ? language === 'ckb'
                    ? `تاکسی دێتە لات (${hud.taxiState.distanceMeters}m)`
                    : `Taxi arriving (${hud.taxiState.distanceMeters}m)`
                  : hud.taxiState.phase === 'boarding'
                  ? language === 'ckb'
                    ? 'سواربوون لە کوشنی پێشەوە...'
                    : 'Boarding front seat...'
                  : hud.taxiState.phase === 'choosing_dest'
                  ? language === 'ckb'
                    ? 'شوێنێک لەسەر نەخشە دیاری بکە'
                    : 'Pick destination on map'
                  : hud.taxiState.phase === 'exiting'
                  ? language === 'ckb'
                    ? 'دابەزین لە تاکسی...'
                    : 'Stepping out of taxi...'
                  : language === 'ckb'
                  ? `بەرەو ${hud.taxiState.destLabelCkb ?? ''} · ${hud.taxiState.distanceMeters}m`
                  : `To ${hud.taxiState.destLabelEn ?? 'Dest'} · ${hud.taxiState.distanceMeters}m`}
              </span>
              {hud.taxiState.phase === 'approaching' || hud.taxiState.phase === 'driving' ? (
                <button
                  onClick={() => engineRef.current?.exitTaxiRide()}
                  className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-extrabold whitespace-nowrap shrink-0"
                >
                  {hud.taxiState.phase === 'approaching'
                    ? language === 'ckb'
                      ? 'لابردن'
                      : 'Cancel'
                    : language === 'ckb'
                    ? 'دابەزین'
                    : 'Get Out'}
                </button>
              ) : null}
            </div>
          ) : null}

          {hud.toast ? (
            <div
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-lg border ${
                hud.toast.tone === 'good'
                  ? 'bg-emerald-950/95 border-emerald-500 text-emerald-200'
                  : hud.toast.tone === 'warn'
                  ? 'bg-rose-950/95 border-rose-500 text-rose-200'
                  : 'bg-slate-950/95 border-sky-500 text-sky-200'
              }`}
            >
              {language === 'ckb' ? hud.toast.textCkb : hud.toast.textEn}
            </div>
          ) : null}
        </div>

        {/* Top-Right Minimap + Quick Utility Buttons */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <div className="flex items-start gap-2">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-end gap-1.5">
                <button
                  onClick={onOpenPhone}
                  aria-label={t.phoneTitle}
                  className="h-11 px-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 border border-sky-300 flex items-center justify-center gap-1.5 text-slate-950 shadow-lg text-xs font-extrabold"
                >
                  <Smartphone className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">{language === 'ckb' ? 'مۆبایل' : 'Phone'}</span>
                </button>
                <button
                  onClick={onPause}
                  aria-label={t.pause}
                  className="w-11 h-11 rounded-xl bg-slate-950/85 hover:bg-slate-800 border border-slate-700 flex items-center justify-center text-white shadow"
                >
                  <Pause className="w-5 h-5" />
                </button>
              </div>
              <div className="flex items-center justify-end gap-1.5">
                <button
                  onClick={onOpenActivities}
                  aria-label={t.activities}
                  className="h-11 px-2.5 rounded-xl bg-slate-950/90 hover:bg-slate-800 border border-amber-400/60 flex items-center justify-center gap-1.5 text-amber-400 shadow text-xs font-bold"
                >
                  <Compass className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">Missions</span>
                  <span className="font-display text-[11px] text-emerald-300 tabular-nums">
                    {hud.completedMissionTypes.length}/20
                  </span>
                </button>
                <button
                  onClick={onOpenHouses}
                  aria-label={t.housesShop}
                  className="w-11 h-11 rounded-xl bg-slate-950/85 hover:bg-slate-800 border border-emerald-500/50 flex items-center justify-center text-emerald-400 shadow"
                >
                  <Home className="w-5 h-5" />
                </button>
                <button
                  onClick={onOpenWardrobe}
                  aria-label={t.clothesShop}
                  className="w-11 h-11 rounded-xl bg-slate-950/85 hover:bg-slate-800 border border-slate-700 flex items-center justify-center text-pink-400 shadow"
                >
                  <Shirt className="w-5 h-5" />
                </button>
              </div>
            </div>
            <MiniMap engineRef={engineRef} onOpenFullMap={onOpenFullMap} />
          </div>
        </div>
      </div>

      {/* CONTEXT INTERACTION PROMPT (above bottom controls, hidden while sleeping or in birth scene) */}
      {!hud.isSleeping && !hud.isBirthScene ? (
        <div className="flex flex-col items-center gap-2 mt-auto mb-2">
          {hud.nearbyNpc && hud.nearbyPrompt?.type !== 'npcChat' ? (
            <button
              onClick={() => engineRef.current?.openNpcChat(hud.nearbyNpc!.npcIndex)}
              className="pointer-events-auto px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs sm:text-sm shadow-lg active:scale-95 transition-transform flex items-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4" />
              <span>
                {language === 'ckb'
                  ? `قسەکردن لەگەڵ ${hud.nearbyNpc.nameCkb} (AI)`
                  : `Chat with ${hud.nearbyNpc.nameEn} (AI)`}
              </span>
            </button>
          ) : null}

          {hud.nearbyPrompt ? (
            <button
              onClick={() => {
                if (hud.nearbyPrompt?.type === 'vehicle') {
                  engineRef.current?.triggerVehicleToggle();
                } else if (hud.nearbyPrompt?.type === 'bench') {
                  engineRef.current?.toggleSit();
                } else if (hud.nearbyPrompt?.type === 'hideout') {
                  engineRef.current?.toggleHide();
                } else if (hud.nearbyPrompt?.type === 'npcChat' && hud.nearbyPrompt.npcIndex !== undefined) {
                  engineRef.current?.openNpcChat(hud.nearbyPrompt.npcIndex);
                } else {
                  engineRef.current?.triggerUseAction();
                }
              }}
              className="pointer-events-auto px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm shadow-lg active:scale-95 transition-transform min-h-[44px]"
            >
              {language === 'ckb' ? hud.nearbyPrompt.labelCkb : hud.nearbyPrompt.labelEn}
            </button>
          ) : null}
        </div>
      ) : (
        <div className="mt-auto" />
      )}

      {/* BOTTOM TOUCH CONTROLS: Left Movement | Right Action Buttons */}
      {!hud.isSleeping && !hud.isBirthScene ? (
        <div className="flex items-end justify-between gap-3">
        {/* Bottom-Left: Virtual Joystick (On Foot) or Steer Pad (Driving) */}
        <div className="pointer-events-auto">
          {hud.inVehicle ? (
            <div className="flex items-center gap-2.5">
              <button
                onPointerDown={(e) => {
                  e.stopPropagation();
                  engineRef.current?.setDriveTouch('left', true);
                }}
                onPointerUp={() => engineRef.current?.setDriveTouch('left', false)}
                onPointerLeave={() => engineRef.current?.setDriveTouch('left', false)}
                onPointerCancel={() => engineRef.current?.setDriveTouch('left', false)}
                className="w-16 h-16 rounded-2xl bg-slate-950/85 active:bg-amber-400 active:text-slate-950 border border-slate-700 flex items-center justify-center text-white shadow-lg"
                aria-label="Steer Left"
              >
                <ArrowLeft className="w-7 h-7" />
              </button>
              <button
                onPointerDown={(e) => {
                  e.stopPropagation();
                  engineRef.current?.setDriveTouch('right', true);
                }}
                onPointerUp={() => engineRef.current?.setDriveTouch('right', false)}
                onPointerLeave={() => engineRef.current?.setDriveTouch('right', false)}
                onPointerCancel={() => engineRef.current?.setDriveTouch('right', false)}
                className="w-16 h-16 rounded-2xl bg-slate-950/85 active:bg-amber-400 active:text-slate-950 border border-slate-700 flex items-center justify-center text-white shadow-lg"
                aria-label="Steer Right"
              >
                <ArrowRight className="w-7 h-7" />
              </button>
            </div>
          ) : (
            <div
              ref={joyBaseRef}
              onPointerDown={handleJoyStart}
              onPointerMove={handleJoyMove}
              onPointerUp={handleJoyEnd}
              onPointerCancel={handleJoyEnd}
              className="relative w-32 h-32 rounded-full bg-slate-950/65 border-2 border-slate-600/80 flex items-center justify-center touch-none shadow-lg"
            >
              <div
                className="w-12 h-12 rounded-full bg-amber-400 border-2 border-white shadow-md pointer-events-none"
                style={{
                  transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)`,
                }}
              />
            </div>
          )}
        </div>

        {/* Bottom-Center: Gadget Strip (On Foot) or Speedometer (Driving) */}
        <div
          className={`pointer-events-auto items-center gap-1 bg-slate-950/85 border border-slate-800 rounded-xl px-2 py-1.5 ${
            hud.inVehicle ? 'hidden sm:flex' : 'flex'
          }`}
        >
          {hud.inVehicle ? (
            <div className="flex items-baseline gap-1.5 px-2">
              <span className="font-display font-bold text-2xl text-amber-400 tabular-nums">
                {hud.speedKmh}
              </span>
              <span className="text-xs text-slate-400 font-display">KM/H</span>
            </div>
          ) : (
            hud.ownedGadgets.map((g) => (
              <button
                key={g}
                onClick={() => engineRef.current?.buyOrEquipGadget(g, 0)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap min-h-[36px] ${
                  hud.activeGadget === g
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {gadgetLabel(g)}
              </button>
            ))
          )}
        </div>

        {/* Bottom-Right: Action Buttons (>=48px touch targets) */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          {/* Secondary utility row: Camera 1P/3P + Car Enter/Exit */}
          <div className="flex items-center gap-2">
            {hud.inVehicle ? (
              <span className="sm:hidden px-2.5 py-1 rounded-lg bg-slate-950/85 border border-slate-700 font-display font-bold text-sm text-amber-400 tabular-nums">
                {hud.speedKmh} KM/H
              </span>
            ) : null}

            <button
              onClick={() => engineRef.current?.toggleCameraMode()}
              className="h-11 px-3 rounded-xl bg-slate-950/85 active:bg-slate-800 border border-slate-700 flex items-center gap-1.5 text-xs font-bold text-sky-300 shadow"
            >
              <Eye className="w-4 h-4" />
              <span>{hud.cameraMode === 'first' ? '1P' : '3P'}</span>
            </button>

            <button
              onClick={() => engineRef.current?.triggerVehicleToggle()}
              className={`h-11 px-3.5 rounded-xl border flex items-center gap-1.5 text-xs font-bold shadow ${
                hud.inVehicle
                  ? 'bg-rose-600 border-rose-400 text-white'
                  : 'bg-slate-950/85 border-slate-700 text-amber-300 active:bg-amber-400 active:text-slate-950'
              }`}
            >
              <Car className="w-4 h-4" />
              <span>{t.car}</span>
            </button>
          </div>

          {/* Primary Action Pad */}
          {hud.inVehicle ? (
            <div className="flex flex-col items-end gap-2">
              {/* Gear Shifter (P / R / N / D) */}
              <div className="flex items-center gap-1 bg-slate-950/90 border border-slate-700 rounded-xl p-1 shadow-lg">
                {(
                  [
                    { id: 'P', ckb: 'وەستان', en: 'PARK', activeCls: 'bg-amber-400 text-slate-950 border-amber-200' },
                    { id: 'R', ckb: 'دواوە', en: 'REV', activeCls: 'bg-rose-500 text-white border-rose-300' },
                    { id: 'N', ckb: 'بۆش', en: 'NEUT', activeCls: 'bg-sky-400 text-slate-950 border-sky-200' },
                    { id: 'D', ckb: 'پێشەوە', en: 'DRIVE', activeCls: 'bg-emerald-400 text-slate-950 border-emerald-200' },
                  ] as Array<{ id: VehicleGear; ckb: string; en: string; activeCls: string }>
                ).map((g) => {
                  const isActive = hud.gear === g.id;
                  return (
                    <button
                      key={g.id}
                      onClick={() => engineRef.current?.setGear(g.id)}
                      className={`h-9 px-2.5 sm:px-3 rounded-lg border font-display font-extrabold text-xs sm:text-sm transition-all flex items-center gap-1 ${
                        isActive
                          ? `${g.activeCls} shadow`
                          : 'border-transparent text-slate-400 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <span>{g.id}</span>
                      {isActive ? (
                        <span className="font-sans text-[10px] font-bold">
                          {language === 'ckb' ? g.ckb : g.en}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => engineRef.current?.triggerHorn()}
                  className="w-13 h-14 rounded-2xl bg-slate-950/85 active:bg-sky-500 border border-slate-700 flex flex-col items-center justify-center text-white shadow-lg"
                >
                  <Volume2 className="w-5 h-5" />
                  <span className="text-[10px] font-bold">{t.horn}</span>
                </button>
                <button
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    engineRef.current?.setDriveTouch('brake', true);
                  }}
                  onPointerUp={() => engineRef.current?.setDriveTouch('brake', false)}
                  onPointerLeave={() => engineRef.current?.setDriveTouch('brake', false)}
                  onPointerCancel={() => engineRef.current?.setDriveTouch('brake', false)}
                  className="w-16 h-16 rounded-2xl bg-rose-600/90 active:bg-rose-500 border border-rose-400 flex flex-col items-center justify-center text-white shadow-lg"
                >
                  <ArrowDown className="w-6 h-6" />
                  <span className="text-[11px] font-bold">{t.brake}</span>
                </button>
                <button
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    engineRef.current?.setDriveTouch('gas', true);
                  }}
                  onPointerUp={() => engineRef.current?.setDriveTouch('gas', false)}
                  onPointerLeave={() => engineRef.current?.setDriveTouch('gas', false)}
                  onPointerCancel={() => engineRef.current?.setDriveTouch('gas', false)}
                  className={`w-16 h-20 rounded-2xl border flex flex-col items-center justify-center shadow-lg ${
                    hud.gear === 'R'
                      ? 'bg-rose-500/95 active:bg-rose-400 border-rose-300 text-white'
                      : hud.gear === 'P' || hud.gear === 'N'
                      ? 'bg-slate-700/90 active:bg-slate-600 border-slate-500 text-slate-200'
                      : 'bg-emerald-500/95 active:bg-emerald-400 border-emerald-300 text-slate-950'
                  }`}
                >
                  {hud.gear === 'R' ? <ArrowDown className="w-7 h-7" /> : <ArrowUp className="w-7 h-7" />}
                  <span className="text-xs font-extrabold">
                    {hud.gear === 'R'
                      ? language === 'ckb'
                        ? 'دواوە'
                        : 'REV'
                      : t.gas}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => engineRef.current?.toggleHide()}
                  className={`w-14 h-11 rounded-xl border flex flex-col items-center justify-center text-[10px] font-bold shadow ${
                    hud.isHiding
                      ? 'bg-emerald-500 border-emerald-200 text-slate-950'
                      : 'bg-slate-950/85 border-slate-700 text-emerald-300'
                  }`}
                >
                  <EyeOff className="w-4 h-4" />
                  <span>{hud.isHiding ? t.unhide : t.hide}</span>
                </button>
                <button
                  onClick={() => engineRef.current?.toggleRun()}
                  className={`w-13 h-11 rounded-xl border flex flex-col items-center justify-center text-[10px] font-bold shadow ${
                    hud.isRunning
                      ? 'bg-amber-400 border-amber-200 text-slate-950'
                      : 'bg-slate-950/85 border-slate-700 text-slate-200'
                  }`}
                >
                  <Footprints className="w-4 h-4" />
                  <span>{t.run}</span>
                </button>
                <button
                  onClick={() => engineRef.current?.toggleSit()}
                  className={`w-13 h-11 rounded-xl border flex flex-col items-center justify-center text-[10px] font-bold shadow ${
                    hud.isSitting
                      ? 'bg-sky-400 border-sky-200 text-slate-950'
                      : 'bg-slate-950/85 border-slate-700 text-slate-200'
                  }`}
                >
                  <span className="text-xs leading-none">🪑</span>
                  <span>{t.sit}</span>
                </button>
                <button
                  onClick={() => engineRef.current?.toggleShayi()}
                  className={`w-13 h-11 rounded-xl border flex flex-col items-center justify-center text-[10px] font-bold shadow ${
                    hud.isDancingShayi
                      ? 'bg-amber-400 border-rose-300 text-slate-950'
                      : 'bg-slate-950/85 border-amber-500/60 text-amber-300'
                  }`}
                >
                  <Music2 className="w-4 h-4" />
                  <span>{hud.isDancingShayi ? t.stopShayi : t.shayi}</span>
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => engineRef.current?.triggerPunch()}
                  className="w-14 h-14 rounded-2xl bg-rose-600/95 active:bg-rose-500 border border-rose-400 flex flex-col items-center justify-center text-white text-[11px] font-extrabold shadow-lg active:scale-95 transition-transform"
                >
                  <Swords className="w-5 h-5" />
                  <span>{t.punch}</span>
                </button>
                <button
                  onClick={() => engineRef.current?.triggerUseAction()}
                  className="w-14 h-14 rounded-2xl bg-purple-600/95 active:bg-purple-500 border border-purple-400 flex flex-col items-center justify-center text-white text-[11px] font-bold shadow-lg active:scale-95 transition-transform"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>{t.use}</span>
                </button>
                <button
                  onClick={() => engineRef.current?.triggerJump()}
                  className="w-14 h-14 rounded-2xl bg-amber-400 active:bg-amber-300 border border-amber-200 flex flex-col items-center justify-center text-slate-950 text-[11px] font-extrabold shadow-lg active:scale-95 transition-transform"
                >
                  <ArrowUp className="w-6 h-6" />
                  <span>{t.jump}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      ) : null}
    </div>
  );
}

import { useState } from 'react';
import { FolderOpen, Home, Play, Save, Volume2, VolumeX, X } from 'lucide-react';
import { GameSettings, KURDISTAN_CITIES, SaveSlotData, TEXT } from '../game/types';

interface PauseSettingsModalProps {
  mode: 'pause' | 'settings_only' | 'load_only';
  settings: GameSettings;
  saveSlots: Array<SaveSlotData | null>;
  onClose: () => void;
  onUpdateSettings: (next: GameSettings) => void;
  onSaveSlot: (slotId: number) => void;
  onLoadSlot: (data: SaveSlotData) => void;
  onReturnTitle: () => void;
}

export function PauseSettingsModal({
  mode,
  settings,
  saveSlots,
  onClose,
  onUpdateSettings,
  onSaveSlot,
  onLoadSlot,
  onReturnTitle,
}: PauseSettingsModalProps) {
  const t = TEXT[settings.language];
  const [tab, setTab] = useState<'main' | 'settings' | 'saves'>(
    mode === 'settings_only' ? 'settings' : mode === 'load_only' ? 'saves' : 'main'
  );

  const patch = (p: Partial<GameSettings>) => {
    onUpdateSettings({ ...settings, ...p });
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/80 pointer-events-auto">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <h2 className="text-lg font-bold text-white">
            {tab === 'settings' ? t.settings : tab === 'saves' ? t.saveGame : t.pause}
          </h2>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs when in full Pause */}
        {mode === 'pause' ? (
          <div className="flex items-center gap-2 px-5 py-2.5 bg-slate-950/60 border-b border-slate-800">
            <button
              onClick={() => setTab('main')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                tab === 'main' ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {t.pause}
            </button>
            <button
              onClick={() => setTab('settings')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                tab === 'settings' ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {t.settings}
            </button>
            <button
              onClick={() => setTab('saves')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                tab === 'saves' ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {t.saveGame} / Load
            </button>
          </div>
        ) : null}

        <div className="p-5 overflow-y-auto space-y-4">
          {tab === 'main' ? (
            <div className="flex flex-col gap-3">
              <button
                onClick={onClose}
                className="w-full py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-base flex items-center justify-center gap-2"
              >
                <Play className="w-5 h-5 fill-slate-950" />
                <span>{t.resume}</span>
              </button>
              <button
                onClick={() => setTab('saves')}
                className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4 text-emerald-400" />
                <span>{t.saveGame}</span>
              </button>
              <button
                onClick={() => setTab('settings')}
                className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm"
              >
                {t.settings}
              </button>
              <button
                onClick={onReturnTitle}
                className="w-full py-3 rounded-xl bg-rose-950/70 hover:bg-rose-900 border border-rose-700/60 text-rose-200 font-semibold text-sm flex items-center justify-center gap-2"
              >
                <Home className="w-4 h-4" />
                <span>{t.backTitle}</span>
              </button>
            </div>
          ) : null}

          {tab === 'settings' ? (
            <div className="space-y-4 text-sm">
              {/* Language */}
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-300 font-semibold">{t.language}</span>
                <div className="flex gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
                  <button
                    onClick={() => patch({ language: 'ckb' })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                      settings.language === 'ckb' ? 'bg-amber-400 text-slate-950' : 'text-slate-300'
                    }`}
                  >
                    کوردی
                  </button>
                  <button
                    onClick={() => patch({ language: 'en' })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                      settings.language === 'en' ? 'bg-amber-400 text-slate-950' : 'text-slate-300'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>

              {/* Kurdistan City */}
              <div className="space-y-2 pt-1 border-t border-slate-800">
                <span className="text-slate-300 font-semibold block">
                  {settings.language === 'ckb' ? 'شاری کوردستان' : 'Kurdistan City'}
                </span>
                <div className="flex flex-wrap gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
                  {KURDISTAN_CITIES.map((c) => {
                    const active = settings.cityId === c.id;
                    return (
                      <button
                        key={c.id}
                        onClick={() => patch({ cityId: c.id })}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                          active ? 'text-slate-950' : 'text-slate-300 hover:bg-slate-800'
                        }`}
                        style={active ? { backgroundColor: c.accentHex } : undefined}
                      >
                        {settings.language === 'ckb' ? c.nameCkb : c.nameEn}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* FPS 20 / 30 / 60 */}
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-300 font-semibold">{t.fpsMode}</span>
                <div className="flex gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
                  <button
                    onClick={() => patch({ fpsLimit: 20 })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold font-display ${
                      settings.fpsLimit === 20 ? 'bg-emerald-400 text-slate-950' : 'text-slate-300'
                    }`}
                  >
                    20 FPS
                  </button>
                  <button
                    onClick={() => patch({ fpsLimit: 30 })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold font-display ${
                      settings.fpsLimit === 30 ? 'bg-sky-400 text-slate-950' : 'text-slate-300'
                    }`}
                  >
                    30 FPS
                  </button>
                  <button
                    onClick={() => patch({ fpsLimit: 60 })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold font-display ${
                      settings.fpsLimit === 60 ? 'bg-sky-400 text-slate-950' : 'text-slate-300'
                    }`}
                  >
                    60 FPS
                  </button>
                </div>
              </div>

              {/* Graphics Quality */}
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-300 font-semibold">{t.graphics}</span>
                <div className="flex gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
                  <button
                    onClick={() => patch({ graphicsQuality: 'mobile' })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                      settings.graphicsQuality === 'mobile' ? 'bg-emerald-400 text-slate-950' : 'text-slate-300'
                    }`}
                  >
                    {t.mobileOpt}
                  </button>
                  <button
                    onClick={() => patch({ graphicsQuality: 'high' })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                      settings.graphicsQuality === 'high' ? 'bg-emerald-400 text-slate-950' : 'text-slate-300'
                    }`}
                  >
                    {t.high}
                  </button>
                </div>
              </div>

              {/* Weather */}
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-300 font-semibold">{t.weather}</span>
                <div className="flex gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
                  {(['auto', 'sunny', 'rain'] as const).map((w) => (
                    <button
                      key={w}
                      onClick={() => patch({ weatherMode: w })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                        settings.weatherMode === w ? 'bg-amber-400 text-slate-950' : 'text-slate-300'
                      }`}
                    >
                      {w === 'auto' ? t.auto : w === 'sunny' ? t.sunny : t.rain}
                    </button>
                  ))}
                </div>
              </div>

              {/* Time of Day */}
              <div className="space-y-2 pt-1 border-t border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300 font-semibold">{t.timeOfDay}</span>
                  <span className="font-display text-amber-400 tabular-nums">
                    {String(Math.floor(settings.timeOfDay)).padStart(2, '0')}:00
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={23.9}
                  step={0.5}
                  value={settings.timeOfDay}
                  onChange={(e) => patch({ timeOfDay: Number(e.target.value) })}
                  className="w-full accent-amber-400"
                />
                <label className="flex items-center justify-between text-xs text-slate-400 cursor-pointer">
                  <span>{t.autoTime}</span>
                  <input
                    type="checkbox"
                    checked={settings.autoTimeCycle}
                    onChange={(e) => patch({ autoTimeCycle: e.target.checked })}
                    className="w-4 h-4 accent-amber-400"
                  />
                </label>
              </div>

              {/* Camera Sensitivity & Audio */}
              <div className="space-y-2 pt-1 border-t border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300 font-semibold">{t.camSens}</span>
                  <span className="font-display text-sky-400 tabular-nums">
                    {settings.cameraSensitivity.toFixed(1)}x
                  </span>
                </div>
                <input
                  type="range"
                  min={0.4}
                  max={2.0}
                  step={0.1}
                  value={settings.cameraSensitivity}
                  onChange={(e) => patch({ cameraSensitivity: Number(e.target.value) })}
                  className="w-full accent-sky-400"
                />
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-slate-800">
                <span className="text-slate-300 font-semibold">{t.sound}</span>
                <button
                  onClick={() => patch({ soundEnabled: !settings.soundEnabled })}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 ${
                    settings.soundEnabled ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  <span>{settings.soundEnabled ? 'ON' : 'OFF'}</span>
                </button>
              </div>
            </div>
          ) : null}

          {tab === 'saves' ? (
            <div className="space-y-3">
              {[0, 1, 2].map((slotIdx) => {
                const slot = saveSlots[slotIdx];
                return (
                  <div
                    key={slotIdx}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800"
                  >
                    <div>
                      <div className="font-bold text-sm text-white">
                        {t.slot} {slotIdx + 1}
                      </div>
                      {slot ? (
                        <div className="text-xs text-slate-400 mt-0.5 tabular-nums">
                          {slot.cash.toLocaleString()} {settings.language === 'ckb' ? 'دینار' : 'IQD'} · {slot.savedAt}
                        </div>
                      ) : (
                        <div className="text-xs text-slate-500 mt-0.5">{t.emptySlot}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {mode !== 'load_only' ? (
                        <button
                          onClick={() => onSaveSlot(slotIdx + 1)}
                          className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 min-h-[40px]"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Save</span>
                        </button>
                      ) : null}
                      {slot ? (
                        <button
                          onClick={() => onLoadSlot(slot)}
                          className="px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 min-h-[40px]"
                        >
                          <FolderOpen className="w-3.5 h-3.5" />
                          <span>Load</span>
                        </button>
                      ) : null}
                    </div>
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

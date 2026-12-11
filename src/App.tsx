import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityModal } from './components/ActivityModal';
import { FullMapModal } from './components/FullMapModal';
import { GameHUD } from './components/GameHUD';
import { HouseModal, SafehouseOverlay } from './components/HouseModal';
import { NpcChatModal } from './components/NpcChatModal';
import { PauseSettingsModal } from './components/PauseSettingsModal';
import { PhoneMissionModal } from './components/PhoneMissionModal';
import { ShopModal } from './components/ShopModal';
import { TitleScreen } from './components/TitleScreen';
import { GameEngine } from './game/engine';
import {
  DEFAULT_CUSTOMIZATION,
  DEFAULT_SETTINGS,
  GameSettings,
  HudState,
  KurdistanCityId,
  MissionType,
  NpcConfrontationInfo,
  PlayerCustomization,
  SaveSlotData,
  ShopType,
} from './game/types';

function readSaveSlots(): Array<SaveSlotData | null> {
  return [1, 2, 3].map((id) => {
    try {
      const raw = localStorage.getItem(`arez_city_save_${id}`);
      return raw ? (JSON.parse(raw) as SaveSlotData) : null;
    } catch {
      return null;
    }
  });
}

function readSettings(): GameSettings {
  try {
    const raw = localStorage.getItem('arez_city_settings');
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [screen, setScreen] = useState<'title' | 'playing'>('title');
  const [settings, setSettings] = useState<GameSettings>(() => readSettings());
  const [playerName, setPlayerName] = useState<string>(() => localStorage.getItem('arez_city_player_name') ?? '');
  const [saveSlots, setSaveSlots] = useState<Array<SaveSlotData | null>>(() => readSaveSlots());
  const [activeShop, setActiveShop] = useState<ShopType | null>(null);
  const [pauseMode, setPauseMode] = useState<'pause' | 'settings_only' | 'load_only' | null>(null);
  const [activitiesOpen, setActivitiesOpen] = useState(false);
  const [fullMapOpen, setFullMapOpen] = useState(false);
  const [houseModal, setHouseModal] = useState<{ open: boolean; houseId: string | null }>({
    open: false,
    houseId: null,
  });
  const [phoneModal, setPhoneModal] = useState<{ open: boolean; briefingType: MissionType | null }>({
    open: false,
    briefingType: null,
  });
  const [npcConfrontation, setNpcConfrontation] = useState<NpcConfrontationInfo | null>(null);

  const [hud, setHud] = useState<HudState>({
    cityId: settings.cityId,
    cash: 350,
    health: 100,
    wantedStars: 0,
    bustedProgress: 0,
    inVehicle: false,
    vehicleType: null,
    speedKmh: 0,
    cameraMode: 'third',
    isSitting: false,
    isRunning: false,
    isDancingShayi: false,
    isHiding: false,
    hidingHouseId: null,
    stealthClearProgress: 0,
    spottedByPolice: false,
    timeOfDay: settings.timeOfDay,
    isNight: false,
    weather: 'sunny',
    activeGadget: 'hand',
    ownedGadgets: ['hand', 'basketball'],
    ownedVehicles: ['sedan'],
    ownedHouses: [],
    completedMissionTypes: [],
    playerSpouse: null,
    npcMarriagesCount: 0,
    activeShayiLabel: null,
    customWaypoint: null,
    nearbyNpc: null,
    nearbyPrompt: null,
    activeMission: null,
    toast: null,
    fpsActual: 60,
  });

  const handleOpenShop = useCallback((shop: ShopType) => {
    engineRef.current?.setPaused(true);
    setActiveShop(shop);
  }, []);

  const handleOpenHouse = useCallback((houseId: string | null) => {
    engineRef.current?.setPaused(true);
    setHouseModal({ open: true, houseId });
  }, []);

  const handleRequestMissionBriefing = useCallback((type: MissionType) => {
    engineRef.current?.setPhoneOpen(true);
    engineRef.current?.setPaused(true);
    setPhoneModal({ open: true, briefingType: type });
  }, []);

  const handleNpcConfrontation = useCallback((info: NpcConfrontationInfo) => {
    engineRef.current?.setPaused(true);
    setNpcConfrontation(info);
  }, []);

  const handlePauseRequest = useCallback(() => {
    setScreen((curr) => {
      if (curr === 'playing') {
        setPauseMode((prev) => {
          const next = prev ? null : 'pause';
          engineRef.current?.setPaused(Boolean(next));
          return next;
        });
      }
      return curr;
    });
  }, []);

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const engine = new GameEngine(container, settings, DEFAULT_CUSTOMIZATION, {
      onHudUpdate: (nextHud) => setHud(nextHud),
      onOpenShop: handleOpenShop,
      onOpenHouse: (houseId) => handleOpenHouse(houseId),
      onRequestMissionBriefing: handleRequestMissionBriefing,
      onNpcConfrontation: handleNpcConfrontation,
      onPauseRequest: handlePauseRequest,
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // Mount 3D engine once so React UI updates never tear down WebGL context
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUpdateSettings = (next: GameSettings) => {
    setSettings(next);
    localStorage.setItem('arez_city_settings', JSON.stringify(next));
    engineRef.current?.updateSettings(next);
  };

  const handleStartNew = (chosenName: string, chosenCity: KurdistanCityId) => {
    const clean = chosenName.trim() || (settings.language === 'ckb' ? 'ئارێز' : 'Arez');
    setPlayerName(clean);
    localStorage.setItem('arez_city_player_name', clean);
    if (chosenCity !== settings.cityId) {
      handleUpdateSettings({ ...settings, cityId: chosenCity });
    }
    engineRef.current?.startGame();
    setScreen('playing');
  };

  const handleLoadSlot = (data: SaveSlotData) => {
    if (data.playerName) {
      setPlayerName(data.playerName);
      localStorage.setItem('arez_city_player_name', data.playerName);
    }
    if (data.cityId && data.cityId !== settings.cityId) {
      handleUpdateSettings({ ...settings, cityId: data.cityId });
    }
    engineRef.current?.loadSaveSlot(data);
    setPauseMode(null);
    setScreen('playing');
  };

  const handleSaveSlot = (slotId: number) => {
    if (!engineRef.current) return;
    engineRef.current.exportSaveSlot(slotId, playerName);
    setSaveSlots(readSaveSlots());
  };

  const latestSave = saveSlots.find((s) => s !== null) ?? null;

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden bg-slate-950">
      {/* Isolated WebGL Canvas Container */}
      <div ref={canvasMountRef} className="absolute inset-0 w-full h-full" />

      {/* Title Screen */}
      {screen === 'title' ? (
        <TitleScreen
          language={settings.language}
          playerName={playerName}
          selectedCity={settings.cityId}
          latestSave={latestSave}
          onSelectCity={(cityId) => handleUpdateSettings({ ...settings, cityId })}
          onStartNew={handleStartNew}
          onContinue={handleLoadSlot}
          onOpenLoad={() => setPauseMode('load_only')}
          onOpenSettings={() => setPauseMode('settings_only')}
        />
      ) : null}

      {/* Active Gameplay HUD */}
      {screen === 'playing' ? (
        <GameHUD
          hud={hud}
          language={settings.language}
          engineRef={engineRef}
          onPause={() => {
            engineRef.current?.setPaused(true);
            setPauseMode('pause');
          }}
          onOpenPhone={() => {
            engineRef.current?.setPhoneOpen(true);
            engineRef.current?.setPaused(true);
            setPhoneModal({ open: true, briefingType: null });
          }}
          onOpenFullMap={() => {
            engineRef.current?.setPaused(true);
            setFullMapOpen(true);
          }}
          onOpenHouses={() => handleOpenHouse(null)}
          onOpenActivities={() => {
            engineRef.current?.setPaused(true);
            setActivitiesOpen(true);
          }}
          onOpenWardrobe={() => handleOpenShop('clothes')}
        />
      ) : null}

      {/* Safehouse Interior Overlay when Hiding Inside Owned Home */}
      {screen === 'playing' && hud.hidingHouseId ? (
        <SafehouseOverlay
          language={settings.language}
          houseId={hud.hidingHouseId}
          wantedStars={hud.wantedStars}
          stealthProgress={hud.stealthClearProgress}
          playerSpouse={hud.playerSpouse}
          isDancingShayi={hud.isDancingShayi}
          onToggleShayi={() => engineRef.current?.toggleShayi()}
          onRest={() => engineRef.current?.restInHouse()}
          onOpenWardrobe={() => handleOpenShop('clothes')}
          onOpenSave={() => {
            engineRef.current?.setPaused(true);
            setPauseMode('pause');
          }}
          onExit={() => engineRef.current?.exitOwnedHouse()}
        />
      ) : null}

      {/* Shops & Character Customization */}
      {activeShop ? (
        <ShopModal
          initialTab={activeShop}
          language={settings.language}
          cityId={hud.cityId}
          cash={hud.cash}
          customization={engineRef.current?.getCustomization() ?? DEFAULT_CUSTOMIZATION}
          ownedVehicles={hud.ownedVehicles}
          ownedGadgets={hud.ownedGadgets}
          activeGadget={hud.activeGadget}
          onClose={() => {
            setActiveShop(null);
            engineRef.current?.setPaused(false);
          }}
          onSaveCustom={(next: PlayerCustomization, cost: number) => {
            engineRef.current?.buyOutfitOrUpdateCustom(next, cost);
          }}
          onBuySpawnVehicle={(type, color) => {
            const ok = engineRef.current?.buyOrSpawnVehicle(type, color);
            if (ok) {
              setActiveShop(null);
              engineRef.current?.setPaused(false);
            }
          }}
          onBuyGadget={(g, price) => {
            engineRef.current?.buyOrEquipGadget(g, price);
          }}
          onBuyDrink={() => {
            engineRef.current?.buyEnergyDrink();
          }}
          onBuyTea={(item) => {
            engineRef.current?.buyTea(item);
          }}
        />
      ) : null}

      {/* City Activities & Missions Launcher */}
      {activitiesOpen ? (
        <ActivityModal
          language={settings.language}
          completedMissionTypes={hud.completedMissionTypes}
          onClose={() => {
            setActivitiesOpen(false);
            engineRef.current?.setPaused(false);
          }}
          onStartMission={(type) => {
            setActivitiesOpen(false);
            handleRequestMissionBriefing(type);
          }}
          onOpenShop={(shop) => {
            setActivitiesOpen(false);
            handleOpenShop(shop);
          }}
        />
      ) : null}

      {/* GTA V / SA Smartphone & Mission Briefing Call */}
      {phoneModal.open ? (
        <PhoneMissionModal
          language={settings.language}
          playerName={playerName}
          initialBriefingType={phoneModal.briefingType}
          completedMissionTypes={hud.completedMissionTypes}
          onBeginClose={() => {
            engineRef.current?.setPhoneOpen(false);
          }}
          onClose={() => {
            setPhoneModal({ open: false, briefingType: null });
            engineRef.current?.setPhoneOpen(false);
            engineRef.current?.setPaused(false);
          }}
          onAcceptMission={(type) => {
            engineRef.current?.startMission(type);
          }}
          onOpenMap={() => {
            setPhoneModal({ open: false, briefingType: null });
            engineRef.current?.setPhoneOpen(false);
            setFullMapOpen(true);
          }}
          onOpenHouses={() => {
            setPhoneModal({ open: false, briefingType: null });
            engineRef.current?.setPhoneOpen(false);
            handleOpenHouse(null);
          }}
          onOpenShop={(shop) => {
            setPhoneModal({ open: false, briefingType: null });
            engineRef.current?.setPhoneOpen(false);
            handleOpenShop(shop);
          }}
        />
      ) : null}

      {/* Real Estate & Buyable Houses Modal */}
      {houseModal.open ? (
        <HouseModal
          language={settings.language}
          cityId={hud.cityId}
          cash={hud.cash}
          ownedHouses={hud.ownedHouses}
          focusedHouseId={houseModal.houseId}
          onClose={() => {
            setHouseModal({ open: false, houseId: null });
            engineRef.current?.setPaused(false);
          }}
          onBuyHouse={(id) => engineRef.current?.buyHouse(id)}
          onEnterHouse={(id) => engineRef.current?.enterOwnedHouse(id)}
          onSetGpsToHouse={(x, z) => engineRef.current?.setCustomWaypoint(x, z)}
        />
      ) : null}

      {/* NPC AI Chat & Confrontation Modal */}
      {npcConfrontation ? (
        <NpcChatModal
          language={settings.language}
          cityId={hud.cityId}
          playerName={playerName}
          cash={hud.cash}
          playerSpouse={hud.playerSpouse}
          info={npcConfrontation}
          onApologize={() => {
            engineRef.current?.resolveNpcConfrontation(npcConfrontation.npcIndex, 'apologize');
            setNpcConfrontation(null);
            engineRef.current?.setPaused(false);
          }}
          onTellPolice={() => {
            engineRef.current?.resolveNpcConfrontation(npcConfrontation.npcIndex, 'police');
            setNpcConfrontation(null);
            engineRef.current?.setPaused(false);
          }}
          onMarryWithMarayi={(amount) => {
            const ok = engineRef.current?.marryNpcWithMarayi(npcConfrontation.npcIndex, amount);
            if (ok) {
              setNpcConfrontation(null);
              engineRef.current?.setPaused(false);
            }
          }}
          onArrangeNpcMarriage={() => {
            engineRef.current?.arrangeNpcMarriage(npcConfrontation.npcIndex);
            setNpcConfrontation(null);
            engineRef.current?.setPaused(false);
          }}
          onStartShayi={() => {
            engineRef.current?.toggleShayi(true);
            setNpcConfrontation(null);
            engineRef.current?.setPaused(false);
          }}
          onClose={() => {
            setNpcConfrontation(null);
            engineRef.current?.setPaused(false);
          }}
        />
      ) : null}

      {/* Interactive Full-Screen City Map with Tap GPS Pin */}
      {fullMapOpen ? (
        <FullMapModal
          language={settings.language}
          cityId={hud.cityId}
          engineRef={engineRef}
          hasCustomPin={Boolean(hud.customWaypoint)}
          onClose={() => {
            setFullMapOpen(false);
            engineRef.current?.setPaused(false);
          }}
        />
      ) : null}

      {/* Pause, Settings (30/60 FPS, Weather, Time), and Save/Load Slots */}
      {pauseMode ? (
        <PauseSettingsModal
          mode={pauseMode}
          settings={settings}
          saveSlots={saveSlots}
          onClose={() => {
            setPauseMode(null);
            if (screen === 'playing') engineRef.current?.setPaused(false);
          }}
          onUpdateSettings={handleUpdateSettings}
          onSaveSlot={handleSaveSlot}
          onLoadSlot={handleLoadSlot}
          onReturnTitle={() => {
            setPauseMode(null);
            engineRef.current?.returnToTitle();
            setScreen('title');
          }}
        />
      ) : null}
    </div>
  );
}

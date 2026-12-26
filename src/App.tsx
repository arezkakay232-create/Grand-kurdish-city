import { useCallback, useEffect, useRef, useState } from 'react';
import { Heart, X } from 'lucide-react';
import { ActivityModal } from './components/ActivityModal';
import { BabyBirthModal } from './components/BabyBirthModal';
import { BankModal } from './components/BankModal';
import { FullMapModal } from './components/FullMapModal';
import { GameHUD } from './components/GameHUD';
import { HouseModal, SafehouseOverlay } from './components/HouseModal';
import { NpcChatModal } from './components/NpcChatModal';
import { PauseSettingsModal } from './components/PauseSettingsModal';
import { PhoneMissionModal } from './components/PhoneMissionModal';
import { ShopModal } from './components/ShopModal';
import { TaxiDestinationModal } from './components/TaxiDestinationModal';
import { TitleScreen } from './components/TitleScreen';
import { GameEngine } from './game/engine';
import {
  BirthAnnouncementInfo,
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
  getNpcDialect,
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
  const [selectedGender, setSelectedGender] = useState<'boy' | 'girl'>(() =>
    localStorage.getItem('arez_city_player_gender') === 'girl' ? 'girl' : 'boy'
  );
  const [saveSlots, setSaveSlots] = useState<Array<SaveSlotData | null>>(() => readSaveSlots());
  const [activeShop, setActiveShop] = useState<ShopType | null>(null);
  const [pauseMode, setPauseMode] = useState<'pause' | 'settings_only' | 'load_only' | null>(null);
  const [activitiesOpen, setActivitiesOpen] = useState(false);
  const [fullMapOpen, setFullMapOpen] = useState(false);
  const [houseModal, setHouseModal] = useState<{ open: boolean; houseId: string | null }>({
    open: false,
    houseId: null,
  });
  const [phoneModal, setPhoneModal] = useState<{
    open: boolean;
    briefingType: MissionType | null;
    girlNpcIndex?: number | null;
  }>({
    open: false,
    briefingType: null,
    girlNpcIndex: null,
  });
  const [npcConfrontation, setNpcConfrontation] = useState<NpcConfrontationInfo | null>(null);
  const [birthAnnouncement, setBirthAnnouncement] = useState<BirthAnnouncementInfo | null>(null);

  const [hud, setHud] = useState<HudState>({
    cityId: settings.cityId,
    cash: 350,
    bankBalance: 0,
    hasAtmCard: false,
    salaryAmount: 250,
    salaryCooldownSec: 0,
    health: 100,
    wantedStars: 0,
    bustedProgress: 0,
    inVehicle: false,
    vehicleType: null,
    gear: 'D',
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
    girlContacts: [],
    isSleeping: false,
    gameDay: 1,
    hairGrowthDays: 0,
    spouseFollowMode: 'follow',
    childFollowMode: 'follow',
    teaServiceActive: false,
    familyBaby: null,
    isBirthScene: false,
    ambulanceLaborActive: false,
    npcMarriagesCount: 0,
    activeShayiLabel: null,
    customWaypoint: null,
    taxiState: {
      phase: 'idle',
      distanceMeters: 0,
      fare: 25,
      driverNameCkb: 'کاک هێمن (تاکسی)',
      driverNameEn: 'Kak Hemn (Taxi)',
      destLabelCkb: null,
      destLabelEn: null,
    },
    nearbyNpc: null,
    nearbyPrompt: null,
    activeMission: null,
    toast: null,
    incomingProposal: null,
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

    const initialCustom: PlayerCustomization =
      selectedGender === 'girl'
        ? {
            ...DEFAULT_CUSTOMIZATION,
            gender: 'girl',
            shirtColor: '#e11d48',
            pantsColor: '#e11d48',
            sashColor: '#fbbf24',
            hatStyle: 'jamadani',
            hatColor: '#f8fafc',
            hairStyle: 'long',
            beardStyle: 'none',
          }
        : DEFAULT_CUSTOMIZATION;

    const engine = new GameEngine(container, settings, initialCustom, {
      onHudUpdate: (nextHud) => setHud(nextHud),
      onOpenShop: handleOpenShop,
      onOpenHouse: (houseId) => handleOpenHouse(houseId),
      onRequestMissionBriefing: handleRequestMissionBriefing,
      onNpcConfrontation: handleNpcConfrontation,
      onPauseRequest: handlePauseRequest,
      onBirthAnnouncement: (info) => setBirthAnnouncement(info),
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

  const handleSelectGender = (gender: 'boy' | 'girl') => {
    setSelectedGender(gender);
    localStorage.setItem('arez_city_player_gender', gender);
    engineRef.current?.setPlayerGender(gender);
  };

  const handleStartNew = (
    chosenName: string,
    chosenCity: KurdistanCityId,
    chosenGender: 'boy' | 'girl'
  ) => {
    const clean = chosenName.trim() || (settings.language === 'ckb' ? 'ئارێز' : 'Arez');
    setPlayerName(clean);
    localStorage.setItem('arez_city_player_name', clean);
    handleSelectGender(chosenGender);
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
    if (data.customization?.gender) {
      setSelectedGender(data.customization.gender);
      localStorage.setItem('arez_city_player_gender', data.customization.gender);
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
          selectedGender={selectedGender}
          selectedCity={settings.cityId}
          latestSave={latestSave}
          onSelectGender={handleSelectGender}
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
          gameDay={hud.gameDay}
          hairGrowthDays={hud.hairGrowthDays}
          spouseFollowMode={hud.spouseFollowMode}
          childFollowMode={hud.childFollowMode}
          teaServiceActive={hud.teaServiceActive}
          familyBaby={hud.familyBaby}
          ambulanceLaborActive={hud.ambulanceLaborActive}
          isDancingShayi={hud.isDancingShayi}
          isSleeping={hud.isSleeping}
          onToggleSpouseFollow={(mode) => engineRef.current?.setSpouseFollowMode(mode)}
          onToggleChildFollow={(mode) => engineRef.current?.setChildFollowMode(mode)}
          onAskSpouseTea={() => engineRef.current?.requestTeaFromSpouse()}
          onCallAmbulance={() => engineRef.current?.callAmbulanceForBirth()}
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

      {/* Central Bank & Street ATM Modal */}
      {activeShop === 'bank' || activeShop === 'atm' ? (
        <BankModal
          mode={activeShop}
          language={settings.language}
          playerName={playerName}
          cash={hud.cash}
          bankBalance={hud.bankBalance}
          hasAtmCard={hud.hasAtmCard}
          salaryAmount={hud.salaryAmount}
          salaryCooldownSec={hud.salaryCooldownSec}
          onIssueCard={() => engineRef.current?.issueAtmCard() ?? false}
          onDeposit={(amount) => engineRef.current?.depositToBank(amount) ?? false}
          onWithdraw={(amount) => engineRef.current?.withdrawFromBank(amount) ?? false}
          onCollectSalary={() => engineRef.current?.collectSalary() ?? false}
          onSetGpsToBank={() => engineRef.current?.setGpsToBank()}
          onClose={() => {
            setActiveShop(null);
            engineRef.current?.setPaused(false);
          }}
        />
      ) : null}

      {/* Shops & Character Customization */}
      {activeShop && activeShop !== 'bank' && activeShop !== 'atm' ? (
        <ShopModal
          initialTab={activeShop}
          language={settings.language}
          cityId={hud.cityId}
          cash={hud.cash}
          wantedStars={hud.wantedStars}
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
          onApplyHaircut={(patch, cost) => {
            if (engineRef.current?.applyHaircut(patch, cost)) {
              setActiveShop(null);
              engineRef.current?.setPaused(false);
            }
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
            if (engineRef.current?.buyEnergyDrink()) {
              setActiveShop(null);
              engineRef.current?.setPaused(false);
            }
          }}
          onBuyTea={(item) => {
            if (engineRef.current?.buyTea(item)) {
              setActiveShop(null);
              engineRef.current?.setPaused(false);
            }
          }}
          onPoliceAction={(action) => engineRef.current?.callPoliceFromPhone(action) ?? false}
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
          cityId={hud.cityId}
          playerName={playerName}
          cash={hud.cash}
          wantedStars={hud.wantedStars}
          initialBriefingType={phoneModal.briefingType}
          initialGirlNpcIndex={phoneModal.girlNpcIndex}
          completedMissionTypes={hud.completedMissionTypes}
          girlContacts={hud.girlContacts}
          playerSpouse={hud.playerSpouse}
          spouseFollowMode={hud.spouseFollowMode}
          childFollowMode={hud.childFollowMode}
          familyBaby={hud.familyBaby}
          onBeginClose={() => {
            engineRef.current?.setPhoneCameraMode(false, false, 1);
            engineRef.current?.setPhoneOpen(false);
          }}
          onClose={() => {
            setPhoneModal({ open: false, briefingType: null, girlNpcIndex: null });
            engineRef.current?.setPhoneCameraMode(false, false, 1);
            engineRef.current?.setPhoneOpen(false);
            engineRef.current?.setPaused(false);
          }}
          onAcceptMission={(type) => {
            engineRef.current?.startMission(type);
          }}
          onOpenMap={() => {
            setPhoneModal({ open: false, briefingType: null, girlNpcIndex: null });
            engineRef.current?.setPhoneOpen(false);
            setFullMapOpen(true);
          }}
          onOpenHouses={() => {
            setPhoneModal({ open: false, briefingType: null, girlNpcIndex: null });
            engineRef.current?.setPhoneOpen(false);
            handleOpenHouse(null);
          }}
          onOpenShop={(shop) => {
            setPhoneModal({ open: false, briefingType: null, girlNpcIndex: null });
            engineRef.current?.setPhoneOpen(false);
            handleOpenShop(shop);
          }}
          onCallPolice={(action) => engineRef.current?.callPoliceFromPhone(action) ?? false}
          onCallAmbulance={() => engineRef.current?.callAmbulanceForBirth() ?? false}
          onToggleSpouseFollow={(mode) => engineRef.current?.setSpouseFollowMode(mode)}
          onToggleChildFollow={(mode) => engineRef.current?.setChildFollowMode(mode)}
          onAskSpouseTea={() => engineRef.current?.requestTeaFromSpouse() ?? false}
          onCallTaxi={() => engineRef.current?.callTaxiFromPhone()}
          onDialCode={(code) => engineRef.current?.applyPhoneDialCode(code) ?? 'unknown'}
          onSetCameraMode={(active, selfie, zoom) =>
            engineRef.current?.setPhoneCameraMode(active, selfie, zoom)
          }
          onCaptureFrame={(filter, highRes) =>
            engineRef.current?.capturePhoneFrame(filter, highRes) ?? null
          }
        />
      ) : null}

      {/* Phone Taxi Interactive Destination Picker when seated in front seat */}
      {screen === 'playing' && hud.taxiState.phase === 'choosing_dest' ? (
        <TaxiDestinationModal
          language={settings.language}
          cityId={hud.cityId}
          driverNameCkb={hud.taxiState.driverNameCkb}
          driverNameEn={hud.taxiState.driverNameEn}
          fare={hud.taxiState.fare}
          cash={hud.cash}
          engineRef={engineRef}
          onSelectDestination={(x, z, labelCkb, labelEn) =>
            engineRef.current?.setTaxiDestination(x, z, labelCkb, labelEn)
          }
          onExitTaxi={() => engineRef.current?.exitTaxiRide()}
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
          playerGender={selectedGender}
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
          onAffectionBoost={(delta) => {
            engineRef.current?.boostNpcAffection(npcConfrontation.npcIndex, delta);
          }}
          onCollectPhoneNumber={(npcIndex) => {
            const saved = engineRef.current?.collectGirlPhoneNumber(npcIndex);
            if (saved) {
              setNpcConfrontation((curr) =>
                curr ? { ...curr, hasPhoneNumber: true, phoneNumber: saved.phoneNumber } : null
              );
            }
          }}
          onCallGirlOnPhone={(npcIndex) => {
            engineRef.current?.collectGirlPhoneNumber(npcIndex);
            setNpcConfrontation(null);
            engineRef.current?.setPhoneOpen(true);
            engineRef.current?.setPaused(true);
            setPhoneModal({ open: true, briefingType: null, girlNpcIndex: npcIndex });
          }}
          onToggleSpouseFollow={(mode) => engineRef.current?.setSpouseFollowMode(mode)}
          onToggleChildFollow={(mode) => engineRef.current?.setChildFollowMode(mode)}
          onAskSpouseTea={() => engineRef.current?.requestTeaFromSpouse()}
          onCallAmbulance={() => engineRef.current?.callAmbulanceForBirth()}
          familyBaby={hud.familyBaby}
          onClose={() => {
            setNpcConfrontation(null);
            engineRef.current?.setPaused(false);
          }}
        />
      ) : null}

      {/* Hospital Doctor Newborn Hand-off & Baby Naming Modal */}
      {screen === 'playing' && birthAnnouncement ? (
        <BabyBirthModal
          language={settings.language}
          info={birthAnnouncement}
          onConfirmName={(name) => {
            engineRef.current?.confirmBabyName(name);
            setBirthAnnouncement(null);
          }}
        />
      ) : null}

      {/* Male NPC Love & Marriage Proposal Popup */}
      {screen === 'playing' &&
      selectedGender === 'girl' &&
      hud.incomingProposal &&
      !npcConfrontation &&
      !phoneModal.open &&
      !activeShop &&
      !houseModal.open ? (() => {
        const proposalDialect = getNpcDialect(hud.cityId, hud.incomingProposal.npcIndex);
        const proposalText =
          settings.language === 'ckb'
            ? proposalDialect === 'badini'
              ? `«ئەز گەلەک حەز ژ تە دکەم! ئەڤ گوستیلا زێڕی و ${hud.incomingProposal.marayiGift} دینار مارەیی پێشکێشە — ئەرێ دێ هەڤژینیێ دگەل من کەی؟»`
              : proposalDialect === 'hawrami'
              ? `«من فرە تۆم گەرەکەن! ئەی گوستیلە زێڕە و ${hud.incomingProposal.marayiGift} دینار مارەییە پێشکەشەن — چەنیم هاوسەرگیری کەری؟»`
              : `«من زۆرم خۆشدەوێیت! ئەم ئەڵقە زێڕە و ${hud.incomingProposal.marayiGift} دینار مارەییە پێشکەشە — ئایا هاوسەرگیریم لەگەڵ دەکەیت؟»`
            : `"I really love you! Here is a golden ring & ${hud.incomingProposal.marayiGift} IQD Marayi — will you marry me?"`;
        const acceptText =
          settings.language === 'ckb'
            ? proposalDialect === 'badini'
              ? 'رازیمە — مارە و شایی!'
              : proposalDialect === 'hawrami'
              ? 'رازینا — مارەیی و شایی!'
              : 'ڕازیم — مارەیی و شایی!'
            : 'Yes! Marry & Dance Shayi!';
        const declineText =
          settings.language === 'ckb'
            ? proposalDialect === 'badini'
              ? 'نەخێر، ئەز رازی نینم'
              : proposalDialect === 'hawrami'
              ? 'نا، رازی نینا'
              : 'نەخێر، پێت ڕازی نیم'
            : "No, I don't accept";
        return (
          <div className="fixed bottom-24 sm:bottom-8 left-1/2 -translate-x-1/2 z-30 w-[92%] max-w-md pointer-events-auto">
            <div className="rounded-2xl bg-slate-900/95 border-2 border-rose-400 shadow-2xl p-4 backdrop-blur">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-400/50 flex items-center justify-center shrink-0">
                  <Heart className="w-6 h-6 text-rose-400 fill-rose-400 animate-pulse" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-white truncate">
                      {settings.language === 'ckb'
                        ? hud.incomingProposal.nameCkb
                        : hud.incomingProposal.nameEn}
                    </span>
                    <span className="text-xs font-bold text-amber-300 shrink-0">
                      +{hud.incomingProposal.marayiGift} {settings.language === 'ckb' ? 'دینار' : 'IQD'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs sm:text-sm text-rose-100 leading-relaxed">
                    {proposalText}
                  </p>
                </div>
              </div>

              <div className="mt-3.5 flex items-center gap-2.5">
                <button
                  onClick={() => engineRef.current?.acceptNpcProposal(hud.incomingProposal!.npcIndex)}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-lg active:scale-95 transition-transform min-h-[42px]"
                >
                  <Heart className="w-4 h-4 fill-white shrink-0" />
                  <span>{acceptText}</span>
                </button>
                <button
                  onClick={() => engineRef.current?.declineNpcProposal(hud.incomingProposal!.npcIndex)}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-1 min-h-[42px]"
                >
                  <X className="w-4 h-4" />
                  <span>{declineText}</span>
                </button>
              </div>
            </div>
          </div>
        );
      })() : null}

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

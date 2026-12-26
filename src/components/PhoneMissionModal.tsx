import { useEffect, useRef, useState } from 'react';
import {
  Ambulance,
  Armchair,
  ArrowLeft,
  Baby,
  Briefcase,
  Camera,
  CarTaxiFront,
  CheckCircle2,
  Coffee,
  Delete,
  Download,
  Footprints,
  Hash,
  Heart,
  Home,
  Images,
  Loader2,
  Map,
  PhoneCall,
  PhoneOff,
  Play,
  RefreshCw,
  Scissors,
  Send,
  ShieldAlert,
  Shirt,
  ShoppingBag,
  Siren,
  Smartphone,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  BabyInfo,
  GirlPhoneContact,
  KurdistanCityId,
  Language,
  MISSION_BRIEFINGS,
  MissionType,
  PhoneCameraFilter,
  PhonePhoto,
  ShopType,
  SpouseInfo,
  TEXT,
  getKurdistanCity,
  getNpcDialect,
} from '../game/types';

interface PhoneMissionModalProps {
  language: Language;
  cityId: KurdistanCityId;
  playerName: string;
  cash: number;
  wantedStars: number;
  initialBriefingType: MissionType | null;
  initialGirlNpcIndex?: number | null;
  completedMissionTypes: MissionType[];
  girlContacts: GirlPhoneContact[];
  playerSpouse?: SpouseInfo | null;
  spouseFollowMode?: 'follow' | 'home';
  childFollowMode?: 'follow' | 'home';
  familyBaby?: BabyInfo | null;
  onBeginClose?: () => void;
  onClose: () => void;
  onAcceptMission: (type: MissionType) => void;
  onOpenMap: () => void;
  onOpenHouses: () => void;
  onOpenShop: (shop: ShopType) => void;
  onCallPolice: (action: 'patrol' | 'calm' | 'clear') => boolean;
  onCallAmbulance?: () => boolean;
  onToggleSpouseFollow?: (mode: 'follow' | 'home') => void;
  onToggleChildFollow?: (mode: 'follow' | 'home') => void;
  onAskSpouseTea?: () => boolean;
  onCallTaxi: () => void;
  onDialCode: (code: string) => 'cash_1000' | 'cash_1000000' | 'cash_1000000000' | 'police' | 'ambulance' | 'unknown';
  onSetCameraMode: (active: boolean, selfie: boolean, zoom: number) => void;
  onCaptureFrame: (filter: PhoneCameraFilter, highRes: boolean) => string | null;
}

const PHOTOS_STORAGE_KEY = 'arez_city_phone_photos';

function loadSavedPhotos(): PhonePhoto[] {
  try {
    const raw = localStorage.getItem(PHOTOS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PhonePhoto[]) : [];
  } catch {
    return [];
  }
}

function CallerPortrait({
  shirtColor,
  hatColor,
  bg,
  isPolice,
}: {
  shirtColor: string;
  hatColor: string;
  bg: string;
  isPolice?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 80 80"
      className="w-16 h-16 rounded-2xl shrink-0 border-2 border-white/20 shadow-lg"
      style={{ backgroundColor: bg }}
    >
      <rect x="14" y="54" width="52" height="28" rx="12" fill={shirtColor} />
      <rect x="33" y="44" width="14" height="14" fill="#f1c27d" />
      <rect x="22" y="18" width="36" height="34" rx="10" fill="#f1c27d" />
      {isPolice ? (
        <>
          <rect x="19" y="9" width="42" height="13" rx="4" fill="#172554" />
          <rect x="19" y="19" width="44" height="4" rx="2" fill="#0f172a" />
          <circle cx="40" cy="15" r="3" fill="#facc15" />
        </>
      ) : (
        <>
          <rect x="17" y="10" width="46" height="14" rx="7" fill={hatColor} />
          <path d="M 19 17 L 61 17" stroke="#f8fafc" strokeWidth="2.5" strokeDasharray="4 3" />
          <rect x="20" y="21" width="40" height="4" rx="2" fill="#0f172a" opacity="0.25" />
        </>
      )}
      <circle cx="33" cy="34" r="3.4" fill="#ffffff" />
      <circle cx="47" cy="34" r="3.4" fill="#ffffff" />
      <circle cx="33" cy="34" r="1.8" fill="#0f172a" />
      <circle cx="47" cy="34" r="1.8" fill="#0f172a" />
      <path d="M 34 44 Q 40 48 46 44" stroke="#7f1d1d" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function GirlContactPortrait({ contact }: { contact: GirlPhoneContact }) {
  return (
    <svg
      viewBox="0 0 80 80"
      className="w-11 h-11 rounded-2xl shrink-0 border border-pink-400/40 bg-slate-800 shadow"
    >
      <rect x="14" y="54" width="52" height="28" rx="12" fill={contact.shirtColor} />
      <rect x="31" y="54" width="18" height="26" rx="4" fill="#facc15" opacity="0.45" />
      <rect x="16" y="20" width="48" height="44" rx="14" fill={contact.hairColor} />
      <rect x="33" y="44" width="14" height="14" fill={contact.skinColor} />
      <rect x="22" y="18" width="36" height="34" rx="10" fill={contact.skinColor} />
      <path d="M 20 26 Q 40 12 60 26 L 62 34 L 18 34 Z" fill={contact.hatColor} opacity="0.92" />
      <line x1="22" y1="27" x2="58" y2="27" stroke="#facc15" strokeWidth="2.5" />
      <circle cx="33" cy="34" r="3.4" fill="#ffffff" />
      <circle cx="47" cy="34" r="3.4" fill="#ffffff" />
      <circle cx="33" cy="34" r="1.8" fill="#0f172a" />
      <circle cx="47" cy="34" r="1.8" fill="#0f172a" />
      <path d="M 34 43 Q 40 48 46 43" stroke="#be185d" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

const CAMERA_FILTERS: Array<{ id: PhoneCameraFilter; labelCkb: string; labelEn: string }> = [
  { id: 'none', labelCkb: 'ئاسایی', labelEn: 'Normal' },
  { id: 'warm', labelCkb: 'گەرم', labelEn: 'Warm' },
  { id: 'night', labelCkb: 'شەو', labelEn: 'Cool' },
  { id: 'bw', labelCkb: 'ڕەش/سپی', labelEn: 'B&W' },
];

const DIALER_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

type PhoneApp = 'home' | 'dialer' | 'missions' | 'contacts' | 'girl_call' | 'police' | 'camera' | 'gallery';

function buildGirlPhoneGreeting(contact: GirlPhoneContact, displayName: string, language: Language): string {
  const dialect = getNpcDialect(contact.cityId, contact.npcIndex);
  const contactName = language === 'ckb' ? contact.nameCkb : contact.nameEn;
  const cityDef = getKurdistanCity(contact.cityId);
  if (language === 'ckb') {
    if (dialect === 'badini') {
      if (contact.isMarriedToPlayer && contact.isPregnant) {
        return `ئەلۆ خۆشتڤیا من ${displayName}! ئەز ${contactName} مە، ئەز گەلەک کەیفخۆشم چنکو مە دێ زارۆکەک هەبیت! بێژە چاوانی؟`;
      }
      if (contact.isMarriedToPlayer) {
        return `ئەلۆ هەڤژینێ من ${displayName}! ئەز ${contactName} مە ل ${cityDef.nameCkb}، زۆر بیرا تە دکەم!`;
      }
      return `ئەلۆ ${displayName}! ئەز ${contactName} مە ل ${cityDef.nameCkb}. گەلەک کەیفخۆشم تە پەیوەندی کری!`;
    }
    if (dialect === 'hawrami') {
      if (contact.isMarriedToPlayer && contact.isPregnant) {
        return `ئەلۆ ئازیزەکەم ${displayName}! من ${contactName}ـنا، فرە وەشحاڵەنا زارۆڵەما مێ! چەنی؟`;
      }
      if (contact.isMarriedToPlayer) {
        return `ئەلۆ هاوسەرەکەم ${displayName}! من ${contactName}ـنا چەنە ${cityDef.nameCkb}، فرە بیرت کەرو!`;
      }
      return `ئەلۆ ${displayName}! من ${contactName}ـنا چەنە ${cityDef.nameCkb}. خاس کەردت تەلەفۆنت پەی کەردا!`;
    }
    if (contact.isMarriedToPlayer && contact.isPregnant) {
      return `ئەلۆ ئازیزم ${displayName}! من ${contactName}ـم، زۆر دڵخۆشم بەوەی دووگیانم و چاوەڕێی منداڵەکەمانین! بڵێ چۆنی؟`;
    }
    if (contact.isMarriedToPlayer) {
      return `ئەلۆ گیانەکەم ${displayName}! من ${contactName}ـم لە ${cityDef.nameCkb}، بیرم دەکردی! چ باسە؟`;
    }
    return `ئەلۆ ${displayName}! من ${contactName}ـم لە ${cityDef.nameCkb}. زۆر دڵخۆشم کە تەلەفۆنت کرد!`;
  }
  if (contact.isMarriedToPlayer && contact.isPregnant) {
    return `Hello my love ${displayName}! It's ${contactName} calling — I'm so happy we're expecting a baby together! How are you?`;
  }
  if (contact.isMarriedToPlayer) {
    return `Hello my love ${displayName}! It's ${contactName} from ${cityDef.nameEn} — I missed you!`;
  }
  return `Hey ${displayName}! It's ${contactName} from ${cityDef.nameEn}. So glad you called!`;
}

export function PhoneMissionModal({
  language,
  cityId,
  playerName,
  cash,
  wantedStars,
  initialBriefingType,
  initialGirlNpcIndex,
  completedMissionTypes,
  girlContacts,
  playerSpouse,
  spouseFollowMode = 'follow',
  childFollowMode = 'follow',
  familyBaby,
  onBeginClose,
  onClose,
  onAcceptMission,
  onOpenMap,
  onOpenHouses,
  onOpenShop,
  onCallPolice,
  onCallAmbulance,
  onToggleSpouseFollow,
  onToggleChildFollow,
  onAskSpouseTea,
  onCallTaxi,
  onDialCode,
  onSetCameraMode,
  onCaptureFrame,
}: PhoneMissionModalProps) {
  const t = TEXT[language];
  const cityDef = getKurdistanCity(cityId);
  const displayName = playerName.trim() || (language === 'ckb' ? 'ئارێز' : 'Arez');
  const initialGirl =
    initialGirlNpcIndex !== undefined && initialGirlNpcIndex !== null
      ? girlContacts.find((c) => c.npcIndex === initialGirlNpcIndex) ?? null
      : null;

  const [selectedMission, setSelectedMission] = useState<MissionType | null>(initialBriefingType);
  const [activeApp, setActiveApp] = useState<PhoneApp>(initialGirl ? 'girl_call' : 'home');
  const [selectedGirl, setSelectedGirl] = useState<GirlPhoneContact | null>(initialGirl);
  const [girlMessages, setGirlMessages] = useState<Array<{ role: 'user' | 'model'; text: string }>>(() =>
    initialGirl ? [{ role: 'model', text: buildGirlPhoneGreeting(initialGirl, displayName, language) }] : []
  );
  const [girlInput, setGirlInput] = useState('');
  const [girlLoading, setGirlLoading] = useState(false);
  const [girlError, setGirlError] = useState<string | null>(null);
  const girlScrollRef = useRef<HTMLDivElement | null>(null);

  const [policeStatus, setPoliceStatus] = useState<string | null>(null);
  const [dialValue, setDialValue] = useState('');
  const [dialFeedback, setDialFeedback] = useState<{ text: string; tone: 'good' | 'warn' | 'info' } | null>(null);
  const [selfieMode, setSelfieMode] = useState(false);
  const [camZoom, setCamZoom] = useState<1 | 2>(1);
  const [camFilter, setCamFilter] = useState<PhoneCameraFilter>('none');
  const [livePreview, setLivePreview] = useState<string | null>(null);
  const [shutterFlash, setShutterFlash] = useState(false);
  const [photos, setPhotos] = useState<PhonePhoto[]>(() => loadSavedPhotos());
  const [selectedPhoto, setSelectedPhoto] = useState<PhonePhoto | null>(null);

  const [lineIndex, setLineIndex] = useState(0);
  const [isClosing, setIsClosing] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const missionKeys = Object.keys(MISSION_BRIEFINGS) as MissionType[];

  useEffect(() => {
    if (girlScrollRef.current) {
      girlScrollRef.current.scrollTop = girlScrollRef.current.scrollHeight;
    }
  }, [girlMessages, girlLoading]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      onSetCameraMode(false, false, 1);
    };
  }, [onSetCameraMode]);

  // Allow keyboard typing when the Phone Dialer app is open
  useEffect(() => {
    if (activeApp !== 'dialer' || selectedMission || isClosing) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        if (e.key === 'Enter') {
          e.preventDefault();
          submitDialNumber(dialValue);
        }
        return;
      }
      if (/^[0-9*#]$/.test(e.key)) {
        e.preventDefault();
        setDialFeedback(null);
        setDialValue((v) => (v.length < 24 ? v + e.key : v));
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        setDialFeedback(null);
        setDialValue((v) => v.slice(0, -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        submitDialNumber(dialValue);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Sync live 3D camera mode & viewfinder stream when Camera app is open
  useEffect(() => {
    if (activeApp === 'camera' && !selectedMission && !isClosing) {
      onSetCameraMode(true, selfieMode, camZoom);
      const timer = window.setInterval(() => {
        const frame = onCaptureFrame(camFilter, false);
        if (frame) setLivePreview(frame);
      }, 140);
      return () => {
        window.clearInterval(timer);
      };
    } else {
      onSetCameraMode(false, false, 1);
    }
  }, [activeApp, selectedMission, isClosing, selfieMode, camZoom, camFilter, onSetCameraMode, onCaptureFrame]);

  const requestClose = (after?: () => void) => {
    if (isClosing) return;
    setIsClosing(true);
    onSetCameraMode(false, false, 1);
    onBeginClose?.();
    closeTimerRef.current = window.setTimeout(() => {
      if (after) {
        after();
      } else {
        onClose();
      }
    }, 200);
  };

  const startGirlCall = (contact: GirlPhoneContact) => {
    setSelectedGirl(contact);
    setGirlMessages([{ role: 'model', text: buildGirlPhoneGreeting(contact, displayName, language) }]);
    setGirlInput('');
    setGirlError(null);
    setActiveApp('girl_call');
  };

  const sendGirlPhoneMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || girlLoading || !selectedGirl) return;
    setGirlError(null);
    const prevMessages = girlMessages;
    const nextHistory = [...prevMessages, { role: 'user' as const, text: clean }];
    setGirlMessages(nextHistory);
    setGirlInput('');
    setGirlLoading(true);

    const firstUserIdx = prevMessages.findIndex((m) => m.role === 'user');
    const apiHistory = firstUserIdx >= 0 ? prevMessages.slice(firstUserIdx) : [];
    const callDialect = getNpcDialect(selectedGirl.cityId, selectedGirl.npcIndex);

    try {
      const res = await fetch('/api/npc-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          npc: {
            nameCkb: selectedGirl.nameCkb,
            nameEn: selectedGirl.nameEn,
            variant: 'woman',
            roleCkb: selectedGirl.roleCkb,
            roleEn: selectedGirl.roleEn,
            isMarriedToPlayer: selectedGirl.isMarriedToPlayer,
            isPregnant: selectedGirl.isPregnant,
            isPhoneCall: true,
          },
          playerName: displayName,
          language,
          cityId: selectedGirl.cityId,
          dialect: callDialect,
          message: clean,
          history: apiHistory,
          stream: true,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errData.error || 'Failed to reach call');
      }

      if (contentType.includes('text/event-stream') && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let streamedText = '';
        let appended = false;

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('data:')) continue;
            const rawJson = trimmed.slice(5).trim();
            if (!rawJson) continue;
            try {
              const payload = JSON.parse(rawJson) as { delta?: string; error?: string; done?: boolean };
              if (payload.error) {
                throw new Error(payload.error);
              }
              if (payload.delta) {
                streamedText += payload.delta;
                setGirlMessages((curr) => {
                  if (!appended) {
                    appended = true;
                    return [...curr, { role: 'model', text: streamedText }];
                  }
                  const copy = [...curr];
                  copy[copy.length - 1] = { role: 'model', text: streamedText };
                  return copy;
                });
              }
            } catch (parseErr) {
              if (parseErr instanceof Error && !parseErr.message.includes('JSON')) {
                throw parseErr;
              }
            }
          }
        }
        if (!streamedText.trim()) {
          throw new Error('Empty response from AI model.');
        }
      } else {
        const data = (await res.json()) as { reply?: string; error?: string };
        if (!data.reply) {
          throw new Error(data.error || 'Failed to reach call');
        }
        setGirlMessages([...nextHistory, { role: 'model', text: data.reply }]);
      }
    } catch (err) {
      setGirlError(err instanceof Error ? err.message : 'Network error');
      setGirlInput(clean);
    } finally {
      setGirlLoading(false);
    }
  };

  const getMissionPhone = (idx: number) => `0770-${101 + idx}`;

  const submitDialNumber = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const result = onDialCode(trimmed);
    if (result === 'cash_1000000000') {
      setDialFeedback({
        text: language === 'ckb' ? 'بژی کوردستان! +1,000,000,000 دینار درا بە تۆ' : 'Success! +1,000,000,000 IQD added to your cash',
        tone: 'good',
      });
      setDialValue('');
      return;
    }
    if (result === 'cash_1000000') {
      setDialFeedback({
        text: language === 'ckb' ? 'سەرکەوتوو بوو! +1,000,000 دینار درا بە تۆ' : 'Success! +1,000,000 IQD added to your cash',
        tone: 'good',
      });
      setDialValue('');
      return;
    }
    if (result === 'cash_1000') {
      setDialFeedback({
        text: language === 'ckb' ? 'سەرکەوتوو بوو! پارەکەت بوو بە 1,000 دینار' : 'Success! Your cash is now 1,000 IQD',
        tone: 'good',
      });
      setDialValue('');
      return;
    }
    if (result === 'police') {
      setDialValue('');
      setDialFeedback(null);
      setActiveApp('police');
      return;
    }
    if (result === 'ambulance') {
      setDialValue('');
      setDialFeedback(null);
      requestClose(() => {
        onCallAmbulance?.();
        onClose();
      });
      return;
    }
    const clean = trimmed.replace(/\D/g, '');
    // Check saved girl contacts first
    const matchedGirl = clean
      ? girlContacts.find((c) => c.phoneNumber.replace(/\D/g, '') === clean)
      : undefined;
    if (matchedGirl) {
      setDialValue('');
      setDialFeedback(null);
      startGirlCall(matchedGirl);
      return;
    }
    // Check NPC mission phone numbers (0770101.. or short 101..)
    const missionIdx = clean
      ? missionKeys.findIndex((_, i) => {
          const shortNum = String(101 + i);
          return clean === shortNum || clean === `0770${shortNum}`;
        })
      : -1;
    if (missionIdx !== -1) {
      setDialValue('');
      setDialFeedback(null);
      setSelectedMission(missionKeys[missionIdx]);
      setLineIndex(0);
      return;
    }
    setDialFeedback({
      text: language === 'ckb' ? 'ئەم ژمارە یان کۆدە بەردەست نییە' : 'Number or code not found',
      tone: 'warn',
    });
  };

  const handleTakePhoto = () => {
    const dataUrl = onCaptureFrame(camFilter, true);
    if (!dataUrl) return;
    setShutterFlash(true);
    window.setTimeout(() => setShutterFlash(false), 180);
    const nextPhoto: PhonePhoto = {
      id: `${Date.now()}`,
      dataUrl,
      cityId,
      mode: selfieMode ? 'selfie' : 'street',
      filter: camFilter,
      takenAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setPhotos((prev) => {
      const updated = [nextPhoto, ...prev].slice(0, 12);
      try {
        localStorage.setItem(PHOTOS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage quota overflow
      }
      return updated;
    });
  };

  const handleDeletePhoto = (id: string) => {
    setPhotos((prev) => {
      const updated = prev.filter((p) => p.id !== id);
      try {
        localStorage.setItem(PHOTOS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
    setSelectedPhoto((curr) => (curr?.id === id ? null : curr));
  };

  const activeBriefing = selectedMission ? MISSION_BRIEFINGS[selectedMission] : null;
  const briefingLines = activeBriefing
    ? (language === 'ckb' ? activeBriefing.linesCkb : activeBriefing.linesEn).map((line) =>
        line.replace(/\{name\}/g, displayName)
      )
    : [];
  const isLastLine = lineIndex >= briefingLines.length - 1;

  const homeApps: Array<{
    id: string;
    labelCkb: string;
    labelEn: string;
    icon: React.ReactNode;
    className: string;
    badge?: string;
    onClick: () => void;
  }> = [
    {
      id: 'contacts',
      labelCkb: 'پەیوەندییەکان',
      labelEn: 'Girls',
      icon: <Users className="w-5 h-5 shrink-0" />,
      className: 'bg-rose-500/25 hover:bg-rose-500/40 border-rose-400/60 text-rose-200',
      badge: girlContacts.length > 0 ? `${girlContacts.length}` : undefined,
      onClick: () => setActiveApp('contacts'),
    },
    {
      id: 'missions',
      labelCkb: 'ئەرکەکان',
      labelEn: 'Missions',
      icon: <Briefcase className="w-5 h-5 shrink-0" />,
      className: 'bg-amber-500/25 hover:bg-amber-500/40 border-amber-400/60 text-amber-200',
      badge: `${missionKeys.length}`,
      onClick: () => setActiveApp('missions'),
    },
    {
      id: 'taxi',
      labelCkb: 'تاکسی',
      labelEn: 'Taxi',
      icon: <CarTaxiFront className="w-5 h-5 shrink-0" />,
      className: 'bg-yellow-400/25 hover:bg-yellow-400/40 border-yellow-400/60 text-yellow-200',
      badge: language === 'ckb' ? '٢٥ د' : '25 IQD',
      onClick: () =>
        requestClose(() => {
          onCallTaxi();
          onClose();
        }),
    },
    {
      id: 'police',
      labelCkb: 'پۆلیس ١٠٤',
      labelEn: 'Police',
      icon: <Siren className="w-5 h-5 text-rose-400 shrink-0" />,
      className: 'bg-blue-600/25 hover:bg-blue-600/40 border-blue-400/60 text-sky-200',
      onClick: () => setActiveApp('police'),
    },
    {
      id: 'camera',
      labelCkb: 'کامێرا',
      labelEn: 'Camera',
      icon: <Camera className="w-5 h-5 shrink-0" />,
      className: 'bg-indigo-500/25 hover:bg-indigo-500/40 border-indigo-400/60 text-indigo-200',
      onClick: () => setActiveApp('camera'),
    },
    {
      id: 'map',
      labelCkb: 'نەخشە',
      labelEn: 'Map',
      icon: <Map className="w-5 h-5 shrink-0" />,
      className: 'bg-sky-500/25 hover:bg-sky-500/40 border-sky-400/60 text-sky-200',
      onClick: () => requestClose(onOpenMap),
    },
    {
      id: 'houses',
      labelCkb: 'خانوو',
      labelEn: 'Houses',
      icon: <Home className="w-5 h-5 shrink-0" />,
      className: 'bg-teal-500/25 hover:bg-teal-500/40 border-teal-400/60 text-teal-200',
      onClick: () => requestClose(onOpenHouses),
    },
    {
      id: 'barber',
      labelCkb: 'سەرتاش',
      labelEn: 'Barber',
      icon: <Scissors className="w-5 h-5 shrink-0" />,
      className: 'bg-cyan-500/25 hover:bg-cyan-500/40 border-cyan-400/60 text-cyan-200',
      onClick: () => requestClose(() => onOpenShop('barber')),
    },
    {
      id: 'teahouse',
      labelCkb: 'چایخانە',
      labelEn: 'Tea',
      icon: <Coffee className="w-5 h-5 shrink-0" />,
      className: 'bg-orange-500/25 hover:bg-orange-500/40 border-orange-400/60 text-orange-200',
      onClick: () => requestClose(() => onOpenShop('teahouse')),
    },
    {
      id: 'garage',
      labelCkb: 'گەراج',
      labelEn: 'Garage',
      icon: <ShoppingBag className="w-5 h-5 shrink-0" />,
      className: 'bg-slate-500/25 hover:bg-slate-500/40 border-slate-400/60 text-slate-200',
      onClick: () => requestClose(() => onOpenShop('garage')),
    },
    {
      id: 'gallery',
      labelCkb: 'وێنەکان',
      labelEn: 'Gallery',
      icon: <Images className="w-5 h-5 shrink-0" />,
      className: 'bg-purple-500/20 hover:bg-purple-500/35 border-purple-400/50 text-purple-200',
      badge: photos.length > 0 ? `${photos.length}` : undefined,
      onClick: () => setActiveApp('gallery'),
    },
    {
      id: 'clothes',
      labelCkb: 'جلوبەرگ',
      labelEn: 'Clothes',
      icon: <Shirt className="w-5 h-5 shrink-0" />,
      className: 'bg-pink-500/25 hover:bg-pink-500/40 border-pink-400/60 text-pink-200',
      onClick: () => requestClose(() => onOpenShop('clothes')),
    },
  ];

  const appTitle = selectedMission
    ? language === 'ckb'
      ? 'پەیوەندی ئەرک'
      : 'Mission Call'
    : activeApp === 'girl_call' && selectedGirl
    ? language === 'ckb'
      ? selectedGirl.nameCkb
      : selectedGirl.nameEn
    : activeApp === 'contacts'
    ? language === 'ckb'
      ? 'ژمارەی کچەکان'
      : 'Girl Contacts'
    : activeApp === 'dialer'
    ? language === 'ckb'
      ? 'ژمارە تەلەفۆن'
      : 'Phone Dialer'
    : activeApp === 'missions'
    ? language === 'ckb'
      ? 'ئەرکەکانی NPC'
      : 'NPC Missions'
    : activeApp === 'camera'
    ? language === 'ckb'
      ? 'کامێرای مۆبایل'
      : 'Phone Camera'
    : activeApp === 'gallery'
    ? language === 'ckb'
      ? 'ئەلبومی وێنەکان'
      : 'Photo Gallery'
    : activeApp === 'police'
    ? language === 'ckb'
      ? 'پۆلیسی ١٠٤'
      : 'Police 104'
    : language === 'ckb'
    ? `مۆبایلی ${displayName}`
    : `${displayName}'s Phone`;

  return (
    <div
      onClick={() => {
        if (activeApp !== 'camera') requestClose();
      }}
      className={`fixed inset-0 z-30 flex items-center justify-start p-3 sm:pl-6 ${
        activeApp === 'camera' ? 'pointer-events-none bg-transparent' : 'pointer-events-auto bg-slate-950/15'
      }`}
    >
      {/* Medium Handheld Phone Docked on the Left Side of the Screen */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`pointer-events-auto w-[300px] sm:w-[348px] max-h-[82vh] sm:max-h-[560px] bg-slate-900 border-[3px] border-slate-700 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col origin-bottom-left ${
          isClosing ? 'animate-phone-out' : 'animate-phone-in'
        }`}
      >
        {/* Top Smartphone Bezel / Speaker Notch */}
        <div className="bg-slate-950 pt-2 pb-1 flex justify-center shrink-0">
          <div className="w-16 h-1.5 rounded-full bg-slate-800 border border-slate-700" />
        </div>

        {/* Phone Status & Title Bar */}
        <div className="flex items-center justify-between px-4 py-2 bg-slate-950 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            {activeApp !== 'home' && !selectedMission ? (
              <button
                onClick={() => {
                  setSelectedPhoto(null);
                  setDialFeedback(null);
                  setActiveApp(
                    activeApp === 'gallery'
                      ? 'camera'
                      : activeApp === 'girl_call'
                      ? 'contacts'
                      : 'home'
                  );
                }}
                aria-label="Back"
                className="w-7 h-7 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-200 shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : (
              <Smartphone className="w-4 h-4 text-sky-400 shrink-0" />
            )}
            <span className="font-bold text-xs sm:text-sm text-white truncate">{appTitle}</span>
          </div>
          <button
            onClick={() => requestClose()}
            aria-label={language === 'ckb' ? 'داخستن' : 'Close'}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 shrink-0"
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
            <div className="flex items-center justify-between px-4 py-2.5 bg-slate-950/75 border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-1.5 text-emerald-400 text-[11px] font-bold">
                <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                <span className="whitespace-nowrap">
                  {language === 'ckb' ? 'پەیوەندی هاتوو' : 'Incoming Call'}
                </span>
              </div>
              <span className="font-display font-bold text-amber-400 text-xs tabular-nums">
                +{activeBriefing.reward} {language === 'ckb' ? 'دینار' : 'IQD'}
              </span>
            </div>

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
        ) : activeApp === 'dialer' ? (
          <div key="phone-dialer" className="animate-phone-screen flex-1 min-h-0 flex flex-col justify-between bg-slate-950 p-3.5 gap-2.5">
            {/* Number & Code Display Input */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl px-3.5 py-2.5 flex flex-col items-center justify-center min-h-[82px] gap-1.5">
              <div className="flex items-center justify-between w-full text-[10px] text-slate-400 font-semibold">
                <span>{language === 'ckb' ? 'باڵانس' : 'Cash'}</span>
                <span className="font-display font-bold text-emerald-400 tabular-nums">{cash.toLocaleString()} {language === 'ckb' ? 'دینار' : 'IQD'}</span>
              </div>
              <input
                type="text"
                dir="auto"
                value={dialValue}
                onChange={(e) => {
                  setDialFeedback(null);
                  setDialValue(e.target.value.slice(0, 24));
                }}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    submitDialNumber(dialValue);
                  }
                }}
                placeholder={language === 'ckb' ? 'ژمارە یان کۆد بنووسە...' : 'Enter number or code...'}
                className="w-full bg-transparent text-center font-bold text-lg sm:text-xl text-white placeholder:text-slate-600 placeholder:text-sm focus:outline-none tabular-nums"
              />
              {dialFeedback ? (
                <div
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-md text-center ${
                    dialFeedback.tone === 'good'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : dialFeedback.tone === 'warn'
                      ? 'bg-rose-500/20 text-rose-300'
                      : 'bg-sky-500/20 text-sky-300'
                  }`}
                >
                  {dialFeedback.text}
                </div>
              ) : (
                <div className="text-[10px] text-slate-500">
                  {language === 'ckb'
                    ? 'پۆلیس: 104 · ئەنبوڵانس: 122 · ئەرکەکان: 101-108'
                    : 'Police: 104 · Ambulance: 122 · Missions: 101-108'}
                </div>
              )}
            </div>

            {/* Numeric Keypad */}
            <div className="grid grid-cols-3 gap-2">
              {DIALER_KEYS.map((key) => (
                <button
                  key={key}
                  onClick={() => {
                    setDialFeedback(null);
                    setDialValue((v) => (v.length < 24 ? v + key : v));
                  }}
                  className="h-12 sm:h-13 rounded-2xl bg-slate-900 hover:bg-slate-800 active:bg-slate-700 border border-slate-800 text-white font-display font-extrabold text-xl transition-colors"
                >
                  {key}
                </button>
              ))}
            </div>

            {/* Call & Backspace Controls */}
            <div className="grid grid-cols-3 gap-2 items-center pt-0.5">
              <button
                onClick={() => {
                  setDialValue('');
                  setDialFeedback(null);
                }}
                className="h-11 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
              >
                {language === 'ckb' ? 'سڕینەوە' : 'Clear'}
              </button>
              <button
                onClick={() => submitDialNumber(dialValue)}
                disabled={!dialValue}
                aria-label="Call"
                className="h-12 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold flex items-center justify-center gap-1.5 shadow-lg"
              >
                <PhoneCall className="w-5 h-5" />
              </button>
              <button
                onClick={() => {
                  setDialFeedback(null);
                  setDialValue((v) => v.slice(0, -1));
                }}
                aria-label="Backspace"
                className="h-11 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center"
              >
                <Delete className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : activeApp === 'missions' ? (
          <div key="phone-missions" className="animate-phone-screen flex-1 min-h-0 flex flex-col overflow-hidden bg-slate-900">
            <div className="px-3.5 py-2 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between text-[11px] shrink-0">
              <span className="font-bold text-amber-300">
                {language === 'ckb' ? 'ژمارەی هەموو ئەرکەکانی NPC' : 'All NPC Mission Contacts'}
              </span>
              <span className="font-display font-bold text-slate-400 tabular-nums">
                {completedMissionTypes.length}/{missionKeys.length}
              </span>
            </div>
            <div className="p-3 overflow-y-auto space-y-2 flex-1 min-h-0">
              {missionKeys.map((key, idx) => {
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
                        <div className="text-[10px] text-sky-400 font-display font-semibold tabular-nums">
                          {getMissionPhone(idx)} ·{' '}
                          <span className="text-slate-400 font-sans">
                            {language === 'ckb' ? b.roleCkb : b.roleEn}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="font-display font-bold text-xs text-emerald-400 tabular-nums shrink-0">
                      +{b.reward} {language === 'ckb' ? 'دینار' : 'IQD'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : activeApp === 'contacts' ? (
          <div key="phone-contacts" className="animate-phone-screen flex-1 min-h-0 flex flex-col overflow-hidden bg-slate-900">
            <div className="px-3.5 py-2 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between text-[11px] shrink-0">
              <span className="font-bold text-rose-300">
                {language === 'ckb' ? 'ژمارە کۆکراوەکانی کچان' : 'Collected Girl Numbers'}
              </span>
              <span className="font-display font-bold text-slate-400 tabular-nums">
                {girlContacts.length}
              </span>
            </div>
            {girlContacts.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-2.5 p-6 text-center text-slate-400 text-xs">
                <Users className="w-9 h-9 text-rose-400/60" />
                <span>
                  {language === 'ckb'
                    ? 'هێشتا ژمارەی هیچ کچێکت وەرنەگرتووە! بچۆ ناو چاتی AI لەگەڵ کچێک و دوگمەی «وەرگرتنی ژمارەی مۆبایل» داگرە.'
                    : 'No girl phone numbers yet! Open AI Chat with any girl in the city and tap "Get Phone Number".'}
                </span>
              </div>
            ) : (
              <div className="p-3 overflow-y-auto space-y-2 flex-1 min-h-0">
                {girlContacts.map((contact) => {
                  const cCity = getKurdistanCity(contact.cityId);
                  const cDialect = getNpcDialect(contact.cityId, contact.npcIndex);
                  const dLabel =
                    language === 'ckb'
                      ? cDialect === 'badini'
                        ? 'بادینی'
                        : cDialect === 'hawrami'
                        ? 'هەورامی'
                        : 'سۆرانی'
                      : cDialect === 'badini'
                      ? 'Badini'
                      : cDialect === 'hawrami'
                      ? 'Hawrami'
                      : 'Sorani';
                  return (
                    <button
                      key={contact.npcIndex}
                      onClick={() => startGirlCall(contact)}
                      className="w-full flex items-center justify-between gap-2.5 p-2.5 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-rose-400/50 text-start transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <GirlContactPortrait contact={contact} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1 font-bold text-xs sm:text-sm text-white truncate">
                            <span className="truncate">{language === 'ckb' ? contact.nameCkb : contact.nameEn}</span>
                            {contact.isMarriedToPlayer ? (
                              <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400 shrink-0" />
                            ) : null}
                            {contact.isPregnant ? <span className="text-xs">🤰</span> : null}
                          </div>
                          <div className="text-[10px] text-emerald-400 font-display font-bold tabular-nums">
                            {contact.phoneNumber}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {language === 'ckb' ? cCity.nameCkb : cCity.nameEn} · {dLabel}
                          </div>
                        </div>
                      </div>
                      <span className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shrink-0">
                        <PhoneCall className="w-4 h-4" />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : activeApp === 'girl_call' && selectedGirl ? (
          <div key={`girl-call-${selectedGirl.npcIndex}`} className="animate-phone-screen flex-1 min-h-0 flex flex-col bg-slate-900 overflow-hidden">
            {/* Active Call Header Strip */}
            <div className="px-3 py-2 bg-rose-950/60 border-b border-rose-500/30 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <GirlContactPortrait contact={selectedGirl} />
                <div className="min-w-0">
                  <div className="flex items-center gap-1 font-bold text-xs text-white truncate">
                    <span className="truncate">
                      {language === 'ckb' ? selectedGirl.nameCkb : selectedGirl.nameEn}
                    </span>
                    {selectedGirl.isMarriedToPlayer ? (
                      <Heart className="w-3 h-3 text-rose-400 fill-rose-400 shrink-0" />
                    ) : null}
                    {selectedGirl.isPregnant ? <span className="text-xs">🤰</span> : null}
                  </div>
                  <div className="text-[10px] text-emerald-300 font-display tabular-nums flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>{selectedGirl.phoneNumber}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setActiveApp('contacts')}
                aria-label="Hang up"
                className="w-8 h-8 rounded-xl bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shrink-0"
              >
                <PhoneOff className="w-3.5 h-3.5" />
              </button>
            </div>

            {selectedGirl.isMarriedToPlayer ? (
              <div className="px-2.5 py-2 bg-slate-950/90 border-b border-slate-800 flex flex-wrap items-center gap-1.5 shrink-0">
                {onToggleSpouseFollow ? (
                  <>
                    <button
                      onClick={() => onToggleSpouseFollow('follow')}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 ${
                        spouseFollowMode === 'follow'
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      <Footprints className="w-3 h-3" />
                      <span>{language === 'ckb' ? 'وەرە دەرەوە' : 'Follow'}</span>
                    </button>
                    <button
                      onClick={() => onToggleSpouseFollow('home')}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 ${
                        spouseFollowMode === 'home'
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      <Armchair className="w-3 h-3" />
                      <span>{language === 'ckb' ? 'لە ماڵ دابنیشە' : 'Stay Home'}</span>
                    </button>
                  </>
                ) : null}
                {onAskSpouseTea ? (
                  <button
                    onClick={() =>
                      requestClose(() => {
                        onAskSpouseTea();
                        onClose();
                      })
                    }
                    className="px-2 py-1 rounded-lg bg-amber-500/25 hover:bg-amber-500/40 border border-amber-400/50 text-amber-100 text-[10px] font-bold flex items-center gap-1"
                  >
                    <Coffee className="w-3 h-3 text-amber-300" />
                    <span>{language === 'ckb' ? '☕ داوای چا' : '☕ Tea'}</span>
                  </button>
                ) : null}
                {(selectedGirl.isPregnant || playerSpouse?.isPregnant) && onCallAmbulance ? (
                  <button
                    onClick={() =>
                      requestClose(() => {
                        onCallAmbulance();
                        onClose();
                      })
                    }
                    className={`px-2 py-1 rounded-lg text-[10px] font-extrabold flex items-center gap-1 ${
                      playerSpouse?.laborReady
                        ? 'bg-rose-600 text-white animate-pulse'
                        : 'bg-sky-500 text-slate-950'
                    }`}
                  >
                    <Ambulance className="w-3 h-3" />
                    <span>{language === 'ckb' ? 'ئەنبوڵانس ١٢٢' : 'Ambulance 122'}</span>
                  </button>
                ) : familyBaby ? (
                  <button
                    onClick={() =>
                      onToggleChildFollow?.(childFollowMode === 'follow' ? 'home' : 'follow')
                    }
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 border ${
                      childFollowMode === 'follow'
                        ? 'bg-sky-400 text-slate-950 border-sky-200'
                        : 'bg-slate-800 text-sky-200 border-sky-400/40'
                    }`}
                  >
                    <Baby className="w-3 h-3" />
                    <span>
                      {familyBaby.name} ·{' '}
                      {childFollowMode === 'follow'
                        ? language === 'ckb'
                          ? 'لەگەڵتە'
                          : 'Outside'
                        : language === 'ckb'
                        ? 'لە ماڵە'
                        : 'Home'}
                    </span>
                  </button>
                ) : null}
              </div>
            ) : null}

            {/* Voice-Call Chat Messages */}
            <div ref={girlScrollRef} className="flex-1 overflow-y-auto p-3 space-y-2 bg-slate-950/70 min-h-0">
              {girlMessages.map((m, idx) => (
                <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] px-3 py-2 rounded-2xl text-xs leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-emerald-500 text-slate-950 font-semibold'
                        : 'bg-slate-800 text-slate-100 border border-slate-700'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
              {girlLoading ? (
                <div className="flex justify-start">
                  <div className="px-3 py-1.5 rounded-2xl bg-slate-800 border border-slate-700 text-sky-300 text-[11px] flex items-center gap-1.5">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span>{language === 'ckb' ? 'قسە دەکات...' : 'Speaking...'}</span>
                  </div>
                </div>
              ) : null}
              {girlError ? (
                <div className="p-2 rounded-xl bg-rose-950/90 border border-rose-500/60 text-rose-200 text-[11px]">
                  {girlError}
                </div>
              ) : null}
            </div>

            {/* Quick Romantic / Friendly Call Prompts */}
            <div className="px-2.5 py-1.5 bg-slate-950 border-t border-slate-800 flex flex-wrap gap-1 shrink-0">
              {(language === 'ckb'
                ? [
                    ...(selectedGirl.isPregnant ? ['منداڵەکەمان چۆنە گیانەکەم؟ 💛'] : []),
                    'چۆنی، بیرم دەکردی ❤️',
                    'لە کوێیت ئێستا؟',
                    'یەک ببینین؟',
                  ]
                : [
                    ...(selectedGirl.isPregnant ? ['How are you and the baby? 💛'] : []),
                    'I missed you ❤️',
                    'Where are you right now?',
                    'Wanna meet up?',
                  ]
              ).map((qp) => (
                <button
                  key={qp}
                  type="button"
                  disabled={girlLoading}
                  onClick={() => void sendGirlPhoneMessage(qp)}
                  className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] text-rose-200 font-medium disabled:opacity-50"
                >
                  {qp}
                </button>
              ))}
            </div>

            {/* Phone Call Reply Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendGirlPhoneMessage(girlInput);
              }}
              className="flex items-center gap-1.5 p-2.5 bg-slate-950 border-t border-slate-800 shrink-0"
            >
              <input
                type="text"
                dir="auto"
                value={girlInput}
                onChange={(e) => setGirlInput(e.target.value)}
                onKeyDown={(e) => e.stopPropagation()}
                placeholder={language === 'ckb' ? 'قسە بکە...' : 'Say something...'}
                className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
              />
              <button
                type="submit"
                disabled={girlLoading || !girlInput.trim()}
                className="w-9 h-9 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 flex items-center justify-center shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        ) : activeApp === 'police' ? (
          <div key="police-call" className="animate-phone-screen flex-1 min-h-0 flex flex-col justify-between overflow-y-auto bg-slate-900">
            <div className="flex items-center justify-between px-4 py-2 bg-blue-950/70 border-b border-blue-900/60 shrink-0">
              <div className="flex items-center gap-1.5 text-sky-300 text-[11px] font-bold">
                <Siren className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span>{language === 'ckb' ? 'فریاکەوتنی ١٠٤' : 'Emergency 104'}</span>
              </div>
              <span className="text-[11px] font-display font-bold text-amber-300">
                {wantedStars > 0 ? `${'★'.repeat(wantedStars)}` : language === 'ckb' ? 'پاک' : 'Clean'}
              </span>
            </div>

            <div className="p-3.5 flex flex-col items-center text-center gap-2.5">
              <CallerPortrait shirtColor="#1e3a8a" hatColor="#172554" bg="#0f172a" isPolice />
              <div>
                <div className="font-bold text-sm text-white">
                  {language === 'ckb' ? `پۆلیسی ${cityDef.nameCkb} (١٠٤)` : `${cityDef.nameEn} Police (104)`}
                </div>
                <div className="text-[11px] text-slate-400">
                  {language === 'ckb' ? 'ژووری ئۆپەراسیۆنی خێرا' : 'Rapid Response Dispatch'}
                </div>
              </div>

              <div className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 leading-relaxed text-start">
                {policeStatus
                  ? policeStatus
                  : language === 'ckb'
                  ? `«بنکەی پۆلیسی ${cityDef.nameCkb} فەرموو ${displayName}، چۆن دەتوانین یارمەتیت بدەین؟»`
                  : `"${cityDef.nameEn} Police Dispatch speaking. How can we assist you, ${displayName}?"`}
              </div>

              <div className="w-full space-y-1.5 pt-1">
                {onCallAmbulance ? (
                  <button
                    onClick={() =>
                      requestClose(() => {
                        onCallAmbulance();
                        onClose();
                      })
                    }
                    className={`w-full py-2.5 px-3 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 min-h-[40px] ${
                      playerSpouse?.laborReady
                        ? 'bg-rose-600 hover:bg-rose-500 text-white animate-pulse shadow-lg'
                        : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    }`}
                  >
                    <Ambulance className="w-4 h-4 shrink-0" />
                    <span>
                      {language === 'ckb'
                        ? '🚑 فریاکەوتن و ئەنبوڵانس ١٢٢ (منداڵبوون)'
                        : '🚑 Dispatch Ambulance 122 (Maternity)'}
                    </span>
                  </button>
                ) : null}

                <button
                  onClick={() => {
                    onCallPolice('patrol');
                    setPoliceStatus(
                      language === 'ckb'
                        ? 'دەوریەی پۆلیس بە ئۆتۆمبێلەوە بەڕێکەوت بۆ شوێنەکەت!'
                        : 'Patrol cruiser dispatched to your street!'
                    );
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2 min-h-[40px]"
                >
                  <Siren className="w-4 h-4 shrink-0" />
                  <span>{language === 'ckb' ? 'ناردنی دەوریەی پۆلیس بۆ شوێنم' : 'Dispatch Patrol Car Here'}</span>
                </button>

                <button
                  onClick={() => {
                    onCallPolice('calm');
                    setPoliceStatus(
                      language === 'ckb'
                        ? 'تیمەکان ئارامییان گەڕاندەوە بۆ گەڕەک.'
                        : 'Officers calmed the neighborhood.'
                    );
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs flex items-center justify-center gap-2 min-h-[38px]"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{language === 'ckb' ? 'ئاگادارکردنەوە و ئارامکردنەوەی گەڕەک' : 'Report Disturbance / Calm Area'}</span>
                </button>

                <button
                  onClick={() => {
                    const ok = onCallPolice('clear');
                    if (ok) {
                      setPoliceStatus(
                        language === 'ckb'
                          ? 'فایلی سزاکەت پاک کرایەوە (-100 دینار).'
                          : 'Your wanted record has been cleared (-100 IQD).'
                      );
                    }
                  }}
                  disabled={wantedStars === 0 || cash < 100}
                  className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-xs flex items-center justify-center gap-2 min-h-[38px]"
                >
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {language === 'ckb'
                      ? 'ئاشتی و لابردنی سزا (100 دینار)'
                      : 'Settle Wanted Fine (100 IQD)'}
                  </span>
                </button>
              </div>
            </div>

            <div className="px-3.5 py-2.5 bg-slate-950 border-t border-slate-800 flex justify-center shrink-0">
              <button
                onClick={() => {
                  setPoliceStatus(null);
                  setActiveApp('home');
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold"
              >
                <PhoneOff className="w-3.5 h-3.5" />
                <span>{language === 'ckb' ? 'کۆتایی پەیوەندی' : 'End Call'}</span>
              </button>
            </div>
          </div>
        ) : activeApp === 'camera' ? (
          <div key="phone-camera" className="animate-phone-screen flex-1 min-h-0 flex flex-col justify-between bg-slate-950">
            {/* Camera Viewfinder */}
            <div className="relative flex-1 min-h-[210px] bg-black overflow-hidden">
              {livePreview ? (
                <img
                  src={livePreview}
                  alt="Camera preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                  {language === 'ckb' ? 'چاوەڕێی کامێرا...' : 'Starting lens...'}
                </div>
              )}

              {/* Focus Reticle + City Overlay */}
              <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-2.5">
                <div className="flex items-center justify-between text-[10px] font-bold text-white drop-shadow">
                  <span className="px-2 py-0.5 rounded bg-black/55">
                    {selfieMode
                      ? language === 'ckb'
                        ? 'سێڵفی'
                        : 'Selfie'
                      : language === 'ckb'
                      ? 'دیمەنی شار'
                      : 'Street'}{' '}
                    · {camZoom}x
                  </span>
                  <span className="px-2 py-0.5 rounded bg-black/55">
                    {language === 'ckb' ? cityDef.nameCkb : cityDef.nameEn}
                  </span>
                </div>
                <div className="self-center w-14 h-14 border border-amber-300/70 rounded-lg" />
                <div className="text-[10px] text-center text-white/85 drop-shadow">
                  {selfieMode
                    ? language === 'ckb'
                      ? 'کامێرا ڕووی لە خۆتە'
                      : 'Front selfie camera active'
                    : language === 'ckb'
                    ? 'دەست بە شاشەی یاریدا بهێنە بۆ گۆڕینی گۆشە'
                    : 'Drag outside phone to aim lens'}
                </div>
              </div>

              {shutterFlash ? <div className="absolute inset-0 bg-white/90 pointer-events-none" /> : null}
            </div>

            {/* Filter Strip */}
            <div className="flex items-center justify-center gap-1 px-2 py-1.5 bg-slate-950 border-t border-slate-800">
              {CAMERA_FILTERS.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setCamFilter(f.id)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-colors ${
                    camFilter === f.id
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {language === 'ckb' ? f.labelCkb : f.labelEn}
                </button>
              ))}
            </div>

            {/* Shutter & Mode Controls */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-slate-950 border-t border-slate-800 shrink-0">
              <button
                onClick={() => setActiveApp('gallery')}
                className="relative w-11 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 overflow-hidden flex items-center justify-center text-slate-200"
                aria-label="Gallery"
              >
                {photos[0] ? (
                  <img src={photos[0].dataUrl} alt="Latest" className="w-full h-full object-cover" />
                ) : (
                  <Images className="w-5 h-5" />
                )}
                {photos.length > 0 ? (
                  <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-black/75 text-[9px] font-bold text-white">
                    {photos.length}
                  </span>
                ) : null}
              </button>

              <button
                onClick={handleTakePhoto}
                aria-label="Take photo"
                className="w-14 h-14 rounded-full bg-white hover:bg-amber-200 border-4 border-slate-400 shadow-lg active:scale-90 transition-transform flex items-center justify-center"
              >
                <Camera className="w-6 h-6 text-slate-950" />
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setCamZoom((z) => (z === 1 ? 2 : 1))}
                  className="w-9 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-[11px] font-display font-bold text-amber-300"
                >
                  {camZoom}x
                </button>
                <button
                  onClick={() => setSelfieMode((s) => !s)}
                  aria-label="Flip camera"
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    selfieMode
                      ? 'bg-sky-500 text-slate-950'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                  }`}
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ) : activeApp === 'gallery' ? (
          <div key="phone-gallery" className="animate-phone-screen flex-1 min-h-0 flex flex-col overflow-hidden bg-slate-950">
            {selectedPhoto ? (
              <div className="flex-1 min-h-0 flex flex-col justify-between p-3 gap-2">
                <img
                  src={selectedPhoto.dataUrl}
                  alt="Captured"
                  className="w-full flex-1 min-h-0 object-contain rounded-xl bg-black border border-slate-800"
                />
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>
                    {getKurdistanCity(selectedPhoto.cityId)[language === 'ckb' ? 'nameCkb' : 'nameEn']} ·{' '}
                    {selectedPhoto.takenAt}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <a
                      href={selectedPhoto.dataUrl}
                      download={`kurdistan-city-${selectedPhoto.id}.jpg`}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{language === 'ckb' ? 'داگرتن' : 'Save'}</span>
                    </a>
                    <button
                      onClick={() => handleDeletePhoto(selectedPhoto.id)}
                      className="p-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ) : photos.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-2 p-6 text-center text-slate-400 text-xs">
                <Images className="w-8 h-8 text-slate-600" />
                <span>
                  {language === 'ckb'
                    ? 'هێشتا هیچ وێنەیەکت نەگرتووە! بە کامێرای مۆبایل وێنە بگرە'
                    : 'No photos yet! Snap a street or selfie shot with the Camera'}
                </span>
              </div>
            ) : (
              <div className="p-2.5 grid grid-cols-2 gap-2 overflow-y-auto flex-1">
                {photos.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPhoto(p)}
                    className="relative aspect-[4/3] rounded-xl overflow-hidden border border-slate-800 hover:border-amber-400 bg-black"
                  >
                    <img src={p.dataUrl} alt="Thumbnail" className="w-full h-full object-cover" />
                    <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/70 text-[9px] text-white">
                      {p.takenAt}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Home Screen: Neat 4x3 Organized App Grid */
          <div
            key="phone-home"
            className="animate-phone-screen flex-1 min-h-0 flex flex-col justify-between bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 p-3 gap-3"
          >
            {/* Polished Wallpaper Header Card */}
            <div className="rounded-2xl bg-gradient-to-br from-sky-900/65 via-slate-900 to-emerald-950/65 border border-slate-700/70 px-3.5 py-3 flex items-center justify-between shadow-inner">
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wide text-sky-300 truncate">
                  {language === 'ckb' ? cityDef.nameCkb : cityDef.nameEn}
                </div>
                <div className="font-display font-extrabold text-xl text-white leading-tight tabular-nums">
                  {cash.toLocaleString()} <span className="text-xs font-bold text-emerald-300">{language === 'ckb' ? 'دینار' : 'IQD'}</span>
                </div>
              </div>
              <div className="text-end bg-slate-950/60 border border-slate-700/60 rounded-xl px-2.5 py-1.5 shrink-0">
                <div className="text-[9px] text-slate-400 font-semibold">
                  {language === 'ckb' ? 'ئەرکەکان' : 'Missions'}
                </div>
                <div className="font-display font-extrabold text-sm text-amber-300 leading-tight tabular-nums">
                  {completedMissionTypes.length}/{missionKeys.length}
                </div>
              </div>
            </div>

            {playerSpouse?.isPregnant && onCallAmbulance ? (
              <button
                onClick={() =>
                  requestClose(() => {
                    onCallAmbulance();
                    onClose();
                  })
                }
                className={`w-full py-2 px-3 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 shrink-0 ${
                  playerSpouse.laborReady
                    ? 'bg-rose-600 hover:bg-rose-500 text-white animate-pulse shadow-lg'
                    : 'bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/50 text-sky-200'
                }`}
              >
                <Ambulance className="w-4 h-4 shrink-0" />
                <span>
                  {playerSpouse.laborReady
                    ? language === 'ckb'
                      ? '🚨 کاتی منداڵبوونە — بانگکردنی ئەنبوڵانس ١٢٢'
                      : '🚨 Labor Ready — Call Ambulance 122!'
                    : language === 'ckb'
                    ? `دووگیانی (${playerSpouse.pregnancyDays ?? 1}/3) · ئەنبوڵانس ١٢٢`
                    : `Pregnant (${playerSpouse.pregnancyDays ?? 1}/3) · Ambulance 122`}
                </span>
              </button>
            ) : null}

            {/* Clean Symmetrical 4x3 App Grid */}
            <div className="flex-1 min-h-0 flex flex-col justify-center">
              <div className="grid grid-cols-4 gap-2">
                {homeApps.map((app) => (
                  <button
                    key={app.id}
                    onClick={app.onClick}
                    className={`relative aspect-square rounded-2xl border flex flex-col items-center justify-center gap-1 px-0.5 transition-transform active:scale-95 shadow-sm ${app.className}`}
                  >
                    {app.badge ? (
                      <span className="absolute top-1 end-1 px-1 rounded-md bg-slate-950/80 text-[8px] font-display font-bold text-white leading-tight tabular-nums">
                        {app.badge}
                      </span>
                    ) : null}
                    {app.icon}
                    <span className="text-[9.5px] font-bold truncate max-w-full leading-none">
                      {language === 'ckb' ? app.labelCkb : app.labelEn}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Aligned 4-Button Bottom Dock */}
            <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-2 grid grid-cols-4 gap-2 shrink-0">
              <button
                onClick={() => {
                  setDialFeedback(null);
                  setActiveApp('dialer');
                }}
                className="h-11 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 flex flex-col items-center justify-center gap-0.5 font-extrabold text-[9px] transition-transform active:scale-95"
              >
                <Hash className="w-4 h-4" />
                <span>{language === 'ckb' ? 'تەلەفۆن' : 'Dialer'}</span>
              </button>
              <button
                onClick={() => setActiveApp('missions')}
                className="h-11 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 flex flex-col items-center justify-center gap-0.5 font-extrabold text-[9px] transition-transform active:scale-95"
              >
                <Briefcase className="w-4 h-4" />
                <span>{language === 'ckb' ? 'ئەرکەکان' : 'Missions'}</span>
              </button>
              <button
                onClick={() =>
                  requestClose(() => {
                    onCallTaxi();
                    onClose();
                  })
                }
                className="h-11 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 flex flex-col items-center justify-center gap-0.5 font-extrabold text-[9px] transition-transform active:scale-95"
              >
                <CarTaxiFront className="w-4 h-4" />
                <span>{language === 'ckb' ? 'تاکسی' : 'Taxi'}</span>
              </button>
              <button
                onClick={() => setActiveApp('camera')}
                className="h-11 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white flex flex-col items-center justify-center gap-0.5 font-extrabold text-[9px] transition-transform active:scale-95"
              >
                <Camera className="w-4 h-4" />
                <span>{language === 'ckb' ? 'کامێرا' : 'Camera'}</span>
              </button>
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

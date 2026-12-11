export type Language = 'ckb' | 'en';
export type KurdistanCityId = 'kirkuk' | 'erbil' | 'slemani' | 'duhok' | 'halabja';
export type CameraMode = 'third' | 'first';
export type WeatherMode = 'auto' | 'sunny' | 'rain';
export type FpsLimit = 30 | 60;
export type GraphicsQuality = 'high' | 'mobile';
export type VehicleType = 'sedan' | 'sports' | 'pickup' | 'bus' | 'motorcycle' | 'police';
export type MissionType =
  | 'race'
  | 'delivery'
  | 'basketball'
  | 'stunts'
  | 'cashhunt'
  | 'policeescape'
  | 'busroute';
export type ShopType = 'clothes' | 'garage' | 'gadgets' | 'weapons' | 'teahouse';
export type ActiveGadget = 'hand' | 'pistol' | 'smg' | 'shotgun' | 'blaster' | 'basketball' | 'boost';
export type NpcVariant = 'man' | 'woman' | 'child' | 'police';

export interface PlayerCustomization {
  outfitStyle?: 'kurdish' | 'casual';
  shirtColor: string;
  pantsColor: string;
  sashColor?: string;
  skinColor: string;
  hairColor: string;
  hatStyle: 'none' | 'cap' | 'beanie' | 'jamadani';
  hatColor: string;
  glasses: boolean;
}

export interface GameSettings {
  language: Language;
  cityId: KurdistanCityId;
  fpsLimit: FpsLimit;
  graphicsQuality: GraphicsQuality;
  weatherMode: WeatherMode;
  autoTimeCycle: boolean;
  timeOfDay: number; // 0..24
  soundEnabled: boolean;
  cameraSensitivity: number;
}

export interface SpouseInfo {
  npcIndex: number;
  nameCkb: string;
  nameEn: string;
  marayiAmount: number;
  marriedInCity: KurdistanCityId;
}

export interface SaveSlotData {
  id: number;
  savedAt: string;
  playerName?: string;
  cityId?: KurdistanCityId;
  cash: number;
  health: number;
  timeOfDay: number;
  weather: 'sunny' | 'rain';
  playerPos: [number, number, number];
  playerYaw: number;
  customization: PlayerCustomization;
  ownedVehicles: VehicleType[];
  selectedVehicleColor: string;
  ownedGadgets: ActiveGadget[];
  ownedHouses?: string[];
  completedMissions: number;
  completedMissionTypes?: MissionType[];
  highScoreBasketball: number;
  playerSpouse?: SpouseInfo | null;
}

export interface KurdistanCityDef {
  id: KurdistanCityId;
  nameCkb: string;
  nameEn: string;
  taglineCkb: string;
  taglineEn: string;
  landmark1Ckb: string;
  landmark1En: string;
  landmark2Ckb: string;
  landmark2En: string;
  waterCkb: string;
  waterEn: string;
  teahouseCkb: string;
  teahouseEn: string;
  residentRoleCkb: string;
  residentRoleEn: string;
  ladyRoleCkb: string;
  ladyRoleEn: string;
  kidRoleCkb: string;
  kidRoleEn: string;
  policeRoleCkb: string;
  policeRoleEn: string;
  accentHex: string;
  hillColor: string;
  houseNames: Record<string, { nameCkb: string; nameEn: string; descCkb: string; descEn: string }>;
}

export const KURDISTAN_CITIES: KurdistanCityDef[] = [
  {
    id: 'kirkuk',
    nameCkb: 'کەرکوک',
    nameEn: 'Kirkuk',
    taglineCkb: 'قەڵای کەرکوک · بابە گوڕگوڕ · چەمی خاسە',
    taglineEn: 'Kirkuk Citadel · Baba Gurgur · Khasa River',
    landmark1Ckb: 'قەڵای کەرکوک',
    landmark1En: 'Kirkuk Citadel',
    landmark2Ckb: 'بابە گوڕگوڕ',
    landmark2En: 'Baba Gurgur',
    waterCkb: 'چەمی خاسە',
    waterEn: 'Khasa River',
    teahouseCkb: 'چایخانەی کەرکوک',
    teahouseEn: 'Kirkuk Chaikhana',
    residentRoleCkb: 'دانیشتووی کەرکوک',
    residentRoleEn: 'Kirkuk Resident',
    ladyRoleCkb: 'خاتوونی کەرکوک',
    ladyRoleEn: 'Kirkuk Lady',
    kidRoleCkb: 'منداڵی گەڕەکی کەرکوک',
    kidRoleEn: 'Kirkuk Neighborhood Kid',
    policeRoleCkb: 'پۆلیسی کەرکوک',
    policeRoleEn: 'Kirkuk Police Officer',
    accentHex: '#f59e0b',
    hillColor: '#22c55e',
    houseNames: {
      starter_home: {
        nameCkb: 'خانووی گەڕەکی ڕەحیماوا',
        nameEn: 'Rahimawa House',
        descCkb: 'خانوویەکی جوان لە گەڕەکی ڕەحیماوای کەرکوک — بچۆ ناوەوە و کامێرا دەچێتە ژوورەوە!',
        descEn: 'Neighborhood home in Rahimawa, Kirkuk — walk inside with full interior camera!',
      },
      park_villa: {
        nameCkb: 'ڤێلای گەڕەکی ئیسکان',
        nameEn: 'Iskan Modern Villa',
        descCkb: 'ڤێلایەکی فراوان لە گەڕەکی ئیسکان نزیک پارکی کەرکوک',
        descEn: 'Spacious modern villa in Iskan right next to Kirkuk Park',
      },
      beach_mansion: {
        nameCkb: 'کۆشکی قەراغ چەمی خاسە',
        nameEn: 'Khasa River Mansion',
        descCkb: 'کۆشکێکی شاهانە لەسەر قەراغی چەمی خاسەی کەرکوک — باشترین پەناگە!',
        descEn: 'Luxury mansion overlooking Khasa River in Kirkuk — ultimate safehouse!',
      },
    },
  },
  {
    id: 'erbil',
    nameCkb: 'هەولێر',
    nameEn: 'Erbil (Hawler)',
    taglineCkb: 'قەڵای هەولێر · منارەی چۆڵی · پارکی سامی',
    taglineEn: 'Erbil Citadel · Choli Minaret · Sami Park',
    landmark1Ckb: 'قەڵای هەولێر',
    landmark1En: 'Erbil Citadel',
    landmark2Ckb: 'منارەی چۆڵی',
    landmark2En: 'Choli Minaret',
    waterCkb: 'دەریاچەی سامی عەبدولڕەحمان',
    waterEn: 'Sami Park Lake',
    teahouseCkb: 'چایخانەی مەچکۆ',
    teahouseEn: 'Machko Chaikhana',
    residentRoleCkb: 'دانیشتووی هەولێر',
    residentRoleEn: 'Erbil Resident',
    ladyRoleCkb: 'خاتوونی هەولێر',
    ladyRoleEn: 'Erbil Lady',
    kidRoleCkb: 'منداڵی گەڕەکی هەولێر',
    kidRoleEn: 'Erbil Neighborhood Kid',
    policeRoleCkb: 'پۆلیسی هەولێر',
    policeRoleEn: 'Erbil Police Officer',
    accentHex: '#10b981',
    hillColor: '#65a30d',
    houseNames: {
      starter_home: {
        nameCkb: 'خانووی گەڕەکی عەنکاوە',
        nameEn: 'Ankawa House',
        descCkb: 'خانوویەکی ڕازاوە لە گەڕەکی عەنکاوەی هەولێر — بە ژووری ناوەوەی تەواو!',
        descEn: 'Cozy neighborhood house in Ankawa, Erbil — walk inside freely!',
      },
      park_villa: {
        nameCkb: 'ڤێلای شەقامی ١٠٠ مەتری',
        nameEn: '100m Road Villa',
        descCkb: 'ڤێلایەکی مۆدێرن لە دڵی شاری هەولێر نزیک پارکی شار',
        descEn: 'Modern villa on Erbil 100m boulevard right near central park',
      },
      beach_mansion: {
        nameCkb: 'کۆشکی شاخی سەفین',
        nameEn: 'Sami Lake Mansion',
        descCkb: 'کۆشکی گەورەی پایتەخت بە دیمەنی دەریاچەکەوە',
        descEn: 'Grand Erbil safehouse mansion overlooking the lakefront',
      },
    },
  },
  {
    id: 'slemani',
    nameCkb: 'سلێمانی',
    nameEn: 'Sulaymaniyah',
    taglineCkb: 'شاخی گۆیژە · چاڤی لاند · سەهۆڵەکە',
    taglineEn: 'Goyzha Mountain · Chavi Land · Saholaka',
    landmark1Ckb: 'شاخی گۆیژە',
    landmark1En: 'Goyzha Peak',
    landmark2Ckb: 'چاڤی لاند',
    landmark2En: 'Chavi Land',
    waterCkb: 'دەریاچەی دوکان',
    waterEn: 'Dukan Lake',
    teahouseCkb: 'چایخانەی شەعب',
    teahouseEn: 'Shaab Chaikhana',
    residentRoleCkb: 'دانیشتووی سلێمانی',
    residentRoleEn: 'Slemani Resident',
    ladyRoleCkb: 'خاتوونی سلێمانی',
    ladyRoleEn: 'Slemani Lady',
    kidRoleCkb: 'منداڵی سەهۆڵەکە',
    kidRoleEn: 'Slemani Neighborhood Kid',
    policeRoleCkb: 'پۆلیسی سلێمانی',
    policeRoleEn: 'Slemani Police Officer',
    accentHex: '#0ea5e9',
    hillColor: '#15803d',
    houseNames: {
      starter_home: {
        nameCkb: 'خانووی گەڕەکی بەختیاری',
        nameEn: 'Bakhtyari House',
        descCkb: 'خانوویەکی خۆش لە بەختیاریی سلێمانی — بچۆ ناوەوە و بحەسێرەوە!',
        descEn: 'Warm home in Bakhtyari, Slemani — full walkable interior!',
      },
      park_villa: {
        nameCkb: 'ڤێلای شەقامی سالم',
        nameEn: 'Salim Street Villa',
        descCkb: 'ڤێلایەکی جوان لەسەر شەقامی سالم و نزیک سەهۆڵەکە',
        descEn: 'Stylish villa along Salim Street near Saholaka',
      },
      beach_mansion: {
        nameCkb: 'کۆشکی بناری گۆیژە',
        nameEn: 'Goyzha View Mansion',
        descCkb: 'کۆشکێکی دڵڕفێن لە بناری گۆیژە بە دیمەنی دەریاچەوە',
        descEn: 'Scenic mansion beneath Goyzha mountain overlooking the water',
      },
    },
  },
  {
    id: 'duhok',
    nameCkb: 'دهۆک',
    nameEn: 'Duhok',
    taglineCkb: 'شاخی زاوا · بەنداوی دهۆک · دۆڵی جوان',
    taglineEn: 'Zawa Mountain · Duhok Dam · Badinan Valley',
    landmark1Ckb: 'قەڵای زاوا',
    landmark1En: 'Zawa Fortress',
    landmark2Ckb: 'بەنداوی دهۆک',
    landmark2En: 'Duhok Dam',
    waterCkb: 'دەریاچەی بەنداوی دهۆک',
    waterEn: 'Duhok Dam Lake',
    teahouseCkb: 'چایخانەی دهۆک',
    teahouseEn: 'Duhok Chaikhana',
    residentRoleCkb: 'دانیشتووی دهۆک',
    residentRoleEn: 'Duhok Resident',
    ladyRoleCkb: 'خاتوونی دهۆک',
    ladyRoleEn: 'Duhok Lady',
    kidRoleCkb: 'منداڵی گەڕەکی دهۆک',
    kidRoleEn: 'Duhok Neighborhood Kid',
    policeRoleCkb: 'پۆلیسی دهۆک',
    policeRoleEn: 'Duhok Police Officer',
    accentHex: '#06b6d4',
    hillColor: '#166534',
    houseNames: {
      starter_home: {
        nameCkb: 'خانووی گەڕەکی نزارکێ',
        nameEn: 'Nizarke House',
        descCkb: 'خانوویەکی ئارام لە گەڕەکی نزارکێی دهۆک — بە کامێرای ناوەوە!',
        descEn: 'Peaceful home in Nizarke, Duhok with full interior camera!',
      },
      park_villa: {
        nameCkb: 'ڤێلای گەڕەکی ماڵتا',
        nameEn: 'Malta Villa',
        descCkb: 'ڤێلایەکی فراوان لە ماڵتا بە دیمەنی شاخی زاوا',
        descEn: 'Spacious villa in Malta facing Zawa Mountain',
      },
      beach_mansion: {
        nameCkb: 'کۆشکی بەنداوی دهۆک',
        nameEn: 'Duhok Dam Mansion',
        descCkb: 'کۆشکێکی گەورە لەسەر قەراغی ئاوی بەنداوی دهۆک',
        descEn: 'Luxury lakeside mansion beside Duhok Dam waters',
      },
    },
  },
  {
    id: 'halabja',
    nameCkb: 'هەڵەبجە',
    nameEn: 'Halabja',
    taglineCkb: 'مۆنۆمێنتی هەڵەبجە · باخی هەنار · هەورامان',
    taglineEn: 'Halabja Monument · Pomegranate Orchards · Hawraman',
    landmark1Ckb: 'مۆنۆمێنتی هەڵەبجە',
    landmark1En: 'Halabja Monument',
    landmark2Ckb: 'باخەکانی هەنار',
    landmark2En: 'Pomegranate Grove',
    waterCkb: 'چەمی سیروان',
    waterEn: 'Sirwan River',
    teahouseCkb: 'چایخانەی هەڵەبجە',
    teahouseEn: 'Halabja Chaikhana',
    residentRoleCkb: 'دانیشتووی هەڵەبجە',
    residentRoleEn: 'Halabja Resident',
    ladyRoleCkb: 'خاتوونی هەڵەبجە',
    ladyRoleEn: 'Halabja Lady',
    kidRoleCkb: 'منداڵی هەڵەبجە',
    kidRoleEn: 'Halabja Neighborhood Kid',
    policeRoleCkb: 'پۆلیسی هەڵەبجە',
    policeRoleEn: 'Halabja Police Officer',
    accentHex: '#f43f5e',
    hillColor: '#16a34a',
    houseNames: {
      starter_home: {
        nameCkb: 'خانووی گەڕەکی عەنەب',
        nameEn: 'Anab House',
        descCkb: 'خانوویەکی دڵگیر لە هەڵەبجە نزیک باخەکانی هەنار',
        descEn: 'Charming home in Anab, Halabja near the pomegranate orchards',
      },
      park_villa: {
        nameCkb: 'ڤێلای شارەزوور',
        nameEn: 'Sharazoor Villa',
        descCkb: 'ڤێلایەکی سەوز و ئارام لە ناوەندی هەڵەبجە',
        descEn: 'Serene garden villa in central Halabja',
      },
      beach_mansion: {
        nameCkb: 'کۆشکی ئەحمەدئاوا',
        nameEn: 'Ahmadawa Mansion',
        descCkb: 'کۆشکێکی نایاب لە قەراغ چەمی سیروان و بناری هەورامان',
        descEn: 'Scenic mansion overlooking Sirwan River & Hawraman foothills',
      },
    },
  },
];

export function getKurdistanCity(cityId?: KurdistanCityId): KurdistanCityDef {
  return KURDISTAN_CITIES.find((c) => c.id === cityId) ?? KURDISTAN_CITIES[0];
}

export interface HouseDef {
  id: string;
  nameCkb: string;
  nameEn: string;
  descCkb: string;
  descEn: string;
  price: number;
  houseX: number;
  houseZ: number;
  doorX: number;
  doorZ: number;
  wallColor: string;
  roofColor: string;
  yaw: number;
}

export const CITY_HOUSES: HouseDef[] = [
  {
    id: 'starter_home',
    nameCkb: 'خانووی گەڕەکی ڕەحیماوا',
    nameEn: 'Rahimawa House',
    descCkb: 'خانوویەکی جوان لە گەڕەکی ڕەحیماوای کەرکوک — بچۆ ناوەوە و کامێرا دەچێتە ژوورەوە!',
    descEn: 'Neighborhood home in Rahimawa, Kirkuk — walk inside with full interior camera!',
    price: 600,
    houseX: -100,
    houseZ: 20,
    doorX: -100,
    doorZ: 26.8,
    wallColor: '#fef3c7',
    roofColor: '#dc2626',
    yaw: 0,
  },
  {
    id: 'park_villa',
    nameCkb: 'ڤێلای گەڕەکی ئیسکان',
    nameEn: 'Iskan Modern Villa',
    descCkb: 'ڤێلایەکی فراوان لە گەڕەکی ئیسکان نزیک پارکی کەرکوک',
    descEn: 'Spacious modern villa in Iskan right next to Kirkuk Park',
    price: 1400,
    houseX: 80,
    houseZ: -40,
    doorX: 80,
    doorZ: -33.2,
    wallColor: '#e0f2fe',
    roofColor: '#0284c7',
    yaw: 0,
  },
  {
    id: 'beach_mansion',
    nameCkb: 'کۆشکی قەراغ چەمی خاسە',
    nameEn: 'Khasa River Mansion',
    descCkb: 'کۆشکێکی شاهانە لەسەر قەراغی چەمی خاسەی کەرکوک — باشترین پەناگە!',
    descEn: 'Luxury mansion overlooking Khasa River in Kirkuk — ultimate safehouse!',
    price: 2400,
    houseX: -45,
    houseZ: 136,
    doorX: -45,
    doorZ: 128.5,
    wallColor: '#fce7f3',
    roofColor: '#7c3aed',
    yaw: Math.PI,
  },
];

export interface HudState {
  cityId: KurdistanCityId;
  cash: number;
  health: number;
  wantedStars: number;
  bustedProgress: number; // 0..1
  inVehicle: boolean;
  vehicleType: VehicleType | null;
  speedKmh: number;
  cameraMode: CameraMode;
  isSitting: boolean;
  isRunning: boolean;
  isDancingShayi: boolean;
  isHiding: boolean;
  hidingHouseId: string | null;
  stealthClearProgress: number; // 0..1 when hiding from police
  spottedByPolice: boolean;
  timeOfDay: number;
  isNight: boolean;
  weather: 'sunny' | 'rain';
  activeGadget: ActiveGadget;
  ownedGadgets: ActiveGadget[];
  ownedVehicles: VehicleType[];
  ownedHouses: string[];
  completedMissionTypes: MissionType[];
  playerSpouse: SpouseInfo | null;
  npcMarriagesCount: number;
  activeShayiLabel: { ckb: string; en: string } | null;
  customWaypoint: { x: number; z: number } | null;
  nearbyNpc: {
    npcIndex: number;
    nameCkb: string;
    nameEn: string;
    variant: NpcVariant;
  } | null;
  nearbyPrompt: {
    type: 'vehicle' | 'shop' | 'bench' | 'mission' | 'hoop' | 'house' | 'hideout' | 'npcChat';
    labelCkb: string;
    labelEn: string;
    shopType?: ShopType;
    missionType?: MissionType;
    houseId?: string;
    npcIndex?: number;
  } | null;
  activeMission: {
    type: MissionType;
    titleCkb: string;
    titleEn: string;
    progressText: string;
    timeLeft: number;
    reward: number;
    distanceMeters: number | null;
  } | null;
  toast: {
    id: number;
    textCkb: string;
    textEn: string;
    tone: 'good' | 'warn' | 'info';
  } | null;
  fpsActual: number;
}

export interface MinimapSnapshot {
  playerX: number;
  playerZ: number;
  playerYaw: number;
  waypointX: number | null;
  waypointZ: number | null;
  customWaypointX: number | null;
  customWaypointZ: number | null;
  vehicles: Array<{ x: number; z: number; isPolice: boolean }>;
  shops: Array<{ x: number; z: number; type: ShopType }>;
  missions: Array<{ x: number; z: number; type: MissionType }>;
  houses: Array<{ id: string; x: number; z: number; owned: boolean }>;
}

export interface NpcConfrontationInfo {
  npcIndex: number;
  mode: 'confrontation' | 'chat';
  variant: NpcVariant;
  npcNameCkb: string;
  npcNameEn: string;
  roleCkb: string;
  roleEn: string;
  isPlayingSoccer?: boolean;
  shirtColor: string;
  skinColor: string;
  hatColor: string;
  hairColor: string;
  isMarriedToPlayer?: boolean;
  marriedToNameCkb?: string | null;
  marriedToNameEn?: string | null;
  marayiAmount?: number;
}

export interface MissionBriefing {
  type: MissionType;
  callerCkb: string;
  callerEn: string;
  roleCkb: string;
  roleEn: string;
  avatarBg: string;
  shirtColor: string;
  hatColor: string;
  linesCkb: string[];
  linesEn: string[];
  reward: number;
}

export const MISSION_BRIEFINGS: Record<MissionType, MissionBriefing> = {
  race: {
    type: 'race',
    callerCkb: 'کاک ڕێباز',
    callerEn: 'Big Rebaz',
    roleCkb: 'ڕێکخەری کێبڕکێی کەرکوک',
    roleEn: 'Kirkuk Street Race Boss',
    avatarBg: '#991b1b',
    shirtColor: '#ef4444',
    hatColor: '#facc15',
    linesCkb: [
      'سڵاو {name}! ئەمشەو کێبڕکێی گەورەمان هەیە لە ناوەندی شاری کەرکوک نزیک قەڵا.',
      '{name}، ئۆتۆمبێلێکی خێرامان بۆ ئامادە کردوویت — بە هەموو خاڵە سەوزەکاندا بڕۆ پێش ئەوەی کات تەواو بێت!',
    ],
    linesEn: [
      "Yo {name}! Tonight we're running the big Kirkuk downtown street circuit past the Citadel.",
      'I left a Turbo GT ready for you — hit every green checkpoint before the timer drops!',
    ],
    reward: 450,
  },
  delivery: {
    type: 'delivery',
    callerCkb: 'مامۆستا ئازاد',
    callerEn: 'Azad Express',
    roleCkb: 'گەیاندنی کەرکوک',
    roleEn: 'Kirkuk Courier Lead',
    avatarBg: '#1e3a8a',
    shirtColor: '#3b82f6',
    hatColor: '#38bdf8',
    linesCkb: [
      'سڵاو {name}، ٣ پۆستی زۆر گرنگمان هەیە دەبێت بە خێرایی بگەنە ڕەحیماوا و شۆرجە و ناوەندی شار.',
      'نەخشەکە سەیر بکە و بەدوای خاڵە سەوزەکاندا بڕۆ {name}. پاداشتێکی باشت دەدەینێ!',
    ],
    linesEn: [
      'Hey {name}, I got 3 urgent parcels heading for Rahimawa, Shorja, and Downtown Kirkuk.',
      'Check your radar for the green dropzones, {name}. Deliver all three and the cash is yours!',
    ],
    reward: 350,
  },
  basketball: {
    type: 'basketball',
    callerCkb: 'دانا سپۆرت',
    callerEn: 'Coach Dana',
    roleCkb: 'ڕاهێنەری پارکی کەرکوک',
    roleEn: 'Kirkuk Park Hoop Champ',
    avatarBg: '#9a3412',
    shirtColor: '#f97316',
    hatColor: '#ffffff',
    linesCkb: [
      '{name}! وەرە بۆ یاریگای باسکەی پارکی کەرکوک، بزانین دەستت چۆنە!',
      'تەنها ٣ تۆپ بخە ناو سەبەتەکە پێش تەواوبوونی کات و $280 ببەرەوە {name}.',
    ],
    linesEn: [
      "{name}! Meet me at the Kirkuk Park basketball court — let's see your jump shot!",
      'Sink 3 baskets before the clock runs out and take home $280.',
    ],
    reward: 280,
  },
  stunts: {
    type: 'stunts',
    callerCkb: 'شوان ستانت',
    callerEn: 'Shwan Stunts',
    roleCkb: 'فلیمکاری سەرکێش',
    roleEn: 'Daredevil Driver',
    avatarBg: '#854d0e',
    shirtColor: '#eab308',
    hatColor: '#0f172a',
    linesCkb: [
      'سڵاو {name}! ڤیدیۆیەکی نوێمان هەیە لە کەرکوک و پێویستمان بە بازدانی گەورەی ئۆتۆمبێلە.',
      '{name}، بە خێرایی تەواوەوە ٢ جار بەسەر ڕامپە زەردەکانی ناو شاردا بازبدە!',
    ],
    linesEn: [
      'Hey {name}! We need crazy aerial car footage across Kirkuk for our new city reel.',
      'Hit full throttle and launch off 2 yellow stunt ramps around town, {name}!',
    ],
    reward: 380,
  },
  cashhunt: {
    type: 'cashhunt',
    callerCkb: 'نەناسراو X',
    callerEn: 'Agent X',
    roleCkb: 'زانیاری نهێنی کەرکوک',
    roleEn: 'Kirkuk Insider',
    avatarBg: '#065f46',
    shirtColor: '#10b981',
    hatColor: '#1e293b',
    linesCkb: [
      'گوێ بگرە {name}... ٤ جانتای پارە لە دەوروبەری قەڵا و چەمی خاسە و گەڕەکەکان شاردراونەتەوە.',
      'ڕادارەکە شوێنەکانت پێ دەڵێت {name} — پێش ئەوانی تر هەموویان کۆبکەرەوە!',
    ],
    linesEn: [
      'Listen up {name}... 4 cash briefcases were stashed between the Citadel and Khasa River.',
      'Follow your GPS markers and grab all four before anyone else finds them!',
    ],
    reward: 500,
  },
  policeescape: {
    type: 'policeescape',
    callerCkb: 'کاک ڕێباز',
    callerEn: 'Big Rebaz',
    roleCkb: 'ئاگادارکردنەوەی خێرا',
    roleEn: 'Emergency Call',
    avatarBg: '#7f1d1d',
    shirtColor: '#dc2626',
    hatColor: '#111827',
    linesCkb: [
      'ئاگاداربە {name}! پۆلیسی کەرکوک زانیاری پێگەیشتووە و ئێستا دەکەونە دوات!',
      '{name}، خێرا لە ماڵەکەت خۆت حەشار بدە یان بە ئۆتۆمبێل لە بازنەی پۆلیس دوور بکەوەرەوە!',
    ],
    linesEn: [
      'Heads up {name}! Kirkuk Police scanners just locked onto your location!',
      'Hide inside your house or shake the cops in a fast ride until your wanted stars clear, {name}!',
    ],
    reward: 600,
  },
  busroute: {
    type: 'busroute',
    callerCkb: 'وەستا کاروان',
    callerEn: 'Boss Karwan',
    roleCkb: 'بەڕێوەبەری گواستنەوەی کەرکوک',
    roleEn: 'Kirkuk Transit Chief',
    avatarBg: '#78350f',
    shirtColor: '#f59e0b',
    hatColor: '#1e3a8a',
    linesCkb: [
      'سڵاو {name}! شۆفێرەکەمان نەهاتووە ئەمڕۆ و دەبێت پاسەکەی کەرکوک ببەیت بە ٤ وێستگەدا.',
      'پاسەکەمان بۆ ئامادە کردوویت {name} — بە وریاییەوە لە هەموو خاڵە سەوزەکان بوەستە.',
    ],
    linesEn: [
      'Hey {name}! Our driver called in sick and we need someone to run the 4 Kirkuk bus stops.',
      'The Metro Bus is waiting for you, {name} — hit every green station before time runs out.',
    ],
    reward: 420,
  },
};

export const VEHICLE_SPECS: Record<
  VehicleType,
  {
    nameCkb: string;
    nameEn: string;
    maxSpeed: number;
    accel: number;
    turnSpeed: number;
    price: number;
    defaultColor: string;
  }
> = {
  sedan: {
    nameCkb: 'ئۆتۆمبێلی شار',
    nameEn: 'City Sedan',
    maxSpeed: 28,
    accel: 18,
    turnSpeed: 2.5,
    price: 0,
    defaultColor: '#3b82f6',
  },
  sports: {
    nameCkb: 'ئۆتۆمبێلی وەرزشی',
    nameEn: 'Turbo GT',
    maxSpeed: 42,
    accel: 28,
    turnSpeed: 2.9,
    price: 900,
    defaultColor: '#ef4444',
  },
  pickup: {
    nameCkb: 'پیکئەپی بەهێز',
    nameEn: 'Ranch Pickup',
    maxSpeed: 26,
    accel: 17,
    turnSpeed: 2.2,
    price: 550,
    defaultColor: '#10b981',
  },
  bus: {
    nameCkb: 'پاسی گەورە',
    nameEn: 'Metro Bus',
    maxSpeed: 20,
    accel: 11,
    turnSpeed: 1.6,
    price: 1200,
    defaultColor: '#f59e0b',
  },
  motorcycle: {
    nameCkb: 'ماتۆڕی خێرا',
    nameEn: 'Street Moto',
    maxSpeed: 38,
    accel: 26,
    turnSpeed: 3.4,
    price: 450,
    defaultColor: '#f97316',
  },
  police: {
    nameCkb: 'ئۆتۆمبێلی پۆلیس',
    nameEn: 'Police Cruiser',
    maxSpeed: 35,
    accel: 24,
    turnSpeed: 2.7,
    price: 1500,
    defaultColor: '#1e293b',
  },
};

export const DEFAULT_CUSTOMIZATION: PlayerCustomization = {
  outfitStyle: 'kurdish',
  shirtColor: '#334155',
  pantsColor: '#475569',
  sashColor: '#dc2626',
  skinColor: '#f1c27d',
  hairColor: '#1f2937',
  hatStyle: 'jamadani',
  hatColor: '#f8fafc',
  glasses: false,
};

export const DEFAULT_SETTINGS: GameSettings = {
  language: 'ckb',
  cityId: 'kirkuk',
  fpsLimit: 60,
  graphicsQuality: 'high',
  weatherMode: 'auto',
  autoTimeCycle: true,
  timeOfDay: 10.5,
  soundEnabled: true,
  cameraSensitivity: 1.0,
};

export const TEXT = {
  ckb: {
    startNew: 'یاری نوێ دەستپێبکە',
    continueGame: 'بەردەوامبوون',
    loadGame: 'هێنانەوەی پاشەکەوت',
    settings: 'ڕێکخستنەکان',
    pause: 'وەستاندن',
    resume: 'گەڕانەوە بۆ یاری',
    saveGame: 'پاشەکەوتکردنی یاری',
    backTitle: 'گەڕانەوە بۆ سەرەتا',
    clothesShop: 'دوکانی جل و بەرگی کوردی',
    garageShop: 'گەراجی ئۆتۆمبێل',
    gadgetsShop: 'دوکانی کەرەستە',
    weaponsShop: 'دوکانی دەمانچە و چەک',
    teahouseShop: 'چایخانەی کەرکوک',
    housesShop: 'کڕینی خانوو',
    activities: 'ئەرکەکان (Missions)',
    phoneTitle: 'مۆبایل و ئەرکەکان',
    mapTitle: 'نەخشەی شار',
    hide: 'خۆحەشاردان',
    unhide: 'دەرچوون',
    hiddenFromPolice: 'خۆت حەشارداوە لە پۆلیس!',
    spottedByPolice: 'پۆلیس دەتبینێت! پەنا بگرە',
    close: 'داخستن',
    buy: 'کڕین',
    equip: 'بەکارهێنان',
    owned: 'هەتە',
    spawnCar: 'دەرکردنی ئۆتۆمبێل',
    paintCar: 'ڕەنگکردن',
    shirt: 'چۆخە / بلوس',
    pants: 'شەڕواڵ / پانتۆڵ',
    sash: 'پشتێندی کوردی',
    skin: 'ڕەنگی پێست',
    hat: 'کڵاو و جەمەدانی',
    glasses: 'چاویلکە',
    fpsMode: 'خێرایی FPS',
    graphics: 'کوالێتی گرافیک',
    high: 'بەرز',
    mobileOpt: 'مۆبایلی خێرا',
    weather: 'کەشوهەوا',
    auto: 'ئۆتۆماتیک',
    sunny: 'خۆر',
    rain: 'باران',
    timeOfDay: 'کاتی ڕۆژ و شەو',
    autoTime: 'گۆڕانی ئۆتۆماتیکی کات',
    sound: 'دەنگ',
    language: 'زمان',
    camSens: 'خێرایی کامێرا',
    slot: 'خانەی پاشەکەوت',
    emptySlot: 'بەتاڵە',
    savedToast: 'یاری پاشەکەوت کرا!',
    loadedToast: 'یاری هێنرایەوە!',
    jump: 'بازدان',
    punch: 'بۆکس',
    run: 'ڕاکردن',
    sit: 'دانیشتن',
    use: 'تەقە / کار',
    car: 'ئۆتۆمبێل',
    cam: 'کامێرا',
    gas: 'گاز',
    brake: 'بریک',
    horn: 'هۆرن',
    wanted: 'پۆلیس بەدواتەوەیە',
    busted: 'دەستگیرکرایت! غەرامەی پۆلیس درا',
    escaped: 'لە پۆلیس ڕزگارت بوو!',
    controlsHint: 'مۆبایل: جۆیستیک و دوگمەکان · کۆمپیوتەر: WASD جوڵە · Space بازدان · Q بۆکس · C خۆحەشاردان · E ئۆتۆمبێل',
    raceTitle: 'کێبڕکێی کەرکوک',
    deliveryTitle: 'گەیاندنی پۆست',
    basketballTitle: 'یاری باسکەی پارک',
    stuntsTitle: 'بازدانی سەر ڕامپ',
    cashhuntTitle: 'گەڕان بەدوای جانتای پارە',
    policeescapeTitle: 'ڕزگاربوون لە پۆلیس',
    busrouteTitle: 'شۆفێری پاسی کەرکوک',
    startActivity: 'دەستپێکردن',
    cancelMission: 'هەڵوەشاندنەوەی ئەرک',
    payBribe: 'لابردنی پۆلیس ($150)',
    talkAi: 'قسەکردن (AI)',
    shayi: 'شایی',
    stopShayi: 'وەستان',
    marayi: 'مارەیی و هاوسەرگیری',
  },
  en: {
    startNew: 'Start New Game',
    continueGame: 'Continue City',
    loadGame: 'Load Saved Game',
    settings: 'Settings',
    pause: 'Paused',
    resume: 'Resume Game',
    saveGame: 'Save Game',
    backTitle: 'Main Menu',
    clothesShop: 'Kurdish Tailor & Style',
    garageShop: 'Auto Garage',
    gadgetsShop: 'Gadget & Toy Shop',
    weaponsShop: 'Gun & Weapon Shop',
    teahouseShop: 'Kirkuk Chaikhana',
    housesShop: 'Buy Houses',
    activities: 'Missions',
    phoneTitle: 'Kurdistan Mobile',
    mapTitle: 'Kurdistan City Map',
    hide: 'Hide',
    unhide: 'Come Out',
    hiddenFromPolice: 'Hidden from Police!',
    spottedByPolice: 'Police spotted you! Find cover',
    close: 'Close',
    buy: 'Buy',
    equip: 'Equip',
    owned: 'Owned',
    spawnCar: 'Spawn Ride',
    paintCar: 'Respray Color',
    shirt: 'Chokha / Jacket',
    pants: 'Shalwar / Pants',
    sash: 'Kurdish Sash (Pshtend)',
    skin: 'Skin Tone',
    hat: 'Hat / Jamadani',
    glasses: 'Sunglasses',
    fpsMode: 'Target FPS',
    graphics: 'Graphics Quality',
    high: 'High',
    mobileOpt: 'Mobile Fast',
    weather: 'Weather',
    auto: 'Auto',
    sunny: 'Sunny',
    rain: 'Rain',
    timeOfDay: 'Time of Day',
    autoTime: 'Auto Day/Night Cycle',
    sound: 'Audio',
    language: 'Language',
    camSens: 'Camera Sensitivity',
    slot: 'Save Slot',
    emptySlot: 'Empty Slot',
    savedToast: 'Game Saved!',
    loadedToast: 'Save Loaded!',
    jump: 'Jump',
    punch: 'Punch',
    run: 'Run',
    sit: 'Sit',
    use: 'Fire / Use',
    car: 'Car',
    cam: 'Cam',
    gas: 'Gas',
    brake: 'Brake',
    horn: 'Horn',
    wanted: 'Wanted',
    busted: 'Busted! Paid police fine',
    escaped: 'Escaped the police!',
    controlsHint: 'Touch: Joystick & Buttons · Keyboard: WASD Move · Space Jump · Q Punch · C Hide · G Shayi · E Vehicle',
    raceTitle: 'Kirkuk Street Race',
    deliveryTitle: 'Parcel Delivery',
    basketballTitle: 'Park Basketball',
    stuntsTitle: 'Stunt Ramp Jump',
    cashhuntTitle: 'Cash Briefcase Hunt',
    policeescapeTitle: 'Police Escape',
    busrouteTitle: 'Kirkuk Bus Route',
    startActivity: 'Start Mission',
    cancelMission: 'Cancel Mission',
    payBribe: 'Clear Wanted ($150)',
    talkAi: 'AI Chat',
    shayi: 'Shayi',
    stopShayi: 'Stop',
    marayi: 'Marriage & Marayi',
  },
} as const;

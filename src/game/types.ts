export type Language = 'ckb' | 'en';
export type KurdistanCityId = 'kirkuk' | 'erbil' | 'slemani' | 'duhok' | 'zakho' | 'halabja';
export type KurdishDialect = 'sorani' | 'badini' | 'hawrami';

export function getNpcDialect(cityId: KurdistanCityId | undefined, npcIndex: number): KurdishDialect {
  if (cityId === 'duhok' || cityId === 'zakho') return 'badini';
  if (cityId === 'halabja') return npcIndex % 2 === 0 ? 'hawrami' : 'sorani';
  return 'sorani';
}
export type CameraMode = 'third' | 'first';
export type WeatherMode = 'auto' | 'sunny' | 'rain';
export type FpsLimit = 20 | 30 | 60;
export type GraphicsQuality = 'high' | 'mobile';
export type VehicleType =
  | 'sedan'
  | 'sports'
  | 'pickup'
  | 'marziya'
  | 'bmw770i'
  | 'vectra'
  | 'bus'
  | 'motorcycle'
  | 'hondairani'
  | 'police'
  | 'ambulance';
export type MissionType =
  | 'race'
  | 'delivery'
  | 'basketball'
  | 'stunts'
  | 'cashhunt'
  | 'policeescape'
  | 'busroute'
  | 'taxi'
  | 'bmw_sprint'
  | 'marziya_cargo'
  | 'vectra_rally'
  | 'honda_courier'
  | 'bazaarrun'
  | 'riverpatrol'
  | 'citadel_tour'
  | 'ambush_clear'
  | 'mega_stunt'
  | 'night_chase'
  | 'wedding_convoy'
  | 'tea_delivery';
export type ShopType =
  | 'clothes'
  | 'garage'
  | 'gadgets'
  | 'weapons'
  | 'teahouse'
  | 'barber'
  | 'salon'
  | 'police_station'
  | 'bank'
  | 'atm';
export type ActiveGadget = 'hand' | 'pistol' | 'smg' | 'shotgun' | 'blaster' | 'basketball' | 'boost';
export type NpcVariant = 'man' | 'woman' | 'child' | 'police';
export type FoodDrinkItem =
  | 'tea'
  | 'coffee'
  | 'mastaw'
  | 'kulecha'
  | 'kebab'
  | 'kubba'
  | 'samovar'
  | 'energy';
export type PhoneCameraFilter = 'none' | 'warm' | 'night' | 'bw';

export interface PhonePhoto {
  id: string;
  dataUrl: string;
  cityId: KurdistanCityId;
  mode: 'selfie' | 'street';
  filter: PhoneCameraFilter;
  takenAt: string;
}

export interface PlayerCustomization {
  gender?: 'boy' | 'girl';
  outfitStyle?: 'kurdish' | 'casual';
  shirtColor: string;
  pantsColor: string;
  sashColor?: string;
  skinColor: string;
  hairColor: string;
  hairStyle?: 'classic' | 'fade' | 'spiky' | 'long' | 'wavy' | 'braids' | 'bun';
  beardStyle?: 'none' | 'stubble' | 'full';
  lipstickColor?: string;
  eyeshadowColor?: string;
  blushColor?: string;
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

export type BabyStage = 'newborn' | 'infant' | 'toddler' | 'kid';

export interface BabyInfo {
  id: number;
  name: string;
  gender: 'boy' | 'girl';
  ageDays: number;
  birthDay: number;
  stage: BabyStage;
}

export interface BirthAnnouncementInfo {
  gender: 'boy' | 'girl';
  motherNameCkb: string;
  motherNameEn: string;
  doctorNameCkb: string;
  doctorNameEn: string;
}

export interface SpouseInfo {
  npcIndex: number;
  nameCkb: string;
  nameEn: string;
  marayiAmount: number;
  marriedInCity: KurdistanCityId;
  isPregnant?: boolean;
  pregnancyDays?: number;
  laborReady?: boolean;
}

export interface GirlPhoneContact {
  npcIndex: number;
  nameCkb: string;
  nameEn: string;
  roleCkb: string;
  roleEn: string;
  phoneNumber: string;
  cityId: KurdistanCityId;
  shirtColor: string;
  skinColor: string;
  hatColor: string;
  hairColor: string;
  isMarriedToPlayer?: boolean;
  isPregnant?: boolean;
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
  girlContacts?: GirlPhoneContact[];
  gameDay?: number;
  spouseFollowMode?: 'follow' | 'home';
  childFollowMode?: 'follow' | 'home';
  hairGrowthDays?: number;
  familyBaby?: BabyInfo | null;
  bankBalance?: number;
  hasAtmCard?: boolean;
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
    id: 'zakho',
    nameCkb: 'زاخۆ',
    nameEn: 'Zakho',
    taglineCkb: 'پردی دەلال · چەمی خابوور · بازاڕی زاخۆ',
    taglineEn: 'Delal Bridge · Khabur River · Zakho Bazaar',
    landmark1Ckb: 'پردی دەلال',
    landmark1En: 'Delal Bridge',
    landmark2Ckb: 'چەمی خابوور',
    landmark2En: 'Khabur River',
    waterCkb: 'چەمی خابوور',
    waterEn: 'Khabur River',
    teahouseCkb: 'چایخانەی زاخۆ',
    teahouseEn: 'Zakho Chaikhana',
    residentRoleCkb: 'خەلکێ زاخۆ',
    residentRoleEn: 'Zakho Resident',
    ladyRoleCkb: 'خاتوونا زاخۆ',
    ladyRoleEn: 'Zakho Lady',
    kidRoleCkb: 'زارۆکێ زاخۆ',
    kidRoleEn: 'Zakho Neighborhood Kid',
    policeRoleCkb: 'پۆلیسێ زاخۆ',
    policeRoleEn: 'Zakho Police Officer',
    accentHex: '#14b8a6',
    hillColor: '#166534',
    houseNames: {
      starter_home: {
        nameCkb: 'خانیێ تاخێ بێدارێ',
        nameEn: 'Bedare House',
        descCkb: 'خانیەکێ جوان و ئارام ل نێزیک پردی دەلال ل زاخۆ!',
        descEn: 'Peaceful home in Bedare, Zakho right near Delal Bridge!',
      },
      park_villa: {
        nameCkb: 'ڤێلایا کەنارێ خابووری',
        nameEn: 'Khabur Riverside Villa',
        descCkb: 'ڤێلایەکا بەرفرەھ ل سەر کەنارێ چەمێ خابوور ل زاخۆ',
        descEn: 'Spacious riverside villa overlooking the Khabur in Zakho',
      },
      beach_mansion: {
        nameCkb: 'کۆشکا پردا دەلال',
        nameEn: 'Delal Bridge Mansion',
        descCkb: 'کۆشکەکا شاهانە ل بەرامبەر پردا دەلال یا دیرۆکی!',
        descEn: 'Grand mansion overlooking the historic Delal Stone Bridge!',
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
    descCkb: 'خانوویەکی جوان لە گەڕەکی ڕەحیماوای شار — بە ژووری ناوەوەی تەواو!',
    descEn: 'Cozy neighborhood home with full walkable interior!',
    price: 600,
    houseX: -100,
    houseZ: 18,
    doorX: -100,
    doorZ: 24.6,
    wallColor: '#fef3c7',
    roofColor: '#dc2626',
    yaw: 0,
  },
  {
    id: 'nw_house_1',
    nameCkb: 'خانووی باکووری ڕۆژئاوا ١',
    nameEn: 'West Garden Cottage',
    descCkb: 'خانوویەکی ئارام و هەرزان لە باکووری ڕۆژئاوای شار',
    descEn: 'Peaceful starter cottage in the North-West quarter',
    price: 480,
    houseX: -100,
    houseZ: -100,
    doorX: -100,
    doorZ: -93.4,
    wallColor: '#fef9c3',
    roofColor: '#b91c1c',
    yaw: 0,
  },
  {
    id: 'nw_house_2',
    nameCkb: 'خانووی گوڵزار',
    nameEn: 'Gulzar Corner Villa',
    descCkb: 'خانوویەکی ڕووناک لە گەڕەکی گوڵزار بە گەراجی تایبەتەوە',
    descEn: 'Bright neighborhood villa with private garage bay',
    price: 540,
    houseX: -80,
    houseZ: -100,
    doorX: -80,
    doorZ: -93.4,
    wallColor: '#dbeafe',
    roofColor: '#1d4ed8',
    yaw: 0,
  },
  {
    id: 'nw_house_3',
    nameCkb: 'خانووی ئاشتی',
    nameEn: 'Ashti Residence',
    descCkb: 'خانووی گەڕەکی ئاشتی نزیک شەقامی سەرەکی',
    descEn: 'Comfortable family house near the northern avenue',
    price: 620,
    houseX: -100,
    houseZ: -78,
    doorX: -100,
    doorZ: -84.6,
    wallColor: '#dcfce7',
    roofColor: '#15803d',
    yaw: Math.PI,
  },
  {
    id: 'nw_house_4',
    nameCkb: 'خانووی بەهار',
    nameEn: 'Bahar Courtyard Home',
    descCkb: 'خانووی دڵگیر لە گەڕەکی بەهار بە ڕەنگی سەوز و سپی',
    descEn: 'Charming courtyard home in Bahar block',
    price: 690,
    houseX: -80,
    houseZ: -78,
    doorX: -80,
    doorZ: -84.6,
    wallColor: '#fce7f3',
    roofColor: '#9d174d',
    yaw: Math.PI,
  },
  {
    id: 'sw_house_2',
    nameCkb: 'خانووی یاریگای تۆپێن',
    nameEn: 'Pitchside Alley Home',
    descCkb: 'نزیک یاریگای تۆپێنی گەڕەک — شوێنێکی پڕ لە ژیان',
    descEn: 'Right beside the neighborhood street football pitch',
    price: 680,
    houseX: -80,
    houseZ: 18,
    doorX: -80,
    doorZ: 24.6,
    wallColor: '#e0f2fe',
    roofColor: '#0369a1',
    yaw: 0,
  },
  {
    id: 'sw_house_3',
    nameCkb: 'خانووی کانی سپی',
    nameEn: 'Kani Spi House',
    descCkb: 'خانوویەکی پاک و ڕێک لە گەڕەکی کانی سپی',
    descEn: 'Clean suburban home in the Kani Spi block',
    price: 720,
    houseX: -100,
    houseZ: 42,
    doorX: -100,
    doorZ: 35.4,
    wallColor: '#ffedd5',
    roofColor: '#ea580c',
    yaw: Math.PI,
  },
  {
    id: 'sw_house_4',
    nameCkb: 'خانووی نەورۆز',
    nameEn: 'Nawroz Family Villa',
    descCkb: 'خانووی فراوان لە گەڕەکی نەورۆز بۆ پشوودان و شایی',
    descEn: 'Spacious Nawroz villa built for gatherings and rest',
    price: 760,
    houseX: -80,
    houseZ: 42,
    doorX: -80,
    doorZ: 35.4,
    wallColor: '#f3e8ff',
    roofColor: '#7c3aed',
    yaw: Math.PI,
  },
  {
    id: 'w_house_1',
    nameCkb: 'خانووی شۆرجە ١',
    nameEn: 'Shorja Stone House',
    descCkb: 'خانوویەکی قەشەنگ نزیک شوقەکان و شەقامی بازاڕ',
    descEn: 'Stylish house next to the West apartment towers',
    price: 820,
    houseX: -100,
    houseZ: -40,
    doorX: -100,
    doorZ: -33.4,
    wallColor: '#fef3c7',
    roofColor: '#b45309',
    yaw: 0,
  },
  {
    id: 'w_house_2',
    nameCkb: 'خانووی شۆرجە ٢',
    nameEn: 'Shorja Plaza Home',
    descCkb: 'نزیک چایخانە و گەراجی سەرەکی شار',
    descEn: 'Steps away from the Chaikhana and Auto Garage',
    price: 880,
    houseX: -80,
    houseZ: -40,
    doorX: -80,
    doorZ: -33.4,
    wallColor: '#e2e8f0',
    roofColor: '#334155',
    yaw: 0,
  },
  {
    id: 's_west_1',
    nameCkb: 'خانووی کارێز ١',
    nameEn: 'Karez West Villa',
    descCkb: 'خانووی باشووری ڕۆژئاوا نزیک کەناری ئاوەکە',
    descEn: 'Quiet South-West home near the river boulevard',
    price: 920,
    houseX: -100,
    houseZ: 80,
    doorX: -100,
    doorZ: 86.6,
    wallColor: '#ecfeff',
    roofColor: '#0e7490',
    yaw: 0,
  },
  {
    id: 's_west_2',
    nameCkb: 'خانووی کارێز ٢',
    nameEn: 'Karez Twin Residence',
    descCkb: 'خانووی مۆدێرن بە باخچەی پێشەوە و گەراج',
    descEn: 'Modern twin residence with porch and driveway',
    price: 980,
    houseX: -80,
    houseZ: 80,
    doorX: -80,
    doorZ: 86.6,
    wallColor: '#fef2f2',
    roofColor: '#be123c',
    yaw: 0,
  },
  {
    id: 's_west_3',
    nameCkb: 'خانووی سەرچنار',
    nameEn: 'Sarchinar Terrace',
    descCkb: 'خانوویەکی بێدەنگ بۆ پشوودان و دوورکەوتنەوە لە قەرەباڵغی',
    descEn: 'Quiet terrace house away from downtown traffic',
    price: 1050,
    houseX: -100,
    houseZ: 102,
    doorX: -100,
    doorZ: 95.4,
    wallColor: '#f0fdf4',
    roofColor: '#166534',
    yaw: Math.PI,
  },
  {
    id: 's_west_4',
    nameCkb: 'ڤێلای سێوە',
    nameEn: 'Sewa Suburban Villa',
    descCkb: 'ڤێلایەکی جوان لە باشووری شار بە دیزاینی کوردی',
    descEn: 'Elegant suburban villa in the South district',
    price: 1120,
    houseX: -80,
    houseZ: 102,
    doorX: -80,
    doorZ: 95.4,
    wallColor: '#fffbeb',
    roofColor: '#d97706',
    yaw: Math.PI,
  },
  {
    id: 'sc_house_1',
    nameCkb: 'خانووی ناوەندی باشوور ١',
    nameEn: 'South Avenue Estate',
    descCkb: 'خانووی شەقامی سەرەکی نزیک دوکانی جلوبەرگ و سەرتاشخانە',
    descEn: 'Prime avenue house near the Tailor and Barbershop',
    price: 1200,
    houseX: -40,
    houseZ: 80,
    doorX: -40,
    doorZ: 86.6,
    wallColor: '#e0e7ff',
    roofColor: '#4338ca',
    yaw: 0,
  },
  {
    id: 'sc_house_2',
    nameCkb: 'خانووی ناوەندی باشوور ٢',
    nameEn: 'Central Boulevard Home',
    descCkb: 'ماڵێکی زۆر گونجاو لە ناوەندی جووڵەی شاردا',
    descEn: 'Convenient safehouse right on the central south road',
    price: 1280,
    houseX: -20,
    houseZ: 80,
    doorX: -20,
    doorZ: 86.6,
    wallColor: '#fdf2f8',
    roofColor: '#be185d',
    yaw: 0,
  },
  {
    id: 'sc_house_3',
    nameCkb: 'خانووی ئازادی',
    nameEn: 'Azadi Heights Home',
    descCkb: 'خانوویەکی تایبەت بە دەروازەی فراوانەوە',
    descEn: 'Private gated residence in the Azadi quarter',
    price: 1350,
    houseX: -40,
    houseZ: 102,
    doorX: -40,
    doorZ: 95.4,
    wallColor: '#f1f5f9',
    roofColor: '#0f172a',
    yaw: Math.PI,
  },
  {
    id: 'park_villa',
    nameCkb: 'ڤێلای گەڕەکی ئیسکان',
    nameEn: 'Iskan Modern Villa',
    descCkb: 'ڤێلایەکی فراوان لە گەڕەکی ئیسکان نزیک پارکی ناوەند',
    descEn: 'Spacious modern villa in Iskan right next to Central Park',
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
    id: 'east_park_2',
    nameCkb: 'ڤێلای ڕۆژهەڵاتی پارک',
    nameEn: 'East Park Residence',
    descCkb: 'ڤێلای هاوچەرخ لە تەنیشت پارکی ناوەند و گۆڕەپانی باسکە',
    descEn: 'Contemporary villa bordering Central Park & courts',
    price: 1520,
    houseX: 80,
    houseZ: -18,
    doorX: 80,
    doorZ: -24.6,
    wallColor: '#ecfdf5',
    roofColor: '#059669',
    yaw: Math.PI,
  },
  {
    id: 'ne_estate_1',
    nameCkb: 'کۆشکی بەرزاییەکان ١',
    nameEn: 'Hilltop Estate I',
    descCkb: 'کۆشکێکی بەرز لە باکووری ڕۆژهەڵات نزیک قەڵای شار',
    descEn: 'Upscale estate in the North-East hills near the Citadel',
    price: 1680,
    houseX: 80,
    houseZ: -100,
    doorX: 80,
    doorZ: -93.4,
    wallColor: '#fef9c3',
    roofColor: '#92400e',
    yaw: 0,
  },
  {
    id: 'ne_estate_2',
    nameCkb: 'کۆشکی بەرزاییەکان ٢',
    nameEn: 'Hilltop Estate II',
    descCkb: 'خانوویەکی سەردەمیانە بە دیمەنی شاخ و باکوور',
    descEn: 'Modern residence overlooking the northern mountains',
    price: 1780,
    houseX: 100,
    houseZ: -100,
    doorX: 100,
    doorZ: -93.4,
    wallColor: '#f8fafc',
    roofColor: '#1e293b',
    yaw: 0,
  },
  {
    id: 'ne_estate_3',
    nameCkb: 'ڤێلای زێڕین',
    nameEn: 'Golden Crest Villa',
    descCkb: 'ڤێلای شاهانەی دەوڵەمەندەکان لە گەڕەکی باکوور',
    descEn: 'Executive crest villa in the prestige northern quarter',
    price: 1890,
    houseX: 80,
    houseZ: -78,
    doorX: 80,
    doorZ: -84.6,
    wallColor: '#fff7ed',
    roofColor: '#c2410c',
    yaw: Math.PI,
  },
  {
    id: 'ne_estate_4',
    nameCkb: 'ڤێلای چیای زاگرۆس',
    nameEn: 'Zagros View Estate',
    descCkb: 'پەناگەیەکی زۆر جوان لە بەرزاییەکانی باکووری ڕۆژهەڵات',
    descEn: 'Luxury Zagros foothills estate in the North-East',
    price: 1980,
    houseX: 100,
    houseZ: -78,
    doorX: 100,
    doorZ: -84.6,
    wallColor: '#eff6ff',
    roofColor: '#1e3a8a',
    yaw: Math.PI,
  },
  {
    id: 'beach_mansion',
    nameCkb: 'کۆشکی قەراغ چەمی خاسە',
    nameEn: 'Khasa River Mansion',
    descCkb: 'کۆشکێکی شاهانەی دوو نهۆمی لەسەر قەراغی ئاو بە حەوزەوە!',
    descEn: 'Two-story luxury waterfront mansion with private pool!',
    price: 2400,
    houseX: -45,
    houseZ: 136,
    doorX: -45,
    doorZ: 128.5,
    wallColor: '#fce7f3',
    roofColor: '#7c3aed',
    yaw: Math.PI,
  },
  {
    id: 'river_palace',
    nameCkb: 'قەسری کەنار دەریاچە',
    nameEn: 'Waterfront Royal Villa',
    descCkb: 'گرانبەهاترین کۆشکی شار لەسەر کەنار ئاوەکە!',
    descEn: 'The ultimate waterfront safehouse overlooking the coast!',
    price: 3100,
    houseX: 45,
    houseZ: 136,
    doorX: 45,
    doorZ: 129.4,
    wallColor: '#fef3c7',
    roofColor: '#b91c1c',
    yaw: Math.PI,
  },
];

export type VehicleGear = 'P' | 'R' | 'N' | 'D';

export interface HudState {
  cityId: KurdistanCityId;
  cash: number;
  bankBalance: number;
  hasAtmCard: boolean;
  salaryAmount: number;
  salaryCooldownSec: number;
  health: number;
  wantedStars: number;
  bustedProgress: number; // 0..1
  inVehicle: boolean;
  vehicleType: VehicleType | null;
  gear: VehicleGear;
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
  girlContacts: GirlPhoneContact[];
  isSleeping: boolean;
  gameDay: number;
  spouseFollowMode: 'follow' | 'home';
  childFollowMode: 'follow' | 'home';
  hairGrowthDays: number;
  teaServiceActive: boolean;
  familyBaby: BabyInfo | null;
  isBirthScene: boolean;
  ambulanceLaborActive: boolean;
  npcMarriagesCount: number;
  activeShayiLabel: { ckb: string; en: string } | null;
  customWaypoint: { x: number; z: number } | null;
  taxiState: {
    phase: 'idle' | 'approaching' | 'waiting' | 'boarding' | 'choosing_dest' | 'driving' | 'exiting';
    distanceMeters: number;
    fare: number;
    driverNameCkb: string;
    driverNameEn: string;
    destLabelCkb: string | null;
    destLabelEn: string | null;
  };
  nearbyNpc: {
    npcIndex: number;
    nameCkb: string;
    nameEn: string;
    variant: NpcVariant;
  } | null;
  nearbyPrompt: {
    type: 'vehicle' | 'shop' | 'bench' | 'mission' | 'hoop' | 'house' | 'hideout' | 'npcChat' | 'bed';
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
  incomingProposal: {
    npcIndex: number;
    nameCkb: string;
    nameEn: string;
    shirtColor: string;
    skinColor: string;
    hatColor: string;
    hairColor: string;
    marayiGift: number;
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
  hospital?: { x: number; z: number } | null;
  ambulance?: { x: number; z: number } | null;
  atms?: Array<{ x: number; z: number }>;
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
  affection?: number;
  phoneNumber?: string;
  hasPhoneNumber?: boolean;
  isPregnant?: boolean;
  pregnancyDays?: number;
  laborReady?: boolean;
  spouseFollowMode?: 'follow' | 'home';
  childFollowMode?: 'follow' | 'home';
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
      'تەنها ٣ تۆپ بخە ناو سەبەتەکە پێش تەواوبوونی کات و 280 دینار ببەرەوە {name}.',
    ],
    linesEn: [
      "{name}! Meet me at the Kirkuk Park basketball court — let's see your jump shot!",
      'Sink 3 baskets before the clock runs out and take home 280 IQD.',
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
  taxi: {
    type: 'taxi',
    callerCkb: 'کاک هەڵمەت',
    callerEn: 'Halmatt Taxi',
    roleCkb: 'ڕێکخەری تاکسی شار',
    roleEn: 'City VIP Dispatch',
    avatarBg: '#92400e',
    shirtColor: '#facc15',
    hatColor: '#1e293b',
    linesCkb: [
      'سڵاو {name}، چوار سەرنشینی VIP لە ناوەندی شار چاوەڕێن و بەپەلەن.',
      'بە تاکسییەکەوە بچۆ بۆ لای هەر چوار خاڵەکە پێش تەواوبوونی کات {name}!',
    ],
    linesEn: [
      'Hi {name}, 4 VIP passengers downtown need a fast ride across districts.',
      'Follow the green pickup markers and complete all 4 fares on time!',
    ],
    reward: 400,
  },
  bmw_sprint: {
    type: 'bmw_sprint',
    callerCkb: 'بەڕێز سیروان',
    callerEn: 'Sirwan VIP',
    roleCkb: 'خاوەن پێشانگای ئۆتۆمبێل',
    roleEn: 'Luxury Auto Club',
    avatarBg: '#1e293b',
    shirtColor: '#0ea5e9',
    hatColor: '#f8fafc',
    linesCkb: [
      'سڵاو {name}! ئەمڕۆ تاقیکردنەوەی خێرایی BMW 770iـەکەمانە لەسەر شەقامی سەرەکی.',
      'سواربە و بە خێرایی بە هەر ٥ خاڵە سەوزەکەدا تێپەڕە!',
    ],
    linesEn: [
      'Welcome {name}! Today we test our executive BMW 770i on the main boulevard.',
      'Hit the gas and clear all 5 highway speed checkpoints before time runs out!',
    ],
    reward: 550,
  },
  marziya_cargo: {
    type: 'marziya_cargo',
    callerCkb: 'وەستا سەردار',
    callerEn: 'Sardar Trade',
    roleCkb: 'بازرگانی کەلوپەل',
    roleEn: 'Heavy Logistics Lead',
    avatarBg: '#3f6212',
    shirtColor: '#84cc16',
    hatColor: '#fef3c7',
    linesCkb: [
      'کاک {name}، بارێکی قورسمان هەیە و تەنها مەرزیەکە پێی دەگاتە گەڕەک و بەندەر!',
      'مەرزیەکەمان بۆ ئامادە کردوویت — هەر ٤ شوێنەکە تەواو بکە و 480 دینار وەربگرە.',
    ],
    linesEn: [
      '{name}, we have heavy crates moving across districts — only the tough Marziya can haul them!',
      'Your Marziya pickup is ready outside — hit all 4 cargo dropoffs for 480 IQD.',
    ],
    reward: 480,
  },
  vectra_rally: {
    type: 'vectra_rally',
    callerCkb: 'کاک هێمن',
    callerEn: 'Hemn Tuners',
    roleCkb: 'تیپی ئۆپڵ ڤێکترا',
    roleEn: 'Vectra Street Club',
    avatarBg: '#334155',
    shirtColor: '#94a3b8',
    hatColor: '#0ea5e9',
    linesCkb: [
      '{name}، ئۆپڵ ڤێکترای کلاسیک ئامادەیە بۆ تاقیکردنەوە لە کۆڵان و شەقامەکانی شار.',
      'بە وریایی لە نێو هەموو پێچەکاندا بە ٥ خاڵە سەوزەکەدا بڕۆ!',
    ],
    linesEn: [
      '{name}, a tuned classic Opel Vectra is fueled and waiting for a technical street run.',
      'Carve through all 5 tight corner checkpoints and bring it home cleanly!',
    ],
    reward: 460,
  },
  honda_courier: {
    type: 'honda_courier',
    callerCkb: 'کاک زانا',
    callerEn: 'Zana Express',
    roleCkb: 'گەیاندنی خێرا بە ماتۆڕ',
    roleEn: 'Fast Moto Delivery',
    avatarBg: '#991b1b',
    shirtColor: '#f97316',
    hatColor: '#f8fafc',
    linesCkb: [
      'سڵاو {name}! بە ماتۆڕی هۆندا ئێرانییەکە زۆر بە خێرایی لە قەرەباڵغییەکان دەربچۆ.',
      '٥ پاکەتی بەپەلە بگەیەنە نێو بازاڕ و گەڕەکەکان!',
    ],
    linesEn: [
      'Hey {name}! Hop on the nimble Honda CG 125 Irani and weave through city traffic.',
      'Hit 5 express delivery drops across downtown and neighborhoods!',
    ],
    reward: 420,
  },
  bazaarrun: {
    type: 'bazaarrun',
    callerCkb: 'خاتوو چیمەن',
    callerEn: 'Chiman Bazaar',
    roleCkb: 'سەرپەرشتیاری بازاڕ',
    roleEn: 'Grand Bazaar Steward',
    avatarBg: '#9d174d',
    shirtColor: '#ec4899',
    hatColor: '#fde047',
    linesCkb: [
      'سڵاو {name}، پێویستمان بە کۆکردنەوەی ٤ وەسڵ و سەردانی دوکانەکانی ناوەندی شار هەیە.',
      'بە خێرایی سەردانی هەر ٤ خاڵە سەوزەکە بکە!',
    ],
    linesEn: [
      'Hello {name}, could you quickly collect 4 merchant receipts around the Grand Bazaar?',
      'Dash between all 4 green plaza checkpoints and claim your 340 IQD!',
    ],
    reward: 340,
  },
  riverpatrol: {
    type: 'riverpatrol',
    callerCkb: 'ڕائید ئارام',
    callerEn: 'Ranger Aram',
    roleCkb: 'پارێزەری قەراغ چەم',
    roleEn: 'Waterfront Safety',
    avatarBg: '#0e7490',
    shirtColor: '#06b6d4',
    hatColor: '#0f172a',
    linesCkb: [
      '{name}، دڵنیابە لە سەلامەتی قەراغ چەم و ناوچەی کەناراو و پارکەکان.',
      'سەردانی هەر ٤ خاڵە چاودێرییەکە بکە لەسەر قەراغ ئاوەکە.',
    ],
    linesEn: [
      '{name}, we need a quick sweep along the riverfront beach and lakeside piers.',
      'Check in at all 4 green waterfront patrol stations before the timer expires.',
    ],
    reward: 390,
  },
  citadel_tour: {
    type: 'citadel_tour',
    callerCkb: 'پەروا گەشتیار',
    callerEn: 'Parwa Guide',
    roleCkb: 'ڕێبەری گەشتیاری',
    roleEn: 'Heritage Tour Guide',
    avatarBg: '#047857',
    shirtColor: '#10b981',
    hatColor: '#fef3c7',
    linesCkb: [
      'سڵاو {name}! شوێنە مێژووییەکانی شار چاوەڕێن، لە قەڵاوە هەتا ناوەندی شار.',
      'سەردانی هەر ٤ خاڵە گەشتیارییەکە بکە و 360 دینار ببەرەوە!',
    ],
    linesEn: [
      'Hi {name}! Lead our heritage route from the historic Citadel down to the central square.',
      'Visit all 4 cultural checkpoints around the city for 360 IQD!',
    ],
    reward: 360,
  },
  ambush_clear: {
    type: 'ambush_clear',
    callerCkb: 'نەناسراو X',
    callerEn: 'Agent X',
    roleCkb: 'ئەرکی نهێنی گەڕەک',
    roleEn: 'Tactical Dispatch',
    avatarBg: '#4c1d95',
    shirtColor: '#7c3aed',
    hatColor: '#020617',
    linesCkb: [
      '{name}، چوار خاڵی گومانلێکراو لە گۆشەکانی شار هەیە کە دەبێت بە خێرایی پاک بکرێنەوە.',
      'ئامادەبە و بە وریایی هەر ٤ خاڵەکە تەواو بکە!',
    ],
    linesEn: [
      '{name}, four suspect dropzones across the outer corners need immediate inspection.',
      'Gear up and reach all 4 tactical checkpoints before the clock runs out!',
    ],
    reward: 650,
  },
  mega_stunt: {
    type: 'mega_stunt',
    callerCkb: 'شوان ستانت',
    callerEn: 'Shwan Stunts',
    roleCkb: 'پاڵەوانێتی بازدان',
    roleEn: 'Mega Aerial Show',
    avatarBg: '#b45309',
    shirtColor: '#f59e0b',
    hatColor: '#0f172a',
    linesCkb: [
      '{name}، ئەمجارە بەرنامەیەکی گەورەترمان هەیە — تەواوی شار سەیرت دەکەن!',
      'بە BMW یان ماتۆڕی خێرا ٤ جار بەسەر ڕامپە زەردەکاندا بازبدە و 520 دینار ببەرەوە!',
    ],
    linesEn: [
      '{name}, we are filming a massive aerial highlight reel across the city tonight!',
      'Catch huge air off the yellow stunt ramps 4 times to win 520 IQD!',
    ],
    reward: 520,
  },
  night_chase: {
    type: 'night_chase',
    callerCkb: 'کاک ڕێباز',
    callerEn: 'Big Rebaz',
    roleCkb: 'ئاگادارکردنەوەی بەرز (٣ ئەستێرە)',
    roleEn: 'Code Red Pursuit',
    avatarBg: '#450a0a',
    shirtColor: '#b91c1c',
    hatColor: '#000000',
    linesCkb: [
      'پۆلیس بە تەواوی هێزەوە لەسەر ٣ ئەستێرە بەدواتەوەن {name}!',
      'یان لە خانووەکانت خۆت بشارەوە یان بە خێرایی لە پۆلیس ون ببە و 750 دینار ببەرەوە!',
    ],
    linesEn: [
      'All units are scrambling on a 3-Star alert, {name}!',
      'Hide out inside your owned safehouse or outrun every patrol car for 750 IQD!',
    ],
    reward: 750,
  },
  wedding_convoy: {
    type: 'wedding_convoy',
    callerCkb: 'زاوا شێرزاد',
    callerEn: 'Sherzad Groom',
    roleCkb: 'کاروانی شایی و زەماوەند',
    roleEn: 'Wedding Convoy Lead',
    avatarBg: '#be185d',
    shirtColor: '#f43f5e',
    hatColor: '#f8fafc',
    linesCkb: [
      'ئەمشەو زەماوەند و شاییمانە {name}! کاروانی ئۆتۆمبێلی بووک و زاوا دەبەین بە ناو شاردا.',
      'بە هۆرن و خۆشییەوە بە ٥ خاڵە سەوزەکەدا بڕۆ هەتا گەیشتن بە هۆڵی شایی!',
    ],
    linesEn: [
      'Tonight is a huge Kurdish wedding celebration, {name}!',
      'Lead the wedding convoy along all 5 green city checkpoints to kick off the Shayi dance!',
    ],
    reward: 600,
  },
  tea_delivery: {
    type: 'tea_delivery',
    callerCkb: 'وەستا عومەر',
    callerEn: 'Usta Omar',
    roleCkb: 'سەرپەرشتیاری چایخانە',
    roleEn: 'Chaikhana Master',
    avatarBg: '#78350f',
    shirtColor: '#d97706',
    hatColor: '#fef3c7',
    linesCkb: [
      'سڵاو {name}! سەماوەرە گەرمەکان ئامادەن و پێویستمان بە گەیاندنی خێرایە بۆ ٤ گۆڕەپان.',
      'پێش ئەوەی چاکە سارد ببێتەوە هەر ٤ خاڵە سەوزەکە بگەیەنە!',
    ],
    linesEn: [
      'Hello {name}! Fresh Samovar tea urns need fast delivery to 4 busy plazas.',
      'Deliver them hot across all 4 green markers before the timer hits zero!',
    ],
    reward: 380,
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
  marziya: {
    nameCkb: 'مەرزیە (پیکئەپی لاند کرۆزەر)',
    nameEn: 'Marziya Pickup',
    maxSpeed: 31,
    accel: 21,
    turnSpeed: 2.35,
    price: 780,
    defaultColor: '#f8fafc',
  },
  bmw770i: {
    nameCkb: 'BMW 770i',
    nameEn: 'BMW 770i',
    maxSpeed: 44,
    accel: 29,
    turnSpeed: 2.85,
    price: 1350,
    defaultColor: '#1e293b',
  },
  vectra: {
    nameCkb: 'Opel Vectra',
    nameEn: 'Opel Vectra',
    maxSpeed: 33,
    accel: 22,
    turnSpeed: 2.65,
    price: 520,
    defaultColor: '#94a3b8',
  },
  hondairani: {
    nameCkb: 'ماتۆڕی هۆندا ئێرانی (CG 125)',
    nameEn: 'Honda Irani Moto',
    maxSpeed: 35,
    accel: 25,
    turnSpeed: 3.55,
    price: 320,
    defaultColor: '#dc2626',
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
  ambulance: {
    nameCkb: 'ئەمبوڵانسی ١٢٢',
    nameEn: 'Ambulance 122',
    maxSpeed: 34,
    accel: 22,
    turnSpeed: 2.4,
    price: 1400,
    defaultColor: '#f8fafc',
  },
};

export const DEFAULT_CUSTOMIZATION: PlayerCustomization = {
  gender: 'boy',
  outfitStyle: 'kurdish',
  shirtColor: '#334155',
  pantsColor: '#475569',
  sashColor: '#dc2626',
  skinColor: '#f1c27d',
  hairColor: '#1f2937',
  hairStyle: 'classic',
  beardStyle: 'stubble',
  lipstickColor: 'none',
  eyeshadowColor: 'none',
  blushColor: 'none',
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
    barberShop: 'سەرتاشخانە',
    salonShop: 'ساڵۆنی قژ و مەیکئەپ',
    policeStation: 'بنکەی پۆلیس',
    bank: 'بانکی ناوەندی',
    atm: 'ئامێری ATM',
    housesShop: 'کڕینی خانوو',
    activities: '٢٠ ئەرکەکە (Missions)',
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
    payBribe: 'لابردنی پۆلیس (150 دینار)',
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
    barberShop: 'Barbershop & Salon',
    salonShop: 'Girls Hair & Makeup',
    policeStation: 'Police Station',
    bank: 'Central Bank',
    atm: 'Street ATM',
    housesShop: 'Buy Houses',
    activities: '20 City Missions',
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
    payBribe: 'Clear Wanted (150 IQD)',
    talkAi: 'AI Chat',
    shayi: 'Shayi',
    stopShayi: 'Stop',
    marayi: 'Marriage & Marayi',
  },
} as const;

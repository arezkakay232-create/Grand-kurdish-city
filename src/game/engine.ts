import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { soundManager } from './audio';
import {
  applyConsumableToRig,
  applyCustomizationToRig,
  applyHairGrowthToRig,
  applyWeaponToRig,
  buildHumanoidModel,
  buildNewbornBabyModel,
  buildSoccerBall,
  buildStretcherModel,
  buildVehicleModel,
  HumanoidRig,
  poseCarDriver,
  poseMotorcycleRider,
  resetHumanoidPose,
  VehicleRig,
} from './models';
import { CityTextures, createCityTextures } from './textures';
import {
  ActiveGadget,
  BabyInfo,
  BabyStage,
  BirthAnnouncementInfo,
  CITY_HOUSES,
  CameraMode,
  DEFAULT_CUSTOMIZATION,
  FoodDrinkItem,
  GameSettings,
  GirlPhoneContact,
  getKurdistanCity,
  HudState,
  KurdistanCityId,
  MinimapSnapshot,
  MissionType,
  NpcConfrontationInfo,
  NpcVariant,
  PhoneCameraFilter,
  PlayerCustomization,
  SaveSlotData,
  ShopType,
  SpouseInfo,
  VEHICLE_SPECS,
  VehicleGear,
  VehicleType,
} from './types';
import { buildCityWorld, CITY_LIMIT, HOSPITAL_INTERIOR, HOUSE_INTERIOR, WorldData } from './world';

// Module-scope reusable math objects (zero-GC tick loop)
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _skyColor = new THREE.Color();
const _fogColor = new THREE.Color();
const _sunColor = new THREE.Color();
const _hemiSky = new THREE.Color();
const _hemiGround = new THREE.Color();

interface VehicleEntity {
  id: number;
  type: VehicleType;
  color: string;
  rig: VehicleRig;
  pos: THREE.Vector3;
  velY: number;
  yaw: number;
  speed: number;
  steerAngle: number;
  isAI: boolean;
  isPolice: boolean;
  aiAxis: 'x' | 'z';
  aiDir: 1 | -1;
  aiLaneCoord: number;
  aiPauseTimer: number;
  airtime: number;
  occupantDriver: boolean;
  hornCooldown?: number;
}

interface NpcEntity {
  index: number;
  variant: NpcVariant;
  nameCkb: string;
  nameEn: string;
  roleCkb: string;
  roleEn: string;
  rig: HumanoidRig;
  shadowMesh: THREE.Mesh;
  lookOffset: number;
  pos: THREE.Vector3;
  yaw: number;
  vel: THREE.Vector3;
  walkPhase: number;
  walkBlend: number;
  isPolice: boolean;
  panicTimer: number;
  waypoint: THREE.Vector3;
  shirtColor: string;
  skinColor: string;
  hatColor: string;
  hairColor: string;
  insideHouseTimer: number;
  targetHouseDoor: { x: number; z: number } | null;
  visitCooldown: number;
  chatCooldown: number;
  socialPartnerIdx: number | null;
  socialTimer: number;
  chatBadgeGroup: THREE.Group;
  soccerPitchId: number | null;
  soccerTeam: -1 | 1;
  kickTimer: number;
  marriedToNpcIndex: number | null;
  marriedToPlayer: boolean;
  marayiAmount: number;
  affection: number;
  proposalCooldown: number;
  cryingTimer: number;
  nextSobTimer: number;
  tearDropGroup: THREE.Group;
  injuredPhase: 'downed' | 'on_stretcher' | 'in_ambulance' | null;
  injuredTimer: number;
  stamina: number;
  isExhausted: boolean;
  exhaustTimer: number;
  sweatDropGroup: THREE.Group;
  phoneNumber: string | null;
  isPregnant: boolean;
}

interface AmbulanceRescueEvent {
  npcIndex: number;
  ambulance: VehicleEntity;
  paramedic1: HumanoidRig;
  paramedic2: HumanoidRig;
  stretcher: { root: THREE.Group; patientBed: THREE.Group };
  sosBeacon: THREE.Group;
  phase: 'dispatch' | 'treating' | 'loading' | 'transporting' | 'arrived';
  timer: number;
  stopSpot: THREE.Vector3;
}

interface SoccerBallEntity {
  pitchId: number;
  mesh: THREE.Group;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  goalCooldown: number;
}

interface ProjectileOrb {
  mesh: THREE.Mesh;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  isBasketball: boolean;
  scored: boolean;
}

interface ActiveMissionState {
  type: MissionType;
  checkpoints: THREE.Vector3[];
  currentIdx: number;
  timeLeft: number;
  score: number;
  targetScore: number;
  reward: number;
  markerMesh: THREE.Group;
  rivalVehicle?: VehicleEntity;
}

interface EjectedDriverAnim {
  rig: HumanoidRig;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  yaw: number;
  elapsed: number;
  bounced: boolean;
  isPolice: boolean;
  runDirX: number;
  runDirZ: number;
  spinSign: number;
}

interface VehicleTransitionState {
  mode: 'enter' | 'exit';
  vehicle: VehicleEntity;
  elapsed: number;
  duration: number;
  startPos: THREE.Vector3;
  startYaw: number;
  doorStepLocal: THREE.Vector3;
  seatLocal: THREE.Vector3;
  doorOpenedSoundPlayed: boolean;
  doorClosedSoundPlayed: boolean;
  carjack?: {
    rig: HumanoidRig;
    isPolice: boolean;
    thrown: boolean;
  };
}

function smoothstep01(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function lerpAngleRadians(from: number, to: number, alpha: number): number {
  let diff = to - from;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return from + diff * alpha;
}

export interface EngineCallbacks {
  onHudUpdate: (hud: HudState) => void;
  onOpenShop: (shop: ShopType) => void;
  onOpenHouse: (houseId: string) => void;
  onRequestMissionBriefing: (type: MissionType) => void;
  onNpcConfrontation: (info: NpcConfrontationInfo) => void;
  onBirthAnnouncement?: (info: BirthAnnouncementInfo) => void;
  onPauseRequest: () => void;
}

export class GameEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private textures!: CityTextures;
  private world!: WorldData;
  private cityId: KurdistanCityId = 'kirkuk';
  private isSoftwareGl = false;

  // Lighting, Sky Dome & Weather
  private sunLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private ambientLight!: THREE.AmbientLight;
  private skyDomeMesh!: THREE.Mesh;
  private skyUniforms!: {
    uTopColor: { value: THREE.Color };
    uHorizonColor: { value: THREE.Color };
    uSunColor: { value: THREE.Color };
    uSunDir: { value: THREE.Vector3 };
    uTime: { value: number };
    uCloudDensity: { value: number };
    uStarIntensity: { value: number };
    uFastSky: { value: number };
  };
  private rainMesh!: THREE.InstancedMesh;
  private rainDrops: Array<{ x: number; y: number; z: number; speed: number }> = [];

  // Player
  private playerRig!: HumanoidRig;
  private playerShadowMesh!: THREE.Mesh;
  private playerPos = new THREE.Vector3(0, 0.14, 18);
  private playerVelY = 0;
  private playerYaw = Math.PI;
  private playerWalkPhase = 0;
  private playerWalkBlend = 0;
  private isGrounded = true;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private isSitting = false;
  private isRunning = false;
  private isDancingShayi = false;
  private shayiPhase = 0;
  private isHiding = false;
  private hidingHouseId: string | null = null;
  private houseReturnPos = new THREE.Vector3(0, 0.14, 18);
  private stealthClearProgress = 0;
  private spottedByPolice = false;
  private punchAnimTimer = 0;
  private playerDownTimer = 0;
  private playerHitCooldown = 0;
  private playerHitVel = new THREE.Vector3();
  private phoneOpen = false;
  private phoneAnim = 0;
  private phoneCamActive = false;
  private phoneCamSelfie = false;
  private phoneCamZoom = 1;
  private activeConsumable: {
    item: FoodDrinkItem;
    mode: 'drink' | 'eat';
    elapsed: number;
    duration: number;
    nextSoundAt: number;
    nextParticleAt: number;
  } | null = null;
  private activeBarberAnim: {
    elapsed: number;
    duration: number;
    nextSnipAt: number;
    nextParticleAt: number;
  } | null = null;
  private dispatchedPoliceVehicleId: number | null = null;
  private policeAssistTimer = 0;
  private customization: PlayerCustomization;
  private customWaypoint: { x: number; z: number } | null = null;
  private customPinMesh: THREE.Group | null = null;

  // Phone Taxi Chauffeur System
  private taxiRide: {
    phase: HudState['taxiState']['phase'];
    vehicle: VehicleEntity | null;
    doorStepLocal: THREE.Vector3;
    seatLocal: THREE.Vector3;
    walkStartPos: THREE.Vector3;
    walkStartYaw: number;
    animElapsed: number;
    approachElapsed: number;
    fare: number;
    driverNameCkb: string;
    driverNameEn: string;
    destX: number;
    destZ: number;
    destLabelCkb: string | null;
    destLabelEn: string | null;
    steerHintTimer: number;
  } = {
    phase: 'idle',
    vehicle: null,
    doorStepLocal: new THREE.Vector3(-1.52, 0, -0.14),
    seatLocal: new THREE.Vector3(-0.34, 0.16, -0.12),
    walkStartPos: new THREE.Vector3(),
    walkStartYaw: 0,
    animElapsed: 0,
    approachElapsed: 0,
    fare: 25,
    driverNameCkb: 'کاک هێمن (تاکسی)',
    driverNameEn: 'Kak Hemn (Taxi)',
    destX: 0,
    destZ: 0,
    destLabelCkb: null,
    destLabelEn: null,
    steerHintTimer: 0,
  };

  // Camera
  private cameraMode: CameraMode = 'third';
  private camYaw = Math.PI;
  private camPitch = 0.28;
  private camCurrentPos = new THREE.Vector3(0, 6, 26);
  private camCurrentLook = new THREE.Vector3(0, 1.5, 18);
  private shakeIntensity = 0;
  private hitstopTimer = 0;

  // Entities
  private vehicles: VehicleEntity[] = [];
  private activeVehicle: VehicleEntity | null = null;
  private gear: VehicleGear = 'D';
  private vehicleTransition: VehicleTransitionState | null = null;
  private npcs: NpcEntity[] = [];
  private soccerBalls: SoccerBallEntity[] = [];
  private projectiles: ProjectileOrb[] = [];
  private weddingParticles: Array<{ mesh: THREE.Mesh; vel: THREE.Vector3; life: number }> = [];
  private nextVehicleId = 1;
  private npcChatCooldown = 0;
  private nextNpcSocialTimer = 5;
  private nextAutoMarriageTimer = 9;
  private activeProposal: { npcIndex: number; timer: number; marayiGift: number } | null = null;
  private proposalLockoutTimer = 0;
  private activeRescues: AmbulanceRescueEvent[] = [];
  private ejectedDrivers: EjectedDriverAnim[] = [];
  private shayiEvent: {
    center: THREE.Vector3;
    radius: number;
    endTime: number;
    leaderNpcIndex: number;
    labelCkb: string;
    labelEn: string;
    participants: number[];
  } | null = null;

  // Economy & Progression
  private cash = 350;
  private bankBalance = 0;
  private hasAtmCard = false;
  private salaryCooldownSec = 0;
  private health = 100;
  private wantedStars = 0;
  private wantedCooldown = 0;
  private bustedProgress = 0;
  private ownedVehicles: VehicleType[] = ['sedan'];
  private selectedVehicleColor = '#ef4444';
  private ownedGadgets: ActiveGadget[] = ['hand', 'basketball'];
  private activeGadget: ActiveGadget = 'hand';
  private ownedHouses: string[] = [];
  private completedMissions = 0;
  private completedMissionTypes: MissionType[] = [];
  private highScoreBasketball = 0;
  private playerSpouse: SpouseInfo | null = null;
  private girlContacts: GirlPhoneContact[] = [];
  private gameDay = 1;
  private hairGrowthDays = 0;
  private spouseFollowMode: 'follow' | 'home' = 'follow';
  private childFollowMode: 'follow' | 'home' = 'follow';
  private familyBaby: BabyInfo | null = null;
  private pregnancyDayTimer = 0;
  private newbornCradleMesh: THREE.Group | null = null;
  private newbornMomCarryMesh: THREE.Group | null = null;
  private newbornPlayerCarryMesh: THREE.Group | null = null;
  private childEntity: {
    rig: HumanoidRig;
    shadow: THREE.Mesh;
    pos: THREE.Vector3;
    yaw: number;
    walkPhase: number;
    walkBlend: number;
  } | null = null;
  private birthAmbulanceEvent: {
    phase: 'dispatch' | 'pickup' | 'transport' | 'doctor_walk' | 'handover' | 'await_naming';
    timer: number;
    ambulance: VehicleEntity | null;
    paramedic1: HumanoidRig | null;
    paramedic2: HumanoidRig | null;
    stretcher: { root: THREE.Group; patientBed: THREE.Group } | null;
    doctorRig: HumanoidRig | null;
    newbornMesh: THREE.Group | null;
    gender: 'boy' | 'girl';
    returnHouseId: string | null;
  } | null = null;
  private spouseTeaEvent: {
    phase: 'to_kitchen' | 'to_player';
    timer: number;
    npcIndex: number;
  } | null = null;
  private sleepEvent: {
    elapsed: number;
    duration: number;
    hasSpouse: boolean;
    triggeredPregnancy: boolean;
    baseTimeOfDay: number;
    playerStartPos: THREE.Vector3;
    playerStartYaw: number;
    spouseStartPos: THREE.Vector3;
    spouseStartYaw: number;
  } | null = null;
  private npcMarriagesCount = 0;
  private activeMission: ActiveMissionState | null = null;

  // Settings & Time
  private settings: GameSettings;
  private weather: 'sunny' | 'rain' = 'sunny';
  private weatherTimer = 95;
  private paused = false;
  private titlePanMode = true;
  private titleAngle = 0;

  // Input State
  private keys = new Set<string>();
  private joyX = 0;
  private joyY = 0;
  private touchGas = false;
  private touchBrake = false;
  private touchSteerLeft = false;
  private touchSteerRight = false;

  // Loop & FPS pacing
  private frameId = 0;
  private disposed = false;
  private lastTime = performance.now();
  private accumulator = 0;
  private lastHudPush = 0;
  private fpsCounterFrames = 0;
  private fpsCounterTime = 0;
  private fpsActual = 60;
  private lowPerfAuto = false;
  private lowPerfSamples = 0;
  private perfFrameCounter = 0;
  private minimapCacheCity: KurdistanCityId | null = null;
  private minimapCacheAtms: MinimapSnapshot['atms'] = [];
  private minimapCacheShops: MinimapSnapshot['shops'] = [];
  private minimapCacheMissions: MinimapSnapshot['missions'] = [];
  private minimapCacheHousesKey = '';
  private minimapCacheHouses: MinimapSnapshot['houses'] = [];
  private toastId = 1;
  private currentToast: HudState['toast'] = null;
  private toastTimer = 0;

  // Drag camera look
  private draggingLook = false;
  private lastPointerX = 0;
  private lastPointerY = 0;

  constructor(
    container: HTMLElement,
    initialSettings: GameSettings,
    initialCustom: PlayerCustomization,
    callbacks: EngineCallbacks
  ) {
    this.container = container;
    this.settings = { ...initialSettings };
    this.cityId = initialSettings.cityId ?? 'kirkuk';
    this.customization = { ...initialCustom };
    this.callbacks = callbacks;
    this.weather = initialSettings.weatherMode === 'rain' ? 'rain' : 'sunny';

    this.initThree();
    this.initEntities();
    this.bindEvents();
    this.startLoop();
  }

  private detectSoftwareGl(): boolean {
    try {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return true;
    }
  }

  private initThree() {
    this.isSoftwareGl = this.detectSoftwareGl();
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(
      this.isSoftwareGl
        ? 1
        : this.settings.fpsLimit === 20
        ? Math.min(window.devicePixelRatio || 1, 0.9)
        : this.settings.graphicsQuality === 'mobile'
        ? 1
        : Math.min(window.devicePixelRatio || 1, 1.5)
    );
    const shadowsEnabled =
      !this.isSoftwareGl && this.settings.graphicsQuality === 'high' && this.settings.fpsLimit !== 20;
    this.renderer.shadowMap.enabled = shadowsEnabled;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#7db4e8');
    this.scene.fog = new THREE.FogExp2('#a8cae8', 0.0042);

    this.camera = new THREE.PerspectiveCamera(65, width / height, 0.15, 440);

    // Photorealistic Atmospheric Sky Dome Shader: Rayleigh/Mie haze, volumetric drifting clouds, night stars & crisp sun corona
    this.skyUniforms = {
      uTopColor: { value: new THREE.Color('#1d4f91') },
      uHorizonColor: { value: new THREE.Color('#cfe3f5') },
      uSunColor: { value: new THREE.Color('#fff5dc') },
      uSunDir: { value: new THREE.Vector3(0.45, 0.72, 0.35).normalize() },
      uTime: { value: 0 },
      uCloudDensity: { value: 0.42 },
      uStarIntensity: { value: 0.0 },
      uFastSky: { value: this.settings.graphicsQuality === 'mobile' || this.settings.fpsLimit === 20 ? 1.0 : 0.0 },
    };
    this.skyDomeMesh = new THREE.Mesh(
      new THREE.SphereGeometry(410, 28, 18),
      new THREE.ShaderMaterial({
        uniforms: this.skyUniforms,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        vertexShader: `
          varying vec3 vWorldPos;
          void main() {
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vWorldPos = normalize(position);
            gl_Position = projectionMatrix * viewMatrix * worldPos;
          }
        `,
        fragmentShader: `
          uniform vec3 uTopColor;
          uniform vec3 uHorizonColor;
          uniform vec3 uSunColor;
          uniform vec3 uSunDir;
          uniform float uTime;
          uniform float uCloudDensity;
          uniform float uStarIntensity;
          uniform float uFastSky;
          varying vec3 vWorldPos;

          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
          }
          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
              mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
              f.y
            );
          }
          float fbm(vec2 p) {
            float v = 0.0;
            float a = 0.5;
            mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
            if (uFastSky > 0.5) {
              v += 0.55 * noise(p);
              p = rot * p * 2.03 + vec2(11.3, 4.7);
              v += 0.30 * noise(p);
              return v;
            }
            for (int i = 0; i < 4; i++) {
              v += a * noise(p);
              p = rot * p * 2.03 + vec2(11.3, 4.7);
              a *= 0.5;
            }
            return v;
          }

          void main() {
            vec3 dir = normalize(vWorldPos);
            vec3 sunD = normalize(uSunDir);
            float h = clamp(dir.y, 0.0, 1.0);
            // Smooth atmospheric scattering gradient
            vec3 sky = mix(uHorizonColor, uTopColor, pow(h, 0.52));
            float horizonMist = pow(1.0 - h, 4.5);
            sky = mix(sky, uHorizonColor * 1.06, horizonMist * 0.45);

            // Mie forward scattering + crisp sun disc
            float sunAmt = max(dot(dir, sunD), 0.0);
            sky += uSunColor * pow(sunAmt, 7.0) * 0.24;
            sky += uSunColor * pow(sunAmt, 42.0) * 0.42;
            sky += uSunColor * smoothstep(0.9968, 0.9992, sunAmt) * 1.35;

            // Drifting sunlit cumulus / cirrus clouds
            if (dir.y > 0.02) {
              vec2 uv = dir.xz / (dir.y + 0.19) * 1.55 + vec2(uTime * 0.009, uTime * 0.003);
              float n = fbm(uv);
              float cloudMask = smoothstep(0.56 - uCloudDensity * 0.28, 0.86, n);
              float fadeHorizon = smoothstep(0.02, 0.24, dir.y);
              float edgeLight = uFastSky > 0.5 ? n : fbm(uv + sunD.xz * 0.18);
              vec3 cloudBase = mix(uHorizonColor * 0.82, vec3(0.97, 0.98, 1.0), clamp(0.45 + uCloudDensity * 0.2, 0.0, 1.0));
              vec3 cloudShade = mix(cloudBase * 0.62, uSunColor * 1.08, clamp(0.4 + (n - edgeLight) * 1.8 + sunAmt * 0.45, 0.0, 1.0));
              sky = mix(sky, cloudShade, cloudMask * fadeHorizon * clamp(0.5 + uCloudDensity * 0.55, 0.0, 0.92));
            }

            // Crisp night starfield
            if (uStarIntensity > 0.01 && dir.y > 0.05) {
              vec2 suv = floor(dir.xz / (dir.y + 0.3) * 165.0);
              float st = hash(suv);
              if (st > 0.9955) {
                float twinkle = 0.65 + 0.35 * sin(uTime * 3.0 + st * 900.0);
                sky += vec3(0.9, 0.95, 1.0) * twinkle * uStarIntensity * smoothstep(0.05, 0.4, dir.y);
              }
            }

            gl_FragColor = vec4(sky, 1.0);
          }
        `,
      })
    );
    this.scene.add(this.skyDomeMesh);

    // Studio IBL environment map for crisp metallic clearcoat, glass & architectural reflections
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 1.18;
    pmremGenerator.dispose();

    // Natural Warm/Cool Cinematic Lighting Rig (Key Sun + Cool Sky Fill + Earth-Olive Hemisphere Bounce)
    this.hemiLight = new THREE.HemisphereLight('#c4def5', '#6b705c', 0.78);
    this.scene.add(this.hemiLight);

    this.ambientLight = new THREE.AmbientLight('#f1f5f9', 0.18);
    this.scene.add(this.ambientLight);

    const shadowRes =
      !this.isSoftwareGl && this.settings.graphicsQuality === 'high' && this.settings.fpsLimit !== 20
        ? 1536
        : 512;
    this.sunLight = new THREE.DirectionalLight('#fff5e0', 2.1);
    this.sunLight.position.set(45, 75, 35);
    this.sunLight.castShadow =
      !this.isSoftwareGl && this.settings.graphicsQuality === 'high' && this.settings.fpsLimit !== 20;
    this.sunLight.shadow.mapSize.width = shadowRes;
    this.sunLight.shadow.mapSize.height = shadowRes;
    this.sunLight.shadow.radius = 2.5;
    const d = 52;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 175;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.022;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.rimLight = new THREE.DirectionalLight('#9ec5f0', 0.44);
    this.rimLight.position.set(-45, 32, -40);
    this.scene.add(this.rimLight);

    // Textures & City World
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createCityTextures(maxAniso);
    this.world = buildCityWorld(this.scene, this.textures, !this.isSoftwareGl, this.cityId);

    // Player Rig + Ground Contact Shadow
    this.playerRig = this.createPlayerRig();
    this.playerRig.root.position.copy(this.playerPos);
    this.scene.add(this.playerRig.root);

    this.playerShadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 1.15),
      new THREE.MeshBasicMaterial({
        map: this.textures.contactShadow,
        transparent: true,
        depthWrite: false,
        opacity: 0.5,
      })
    );
    this.playerShadowMesh.rotation.x = -Math.PI / 2;
    this.playerShadowMesh.position.set(this.playerPos.x, 0.16, this.playerPos.z);
    this.scene.add(this.playerShadowMesh);

    // Instanced Rain Particle System (420 streaks)
    const rainGeo = new THREE.BoxGeometry(0.035, 0.9, 0.035);
    const rainMat = new THREE.MeshBasicMaterial({
      color: '#bae6fd',
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const rainCount = 420;
    this.rainMesh = new THREE.InstancedMesh(rainGeo, rainMat, rainCount);
    this.rainMesh.frustumCulled = false;
    this.rainMesh.visible = false;
    for (let i = 0; i < rainCount; i++) {
      this.rainDrops.push({
        x: (Math.random() - 0.5) * 65,
        y: Math.random() * 28,
        z: (Math.random() - 0.5) * 65,
        speed: 24 + Math.random() * 12,
      });
    }
    this.scene.add(this.rainMesh);
    this.applyPerformanceProfile();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
  }

  private createPlayerRig(): HumanoidRig {
    const isGirl = this.customization.gender === 'girl';
    return buildHumanoidModel(this.customization, {
      isPolice: false,
      variant: isGirl ? 'woman' : 'man',
      shadow: !this.isSoftwareGl,
    });
  }

  private rebuildPlayerRig() {
    const prevVisible = this.playerRig.root.visible;
    const prevRing = this.playerRig.weddingRingGroup.visible;
    const prevDastmal = this.playerRig.dastmalMesh.visible;
    const prevPhone = this.playerRig.phoneMesh.visible;
    this.scene.remove(this.playerRig.root);
    this.playerRig = this.createPlayerRig();
    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.y = this.playerYaw;
    this.playerRig.root.visible = prevVisible;
    this.playerRig.weddingRingGroup.visible = prevRing || Boolean(this.playerSpouse);
    this.playerRig.dastmalMesh.visible = prevDastmal;
    applyWeaponToRig(this.playerRig, prevDastmal || prevPhone ? 'hand' : this.activeGadget);
    this.playerRig.phoneMesh.visible = prevPhone;
    applyHairGrowthToRig(this.playerRig, this.hairGrowthDays, this.customization);
    this.scene.add(this.playerRig.root);
    this.syncFamilyBabyModels();
  }

  setPlayerGender(gender: 'boy' | 'girl') {
    const prevGender = this.customization.gender ?? 'boy';
    if (prevGender === gender && this.playerRig.isFemale === (gender === 'girl')) return;
    if (gender === 'girl') {
      this.customization = {
        ...this.customization,
        gender: 'girl',
        hatStyle:
          this.customization.hatStyle === 'cap'
            ? 'jamadani'
            : this.customization.hatStyle,
        hairStyle:
          this.customization.hairStyle === 'fade' || this.customization.hairStyle === 'spiky'
            ? 'long'
            : this.customization.hairStyle ?? 'long',
        beardStyle: 'none',
      };
    } else {
      this.customization = {
        ...this.customization,
        gender: 'boy',
        hairStyle:
          this.customization.hairStyle === 'long' ||
          this.customization.hairStyle === 'wavy' ||
          this.customization.hairStyle === 'braids' ||
          this.customization.hairStyle === 'bun'
            ? 'classic'
            : this.customization.hairStyle ?? 'classic',
      };
    }
    if (gender === 'boy' && this.activeProposal) {
      const pNpc = this.npcs[this.activeProposal.npcIndex];
      if (pNpc && !pNpc.marriedToPlayer) {
        pNpc.rig.weddingRingGroup.visible = false;
      }
      this.activeProposal = null;
    }
    if (this.playerSpouse) {
      const spouseNpc = this.npcs[this.playerSpouse.npcIndex];
      const stillOpposite =
        spouseNpc &&
        ((gender === 'boy' && spouseNpc.variant === 'woman') ||
          (gender === 'girl' && spouseNpc.variant === 'man'));
      if (!stillOpposite) {
        if (spouseNpc) {
          spouseNpc.marriedToPlayer = false;
          spouseNpc.rig.weddingRingGroup.visible = false;
        }
        this.playerSpouse = null;
        this.playerRig.weddingRingGroup.visible = false;
      }
    }
    this.rebuildPlayerRig();
    this.pushHudState();
  }

  private initEntities() {
    // Spawn parked starter vehicles near downtown, Police Station & neighborhoods (including Marziya, BMW 770i, Vectra & Honda Irani!)
    const parked: Array<[VehicleType, string, number, number, number]> = [
      ['bmw770i', '#1e293b', -6, 12, Math.PI * 0.5],
      ['marziya', '#f8fafc', 8, 12, -Math.PI * 0.5],
      ['hondairani', '#dc2626', -9, 22, 0],
      ['vectra', '#94a3b8', 12, 22, Math.PI * 0.5],
      ['police', '#1e293b', -20, -67, Math.PI * 0.5],
      ['pickup', '#10b981', -48, -14, Math.PI],
      ['bus', '#f59e0b', 42, 12, 0],
      ['sports', '#a855f7', 50, -45, Math.PI * 0.5],
      ['sedan', '#06b6d4', -80, 42, 0],
      ['motorcycle', '#ec4899', 26, -12, Math.PI],
      ['marziya', '#e2e8f0', -28, 48, 0],
    ];
    for (const [type, color, x, z, yaw] of parked) {
      this.spawnVehicle(type, color, x, z, yaw, false);
    }

    // Spawn AI Traffic vehicles along road lanes
    const trafficDefs: Array<[VehicleType, string, 'x' | 'z', 1 | -1, number, number]> = [
      ['sedan', '#eab308', 'x', 1, 2.8, -80],
      ['bmw770i', '#0f172a', 'x', -1, -2.8, 70],
      ['bus', '#f59e0b', 'z', 1, 2.8, -90],
      ['hondairani', '#dc2626', 'z', -1, -2.8, 50],
      ['marziya', '#f8fafc', 'x', 1, 62.8, -40],
      ['vectra', '#64748b', 'x', -1, -62.8, 40],
      ['police', '#1e293b', 'z', 1, 62.8, -50],
      ['sports', '#06b6d4', 'z', -1, -62.8, 60],
      ['motorcycle', '#38bdf8', 'x', 1, -57.2, 20],
      ['police', '#1e293b', 'x', -1, 57.2, -30],
    ];
    for (const [type, color, axis, dir, laneCoord, startPos] of trafficDefs) {
      const x = axis === 'x' ? startPos : laneCoord;
      const z = axis === 'z' ? startPos : laneCoord;
      const yaw =
        axis === 'x' ? (dir === 1 ? Math.PI / 2 : -Math.PI / 2) : dir === 1 ? 0 : Math.PI;
      const v = this.spawnVehicle(type, color, x, z, yaw, true);
      v.aiAxis = axis;
      v.aiDir = dir;
      v.aiLaneCoord = laneCoord;
    }

    // Spawn Kirkuk Men, Kurdish Women (Kras & Kawa), Street-Football Children, Wandering Children & Police
    const chokhaPalette = ['#334155', '#475569', '#4d5e3c', '#78634a', '#1e3a5f', '#57534e', '#3f3f46'];
    const krasPalette = ['#e11d48', '#9333ea', '#059669', '#0284c7', '#d97706', '#db2777', '#16a34a', '#7c3aed'];
    const sashPalette = ['#dc2626', '#f59e0b', '#16a34a', '#0284c7', '#be185d', '#f8fafc'];
    const skinPalette = ['#f1c27d', '#e0ac69', '#8d5524', '#ffdbac'];

    const manNamesCkb = ['کاوە', 'سۆران', 'زانا', 'ڕێبین', 'ئومێد', 'باران', 'هێمن', 'پێشەوا', 'کاروان', 'دلێر', 'شێرکۆ', 'فەرهاد'];
    const manNamesEn = ['Kawa', 'Soran', 'Zana', 'Rebin', 'Omed', 'Baran', 'Hemn', 'Peshawa', 'Karwan', 'Dler', 'Sherko', 'Farhad'];
    const womanNamesCkb = ['لەیلا', 'ڕۆژین', 'شیلان', 'ئاوات', 'سارا', 'کوردستان', 'نازە', 'هێرۆ'];
    const womanNamesEn = ['Layla', 'Rozhin', 'Shilan', 'Awat', 'Sara', 'Kurdistan', 'Naza', 'Hero'];
    const childNamesCkb = ['هەڵۆ', 'ئاریان', 'ژیار', 'لاوەند', 'ڕامی', 'دیار', 'بڕوا', 'دانا', 'ڕاز', 'زریان', 'ئالان'];
    const childNamesEn = ['Halo', 'Aryan', 'Zhyar', 'Lawand', 'Rami', 'Dyar', 'Brwa', 'Dana', 'Raz', 'Zryan', 'Alan'];

    let npcIdx = 0;

    const activeCity = getKurdistanCity(this.cityId);
    const makeNpcShadow = (x: number, z: number, scale = 1.02) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(1.06 * scale, 1.06 * scale),
        new THREE.MeshBasicMaterial({
          map: this.textures.contactShadow,
          transparent: true,
          depthWrite: false,
          opacity: 0.42,
        })
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0.16, z);
      this.scene.add(m);
      return m;
    };

    const makeNpcChatBadge = (headGroup: THREE.Group) => {
      const g = new THREE.Group();
      g.position.set(0, 0.62, 0);
      const dotMat = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
      const d1 = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), dotMat);
      d1.position.set(-0.11, 0, 0);
      const d2 = new THREE.Mesh(
        new THREE.SphereGeometry(0.068, 6, 6),
        new THREE.MeshBasicMaterial({ color: '#fbbf24' })
      );
      d2.position.set(0, 0.04, 0);
      const d3 = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), dotMat);
      d3.position.set(0.11, 0, 0);
      g.add(d1, d2, d3);
      g.visible = false;
      headGroup.add(g);
      return g;
    };

    const makeNpcTearDrops = (headGroup: THREE.Group) => {
      const g = new THREE.Group();
      const tearMat = new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#0ea5e9',
        emissiveIntensity: 0.65,
        roughness: 0.15,
        transparent: true,
        opacity: 0.9,
      });
      const dropGeo = new THREE.SphereGeometry(0.022, 6, 6);
      const tL1 = new THREE.Mesh(dropGeo, tearMat);
      tL1.scale.set(0.8, 1.4, 0.8);
      tL1.position.set(-0.072, 0.19, 0.194);
      const tR1 = tL1.clone();
      tR1.position.set(0.072, 0.19, 0.194);
      const tL2 = tL1.clone();
      tL2.position.set(-0.076, 0.13, 0.194);
      const tR2 = tL1.clone();
      tR2.position.set(0.076, 0.13, 0.194);
      // Floating broken-heart / teardrop icon above head
      const cryOrb = new THREE.Mesh(
        new THREE.ConeGeometry(0.065, 0.14, 8),
        tearMat
      );
      cryOrb.position.set(0, 0.62, 0);
      g.add(tL1, tR1, tL2, tR2, cryOrb);
      g.visible = false;
      headGroup.add(g);
      return g;
    };

    const makeNpcSweatDrops = (headGroup: THREE.Group) => {
      const g = new THREE.Group();
      const sweatMat = new THREE.MeshStandardMaterial({
        color: '#bae6fd',
        emissive: '#38bdf8',
        emissiveIntensity: 0.45,
        roughness: 0.12,
        metalness: 0.25,
        transparent: true,
        opacity: 0.88,
      });
      const sGeo = new THREE.SphereGeometry(0.021, 6, 6);
      const sL = new THREE.Mesh(sGeo, sweatMat);
      sL.scale.set(0.75, 1.45, 0.75);
      sL.position.set(-0.155, 0.31, 0.11);
      const sR = sL.clone();
      sR.position.set(0.155, 0.29, 0.11);
      const sF = sL.clone();
      sF.position.set(0.075, 0.33, 0.175);
      const sF2 = sL.clone();
      sF2.scale.set(0.65, 1.25, 0.65);
      sF2.position.set(-0.085, 0.29, 0.18);
      g.add(sL, sR, sF, sF2);
      g.visible = false;
      headGroup.add(g);
      return g;
    };
    const npcCastShadow = !this.isSoftwareGl && this.settings.graphicsQuality === 'high';

    // 1. 12 Kurdish Men
    for (let i = 0; i < 12; i++) {
      const custom: PlayerCustomization = {
        outfitStyle: 'kurdish',
        shirtColor: chokhaPalette[i % chokhaPalette.length],
        pantsColor: chokhaPalette[(i + 1) % chokhaPalette.length],
        sashColor: sashPalette[i % sashPalette.length],
        skinColor: skinPalette[i % skinPalette.length],
        hairColor: i % 5 === 0 ? '#78350f' : '#1f2937',
        hatStyle: i % 2 === 0 ? 'jamadani' : 'none',
        hatColor: i % 4 === 0 ? '#f8fafc' : '#e2e8f0',
        glasses: i % 5 === 2,
      };
      const rig = buildHumanoidModel(custom, {
        variant: 'man',
        shadow: npcCastShadow,
        hasBeard: i % 2 === 1,
        hasBag: i % 4 === 1,
      });
      const rx = ((i * 37) % 170) - 85;
      const rz = ((i * 53) % 170) - 85;
      rig.root.position.set(rx, 0.14, rz);
      this.scene.add(rig.root);
      this.npcs.push({
        index: npcIdx++,
        variant: 'man',
        nameCkb: manNamesCkb[i % manNamesCkb.length],
        nameEn: manNamesEn[i % manNamesEn.length],
        roleCkb: activeCity.residentRoleCkb,
        roleEn: activeCity.residentRoleEn,
        rig,
        shadowMesh: makeNpcShadow(rx, rz, 1.04),
        lookOffset: i * 1.37,
        pos: new THREE.Vector3(rx, 0.14, rz),
        yaw: Math.random() * Math.PI * 2,
        vel: new THREE.Vector3(),
        walkPhase: Math.random() * 6,
        walkBlend: 0,
        isPolice: false,
        panicTimer: 0,
        waypoint: new THREE.Vector3(rx + (Math.random() - 0.5) * 30, 0.14, rz + (Math.random() - 0.5) * 30),
        shirtColor: custom.shirtColor,
        skinColor: custom.skinColor,
        hatColor: custom.hatColor,
        hairColor: custom.hairColor,
        insideHouseTimer: 0,
        targetHouseDoor: null,
        visitCooldown: 4 + i * 1.4,
        chatCooldown: 0,
        socialPartnerIdx: null,
        socialTimer: 0,
        chatBadgeGroup: makeNpcChatBadge(rig.headGroup),
        soccerPitchId: null,
        soccerTeam: 1,
        kickTimer: 0,
        marriedToNpcIndex: null,
        marriedToPlayer: false,
        marayiAmount: 0,
        affection: 38 + (i % 3) * 8,
        proposalCooldown: 0,
        cryingTimer: 0,
        nextSobTimer: 0,
        tearDropGroup: makeNpcTearDrops(rig.headGroup),
        injuredPhase: null,
        injuredTimer: 0,
        stamina: 1,
        isExhausted: false,
        exhaustTimer: 0,
        sweatDropGroup: makeNpcSweatDrops(rig.headGroup),
        phoneNumber: null,
        isPregnant: false,
      });
    }

    // 2. 8 Kurdish Women (کراس و کەوای کوردی)
    for (let i = 0; i < 8; i++) {
      const dressColor = krasPalette[i % krasPalette.length];
      const custom: PlayerCustomization = {
        outfitStyle: 'kurdish',
        shirtColor: dressColor,
        pantsColor: dressColor,
        sashColor: '#facc15',
        skinColor: skinPalette[(i + 1) % skinPalette.length],
        hairColor: i % 3 === 0 ? '#451a03' : '#111827',
        hatStyle: 'none',
        hatColor: i % 2 === 0 ? '#f8fafc' : '#fde68a',
        glasses: i % 4 === 3,
      };
      const rig = buildHumanoidModel(custom, {
        variant: 'woman',
        shadow: npcCastShadow,
        hasLachik: i % 2 === 0,
        hasBag: i % 2 === 1,
      });
      const rx = ((i * 43 + 22) % 160) - 80;
      const rz = ((i * 59 - 15) % 160) - 80;
      rig.root.position.set(rx, 0.14, rz);
      this.scene.add(rig.root);
      this.npcs.push({
        index: npcIdx++,
        variant: 'woman',
        nameCkb: womanNamesCkb[i % womanNamesCkb.length],
        nameEn: womanNamesEn[i % womanNamesEn.length],
        roleCkb: activeCity.ladyRoleCkb,
        roleEn: activeCity.ladyRoleEn,
        rig,
        shadowMesh: makeNpcShadow(rx, rz, 0.98),
        lookOffset: i * 1.93 + 0.5,
        pos: new THREE.Vector3(rx, 0.14, rz),
        yaw: Math.random() * Math.PI * 2,
        vel: new THREE.Vector3(),
        walkPhase: Math.random() * 6,
        walkBlend: 0,
        isPolice: false,
        panicTimer: 0,
        waypoint: new THREE.Vector3(rx + (Math.random() - 0.5) * 30, 0.14, rz + (Math.random() - 0.5) * 30),
        shirtColor: custom.shirtColor,
        skinColor: custom.skinColor,
        hatColor: custom.hatColor,
        hairColor: custom.hairColor,
        insideHouseTimer: 0,
        targetHouseDoor: null,
        visitCooldown: 5 + i * 1.6,
        chatCooldown: 0,
        socialPartnerIdx: null,
        socialTimer: 0,
        chatBadgeGroup: makeNpcChatBadge(rig.headGroup),
        soccerPitchId: null,
        soccerTeam: 1,
        kickTimer: 0,
        marriedToNpcIndex: null,
        marriedToPlayer: false,
        marayiAmount: 0,
        affection: 0,
        proposalCooldown: 0,
        cryingTimer: 0,
        nextSobTimer: 0,
        tearDropGroup: makeNpcTearDrops(rig.headGroup),
        injuredPhase: null,
        injuredTimer: 0,
        stamina: 1,
        isExhausted: false,
        exhaustTimer: 0,
        sweatDropGroup: makeNpcSweatDrops(rig.headGroup),
        phoneNumber: `0770-${310 + i * 7}-${4210 + i * 13}`,
        isPregnant: false,
      });
    }

    // 3. 8 Children Playing Street Football (4 per Kirkuk Street Pitch) + 3 Wandering Children
    let childCursor = 0;
    for (const pitch of this.world.soccerPitches) {
      const ballMesh = buildSoccerBall();
      ballMesh.position.set(pitch.centerX, 0.41, pitch.centerZ);
      this.scene.add(ballMesh);
      this.soccerBalls.push({
        pitchId: pitch.id,
        mesh: ballMesh,
        pos: new THREE.Vector3(pitch.centerX, 0.41, pitch.centerZ),
        vel: new THREE.Vector3((Math.random() - 0.5) * 4, 0, (Math.random() - 0.5) * 4),
        goalCooldown: 0,
      });

      const slots: Array<{ dx: number; dz: number; team: -1 | 1; shirt: string }> = [
        { dx: -2.4, dz: -1.1, team: -1, shirt: '#ef4444' },
        { dx: -3.2, dz: 1.2, team: -1, shirt: '#f97316' },
        { dx: 2.4, dz: 1.1, team: 1, shirt: '#0ea5e9' },
        { dx: 3.2, dz: -1.2, team: 1, shirt: '#10b981' },
      ];
      for (const sl of slots) {
        const idx = childCursor++;
        const custom: PlayerCustomization = {
          outfitStyle: 'casual',
          shirtColor: sl.shirt,
          pantsColor: '#1e293b',
          skinColor: skinPalette[idx % skinPalette.length],
          hairColor: '#1f2937',
          hatStyle: idx % 3 === 0 ? 'cap' : 'none',
          hatColor: sl.shirt,
          glasses: false,
        };
        const rig = buildHumanoidModel(custom, { variant: 'child', shadow: npcCastShadow });
        const sx = pitch.centerX + sl.dx;
        const sz = pitch.centerZ + sl.dz;
        rig.root.position.set(sx, 0.14, sz);
        this.scene.add(rig.root);
        this.npcs.push({
          index: npcIdx++,
          variant: 'child',
          nameCkb: childNamesCkb[idx % childNamesCkb.length],
          nameEn: childNamesEn[idx % childNamesEn.length],
          roleCkb: 'منداڵی یاریزانی تۆپێن',
          roleEn: 'Street Football Kid',
          rig,
          shadowMesh: makeNpcShadow(sx, sz, 0.68),
          lookOffset: idx * 2.1,
          pos: new THREE.Vector3(sx, 0.14, sz),
          yaw: sl.team === -1 ? Math.PI / 2 : -Math.PI / 2,
          vel: new THREE.Vector3(),
          walkPhase: Math.random() * 6,
          walkBlend: 0,
          isPolice: false,
          panicTimer: 0,
          waypoint: new THREE.Vector3(sx, 0.14, sz),
          shirtColor: custom.shirtColor,
          skinColor: custom.skinColor,
          hatColor: custom.hatColor,
          hairColor: custom.hairColor,
          insideHouseTimer: 0,
          targetHouseDoor: null,
          visitCooldown: 9999,
          chatCooldown: 0,
          socialPartnerIdx: null,
          socialTimer: 0,
          chatBadgeGroup: makeNpcChatBadge(rig.headGroup),
          soccerPitchId: pitch.id,
          soccerTeam: sl.team,
          kickTimer: Math.random() * 0.6,
          marriedToNpcIndex: null,
          marriedToPlayer: false,
          marayiAmount: 0,
          affection: 0,
          proposalCooldown: 0,
          cryingTimer: 0,
          nextSobTimer: 0,
          tearDropGroup: makeNpcTearDrops(rig.headGroup),
          injuredPhase: null,
          injuredTimer: 0,
          stamina: 1,
          isExhausted: false,
          exhaustTimer: 0,
          sweatDropGroup: makeNpcSweatDrops(rig.headGroup),
          phoneNumber: null,
          isPregnant: false,
        });
      }
    }

    // 3 Wandering Neighborhood Children
    const wanderSpots: Array<[number, number]> = [
      [-14, 16],
      [28, -22],
      [-45, -14],
    ];
    for (let i = 0; i < wanderSpots.length; i++) {
      const idx = childCursor++;
      const [rx, rz] = wanderSpots[i];
      const custom: PlayerCustomization = {
        outfitStyle: 'kurdish',
        shirtColor: ['#facc15', '#38bdf8', '#fb7185'][i],
        pantsColor: '#334155',
        sashColor: '#16a34a',
        skinColor: skinPalette[idx % skinPalette.length],
        hairColor: '#1f2937',
        hatStyle: 'none',
        hatColor: '#f8fafc',
        glasses: false,
      };
      const rig = buildHumanoidModel(custom, { variant: 'child', shadow: npcCastShadow });
      rig.root.position.set(rx, 0.14, rz);
      this.scene.add(rig.root);
      this.npcs.push({
        index: npcIdx++,
        variant: 'child',
        nameCkb: childNamesCkb[idx % childNamesCkb.length],
        nameEn: childNamesEn[idx % childNamesEn.length],
        roleCkb: activeCity.kidRoleCkb,
        roleEn: activeCity.kidRoleEn,
        rig,
        shadowMesh: makeNpcShadow(rx, rz, 0.68),
        lookOffset: i * 1.7 + 0.9,
        pos: new THREE.Vector3(rx, 0.14, rz),
        yaw: Math.random() * Math.PI * 2,
        vel: new THREE.Vector3(),
        walkPhase: Math.random() * 6,
        walkBlend: 0,
        isPolice: false,
        panicTimer: 0,
        waypoint: new THREE.Vector3(rx + 8, 0.14, rz + 6),
        shirtColor: custom.shirtColor,
        skinColor: custom.skinColor,
        hatColor: custom.hatColor,
        hairColor: custom.hairColor,
        insideHouseTimer: 0,
        targetHouseDoor: null,
        visitCooldown: 9999,
        chatCooldown: 0,
        socialPartnerIdx: null,
        socialTimer: 0,
        chatBadgeGroup: makeNpcChatBadge(rig.headGroup),
        soccerPitchId: null,
        soccerTeam: 1,
        kickTimer: 0,
        marriedToNpcIndex: null,
        marriedToPlayer: false,
        marayiAmount: 0,
        affection: 0,
        proposalCooldown: 0,
        cryingTimer: 0,
        nextSobTimer: 0,
        tearDropGroup: makeNpcTearDrops(rig.headGroup),
        injuredPhase: null,
        injuredTimer: 0,
        stamina: 1,
        isExhausted: false,
        exhaustTimer: 0,
        sweatDropGroup: makeNpcSweatDrops(rig.headGroup),
        phoneNumber: null,
        isPregnant: false,
      });
    }

    // 4. 2 Kirkuk Police Patrol Officers
    for (let i = 0; i < 2; i++) {
      const custom: PlayerCustomization = {
        outfitStyle: 'casual',
        shirtColor: '#1e3a8a',
        pantsColor: '#0f172a',
        skinColor: skinPalette[i],
        hairColor: '#111827',
        hatStyle: 'cap',
        hatColor: '#172554',
        glasses: false,
      };
      const rig = buildHumanoidModel(custom, { isPolice: true, variant: 'police', shadow: npcCastShadow });
      const rx = i === 0 ? 18 : -44;
      const rz = i === 0 ? 18 : -40;
      rig.root.position.set(rx, 0.14, rz);
      this.scene.add(rig.root);
      this.npcs.push({
        index: npcIdx++,
        variant: 'police',
        nameCkb: i === 0 ? 'ئەفسەر جەمال' : 'ئەفسەر هاوکار',
        nameEn: i === 0 ? 'Officer Jamal' : 'Officer Hawkar',
        roleCkb: activeCity.policeRoleCkb,
        roleEn: activeCity.policeRoleEn,
        rig,
        shadowMesh: makeNpcShadow(rx, rz, 1.08),
        lookOffset: i * 2.4,
        pos: new THREE.Vector3(rx, 0.14, rz),
        yaw: Math.random() * Math.PI * 2,
        vel: new THREE.Vector3(),
        walkPhase: Math.random() * 6,
        walkBlend: 0,
        isPolice: true,
        panicTimer: 0,
        waypoint: new THREE.Vector3(rx + 25, 0.14, rz - 25),
        shirtColor: custom.shirtColor,
        skinColor: custom.skinColor,
        hatColor: custom.hatColor,
        hairColor: custom.hairColor,
        insideHouseTimer: 0,
        targetHouseDoor: null,
        visitCooldown: 9999,
        chatCooldown: 0,
        socialPartnerIdx: null,
        socialTimer: 0,
        chatBadgeGroup: makeNpcChatBadge(rig.headGroup),
        soccerPitchId: null,
        soccerTeam: 1,
        kickTimer: 0,
        marriedToNpcIndex: null,
        marriedToPlayer: false,
        marayiAmount: 0,
        affection: 0,
        proposalCooldown: 0,
        cryingTimer: 0,
        nextSobTimer: 0,
        tearDropGroup: makeNpcTearDrops(rig.headGroup),
        injuredPhase: null,
        injuredTimer: 0,
        stamina: 1,
        isExhausted: false,
        exhaustTimer: 0,
        sweatDropGroup: makeNpcSweatDrops(rig.headGroup),
        phoneNumber: null,
        isPregnant: false,
      });
    }
  }

  private spawnVehicle(
    type: VehicleType,
    color: string,
    x: number,
    z: number,
    yaw: number,
    isAI: boolean
  ): VehicleEntity {
    const rig = buildVehicleModel(type, color);
    const isMoto = type === 'motorcycle' || type === 'hondairani';
    rig.driverGroup.visible = isAI && !isMoto;
    if (rig.motoRiderRig) {
      rig.motoRiderRig.root.visible = isAI && isMoto;
      if (isAI && isMoto) {
        poseMotorcycleRider(rig.motoRiderRig, 0);
      }
    }
    if (isAI) {
      const npcShirts = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#a855f7', '#0ea5e9', '#e11d48'];
      const npcSkins = ['#f1c27d', '#e0ac69', '#c68642', '#ffdbac'];
      const npcHairs = ['#111827', '#1f2937', '#3b2416', '#475569'];
      rig.driverShirtMat.color.set(
        type === 'police' ? '#1e3a8a' : type === 'ambulance' ? '#0d9488' : npcShirts[this.nextVehicleId % npcShirts.length]
      );
      rig.driverHeadMat.color.set(npcSkins[this.nextVehicleId % npcSkins.length]);
      if (rig.driverHairMat) {
        rig.driverHairMat.color.set(npcHairs[this.nextVehicleId % npcHairs.length]);
      }
      if (rig.driverBeardMesh) {
        rig.driverBeardMesh.visible = this.nextVehicleId % 2 === 0;
      }
      if (rig.driverCapGroup) {
        rig.driverCapGroup.visible = type === 'police' || type === 'ambulance';
      }
    }
    rig.root.position.set(x, 0.04, z);
    rig.root.rotation.y = yaw;
    this.scene.add(rig.root);

    const entity: VehicleEntity = {
      id: this.nextVehicleId++,
      type,
      color,
      rig,
      pos: new THREE.Vector3(x, 0.04, z),
      velY: 0,
      yaw,
      speed: 0,
      steerAngle: 0,
      isAI,
      isPolice: type === 'police',
      aiAxis: 'x',
      aiDir: 1,
      aiLaneCoord: 0,
      aiPauseTimer: 0,
      airtime: 0,
      occupantDriver: false,
    };
    this.vehicles.push(entity);
    return entity;
  }

  private bindEvents() {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);

    const canvas = this.renderer.domElement;
    canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
  }

  private onResize = () => {
    if (!this.renderer || !this.camera) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.applyPerformanceProfile();
  };

  private onWindowBlur = () => {
    this.keys.clear();
    this.joyX = 0;
    this.joyY = 0;
    this.touchGas = false;
    this.touchBrake = false;
    this.touchSteerLeft = false;
    this.touchSteerRight = false;
  };

  private onKeyDown = (e: KeyboardEvent) => {
    if (this.titlePanMode || this.sleepEvent || this.birthAmbulanceEvent) return;
    const target = e.target as HTMLElement | null;
    const active = document.activeElement as HTMLElement | null;
    if (
      (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) ||
      (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT' || active.isContentEditable))
    ) {
      return;
    }
    const code = e.code;
    if (this.paused) {
      if (code === 'Escape') {
        this.callbacks.onPauseRequest();
      }
      return;
    }
    if (!this.keys.has(code)) {
      if (code === 'Space') this.triggerJump();
      if (code === 'KeyE') this.triggerVehicleToggle();
      if (code === 'KeyV') this.toggleCameraMode();
      if (code === 'KeyC') this.toggleHide();
      if (code === 'KeyZ') this.toggleSit();
      if (code === 'KeyQ') this.triggerPunch();
      if (code === 'KeyG') this.toggleShayi();
      if (code === 'KeyF') this.triggerUseAction();
      if (code === 'KeyH') this.triggerHorn();
      if (this.activeVehicle) {
        if (code === 'Digit1' || code === 'KeyP') this.setGear('P');
        if (code === 'Digit2' || code === 'KeyR') this.setGear('R');
        if (code === 'Digit3' || code === 'KeyN') this.setGear('N');
        if (code === 'Digit4') this.setGear('D');
      }
      if (code === 'Escape') this.callbacks.onPauseRequest();
    }
    this.keys.add(code);
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private onPointerDown = (e: PointerEvent) => {
    if (this.titlePanMode || (this.paused && !this.phoneCamActive)) return;
    this.draggingLook = true;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
  };

  private onPointerMove = (e: PointerEvent) => {
    if (!this.draggingLook || this.titlePanMode || (this.paused && !this.phoneCamActive)) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    const sens = 0.0045 * this.settings.cameraSensitivity;
    this.camYaw -= dx * sens;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * sens, -0.35, 1.05);
  };

  private onPointerUp = () => {
    this.draggingLook = false;
  };

  // Public Controls called from Mobile Touch HUD or Menus
  setJoystick(x: number, y: number) {
    this.joyX = x;
    this.joyY = y;
  }

  setDriveTouch(control: 'gas' | 'brake' | 'left' | 'right', pressed: boolean) {
    if (control === 'gas') this.touchGas = pressed;
    if (control === 'brake') this.touchBrake = pressed;
    if (control === 'left') this.touchSteerLeft = pressed;
    if (control === 'right') this.touchSteerRight = pressed;
  }

  setGear(gear: VehicleGear) {
    if (this.gear === gear) return;
    this.gear = gear;
    soundManager.playClick();
    this.pushHudState();
  }

  toggleRun() {
    this.isRunning = !this.isRunning;
    if (this.isRunning) this.isHiding = false;
    soundManager.playClick();
  }

  toggleHide() {
    if (this.activeVehicle) return;
    soundManager.playClick();
    if (this.hidingHouseId) {
      this.exitOwnedHouse();
      return;
    }
    if (this.isHiding) {
      this.isHiding = false;
      this.stealthClearProgress = 0;
      return;
    }
    // If right outside an owned house, hide inside it immediately!
    for (const h of this.world.houses) {
      const dx = this.playerPos.x - h.x;
      const dz = this.playerPos.z - h.z;
      if (dx * dx + dz * dz < h.radius * h.radius) {
        if (this.ownedHouses.includes(h.id)) {
          this.enterOwnedHouse(h.id);
        } else {
          this.callbacks.onOpenHouse(h.id);
        }
        return;
      }
    }
    this.isSitting = false;
    this.isRunning = false;
    this.isHiding = true;
    this.stealthClearProgress = 0;
    const inCover = this.isPlayerInHideSpot();
    this.showToast(
      inCover ? 'لە پەناگەدا خۆت حەشاردا! مەجوڵێ تا پۆلیس بڕوات' : 'خۆت نوشتاندەوە — بچۆ ناو دەوەن یان خانووەکەت بۆ حەشاردانی تەواو',
      inCover ? 'Hidden in cover! Stay low until police leave' : 'Crouching — enter bushes or your house for full stealth',
      'info'
    );
  }

  private isPlayerInHideSpot(): boolean {
    for (const hs of this.world.hideSpots) {
      const dx = this.playerPos.x - hs.x;
      const dz = this.playerPos.z - hs.z;
      if (dx * dx + dz * dz <= hs.radius * hs.radius) return true;
    }
    return false;
  }

  private refreshHouseMarkers() {
    for (const h of this.world.houses) {
      const owned = this.ownedHouses.includes(h.id);
      const col = owned ? '#10b981' : '#f59e0b';
      h.ringMat.color.set(col);
      h.signMat.color.set(col);
      h.signMat.emissive.set(col);
    }
  }

  buyHouse(houseId: string): boolean {
    const def = CITY_HOUSES.find((h) => h.id === houseId);
    if (!def) return false;
    if (this.ownedHouses.includes(houseId)) return true;
    if (this.cash < def.price) {
      this.showToast('پارەت بەشی ناکات!', 'Not enough cash!', 'warn');
      return false;
    }
    this.cash -= def.price;
    this.ownedHouses.push(houseId);
    this.refreshHouseMarkers();
    soundManager.playCash();
    this.showToast(`پیرۆزە! ${def.nameCkb} بوو بە موڵکی تۆ!`, `Purchased ${def.nameEn}!`, 'good');
    return true;
  }

  enterOwnedHouse(houseId: string) {
    if (!this.ownedHouses.includes(houseId)) return;
    this.forceExitVehicleImmediate();
    const def = CITY_HOUSES.find((h) => h.id === houseId);
    if (def) {
      this.houseReturnPos.set(def.doorX, 0.14, def.doorZ);
    } else {
      this.houseReturnPos.copy(this.playerPos);
    }
    this.sleepEvent = null;
    this.spouseTeaEvent = null;
    this.world.houseBedBlanket.position.set(4.5, 0.89, -2.85);
    this.world.houseBedBlanket.scale.set(1, 1, 1);
    this.playerDownTimer = 0;
    this.playerHitVel.set(0, 0, 0);
    this.playerPos.set(HOUSE_INTERIOR.spawnX, HOUSE_INTERIOR.y, HOUSE_INTERIOR.spawnZ);
    this.playerYaw = Math.PI;
    resetHumanoidPose(this.playerRig, this.playerYaw);
    this.camYaw = 0;
    this.camPitch = 0.22;
    this.camCurrentPos.set(HOUSE_INTERIOR.spawnX, 2.2, HOUSE_INTERIOR.spawnZ + 2.8);
    this.camCurrentLook.set(HOUSE_INTERIOR.spawnX, 1.4, HOUSE_INTERIOR.spawnZ - 2.5);
    this.hidingHouseId = houseId;
    this.isHiding = true;
    this.isSitting = false;
    this.isRunning = false;
    this.isDancingShayi = false;
    this.playerRig.dastmalMesh.visible = false;
    applyWeaponToRig(this.playerRig, this.activeGadget);
    this.bustedProgress = 0;
    this.spottedByPolice = false;
    this.health = 100;
    this.playerRig.root.visible = this.cameraMode === 'third';
    this.playerShadowMesh.visible = this.cameraMode === 'third';

    // Bring player's married spouse inside the house cleanly!
    if (this.playerSpouse) {
      const spouseNpc = this.npcs[this.playerSpouse.npcIndex];
      if (spouseNpc) {
        spouseNpc.insideHouseTimer = 0;
        spouseNpc.targetHouseDoor = null;
        spouseNpc.panicTimer = 0;
        spouseNpc.cryingTimer = 0;
        spouseNpc.isExhausted = false;
        spouseNpc.stamina = 1;
        spouseNpc.injuredPhase = null;
        spouseNpc.injuredTimer = 0;
        if (this.spouseFollowMode === 'home') {
          spouseNpc.pos.set(HOUSE_INTERIOR.x - 5.1, HOUSE_INTERIOR.y, HOUSE_INTERIOR.z - 0.2);
          spouseNpc.yaw = Math.PI / 2;
        } else {
          spouseNpc.pos.set(HOUSE_INTERIOR.x + 1.8, HOUSE_INTERIOR.y, HOUSE_INTERIOR.z - 0.8);
          spouseNpc.yaw = -Math.PI * 0.35;
        }
        spouseNpc.rig.root.position.copy(spouseNpc.pos);
        resetHumanoidPose(spouseNpc.rig, spouseNpc.yaw);
        spouseNpc.rig.pregnantBellyGroup.visible = spouseNpc.isPregnant;
        spouseNpc.rig.root.visible = true;
        spouseNpc.shadowMesh.visible = true;
      }
    }
    if (this.childEntity && this.childFollowMode === 'follow') {
      this.childEntity.pos.set(HOUSE_INTERIOR.spawnX + 1.15, HOUSE_INTERIOR.y, HOUSE_INTERIOR.spawnZ - 0.65);
    }
    this.syncFamilyBabyModels();

    soundManager.playClick();
    const cityName = getKurdistanCity(this.cityId);
    this.showToast(
      this.playerSpouse
        ? `بەخێربێیتە ماڵەوە! ${this.playerSpouse.nameCkb} لێرە چاوەڕوانتە`
        : `چوویتە ناو ماڵەکەت لە ${cityName.nameCkb}! بە کامێرا بەناو ژوورەکاندا بگەڕێ`,
      this.playerSpouse
        ? `Welcome home! ${this.playerSpouse.nameEn} is here waiting for you`
        : `Welcome inside your ${cityName.nameEn} home! Walk around freely`,
      'good'
    );
  }

  exitOwnedHouse() {
    if (!this.hidingHouseId) return;
    this.sleepEvent = null;
    this.spouseTeaEvent = null;
    this.world.houseBedBlanket.position.set(4.5, 0.89, -2.85);
    this.world.houseBedBlanket.scale.set(1, 1, 1);
    this.hidingHouseId = null;
    this.isHiding = false;
    this.isSitting = false;
    this.isDancingShayi = false;
    this.playerRig.dastmalMesh.visible = false;
    this.stealthClearProgress = 0;
    this.playerPos.copy(this.houseReturnPos);
    resetHumanoidPose(this.playerRig, this.playerYaw);
    applyWeaponToRig(this.playerRig, this.activeGadget);
    if (this.playerSpouse) {
      const spouseNpc = this.npcs[this.playerSpouse.npcIndex];
      if (spouseNpc) {
        spouseNpc.rig.teaTrayGroup.visible = false;
        if (this.spouseFollowMode === 'home') {
          spouseNpc.pos.set(HOUSE_INTERIOR.x - 5.1, HOUSE_INTERIOR.y, HOUSE_INTERIOR.z - 0.2);
          spouseNpc.yaw = Math.PI / 2;
          spouseNpc.rig.root.visible = false;
          spouseNpc.shadowMesh.visible = false;
        } else {
          spouseNpc.pos.set(this.houseReturnPos.x + 1.6, 0.14, this.houseReturnPos.z + 1.4);
          this.resolveCollisions(spouseNpc.pos, 0.45);
          spouseNpc.rig.root.position.copy(spouseNpc.pos);
          resetHumanoidPose(spouseNpc.rig, spouseNpc.yaw);
          spouseNpc.rig.pregnantBellyGroup.visible = spouseNpc.isPregnant;
          spouseNpc.rig.root.visible = true;
          spouseNpc.shadowMesh.visible = true;
        }
      }
    }
    if (this.childEntity && this.childFollowMode === 'follow') {
      this.childEntity.pos.set(this.houseReturnPos.x + 1.1, 0.14, this.houseReturnPos.z + 1.15);
      this.resolveCollisions(this.childEntity.pos, 0.32);
    }
    this.syncFamilyBabyModels();
    this.camCurrentPos.set(this.playerPos.x, 4.5, this.playerPos.z + 5.5);
    this.playerRig.root.visible = this.cameraMode === 'third';
    this.playerShadowMesh.visible = this.cameraMode === 'third';
    soundManager.playClick();
  }

  setSpouseFollowMode(mode: 'follow' | 'home') {
    this.spouseFollowMode = mode;
    soundManager.playClick();
    if (this.playerSpouse) {
      const spouseNpc = this.npcs[this.playerSpouse.npcIndex];
      if (spouseNpc) {
        if (mode === 'home') {
          if (!this.hidingHouseId) {
            spouseNpc.pos.set(HOUSE_INTERIOR.x - 5.1, HOUSE_INTERIOR.y, HOUSE_INTERIOR.z - 0.2);
            spouseNpc.yaw = Math.PI / 2;
            spouseNpc.rig.root.visible = false;
            spouseNpc.shadowMesh.visible = false;
          }
          this.showToast(
            `${spouseNpc.nameCkb} لە ماڵەوە دەمێنێتەوە و پشوو دەدات`,
            `${spouseNpc.nameEn} will stay comfortably at home`,
            'info'
          );
        } else {
          if (!this.hidingHouseId) {
            const target = this.activeVehicle ? this.activeVehicle.pos : this.playerPos;
            spouseNpc.pos.set(target.x + 1.8, 0.14, target.z + 1.4);
            this.resolveCollisions(spouseNpc.pos, 0.45);
            spouseNpc.rig.root.position.copy(spouseNpc.pos);
            resetHumanoidPose(spouseNpc.rig, spouseNpc.yaw);
            spouseNpc.rig.pregnantBellyGroup.visible = spouseNpc.isPregnant;
            spouseNpc.rig.root.visible = true;
            spouseNpc.shadowMesh.visible = true;
          }
          this.showToast(
            `${spouseNpc.nameCkb} ئێستا لەگەڵت دێتە دەرەوە!`,
            `${spouseNpc.nameEn} is now following along with you!`,
            'good'
          );
        }
      }
    }
    this.syncFamilyBabyModels();
    this.pushHudState();
  }

  setChildFollowMode(mode: 'follow' | 'home') {
    this.childFollowMode = mode;
    soundManager.playClick();
    if (this.familyBaby) {
      if (mode === 'follow' && !this.hidingHouseId && this.childEntity) {
        const target = this.activeVehicle ? this.activeVehicle.pos : this.playerPos;
        this.childEntity.pos.set(target.x + 1.15, 0.14, target.z + 1.15);
        this.resolveCollisions(this.childEntity.pos, 0.32);
      }
      this.syncFamilyBabyModels();
      this.showToast(
        mode === 'follow'
          ? `${this.familyBaby.name} ئێستا لەگەڵت دێتە دەرەوە! 👶`
          : `${this.familyBaby.name} لە ماڵەوە بە سەلامەتی دەمێنێتەوە`,
        mode === 'follow'
          ? `${this.familyBaby.name} will come outside with you! 👶`
          : `${this.familyBaby.name} will stay safely at home`,
        mode === 'follow' ? 'good' : 'info'
      );
    }
    this.pushHudState();
  }

  requestTeaFromSpouse(): boolean {
    if (!this.playerSpouse) {
      this.showToast('سەرەتا دەبێت هاوسەرگیری بکەیت!', 'You need to be married first!', 'warn');
      return false;
    }
    const spouseNpc = this.npcs[this.playerSpouse.npcIndex];
    if (!spouseNpc) return false;
    if (this.sleepEvent || this.birthAmbulanceEvent || this.activeVehicle) {
      this.showToast('ئێستا کاتی چا خواردنەوە نییە!', 'Wait until you step out of bed or your car!', 'info');
      return false;
    }
    if (this.spouseTeaEvent) {
      this.showToast(
        `${spouseNpc.nameCkb} خەریکە چاکەت بۆ ئامادە دەکات... ☕`,
        `${spouseNpc.nameEn} is already bringing your tea... ☕`,
        'info'
      );
      return true;
    }

    spouseNpc.insideHouseTimer = 0;
    spouseNpc.panicTimer = 0;
    spouseNpc.cryingTimer = 0;
    spouseNpc.isExhausted = false;
    spouseNpc.stamina = 1;
    spouseNpc.injuredPhase = null;

    if (this.hidingHouseId) {
      spouseNpc.rig.root.visible = true;
      spouseNpc.shadowMesh.visible = true;
      spouseNpc.rig.teaTrayGroup.visible = false;
      this.spouseTeaEvent = { phase: 'to_kitchen', timer: 0, npcIndex: spouseNpc.index };
    } else {
      if (this.spouseFollowMode === 'home' || spouseNpc.pos.distanceTo(this.playerPos) > 12) {
        spouseNpc.pos.set(this.playerPos.x + 3.4, 0.14, this.playerPos.z + 2.2);
        this.resolveCollisions(spouseNpc.pos, 0.45);
      }
      spouseNpc.rig.root.position.copy(spouseNpc.pos);
      spouseNpc.rig.root.visible = true;
      spouseNpc.shadowMesh.visible = true;
      spouseNpc.rig.teaTrayGroup.visible = true;
      this.spouseTeaEvent = { phase: 'to_player', timer: 0, npcIndex: spouseNpc.index };
    }

    soundManager.playClick();
    this.showToast(
      `☕ ${spouseNpc.nameCkb}: بەسەرچاو ئازیزم، ئێستا چایەکی گەرمی کوردیت بۆ دێنم!`,
      `☕ ${spouseNpc.nameEn}: Coming right up, my dear — making hot Kurdish tea for you!`,
      'good'
    );
    this.pushHudState();
    return true;
  }

  private getBabyStage(ageDays: number): BabyStage {
    if (ageDays <= 0) return 'newborn';
    if (ageDays <= 2) return 'infant';
    if (ageDays <= 4) return 'toddler';
    return 'kid';
  }

  private advanceOneDay(skipToast = false) {
    this.gameDay += 1;
    this.hairGrowthDays = Math.min(8, this.hairGrowthDays + 1);
    applyHairGrowthToRig(this.playerRig, this.hairGrowthDays, this.customization);

    if (this.hairGrowthDays >= 4 && !skipToast && !this.playerSpouse?.isPregnant && !this.familyBaby) {
      this.showToast(
        `ڕۆژی ${this.gameDay} · قژ و ڕیشت گەشەی کردووە (${this.hairGrowthDays} ڕۆژ) — دەتوانیت بچیتە سەرتاشخانە 💈`,
        `Day ${this.gameDay} · Hair & beard grew (${this.hairGrowthDays} days) — visit Barbershop anytime 💈`,
        'info'
      );
    }

    if (this.playerSpouse) {
      const spouseNpc = this.npcs[this.playerSpouse.npcIndex];
      if (spouseNpc && spouseNpc.isPregnant) {
        const nextDays = Math.min(3, (this.playerSpouse.pregnancyDays ?? 1) + 1);
        this.playerSpouse.pregnancyDays = nextDays;
        if (nextDays >= 3 && !this.playerSpouse.laborReady) {
          this.playerSpouse.laborReady = true;
          soundManager.playRomanticChime();
          this.showToast(
            `🚨 کاتی لەدایکبوون هات! ${spouseNpc.nameCkb} ئامادەیە — تەلەفۆن بۆ ئەنبوڵانس (١٢٢) بکە!`,
            `🚨 Labor has begun! ${spouseNpc.nameEn} is ready — Call Ambulance (122) now!`,
            'warn'
          );
        } else if (!skipToast) {
          this.showToast(
            `ڕۆژی ${this.gameDay} · دووگیانی ${spouseNpc.nameCkb} گەیشتە ڕۆژی ${nextDays}/3`,
            `Day ${this.gameDay} · Pregnancy Day ${nextDays}/3`,
            'info'
          );
        }
      }
    }

    if (this.familyBaby) {
      this.familyBaby.ageDays += 1;
      const prevStage = this.familyBaby.stage;
      this.familyBaby.stage = this.getBabyStage(this.familyBaby.ageDays);
      this.syncFamilyBabyModels();
      if (this.familyBaby.stage !== prevStage) {
        soundManager.playCash();
        const stageLabelCkb =
          this.familyBaby.stage === 'infant'
            ? 'کۆرپەی ساوا (خەریکە دادەنیشێت و گاگۆڵکێ دەکات)'
            : this.familyBaby.stage === 'toddler'
            ? 'منداڵی پێگرتوو (خەریکە ڕێدەکات!)'
            : 'منداڵی چالاک و گەورەبوو!';
        const stageLabelEn =
          this.familyBaby.stage === 'infant'
            ? 'Infant (crawling & sitting up!)'
            : this.familyBaby.stage === 'toddler'
            ? 'Toddler (walking beside Mom & Dad!)'
            : 'Growing Child!';
        this.showToast(
          `🌟 ${this.familyBaby.name} گەورە بوو! (${this.familyBaby.ageDays} ڕۆژ · ${stageLabelCkb})`,
          `🌟 ${this.familyBaby.name} grew up! (${this.familyBaby.ageDays} days · ${stageLabelEn})`,
          'good'
        );
      } else if (!skipToast) {
        this.showToast(
          `ڕۆژی ${this.gameDay} · ${this.familyBaby.name} بووە ${this.familyBaby.ageDays} ڕۆژە 👶`,
          `Day ${this.gameDay} · ${this.familyBaby.name} is now ${this.familyBaby.ageDays} day(s) old 👶`,
          'good'
        );
      }
    }
    this.pushHudState();
  }

  private syncFamilyBabyModels() {
    this.world.homeCradleGroup.visible = Boolean(this.familyBaby);

    if (this.newbornCradleMesh) {
      this.world.homeCradleGroup.remove(this.newbornCradleMesh);
      this.newbornCradleMesh = null;
    }
    if (this.newbornMomCarryMesh) {
      this.newbornMomCarryMesh.parent?.remove(this.newbornMomCarryMesh);
      this.newbornMomCarryMesh = null;
    }
    if (this.newbornPlayerCarryMesh) {
      this.newbornPlayerCarryMesh.parent?.remove(this.newbornPlayerCarryMesh);
      this.newbornPlayerCarryMesh = null;
    }

    const spouseNpc = this.playerSpouse ? this.npcs[this.playerSpouse.npcIndex] : null;

    if (!this.familyBaby) {
      if (this.childEntity) {
        this.scene.remove(this.childEntity.rig.root, this.childEntity.shadow);
        this.childEntity = null;
      }
      return;
    }

    const skin = spouseNpc?.skinColor ?? '#f4c7a1';
    if (this.familyBaby.stage === 'newborn') {
      if (this.childEntity) {
        this.scene.remove(this.childEntity.rig.root, this.childEntity.shadow);
        this.childEntity = null;
      }
      const cradleBaby = buildNewbornBabyModel(this.familyBaby.gender, skin);
      cradleBaby.position.set(0, 0.56, 0.04);
      this.world.homeCradleGroup.add(cradleBaby);
      this.newbornCradleMesh = cradleBaby;

      if (spouseNpc) {
        const carryBaby = buildNewbornBabyModel(this.familyBaby.gender, skin);
        carryBaby.position.set(0, 1.06, 0.34);
        carryBaby.rotation.set(0.18, Math.PI * 0.48, 0.14);
        carryBaby.visible =
          !this.hidingHouseId &&
          this.spouseFollowMode === 'follow' &&
          this.childFollowMode === 'follow' &&
          !this.birthAmbulanceEvent;
        spouseNpc.rig.bodyGroup.add(carryBaby);
        this.newbornMomCarryMesh = carryBaby;
      }

      const playerCarry = buildNewbornBabyModel(this.familyBaby.gender, skin);
      playerCarry.position.set(0, 1.04, 0.36);
      playerCarry.rotation.set(0.18, Math.PI * 0.48, 0.14);
      playerCarry.visible =
        !this.hidingHouseId &&
        this.childFollowMode === 'follow' &&
        (!spouseNpc || this.spouseFollowMode === 'home') &&
        !this.activeVehicle &&
        !this.birthAmbulanceEvent &&
        this.cameraMode === 'third' &&
        !this.titlePanMode;
      this.playerRig.bodyGroup.add(playerCarry);
      this.newbornPlayerCarryMesh = playerCarry;
      return;
    }

    // Infant / Toddler / Kid 3D animated growing child model
    if (!this.childEntity) {
      const childCustom: PlayerCustomization = {
        outfitStyle: 'kurdish',
        gender: this.familyBaby.gender,
        shirtColor: this.familyBaby.gender === 'girl' ? '#f472b6' : '#38bdf8',
        pantsColor: this.familyBaby.gender === 'girl' ? '#fb7185' : '#1e3a8a',
        sashColor: '#fbbf24',
        skinColor: skin,
        hairColor: spouseNpc?.hairColor ?? '#1f2937',
        hatStyle: 'none',
        hatColor: '#f8fafc',
        glasses: false,
      };
      const rig = buildHumanoidModel(childCustom, {
        variant: 'child',
        shadow: !this.isSoftwareGl && this.settings.graphicsQuality === 'high',
      });
      const spawnPos = this.hidingHouseId
        ? new THREE.Vector3(HOUSE_INTERIOR.x + 1.55, HOUSE_INTERIOR.y, HOUSE_INTERIOR.z - 3.1)
        : this.childFollowMode === 'follow'
        ? new THREE.Vector3(this.playerPos.x + 1.1, 0.14, this.playerPos.z + 1.1)
        : spouseNpc
        ? new THREE.Vector3(spouseNpc.pos.x + 0.85, 0.14, spouseNpc.pos.z + 0.85)
        : new THREE.Vector3(this.playerPos.x + 1.0, 0.14, this.playerPos.z + 1.0);
      rig.root.position.copy(spawnPos);
      this.scene.add(rig.root);

      const shadow = new THREE.Mesh(
        new THREE.CircleGeometry(0.45, 14),
        new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.25, depthWrite: false })
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.set(spawnPos.x, spawnPos.y + 0.02, spawnPos.z);
      this.scene.add(shadow);

      this.childEntity = {
        rig,
        shadow,
        pos: spawnPos,
        yaw: 0,
        walkPhase: 0,
        walkBlend: 0,
      };
    }

    // Physical scale increases noticeably across stages and days!
    const age = this.familyBaby.ageDays;
    const scale =
      this.familyBaby.stage === 'infant'
        ? 0.44 + Math.min(0.1, age * 0.04)
        : this.familyBaby.stage === 'toddler'
        ? 0.62 + Math.min(0.12, (age - 3) * 0.05)
        : 0.84 + Math.min(0.24, (age - 5) * 0.04);
    this.childEntity.rig.root.scale.setScalar(scale);
    this.childEntity.shadow.scale.setScalar(0.55 + scale * 0.45);
  }

  private updateFamilyBaby(dt: number, elapsedSec: number) {
    if (!this.familyBaby) return;

    // Rock home cradle gently whenever visible
    if (this.world.homeCradleGroup.visible) {
      this.world.homeCradleGroup.rotation.z = Math.sin(elapsedSec * 2.15) * 0.036;
    }

    const spouseNpc = this.playerSpouse ? this.npcs[this.playerSpouse.npcIndex] : null;
    if (this.newbornMomCarryMesh && spouseNpc) {
      this.newbornMomCarryMesh.visible =
        !this.hidingHouseId &&
        this.spouseFollowMode === 'follow' &&
        this.childFollowMode === 'follow' &&
        !this.sleepEvent &&
        !this.birthAmbulanceEvent;
      if (this.newbornMomCarryMesh.visible) {
        this.newbornMomCarryMesh.rotation.z = 0.14 + Math.sin(elapsedSec * 2.8) * 0.03;
      }
    }

    if (this.newbornPlayerCarryMesh) {
      this.newbornPlayerCarryMesh.visible =
        !this.hidingHouseId &&
        this.childFollowMode === 'follow' &&
        (!spouseNpc || this.spouseFollowMode === 'home') &&
        !this.activeVehicle &&
        !this.sleepEvent &&
        !this.birthAmbulanceEvent &&
        !this.titlePanMode &&
        this.cameraMode === 'third';
      if (this.newbornPlayerCarryMesh.visible) {
        this.newbornPlayerCarryMesh.rotation.z = 0.14 + Math.sin(elapsedSec * 2.8) * 0.03;
      }
    }

    if (!this.childEntity) return;
    const ce = this.childEntity;

    if (this.sleepEvent || this.birthAmbulanceEvent || this.titlePanMode || (!this.hidingHouseId && this.childFollowMode === 'home')) {
      ce.rig.root.visible = false;
      ce.shadow.visible = false;
      return;
    }
    if (!this.hidingHouseId && this.activeVehicle) {
      ce.rig.root.visible = false;
      ce.shadow.visible = false;
      return;
    }

    ce.rig.root.visible = true;
    ce.shadow.visible = true;

    const stage = this.familyBaby.stage;
    const anchor = this.hidingHouseId
      ? spouseNpc
        ? spouseNpc.pos
        : this.playerPos
      : spouseNpc && this.spouseFollowMode === 'follow' && this.playerPos.distanceTo(spouseNpc.pos) < 5
      ? spouseNpc.pos
      : this.playerPos;

    if (stage === 'infant') {
      // Infant sits & crawls playfully around cradle inside house or right next to parent!
      if (this.hidingHouseId) {
        const crawlTargetX = HOUSE_INTERIOR.x + 1.55 + Math.sin(elapsedSec * 0.65) * 0.85;
        const crawlTargetZ = HOUSE_INTERIOR.z - 2.95 + Math.cos(elapsedSec * 0.65) * 0.55;
        _v1.set(crawlTargetX - ce.pos.x, 0, crawlTargetZ - ce.pos.z);
        if (_v1.length() > 0.12) {
          _v1.normalize();
          ce.pos.addScaledVector(_v1, 0.9 * dt);
          ce.yaw = lerpAngleRadians(ce.yaw, Math.atan2(_v1.x, _v1.z), Math.min(1, dt * 6));
        }
      } else {
        const distAnchor = ce.pos.distanceTo(anchor);
        if (distAnchor > 1.8) {
          _v1.copy(anchor).sub(ce.pos).setY(0).normalize();
          ce.pos.addScaledVector(_v1, 2.5 * dt);
          ce.yaw = lerpAngleRadians(ce.yaw, Math.atan2(_v1.x, _v1.z), Math.min(1, dt * 8));
        } else if (distAnchor > 44) {
          ce.pos.set(anchor.x + 0.9, anchor.y, anchor.z + 0.9);
        }
      }
      this.resolveCollisions(ce.pos, 0.25, Boolean(this.hidingHouseId));
      const bounce = Math.abs(Math.sin(elapsedSec * 5.2)) * 0.04;
      ce.rig.root.position.set(ce.pos.x, ce.pos.y + bounce, ce.pos.z);
      ce.rig.root.rotation.set(0, ce.yaw, Math.sin(elapsedSec * 4.2) * 0.06);
      ce.rig.leftArm.rotation.set(-0.65 + Math.sin(elapsedSec * 6) * 0.25, 0, 0.22);
      ce.rig.rightArm.rotation.set(-0.65 - Math.sin(elapsedSec * 6) * 0.25, 0, -0.22);
      ce.shadow.position.set(ce.pos.x, ce.pos.y + 0.02, ce.pos.z);
      return;
    }

    // Toddler & Kid walk/skip energetically beside mom & dad!
    const followDist = stage === 'toddler' ? 1.5 : 2.0;
    const dist = ce.pos.distanceTo(anchor);
    let moving = false;
    if (dist > followDist && dist < 44) {
      _v1.copy(anchor).sub(ce.pos).setY(0).normalize();
      const speed = stage === 'toddler' ? 2.6 : 3.4;
      ce.pos.addScaledVector(_v1, speed * dt);
      ce.yaw = lerpAngleRadians(ce.yaw, Math.atan2(_v1.x, _v1.z), Math.min(1, dt * 9));
      ce.walkPhase += dt * (stage === 'toddler' ? 8.2 : 9.4);
      moving = true;
    } else if (dist >= 44) {
      ce.pos.set(anchor.x + 1.1, anchor.y, anchor.z + 1.1);
    }
    this.resolveCollisions(ce.pos, 0.32, Boolean(this.hidingHouseId));
    ce.walkBlend = THREE.MathUtils.damp(ce.walkBlend, moving ? 1 : 0, 10, dt);
    const s = Math.sin(ce.walkPhase);
    const wb = ce.walkBlend;
    const hop = stage === 'toddler' ? Math.abs(Math.sin(elapsedSec * 4.2)) * 0.035 * (1 - wb) : 0;
    ce.rig.root.position.set(ce.pos.x, ce.pos.y + hop, ce.pos.z);
    ce.rig.root.rotation.set(0, ce.yaw, 0);
    ce.rig.bodyGroup.position.set(0, Math.abs(Math.cos(ce.walkPhase)) * 0.03 * wb, 0);
    ce.rig.leftLeg.rotation.set(s * 0.65 * wb, 0, 0);
    ce.rig.rightLeg.rotation.set(-s * 0.65 * wb, 0, 0);
    ce.rig.leftShin.rotation.x = Math.max(0.05, Math.sin(ce.walkPhase + 0.5) * 0.7 * wb);
    ce.rig.rightShin.rotation.x = Math.max(0.05, -Math.sin(ce.walkPhase + 0.5) * 0.7 * wb);
    ce.rig.leftArm.rotation.set(-s * 0.55 * wb, 0, 0.12);
    ce.rig.rightArm.rotation.set(s * 0.55 * wb, 0, -0.12);
    ce.shadow.position.set(ce.pos.x, ce.pos.y + 0.02, ce.pos.z);
  }

  callAmbulanceForBirth(): boolean {
    if (!this.playerSpouse) {
      this.showToast('سەرەتا دەبێت هاوسەرگیری بکەیت!', 'You need to be married first!', 'warn');
      return false;
    }
    const spouseNpc = this.npcs[this.playerSpouse.npcIndex];
    if (!spouseNpc || !spouseNpc.isPregnant) {
      this.showToast('هاوسەرەکەت لە ئێستادا دووگیان نییە!', 'Your spouse is not currently pregnant!', 'info');
      return false;
    }
    if (this.birthAmbulanceEvent) {
      this.showToast('ئەنبوڵانسی منداڵبوون بەڕێوەیە!', 'Maternity ambulance is already on the way!', 'info');
      return true;
    }

    const returnHouseId = this.hidingHouseId;
    if (this.hidingHouseId) {
      this.spouseFollowMode = 'follow';
      this.exitOwnedHouse();
    }
    if (this.activeVehicle || this.vehicleTransition) {
      this.forceExitVehicleImmediate();
    }

    this.playerSpouse.laborReady = true;
    this.isSitting = false;
    this.isRunning = false;
    this.isHiding = false;
    this.isDancingShayi = false;
    this.phoneOpen = false;
    this.phoneCamActive = false;

    // Position wife right beside player on the street holding her belly
    spouseNpc.insideHouseTimer = 0;
    spouseNpc.panicTimer = 0;
    spouseNpc.cryingTimer = 0;
    spouseNpc.isExhausted = false;
    spouseNpc.pos.set(this.playerPos.x + 1.5, 0.14, this.playerPos.z + 0.8);
    this.resolveCollisions(spouseNpc.pos, 0.5);
    spouseNpc.rig.root.position.copy(spouseNpc.pos);
    spouseNpc.rig.root.visible = true;
    spouseNpc.shadowMesh.visible = true;

    const spawnOffset = 34;
    const ambX = THREE.MathUtils.clamp(spouseNpc.pos.x + spawnOffset, -125, 125);
    const ambZ = THREE.MathUtils.clamp(spouseNpc.pos.z - 12, -125, 125);
    const amb = this.spawnVehicle('ambulance', '#ffffff', ambX, ambZ, Math.atan2(spouseNpc.pos.x - ambX, spouseNpc.pos.z - ambZ), true);
    amb.isAI = false;

    const paramedic1 = buildHumanoidModel(
      {
        outfitStyle: 'casual',
        shirtColor: '#f8fafc',
        pantsColor: '#0f172a',
        skinColor: '#e0ac69',
        hairColor: '#1f2937',
        hatStyle: 'cap',
        hatColor: '#0d9488',
        glasses: false,
      },
      { variant: 'man', isParamedic: true, shadow: false }
    );
    const paramedic2 = buildHumanoidModel(
      {
        outfitStyle: 'casual',
        shirtColor: '#f8fafc',
        pantsColor: '#0f172a',
        skinColor: '#f1c27d',
        hairColor: '#111827',
        hatStyle: 'cap',
        hatColor: '#0d9488',
        glasses: false,
      },
      { variant: 'man', isParamedic: true, shadow: false }
    );
    const stretcher = buildStretcherModel();
    paramedic1.root.visible = false;
    paramedic2.root.visible = false;
    stretcher.root.visible = false;
    this.scene.add(paramedic1.root, paramedic2.root, stretcher.root);

    this.birthAmbulanceEvent = {
      phase: 'dispatch',
      timer: 0,
      ambulance: amb,
      paramedic1,
      paramedic2,
      stretcher,
      doctorRig: null,
      newbornMesh: null,
      gender: Math.random() < 0.5 ? 'boy' : 'girl',
      returnHouseId,
    };

    soundManager.playClick();
    this.showToast(
      `🚑 ئەنبوڵانس (١٢٢) بە خێرایی بەڕێکەوت بۆ گواستنەوەی ${spouseNpc.nameCkb} بۆ نەخۆشخانە!`,
      `🚑 Maternity Ambulance (122) dispatched for ${spouseNpc.nameEn}!`,
      'good'
    );
    this.pushHudState();
    return true;
  }

  confirmBabyName(rawName: string) {
    const ba = this.birthAmbulanceEvent;
    if (!ba) return;
    const defaultName = ba.gender === 'girl' ? 'باران' : 'ئارام';
    const cleanName = rawName.trim() || defaultName;
    this.familyBaby = {
      id: Date.now(),
      name: cleanName,
      gender: ba.gender,
      ageDays: 0,
      birthDay: this.gameDay,
      stage: 'newborn',
    };

    const spouseNpc = this.playerSpouse ? this.npcs[this.playerSpouse.npcIndex] : null;
    if (spouseNpc) {
      spouseNpc.isPregnant = false;
      spouseNpc.rig.pregnantBellyGroup.visible = false;
      spouseNpc.rig.sashMesh.scale.set(1, 1, 1);
      spouseNpc.rig.root.rotation.set(0, 0, 0);
      resetHumanoidPose(spouseNpc.rig, spouseNpc.yaw);
    }
    if (this.playerSpouse) {
      this.playerSpouse.isPregnant = false;
      this.playerSpouse.pregnancyDays = 0;
      this.playerSpouse.laborReady = false;
    }
    for (const c of this.girlContacts) {
      if (this.playerSpouse && c.npcIndex === this.playerSpouse.npcIndex) {
        c.isPregnant = false;
      }
    }

    const returnHouse = ba.returnHouseId || this.ownedHouses[0] || null;
    this.cleanupBirthAmbulanceEvent();

    if (returnHouse) {
      this.enterOwnedHouse(returnHouse);
    } else {
      const hosp = this.world.hospitalPos;
      this.playerPos.set(hosp.x - 1.5, 0.14, hosp.z + 3.2);
      this.playerYaw = 0;
      resetHumanoidPose(this.playerRig, this.playerYaw);
      if (spouseNpc) {
        spouseNpc.pos.set(hosp.x + 1.5, 0.14, hosp.z + 3.2);
        spouseNpc.rig.root.position.copy(spouseNpc.pos);
        spouseNpc.rig.root.visible = this.spouseFollowMode === 'follow';
        spouseNpc.shadowMesh.visible = this.spouseFollowMode === 'follow';
      }
    }
    this.syncFamilyBabyModels();

    soundManager.playWeddingFanfare();
    this.spawnWeddingConfetti(this.playerPos);
    const kindCkb = this.familyBaby.gender === 'girl' ? 'کچە نازدارەکەتان' : 'کوڕە قۆزەکەتان';
    this.showToast(
      `👶 پیرۆزە! ناوی ${kindCkb} نرا «${cleanName}» — پێکەوە گەڕانەوە ماڵەوە!`,
      `👶 Congratulations! Welcomed baby "${cleanName}" home!`,
      'good'
    );
    this.pushHudState();
  }

  private cleanupBirthAmbulanceEvent() {
    const ba = this.birthAmbulanceEvent;
    if (!ba) return;
    if (ba.ambulance) {
      this.scene.remove(ba.ambulance.rig.root);
      const idx = this.vehicles.indexOf(ba.ambulance);
      if (idx !== -1) this.vehicles.splice(idx, 1);
    }
    if (ba.paramedic1) this.scene.remove(ba.paramedic1.root);
    if (ba.paramedic2) this.scene.remove(ba.paramedic2.root);
    if (ba.stretcher) this.scene.remove(ba.stretcher.root);
    if (ba.doctorRig) this.scene.remove(ba.doctorRig.root);
    if (ba.newbornMesh) ba.newbornMesh.parent?.remove(ba.newbornMesh);
    if (this.newbornPlayerCarryMesh) {
      this.newbornPlayerCarryMesh.parent?.remove(this.newbornPlayerCarryMesh);
      this.newbornPlayerCarryMesh = null;
    }
    this.birthAmbulanceEvent = null;
  }

  restInHouse() {
    if (!this.hidingHouseId || this.sleepEvent) return;
    this.spouseTeaEvent = null;
    const spouseNpc = this.playerSpouse ? this.npcs[this.playerSpouse.npcIndex] : null;
    if (spouseNpc) {
      spouseNpc.rig.teaTrayGroup.visible = false;
      spouseNpc.insideHouseTimer = 0;
      spouseNpc.panicTimer = 0;
      spouseNpc.cryingTimer = 0;
      spouseNpc.isExhausted = false;
      spouseNpc.stamina = 1;
      spouseNpc.injuredPhase = null;
    }

    this.isSitting = false;
    this.isRunning = false;
    this.isDancingShayi = false;
    this.phoneOpen = false;
    this.phoneCamActive = false;
    this.activeConsumable = null;
    this.activeBarberAnim = null;
    this.playerRig.dastmalMesh.visible = false;
    this.playerRig.phoneMesh.visible = false;
    applyConsumableToRig(this.playerRig, null);
    applyWeaponToRig(this.playerRig, 'hand');

    const hasSpouse = Boolean(spouseNpc);
    this.sleepEvent = {
      elapsed: 0,
      duration: 5.2,
      hasSpouse,
      triggeredPregnancy: false,
      baseTimeOfDay: this.settings.timeOfDay,
      playerStartPos: this.playerPos.clone(),
      playerStartYaw: this.playerYaw,
      spouseStartPos: spouseNpc
        ? spouseNpc.pos.clone()
        : new THREE.Vector3(HOUSE_INTERIOR.x + 4.98, HOUSE_INTERIOR.y, HOUSE_INTERIOR.z - 2.95),
      spouseStartYaw: spouseNpc ? spouseNpc.yaw : 0,
    };

    soundManager.playClick();
    this.showToast(
      hasSpouse
        ? `لەگەڵ ${spouseNpc!.nameCkb} دەچنە سەر قەرەوێڵە و دەخەون...`
        : 'دەچیتە سەر قەرەوێڵە بۆ پشوودان...',
      hasSpouse
        ? `Getting into bed with ${spouseNpc!.nameEn} to sleep together...`
        : 'Getting into bed to rest...',
      'info'
    );
    this.pushHudState();
  }

  toggleShayi(forcedState?: boolean) {
    if (this.activeVehicle || this.vehicleTransition) return;
    const next = forcedState ?? !this.isDancingShayi;
    if (next) {
      this.isSitting = false;
      if (!this.hidingHouseId) this.isHiding = false;
      this.isRunning = false;
      this.isDancingShayi = true;
      this.shayiPhase = 0;
      this.playerRig.pistolMesh.visible = false;
      this.playerRig.smgMesh.visible = false;
      this.playerRig.shotgunMesh.visible = false;
      this.playerRig.dastmalMesh.visible = true;
      soundManager.playClick();
      if (!this.shayiEvent && !this.hidingHouseId) {
        this.startShayiCircleAround(
          this.playerPos,
          'شایی و چۆپی گەرمە! خەڵکی گەڕەک پەیوەست بوون',
          'Kurdish Shayi & Chopy Circle!',
          -1,
          20
        );
      }
      this.showToast('شایی و هەڵپەڕکێ دەستی پێکرد!', 'Shayi Kurdish Dance Started!', 'good');
    } else {
      this.isDancingShayi = false;
      this.playerRig.dastmalMesh.visible = false;
      this.playerRig.bodyGroup.rotation.set(0, 0, 0);
      this.playerRig.leftArm.rotation.z = 0;
      this.playerRig.rightArm.rotation.z = 0;
      applyWeaponToRig(this.playerRig, this.activeGadget);
      soundManager.playClick();
    }
  }

  private spawnWeddingConfetti(center: THREE.Vector3) {
    const colors = ['#fbbf24', '#f43f5e', '#38bdf8', '#10b981', '#f472b6', '#ffffff'];
    const geo = new THREE.BoxGeometry(0.14, 0.14, 0.04);
    for (let i = 0; i < 32; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: colors[i % colors.length] });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(
        center.x + (Math.random() - 0.5) * 1.8,
        center.y + 1.4 + Math.random() * 0.6,
        center.z + (Math.random() - 0.5) * 1.8
      );
      this.scene.add(mesh);
      this.weddingParticles.push({
        mesh,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 6,
          4.5 + Math.random() * 4.5,
          (Math.random() - 0.5) * 6
        ),
        life: 3.2 + Math.random() * 1.2,
      });
    }
  }

  private startShayiCircleAround(
    center: THREE.Vector3,
    labelCkb: string,
    labelEn: string,
    leaderNpcIndex: number,
    durationSec = 22
  ) {
    const participants: number[] = [];
    if (leaderNpcIndex >= 0) {
      participants.push(leaderNpcIndex);
      const leader = this.npcs[leaderNpcIndex];
      if (leader && leader.marriedToNpcIndex !== null) {
        participants.push(leader.marriedToNpcIndex);
      }
    }

    const candidates = this.npcs
      .filter(
        (n) =>
          !n.isPolice &&
          n.soccerPitchId === null &&
          n.insideHouseTimer <= 0 &&
          n.panicTimer <= 0 &&
          !participants.includes(n.index)
      )
      .sort((a, b) => a.pos.distanceTo(center) - b.pos.distanceTo(center));

    for (const c of candidates) {
      if (participants.length >= 7) break;
      participants.push(c.index);
    }

    this.shayiEvent = {
      center: new THREE.Vector3(center.x, 0.14, center.z),
      radius: 3.1,
      endTime: performance.now() * 0.001 + durationSec,
      leaderNpcIndex: leaderNpcIndex >= 0 ? leaderNpcIndex : participants[0] ?? -1,
      labelCkb,
      labelEn,
      participants,
    };
  }

  marryNpcWithMarayi(npcIndex: number, marayiAmount: number): boolean {
    const npc = this.npcs[npcIndex];
    if (!npc || npc.variant === 'child' || npc.isPolice) return false;
    const isOppositeGender =
      this.customization.gender === 'boy' ? npc.variant === 'woman' : npc.variant === 'man';
    if (!isOppositeGender) {
      this.showToast(
        'خۆشەویستی و هاوسەرگیری تەنها لە نێوان کوڕ و کچدا دەبێت!',
        'Romance and marriage are only between opposite genders!',
        'warn'
      );
      return false;
    }
    if (npc.marriedToNpcIndex !== null) {
      this.showToast('ئەم کەسە پێشتر مارە کراوە!', 'This resident is already married!', 'warn');
      return false;
    }
    if (this.cash < marayiAmount) {
      this.showToast('پارەت بەشی مارەییەکە ناکات!', 'Not enough cash for Marayi!', 'warn');
      return false;
    }

    // Clear previous marriage badge if player remarries
    if (this.playerSpouse && this.playerSpouse.npcIndex !== npc.index) {
      const prev = this.npcs[this.playerSpouse.npcIndex];
      if (prev) {
        prev.marriedToPlayer = false;
        prev.rig.weddingRingGroup.visible = false;
      }
    }

    this.cash -= marayiAmount;
    this.activeProposal = null;
    npc.marriedToPlayer = true;
    npc.marayiAmount = marayiAmount;
    npc.panicTimer = 0;
    npc.rig.weddingRingGroup.visible = true;
    this.playerRig.weddingRingGroup.visible = true;

    this.playerSpouse = {
      npcIndex: npc.index,
      nameCkb: npc.nameCkb,
      nameEn: npc.nameEn,
      marayiAmount,
      marriedInCity: this.cityId,
      isPregnant: npc.isPregnant,
    };
    const existingContact = this.girlContacts.find((c) => c.npcIndex === npc.index);
    if (existingContact) {
      existingContact.isMarriedToPlayer = true;
      existingContact.isPregnant = npc.isPregnant;
    }

    soundManager.playWeddingFanfare();
    this.spawnWeddingConfetti(npc.pos);
    this.toggleShayi(true);
    this.startShayiCircleAround(
      npc.pos,
      `شایی و مارەیی لەگەڵ ${npc.nameCkb} (${marayiAmount} دینار)`,
      `Wedding & Shayi with ${npc.nameEn} (${marayiAmount} IQD Marayi)`,
      npc.index,
      26
    );
    this.showToast(
      `پیرۆزە! مارەیی ${marayiAmount} دینار لەگەڵ ${npc.nameCkb} بڕدرا — شایی دەستی پێکرد!`,
      `Congratulations! Married ${npc.nameEn} (${marayiAmount} IQD Marayi) — Let's dance Shayi!`,
      'good'
    );
    return true;
  }

  boostNpcAffection(npcIndex: number, delta: number): number {
    const npc = this.npcs[npcIndex];
    if (
      !npc ||
      this.customization.gender !== 'girl' ||
      npc.variant !== 'man' ||
      npc.isPolice ||
      npc.marriedToNpcIndex !== null ||
      npc.marriedToPlayer
    ) {
      return 0;
    }
    npc.affection = THREE.MathUtils.clamp(npc.affection + delta, 0, 100);
    if (
      npc.affection >= 76 &&
      !this.playerSpouse &&
      !this.activeProposal &&
      this.proposalLockoutTimer <= 0 &&
      npc.proposalCooldown <= 0 &&
      !npc.injuredPhase
    ) {
      this.startMaleNpcProposal(npc);
    }
    this.pushHudState();
    return npc.affection;
  }

  private startMaleNpcProposal(npc: NpcEntity) {
    if (
      this.customization.gender !== 'girl' ||
      this.playerSpouse ||
      this.activeProposal ||
      npc.variant !== 'man' ||
      npc.marriedToNpcIndex !== null ||
      npc.marriedToPlayer ||
      npc.injuredPhase
    ) {
      return;
    }
    this.activeProposal = {
      npcIndex: npc.index,
      timer: 26,
      marayiGift: 500,
    };
    npc.panicTimer = 0;
    npc.socialTimer = 0;
    npc.socialPartnerIdx = null;
    npc.targetHouseDoor = null;
    npc.rig.weddingRingGroup.visible = true;
    soundManager.playRomanticChime();
    this.showToast(
      `${npc.nameCkb} خۆشی دەوێیت و داوای هاوسەرگیریت لێدەکات!`,
      `${npc.nameEn} loves you and is proposing marriage!`,
      'good'
    );
    this.pushHudState();
  }

  acceptNpcProposal(npcIndex: number): boolean {
    const npc = this.npcs[npcIndex];
    if (!npc || !this.activeProposal || this.activeProposal.npcIndex !== npcIndex) return false;
    const gift = this.activeProposal.marayiGift;
    this.activeProposal = null;
    this.cash += gift;
    npc.marriedToPlayer = true;
    npc.marayiAmount = gift;
    npc.panicTimer = 0;
    npc.rig.weddingRingGroup.visible = true;
    this.playerRig.weddingRingGroup.visible = true;
    this.playerRig.bodyGroup.position.set(0, 0, 0);
    this.playerRig.bodyGroup.rotation.set(0, 0, 0);

    this.playerSpouse = {
      npcIndex: npc.index,
      nameCkb: npc.nameCkb,
      nameEn: npc.nameEn,
      marayiAmount: gift,
      marriedInCity: this.cityId,
    };

    soundManager.playWeddingFanfare();
    this.spawnWeddingConfetti(npc.pos);
    this.toggleShayi(true);
    this.startShayiCircleAround(
      npc.pos,
      `شایی و هاوسەرگیری لەگەڵ ${npc.nameCkb} (+${gift} دینار مارەیی)`,
      `Accepted ${npc.nameEn}'s Proposal — Shayi! (+${gift} IQD)`,
      npc.index,
      28
    );
    this.showToast(
      `پیرۆزە! لەگەڵ ${npc.nameCkb} هاوسەرگیریت کرد (+${gift} دینار دیاری مارەیی) و شایی دەستی پێکرد!`,
      `Congratulations! Married ${npc.nameEn} (+${gift} IQD Marayi gift) — Shayi celebration!`,
      'good'
    );
    this.pushHudState();
    return true;
  }

  declineNpcProposal(npcIndex: number) {
    const npc = this.npcs[npcIndex];
    if (npc) {
      npc.proposalCooldown = 55;
      npc.affection = 15;
      npc.panicTimer = 0;
      npc.cryingTimer = 11.5;
      npc.nextSobTimer = 0.25;
      npc.rig.weddingRingGroup.visible = false;
      const awayX = npc.pos.x - this.playerPos.x;
      const awayZ = npc.pos.z - this.playerPos.z;
      const len = Math.hypot(awayX, awayZ) || 1;
      npc.waypoint.set(
        THREE.MathUtils.clamp(npc.pos.x + (awayX / len) * 28, -135, 135),
        0.14,
        THREE.MathUtils.clamp(npc.pos.z + (awayZ / len) * 28, -135, 135)
      );
      this.showToast(
        `${npc.nameCkb} دڵشکاو بوو و بە گریانەوە لێت دوور دەکەوێتەوە...`,
        `${npc.nameEn} is heartbroken and walks away crying for you...`,
        'info'
      );
    } else {
      this.showToast(
        'بە ڕێزەوە داواکاری هاوسەرگیریەکەت ڕەتکردەوە',
        'Politely declined the marriage proposal',
        'info'
      );
    }
    this.activeProposal = null;
    this.proposalLockoutTimer = 18;
    soundManager.playSadSob();
    this.pushHudState();
  }

  arrangeNpcMarriage(preferredNpcIndex?: number): boolean {
    const eligibleMen = this.npcs.filter(
      (n) =>
        n.variant === 'man' &&
        n.marriedToNpcIndex === null &&
        !n.marriedToPlayer &&
        n.insideHouseTimer <= 0
    );
    const eligibleWomen = this.npcs.filter(
      (n) =>
        n.variant === 'woman' &&
        n.marriedToNpcIndex === null &&
        !n.marriedToPlayer &&
        n.insideHouseTimer <= 0
    );

    if (eligibleMen.length === 0 || eligibleWomen.length === 0) {
      this.showToast('هەموو NPCـەکان هاوسەرگیرییان کردووە!', 'All eligible residents are already married!', 'info');
      return false;
    }

    let groom = eligibleMen[Math.floor(Math.random() * eligibleMen.length)];
    let bride = eligibleWomen[Math.floor(Math.random() * eligibleWomen.length)];

    if (preferredNpcIndex !== undefined) {
      const target = this.npcs[preferredNpcIndex];
      if (target && target.marriedToNpcIndex === null && !target.marriedToPlayer) {
        if (target.variant === 'man') groom = target;
        else if (target.variant === 'woman') bride = target;
      }
    }

    const tiers = [350, 500, 750, 1000];
    const marayi = tiers[Math.floor(Math.random() * tiers.length)];
    groom.marriedToNpcIndex = bride.index;
    bride.marriedToNpcIndex = groom.index;
    groom.marayiAmount = marayi;
    bride.marayiAmount = marayi;
    groom.panicTimer = 0;
    bride.panicTimer = 0;
    groom.rig.weddingRingGroup.visible = true;
    bride.rig.weddingRingGroup.visible = true;
    this.npcMarriagesCount++;

    // Gather couple smoothly near groom or plaza
    const plazaCenter = new THREE.Vector3(
      THREE.MathUtils.clamp(groom.pos.x, -60, 60),
      0.14,
      THREE.MathUtils.clamp(groom.pos.z, -60, 60)
    );
    bride.pos.set(plazaCenter.x + 1.4, 0.14, plazaCenter.z);
    groom.pos.set(plazaCenter.x - 1.4, 0.14, plazaCenter.z);
    this.resolveCollisions(bride.pos, 0.5);
    this.resolveCollisions(groom.pos, 0.5);

    this.spawnWeddingConfetti(plazaCenter);
    if (!this.titlePanMode && this.playerPos.distanceTo(plazaCenter) < 55) {
      soundManager.playWeddingFanfare();
    }

    this.startShayiCircleAround(
      plazaCenter,
      `شایی ${groom.nameCkb} و ${bride.nameCkb} (مارەیی ${marayi} دینار)`,
      `${groom.nameEn} & ${bride.nameEn} Wedding Shayi (${marayi} IQD)`,
      groom.index,
      24
    );

    if (!this.titlePanMode) {
      this.showToast(
        `${groom.nameCkb} و ${bride.nameCkb} مارەییان بڕی (${marayi} دینار) و شایی دەکەن!`,
        `${groom.nameEn} & ${bride.nameEn} got married (${marayi} IQD Marayi) and started a Shayi!`,
        'good'
      );
    }
    return true;
  }

  private isTaxiControllingPlayer(): boolean {
    const p = this.taxiRide.phase;
    return p === 'boarding' || p === 'choosing_dest' || p === 'driving' || p === 'exiting';
  }

  triggerJump() {
    if (this.activeVehicle || this.vehicleTransition || this.isTaxiControllingPlayer()) {
      return;
    }
    if (this.isSitting) {
      this.isSitting = false;
    }
    if (this.isHiding && !this.hidingHouseId) {
      this.isHiding = false;
      this.stealthClearProgress = 0;
    }
    this.jumpBufferTimer = 0.14;
  }

  toggleSit() {
    if (this.activeVehicle || this.vehicleTransition || this.isTaxiControllingPlayer()) return;
    soundManager.playClick();
    if (!this.hidingHouseId) this.isHiding = false;
    if (this.isSitting) {
      this.isSitting = false;
      return;
    }
    // Check if near any park bench
    for (const spot of this.world.sitSpots) {
      const dx = this.playerPos.x - spot.x;
      const dz = this.playerPos.z - spot.z;
      if (dx * dx + dz * dz < 6.25) {
        this.playerPos.set(spot.x, 0.14, spot.z);
        this.playerYaw = spot.yaw;
        this.isSitting = true;
        return;
      }
    }
    this.isSitting = true;
  }

  toggleCameraMode() {
    this.cameraMode = this.cameraMode === 'third' ? 'first' : 'third';
    soundManager.playClick();
    this.showToast(
      this.cameraMode === 'first' ? 'کامێرای یەکەم کەس' : 'کامێرای سێیەم کەس',
      this.cameraMode === 'first' ? 'First Person View' : 'Third Person View',
      'info'
    );
  }

  triggerHorn() {
    if (this.activeVehicle) {
      soundManager.playHorn();
      for (const npc of this.npcs) {
        if (npc.pos.distanceTo(this.activeVehicle.pos) < 12) {
          npc.panicTimer = 1.6;
        }
      }
    }
  }

  private localToWorldOnVehicle(v: VehicleEntity, local: THREE.Vector3, out: THREE.Vector3) {
    const sinY = Math.sin(v.yaw);
    const cosY = Math.cos(v.yaw);
    out.set(
      v.pos.x + local.x * cosY + local.z * sinY,
      Math.max(0.14, v.pos.y + local.y),
      v.pos.z - local.x * sinY + local.z * cosY
    );
  }

  private cancelVehicleTransition() {
    if (!this.vehicleTransition) return;
    const v = this.vehicleTransition.vehicle;
    if (v.rig.driverDoorPivot) v.rig.driverDoorPivot.rotation.y = 0;
    v.rig.chassisGroup.rotation.z = 0;
    v.rig.chassisGroup.rotation.x = 0;
    v.occupantDriver = this.activeVehicle === v;
    v.rig.driverGroup.visible =
      this.activeVehicle === v && v.type !== 'motorcycle' && v.type !== 'hondairani';
    if (v.rig.motoRiderRig) {
      v.rig.motoRiderRig.root.visible = v.isAI && !v.occupantDriver;
    }
    this.playerRig.bodyGroup.position.set(0, 0, 0);
    this.playerRig.bodyGroup.rotation.set(0, 0, 0);
    this.playerRig.leftLeg.rotation.set(0, 0, 0);
    this.playerRig.rightLeg.rotation.set(0, 0, 0);
    this.playerRig.leftShin.rotation.set(0, 0, 0);
    this.playerRig.rightShin.rotation.set(0, 0, 0);
    this.playerRig.leftArm.rotation.set(0, 0, 0);
    this.playerRig.rightArm.rotation.set(0, 0, 0);
    this.playerRig.leftForearm.rotation.set(0, 0, 0);
    this.playerRig.rightForearm.rotation.set(0, 0, 0);
    this.playerRig.headGroup.rotation.set(0, 0, 0);
    this.vehicleTransition = null;
  }

  private forceExitVehicleImmediate() {
    this.cancelVehicleTransition();
    if (!this.activeVehicle) return;
    const v = this.activeVehicle;
    v.occupantDriver = false;
    v.rig.driverGroup.visible = false;
    if (v.rig.motoRiderRig) v.rig.motoRiderRig.root.visible = false;
    if (v.rig.driverDoorPivot) v.rig.driverDoorPivot.rotation.y = 0;
    this.activeVehicle = null;
    const sideX = -Math.cos(v.yaw) * 2.4;
    const sideZ = Math.sin(v.yaw) * 2.4;
    this.playerPos.set(v.pos.x + sideX, 0.14, v.pos.z + sideZ);
    this.playerVelY = 0;
    this.playerRig.root.visible = this.cameraMode === 'third';
    resetHumanoidPose(this.playerRig, this.playerYaw);
    soundManager.stopEngine();
  }

  private getVehicleDoorAndSeatOffsets(v: VehicleEntity) {
    if (v.type === 'motorcycle' || v.type === 'hondairani') {
      return {
        doorStepLocal: new THREE.Vector3(0.92, 0, -0.15),
        seatLocal: new THREE.Vector3(0, 0.12, 0),
        enterDuration: 0.64,
        exitDuration: 0.54,
      };
    }
    if (v.type === 'bus') {
      return {
        doorStepLocal: new THREE.Vector3(v.rig.halfWidth + 0.5, 0, 2.35),
        seatLocal: new THREE.Vector3(0.55, 0.35, 2.35),
        enterDuration: 0.78,
        exitDuration: 0.68,
      };
    }
    return {
      doorStepLocal: new THREE.Vector3(v.rig.halfWidth + 0.48, 0, -0.18),
      seatLocal: new THREE.Vector3(0.32, 0.16, -0.12),
      enterDuration: 0.76,
      exitDuration: 0.66,
    };
  }

  applyPhoneDialCode(rawCode: string): 'cash_1000' | 'cash_1000000' | 'cash_1000000000' | 'police' | 'ambulance' | 'unknown' {
    const normalizedText = rawCode
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
      .replace(/[يى]/g, 'ی')
      .replace(/ك/g, 'ک')
      .replace(/\s+/g, ' ')
      .trim();
    const compactText = normalizedText.replace(/\s+/g, '');

    if (compactText === 'بژیکوردستان') {
      this.cash += 1_000_000_000;
      soundManager.playCash();
      this.showToast(
        `بژی کوردستان! +1,000,000,000 دینار (١ ملیار دینار) درا بە تۆ!`,
        `Bijî Kurdistan! +1,000,000,000 IQD (1 Billion) added!`,
        'good'
      );
      this.pushHudState();
      return 'cash_1000000000';
    }

    if (compactText === 'لاوانپیاوە' || compactText === 'شێروان42') {
      this.cash += 1_000_000;
      soundManager.playCash();
      this.showToast(
        `کۆدی نهێنی چالاککرا! +1,000,000 دینار درا بە تۆ (${normalizedText})!`,
        `Secret code activated! +1,000,000 IQD added!`,
        'good'
      );
      this.pushHudState();
      return 'cash_1000000';
    }

    const clean = normalizedText.replace(/\D/g, '');
    if (clean === '10290') {
      this.cash = 1000;
      soundManager.playCash();
      this.showToast(
        'کۆدی نهێنی چالاککرا! پارەکەت بوو بە 1,000 دینار!',
        'Code activated! Your cash is now 1,000 IQD!',
        'good'
      );
      this.pushHudState();
      return 'cash_1000';
    }
    if (clean === '104') {
      return 'police';
    }
    if (clean === '122') {
      return 'ambulance';
    }
    return 'unknown';
  }

  // Phone Taxi Chauffeur Controls
  callTaxiFromPhone(): boolean {
    if (this.taxiRide.phase !== 'idle') {
      this.showToast('تاکسی پێشتر بەڕێوەیە بۆ لات!', 'Your Taxi is already on the way!', 'info');
      return true;
    }
    if (this.hidingHouseId) {
      this.exitOwnedHouse();
    }
    if (this.activeVehicle || this.vehicleTransition) {
      this.forceExitVehicleImmediate();
    }
    this.isSitting = false;
    this.isHiding = false;
    this.isDancingShayi = false;
    this.activeConsumable = null;
    this.activeBarberAnim = null;
    applyConsumableToRig(this.playerRig, null);
    this.playerRig.dastmalMesh.visible = false;
    this.playerRig.phoneMesh.visible = false;
    applyWeaponToRig(this.playerRig, this.activeGadget);

    // Spawn yellow AI taxi on a nearby city road ~28-36m away
    const roadGrid = [-120, -60, 0, 60, 120];
    let nearZ = 0;
    let bestZDist = 999;
    for (const r of roadGrid) {
      const d = Math.abs(this.playerPos.z - r);
      if (d < bestZDist) {
        bestZDist = d;
        nearZ = r;
      }
    }
    const dirSide = this.playerPos.x >= 0 ? -1 : 1;
    const sx = THREE.MathUtils.clamp(this.playerPos.x + dirSide * 30, -134, 134);
    const sz = THREE.MathUtils.clamp(nearZ + 2.6, -134, 134);
    const spawnYaw = Math.atan2(this.playerPos.x - sx, this.playerPos.z - sz);

    const cab = this.spawnVehicle('sedan', '#facc15', sx, sz, spawnYaw, false);
    if (cab.rig.taxiSignGroup) cab.rig.taxiSignGroup.visible = true;
    cab.rig.driverGroup.visible = true;
    cab.rig.driverHeadMat.color.set('#e0ac69');
    cab.rig.driverShirtMat.color.set('#0f172a');
    if (cab.rig.driverBeardMesh) cab.rig.driverBeardMesh.visible = true;
    cab.occupantDriver = true;

    this.taxiRide.vehicle = cab;
    this.taxiRide.phase = 'approaching';
    this.taxiRide.approachElapsed = 0;
    this.taxiRide.animElapsed = 0;
    this.taxiRide.destLabelCkb = null;
    this.taxiRide.destLabelEn = null;
    this.taxiRide.steerHintTimer = 0;
    this.taxiRide.doorStepLocal.set(-cab.rig.halfWidth - 0.52, 0, -0.14);
    this.taxiRide.seatLocal.set(-0.34, 0.16, -0.12);

    soundManager.playPhoneRing();
    soundManager.playHorn();
    this.showToast(
      'تەلەفۆن بۆ کاک هێمن (تاکسی) کرا! وا دێتە لات',
      'Taxi called! Kak Hemn is driving to pick you up',
      'good'
    );
    this.pushHudState();
    return true;
  }

  setTaxiDestination(x: number, z: number, labelCkb: string, labelEn: string) {
    if (this.taxiRide.phase !== 'choosing_dest' && this.taxiRide.phase !== 'driving') return;
    this.taxiRide.destX = THREE.MathUtils.clamp(x, -142, 142);
    this.taxiRide.destZ = THREE.MathUtils.clamp(z, -142, 142);
    this.taxiRide.destLabelCkb = labelCkb;
    this.taxiRide.destLabelEn = labelEn;
    this.taxiRide.phase = 'driving';
    this.setCustomWaypoint(this.taxiRide.destX, this.taxiRide.destZ);
    this.setPaused(false);
    soundManager.playHorn();
    this.showToast(
      `فەرموو بەرەو ${labelCkb} دەڕۆین!`,
      `Heading to ${labelEn}!`,
      'good'
    );
    this.pushHudState();
  }

  exitTaxiRide() {
    const tr = this.taxiRide;
    const cab = tr.vehicle;
    if (tr.phase === 'idle' || !cab) return;

    if (tr.phase === 'approaching' || tr.phase === 'boarding') {
      if (cab.rig.passengerDoorPivot) cab.rig.passengerDoorPivot.rotation.y = 0;
      cab.rig.chassisGroup.rotation.z = 0;
      cab.isAI = true;
      cab.speed = 6;
      cab.aiPauseTimer = 1.2;
      tr.phase = 'idle';
      tr.vehicle = null;
      this.playerRig.bodyGroup.position.set(0, 0, 0);
      this.playerRig.bodyGroup.rotation.set(0, 0, 0);
      this.playerRig.leftLeg.rotation.x = 0;
      this.playerRig.rightLeg.rotation.x = 0;
      this.playerRig.leftShin.rotation.x = 0;
      this.playerRig.rightShin.rotation.x = 0;
      this.playerRig.leftArm.rotation.x = 0;
      this.playerRig.rightArm.rotation.x = 0;
      this.playerRig.leftForearm.rotation.x = 0;
      this.playerRig.rightForearm.rotation.x = 0;
      this.playerPos.y = this.groundHeightAt(this.playerPos.x, this.playerPos.z);
      this.playerRig.root.position.copy(this.playerPos);
      this.playerRig.root.visible = this.cameraMode === 'third';
      soundManager.stopEngine();
      this.showToast('تاکسی هەڵوەشایەوە', 'Taxi ride cancelled', 'info');
      this.pushHudState();
      return;
    }

    if (tr.phase === 'choosing_dest' || tr.phase === 'driving') {
      this.setPaused(false);
      cab.speed = 0;
      tr.phase = 'exiting';
      tr.animElapsed = 0;
      this.clearCustomWaypoint();
      soundManager.playClick();
      this.pushHudState();
    }
  }

  private stepTaxiVehicleMove(
    cab: VehicleEntity,
    goalX: number,
    goalZ: number,
    desiredDistStop: number,
    maxCruiseSpeed: number,
    dt: number
  ): number {
    const roadGrid = [-120, -60, 0, 60, 120];
    const directDx = goalX - cab.pos.x;
    const directDz = goalZ - cab.pos.z;
    const directDist = Math.hypot(directDx, directDz);

    // Smart street-grid waypoint selection for long city drives
    let wpX = goalX;
    let wpZ = goalZ;
    if (directDist > 26 && Math.abs(directDx) > 15 && Math.abs(directDz) > 15) {
      let bestTurnX = roadGrid[0];
      let bestTurnXDist = 999;
      let bestTurnZ = roadGrid[0];
      let bestTurnZDist = 999;
      for (const r of roadGrid) {
        const dx = Math.abs(goalX - r);
        if (dx < bestTurnXDist) {
          bestTurnXDist = dx;
          bestTurnX = r;
        }
        const dz = Math.abs(cab.pos.z - r);
        if (dz < bestTurnZDist) {
          bestTurnZDist = dz;
          bestTurnZ = r;
        }
      }
      if (Math.abs(cab.pos.x - bestTurnX) > 7.5) {
        wpX = bestTurnX;
        wpZ = bestTurnZ;
      } else {
        wpX = bestTurnX;
        wpZ = goalZ;
      }
    }

    const toWpX = wpX - cab.pos.x;
    const toWpZ = wpZ - cab.pos.z;
    const targetYaw = Math.atan2(toWpX, toWpZ);
    let diff = targetYaw - cab.yaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;

    const absDiff = Math.abs(diff);
    const turnSpeed = absDiff > 0.6 ? 2.8 : 2.1;
    cab.yaw += THREE.MathUtils.clamp(diff, -turnSpeed * dt, turnSpeed * dt);
    cab.steerAngle = THREE.MathUtils.damp(cab.steerAngle, THREE.MathUtils.clamp(diff * 0.7, -0.42, 0.42), 10, dt);

    let targetSpeed = 0;
    if (directDist > desiredDistStop) {
      const slowApproach = THREE.MathUtils.clamp((directDist - desiredDistStop) / 14, 0.28, 1);
      const cornerFactor = absDiff > 0.55 ? 0.52 : 1;
      targetSpeed = maxCruiseSpeed * slowApproach * cornerFactor;
    }
    cab.speed = THREE.MathUtils.damp(cab.speed, targetSpeed, directDist <= desiredDistStop ? 7 : 3.4, dt);

    const prevX = cab.pos.x;
    const prevZ = cab.pos.z;
    cab.pos.x += Math.sin(cab.yaw) * cab.speed * dt;
    cab.pos.z += Math.cos(cab.yaw) * cab.speed * dt;
    this.resolveCollisions(cab.pos, Math.max(cab.rig.halfWidth, 1.15));

    // Gentle nudge past building corners if blocked
    if (Math.hypot(cab.pos.x - prevX, cab.pos.z - prevZ) < cab.speed * dt * 0.25 && cab.speed > 2) {
      cab.yaw += 1.45 * dt;
    }

    const floorY = this.groundHeightAt(cab.pos.x, cab.pos.z);
    cab.pos.y = floorY - 0.08;
    cab.rig.root.position.copy(cab.pos);
    cab.rig.root.rotation.y = cab.yaw;
    cab.rig.chassisGroup.rotation.z = THREE.MathUtils.clamp(-diff * 0.06, -0.05, 0.05);
    for (const p of cab.rig.frontSteerPivots) p.rotation.y = cab.steerAngle;
    for (const w of cab.rig.wheels) w.rotation.x += cab.speed * dt * 2.2;

    const isNight = this.settings.timeOfDay < 6 || this.settings.timeOfDay > 18.5;
    cab.rig.headlightMat.emissiveIntensity = isNight ? 1.85 : 0.42;
    cab.rig.taillightMat.emissiveIntensity = targetSpeed < cab.speed - 1.2 || cab.speed < 0.4 ? 1.5 : 0.38;
    return directDist;
  }

  private applySeatedPassengerPose(cab: VehicleEntity, tr: typeof this.taxiRide, headBob = 0) {
    this.localToWorldOnVehicle(cab, tr.seatLocal, _v2);
    this.playerPos.copy(_v2);
    this.playerYaw = cab.yaw;
    this.playerRig.root.position.copy(_v2);
    this.playerRig.root.rotation.y = cab.yaw;
    this.playerRig.root.visible = this.cameraMode === 'third';
    this.playerShadowMesh.visible = false;

    this.playerRig.bodyGroup.position.set(0, -0.36, 0);
    this.playerRig.bodyGroup.rotation.set(0, 0, 0);
    this.playerRig.headGroup.rotation.set(headBob * 0.4, Math.sin(headBob * 0.5) * 0.14, 0);
    this.playerRig.leftLeg.rotation.x = -Math.PI * 0.46;
    this.playerRig.rightLeg.rotation.x = -Math.PI * 0.46;
    this.playerRig.leftShin.rotation.x = 1.22;
    this.playerRig.rightShin.rotation.x = 1.22;
    this.playerRig.leftArm.rotation.set(-0.42, 0, 0.08);
    this.playerRig.rightArm.rotation.set(-0.42, 0, -0.08);
    this.playerRig.leftForearm.rotation.x = -0.45;
    this.playerRig.rightForearm.rotation.x = -0.45;
  }

  private updateTaxiSystem(dt: number, elapsedSec: number) {
    const tr = this.taxiRide;
    const cab = tr.vehicle;
    if (!cab || tr.phase === 'idle') return;

    cab.rig.driverGroup.visible = true;
    if (cab.rig.taxiSignGroup) cab.rig.taxiSignGroup.visible = true;

    if (tr.phase === 'approaching') {
      tr.approachElapsed += dt;
      // Aim slightly left of player so the right passenger door lines up smoothly beside the player!
      const dist = this.stepTaxiVehicleMove(cab, this.playerPos.x, this.playerPos.z, 3.9, 13.5, dt);
      if (dist <= 4.7 || tr.approachElapsed > 13.5) {
        if (tr.approachElapsed > 13.5 && dist > 6) {
          cab.pos.set(
            THREE.MathUtils.clamp(this.playerPos.x + 3.2, -138, 138),
            this.groundHeightAt(this.playerPos.x + 3.2, this.playerPos.z) - 0.08,
            this.playerPos.z
          );
          cab.yaw = 0;
          cab.rig.root.position.copy(cab.pos);
          cab.rig.root.rotation.y = cab.yaw;
        }
        cab.speed = 0;
        tr.phase = 'boarding';
        tr.animElapsed = 0;
        tr.walkStartPos.copy(this.playerPos);
        tr.walkStartYaw = this.playerYaw;
        soundManager.playHorn();
      }
      return;
    }

    if (tr.phase === 'boarding') {
      const duration = 1.35;
      tr.animElapsed += dt;
      const t = Math.min(1, tr.animElapsed / duration);

      this.localToWorldOnVehicle(cab, tr.doorStepLocal, _v1);
      this.localToWorldOnVehicle(cab, tr.seatLocal, _v2);

      const pApproach = smoothstep01(0.0, 0.36, t);
      const pDoorOpen = smoothstep01(0.08, 0.36, t);
      const pClimb = smoothstep01(0.36, 0.80, t);
      const pDoorClose = smoothstep01(0.76, 0.98, t);
      const doorAngle = (pDoorOpen - pDoorClose) * 1.15;

      // Positive angle swings RIGHT-front (-X) passenger door outward
      if (cab.rig.passengerDoorPivot) {
        cab.rig.passengerDoorPivot.rotation.y = doorAngle;
      }
      if (t >= 0.10 && tr.animElapsed - dt < 0.10 * duration) soundManager.playClick();
      if (t >= 0.88 && tr.animElapsed - dt < 0.88 * duration) soundManager.playClick();

      const faceDoorYaw = cab.yaw + Math.PI * 0.5;
      if (t < 0.36) {
        this.playerPos.lerpVectors(tr.walkStartPos, _v1, pApproach);
        this.playerPos.y = this.groundHeightAt(this.playerPos.x, this.playerPos.z);
        this.playerYaw = lerpAngleRadians(tr.walkStartYaw, faceDoorYaw, pApproach);

        const stride = Math.sin(pApproach * Math.PI * 2.2) * 0.46;
        this.playerRig.bodyGroup.position.set(0, Math.abs(stride) * 0.045, 0);
        this.playerRig.leftLeg.rotation.x = stride;
        this.playerRig.rightLeg.rotation.x = -stride;
        this.playerRig.leftShin.rotation.x = Math.max(0.06, Math.cos(pApproach * Math.PI * 2.2) * 0.44);
        this.playerRig.rightShin.rotation.x = Math.max(0.06, -Math.cos(pApproach * Math.PI * 2.2) * 0.44);
        this.playerRig.leftArm.rotation.set(-stride * 0.72, 0, 0);
        this.playerRig.rightArm.rotation.set(THREE.MathUtils.lerp(stride * 0.72, -1.08, smoothstep01(0.12, 0.36, t)), 0, 0);
        this.playerRig.leftForearm.rotation.x = -0.22;
        this.playerRig.rightForearm.rotation.x = -0.28;
      } else {
        this.playerPos.lerpVectors(_v1, _v2, pClimb);
        this.playerPos.y += Math.sin(pClimb * Math.PI) * 0.22;
        this.playerYaw = lerpAngleRadians(faceDoorYaw, cab.yaw, pClimb);

        this.playerRig.bodyGroup.position.set(0, -0.36 * pClimb, 0);
        this.playerRig.leftLeg.rotation.x = -Math.PI * 0.46 * pClimb;
        this.playerRig.rightLeg.rotation.x = -Math.PI * 0.43 * pClimb;
        this.playerRig.leftShin.rotation.x = 1.22 * pClimb;
        this.playerRig.rightShin.rotation.x = 1.22 * pClimb;
        this.playerRig.leftArm.rotation.set(-0.46 * pClimb, 0, 0.08 * pClimb);
        this.playerRig.rightArm.rotation.set(THREE.MathUtils.lerp(-1.02, -0.44, pClimb), 0, -0.08 * pClimb);
        this.playerRig.leftForearm.rotation.x = -0.4 * pClimb;
        this.playerRig.rightForearm.rotation.x = -0.45 * pClimb;
        const dip = Math.sin(smoothstep01(0.45, 0.94, t) * Math.PI);
        cab.rig.chassisGroup.rotation.z = dip * 0.042;
      }

      this.playerRig.root.position.copy(this.playerPos);
      this.playerRig.root.rotation.y = this.playerYaw;
      this.playerRig.root.visible = this.cameraMode === 'third';
      this.playerShadowMesh.visible = this.playerRig.root.visible && t < 0.72;
      this.playerShadowMesh.position.set(
        this.playerPos.x,
        this.groundHeightAt(this.playerPos.x, this.playerPos.z) + 0.02,
        this.playerPos.z
      );

      if (t >= 1) {
        if (cab.rig.passengerDoorPivot) cab.rig.passengerDoorPivot.rotation.y = 0;
        cab.rig.chassisGroup.rotation.z = 0;
        tr.phase = 'choosing_dest';
        this.applySeatedPassengerPose(cab, tr, 0);
        this.pushHudState();
      }
      return;
    }

    if (tr.phase === 'choosing_dest') {
      cab.speed = 0;
      cab.rig.taillightMat.emissiveIntensity = 1.25;
      this.applySeatedPassengerPose(cab, tr, Math.sin(elapsedSec * 1.4) * 0.18);
      soundManager.stopEngine();
      return;
    }

    if (tr.phase === 'driving') {
      const dist = this.stepTaxiVehicleMove(cab, tr.destX, tr.destZ, 5.5, 16.8, dt);
      this.applySeatedPassengerPose(cab, tr, Math.sin(elapsedSec * 2.2) * 0.08);
      soundManager.updateEngine(true, cab.speed / 24, false);

      if (dist <= 6.2 && cab.speed < 2.2) {
        cab.speed = 0;
        this.clearCustomWaypoint();
        const paid = Math.min(this.cash, tr.fare);
        this.cash -= paid;
        soundManager.playCash();
        this.showToast(
          `گەیشتینە ${tr.destLabelCkb ?? 'شوێنەکە'}! کرێی تاکسی -${paid} دینار`,
          `Arrived at ${tr.destLabelEn ?? 'Destination'}! Fare -${paid} IQD`,
          'good'
        );
        tr.phase = 'exiting';
        tr.animElapsed = 0;
        soundManager.stopEngine();
        this.pushHudState();
      }
      return;
    }

    if (tr.phase === 'exiting') {
      const duration = 1.05;
      tr.animElapsed += dt;
      const t = Math.min(1, tr.animElapsed / duration);

      this.localToWorldOnVehicle(cab, tr.doorStepLocal, _v1);
      this.resolveCollisions(_v1, 0.46);
      this.localToWorldOnVehicle(cab, tr.seatLocal, _v2);

      const pDoorOpen = smoothstep01(0.0, 0.28, t);
      const pStepOut = smoothstep01(0.24, 0.74, t);
      const pDoorClose = smoothstep01(0.72, 0.98, t);
      const doorAngle = (pDoorOpen - pDoorClose) * 1.15;

      if (cab.rig.passengerDoorPivot) {
        cab.rig.passengerDoorPivot.rotation.y = doorAngle;
      }
      if (t >= 0.06 && tr.animElapsed - dt < 0.06 * duration) soundManager.playClick();
      if (t >= 0.88 && tr.animElapsed - dt < 0.88 * duration) soundManager.playClick();

      this.playerPos.lerpVectors(_v2, _v1, pStepOut);
      this.playerPos.y += Math.sin(pStepOut * Math.PI) * 0.2;
      const exitYaw = cab.yaw - Math.PI * 0.35;
      this.playerYaw = lerpAngleRadians(cab.yaw, exitYaw, pStepOut);

      this.playerRig.bodyGroup.position.set(0, -0.34 * (1 - pStepOut), 0);
      const stepWave = Math.sin(pStepOut * Math.PI) * 0.38;
      this.playerRig.leftLeg.rotation.x = -Math.PI * 0.42 * (1 - pStepOut) + stepWave;
      this.playerRig.rightLeg.rotation.x = -Math.PI * 0.42 * (1 - pStepOut) - stepWave;
      this.playerRig.leftShin.rotation.x = 1.15 * (1 - pStepOut);
      this.playerRig.rightShin.rotation.x = 1.15 * (1 - pStepOut);
      this.playerRig.leftArm.rotation.set(-0.42 * (1 - pStepOut) - stepWave * 0.55, 0, 0);
      this.playerRig.rightArm.rotation.set(-0.42 * (1 - pStepOut) + stepWave * 0.55, 0, 0);
      this.playerRig.leftForearm.rotation.x = -0.35 * (1 - pStepOut);
      this.playerRig.rightForearm.rotation.x = -0.35 * (1 - pStepOut);
      cab.rig.chassisGroup.rotation.z = Math.sin(pStepOut * Math.PI) * -0.032;

      this.playerRig.root.position.copy(this.playerPos);
      this.playerRig.root.rotation.y = this.playerYaw;
      this.playerRig.root.visible = this.cameraMode === 'third';
      this.playerShadowMesh.visible = this.playerRig.root.visible && t > 0.3;
      this.playerShadowMesh.position.set(
        this.playerPos.x,
        this.groundHeightAt(this.playerPos.x, this.playerPos.z) + 0.02,
        this.playerPos.z
      );

      if (t >= 1) {
        if (cab.rig.passengerDoorPivot) cab.rig.passengerDoorPivot.rotation.y = 0;
        cab.rig.chassisGroup.rotation.z = 0;
        this.playerPos.copy(_v1);
        this.playerPos.y = this.groundHeightAt(this.playerPos.x, this.playerPos.z);
        this.playerVelY = 0;
        this.isGrounded = true;
        this.playerRig.bodyGroup.position.set(0, 0, 0);
        this.playerRig.bodyGroup.rotation.set(0, 0, 0);
        this.playerRig.headGroup.rotation.set(0, 0, 0);
        this.playerRig.leftLeg.rotation.x = 0;
        this.playerRig.rightLeg.rotation.x = 0;
        this.playerRig.leftShin.rotation.x = 0;
        this.playerRig.rightShin.rotation.x = 0;
        this.playerRig.leftArm.rotation.set(0, 0, 0);
        this.playerRig.rightArm.rotation.set(0, 0, 0);
        this.playerRig.leftForearm.rotation.x = 0;
        this.playerRig.rightForearm.rotation.x = 0;
        this.playerRig.root.position.copy(this.playerPos);
        this.playerRig.root.visible = this.cameraMode === 'third';
        cab.isAI = true;
        cab.speed = 6;
        cab.aiPauseTimer = 1.5;
        tr.phase = 'idle';
        tr.vehicle = null;
        tr.destLabelCkb = null;
        tr.destLabelEn = null;
        this.pushHudState();
      }
    }
  }

  triggerVehicleToggle() {
    if (this.taxiRide.phase === 'choosing_dest' || this.taxiRide.phase === 'driving') {
      this.exitTaxiRide();
      return;
    }
    if (this.taxiRide.phase !== 'idle') return;
    if (this.vehicleTransition || this.hidingHouseId || this.playerDownTimer > 0) return;

    if (this.activeVehicle) {
      const v = this.activeVehicle;
      const { doorStepLocal, seatLocal, exitDuration } = this.getVehicleDoorAndSeatOffsets(v);
      this.activeVehicle = null;
      v.occupantDriver = false;
      soundManager.stopEngine();
      this.vehicleTransition = {
        mode: 'exit',
        vehicle: v,
        elapsed: 0,
        duration: exitDuration,
        startPos: this.playerPos.clone(),
        startYaw: v.yaw,
        doorStepLocal,
        seatLocal,
        doorOpenedSoundPlayed: false,
        doorClosedSoundPlayed: false,
      };
      return;
    }

    // Find closest vehicle within 5.2m
    let closest: VehicleEntity | null = null;
    let bestDist = 5.2;
    for (const v of this.vehicles) {
      if (v === this.taxiRide.vehicle || this.isVehicleAmbulanceUnit(v)) continue;
      const d = v.pos.distanceTo(this.playerPos);
      if (d < bestDist) {
        bestDist = d;
        closest = v;
      }
    }
    if (closest) {
      const isMoto = closest.type === 'motorcycle' || closest.type === 'hondairani';
      const wasOccupiedByAi = closest.isAI && !isMoto;
      const stolenSkin = '#' + closest.rig.driverHeadMat.color.getHexString();
      const stolenShirt = '#' + closest.rig.driverShirtMat.color.getHexString();
      const stolenHair = closest.rig.driverHairMat
        ? '#' + closest.rig.driverHairMat.color.getHexString()
        : '#1f2937';
      const stolenHasBeard = Boolean(closest.rig.driverBeardMesh?.visible);
      const stolenIsPolice = closest.isPolice;

      this.isSitting = false;
      this.isHiding = false;
      closest.isAI = false;
      closest.speed = Math.abs(closest.speed) > 1 ? closest.speed * 0.2 : 0;
      closest.rig.driverHeadMat.color.set(this.customization.skinColor);
      closest.rig.driverShirtMat.color.set(this.customization.shirtColor);
      closest.rig.driverGroup.visible = false;
      if (closest.rig.motoRiderRig) closest.rig.motoRiderRig.root.visible = false;

      let carjack: VehicleTransitionState['carjack'] | undefined;
      if (wasOccupiedByAi) {
        const jackRig = buildHumanoidModel(
          {
            outfitStyle: stolenIsPolice ? 'casual' : 'kurdish',
            shirtColor: stolenIsPolice ? '#1e3a8a' : stolenShirt,
            pantsColor: stolenIsPolice ? '#0f172a' : '#1e293b',
            sashColor: '#dc2626',
            skinColor: stolenSkin,
            hairColor: stolenHair,
            hatStyle: stolenIsPolice ? 'cap' : 'none',
            hatColor: '#172554',
            glasses: false,
          },
          { shadow: true, hasBeard: stolenHasBeard }
        );
        jackRig.root.visible = false;
        this.scene.add(jackRig.root);
        carjack = { rig: jackRig, isPolice: stolenIsPolice, thrown: false };
      }

      const { doorStepLocal, seatLocal, enterDuration } = this.getVehicleDoorAndSeatOffsets(closest);
      this.vehicleTransition = {
        mode: 'enter',
        vehicle: closest,
        elapsed: 0,
        duration: wasOccupiedByAi ? 1.18 : enterDuration,
        startPos: this.playerPos.clone(),
        startYaw: this.playerYaw,
        doorStepLocal,
        seatLocal,
        doorOpenedSoundPlayed: false,
        doorClosedSoundPlayed: false,
        carjack,
      };
    }
  }

  collectGirlPhoneNumber(npcIndex: number): GirlPhoneContact | null {
    const npc = this.npcs[npcIndex];
    if (!npc || npc.variant !== 'woman') return null;
    const phoneNumber = npc.phoneNumber ?? `0770-${310 + npc.index * 7}-${4210 + npc.index * 13}`;
    npc.phoneNumber = phoneNumber;

    let contact = this.girlContacts.find((c) => c.npcIndex === npc.index);
    if (!contact) {
      contact = {
        npcIndex: npc.index,
        nameCkb: npc.nameCkb,
        nameEn: npc.nameEn,
        roleCkb: npc.roleCkb,
        roleEn: npc.roleEn,
        phoneNumber,
        cityId: this.cityId,
        shirtColor: npc.shirtColor,
        skinColor: npc.skinColor,
        hatColor: npc.hatColor,
        hairColor: npc.hairColor,
        isMarriedToPlayer: npc.marriedToPlayer,
        isPregnant: npc.isPregnant,
      };
      this.girlContacts.push(contact);
    } else {
      contact.nameCkb = npc.nameCkb;
      contact.nameEn = npc.nameEn;
      contact.cityId = this.cityId;
      contact.isMarriedToPlayer = npc.marriedToPlayer;
      contact.isPregnant = npc.isPregnant;
    }

    soundManager.playRomanticChime();
    this.showToast(
      `ژمارەی ${npc.nameCkb} (${phoneNumber}) لە مۆبایلەکەت پاشەکەوت کرا!`,
      `Saved ${npc.nameEn}'s phone number (${phoneNumber})!`,
      'good'
    );
    this.pushHudState();
    return { ...contact };
  }

  openNpcChat(npcIndex: number) {
    const npc = this.npcs[npcIndex];
    if (!npc || npc.insideHouseTimer > 0 || npc.injuredPhase) return;
    soundManager.playClick();
    const partner = npc.marriedToNpcIndex !== null ? this.npcs[npc.marriedToNpcIndex] : null;
    const hasPhoneNumber = this.girlContacts.some((c) => c.npcIndex === npc.index);
    const isPlayerSpouse = this.playerSpouse?.npcIndex === npc.index;
    this.callbacks.onNpcConfrontation({
      npcIndex: npc.index,
      mode: 'chat',
      variant: npc.variant,
      npcNameCkb: npc.nameCkb,
      npcNameEn: npc.nameEn,
      roleCkb: npc.roleCkb,
      roleEn: npc.roleEn,
      isPlayingSoccer: npc.soccerPitchId !== null,
      shirtColor: npc.shirtColor,
      skinColor: npc.skinColor,
      hatColor: npc.hatColor,
      hairColor: npc.hairColor,
      isMarriedToPlayer: npc.marriedToPlayer,
      marriedToNameCkb: partner ? partner.nameCkb : null,
      marriedToNameEn: partner ? partner.nameEn : null,
      marayiAmount: npc.marayiAmount,
      affection: npc.affection,
      phoneNumber: npc.phoneNumber ?? undefined,
      hasPhoneNumber,
      isPregnant: npc.isPregnant,
      pregnancyDays: isPlayerSpouse ? this.playerSpouse?.pregnancyDays : undefined,
      laborReady: isPlayerSpouse ? this.playerSpouse?.laborReady : undefined,
      spouseFollowMode: isPlayerSpouse ? this.spouseFollowMode : undefined,
      childFollowMode: isPlayerSpouse ? this.childFollowMode : undefined,
    });
  }

  private triggerHitNpc(npc: NpcEntity, push: THREE.Vector3) {
    npc.vel.copy(push);
    npc.targetHouseDoor = null;
    if (npc.isPolice) {
      npc.panicTimer = 5;
      this.addWanted(1);
      return;
    }

    if (this.npcChatCooldown <= 0 && npc.chatCooldown <= 0) {
      this.npcChatCooldown = 2.0;
      npc.chatCooldown = 6.0;
      const partner = npc.marriedToNpcIndex !== null ? this.npcs[npc.marriedToNpcIndex] : null;
      this.callbacks.onNpcConfrontation({
        npcIndex: npc.index,
        mode: 'confrontation',
        variant: npc.variant,
        npcNameCkb: npc.nameCkb,
        npcNameEn: npc.nameEn,
        roleCkb: npc.roleCkb,
        roleEn: npc.roleEn,
        isPlayingSoccer: npc.soccerPitchId !== null,
        shirtColor: npc.shirtColor,
        skinColor: npc.skinColor,
        hatColor: npc.hatColor,
        hairColor: npc.hairColor,
        isMarriedToPlayer: npc.marriedToPlayer,
        marriedToNameCkb: partner ? partner.nameCkb : null,
        marriedToNameEn: partner ? partner.nameEn : null,
        marayiAmount: npc.marayiAmount,
      });
    } else {
      npc.panicTimer = 4;
    }
  }

  resolveNpcConfrontation(npcIndex: number, choice: 'apologize' | 'police') {
    const npc = this.npcs[npcIndex];
    if (choice === 'apologize') {
      if (npc) {
        npc.panicTimer = 0;
        npc.vel.set(0, 0, 0);
      }
      soundManager.playClick();
      this.showToast('کێشە نییە، لێت خۆش بووم! ئاگاداربە', 'NPC forgave you! No police called', 'good');
    } else {
      if (npc) {
        npc.panicTimer = 6;
      }
      this.addWanted(1);
      soundManager.playBounce();
      this.showToast('بە پۆلیسی وت! پۆلیس بەدواتەوەیە!', 'They called the cops! Police are chasing you!', 'warn');
    }
  }

  triggerPunch() {
    if (this.activeVehicle || this.vehicleTransition || this.isTaxiControllingPlayer()) return;
    this.isSitting = false;
    this.punchAnimTimer = 0.28;
    soundManager.playBounce();

    const forwardX = Math.sin(this.playerYaw);
    const forwardZ = Math.cos(this.playerYaw);
    let hitNpc: NpcEntity | null = null;
    const hitPush = new THREE.Vector3();

    for (const npc of this.npcs) {
      if (npc.insideHouseTimer > 0) continue;
      const dist = npc.pos.distanceTo(this.playerPos);
      if (dist < 2.8) {
        const toNpcX = npc.pos.x - this.playerPos.x;
        const toNpcZ = npc.pos.z - this.playerPos.z;
        const dot = toNpcX * forwardX + toNpcZ * forwardZ;
        if (dot > -0.3 || dist < 1.5) {
          hitPush.copy(npc.pos).sub(this.playerPos).setY(0).normalize().multiplyScalar(12);
          hitNpc = npc;
          break;
        }
      }
    }
    if (hitNpc) {
      this.hitstopTimer = 0.04;
      this.shakeIntensity = 0.22;
      this.triggerHitNpc(hitNpc, hitPush);
    }
  }

  triggerUseAction() {
    if (this.vehicleTransition || this.isTaxiControllingPlayer() || this.sleepEvent) return;
    if (this.hidingHouseId) {
      if (Math.hypot(this.playerPos.x - HOUSE_INTERIOR.exitX, this.playerPos.z - HOUSE_INTERIOR.exitZ) < 1.8) {
        this.exitOwnedHouse();
        return;
      }
      const bedDist = Math.hypot(
        this.playerPos.x - (HOUSE_INTERIOR.x + 3.4),
        this.playerPos.z - (HOUSE_INTERIOR.z - 2.6)
      );
      if (bedDist < 2.6) {
        this.restInHouse();
        return;
      }
      if (this.playerSpouse) {
        const spouseNpc = this.npcs[this.playerSpouse.npcIndex];
        if (spouseNpc && spouseNpc.pos.distanceTo(this.playerPos) < 3.6) {
          this.openNpcChat(spouseNpc.index);
          return;
        }
      }
      for (const s of this.world.sitSpots) {
        if (Math.hypot(this.playerPos.x - s.x, this.playerPos.z - s.z) < 2.1) {
          this.toggleSit();
          return;
        }
      }
      this.exitOwnedHouse();
      return;
    }
    if (this.activeVehicle) {
      this.triggerHorn();
      return;
    }

    // 1. Check nearby shop, house, hideout, or mission trigger first
    for (const shop of this.world.shops) {
      const dx = this.playerPos.x - shop.x;
      const dz = this.playerPos.z - shop.z;
      if (dx * dx + dz * dz < shop.radius * shop.radius) {
        soundManager.playClick();
        this.callbacks.onOpenShop(shop.type);
        return;
      }
    }

    for (const atm of this.world.atms) {
      const dx = this.playerPos.x - atm.x;
      const dz = this.playerPos.z - atm.z;
      if (dx * dx + dz * dz < atm.radius * atm.radius) {
        soundManager.playClick();
        this.callbacks.onOpenShop('atm');
        return;
      }
    }

    for (const house of this.world.houses) {
      const dx = this.playerPos.x - house.x;
      const dz = this.playerPos.z - house.z;
      if (dx * dx + dz * dz < house.radius * house.radius) {
        soundManager.playClick();
        if (this.ownedHouses.includes(house.id)) {
          this.enterOwnedHouse(house.id);
        } else {
          this.callbacks.onOpenHouse(house.id);
        }
        return;
      }
    }

    if (this.isPlayerInHideSpot() && this.wantedStars > 0 && !this.isHiding) {
      this.toggleHide();
      return;
    }

    if (!this.activeMission) {
      for (const m of this.world.missions) {
        const dx = this.playerPos.x - m.x;
        const dz = this.playerPos.z - m.z;
        if (dx * dx + dz * dz < 9) {
          soundManager.playClick();
          this.callbacks.onRequestMissionBriefing(m.type);
          return;
        }
      }
    }

    // Check nearby NPC for AI Chat when holding Hand
    if (this.activeGadget === 'hand') {
      const closestNpc = this.findClosestVisibleNpc(3.8);
      if (closestNpc) {
        this.openNpcChat(closestNpc.index);
        return;
      }
    }

    // 2. Weapon / Gadget action!
    this.isHiding = false;
    if (this.activeGadget === 'pistol' || this.activeGadget === 'smg' || this.activeGadget === 'shotgun') {
      this.fireGun(this.activeGadget);
    } else if (this.activeGadget === 'basketball' || this.playerPos.distanceTo(this.world.hoopPos) < 16) {
      this.shootBasketball();
    } else if (this.activeGadget === 'blaster') {
      this.fireToyBlaster();
    } else if (this.activeGadget === 'boost') {
      this.playerVelY = 12.5;
      this.isGrounded = false;
      soundManager.playJump();
    } else {
      this.triggerPunch();
    }
  }

  private fireGun(kind: 'pistol' | 'smg' | 'shotgun') {
    this.punchAnimTimer = 0.16;
    soundManager.playBlaster();
    this.shakeIntensity = kind === 'shotgun' ? 0.25 : 0.1;

    const pellets = kind === 'shotgun' ? 5 : kind === 'smg' ? 2 : 1;
    const baseDir = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.camYaw).normalize();
    this.playerYaw = Math.atan2(baseDir.x, baseDir.z);

    for (let i = 0; i < pellets; i++) {
      const dir = baseDir.clone();
      if (pellets > 1) {
        dir.x += (Math.random() - 0.5) * (kind === 'shotgun' ? 0.28 : 0.08);
        dir.y += (Math.random() - 0.5) * 0.06;
        dir.z += (Math.random() - 0.5) * (kind === 'shotgun' ? 0.28 : 0.08);
        dir.normalize();
      }
      const bulletMesh = new THREE.Mesh(
        new THREE.SphereGeometry(kind === 'shotgun' ? 0.12 : 0.1, 8, 8),
        new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#f59e0b', emissiveIntensity: 1.2 })
      );
      const start = this.playerPos.clone().add(new THREE.Vector3(0, 1.38, 0)).addScaledVector(dir, 0.9 + i * 0.25);
      bulletMesh.position.copy(start);
      this.scene.add(bulletMesh);
      this.projectiles.push({
        mesh: bulletMesh,
        pos: start,
        vel: dir.multiplyScalar(44),
        life: 1.4,
        isBasketball: false,
        scored: false,
      });
    }
  }

  setCustomWaypoint(x: number, z: number) {
    this.customWaypoint = { x, z };
    if (!this.customPinMesh) {
      const g = new THREE.Group();
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.6, 2.2, 24),
        new THREE.MeshBasicMaterial({ color: '#38bdf8', side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 1.1, 16, 12, 1, true),
        new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })
      );
      beam.position.y = 8;
      g.add(ring, beam);
      this.scene.add(g);
      this.customPinMesh = g;
    }
    this.customPinMesh.visible = true;
    this.customPinMesh.position.set(x, 0.2, z);
    soundManager.playClick();
  }

  clearCustomWaypoint() {
    this.customWaypoint = null;
    if (this.customPinMesh) this.customPinMesh.visible = false;
  }

  private shootBasketball() {
    soundManager.playBounce();
    const ballMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 12, 12),
      new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.65 })
    );
    const start = this.playerPos.clone().add(new THREE.Vector3(0, 1.5, 0));
    ballMesh.position.copy(start);
    this.scene.add(ballMesh);

    // Aim subtly toward hoop if within 18m, else forward
    const toHoop = this.world.hoopPos.clone().sub(start);
    const dist = toHoop.length();
    const vel = new THREE.Vector3();
    if (dist < 18) {
      toHoop.y = 0;
      toHoop.normalize();
      vel.copy(toHoop).multiplyScalar(dist * 0.62);
      vel.y = 7.4 + dist * 0.14;
    } else {
      vel.set(Math.sin(this.camYaw + Math.PI), 0.7, Math.cos(this.camYaw + Math.PI)).normalize().multiplyScalar(13);
    }
    this.projectiles.push({
      mesh: ballMesh,
      pos: start,
      vel,
      life: 4.5,
      isBasketball: true,
      scored: false,
    });
  }

  private fireToyBlaster(meleeOnly = false) {
    if (meleeOnly) {
      // Quick melee nudge to nearby NPCs
      for (const npc of this.npcs) {
        if (npc.pos.distanceTo(this.playerPos) < 2.6) {
          const push = npc.pos.clone().sub(this.playerPos).setY(0).normalize().multiplyScalar(8);
          npc.vel.copy(push);
          npc.panicTimer = 4;
          this.addWanted(1);
          soundManager.playBounce();
        }
      }
      return;
    }
    soundManager.playBlaster();
    const orbMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 10, 10),
      new THREE.MeshStandardMaterial({ color: '#ec4899', emissive: '#ec4899', emissiveIntensity: 0.7 })
    );
    const dir = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.camYaw).normalize();
    const start = this.playerPos.clone().add(new THREE.Vector3(0, 1.35, 0)).addScaledVector(dir, 0.8);
    orbMesh.position.copy(start);
    this.scene.add(orbMesh);
    this.projectiles.push({
      mesh: orbMesh,
      pos: start,
      vel: dir.multiplyScalar(28).add(new THREE.Vector3(0, 2.2, 0)),
      life: 2.2,
      isBasketball: false,
      scored: false,
    });
  }

  private addWanted(stars: number) {
    this.wantedStars = Math.min(5, this.wantedStars + stars);
    this.wantedCooldown = 14;
  }

  payBribe() {
    if (this.wantedStars <= 0) return;
    if (this.cash < 150) {
      this.showToast('پارەی پێویستت نییە (150 دینار)', 'Need 150 IQD to clear wanted', 'warn');
      return;
    }
    this.cash -= 150;
    this.wantedStars = 0;
    this.bustedProgress = 0;
    soundManager.playCash();
    this.showToast('پۆلیس وازی هێنا!', 'Wanted level cleared!', 'good');
  }

  startMission(type: MissionType) {
    this.cancelVehicleTransition();
    if (this.activeMission) {
      this.cancelMission();
    }
    soundManager.playClick();

    const markerMesh = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.2, 3.0, 30),
      new THREE.MeshBasicMaterial({ color: '#22c55e', side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.8, 1.8, 12, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: '#22c55e', transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false })
    );
    beam.position.y = 6;
    markerMesh.add(ring, beam);
    this.scene.add(markerMesh);

    if (type === 'race') {
      const checkpoints = [
        new THREE.Vector3(-60, 0.2, 0),
        new THREE.Vector3(-60, 0.2, 60),
        new THREE.Vector3(0, 0.2, 60),
        new THREE.Vector3(60, 0.2, 60),
        new THREE.Vector3(60, 0.2, -60),
        new THREE.Vector3(-60, 0.2, -60),
      ];
      markerMesh.position.copy(checkpoints[0]);
      // Ensure player has a fast sports car right beside them if on foot!
      if (!this.activeVehicle) {
        const racer = this.spawnVehicle('sports', this.selectedVehicleColor, this.playerPos.x + 3.2, this.playerPos.z, 0, false);
        this.activeVehicle = racer;
        racer.occupantDriver = true;
        this.camYaw = racer.yaw + Math.PI;
      }
      this.activeMission = {
        type: 'race',
        checkpoints,
        currentIdx: 0,
        timeLeft: 75,
        score: 0,
        targetScore: checkpoints.length,
        reward: 450,
        markerMesh,
      };
      this.showToast('کێبڕکێ دەستی پێکرد! بە خاڵە سەوزەکاندا بڕۆ', 'Street Race Started! Hit the green checkpoints', 'info');
    } else if (type === 'delivery') {
      const checkpoints = [
        new THREE.Vector3(-90, 0.2, -82),
        new THREE.Vector3(88, 0.2, 82),
        new THREE.Vector3(16, 0.2, 8),
      ];
      markerMesh.position.copy(checkpoints[0]);
      this.activeMission = {
        type: 'delivery',
        checkpoints,
        currentIdx: 0,
        timeLeft: 80,
        score: 0,
        targetScore: checkpoints.length,
        reward: 350,
        markerMesh,
      };
      this.showToast('پۆستەکان بگەیەنە بۆ خاڵە دیاریکراوەکان!', 'Deliver parcels to the green dropzones!', 'info');
    } else if (type === 'basketball') {
      this.activeGadget = 'basketball';
      markerMesh.position.set(this.world.hoopPos.x, 0.2, this.world.hoopPos.z + 4);
      this.playerPos.set(this.world.hoopPos.x, 0.14, this.world.hoopPos.z + 6.5);
      this.forceExitVehicleImmediate();
      this.activeMission = {
        type: 'basketball',
        checkpoints: [],
        currentIdx: 0,
        timeLeft: 45,
        score: 0,
        targetScore: 3,
        reward: 280,
        markerMesh,
      };
      this.showToast('تۆپی باسکە بهاوێژە ناو سەبەتەکە (3 جار)!', 'Score 3 hoops before time runs out!', 'info');
    } else if (type === 'stunts') {
      markerMesh.position.set(0, 0.2, -45);
      this.activeMission = {
        type: 'stunts',
        checkpoints: [],
        currentIdx: 0,
        timeLeft: 65,
        score: 0,
        targetScore: 2,
        reward: 380,
        markerMesh,
      };
      this.showToast('بە ئۆتۆمبێل بەسەر ڕامپە زەردەکاندا بازبدە (2 جار)!', 'Hit 2 big ramp jumps in a vehicle!', 'info');
    } else if (type === 'cashhunt') {
      const checkpoints = [
        new THREE.Vector3(-42, 0.2, -42),
        new THREE.Vector3(38, 0.2, -16),
        new THREE.Vector3(88, 0.2, -88),
        new THREE.Vector3(-25, 0.2, 148),
      ];
      markerMesh.position.copy(checkpoints[0]);
      this.activeMission = {
        type: 'cashhunt',
        checkpoints,
        currentIdx: 0,
        timeLeft: 90,
        score: 0,
        targetScore: checkpoints.length,
        reward: 500,
        markerMesh,
      };
      this.showToast('٤ جانتای پارە شاردراوەکە بدۆزەرەوە!', 'Find all 4 hidden Cash Briefcases!', 'info');
    } else if (type === 'policeescape') {
      this.wantedStars = 2;
      this.wantedCooldown = 14;
      this.bustedProgress = 0;
      markerMesh.position.set(0, 0.2, 148);
      this.activeMission = {
        type: 'policeescape',
        checkpoints: [],
        currentIdx: 0,
        timeLeft: 70,
        score: 0,
        targetScore: 1,
        reward: 600,
        markerMesh,
      };
      this.showToast('پۆلیس بەدواتەوەیە! لێیان دوور بکەوەرەوە و خۆت بشارەوە', '2-Star Pursuit! Escape outside police range!', 'warn');
    } else if (type === 'busroute') {
      const checkpoints = [
        new THREE.Vector3(0, 0.2, -60),
        new THREE.Vector3(60, 0.2, -60),
        new THREE.Vector3(60, 0.2, 60),
        new THREE.Vector3(-60, 0.2, 60),
      ];
      markerMesh.position.copy(checkpoints[0]);
      if (!this.activeVehicle || this.activeVehicle.type !== 'bus') {
        this.forceExitVehicleImmediate();
        const bus = this.spawnVehicle('bus', '#f59e0b', this.playerPos.x + 3.5, this.playerPos.z, 0, false);
        this.activeVehicle = bus;
        bus.occupantDriver = true;
        this.camYaw = bus.yaw + Math.PI;
      }
      this.activeMission = {
        type: 'busroute',
        checkpoints,
        currentIdx: 0,
        timeLeft: 95,
        score: 0,
        targetScore: checkpoints.length,
        reward: 420,
        markerMesh,
      };
      this.showToast('بە پاسەکە لە هەموو وێستگە سەوزەکان بوەستە!', 'Drive the Metro Bus through all 4 City Stops!', 'info');
    } else if (type === 'taxi') {
      const checkpoints = [
        new THREE.Vector3(24, 0.2, 8),
        new THREE.Vector3(-56, 0.2, -32),
        new THREE.Vector3(56, 0.2, -88),
        new THREE.Vector3(-42, 0.2, 62),
      ];
      markerMesh.position.copy(checkpoints[0]);
      if (!this.activeVehicle) {
        const cab = this.spawnVehicle('sedan', '#facc15', this.playerPos.x + 3.2, this.playerPos.z, 0, false);
        this.activeVehicle = cab;
        cab.occupantDriver = true;
        this.camYaw = cab.yaw + Math.PI;
      }
      this.activeMission = {
        type: 'taxi',
        checkpoints,
        currentIdx: 0,
        timeLeft: 85,
        score: 0,
        targetScore: checkpoints.length,
        reward: 400,
        markerMesh,
      };
      this.showToast('سەرنشینەکان بە تاکسی بگەیەنە!', 'VIP Taxi fare active — hit 4 pickup drops!', 'info');
    } else if (type === 'bmw_sprint') {
      const checkpoints = [
        new THREE.Vector3(60, 0.2, 0),
        new THREE.Vector3(60, 0.2, -60),
        new THREE.Vector3(-60, 0.2, -60),
        new THREE.Vector3(-60, 0.2, 60),
        new THREE.Vector3(0, 0.2, 60),
      ];
      markerMesh.position.copy(checkpoints[0]);
      if (!this.activeVehicle || this.activeVehicle.type !== 'bmw770i') {
        this.forceExitVehicleImmediate();
        const bmw = this.spawnVehicle('bmw770i', '#1e293b', this.playerPos.x + 3.2, this.playerPos.z, 0, false);
        this.activeVehicle = bmw;
        bmw.occupantDriver = true;
        this.camYaw = bmw.yaw + Math.PI;
      }
      this.activeMission = {
        type: 'bmw_sprint',
        checkpoints,
        currentIdx: 0,
        timeLeft: 70,
        score: 0,
        targetScore: checkpoints.length,
        reward: 550,
        markerMesh,
      };
      this.showToast('بە BMW 770i پێشبڕکێی شەقام تەواو بکە!', 'BMW 770i Sprint! Clear all 5 highway checkpoints!', 'info');
    } else if (type === 'marziya_cargo') {
      const checkpoints = [
        new THREE.Vector3(-88, 0.2, 24),
        new THREE.Vector3(-56, 0.2, -88),
        new THREE.Vector3(88, 0.2, -24),
        new THREE.Vector3(60, 0.2, 88),
      ];
      markerMesh.position.copy(checkpoints[0]);
      if (!this.activeVehicle || this.activeVehicle.type !== 'marziya') {
        this.forceExitVehicleImmediate();
        const truck = this.spawnVehicle('marziya', '#f8fafc', this.playerPos.x + 3.4, this.playerPos.z, 0, false);
        this.activeVehicle = truck;
        truck.occupantDriver = true;
        this.camYaw = truck.yaw + Math.PI;
      }
      this.activeMission = {
        type: 'marziya_cargo',
        checkpoints,
        currentIdx: 0,
        timeLeft: 95,
        score: 0,
        targetScore: checkpoints.length,
        reward: 480,
        markerMesh,
      };
      this.showToast('بە مەرزیە بارەکان بگەیەنە بۆ ٤ شوێن!', 'Marziya Cargo Haul! Deliver to all 4 sites!', 'info');
    } else if (type === 'vectra_rally') {
      const checkpoints = [
        new THREE.Vector3(-30, 0.2, 60),
        new THREE.Vector3(30, 0.2, 60),
        new THREE.Vector3(60, 0.2, 0),
        new THREE.Vector3(0, 0.2, -60),
        new THREE.Vector3(-60, 0.2, 0),
      ];
      markerMesh.position.copy(checkpoints[0]);
      if (!this.activeVehicle || this.activeVehicle.type !== 'vectra') {
        this.forceExitVehicleImmediate();
        const opel = this.spawnVehicle('vectra', '#94a3b8', this.playerPos.x + 3.2, this.playerPos.z, 0, false);
        this.activeVehicle = opel;
        opel.occupantDriver = true;
        this.camYaw = opel.yaw + Math.PI;
      }
      this.activeMission = {
        type: 'vectra_rally',
        checkpoints,
        currentIdx: 0,
        timeLeft: 78,
        score: 0,
        targetScore: checkpoints.length,
        reward: 460,
        markerMesh,
      };
      this.showToast('ڕالی ئۆپڵ ڤێکترا دەستی پێکرد!', 'Opel Vectra Street Rally! Hit all 5 corners!', 'info');
    } else if (type === 'honda_courier') {
      const checkpoints = [
        new THREE.Vector3(-42, 0.2, -14),
        new THREE.Vector3(-40, 0.2, 48),
        new THREE.Vector3(38, 0.2, 12),
        new THREE.Vector3(30, 0.2, -48),
        new THREE.Vector3(0, 0.2, 16),
      ];
      markerMesh.position.copy(checkpoints[0]);
      if (!this.activeVehicle || this.activeVehicle.type !== 'hondairani') {
        this.forceExitVehicleImmediate();
        const moto = this.spawnVehicle('hondairani', '#dc2626', this.playerPos.x + 2.5, this.playerPos.z, 0, false);
        this.activeVehicle = moto;
        moto.occupantDriver = true;
        this.camYaw = moto.yaw + Math.PI;
      }
      this.activeMission = {
        type: 'honda_courier',
        checkpoints,
        currentIdx: 0,
        timeLeft: 75,
        score: 0,
        targetScore: checkpoints.length,
        reward: 420,
        markerMesh,
      };
      this.showToast('بە ماتۆڕی هۆندا ئێرانی ٥ پاکەت بگەیەنە!', 'Honda Irani Express! Hit 5 rapid drops!', 'info');
    } else if (type === 'bazaarrun') {
      const checkpoints = [
        new THREE.Vector3(-20, 0.2, -12),
        new THREE.Vector3(-40, 0.2, 12),
        new THREE.Vector3(-40, 0.2, 48),
        new THREE.Vector3(40, 0.2, 12),
      ];
      markerMesh.position.copy(checkpoints[0]);
      this.activeMission = {
        type: 'bazaarrun',
        checkpoints,
        currentIdx: 0,
        timeLeft: 75,
        score: 0,
        targetScore: checkpoints.length,
        reward: 340,
        markerMesh,
      };
      this.showToast('سەردانی ٤ دوکانی ناو بازاڕ بکە!', 'Bazaar Run! Collect all 4 merchant receipts!', 'info');
    } else if (type === 'riverpatrol') {
      const checkpoints = [
        new THREE.Vector3(-75, 0.2, 136),
        new THREE.Vector3(-15, 0.2, 146),
        new THREE.Vector3(45, 0.2, 144),
        new THREE.Vector3(85, 0.2, 132),
      ];
      markerMesh.position.copy(checkpoints[0]);
      this.activeMission = {
        type: 'riverpatrol',
        checkpoints,
        currentIdx: 0,
        timeLeft: 85,
        score: 0,
        targetScore: checkpoints.length,
        reward: 390,
        markerMesh,
      };
      this.showToast('خاڵەکانی قەراغ چەم بپشکنە!', 'Waterfront Patrol! Visit 4 coastal stations!', 'info');
    } else if (type === 'citadel_tour') {
      const checkpoints = [
        new THREE.Vector3(30, 0.2, -62),
        new THREE.Vector3(90, 0.2, 16),
        new THREE.Vector3(24, 0.2, -24),
        new THREE.Vector3(0, 0.2, 0),
      ];
      markerMesh.position.copy(checkpoints[0]);
      this.activeMission = {
        type: 'citadel_tour',
        checkpoints,
        currentIdx: 0,
        timeLeft: 85,
        score: 0,
        targetScore: checkpoints.length,
        reward: 360,
        markerMesh,
      };
      this.showToast('گەشتی شوێنە مێژووییەکانی شار!', 'Landmark Tour! Visit 4 iconic city sights!', 'info');
    } else if (type === 'ambush_clear') {
      const checkpoints = [
        new THREE.Vector3(-95, 0.2, -95),
        new THREE.Vector3(95, 0.2, -95),
        new THREE.Vector3(95, 0.2, 95),
        new THREE.Vector3(-95, 0.2, 95),
      ];
      markerMesh.position.copy(checkpoints[0]);
      this.activeMission = {
        type: 'ambush_clear',
        checkpoints,
        currentIdx: 0,
        timeLeft: 105,
        score: 0,
        targetScore: checkpoints.length,
        reward: 650,
        markerMesh,
      };
      this.showToast('٤ گۆشەی شار بپشکنە!', 'Tactical Patrol! Clear all 4 district corners!', 'info');
    } else if (type === 'mega_stunt') {
      markerMesh.position.set(0, 0.2, -45);
      this.activeMission = {
        type: 'mega_stunt',
        checkpoints: [],
        currentIdx: 0,
        timeLeft: 90,
        score: 0,
        targetScore: 4,
        reward: 520,
        markerMesh,
      };
      this.showToast('٤ جار بەسەر ڕامپە زەردەکاندا بازبدە!', 'Mega Stunt! Land 4 aerial ramp jumps!', 'info');
    } else if (type === 'night_chase') {
      this.wantedStars = 3;
      this.wantedCooldown = 16;
      this.bustedProgress = 0;
      markerMesh.position.set(0, 0.2, 148);
      this.activeMission = {
        type: 'night_chase',
        checkpoints: [],
        currentIdx: 0,
        timeLeft: 95,
        score: 0,
        targetScore: 1,
        reward: 750,
        markerMesh,
      };
      this.showToast('ئاگاداری ٣ ئەستێرە! لە پۆلیس هەڵبێ یان خۆت بشارەوە', '3-Star Code Red! Lose the police!', 'warn');
    } else if (type === 'wedding_convoy') {
      const checkpoints = [
        new THREE.Vector3(-60, 0.2, 0),
        new THREE.Vector3(0, 0.2, 60),
        new THREE.Vector3(60, 0.2, 0),
        new THREE.Vector3(0, 0.2, -60),
        new THREE.Vector3(0, 0.2, 12),
      ];
      markerMesh.position.copy(checkpoints[0]);
      if (!this.activeVehicle) {
        const car = this.spawnVehicle('bmw770i', '#f8fafc', this.playerPos.x + 3.2, this.playerPos.z, 0, false);
        this.activeVehicle = car;
        car.occupantDriver = true;
        this.camYaw = car.yaw + Math.PI;
      }
      this.activeMission = {
        type: 'wedding_convoy',
        checkpoints,
        currentIdx: 0,
        timeLeft: 90,
        score: 0,
        targetScore: checkpoints.length,
        reward: 600,
        markerMesh,
      };
      this.showToast('کاروانی بووک و زاوا دەستپێبکە!', 'Wedding Convoy! Lead the route to start Shayi!', 'good');
    } else if (type === 'tea_delivery') {
      const checkpoints = [
        new THREE.Vector3(-41, 0.2, -10.5),
        new THREE.Vector3(24, 0.2, -24),
        new THREE.Vector3(0, 0.2, 16),
        new THREE.Vector3(-45, 0.2, 122),
      ];
      markerMesh.position.copy(checkpoints[0]);
      this.activeMission = {
        type: 'tea_delivery',
        checkpoints,
        currentIdx: 0,
        timeLeft: 80,
        score: 0,
        targetScore: checkpoints.length,
        reward: 380,
        markerMesh,
      };
      this.showToast('چای سەماوەری گەرم بگەیەنە ٤ شوێن!', 'Chaikhana Supply! Deliver hot tea to 4 plazas!', 'info');
    }
  }

  cancelMission() {
    if (!this.activeMission) return;
    this.scene.remove(this.activeMission.markerMesh);
    this.activeMission = null;
  }

  private completeMission() {
    if (!this.activeMission) return;
    const finishedType = this.activeMission.type;
    const reward = this.activeMission.reward;
    if (!this.completedMissionTypes.includes(finishedType)) {
      this.completedMissionTypes.push(finishedType);
    }
    this.cash += reward;
    this.completedMissions += 1;
    soundManager.playCash();
    this.showToast(`ئەرکەکە تەواو بوو! +${reward} دینار`, `Mission Complete! +${reward} IQD`, 'good');
    this.cancelMission();
    if (finishedType === 'wedding_convoy') {
      this.forceExitVehicleImmediate();
      this.spawnWeddingConfetti(this.playerPos.clone().add(new THREE.Vector3(0, 1.4, 0)));
      this.toggleShayi(true);
      this.startShayiCircleAround(
        this.playerPos.clone(),
        'شایی کاروانی زەماوەند!',
        'Wedding Convoy Shayi!',
        18
      );
    }
  }

  // Shop Actions
  buyOutfitOrUpdateCustom(next: PlayerCustomization, cost: number): boolean {
    if (cost > this.cash) {
      this.showToast('پارەت بەشی ناکات!', 'Not enough cash!', 'warn');
      return false;
    }
    this.cash -= cost;
    const prevFemale = this.playerRig.isFemale;
    const nextFemale = next.gender === 'girl';
    this.customization = { ...next };
    if (prevFemale !== nextFemale) {
      this.rebuildPlayerRig();
    } else {
      applyCustomizationToRig(this.playerRig, this.customization);
      applyHairGrowthToRig(this.playerRig, this.hairGrowthDays, this.customization);
    }
    if (cost > 0) soundManager.playCash();
    return true;
  }

  applyHaircut(patch: Partial<PlayerCustomization>, cost: number): boolean {
    if (cost > this.cash) {
      this.showToast('پارەت بەشی ناکات!', 'Not enough cash!', 'warn');
      return false;
    }
    this.cash -= cost;
    const isSalon =
      this.customization.gender === 'girl' ||
      patch.lipstickColor !== undefined ||
      patch.eyeshadowColor !== undefined ||
      patch.blushColor !== undefined ||
      patch.hairStyle === 'wavy' ||
      patch.hairStyle === 'braids' ||
      patch.hairStyle === 'bun';

    this.customization = {
      ...this.customization,
      ...patch,
      hatStyle: patch.hatStyle ?? 'none',
    };
    this.hairGrowthDays = 0;
    applyCustomizationToRig(this.playerRig, this.customization);
    applyHairGrowthToRig(this.playerRig, 0, this.customization);

    this.isDancingShayi = false;
    this.isHiding = false;
    this.activeConsumable = null;
    applyConsumableToRig(this.playerRig, null);
    this.playerRig.dastmalMesh.visible = false;
    this.playerRig.pistolMesh.visible = false;
    this.playerRig.smgMesh.visible = false;
    this.playerRig.shotgunMesh.visible = false;
    this.playerRig.phoneMesh.visible = false;

    this.activeBarberAnim = {
      elapsed: 0,
      duration: 3.4,
      nextSnipAt: 0.2,
      nextParticleAt: 0.25,
    };
    soundManager.playSnip();
    this.showToast(
      isSalon ? 'قژ و مەیکئەپەکەت بە جوانی تەواو بوو!' : 'قژ و ڕیشت بە جوانی بڕا و ستایل کرا!',
      isSalon ? 'Glamorous Hair & Makeup complete!' : 'Fresh Barbershop Cut & Style!',
      'good'
    );
    this.pushHudState();
    return true;
  }

  private spawnHairSnipParticles() {
    const hairCol = this.customization.hairColor || '#1f2937';
    const colors = [hairCol, hairCol, '#fbbf24', '#38bdf8'];
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.032, 0.016, 0.016),
        new THREE.MeshBasicMaterial({ color: colors[i], transparent: true, opacity: 0.9 })
      );
      m.position.set(
        this.playerPos.x + (Math.random() - 0.5) * 0.34,
        this.playerPos.y + 1.66 + (Math.random() - 0.5) * 0.14,
        this.playerPos.z + (Math.random() - 0.5) * 0.34
      );
      this.scene.add(m);
      this.weddingParticles.push({
        mesh: m,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 1.4,
          0.9 + Math.random() * 0.9,
          (Math.random() - 0.5) * 1.4
        ),
        life: 0.75,
      });
    }
  }

  // Bank, ATM Card & Salary System
  getSalaryAmount(): number {
    return 250 + this.completedMissionTypes.length * 25 + this.ownedHouses.length * 20;
  }

  issueAtmCard(): boolean {
    if (this.hasAtmCard) {
      this.showToast('پێشتر کارتی ATMـت هەیە!', 'You already have an ATM Card!', 'info');
      return false;
    }
    this.hasAtmCard = true;
    soundManager.playCash();
    this.showToast(
      'پیرۆزە! کارتی ATMـت وەرگرت — ئێستا لە ئامێرەکانی ATM مووچەکەت وەربگرە!',
      'ATM Card issued! Visit any street ATM to deposit, withdraw & claim salary!',
      'good'
    );
    this.pushHudState();
    return true;
  }

  depositToBank(amount: number): boolean {
    const clean = Math.floor(Math.min(amount, this.cash));
    if (clean <= 0) {
      this.showToast('پارەت نییە بۆ هەڵگرتن!', 'Not enough cash to deposit!', 'warn');
      return false;
    }
    this.cash -= clean;
    this.bankBalance += clean;
    soundManager.playCash();
    this.showToast(`${clean} دینار خرایە سەر حسابی بانک`, `Deposited ${clean} IQD to Bank`, 'good');
    this.pushHudState();
    return true;
  }

  withdrawFromBank(amount: number): boolean {
    const clean = Math.floor(Math.min(amount, this.bankBalance));
    if (clean <= 0) {
      this.showToast('باڵانسی بانکت بەشی ناکات!', 'Insufficient bank balance!', 'warn');
      return false;
    }
    this.bankBalance -= clean;
    this.cash += clean;
    soundManager.playCash();
    this.showToast(`${clean} دینار لە بانک دەرهێنرا`, `Withdrew ${clean} IQD from Bank`, 'good');
    this.pushHudState();
    return true;
  }

  collectSalary(): boolean {
    if (!this.hasAtmCard) {
      this.showToast(
        'بۆ وەرگرتنی مووچە سەرەتا کارتی ATM لە بانک وەربگرە!',
        'Get an ATM Card from the Central Bank first!',
        'warn'
      );
      return false;
    }
    if (this.salaryCooldownSec > 0) {
      this.showToast(
        `مووچەی داهاتوو دوای ${Math.ceil(this.salaryCooldownSec)} چرکە ئامادە دەبێت`,
        `Next salary ready in ${Math.ceil(this.salaryCooldownSec)}s`,
        'info'
      );
      return false;
    }
    const salary = this.getSalaryAmount();
    this.cash += salary;
    this.salaryCooldownSec = 90;
    soundManager.playCash();
    this.showToast(
      `مووچەکەت وەرگرت! +${salary} دینار بە کاش درا`,
      `Salary collected! +${salary} IQD dispensed in cash`,
      'good'
    );
    this.pushHudState();
    return true;
  }

  setGpsToBank() {
    const bank = this.world.shops.find((s) => s.type === 'bank');
    if (bank) {
      this.setCustomWaypoint(bank.x, bank.z);
      this.showToast('شوێنی بانکی ناوەندی لەسەر نەخشە دیاری کرا!', 'GPS set to Central Bank!', 'info');
    }
  }

  buyOrSpawnVehicle(type: VehicleType, color: string): boolean {
    const spec = VEHICLE_SPECS[type];
    const owned = this.ownedVehicles.includes(type);
    if (!owned) {
      if (this.cash < spec.price) {
        this.showToast('پارەت بەشی ناکات!', 'Not enough cash!', 'warn');
        return false;
      }
      this.cash -= spec.price;
      this.ownedVehicles.push(type);
      soundManager.playCash();
    } else {
      soundManager.playClick();
    }
    this.selectedVehicleColor = color;
    // Spawn right outside Garage or near player
    this.forceExitVehicleImmediate();
    const spawnX = this.playerPos.x + Math.sin(this.playerYaw) * 4.5;
    const spawnZ = this.playerPos.z + Math.cos(this.playerYaw) * 4.5;
    const v = this.spawnVehicle(type, color, spawnX, spawnZ, this.playerYaw, false);
    this.activeVehicle = v;
    this.gear = 'D';
    v.occupantDriver = true;
    v.rig.driverGroup.visible = v.type !== 'motorcycle' && v.type !== 'hondairani';
    v.rig.driverHeadMat.color.set(this.customization.skinColor);
    v.rig.driverShirtMat.color.set(this.customization.shirtColor);
    this.camYaw = v.yaw + Math.PI;
    this.showToast(`${spec.nameCkb} ئامادەیە!`, `${spec.nameEn} spawned!`, 'good');
    return true;
  }

  buyOrEquipGadget(gadget: ActiveGadget, price: number): boolean {
    if (!this.ownedGadgets.includes(gadget)) {
      if (this.cash < price) {
        this.showToast('پارەت بەشی ناکات!', 'Not enough cash!', 'warn');
        return false;
      }
      this.cash -= price;
      this.ownedGadgets.push(gadget);
      soundManager.playCash();
    } else {
      soundManager.playClick();
    }
    this.activeGadget = gadget;
    applyWeaponToRig(this.playerRig, gadget);
    return true;
  }

  buyEnergyDrink(): boolean {
    return this.consumeFoodOrDrink('energy');
  }

  buyTea(item: FoodDrinkItem): boolean {
    return this.consumeFoodOrDrink(item);
  }

  consumeFoodOrDrink(item: FoodDrinkItem): boolean {
    const prices: Record<FoodDrinkItem, number> = {
      tea: 15,
      mastaw: 20,
      coffee: 25,
      kulecha: 40,
      energy: 50,
      kebab: 55,
      kubba: 65,
      samovar: 80,
    };
    const price = prices[item];
    if (this.cash < price) {
      this.showToast('پارەت بەشی ناکات!', 'Not enough cash!', 'warn');
      return false;
    }
    this.cash -= price;

    if (item === 'tea') {
      this.health = Math.min(100, this.health + 35);
      this.showToast('چای کوردیت خواردەوە (+35% تەندروستی)', 'Enjoying hot Kurdish Tea (+35% HP)', 'good');
    } else if (item === 'mastaw') {
      this.health = Math.min(100, this.health + 45);
      this.showToast('ماستاوی ساردت خواردەوە (+45% تەندروستی)', 'Drinking chilled Mastaw (+45% HP)', 'good');
    } else if (item === 'coffee') {
      this.health = Math.min(100, this.health + 50);
      this.showToast('قاوەی قەزوانت خواردەوە (+50% تەندروستی)', 'Sipping Kurdish Qazwan Coffee (+50% HP)', 'good');
    } else if (item === 'kulecha') {
      this.health = 100;
      this.showToast('چا و کولیچەی گەرم! تەندروستی 100%', 'Warm Kulecha pastry! Health restored to 100%', 'good');
    } else if (item === 'energy') {
      this.health = 100;
      this.showToast('خواردنەوەی وزە! تەندروستی بوو بە 100%', 'Chilled Energy Drink! Health restored to 100%', 'good');
    } else if (item === 'kebab') {
      this.health = 100;
      this.showToast('کەبابی کوردیت خوارد! تەندروستی 100%', 'Eating grilled Kurdish Kebab! 100% HP', 'good');
    } else if (item === 'kubba') {
      this.health = 100;
      this.showToast('کوبە و دۆڵمەی شار! تەندروستی 100%', 'Eating fresh Kubba & Dolma! 100% HP', 'good');
    } else {
      this.health = 100;
      this.wantedStars = Math.max(0, this.wantedStars - 1);
      this.showToast('چای سەماوەری قەڵا! تەندروستی ١٠٠٪ و پۆلیس کەمبووەوە', 'Samovar Tea! 100% HP & -1 Wanted Star', 'good');
    }

    const mode: 'drink' | 'eat' =
      item === 'kulecha' || item === 'kebab' || item === 'kubba' ? 'eat' : 'drink';
    this.isDancingShayi = false;
    this.isHiding = false;
    this.playerRig.dastmalMesh.visible = false;
    this.playerRig.pistolMesh.visible = false;
    this.playerRig.smgMesh.visible = false;
    this.playerRig.shotgunMesh.visible = false;
    this.playerRig.phoneMesh.visible = false;
    applyConsumableToRig(this.playerRig, item);
    this.activeConsumable = {
      item,
      mode,
      elapsed: 0,
      duration: 3.8,
      nextSoundAt: 0.72,
      nextParticleAt: 0.35,
    };
    soundManager.playCash();
    this.pushHudState();
    return true;
  }

  private spawnConsumeSteamOrCrumb(isEat: boolean, item: FoodDrinkItem) {
    const color =
      isEat
        ? item === 'kulecha'
          ? '#fbbf24'
          : '#f97316'
        : item === 'mastaw' || item === 'energy'
        ? '#bae6fd'
        : '#f8fafc';
    const count = isEat ? 3 : 2;
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(isEat ? 0.035 : 0.055, 6, 6),
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: isEat ? 0.85 : 0.45,
        })
      );
      const fwdX = Math.sin(this.playerYaw) * 0.28;
      const fwdZ = Math.cos(this.playerYaw) * 0.28;
      m.position.set(
        this.playerPos.x + fwdX + (Math.random() - 0.5) * 0.14,
        this.playerPos.y + (isEat ? 1.44 : 1.48),
        this.playerPos.z + fwdZ + (Math.random() - 0.5) * 0.14
      );
      this.scene.add(m);
      this.weddingParticles.push({
        mesh: m,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * (isEat ? 1.1 : 0.35),
          isEat ? 0.8 + Math.random() * 0.9 : 1.3 + Math.random() * 0.7,
          (Math.random() - 0.5) * (isEat ? 1.1 : 0.35)
        ),
        life: isEat ? 0.55 : 0.95,
      });
    }
  }

  callPoliceFromPhone(action: 'patrol' | 'calm' | 'clear'): boolean {
    soundManager.playPhoneRing();
    if (action === 'patrol') {
      const pPos = this.activeVehicle ? this.activeVehicle.pos : this.playerPos;
      let policeCar = this.vehicles.find((v) => v.isPolice && v !== this.activeVehicle);
      if (!policeCar) {
        const sx = THREE.MathUtils.clamp(pPos.x + 36, -135, 135);
        const sz = THREE.MathUtils.clamp(pPos.z + 24, -135, 135);
        policeCar = this.spawnVehicle('police', '#1e293b', sx, sz, 0, true);
      } else if (policeCar.pos.distanceTo(pPos) > 65 || policeCar.pos.distanceTo(pPos) < 10) {
        const sx = THREE.MathUtils.clamp(pPos.x + 38, -135, 135);
        const sz = THREE.MathUtils.clamp(pPos.z + 18, -135, 135);
        policeCar.pos.set(sx, 0.04, sz);
      }
      this.dispatchedPoliceVehicleId = policeCar.id;
      this.policeAssistTimer = 20;
      this.showToast(
        'پەیوەندی بە پۆلیسی ١٠٤ کرا! دەوریە بەڕێوەیە بۆ لات',
        'Police 104 Dispatch! Patrol unit rolling to your location',
        'info'
      );
      this.pushHudState();
      return true;
    }

    if (action === 'calm') {
      for (const npc of this.npcs) {
        npc.panicTimer = 0;
      }
      this.showToast(
        'پۆلیس گەڕەکەکەی ئارام کردەوە!',
        'Police calmed the neighborhood down!',
        'good'
      );
      this.pushHudState();
      return true;
    }

    if (this.wantedStars <= 0) {
      this.showToast('تۆ هیچ سزایەکی پۆلیست لەسەر نییە!', 'You have zero wanted stars!', 'info');
      return false;
    }
    if (this.cash < 100) {
      this.showToast('پێویستت بە 100 دینار هەیە بۆ ئاشتی لەگەڵ پۆلیس', 'Need 100 IQD to pay the phone fine', 'warn');
      return false;
    }
    this.cash -= 100;
    this.wantedStars = 0;
    this.bustedProgress = 0;
    soundManager.playCash();
    this.showToast(
      'بە تەلەفۆن لەگەڵ پۆلیس ڕێککەوتیت (-100 دینار)',
      'Police fine settled over the phone (-100 IQD)',
      'good'
    );
    this.pushHudState();
    return true;
  }

  setPhoneCameraMode(active: boolean, selfie = false, zoom = 1) {
    this.phoneCamActive = active;
    this.phoneCamSelfie = selfie;
    this.phoneCamZoom = zoom;
    if (active) {
      this.phoneOpen = true;
      this.playerRig.phoneMesh.visible = true;
    } else {
      this.playerRig.root.visible = !this.activeVehicle && this.cameraMode === 'third';
    }
  }

  capturePhoneFrame(filter: PhoneCameraFilter = 'none', highRes = true): string | null {
    if (!this.renderer || !this.scene || !this.camera) return null;
    this.renderer.render(this.scene, this.camera);
    const glCanvas = this.renderer.domElement;
    if (!glCanvas.width || !glCanvas.height) return null;

    const targetW = highRes ? Math.min(960, glCanvas.width) : Math.min(280, glCanvas.width);
    const aspect = glCanvas.height / glCanvas.width;
    const targetH = Math.max(1, Math.round(targetW * aspect));
    const out = document.createElement('canvas');
    out.width = targetW;
    out.height = targetH;
    const ctx = out.getContext('2d');
    if (!ctx) return null;

    if (filter === 'warm') {
      ctx.filter = 'sepia(0.32) saturate(1.38) contrast(1.06)';
    } else if (filter === 'night') {
      ctx.filter = 'brightness(0.88) contrast(1.22) hue-rotate(190deg) saturate(1.25)';
    } else if (filter === 'bw') {
      ctx.filter = 'grayscale(1) contrast(1.18)';
    } else {
      ctx.filter = 'none';
    }
    ctx.drawImage(glCanvas, 0, 0, targetW, targetH);
    if (highRes) {
      soundManager.playShutter();
    }
    return out.toDataURL('image/jpeg', highRes ? 0.88 : 0.65);
  }

  // Game Lifecycle & Settings
  startGame() {
    this.titlePanMode = false;
    this.paused = false;
    this.playerDownTimer = 0;
    this.playerHitCooldown = 0;
    this.playerHitVel.set(0, 0, 0);
    soundManager.playClick();
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    if (paused) {
      soundManager.stopEngine();
      soundManager.stopSiren();
      soundManager.stopAmbulanceSiren();
      this.keys.clear();
      this.joyX = 0;
      this.joyY = 0;
      this.touchGas = false;
      this.touchBrake = false;
      this.touchSteerLeft = false;
      this.touchSteerRight = false;
      this.draggingLook = false;
    }
  }

  setPhoneOpen(open: boolean) {
    if (!open) {
      this.phoneCamActive = false;
    }
    if (this.phoneOpen === open) return;
    this.phoneOpen = open;
    if (open) {
      soundManager.playClick();
      this.activeConsumable = null;
      applyConsumableToRig(this.playerRig, null);
      this.playerRig.pistolMesh.visible = false;
      this.playerRig.smgMesh.visible = false;
      this.playerRig.shotgunMesh.visible = false;
      this.playerRig.phoneMesh.visible = true;
    }
  }

  returnToTitle() {
    this.titlePanMode = true;
    this.paused = false;
    this.sleepEvent = null;
    this.cleanupBirthAmbulanceEvent();
    this.playerDownTimer = 0;
    this.playerHitCooldown = 0;
    this.playerHitVel.set(0, 0, 0);
    resetHumanoidPose(this.playerRig, this.playerYaw);
    this.phoneOpen = false;
    this.phoneCamActive = false;
    this.phoneAnim = 0;
    this.activeConsumable = null;
    applyConsumableToRig(this.playerRig, null);
    this.playerRig.phoneMesh.visible = false;
    soundManager.stopEngine();
    soundManager.stopSiren();
    soundManager.stopAmbulanceSiren();
  }

  setCity(nextCityId: KurdistanCityId) {
    if (nextCityId === this.cityId) return;
    this.cityId = nextCityId;
    this.settings.cityId = nextCityId;
    this.sleepEvent = null;
    this.spouseTeaEvent = null;
    this.cleanupBirthAmbulanceEvent();
    this.playerDownTimer = 0;
    this.playerHitCooldown = 0;
    this.playerHitVel.set(0, 0, 0);
    resetHumanoidPose(this.playerRig, this.playerYaw);
    this.forceExitVehicleImmediate();
    this.exitOwnedHouse();
    this.cancelMission();
    this.activeProposal = null;
    for (let i = this.activeRescues.length - 1; i >= 0; i--) {
      this.cleanupAmbulanceRescue(i);
    }
    for (const ed of this.ejectedDrivers) {
      this.scene.remove(ed.rig.root);
    }
    this.ejectedDrivers = [];
    this.scene.remove(this.world.worldGroup);
    this.world = buildCityWorld(this.scene, this.textures, !this.isSoftwareGl, nextCityId);
    this.refreshHouseMarkers();
    this.syncFamilyBabyModels();
    const cDef = getKurdistanCity(nextCityId);
    for (const npc of this.npcs) {
      npc.rig.teaTrayGroup.visible = false;
      if (npc.isPolice) {
        npc.roleCkb = cDef.policeRoleCkb;
        npc.roleEn = cDef.policeRoleEn;
      } else if (npc.variant === 'woman') {
        npc.roleCkb = cDef.ladyRoleCkb;
        npc.roleEn = cDef.ladyRoleEn;
      } else if (npc.variant === 'child' && npc.soccerPitchId === null) {
        npc.roleCkb = cDef.kidRoleCkb;
        npc.roleEn = cDef.kidRoleEn;
      } else if (npc.variant === 'man') {
        npc.roleCkb = cDef.residentRoleCkb;
        npc.roleEn = cDef.residentRoleEn;
      }
    }
    this.pushHudState();
  }

  isLowPerfMode(): boolean {
    return this.lowPerfAuto || this.settings.fpsLimit === 20 || this.settings.graphicsQuality === 'mobile';
  }

  private applyPerformanceProfile() {
    if (!this.renderer || !this.camera) return;
    const lowPerf = this.isLowPerfMode();
    const dpr = window.devicePixelRatio || 1;
    const targetRatio = this.isSoftwareGl
      ? 1
      : this.settings.fpsLimit === 20 || (this.lowPerfAuto && this.settings.graphicsQuality === 'mobile')
      ? Math.min(dpr, 0.88)
      : lowPerf
      ? 1
      : Math.min(dpr, 1.5);

    if (Math.abs(this.renderer.getPixelRatio() - targetRatio) > 0.02) {
      this.renderer.setPixelRatio(targetRatio);
      const width = this.container.clientWidth || window.innerWidth;
      const height = this.container.clientHeight || window.innerHeight;
      this.renderer.setSize(width, height, false);
    }

    const enableShadows =
      !this.isSoftwareGl &&
      this.settings.graphicsQuality === 'high' &&
      this.settings.fpsLimit !== 20 &&
      !this.lowPerfAuto;
    this.renderer.shadowMap.enabled = enableShadows;
    if (this.sunLight) {
      this.sunLight.castShadow = enableShadows;
      const nextRes = enableShadows ? 1536 : 512;
      if (this.sunLight.shadow.mapSize.width !== nextRes) {
        this.sunLight.shadow.mapSize.width = nextRes;
        this.sunLight.shadow.mapSize.height = nextRes;
        this.sunLight.shadow.map?.dispose();
        this.sunLight.shadow.map = null;
      }
    }

    const targetFar = lowPerf ? 280 : 440;
    if (this.camera.far !== targetFar) {
      this.camera.far = targetFar;
      this.camera.updateProjectionMatrix();
    }
    if (this.skyDomeMesh) {
      this.skyDomeMesh.scale.setScalar(lowPerf ? 0.58 : 1.0);
    }
    if (this.skyUniforms) {
      this.skyUniforms.uFastSky.value = lowPerf ? 1.0 : 0.0;
    }
    if (this.rainMesh) {
      this.rainMesh.count = lowPerf ? 150 : this.rainDrops.length;
    }
  }

  updateSettings(next: GameSettings) {
    const prevCity = this.cityId;
    this.settings = { ...next };
    soundManager.setEnabled(next.soundEnabled);
    if (next.weatherMode === 'sunny') this.weather = 'sunny';
    if (next.weatherMode === 'rain') this.weather = 'rain';
    if (next.graphicsQuality === 'high' && next.fpsLimit >= 30) {
      this.lowPerfAuto = false;
      this.lowPerfSamples = 0;
    }
    this.applyPerformanceProfile();
    if (next.cityId && next.cityId !== prevCity) {
      this.setCity(next.cityId);
    }
  }

  exportSaveSlot(slotId: number, playerName?: string): SaveSlotData {
    const pos = this.activeVehicle
      ? this.activeVehicle.pos
      : this.hidingHouseId
      ? this.houseReturnPos
      : this.playerPos;
    const data: SaveSlotData = {
      id: slotId,
      savedAt: new Date().toLocaleString(),
      playerName: playerName || undefined,
      cityId: this.cityId,
      cash: this.cash,
      health: this.health,
      timeOfDay: this.settings.timeOfDay,
      weather: this.weather,
      playerPos: [pos.x, 0.14, pos.z],
      playerYaw: this.playerYaw,
      customization: { ...this.customization },
      ownedVehicles: [...this.ownedVehicles],
      selectedVehicleColor: this.selectedVehicleColor,
      ownedGadgets: [...this.ownedGadgets],
      ownedHouses: [...this.ownedHouses],
      completedMissions: this.completedMissions,
      completedMissionTypes: [...this.completedMissionTypes],
      highScoreBasketball: this.highScoreBasketball,
      playerSpouse: this.playerSpouse ? { ...this.playerSpouse } : null,
      girlContacts: this.girlContacts.map((c) => ({ ...c })),
      gameDay: this.gameDay,
      hairGrowthDays: this.hairGrowthDays,
      spouseFollowMode: this.spouseFollowMode,
      childFollowMode: this.childFollowMode,
      familyBaby: this.familyBaby ? { ...this.familyBaby } : null,
      bankBalance: this.bankBalance,
      hasAtmCard: this.hasAtmCard,
    };
    localStorage.setItem(`arez_city_save_${slotId}`, JSON.stringify(data));
    this.showToast('یاری پاشەکەوت کرا!', 'Game Saved!', 'good');
    return data;
  }

  loadSaveSlot(data: SaveSlotData) {
    if (data.cityId && data.cityId !== this.cityId) {
      this.setCity(data.cityId);
    }
    this.sleepEvent = null;
    this.spouseTeaEvent = null;
    this.world.houseBedBlanket.position.set(4.5, 0.89, -2.85);
    this.world.houseBedBlanket.scale.set(1, 1, 1);
    this.cleanupBirthAmbulanceEvent();
    this.playerDownTimer = 0;
    this.playerHitVel.set(0, 0, 0);
    this.activeProposal = null;
    for (let i = this.activeRescues.length - 1; i >= 0; i--) {
      this.cleanupAmbulanceRescue(i);
    }
    this.forceExitVehicleImmediate();
    this.exitOwnedHouse();
    this.cancelMission();
    this.cash = data.cash;
    this.bankBalance = data.bankBalance ?? 0;
    this.hasAtmCard = Boolean(data.hasAtmCard);
    this.salaryCooldownSec = 0;
    this.health = data.health;
    this.settings.timeOfDay = data.timeOfDay;
    this.weather = data.weather;
    this.gameDay = data.gameDay ?? 1;
    this.hairGrowthDays = data.hairGrowthDays ?? 0;
    this.spouseFollowMode = data.spouseFollowMode ?? 'follow';
    this.childFollowMode = data.childFollowMode ?? 'follow';
    this.familyBaby = data.familyBaby ? { ...data.familyBaby } : null;
    this.playerPos.set(data.playerPos[0], data.playerPos[1], data.playerPos[2]);
    this.playerYaw = data.playerYaw;
    this.customization = { gender: 'boy', ...data.customization };
    if (this.playerRig.isFemale !== (this.customization.gender === 'girl')) {
      this.rebuildPlayerRig();
    } else {
      applyCustomizationToRig(this.playerRig, this.customization);
      applyHairGrowthToRig(this.playerRig, this.hairGrowthDays, this.customization);
    }
    resetHumanoidPose(this.playerRig, this.playerYaw);
    this.ownedVehicles = [...data.ownedVehicles];
    this.selectedVehicleColor = data.selectedVehicleColor;
    this.ownedGadgets = [...data.ownedGadgets];
    this.ownedHouses = data.ownedHouses ? [...data.ownedHouses] : [];
    this.refreshHouseMarkers();
    this.completedMissions = data.completedMissions;
    this.completedMissionTypes = data.completedMissionTypes ? [...data.completedMissionTypes] : [];
    this.highScoreBasketball = data.highScoreBasketball;
    this.playerSpouse = data.playerSpouse ? { ...data.playerSpouse } : null;
    this.girlContacts = data.girlContacts ? data.girlContacts.map((c) => ({ ...c })) : [];
    for (const n of this.npcs) {
      n.marriedToPlayer = Boolean(this.playerSpouse && n.index === this.playerSpouse.npcIndex);
      if (n.marriedToPlayer && this.playerSpouse) {
        n.marayiAmount = this.playerSpouse.marayiAmount;
        n.isPregnant = Boolean(this.playerSpouse.isPregnant && n.variant === 'woman');
        if (this.spouseFollowMode === 'home') {
          n.pos.set(HOUSE_INTERIOR.x - 5.1, HOUSE_INTERIOR.y, HOUSE_INTERIOR.z - 0.2);
          n.yaw = Math.PI / 2;
          n.rig.root.visible = false;
          n.shadowMesh.visible = false;
        }
      } else {
        n.isPregnant = false;
      }
      n.rig.weddingRingGroup.visible = n.marriedToPlayer || n.marriedToNpcIndex !== null;
      n.rig.pregnantBellyGroup.visible = n.isPregnant;
      n.rig.sashMesh.scale.set(n.isPregnant ? 1.08 : 1, 1, n.isPregnant ? 1.24 : 1);
      resetHumanoidPose(n.rig, n.yaw);
    }
    this.syncFamilyBabyModels();
    this.playerRig.weddingRingGroup.visible = Boolean(this.playerSpouse);
    this.wantedStars = 0;
    this.bustedProgress = 0;
    this.isHiding = false;
    this.stealthClearProgress = 0;
    this.titlePanMode = false;
    this.paused = false;
    this.showToast('پاشەکەوت هێنرایەوە!', 'Save Loaded!', 'good');
  }

  getCustomization(): PlayerCustomization {
    return { ...this.customization };
  }

  getSettings(): GameSettings {
    return { ...this.settings };
  }

  getMinimapSnapshot(): MinimapSnapshot {
    const px = this.activeVehicle
      ? this.activeVehicle.pos.x
      : this.hidingHouseId
      ? this.houseReturnPos.x
      : this.playerPos.x;
    const pz = this.activeVehicle
      ? this.activeVehicle.pos.z
      : this.hidingHouseId
      ? this.houseReturnPos.z
      : this.playerPos.z;
    const pyaw = this.activeVehicle ? this.activeVehicle.yaw : this.playerYaw;
    const amb = this.activeRescues[0]?.ambulance;
    const housesKey = `${this.cityId}:${this.ownedHouses.join(',')}`;
    if (this.minimapCacheCity !== this.cityId) {
      this.minimapCacheCity = this.cityId;
      this.minimapCacheAtms = this.world.atms.map((a) => ({ x: a.x, z: a.z }));
      this.minimapCacheShops = this.world.shops.map((s) => ({ x: s.x, z: s.z, type: s.type }));
      this.minimapCacheMissions = this.world.missions.map((m) => ({ x: m.x, z: m.z, type: m.type }));
    }
    if (this.minimapCacheHousesKey !== housesKey) {
      this.minimapCacheHousesKey = housesKey;
      this.minimapCacheHouses = this.world.houses.map((h) => ({
        id: h.id,
        x: h.x,
        z: h.z,
        owned: this.ownedHouses.includes(h.id),
      }));
    }
    return {
      playerX: px,
      playerZ: pz,
      playerYaw: pyaw,
      waypointX: this.activeMission ? this.activeMission.markerMesh.position.x : null,
      waypointZ: this.activeMission ? this.activeMission.markerMesh.position.z : null,
      customWaypointX: this.customWaypoint ? this.customWaypoint.x : null,
      customWaypointZ: this.customWaypoint ? this.customWaypoint.z : null,
      hospital: this.world.hospitalPos,
      ambulance: amb ? { x: amb.pos.x, z: amb.pos.z } : null,
      atms: this.minimapCacheAtms,
      vehicles: this.vehicles.slice(0, 26).map((v) => ({
        x: v.pos.x,
        z: v.pos.z,
        isPolice: v.isPolice,
      })),
      shops: this.minimapCacheShops,
      missions: this.minimapCacheMissions,
      houses: this.minimapCacheHouses,
    };
  }

  showToast(textCkb: string, textEn: string, tone: 'good' | 'warn' | 'info') {
    this.currentToast = { id: this.toastId++, textCkb, textEn, tone };
    this.toastTimer = 3.2;
  }

  // Main Game Loop with 20/30/60 FPS limiter, adaptive low-FPS protection & Software WebGL afterDraw
  private startLoop() {
    this.lastTime = performance.now();
    const tick = () => {
      if (this.disposed) return;

      const now = performance.now();
      const rawDt = Math.max(0.001, (now - this.lastTime) / 1000);
      this.lastTime = now;

      const targetFrameTime = 1 / this.settings.fpsLimit;
      this.accumulator += Math.min(rawDt, 0.12);

      if (this.isSoftwareGl || this.accumulator >= targetFrameTime * 0.85) {
        const dt = Math.min(this.isSoftwareGl ? Math.max(rawDt, 0.016) : this.accumulator, 0.055);
        this.accumulator = this.isSoftwareGl
          ? 0
          : Math.max(0, Math.min(this.accumulator - targetFrameTime, targetFrameTime * 0.45));
        this.perfFrameCounter = (this.perfFrameCounter + 1) % 60;

        this.fpsCounterFrames++;
        this.fpsCounterTime += rawDt;
        if (this.fpsCounterTime >= 0.6) {
          this.fpsActual = Math.round(this.fpsCounterFrames / this.fpsCounterTime);
          this.fpsCounterFrames = 0;
          this.fpsCounterTime = 0;

          if (!this.isSoftwareGl && !this.paused && !this.titlePanMode) {
            if (this.fpsActual <= 23) {
              this.lowPerfSamples++;
              if (this.lowPerfSamples >= 3 && !this.lowPerfAuto) {
                this.lowPerfAuto = true;
                this.applyPerformanceProfile();
              }
            } else if (this.fpsActual >= 36 && this.lowPerfSamples > 0) {
              this.lowPerfSamples = Math.max(0, this.lowPerfSamples - 1);
            }
          }
        }

        if (!this.paused) {
          this.updateSimulation(dt, now * 0.001);
        } else if (!this.titlePanMode && (this.phoneOpen || this.phoneAnim > 0.001 || this.phoneCamActive)) {
          this.updatePhonePose(dt, now * 0.001);
          this.updateCamera(dt);
        }
        this.renderer.render(this.scene, this.camera);
      }

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.afterDraw(tick);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private updateSimulation(dt: number, elapsedSec: number) {
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      return;
    }

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.currentToast = null;
    }
    if (this.npcChatCooldown > 0) {
      this.npcChatCooldown = Math.max(0, this.npcChatCooldown - dt);
    }

    // 1. Day/Night Cycle & Weather
    this.updateDayNightAndWeather(dt, elapsedSec);

    // 2. Title Screen live pan vs Active Play
    if (this.titlePanMode) {
      this.titleAngle += dt * 0.12;
      this.camera.position.set(Math.cos(this.titleAngle) * 78, 36, Math.sin(this.titleAngle) * 78);
      this.camera.lookAt(0, 6, 0);
      this.updateTrafficAndNpcs(dt, elapsedSec);
      return;
    }

    // 3. Player, Phone Taxi Ride, Vehicle Transition, or Active Vehicle Physics
    if (this.taxiRide.phase !== 'idle') {
      this.updateTaxiSystem(dt, elapsedSec);
    }
    const taxiControlsPlayer =
      this.taxiRide.phase === 'boarding' ||
      this.taxiRide.phase === 'choosing_dest' ||
      this.taxiRide.phase === 'driving' ||
      this.taxiRide.phase === 'exiting';

    const birthSceneControlsPlayer =
      this.birthAmbulanceEvent !== null &&
      ['doctor_walk', 'handover', 'await_naming'].includes(this.birthAmbulanceEvent.phase);

    const physSteps = dt > 0.026 ? Math.min(3, Math.ceil(dt / 0.022)) : 1;
    const subDt = dt / physSteps;

    if (taxiControlsPlayer) {
      // Handled inside updateTaxiSystem
    } else if (birthSceneControlsPlayer) {
      // Driven inside updateBirthAmbulanceScene
    } else if (this.sleepEvent) {
      this.updateSleepSequence(dt, elapsedSec);
    } else if (this.vehicleTransition) {
      this.updateVehicleTransition(dt);
    } else if (this.activeVehicle) {
      for (let s = 0; s < physSteps && this.activeVehicle; s++) {
        this.updatePlayerDriving(subDt);
        this.resolveAllVehicleCollisions();
      }
    } else {
      for (let s = 0; s < physSteps && !this.activeVehicle && !this.vehicleTransition; s++) {
        this.updatePlayerOnFoot(subDt);
      }
    }

    this.updatePhonePose(dt, elapsedSec);

    // 4. Traffic, Solid Vehicle Physics, Ambulance Rescues, Birth Scene, Carjacked Drivers, NPCs, Baby, Police & Missions
    if (this.salaryCooldownSec > 0) {
      this.salaryCooldownSec = Math.max(0, this.salaryCooldownSec - dt);
    }
    if (this.birthAmbulanceEvent) {
      this.updateBirthAmbulanceScene(dt, elapsedSec);
    }
    this.updateTrafficAndNpcs(dt, elapsedSec);
    this.updateFamilyBaby(dt, elapsedSec);
    if (!this.activeVehicle || physSteps === 1) {
      this.resolveAllVehicleCollisions();
    }
    this.updateAmbulanceRescues(dt, elapsedSec);
    this.updateEjectedDrivers(dt);
    this.updatePoliceSystem(dt, elapsedSec);
    this.updateProjectiles(dt);
    this.updatePickupsAndMissions(dt, elapsedSec);

    // Autonomous NPC-to-NPC Marriage & Wedding Confetti + Shayi Music
    this.nextAutoMarriageTimer -= dt;
    if (this.nextAutoMarriageTimer <= 0) {
      this.nextAutoMarriageTimer = 52 + Math.random() * 25;
      if (!this.shayiEvent) {
        this.arrangeNpcMarriage();
      }
    }

    if (this.shayiEvent && elapsedSec >= this.shayiEvent.endTime) {
      this.shayiEvent = null;
    }

    for (let i = this.weddingParticles.length - 1; i >= 0; i--) {
      const p = this.weddingParticles[i];
      p.life -= dt;
      p.vel.y -= 9.5 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += dt * 7;
      p.mesh.rotation.y += dt * 5;
      if (p.life <= 0 || p.mesh.position.y < 0.08) {
        this.scene.remove(p.mesh);
        this.weddingParticles.splice(i, 1);
      }
    }

    const activePos = this.activeVehicle ? this.activeVehicle.pos : this.playerPos;
    const nearShayi =
      this.isDancingShayi ||
      (this.shayiEvent !== null && activePos.distanceTo(this.shayiEvent.center) < 34);
    soundManager.updateShayiMusic(!this.paused && !this.titlePanMode && nearShayi);

    // 5. Camera Choreography
    this.updateCamera(dt);

    // 6. Push HUD snapshot throttled appropriately for smooth low-FPS mobile phones
    const nowMs = performance.now();
    const hudInterval = this.isLowPerfMode() ? 130 : 70;
    if (nowMs - this.lastHudPush > hudInterval) {
      this.lastHudPush = nowMs;
      this.pushHudState();
    }
  }

  private updateDayNightAndWeather(dt: number, elapsedSec: number) {
    if (this.settings.autoTimeCycle && !this.titlePanMode) {
      const prevTime = this.settings.timeOfDay;
      // Full 24h day every ~4 minutes
      this.settings.timeOfDay = (this.settings.timeOfDay + dt * 0.1) % 24;
      if (prevTime > this.settings.timeOfDay && !this.sleepEvent) {
        this.advanceOneDay();
      }
    }

    // Gentle active pregnancy progression while exploring (~45s = +1 day if player hasn't slept)
    if (!this.titlePanMode && this.playerSpouse?.isPregnant && !this.playerSpouse.laborReady && !this.sleepEvent) {
      this.pregnancyDayTimer += dt;
      if (this.pregnancyDayTimer >= 45) {
        this.pregnancyDayTimer = 0;
        this.advanceOneDay();
      }
    } else {
      this.pregnancyDayTimer = 0;
    }

    if (this.settings.weatherMode === 'auto') {
      this.weatherTimer -= dt;
      if (this.weatherTimer <= 0) {
        this.weather = this.weather === 'sunny' ? 'rain' : 'sunny';
        this.weatherTimer = this.weather === 'rain' ? 35 : 85;
      }
    }

    const t = this.settings.timeOfDay;
    // Sun elevation angle (-1 night, +1 noon)
    const sunAngle = ((t - 6) / 24) * Math.PI * 2;
    const elev = Math.sin(sunAngle);
    const isNight = elev < -0.05;
    const isRain = this.weather === 'rain';

    // Atmospheric Sky & Fog palettes (Photorealistic Mediterranean/Kurdistan light)
    if (elev > 0.25) {
      _skyColor.set(isRain ? '#5b6776' : '#a8cae8');
      _sunColor.set('#fff5e0');
      _hemiSky.set(isRain ? '#8a99ab' : '#c4def5');
      _hemiGround.set('#6b705c');
      this.skyUniforms.uTopColor.value.set(isRain ? '#2f3a48' : '#1d4f91');
      this.skyUniforms.uHorizonColor.value.set(isRain ? '#647180' : '#cfe3f5');
      this.skyUniforms.uSunColor.value.set(isRain ? '#cbd5e1' : '#fff5dc');
      this.skyUniforms.uCloudDensity.value = isRain ? 0.96 : 0.42;
      this.skyUniforms.uStarIntensity.value = 0.0;
      this.renderer.toneMappingExposure = isRain ? 1.0 : 1.12;
      this.scene.environmentIntensity = isRain ? 0.85 : 1.18;
    } else if (elev > -0.1) {
      _skyColor.set(isRain ? '#424d5c' : '#d98a5f');
      _sunColor.set('#ffbc7a');
      _hemiSky.set(isRain ? '#6b7280' : '#e09a70');
      _hemiGround.set('#3d3834');
      this.skyUniforms.uTopColor.value.set('#22244a');
      this.skyUniforms.uHorizonColor.value.set(isRain ? '#475569' : '#eba06c');
      this.skyUniforms.uSunColor.value.set('#ffd096');
      this.skyUniforms.uCloudDensity.value = isRain ? 0.95 : 0.56;
      this.skyUniforms.uStarIntensity.value = 0.12;
      this.renderer.toneMappingExposure = 1.06;
      this.scene.environmentIntensity = 0.95;
    } else {
      _skyColor.set('#0b1322');
      _sunColor.set('#8ab4e8');
      _hemiSky.set('#1a2538');
      _hemiGround.set('#11151d');
      this.skyUniforms.uTopColor.value.set('#030712');
      this.skyUniforms.uHorizonColor.value.set('#111d30');
      this.skyUniforms.uSunColor.value.set('#9ec5f0');
      this.skyUniforms.uCloudDensity.value = isRain ? 0.92 : 0.28;
      this.skyUniforms.uStarIntensity.value = isRain ? 0.0 : 0.95;
      this.renderer.toneMappingExposure = 1.24;
      this.scene.environmentIntensity = 0.62;
    }
    this.skyUniforms.uTime.value = elapsedSec;

    _fogColor.copy(_skyColor);
    (this.scene.background as THREE.Color).lerp(_skyColor, 0.08);
    const fog = this.scene.fog as THREE.FogExp2;
    fog.color.lerp(_fogColor, 0.08);
    fog.density = isRain ? 0.0066 : elev > 0.25 ? 0.0041 : 0.0052;

    const targetPos =
      this.taxiRide.phase !== 'idle' && this.taxiRide.phase !== 'approaching' && this.taxiRide.vehicle
        ? this.taxiRide.vehicle.pos
        : this.activeVehicle
        ? this.activeVehicle.pos
        : this.playerPos;

    this.skyDomeMesh.position.copy(targetPos);
    this.skyUniforms.uSunDir.value
      .set(Math.cos(sunAngle) * 0.65, Math.max(0.08, Math.abs(elev)), 0.35)
      .normalize();

    this.sunLight.position.set(
      targetPos.x + Math.cos(sunAngle) * 65,
      Math.max(18, Math.abs(elev) * 82),
      targetPos.z + 32
    );
    this.sunLight.target.position.set(targetPos.x, 0, targetPos.z);
    this.sunLight.color.copy(_sunColor);
    this.sunLight.intensity = isNight ? 0.68 : isRain ? 1.05 : 2.1;

    this.rimLight.position.set(
      targetPos.x - Math.cos(sunAngle) * 45,
      32,
      targetPos.z - 35
    );
    this.rimLight.color.set(isNight ? '#4c88c4' : elev <= 0.25 ? '#d98a82' : '#9ec5f0');
    this.rimLight.intensity = isNight ? 0.34 : 0.44;

    this.hemiLight.color.copy(_hemiSky);
    this.hemiLight.groundColor.copy(_hemiGround);
    this.hemiLight.intensity = isNight ? 0.46 : 0.78;

    // Night emissive lights on buildings, streetlights & warm pavement light pools
    const lampGlow = isNight ? 1.65 : elev <= 0.25 ? 0.72 : 0.08;
    this.world.streetLampBulbMat.emissiveIntensity = lampGlow;
    this.world.streetLampPoolMat.opacity = isNight ? 0.36 : elev <= 0.25 ? 0.14 : 0.0;
    const winGlow = isNight ? 0.92 : elev <= 0.25 ? 0.28 : 0.05;
    for (const wm of this.world.buildingWindowMats) {
      wm.emissiveIntensity = winGlow;
    }

    // Wet road reflection look during rain
    this.world.roadMat.roughness = isRain ? 0.28 : 0.92;
    this.world.roadMat.metalness = isRain ? 0.28 : 0.06;

    // Live shimmering ocean ripples via UV drift
    this.textures.waterBump.offset.x = (elapsedSec * 0.025) % 1;
    this.textures.waterBump.offset.y = (elapsedSec * 0.015) % 1;

    // Rain particle animation
    this.rainMesh.visible = isRain && !this.titlePanMode;
    soundManager.updateRain(isRain && !this.titlePanMode && !this.paused);
    if (this.rainMesh.visible) {
      const center = targetPos;
      const activeRainCount = Math.min(this.rainDrops.length, this.rainMesh.count);
      for (let i = 0; i < activeRainCount; i++) {
        const drop = this.rainDrops[i];
        drop.y -= drop.speed * dt;
        if (drop.y < 0) {
          drop.y = 26 + Math.random() * 6;
          drop.x = (Math.random() - 0.5) * 60;
          drop.z = (Math.random() - 0.5) * 60;
        }
        _dummy.position.set(center.x + drop.x, drop.y, center.z + drop.z);
        _dummy.rotation.set(0, 0, 0.08);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        this.rainMesh.setMatrixAt(i, _dummy.matrix);
      }
      this.rainMesh.instanceMatrix.needsUpdate = true;
    }

    // Gentle ocean/river wave shimmer & Baba Gurgur Eternal Flame pulse
    this.world.waterMesh.position.y = -0.02 + Math.sin(elapsedSec * 1.4) * 0.04;
    if (this.world.babaFlameMesh) {
      const flicker = 1 + Math.sin(elapsedSec * 9.5) * 0.16;
      this.world.babaFlameMesh.scale.set(1, flicker, 1);
      this.world.babaFlameMesh.rotation.y = elapsedSec * 1.6;
    }
  }

  private updateSleepSequence(dt: number, elapsedSec: number) {
    const se = this.sleepEvent;
    if (!se) return;

    se.elapsed += dt;
    const p = Math.min(1, se.elapsed / se.duration);
    const ix = HOUSE_INTERIOR.x;
    const iz = HOUSE_INTERIOR.z;

    const playerBedPos = _v1.set(ix + 4.02, 1.08, iz - 2.95);
    const spouseBedPos = _v2.set(ix + 4.98, 1.08, iz - 2.95);
    const wakePlayerPos = _v3.set(ix + 2.35, HOUSE_INTERIOR.y, iz - 2.35);

    const spouseNpc = se.hasSpouse && this.playerSpouse ? this.npcs[this.playerSpouse.npcIndex] : null;
    this.playerRig.dastmalMesh.visible = false;

    // Pull bed blanket completely up over both heads while sleeping, then slide down upon waking
    const pullA = smoothstep01(0.18, 0.3, p);
    const uncoverA = smoothstep01(0.75, 0.85, p);
    const coverAmt = pullA * (1 - uncoverA);
    const underBlanket = pullA > 0.72 && uncoverA < 0.28;
    const breathBumps = underBlanket ? Math.sin(elapsedSec * 2.4) * 0.06 : 0;

    this.world.houseBedBlanket.position.set(
      4.5,
      THREE.MathUtils.lerp(0.89, 1.14, coverAmt),
      THREE.MathUtils.lerp(-2.85, -3.42, coverAmt)
    );
    this.world.houseBedBlanket.scale.set(
      THREE.MathUtils.lerp(1, 1.03, coverAmt),
      THREE.MathUtils.lerp(1, 1.68, coverAmt) + breathBumps,
      THREE.MathUtils.lerp(1, 1.48, coverAmt)
    );

    this.playerRig.root.visible = !underBlanket;

    if (p < 0.22) {
      // Climb onto left side of bed cleanly
      const a = smoothstep01(0, 0.22, p);
      this.playerPos.lerpVectors(se.playerStartPos, playerBedPos, a);
      this.playerRig.root.position.copy(this.playerPos);
      this.playerRig.root.rotation.set(-Math.PI * 0.5 * a, lerpAngleRadians(se.playerStartYaw, 0, a), 0);
      this.playerRig.bodyGroup.position.set(0, 0, 0);
      this.playerRig.bodyGroup.rotation.set(0, 0, 0);
      this.playerRig.leftArm.rotation.set(-0.22 * a, 0, 0.1 * a);
      this.playerRig.rightArm.rotation.set(-0.22 * a, 0, -0.1 * a);
      this.playerRig.leftLeg.rotation.set(0, 0, 0);
      this.playerRig.rightLeg.rotation.set(0, 0, 0);
      this.playerRig.leftShin.rotation.x = 0.06;
      this.playerRig.rightShin.rotation.x = 0.06;
      this.playerShadowMesh.visible = false;

      if (spouseNpc) {
        spouseNpc.pos.lerpVectors(se.spouseStartPos, spouseBedPos, a);
        spouseNpc.rig.root.visible = !underBlanket;
        spouseNpc.rig.root.position.copy(spouseNpc.pos);
        spouseNpc.rig.root.rotation.set(-Math.PI * 0.5 * a, lerpAngleRadians(se.spouseStartYaw, 0, a), 0);
        spouseNpc.rig.bodyGroup.position.set(0, 0, 0);
        spouseNpc.rig.bodyGroup.rotation.set(0, 0, 0);
        spouseNpc.rig.leftArm.rotation.set(-0.22 * a, 0, 0.1 * a);
        spouseNpc.rig.rightArm.rotation.set(-0.22 * a, 0, -0.1 * a);
        spouseNpc.rig.leftLeg.rotation.set(0, 0, 0);
        spouseNpc.rig.rightLeg.rotation.set(0, 0, 0);
        spouseNpc.shadowMesh.visible = false;
      }
    } else if (p < 0.78) {
      // Sleeping side by side completely hidden beneath the pulled-up quilt as night transitions to morning
      const sleepAlpha = smoothstep01(0.22, 0.78, p);
      this.settings.timeOfDay = (se.baseTimeOfDay + 8 * sleepAlpha) % 24;
      const breath = Math.sin(elapsedSec * 2.1);

      this.playerPos.copy(playerBedPos);
      this.playerRig.root.position.copy(playerBedPos);
      this.playerRig.root.rotation.set(-Math.PI / 2, 0, 0);
      this.playerRig.bodyGroup.position.set(0, 0, breath * 0.015);
      this.playerRig.bodyGroup.rotation.set(0, spouseNpc ? 0.16 : 0, 0);
      this.playerRig.headGroup.rotation.set(0.08, spouseNpc ? 0.24 : 0, 0);
      this.playerRig.leftArm.rotation.set(-0.18, 0, 0.08);
      this.playerRig.leftForearm.rotation.x = -0.35;
      this.playerRig.rightArm.rotation.set(-0.28, 0, spouseNpc ? -0.38 : -0.08);
      this.playerRig.rightForearm.rotation.x = -0.45;
      this.playerRig.leftLeg.rotation.set(0.03, 0, 0);
      this.playerRig.rightLeg.rotation.set(0.03, 0, 0);
      this.playerShadowMesh.visible = false;

      if (spouseNpc) {
        spouseNpc.rig.root.visible = !underBlanket;
        spouseNpc.pos.copy(spouseBedPos);
        spouseNpc.rig.root.position.copy(spouseBedPos);
        spouseNpc.rig.root.rotation.set(-Math.PI / 2, 0, 0);
        spouseNpc.rig.bodyGroup.position.set(0, 0, -breath * 0.015);
        spouseNpc.rig.bodyGroup.rotation.set(0, -0.18, 0);
        spouseNpc.rig.headGroup.rotation.set(0.08, -0.26, 0);
        spouseNpc.rig.leftArm.rotation.set(-0.34, 0, 0.36);
        spouseNpc.rig.leftForearm.rotation.x = -0.48;
        spouseNpc.rig.rightArm.rotation.set(-0.16, 0, -0.08);
        spouseNpc.rig.rightForearm.rotation.x = -0.32;
        spouseNpc.rig.leftLeg.rotation.set(0.04, 0, 0);
        spouseNpc.rig.rightLeg.rotation.set(0.04, 0, 0);
        spouseNpc.shadowMesh.visible = false;

        // Soft floating heart/golden sparkles while sleeping together
        if (Math.random() < dt * 2.2) {
          this.spawnWeddingConfetti(_v3.set(ix + 4.5, 0.4, iz - 3.3));
        }
      }
    } else {
      // Waking up together! Advance day, grow hair/beard naturally, & trigger pregnancy if married!
      if (!se.triggeredPregnancy) {
        se.triggeredPregnancy = true;
        this.settings.timeOfDay = (se.baseTimeOfDay + 8) % 24;
        this.health = 100;
        this.wantedStars = 0;
        this.bustedProgress = 0;
        this.stealthClearProgress = 0;

        if (spouseNpc && spouseNpc.variant === 'woman') {
          if (!spouseNpc.isPregnant && !this.familyBaby) {
            this.gameDay += 1;
            this.hairGrowthDays = Math.min(8, this.hairGrowthDays + 1);
            applyHairGrowthToRig(this.playerRig, this.hairGrowthDays, this.customization);
            spouseNpc.isPregnant = true;
            this.pregnancyDayTimer = 0;
            if (this.playerSpouse) {
              this.playerSpouse.isPregnant = true;
              this.playerSpouse.pregnancyDays = 1;
              this.playerSpouse.laborReady = false;
            }
            spouseNpc.rig.pregnantBellyGroup.visible = true;
            spouseNpc.rig.sashMesh.scale.set(1.08, 1, 1.24);
            const contact = this.girlContacts.find((c) => c.npcIndex === spouseNpc.index);
            if (contact) {
              contact.isPregnant = true;
              contact.isMarriedToPlayer = true;
            }
            soundManager.playRomanticChime();
            this.spawnWeddingConfetti(_v3.set(ix + 3.2, 0.6, iz - 3.0));
            this.showToast(
              `بەیانی باش! پیرۆزە، ${spouseNpc.nameCkb} ئێستا دووگیانە (ڕۆژی ١/٣)! 🤰❤️`,
              `Good morning! Congratulations — ${spouseNpc.nameEn} is now pregnant (Day 1/3)!`,
              'good'
            );
          } else {
            this.advanceOneDay();
          }
        } else {
          soundManager.playCash();
          if (this.familyBaby) {
            this.advanceOneDay();
          } else {
            this.advanceOneDay(true);
            this.showToast(
              `بەیانی باش (ڕۆژی ${this.gameDay})! پشووت دا و قژ و ڕیشت کەمێک گەشەیان کرد ☀️`,
              `Good morning (Day ${this.gameDay})! Well rested & hair/beard grew naturally ☀️`,
              'good'
            );
          }
        }
      }

      const w = smoothstep01(0.78, 1.0, p);
      this.playerPos.lerpVectors(playerBedPos, wakePlayerPos, w);
      this.playerYaw = lerpAngleRadians(0, -Math.PI * 0.45, w);
      this.playerRig.root.position.copy(this.playerPos);
      this.playerRig.root.rotation.set(-Math.PI * 0.5 * (1 - w), this.playerYaw * w, 0);
      this.playerRig.bodyGroup.rotation.set(0, 0, 0);
      this.playerRig.headGroup.rotation.set(0, 0, 0);
      this.playerShadowMesh.visible = w > 0.6;
      this.playerShadowMesh.position.set(this.playerPos.x, HOUSE_INTERIOR.y + 0.02, this.playerPos.z);

      if (spouseNpc) {
        spouseNpc.rig.root.visible = !underBlanket;
        const wakeSpousePos = _v3.set(ix + 2.35, HOUSE_INTERIOR.y, iz - 3.6);
        spouseNpc.pos.lerpVectors(spouseBedPos, wakeSpousePos, w);
        spouseNpc.yaw = -Math.PI * 0.55;
        spouseNpc.rig.root.position.copy(spouseNpc.pos);
        spouseNpc.rig.root.rotation.set(-Math.PI * 0.5 * (1 - w), spouseNpc.yaw * w, 0);
        spouseNpc.rig.bodyGroup.rotation.set(-0.05 * w, 0, 0);
        spouseNpc.rig.headGroup.rotation.set(0, 0, 0);
        if (spouseNpc.isPregnant) {
          spouseNpc.rig.leftArm.rotation.set(-0.48 * w, 0, 0.22 * w);
          spouseNpc.rig.leftForearm.rotation.x = -0.96 * w;
          spouseNpc.rig.leftForearm.rotation.z = 0.44 * w;
          spouseNpc.rig.rightArm.rotation.set(-0.48 * w, 0, -0.22 * w);
          spouseNpc.rig.rightForearm.rotation.x = -0.96 * w;
          spouseNpc.rig.rightForearm.rotation.z = -0.44 * w;
        }
        spouseNpc.shadowMesh.visible = w > 0.6;
        spouseNpc.shadowMesh.position.set(spouseNpc.pos.x, HOUSE_INTERIOR.y + 0.02, spouseNpc.pos.z);
      }
    }

    if (p >= 1) {
      this.sleepEvent = null;
      this.world.houseBedBlanket.position.set(4.5, 0.89, -2.85);
      this.world.houseBedBlanket.scale.set(1, 1, 1);
      this.playerPos.copy(wakePlayerPos);
      this.playerYaw = -Math.PI * 0.45;
      resetHumanoidPose(this.playerRig, this.playerYaw);
      this.playerRig.root.position.copy(this.playerPos);
      this.playerRig.root.visible = this.cameraMode === 'third';
      this.playerShadowMesh.visible = this.cameraMode === 'third';
      applyWeaponToRig(this.playerRig, this.activeGadget);
      if (spouseNpc) {
        spouseNpc.pos.set(ix + 2.35, HOUSE_INTERIOR.y, iz - 3.6);
        spouseNpc.yaw = Math.PI * 0.45;
        resetHumanoidPose(spouseNpc.rig, spouseNpc.yaw);
        spouseNpc.rig.pregnantBellyGroup.visible = spouseNpc.isPregnant;
        spouseNpc.rig.root.visible = true;
        spouseNpc.shadowMesh.visible = true;
      }
      this.pushHudState();
    }
  }

  private resolveCollisions(pos: THREE.Vector3, radius: number, allowIndoor = false) {
    if (this.hidingHouseId && (pos === this.playerPos || allowIndoor)) {
      pos.x = THREE.MathUtils.clamp(pos.x, HOUSE_INTERIOR.x - HOUSE_INTERIOR.halfW, HOUSE_INTERIOR.x + HOUSE_INTERIOR.halfW);
      pos.z = THREE.MathUtils.clamp(pos.z, HOUSE_INTERIOR.z - HOUSE_INTERIOR.halfD, HOUSE_INTERIOR.z + HOUSE_INTERIOR.halfD);
      for (const c of this.world.interiorColliders) {
        const closestX = THREE.MathUtils.clamp(pos.x, c.minX, c.maxX);
        const closestZ = THREE.MathUtils.clamp(pos.z, c.minZ, c.maxZ);
        const dx = pos.x - closestX;
        const dz = pos.z - closestZ;
        const distSq = dx * dx + dz * dz;
        if (distSq < radius * radius) {
          if (distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            const overlap = radius - dist;
            pos.x += (dx / dist) * overlap;
            pos.z += (dz / dist) * overlap;
          } else {
            pos.z = c.maxZ + radius;
          }
        }
      }
      return;
    }

    pos.x = THREE.MathUtils.clamp(pos.x, -CITY_LIMIT, CITY_LIMIT);
    pos.z = THREE.MathUtils.clamp(pos.z, -CITY_LIMIT, CITY_LIMIT);
    for (const c of this.world.colliders) {
      const closestX = THREE.MathUtils.clamp(pos.x, c.minX, c.maxX);
      const closestZ = THREE.MathUtils.clamp(pos.z, c.minZ, c.maxZ);
      const dx = pos.x - closestX;
      const dz = pos.z - closestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < radius * radius) {
        if (distSq > 0.0001) {
          const dist = Math.sqrt(distSq);
          const overlap = radius - dist;
          pos.x += (dx / dist) * overlap;
          pos.z += (dz / dist) * overlap;
        } else {
          pos.z = c.maxZ + radius;
        }
      }
    }
  }

  private groundHeightAt(x: number, z: number): number {
    let h = 0.14;
    for (const r of this.world.ramps) {
      const dx = x - r.x;
      const dz = z - r.z;
      const cos = Math.cos(-r.yaw);
      const sin = Math.sin(-r.yaw);
      const lx = dx * cos - dz * sin;
      const lz = dx * sin + dz * cos;
      if (Math.abs(lx) < r.width * 0.52 && Math.abs(lz) < r.length * 0.5) {
        const t = (lz + r.length * 0.5) / r.length;
        h = Math.max(h, 0.14 + t * r.height);
      }
    }
    return h;
  }

  private updatePlayerOnFoot(dt: number) {
    if (this.playerHitCooldown > 0) {
      this.playerHitCooldown = Math.max(0, this.playerHitCooldown - dt);
    }

    if (this.playerDownTimer > 0) {
      this.playerDownTimer -= dt;
      if (this.playerHitVel.lengthSq() > 0.05) {
        this.playerPos.addScaledVector(this.playerHitVel, dt);
        this.playerHitVel.multiplyScalar(Math.pow(0.06, dt));
        this.resolveCollisions(this.playerPos, 0.48);
      }
      this.playerVelY -= 22 * dt;
      this.playerPos.y += this.playerVelY * dt;
      const floorDownY = this.groundHeightAt(this.playerPos.x, this.playerPos.z);
      if (this.playerPos.y <= floorDownY) {
        this.playerPos.y = floorDownY;
        this.playerVelY = 0;
        this.isGrounded = true;
      }

      this.playerRig.root.visible = this.cameraMode === 'third';
      this.playerRig.root.position.set(this.playerPos.x, this.playerPos.y + 0.18, this.playerPos.z);
      this.playerRig.root.rotation.set(-Math.PI / 2, this.playerYaw, 0);
      this.playerRig.bodyGroup.position.set(0, 0, 0);
      this.playerRig.bodyGroup.rotation.set(0, 0, Math.sin(performance.now() * 0.009) * 0.06);
      this.playerRig.leftArm.rotation.set(-0.4, 0, -0.35);
      this.playerRig.rightArm.rotation.set(-0.35, 0, 0.38);
      this.playerRig.leftLeg.rotation.set(0.15, 0, -0.06);
      this.playerRig.rightLeg.rotation.set(-0.1, 0, 0.06);
      this.playerRig.leftShin.rotation.x = 0.2;
      this.playerRig.rightShin.rotation.x = 0.28;
      this.playerShadowMesh.visible = this.cameraMode === 'third';
      this.playerShadowMesh.position.set(this.playerPos.x, floorDownY + 0.02, this.playerPos.z);
      soundManager.updateEngine(false, 0, false);

      if (this.playerDownTimer <= 0) {
        this.playerDownTimer = 0;
        this.playerHitVel.set(0, 0, 0);
        this.playerRig.root.rotation.set(0, this.playerYaw, 0);
        this.playerRig.bodyGroup.rotation.set(0, 0, 0);
        if (this.health <= 0 && !this.hidingHouseId) {
          this.playerPos.set(this.world.hospitalPos.x + 1.5, 0.14, this.world.hospitalPos.z + 2.5);
          this.resolveCollisions(this.playerPos, 0.48);
          this.playerYaw = 0;
          this.health = 100;
          this.wantedStars = 0;
          this.bustedProgress = 0;
          soundManager.playCash();
          this.showToast(
            'ئەنبوڵانس گەیاندتیە نەخۆشخانە و تەندروستیت باش بووەوە!',
            'Ambulance brought you to Central Hospital — Health 100%!',
            'good'
          );
        }
      }
      return;
    }

    // Combine Keyboard WASD + Mobile Joystick (works both in Kirkuk City and inside owned house!)
    let inX = this.joyX;
    let inY = this.joyY;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) inX -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) inX += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) inY -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) inY += 1;

    const mag = Math.hypot(inX, inY);
    const sprinting = !this.hidingHouseId && (this.isRunning || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight'));
    if (sprinting && mag > 0.2) {
      this.isHiding = false;
    }

    if (mag > 0.1) {
      this.isSitting = false;
      const normX = inX / Math.max(1, mag);
      const normY = inY / Math.max(1, mag);
      // Camera-relative world movement direction
      const forwardX = -Math.sin(this.camYaw);
      const forwardZ = -Math.cos(this.camYaw);
      const rightX = Math.cos(this.camYaw);
      const rightZ = -Math.sin(this.camYaw);

      const moveX = rightX * normX + forwardX * -normY;
      const moveZ = rightZ * normX + forwardZ * -normY;
      const speed = (this.hidingHouseId ? 4.4 : this.isHiding ? 2.6 : sprinting ? 10.2 : 5.6) * Math.min(1, mag);

      this.playerPos.x += moveX * speed * dt;
      this.playerPos.z += moveZ * speed * dt;
      this.resolveCollisions(this.playerPos, 0.48);

      const targetYaw = Math.atan2(moveX, moveZ);
      let diff = targetYaw - this.playerYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.playerYaw += diff * Math.min(1, dt * 12);

      this.playerWalkPhase += dt * (this.isHiding && !this.hidingHouseId ? 5.6 : sprinting ? 13.4 : 8.6);
      if (this.isGrounded && (!this.isHiding || this.hidingHouseId)) soundManager.playStep(sprinting);
    } else {
      this.playerWalkPhase = THREE.MathUtils.damp(this.playerWalkPhase, Math.round(this.playerWalkPhase / Math.PI) * Math.PI, 8, dt);
    }
    const targetWalkBlend = mag > 0.1 && this.isGrounded ? Math.min(1, mag) : 0;
    this.playerWalkBlend = THREE.MathUtils.damp(this.playerWalkBlend, targetWalkBlend, targetWalkBlend > 0 ? 14 : 10, dt);

    // Jump + Coyote Time + Gravity
    if (this.isGrounded) this.coyoteTimer = 0.12;
    else this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer -= dt;
      if (this.coyoteTimer > 0) {
        this.playerVelY = this.activeGadget === 'boost' ? 10.8 : 8.4;
        this.isGrounded = false;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        soundManager.playJump();
      }
    }

    this.playerVelY -= 22 * dt;
    this.playerPos.y += this.playerVelY * dt;
    const floorY = this.groundHeightAt(this.playerPos.x, this.playerPos.z);
    if (this.playerPos.y <= floorY) {
      this.playerPos.y = floorY;
      this.playerVelY = 0;
      this.isGrounded = true;
    } else {
      this.isGrounded = false;
    }

    // Procedural Limb, Sit & Crouch/Hide Animations
    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.set(0, this.playerYaw, 0);
    this.playerRig.root.visible = this.cameraMode === 'third';

    if (this.punchAnimTimer > 0) {
      this.punchAnimTimer = Math.max(0, this.punchAnimTimer - dt);
    }

    if (this.isSitting) {
      this.isDancingShayi = false;
      this.playerRig.dastmalMesh.visible = false;
      this.playerRig.bodyGroup.position.set(0, -0.38, 0);
      this.playerRig.bodyGroup.rotation.set(0, 0, 0);
      this.playerRig.leftLeg.rotation.x = -Math.PI * 0.46;
      this.playerRig.rightLeg.rotation.x = -Math.PI * 0.46;
      this.playerRig.leftShin.rotation.x = 1.25;
      this.playerRig.rightShin.rotation.x = 1.25;
      this.playerRig.leftArm.rotation.set(-0.25, 0, 0);
      this.playerRig.rightArm.rotation.set(-0.25, 0, 0);
      this.playerRig.leftForearm.rotation.x = -0.45;
      this.playerRig.rightForearm.rotation.x = -0.45;
    } else if (this.isHiding && !this.hidingHouseId) {
      this.isDancingShayi = false;
      this.playerRig.dastmalMesh.visible = false;
      const crouchSwing = mag > 0.1 ? Math.sin(this.playerWalkPhase) * 0.35 * this.playerWalkBlend : 0;
      this.playerRig.bodyGroup.position.set(0, -0.44, 0);
      this.playerRig.bodyGroup.rotation.set(0.08, 0, 0);
      this.playerRig.leftLeg.rotation.x = -0.75 + crouchSwing;
      this.playerRig.rightLeg.rotation.x = -0.75 - crouchSwing;
      this.playerRig.leftShin.rotation.x = 1.15;
      this.playerRig.rightShin.rotation.x = 1.15;
      this.playerRig.leftArm.rotation.set(-0.55, 0, 0);
      this.playerRig.rightArm.rotation.set(-0.55, 0, 0);
      this.playerRig.leftForearm.rotation.x = -0.55;
      this.playerRig.rightForearm.rotation.x = -0.55;
    } else if (this.isDancingShayi && mag <= 0.3 && this.isGrounded && this.punchAnimTimer <= 0) {
      this.shayiPhase += dt * 7.4;
      const groove = Math.sin(this.shayiPhase);
      const bounce = Math.abs(groove);
      this.playerRig.dastmalMesh.visible = true;
      this.playerRig.bodyGroup.position.set(0, bounce * 0.085, 0);
      this.playerRig.bodyGroup.rotation.set(0, Math.sin(this.shayiPhase * 0.5) * 0.2, Math.sin(this.shayiPhase * 0.5) * 0.085);
      this.playerRig.leftLeg.rotation.x = groove * 0.34;
      this.playerRig.rightLeg.rotation.x = -groove * 0.34;
      this.playerRig.leftShin.rotation.x = Math.max(0.08, Math.cos(this.shayiPhase) * 0.62);
      this.playerRig.rightShin.rotation.x = Math.max(0.08, -Math.cos(this.shayiPhase) * 0.62);
      this.playerRig.leftArm.rotation.set(-0.28, 0, -0.66);
      this.playerRig.leftForearm.rotation.x = -0.42;
      this.playerRig.rightArm.rotation.set(
        -2.32 + Math.sin(this.shayiPhase * 2) * 0.24,
        0,
        -0.36 + Math.cos(this.shayiPhase) * 0.16
      );
      this.playerRig.rightForearm.rotation.x = -0.32;
      this.playerRig.dastmalMesh.rotation.z = Math.sin(this.shayiPhase * 2.5) * 0.48;
    } else {
      if (this.isDancingShayi && (mag > 0.3 || this.punchAnimTimer > 0)) {
        this.isDancingShayi = false;
        this.playerRig.dastmalMesh.visible = false;
        applyWeaponToRig(this.playerRig, this.activeGadget);
      }
      const moving = mag > 0.1 && this.isGrounded;
      const wb = this.playerWalkBlend;
      const s = Math.sin(this.playerWalkPhase);
      const c = Math.cos(this.playerWalkPhase);
      const idleBreath = Math.sin(performance.now() * 0.0022);
      const strideAmp = sprinting ? 0.84 : 0.56;
      const swing = s * strideAmp * wb;
      const femaleGrace = this.customization.gender === 'girl' ? 0.82 : 1.0;

      // Natural CoM double-beat bounce + subtle lateral weight shift + sprint forward lean
      const walkBob = (Math.abs(c) * (sprinting ? 0.056 : 0.032) - Math.cos(this.playerWalkPhase * 2) * 0.008) * wb;
      this.playerRig.bodyGroup.position.y = walkBob + idleBreath * 0.01 * (1 - wb);
      this.playerRig.bodyGroup.position.x = s * (sprinting ? 0.022 : 0.016) * wb;
      this.playerRig.bodyGroup.position.z = 0;
      this.playerRig.bodyGroup.rotation.x = wb * (sprinting ? 0.11 : 0.038);
      this.playerRig.bodyGroup.rotation.y = s * (sprinting ? 0.095 : 0.052) * femaleGrace * wb;
      this.playerRig.bodyGroup.rotation.z = -c * 0.024 * femaleGrace * wb;

      // Progressive asymmetrical knee flex on recovery swing + planted leg support
      const leftKnee = Math.max(0.05, Math.sin(this.playerWalkPhase + 0.55) * (sprinting ? 0.94 : 0.6) + (sprinting ? 0.14 : 0.05));
      const rightKnee = Math.max(0.05, -Math.sin(this.playerWalkPhase + 0.55) * (sprinting ? 0.94 : 0.6) + (sprinting ? 0.14 : 0.05));
      this.playerRig.leftLeg.rotation.set(swing, 0, 0);
      this.playerRig.rightLeg.rotation.set(-swing, 0, 0);
      this.playerRig.leftShin.rotation.x = THREE.MathUtils.lerp(0.04, leftKnee, wb);
      this.playerRig.rightShin.rotation.x = THREE.MathUtils.lerp(0.04, rightKnee, wb);

      this.playerRig.leftArm.rotation.set(
        -swing * 0.88 + idleBreath * 0.025 * (1 - wb),
        0,
        wb * -0.05 * femaleGrace
      );
      this.playerRig.leftForearm.rotation.x = THREE.MathUtils.lerp(
        -0.14,
        -0.24 - Math.max(0, -s) * (sprinting ? 0.58 : 0.42),
        wb
      );
      if (this.punchAnimTimer > 0) {
        const punchWave = Math.sin((this.punchAnimTimer / 0.28) * Math.PI);
        this.playerRig.rightArm.rotation.set(-1.6 * punchWave, 0, 0);
        this.playerRig.rightForearm.rotation.x = -0.65 * punchWave;
        if (this.activeConsumable) {
          this.activeConsumable = null;
          applyConsumableToRig(this.playerRig, null);
        }
      } else if (this.activeConsumable && !this.phoneOpen) {
        const ac = this.activeConsumable;
        ac.elapsed += dt;
        const p = ac.elapsed / ac.duration;
        applyConsumableToRig(this.playerRig, ac.item);
        const raise = smoothstep01(0, 0.18, p) * (1 - smoothstep01(0.84, 1.0, p));

        if (ac.mode === 'drink') {
          // 2 smooth sips lifting Istikan / Cup / Glass up to mouth
          const sipPhase = THREE.MathUtils.clamp((p - 0.18) / 0.66, 0, 1);
          const sipPulse = Math.max(0, Math.sin(sipPhase * Math.PI * 2)) * raise;
          this.playerRig.rightArm.rotation.set(
            THREE.MathUtils.lerp(0, -0.92 - sipPulse * 0.52, raise),
            0,
            THREE.MathUtils.lerp(0, -0.34, raise)
          );
          this.playerRig.rightForearm.rotation.x = THREE.MathUtils.lerp(0, -0.85 - sipPulse * 0.72, raise);
          this.playerRig.consumeGroup.rotation.x = sipPulse * 0.48;
          this.playerRig.headGroup.rotation.x = -0.22 * sipPulse;
          if (!moving) {
            this.playerRig.leftArm.rotation.set(-0.18 * raise, 0, 0.08 * raise);
            this.playerRig.leftForearm.rotation.x = -0.32 * raise;
          }
          if (ac.elapsed >= ac.nextSoundAt && p < 0.85) {
            ac.nextSoundAt += 1.25;
            soundManager.playSip();
          }
        } else {
          // 3 joyful bites bringing Kulecha / Kebab / Kubba to mouth with chew nod
          const bitePhase = THREE.MathUtils.clamp((p - 0.16) / 0.68, 0, 1);
          const bitePulse = Math.max(0, Math.sin(bitePhase * Math.PI * 3)) * raise;
          this.playerRig.rightArm.rotation.set(
            THREE.MathUtils.lerp(0, -0.86 - bitePulse * 0.56, raise),
            0,
            THREE.MathUtils.lerp(0, -0.36, raise)
          );
          this.playerRig.rightForearm.rotation.x = THREE.MathUtils.lerp(0, -0.82 - bitePulse * 0.68, raise);
          this.playerRig.consumeGroup.rotation.x = bitePulse * 0.25;
          this.playerRig.headGroup.rotation.x = 0.18 * bitePulse + Math.sin(ac.elapsed * 18) * 0.04 * raise;
          this.playerRig.bodyGroup.position.y += Math.abs(Math.sin(ac.elapsed * 6)) * 0.014 * raise;
          if (!moving) {
            this.playerRig.leftArm.rotation.set(-0.24 * raise, 0, 0.1 * raise);
            this.playerRig.leftForearm.rotation.x = -0.4 * raise;
          }
          if (ac.elapsed >= ac.nextSoundAt && p < 0.85) {
            ac.nextSoundAt += 0.86;
            soundManager.playEat();
          }
        }

        if (ac.elapsed >= ac.nextParticleAt && p < 0.85) {
          ac.nextParticleAt += 0.45;
          this.spawnConsumeSteamOrCrumb(ac.mode === 'eat', ac.item);
        }

        if (ac.elapsed >= ac.duration) {
          this.activeConsumable = null;
          this.playerRig.consumeGroup.rotation.x = 0;
          applyConsumableToRig(this.playerRig, null);
          applyWeaponToRig(this.playerRig, this.activeGadget);
          this.playerRig.rightArm.rotation.z = 0;
          this.playerRig.headGroup.rotation.x = 0;
        }
      } else if (this.activeBarberAnim && !this.phoneOpen) {
        const ab = this.activeBarberAnim;
        ab.elapsed += dt;
        const p = ab.elapsed / ab.duration;
        const raise = smoothstep01(0, 0.16, p) * (1 - smoothstep01(0.84, 1.0, p));

        // Character turns head gently left-right admiring fresh fade/beard & brushes hair with right hand!
        this.playerRig.headGroup.rotation.y = Math.sin(p * Math.PI * 2.2) * 0.42 * raise;
        this.playerRig.headGroup.rotation.x = -0.1 * raise;
        this.playerRig.rightArm.rotation.set(
          THREE.MathUtils.lerp(0, -1.62 - Math.sin(ab.elapsed * 9) * 0.12, raise),
          0,
          THREE.MathUtils.lerp(0, -0.38, raise)
        );
        this.playerRig.rightForearm.rotation.x = THREE.MathUtils.lerp(0, -1.18, raise);
        if (!moving) {
          this.playerRig.leftArm.rotation.set(-0.22 * raise, 0, 0.1 * raise);
          this.playerRig.leftForearm.rotation.x = -0.35 * raise;
        }

        if (ab.elapsed >= ab.nextSnipAt && p < 0.72) {
          ab.nextSnipAt += 0.68;
          soundManager.playSnip();
        }
        if (ab.elapsed >= ab.nextParticleAt && p < 0.78) {
          ab.nextParticleAt += 0.34;
          this.spawnHairSnipParticles();
        }

        if (ab.elapsed >= ab.duration) {
          this.activeBarberAnim = null;
          this.playerRig.headGroup.rotation.y = 0;
          this.playerRig.headGroup.rotation.x = 0;
          this.playerRig.rightArm.rotation.z = 0;
          applyWeaponToRig(this.playerRig, this.activeGadget);
        }
      } else if (
        this.activeGadget === 'pistol' ||
        this.activeGadget === 'smg' ||
        this.activeGadget === 'shotgun' ||
        this.activeGadget === 'blaster'
      ) {
        this.playerRig.rightArm.rotation.set(-1.18, 0, 0);
        this.playerRig.rightForearm.rotation.x = -0.22;
      } else if (this.newbornPlayerCarryMesh?.visible && this.activeGadget === 'hand' && !this.phoneOpen) {
        const sway = Math.sin(performance.now() * 0.0028) * 0.03;
        this.playerRig.leftArm.rotation.set(-0.68, 0, 0.24 + sway);
        this.playerRig.leftForearm.rotation.set(-1.02, 0, 0.42);
        this.playerRig.rightArm.rotation.set(-0.68, 0, -0.24 + sway);
        this.playerRig.rightForearm.rotation.set(-1.02, 0, -0.42);
      } else {
        this.playerRig.rightArm.rotation.set(
          swing * 0.88 + idleBreath * 0.025 * (1 - wb),
          0,
          wb * 0.05 * femaleGrace
        );
        this.playerRig.rightForearm.rotation.x = THREE.MathUtils.lerp(
          -0.14,
          -0.24 - Math.max(0, s) * (sprinting ? 0.58 : 0.42),
          wb
        );
      }
    }

    this.playerShadowMesh.visible = this.cameraMode === 'third';
    this.playerShadowMesh.position.set(this.playerPos.x, floorY + 0.02, this.playerPos.z);
    soundManager.updateEngine(false, 0, false);
  }

  private updatePlayerDriving(dt: number) {
    const v = this.activeVehicle!;
    const spec = VEHICLE_SPECS[v.type];

    // Combine Keyboard + Touch Driving Controls + Joystick
    let throttle = 0;
    let steer = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.touchGas || this.joyY < -0.25) throttle += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown') || this.touchBrake || this.joyY > 0.25) throttle -= 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this.touchSteerLeft || this.joyX < -0.2) steer += 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight') || this.touchSteerRight || this.joyX > 0.2) steer -= 1;

    let revBoost = 0;
    if (this.gear === 'P') {
      // Park: hold vehicle firmly stopped
      const parkDecel = spec.accel * 2.8 * dt;
      if (Math.abs(v.speed) <= parkDecel) {
        v.speed = 0;
      } else {
        v.speed -= Math.sign(v.speed) * parkDecel;
      }
      if (throttle > 0) revBoost = 0.25;
    } else if (this.gear === 'N') {
      // Neutral: no drive torque; coast freely or apply brake
      if (throttle < 0) {
        const brakeDecel = spec.accel * 1.45 * dt;
        if (Math.abs(v.speed) <= brakeDecel) v.speed = 0;
        else v.speed -= Math.sign(v.speed) * brakeDecel;
      } else {
        v.speed *= Math.pow(0.45, dt);
        if (Math.abs(v.speed) < 0.08) v.speed = 0;
      }
      if (throttle > 0) revBoost = 0.45;
    } else if (this.gear === 'R') {
      // Reverse: gas moves backward, brake stops without going forward
      if (throttle > 0) {
        v.speed -= spec.accel * 0.85 * dt;
      } else if (throttle < 0) {
        const brakeDecel = spec.accel * 1.55 * dt;
        if (Math.abs(v.speed) <= brakeDecel) v.speed = 0;
        else v.speed -= Math.sign(v.speed) * brakeDecel;
      } else {
        v.speed *= Math.pow(0.32, dt);
        if (Math.abs(v.speed) < 0.06) v.speed = 0;
      }
      v.speed = THREE.MathUtils.clamp(v.speed, -spec.maxSpeed * 0.45, spec.maxSpeed);
    } else {
      // Drive (D): gas moves forward, brake stops without reversing
      if (throttle > 0) {
        v.speed += spec.accel * dt;
      } else if (throttle < 0) {
        const brakeDecel = spec.accel * 1.55 * dt;
        if (Math.abs(v.speed) <= brakeDecel) v.speed = 0;
        else v.speed -= Math.sign(v.speed) * brakeDecel;
      } else {
        v.speed *= Math.pow(0.32, dt);
        if (Math.abs(v.speed) < 0.06) v.speed = 0;
      }
      v.speed = THREE.MathUtils.clamp(v.speed, -spec.maxSpeed * 0.45, spec.maxSpeed);
    }

    // Steering scales smoothly with movement
    const speedFactor = Math.min(1, Math.abs(v.speed) / 6);
    const dirSign = v.speed >= -0.2 ? 1 : -1;
    v.yaw += steer * spec.turnSpeed * speedFactor * dirSign * dt;
    v.steerAngle = THREE.MathUtils.damp(v.steerAngle, steer * 0.42, 10, dt);

    const vx = Math.sin(v.yaw) * v.speed;
    const vz = Math.cos(v.yaw) * v.speed;
    v.pos.x += vx * dt;
    v.pos.z += vz * dt;

    // Building collision with bounce + camera shake
    const prevX = v.pos.x;
    const prevZ = v.pos.z;
    this.resolveCollisions(v.pos, Math.max(v.rig.halfWidth, 1.15));
    if (Math.abs(v.pos.x - prevX) > 0.05 || Math.abs(v.pos.z - prevZ) > 0.05) {
      if (Math.abs(v.speed) > 10) {
        this.shakeIntensity = Math.min(0.6, Math.abs(v.speed) * 0.015);
        this.hitstopTimer = 0.035;
        soundManager.playBounce();
      }
      v.speed *= -0.35;
    }

    // Ramp & Gravity physics
    const floorY = this.groundHeightAt(v.pos.x, v.pos.z);
    if (v.pos.y <= floorY + 0.05 && v.velY <= 0) {
      if (v.airtime > 0.65) {
        const bonus = Math.round(v.airtime * 90);
        this.cash += bonus;
        soundManager.playCash();
        this.showToast(`بازدانی نایاب! +${bonus} دینار`, `Stunt Air Bonus! +${bonus} IQD`, 'good');
        if (this.activeMission?.type === 'stunts' || this.activeMission?.type === 'mega_stunt') {
          this.activeMission.score += 1;
          if (this.activeMission.score >= this.activeMission.targetScore) {
            this.completeMission();
          }
        }
      }
      v.airtime = 0;
      // Launch upward when driving up a ramp
      if (floorY > 0.3 && Math.abs(v.speed) > 12) {
        v.velY = Math.abs(v.speed) * 0.34;
      } else {
        v.velY = 0;
      }
      v.pos.y = floorY - 0.08;
    } else {
      v.velY -= 21 * dt;
      v.pos.y += v.velY * dt;
      if (v.pos.y > floorY + 0.4) v.airtime += dt;
      if (v.pos.y < floorY - 0.08) {
        v.pos.y = floorY - 0.08;
        v.velY = 0;
      }
    }

    // Sync vehicle mesh + wheels + motorcycle lean
    const isMoto = v.type === 'motorcycle' || v.type === 'hondairani';
    v.rig.root.position.copy(v.pos);
    v.rig.root.rotation.y = v.yaw;
    v.rig.chassisGroup.rotation.z = isMoto ? -steer * speedFactor * 0.32 : -steer * speedFactor * 0.05;
    v.rig.chassisGroup.rotation.x = THREE.MathUtils.clamp(-v.velY * 0.025, -0.35, 0.35);

    for (const p of v.rig.frontSteerPivots) p.rotation.y = v.steerAngle;
    for (const w of v.rig.wheels) w.rotation.x += v.speed * dt * 2.2;

    // Headlight & brake glow
    const isNight = this.settings.timeOfDay < 6 || this.settings.timeOfDay > 18.5;
    v.rig.headlightMat.emissiveIntensity = isNight ? 1.8 : 0.35;
    v.rig.taillightMat.emissiveIntensity =
      throttle < 0 || this.gear === 'P' ? 1.6 : this.gear === 'R' ? 1.35 : 0.4;

    // Position player visibly on motorcycle (gripping handlebars!), hidden inside closed cars
    this.playerPos.copy(v.pos);
    this.playerYaw = v.yaw;
    if (isMoto && this.cameraMode === 'third') {
      this.playerRig.root.visible = true;
      this.playerRig.root.position.set(v.pos.x, v.pos.y + 0.08, v.pos.z);
      this.playerRig.root.rotation.y = v.yaw;
      poseMotorcycleRider(this.playerRig, v.steerAngle);
    } else {
      this.playerRig.root.visible = false;
    }
    this.playerShadowMesh.visible = false;

    if (!isMoto && v.rig.driverGroup.visible) {
      poseCarDriver(v.rig, v.steerAngle, v.speed, performance.now() * 0.001);
    }

    const engineRatio = Math.max(Math.abs(v.speed) / spec.maxSpeed, revBoost);
    soundManager.updateEngine(true, engineRatio, isMoto);
  }

  private isVehicleAmbulanceUnit(v: VehicleEntity): boolean {
    return this.activeRescues.some((r) => r.ambulance === v);
  }

  private updateTrafficAndNpcs(dt: number, elapsedSec: number) {
    const pPos = this.activeVehicle ? this.activeVehicle.pos : this.playerPos;
    if (this.policeAssistTimer > 0) {
      this.policeAssistTimer = Math.max(0, this.policeAssistTimer - dt);
      if (this.policeAssistTimer <= 0) {
        this.dispatchedPoliceVehicleId = null;
      }
    }
    if (this.proposalLockoutTimer > 0) {
      this.proposalLockoutTimer = Math.max(0, this.proposalLockoutTimer - dt);
    }

    const lowPerf = this.isLowPerfMode();

    // AI Traffic Vehicles
    for (const v of this.vehicles) {
      const dSqPlayerVeh = v.pos.distanceToSquared(pPos);
      const nearPlayerVeh = dSqPlayerVeh < (lowPerf ? 3000 : 4200);
      const isMoto = v.type === 'motorcycle' || v.type === 'hondairani';
      if (v.rig.motoRiderRig) {
        const showNpcRider = !v.occupantDriver && v !== this.vehicleTransition?.vehicle && v.isAI && isMoto;
        v.rig.motoRiderRig.root.visible = showNpcRider;
        if (showNpcRider && nearPlayerVeh) {
          poseMotorcycleRider(v.rig.motoRiderRig, v.steerAngle);
        }
      }

      if (!isMoto && v.rig.driverGroup.visible && nearPlayerVeh) {
        poseCarDriver(v.rig, v.steerAngle, v.speed, elapsedSec);
      }

      if (
        v === this.activeVehicle ||
        v === this.vehicleTransition?.vehicle ||
        v === this.taxiRide.vehicle ||
        this.isVehicleAmbulanceUnit(v)
      ) {
        continue;
      }
      if (v.rig.driverDoorPivot) v.rig.driverDoorPivot.rotation.y = 0;

      if (v.isPolice && this.policeAssistTimer > 0 && v.id === this.dispatchedPoliceVehicleId) {
        const toPlayer = _v1.copy(pPos).sub(v.pos);
        const dist = toPlayer.length();
        const targetYaw = Math.atan2(toPlayer.x, toPlayer.z);
        let diff = targetYaw - v.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        v.yaw += THREE.MathUtils.clamp(diff, -2.5 * dt, 2.5 * dt);
        v.steerAngle = THREE.MathUtils.damp(v.steerAngle, THREE.MathUtils.clamp(diff * 1.4, -0.42, 0.42), 9, dt);
        for (const p of v.rig.frontSteerPivots) p.rotation.y = v.steerAngle;
        v.speed = dist > 9.5 ? 16 : 0;
        v.pos.x += Math.sin(v.yaw) * v.speed * dt;
        v.pos.z += Math.cos(v.yaw) * v.speed * dt;
        this.resolveCollisions(v.pos, 1.3);
        v.rig.root.position.copy(v.pos);
        v.rig.root.rotation.y = v.yaw;
        for (const w of v.rig.wheels) w.rotation.x += v.speed * dt * 2;
      } else if (v.isPolice && this.wantedStars > 0 && !this.titlePanMode && !this.hidingHouseId && !(this.isHiding && !this.spottedByPolice)) {
        // Police Cruiser chases player when player is visible — can ram if close!
        const toPlayer = _v1.copy(pPos).sub(v.pos);
        const dist = toPlayer.length();
        const targetYaw = Math.atan2(toPlayer.x, toPlayer.z);
        let diff = targetYaw - v.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        v.yaw += THREE.MathUtils.clamp(diff, -2.5 * dt, 2.5 * dt);
        v.steerAngle = THREE.MathUtils.damp(v.steerAngle, THREE.MathUtils.clamp(diff * 1.4, -0.42, 0.42), 9, dt);
        for (const p of v.rig.frontSteerPivots) p.rotation.y = v.steerAngle;
        v.speed = dist > 2.0 ? 16 + this.wantedStars * 2.2 : 0;
        v.pos.x += Math.sin(v.yaw) * v.speed * dt;
        v.pos.z += Math.cos(v.yaw) * v.speed * dt;
        this.resolveCollisions(v.pos, 1.3);
        v.rig.root.position.copy(v.pos);
        v.rig.root.rotation.y = v.yaw;
        for (const w of v.rig.wheels) w.rotation.x += v.speed * dt * 2;
      } else if (v.isAI || (v.isPolice && (this.hidingHouseId !== null || (this.isHiding && !this.spottedByPolice)))) {
        // Smart Realistic Traffic AI: smoothly slow down & yield for other vehicles, ambulance scenes, the player, and NPCs!
        const fx = Math.sin(v.yaw);
        const fz = Math.cos(v.yaw);
        const cruiseSpeed = v.type === 'bus' ? 9.5 : isMoto ? 12.5 : 13.5;
        let speedScale = 1.0;
        let blockedHard = false;
        let playerBlocking = false;

        if ((v.hornCooldown ?? 0) > 0) {
          v.hornCooldown = Math.max(0, (v.hornCooldown ?? 0) - dt);
        }

        // 1. Graduated spacing behind other vehicles ahead
        for (const other of this.vehicles) {
          if (other === v) continue;
          const dx = other.pos.x - v.pos.x;
          const dz = other.pos.z - v.pos.z;
          const fwd = dx * fx + dz * fz;
          const safeStop = v.rig.halfLength + other.rig.halfLength + 3.0;
          const safeSlow = safeStop + 9.0;
          if (fwd > 0 && fwd < safeSlow) {
            const lat = Math.abs(dx * fz - dz * fx);
            const safeLat = v.rig.halfWidth + other.rig.halfWidth + 0.65;
            if (lat < safeLat) {
              if (fwd <= safeStop) {
                blockedHard = true;
                speedScale = 0;
                break;
              }
              const s = THREE.MathUtils.clamp((fwd - safeStop) / (safeSlow - safeStop), 0, 1);
              if (s < speedScale) speedScale = s;
            }
          }
        }

        // 2. Yield smoothly to active ambulance rescue scenes
        if (!blockedHard) {
          for (const rescue of this.activeRescues) {
            const patient = this.npcs[rescue.npcIndex];
            if (!patient) continue;
            const dx = patient.pos.x - v.pos.x;
            const dz = patient.pos.z - v.pos.z;
            const fwd = dx * fx + dz * fz;
            const lat = Math.abs(dx * fz - dz * fx);
            if (fwd > 0 && fwd < 12 && lat < v.rig.halfWidth + 2.4) {
              if (fwd < 6.5) {
                blockedHard = true;
                speedScale = 0;
                break;
              }
              speedScale = Math.min(speedScale, THREE.MathUtils.clamp((fwd - 6.5) / 5.5, 0, 1));
            }
          }
        }

        // 3. Slow down & brake politely for the Player (when on foot!)
        if (
          !blockedHard &&
          !this.activeVehicle &&
          !this.hidingHouseId &&
          !this.titlePanMode
        ) {
          const dx = this.playerPos.x - v.pos.x;
          const dz = this.playerPos.z - v.pos.z;
          const fwd = dx * fx + dz * fz;
          const lat = Math.abs(dx * fz - dz * fx);
          const stopDist = v.rig.halfLength + (isMoto ? 3.2 : 3.8);
          const slowDist = stopDist + (isMoto ? 10.5 : 12.5);
          if (fwd > -0.6 && fwd < slowDist && lat < v.rig.halfWidth + 2.05) {
            if (fwd <= stopDist && lat < v.rig.halfWidth + 1.5) {
              blockedHard = true;
              speedScale = 0;
              playerBlocking = true;
            } else {
              const s = THREE.MathUtils.clamp((fwd - stopDist) / (slowDist - stopDist), 0.14, 1);
              if (s < speedScale) {
                speedScale = s;
                if (lat < v.rig.halfWidth + 1.3 && fwd < stopDist + 4.5) playerBlocking = true;
              }
            }
          } else if (Math.abs(fwd) < v.rig.halfLength + 1.4 && lat < v.rig.halfWidth + 1.35) {
            // Very close alongside the player: creep cautiously
            speedScale = Math.min(speedScale, 0.36);
          }
        }

        // 4. Slow down & brake smoothly for pedestrian NPCs near/ahead of the vehicle
        if (!blockedHard) {
          const stopDist = v.rig.halfLength + (isMoto ? 2.8 : 3.4);
          const slowDist = stopDist + (isMoto ? 9.0 : 11.0);
          for (const npc of this.npcs) {
            if (npc.injuredPhase !== null || npc.insideHouseTimer > 0) continue;
            const dx = npc.pos.x - v.pos.x;
            const dz = npc.pos.z - v.pos.z;
            if (dx * dx + dz * dz > 260) continue; // fast distance cull
            const fwd = dx * fx + dz * fz;
            if (fwd < -0.5 || fwd > slowDist) continue;
            const lat = Math.abs(dx * fz - dz * fx);
            if (lat < v.rig.halfWidth + 1.85) {
              if (fwd <= stopDist && lat < v.rig.halfWidth + 1.25) {
                blockedHard = true;
                speedScale = 0;
                break;
              }
              const s = THREE.MathUtils.clamp((fwd - stopDist) / (slowDist - stopDist), 0.16, 1);
              if (s < speedScale) speedScale = s;
            }
          }
        }

        // Polite warning horn if the player stands right in front of a yielding car/moto
        if (playerBlocking && (v.hornCooldown ?? 0) <= 0 && this.playerPos.distanceTo(v.pos) < 12) {
          v.hornCooldown = 5.5 + Math.random() * 2.5;
          soundManager.playHorn();
        }

        if (blockedHard) {
          v.aiPauseTimer = Math.max(v.aiPauseTimer, 0.35);
        }
        const prevSpeed = v.speed;
        const targetSpeed = v.aiPauseTimer > 0 ? 0 : cruiseSpeed * speedScale;
        if (v.aiPauseTimer > 0) {
          v.aiPauseTimer = Math.max(0, v.aiPauseTimer - dt);
        }
        const dampRate = targetSpeed < prevSpeed ? 6.8 : 3.2;
        v.speed = THREE.MathUtils.damp(v.speed, targetSpeed, dampRate, dt);
        const isBraking = targetSpeed < prevSpeed - 0.35 || v.aiPauseTimer > 0 || speedScale < 0.72;

        v.pos.x += fx * v.speed * dt;
        v.pos.z += fz * v.speed * dt;
        if (v.pos.x > 142) v.pos.x = -142;
        if (v.pos.x < -142) v.pos.x = 142;
        if (v.pos.z > 142) v.pos.z = -142;
        if (v.pos.z < -142) v.pos.z = 142;

        if (nearPlayerVeh) {
          const targetSteer = v.speed > 1.2 ? Math.sin(elapsedSec * 1.15 + v.id * 1.9) * 0.12 : 0;
          v.steerAngle = THREE.MathUtils.damp(v.steerAngle, targetSteer, 5, dt);
          for (const p of v.rig.frontSteerPivots) p.rotation.y = v.steerAngle * 0.5;
          v.rig.root.position.copy(v.pos);
          v.rig.root.rotation.y = v.yaw;

          // Subtle suspension nose-dive on braking & lean on steering
          const targetPitch = isBraking && v.speed > 0.8 ? 0.042 : targetSpeed > prevSpeed + 0.5 ? -0.022 : 0;
          v.rig.chassisGroup.rotation.x = THREE.MathUtils.damp(v.rig.chassisGroup.rotation.x, targetPitch, 8, dt);
          const targetRoll = -v.steerAngle * (isMoto ? 0.24 : 0.04);
          v.rig.chassisGroup.rotation.z = THREE.MathUtils.damp(v.rig.chassisGroup.rotation.z, targetRoll, 7, dt);

          // Realistic headlights (DRL/rain/night) & bright crimson brake lights when slowing down!
          const isNightNow = this.settings.timeOfDay < 6 || this.settings.timeOfDay > 18.5;
          const isRainNow = this.weather === 'rain';
          v.rig.headlightMat.emissiveIntensity = isNightNow ? 2.1 : isRainNow ? 1.25 : 0.48;
          v.rig.taillightMat.emissiveIntensity = isBraking ? 2.9 : isNightNow ? 0.95 : 0.35;

          for (const w of v.rig.wheels) w.rotation.x += v.speed * dt * 2;
        } else {
          v.rig.root.position.copy(v.pos);
          v.rig.root.rotation.y = v.yaw;
        }
      }

      // Flash police sirens if police cruiser
      if (v.rig.sirenRedMat && v.rig.sirenBlueMat && v.isPolice) {
        const activeSiren = this.wantedStars > 0 || (this.policeAssistTimer > 0 && v.id === this.dispatchedPoliceVehicleId) || v.isAI;
        const flash = Math.sin(elapsedSec * 14) > 0;
        v.rig.sirenRedMat.emissiveIntensity = activeSiren && flash ? 2.4 : 0.2;
        v.rig.sirenBlueMat.emissiveIntensity = activeSiren && !flash ? 2.4 : 0.2;
      }
    }

    // Street Soccer Ball Physics & Player Kick Interaction
    for (const sb of this.soccerBalls) {
      const pitch = this.world.soccerPitches[sb.pitchId];
      if (!pitch) continue;
      if (sb.goalCooldown > 0) sb.goalCooldown = Math.max(0, sb.goalCooldown - dt);

      sb.vel.y -= 18 * dt;
      sb.pos.addScaledVector(sb.vel, dt);
      if (sb.pos.y <= 0.41) {
        sb.pos.y = 0.41;
        sb.vel.y = Math.abs(sb.vel.y) > 1.2 ? Math.abs(sb.vel.y) * 0.55 : 0;
        sb.vel.x *= Math.pow(0.28, dt);
        sb.vel.z *= Math.pow(0.28, dt);
      }

      // Player runs into ball to dribble/kick it!
      if (!this.activeVehicle && !this.hidingHouseId && !this.titlePanMode) {
        const dxp = sb.pos.x - this.playerPos.x;
        const dzp = sb.pos.z - this.playerPos.z;
        const dp = Math.hypot(dxp, dzp);
        if (dp < 1.05 && dp > 0.01 && sb.pos.y < 1.3) {
          sb.vel.x = (dxp / dp) * 11.5;
          sb.vel.z = (dzp / dp) * 11.5;
          sb.vel.y = 3.2;
          soundManager.playBounce();
        }
      }

      // Check Goal Mouth vs Pitch Bounds
      const relX = sb.pos.x - pitch.centerX;
      const relZ = sb.pos.z - pitch.centerZ;
      if (Math.abs(relX) > pitch.halfW) {
        if (Math.abs(relZ) < 1.35 && sb.goalCooldown <= 0) {
          sb.goalCooldown = 2.2;
          sb.pos.set(pitch.centerX, 1.2, pitch.centerZ);
          sb.vel.set((Math.random() - 0.5) * 3, 2, (Math.random() - 0.5) * 3);
          if (this.playerPos.distanceTo(sb.pos) < 28) {
            this.cash += 25;
            soundManager.playCash();
            this.showToast('گۆڵێکی نایاب لە شەقام! +25 دینار', 'Street Football GOAL! +25 IQD', 'good');
          }
        } else {
          sb.pos.x = pitch.centerX + Math.sign(relX) * pitch.halfW;
          sb.vel.x *= -0.75;
        }
      }
      if (Math.abs(relZ) > pitch.halfD) {
        sb.pos.z = pitch.centerZ + Math.sign(relZ) * pitch.halfD;
        sb.vel.z *= -0.75;
      }

      sb.mesh.position.copy(sb.pos);
      sb.mesh.rotation.x += sb.vel.z * dt * 2.4;
      sb.mesh.rotation.z -= sb.vel.x * dt * 2.4;
    }

    // Track which child is closest to their pitch's ball so kids take turns kicking cleanly
    const closestKidPerPitch = new Map<number, number>();
    for (const npc of this.npcs) {
      if (npc.soccerPitchId === null || npc.panicTimer > 0) continue;
      const sb = this.soccerBalls[npc.soccerPitchId];
      if (!sb) continue;
      const bestIdx = closestKidPerPitch.get(npc.soccerPitchId);
      if (bestIdx === undefined || npc.pos.distanceTo(sb.pos) < this.npcs[bestIdx].pos.distanceTo(sb.pos)) {
        closestKidPerPitch.set(npc.soccerPitchId, npc.index);
      }
    }

    // Periodic autonomous NPC-to-NPC street conversation pairing!
    this.nextNpcSocialTimer -= dt;
    if (this.nextNpcSocialTimer <= 0) {
      this.nextNpcSocialTimer = 9 + Math.random() * 6;
      const idlePool = this.npcs.filter(
        (n) =>
          !n.isPolice &&
          n.variant !== 'child' &&
          n.insideHouseTimer <= 0 &&
          n.panicTimer <= 0 &&
          !n.marriedToPlayer &&
          n.socialTimer <= 0 &&
          n.socialPartnerIdx === null
      );
      if (idlePool.length >= 2) {
        const a = idlePool[Math.floor(Math.random() * idlePool.length)];
        const nearbyB = idlePool.find((b) => b.index !== a.index && a.pos.distanceTo(b.pos) < 18);
        if (nearbyB) {
          const dur = 8 + Math.random() * 5;
          a.socialPartnerIdx = nearbyB.index;
          a.socialTimer = dur;
          nearbyB.socialPartnerIdx = a.index;
          nearbyB.socialTimer = dur;
        }
      }
    }

    // Smart City Pedestrians, Women, Soccer Kids & Police Officers
    for (const npc of this.npcs) {
      if (npc.chatCooldown > 0) npc.chatCooldown = Math.max(0, npc.chatCooldown - dt);
      if (npc.kickTimer > 0) npc.kickTimer = Math.max(0, npc.kickTimer - dt);
      if (npc.proposalCooldown > 0) npc.proposalCooldown = Math.max(0, npc.proposalCooldown - dt);
      if (npc.socialTimer > 0) {
        npc.socialTimer = Math.max(0, npc.socialTimer - dt);
        if (npc.socialTimer <= 0) {
          npc.socialPartnerIdx = null;
          npc.chatBadgeGroup.visible = false;
        }
      }

      // Visiting inside a chosen city house
      if (npc.insideHouseTimer > 0) {
        npc.insideHouseTimer -= dt;
        npc.rig.root.visible = false;
        npc.shadowMesh.visible = false;
        npc.chatBadgeGroup.visible = false;
        if (npc.insideHouseTimer <= 0) {
          npc.rig.root.visible = true;
          npc.shadowMesh.visible = true;
          npc.targetHouseDoor = null;
          npc.visitCooldown = 14 + Math.random() * 14;
          npc.waypoint.set(
            THREE.MathUtils.clamp(npc.pos.x + (Math.random() - 0.5) * 40, -135, 135),
            0.14,
            THREE.MathUtils.clamp(npc.pos.z + (Math.random() - 0.5) * 40, -135, 135)
          );
        }
        continue;
      }

      // Injured NPC states handled cleanly by Ambulance Rescue Animation
      if (npc.injuredPhase === 'downed') {
        npc.injuredTimer += dt;
        if (npc.vel.lengthSq() > 0.08) {
          npc.pos.addScaledVector(npc.vel, dt);
          npc.vel.multiplyScalar(Math.pow(0.05, dt));
          this.resolveCollisions(npc.pos, 0.45);
        }
        npc.rig.root.visible = true;
        npc.rig.root.position.set(npc.pos.x, 0.2, npc.pos.z);
        npc.rig.root.rotation.set(-Math.PI / 2, npc.yaw, 0);
        const groan = Math.sin(elapsedSec * 4.5 + npc.index) * 0.08;
        npc.rig.bodyGroup.position.set(0, 0, 0);
        npc.rig.bodyGroup.rotation.set(0, 0, groan * 0.4);
        npc.rig.leftArm.rotation.set(-0.35 + groan, 0, -0.35);
        npc.rig.rightArm.rotation.set(-0.42 - groan, 0, 0.35);
        npc.rig.leftLeg.rotation.set(0.12, 0, -0.06);
        npc.rig.rightLeg.rotation.set(-0.1, 0, 0.06);
        npc.rig.leftShin.rotation.x = 0.18;
        npc.rig.rightShin.rotation.x = 0.25;
        npc.shadowMesh.visible = true;
        npc.shadowMesh.position.set(npc.pos.x, 0.16, npc.pos.z);
        npc.chatBadgeGroup.visible = false;
        continue;
      } else if (npc.injuredPhase === 'on_stretcher' || npc.injuredPhase === 'in_ambulance') {
        npc.shadowMesh.visible = false;
        npc.chatBadgeGroup.visible = false;
        continue;
      }

      if (npc.vel.lengthSq() > 0.1) {
        npc.pos.addScaledVector(npc.vel, dt);
        npc.vel.multiplyScalar(Math.pow(0.08, dt));
      }

      const dSqPlayer = npc.pos.distanceToSquared(pPos);
      const distPlayer = Math.sqrt(dSqPlayer);
      // Knocked down by ANY moving vehicle (Player OR AI traffic OR Police) -> Triggers Ambulance 122!
      if (!this.titlePanMode && (!lowPerf || dSqPlayer < 4900)) {
        for (const v of this.vehicles) {
          if (this.isVehicleAmbulanceUnit(v)) continue;
          if (Math.abs(v.speed) <= 4.0) continue;
          if (Math.abs(v.pos.y - npc.pos.y) > 1.8) continue;
          const dxV = npc.pos.x - v.pos.x;
          const dzV = npc.pos.z - v.pos.z;
          const hitRad = Math.max(1.85, v.rig.halfWidth + 0.78);
          if (dxV * dxV + dzV * dzV < hitRad * hitRad) {
            this.triggerVehicleHitNpc(npc, v);
            break;
          }
        }
      }
      if (npc.injuredPhase) {
        npc.tearDropGroup.visible = false;
        continue;
      }

      const isEssentialNpc =
        npc.marriedToPlayer ||
        (npc.isPolice && this.wantedStars > 0) ||
        npc.cryingTimer > 0 ||
        npc.panicTimer > 0 ||
        (this.activeProposal !== null && this.activeProposal.npcIndex === npc.index) ||
        (this.shayiEvent !== null && elapsedSec < this.shayiEvent.endTime);

      // Lightweight fast-path for distant ambient pedestrians: skip articulated limb trig & hide tiny distant meshes on low-FPS phones
      if (!isEssentialNpc && dSqPlayer > (lowPerf ? 2500 : 3800)) {
        npc.shadowMesh.visible = false;
        npc.chatBadgeGroup.visible = false;
        npc.tearDropGroup.visible = false;
        npc.sweatDropGroup.visible = false;
        npc.rig.root.visible = !(lowPerf && dSqPlayer > 4400);
        if ((npc.index + this.perfFrameCounter) % 3 === 0) {
          const stepDt = Math.min(dt * 3, 0.14);
          _v1.copy(npc.waypoint).sub(npc.pos).setY(0);
          if (_v1.lengthSq() < 2.2) {
            npc.waypoint.set(
              THREE.MathUtils.clamp(npc.pos.x + (Math.random() - 0.5) * 45, -135, 135),
              0.14,
              THREE.MathUtils.clamp(npc.pos.z + (Math.random() - 0.5) * 45, -135, 135)
            );
          } else {
            _v1.normalize();
            npc.pos.addScaledVector(_v1, (npc.variant === 'child' ? 3.1 : 2.3) * stepDt);
            npc.yaw = Math.atan2(_v1.x, _v1.z);
          }
          if (npc.rig.root.visible) {
            npc.rig.root.position.copy(npc.pos);
            npc.rig.root.rotation.set(0, npc.yaw, 0);
          }
        }
        continue;
      }

      let isMoving = false;
      let isUrgent = false;
      let isNpcShayi = false;
      let isShayiLeader = false;
      let isSocialChatting = false;
      let isProposing = false;
      let isSeatedAtHome = false;
      let isCarryingTeaTray = false;
      if (!(this.spouseTeaEvent && this.spouseTeaEvent.npcIndex === npc.index)) {
        npc.rig.teaTrayGroup.visible = false;
      }

      // Single male NPC affection growth & marriage proposal trigger (opposite-gender only: girl player <-> man NPC)
      if (
        this.customization.gender === 'girl' &&
        !this.playerSpouse &&
        !this.activeVehicle &&
        !this.titlePanMode &&
        !this.hidingHouseId &&
        this.wantedStars === 0 &&
        npc.variant === 'man' &&
        !npc.isPolice &&
        npc.marriedToNpcIndex === null &&
        !npc.marriedToPlayer &&
        npc.panicTimer <= 0
      ) {
        if (distPlayer < 5.8 && !this.activeProposal) {
          const gainRate = 13;
          npc.affection = Math.min(100, npc.affection + gainRate * dt);
          if (
            npc.affection >= 76 &&
            this.proposalLockoutTimer <= 0 &&
            npc.proposalCooldown <= 0
          ) {
            this.startMaleNpcProposal(npc);
          }
        }
      }

      if (this.activeProposal && this.activeProposal.npcIndex === npc.index) {
        if (
          this.customization.gender !== 'girl' ||
          this.activeVehicle ||
          this.hidingHouseId ||
          this.wantedStars > 0 ||
          this.playerSpouse ||
          distPlayer > 22
        ) {
          this.declineNpcProposal(npc.index);
        } else {
          this.activeProposal.timer -= dt;
          if (this.activeProposal.timer <= 0) {
            this.declineNpcProposal(npc.index);
          } else {
            isProposing = true;
          }
        }
      }

      const shayiSlotIdx =
        this.shayiEvent && elapsedSec < this.shayiEvent.endTime
          ? this.shayiEvent.participants.indexOf(npc.index)
          : -1;

      const socialPartner =
        npc.socialTimer > 0 && npc.socialPartnerIdx !== null ? this.npcs[npc.socialPartnerIdx] : null;

      if (npc.isPolice && this.wantedStars > 0 && !this.titlePanMode && !this.hidingHouseId && !(this.isHiding && !this.spottedByPolice)) {
        // Chase player on foot!
        _v1.copy(pPos).sub(npc.pos).setY(0);
        if (_v1.lengthSq() > 0.5) {
          _v1.normalize();
          npc.pos.addScaledVector(_v1, 6.8 * dt);
          npc.yaw = Math.atan2(_v1.x, _v1.z);
          npc.walkPhase += dt * 11;
          isMoving = true;
          isUrgent = true;
        }
      } else if (npc.panicTimer > 0) {
        npc.panicTimer -= dt;
        npc.cryingTimer = 0;
        npc.socialTimer = 0;
        npc.socialPartnerIdx = null;
        if (npc.isExhausted) {
          // Out of breath while fleeing: pause briefly to catch breath, panting heavily!
          npc.exhaustTimer -= dt;
          npc.stamina = Math.min(1, npc.stamina + 0.25 * dt);
          if (npc.exhaustTimer <= 0 && npc.stamina >= 0.55) {
            npc.isExhausted = false;
          }
          // Still slowly stagger away a tiny bit if player is very close
          if (distPlayer < 4.5) {
            _v1.copy(npc.pos).sub(pPos).setY(0).normalize();
            npc.pos.addScaledVector(_v1, 1.35 * dt);
            npc.yaw = Math.atan2(_v1.x, _v1.z);
            npc.walkPhase += dt * 4.2;
            isMoving = true;
          }
        } else {
          npc.stamina = Math.max(0, npc.stamina - 0.22 * dt);
          const fatigueFactor = npc.stamina < 0.35 ? 0.68 + npc.stamina * 0.6 : 1.0;
          _v1.copy(npc.pos).sub(pPos).setY(0).normalize();
          npc.pos.addScaledVector(_v1, 7.4 * fatigueFactor * dt);
          npc.yaw = Math.atan2(_v1.x, _v1.z);
          npc.walkPhase += dt * (12.2 * fatigueFactor);
          isMoving = true;
          isUrgent = true;
          if (npc.stamina <= 0.02) {
            npc.isExhausted = true;
            npc.exhaustTimer = 3.2 + Math.random() * 1.4;
          }
        }
      } else if (npc.cryingTimer > 0) {
        // Heartbroken suitor walks away crying when declined!
        npc.cryingTimer = Math.max(0, npc.cryingTimer - dt);
        npc.nextSobTimer -= dt;
        if (npc.nextSobTimer <= 0) {
          npc.nextSobTimer = 2.6;
          if (!this.titlePanMode && distPlayer < 14) {
            soundManager.playSadSob();
          }
        }
        const away = _v1.copy(npc.pos).sub(this.playerPos).setY(0);
        if (away.lengthSq() > 0.01) {
          away.normalize();
          npc.pos.addScaledVector(away, 1.85 * dt);
          npc.yaw = lerpAngleRadians(npc.yaw, Math.atan2(away.x, away.z), Math.min(1, dt * 6));
          npc.walkPhase += dt * 5.2;
          isMoving = true;
        }
      } else if (isProposing) {
        // Walk up close and kneel on one knee offering a golden wedding ring!
        const dProp = npc.pos.distanceTo(this.playerPos);
        if (dProp > 2.1) {
          _v1.copy(this.playerPos).sub(npc.pos).setY(0).normalize();
          npc.pos.addScaledVector(_v1, 3.6 * dt);
          npc.yaw = lerpAngleRadians(npc.yaw, Math.atan2(_v1.x, _v1.z), Math.min(1, dt * 10));
          npc.walkPhase += dt * 8.2;
          isMoving = true;
          isProposing = false; // still walking up to kneel
        } else {
          npc.yaw = lerpAngleRadians(
            npc.yaw,
            Math.atan2(this.playerPos.x - npc.pos.x, this.playerPos.z - npc.pos.z),
            Math.min(1, dt * 10)
          );
        }
      } else if (shayiSlotIdx !== -1 && this.shayiEvent) {
        // Kurdish Shayi / Wedding Circle Dance!
        const ev = this.shayiEvent;
        const count = Math.max(1, ev.participants.length);
        const targetAngle = (shayiSlotIdx / count) * Math.PI * 2 + elapsedSec * 0.42;
        const tx = ev.center.x + Math.cos(targetAngle) * ev.radius;
        const tz = ev.center.z + Math.sin(targetAngle) * ev.radius;
        _v1.set(tx - npc.pos.x, 0, tz - npc.pos.z);
        const dCircle = _v1.length();
        if (dCircle > 0.45) {
          _v1.normalize();
          npc.pos.addScaledVector(_v1, 3.8 * dt);
          npc.yaw = Math.atan2(_v1.x, _v1.z);
          npc.walkPhase += dt * 8.5;
          isMoving = true;
        } else {
          // Face inward toward the celebration center and dance Kurdish Govand / Chopy!
          npc.yaw = Math.atan2(ev.center.x - npc.pos.x, ev.center.z - npc.pos.z);
          npc.walkPhase = elapsedSec * 7.4;
          isNpcShayi = true;
          isShayiLeader = npc.index === ev.leaderNpcIndex;
        }
      } else if (npc.marriedToPlayer && !this.activeVehicle && !this.titlePanMode) {
        if (this.birthAmbulanceEvent) {
          // Maternity labor ambulance/hospital cutscene controls spouse pose cleanly
          if (npc.rig.weddingRingGroup.visible) {
            npc.rig.weddingRingGroup.rotation.y = elapsedSec * 1.8;
          }
          npc.rig.pregnantBellyGroup.visible = npc.isPregnant;
          continue;
        }
        if (this.sleepEvent && this.sleepEvent.hasSpouse) {
          // Sleeping spouse pose & gentle animation are driven cleanly by updateSleepSequence
          if (npc.rig.weddingRingGroup.visible) {
            npc.rig.weddingRingGroup.rotation.y = elapsedSec * 1.8;
          }
          npc.rig.pregnantBellyGroup.visible = npc.isPregnant;
          continue;
        }
        if (this.spouseTeaEvent && this.spouseTeaEvent.npcIndex === npc.index) {
          const te = this.spouseTeaEvent;
          te.timer += dt;
          if (te.phase === 'to_kitchen') {
            const kitchenX = HOUSE_INTERIOR.x - 2.6;
            const kitchenZ = HOUSE_INTERIOR.z - 0.7;
            _v1.set(kitchenX - npc.pos.x, 0, kitchenZ - npc.pos.z);
            const dKitchen = _v1.length();
            if (dKitchen > 0.55 && te.timer < 5.0) {
              _v1.normalize();
              npc.pos.addScaledVector(_v1, 2.4 * dt);
              npc.yaw = Math.atan2(_v1.x, _v1.z);
              npc.walkPhase += dt * 6.4;
              isMoving = true;
            } else {
              te.phase = 'to_player';
              te.timer = 0;
              npc.rig.teaTrayGroup.visible = true;
              soundManager.playClick();
            }
          } else {
            isCarryingTeaTray = true;
            npc.rig.teaTrayGroup.visible = true;
            _v1.copy(this.playerPos).sub(npc.pos).setY(0);
            const dToPlayer = _v1.length();
            if (dToPlayer > 1.5 && te.timer < 8.0) {
              _v1.normalize();
              npc.pos.addScaledVector(_v1, 2.65 * dt);
              npc.yaw = Math.atan2(_v1.x, _v1.z);
              npc.walkPhase += dt * 6.8;
              isMoving = true;
            } else {
              npc.yaw = Math.atan2(this.playerPos.x - npc.pos.x, this.playerPos.z - npc.pos.z);
              npc.rig.teaTrayGroup.visible = false;
              this.spouseTeaEvent = null;
              isCarryingTeaTray = false;

              this.isDancingShayi = false;
              this.isHiding = false;
              this.playerRig.dastmalMesh.visible = false;
              this.playerRig.pistolMesh.visible = false;
              this.playerRig.smgMesh.visible = false;
              this.playerRig.shotgunMesh.visible = false;
              this.playerRig.phoneMesh.visible = false;
              applyConsumableToRig(this.playerRig, 'tea');
              this.activeConsumable = {
                item: 'tea',
                mode: 'drink',
                elapsed: 0,
                duration: 3.8,
                nextSoundAt: 0.65,
                nextParticleAt: 0.35,
              };
              this.health = Math.min(100, this.health + 45);
              soundManager.playSip();
              this.showToast(
                `☕ ${npc.nameCkb}: فەرموو ئازیزم، چایەکی گەرمی کوردیم بۆ هێناویت (+٤٥٪ تەندروستی)`,
                `☕ ${npc.nameEn}: Here is your hot Kurdish Tea, my love (+45% HP)!`,
                'good'
              );
              this.pushHudState();
            }
          }
        } else if (this.spouseFollowMode === 'home') {
          if (!this.hidingHouseId) {
            // Wife stays resting safely indoors while player goes outside!
            npc.rig.root.visible = false;
            npc.shadowMesh.visible = false;
            continue;
          }
          // Walk to & sit comfortably on the Kurdish Diwan Sofa!
          const sofaX = HOUSE_INTERIOR.x - 5.1;
          const sofaZ = HOUSE_INTERIOR.z - 0.2;
          _v1.set(sofaX - npc.pos.x, 0, sofaZ - npc.pos.z);
          const dSofa = _v1.length();
          if (dSofa > 0.42) {
            _v1.normalize();
            npc.pos.addScaledVector(_v1, 1.9 * dt);
            npc.yaw = Math.atan2(_v1.x, _v1.z);
            npc.walkPhase += dt * 5.6;
            isMoving = true;
          } else {
            npc.pos.set(sofaX, HOUSE_INTERIOR.y, sofaZ);
            npc.yaw = lerpAngleRadians(npc.yaw, Math.PI / 2, Math.min(1, dt * 8));
            isSeatedAtHome = true;
          }
        } else {
          // Player's married spouse affectionately follows near player (and catches breath after long sprint!)
          const followThreshold = this.hidingHouseId ? 2.15 : 3.2;
          const dSpouse = npc.pos.distanceTo(this.playerPos);
          if (dSpouse > followThreshold && dSpouse < 48) {
            if (npc.isExhausted) {
              npc.exhaustTimer -= dt;
              npc.stamina = Math.min(1, npc.stamina + 0.28 * dt);
              if (npc.exhaustTimer <= 0 && npc.stamina >= 0.55) npc.isExhausted = false;
              npc.yaw = Math.atan2(this.playerPos.x - npc.pos.x, this.playerPos.z - npc.pos.z);
            } else {
              const spouseSprint = !this.hidingHouseId && !npc.isPregnant && dSpouse > 10;
              if (spouseSprint) {
                npc.stamina = Math.max(0, npc.stamina - 0.18 * dt);
                if (npc.stamina <= 0.02) {
                  npc.isExhausted = true;
                  npc.exhaustTimer = 2.8 + Math.random() * 1.0;
                }
              }
              const fatigueFactor = spouseSprint && npc.stamina < 0.35 ? 0.72 : 1.0;
              const pregnancyPace = npc.isPregnant ? 0.78 : 1.0;
              _v1.copy(this.playerPos).sub(npc.pos).setY(0).normalize();
              npc.pos.addScaledVector(
                _v1,
                (spouseSprint ? 5.2 : this.hidingHouseId ? 2.3 : 2.9) * fatigueFactor * pregnancyPace * dt
              );
              npc.yaw = Math.atan2(_v1.x, _v1.z);
              npc.walkPhase += dt * (spouseSprint ? 9.6 * fatigueFactor : 6.2 * pregnancyPace);
              isMoving = true;
              isUrgent = spouseSprint;
            }
          } else {
            npc.yaw = Math.atan2(this.playerPos.x - npc.pos.x, this.playerPos.z - npc.pos.z);
          }
        }
      } else if (socialPartner && socialPartner.insideHouseTimer <= 0 && socialPartner.panicTimer <= 0 && !socialPartner.injuredPhase) {
        // AI NPC-to-NPC street conversation! Walk to ~1.7m apart, face each other & gesture
        const dSocial = npc.pos.distanceTo(socialPartner.pos);
        if (dSocial > 2.2) {
          _v1.copy(socialPartner.pos).sub(npc.pos).setY(0).normalize();
          npc.pos.addScaledVector(_v1, 2.5 * dt);
          npc.yaw = Math.atan2(_v1.x, _v1.z);
          npc.walkPhase += dt * 6.4;
          isMoving = true;
        } else {
          npc.yaw = lerpAngleRadians(
            npc.yaw,
            Math.atan2(socialPartner.pos.x - npc.pos.x, socialPartner.pos.z - npc.pos.z),
            Math.min(1, dt * 8)
          );
          isSocialChatting = true;
        }
      } else if (npc.soccerPitchId !== null) {
        // Street Football Child AI!
        const pitch = this.world.soccerPitches[npc.soccerPitchId];
        const sb = this.soccerBalls[npc.soccerPitchId];
        if (pitch && sb) {
          const isChaser = closestKidPerPitch.get(npc.soccerPitchId) === npc.index;
          const targetX = isChaser
            ? sb.pos.x
            : THREE.MathUtils.clamp(
                sb.pos.x + npc.soccerTeam * 2.4 + Math.sin(elapsedSec * 1.4 + npc.index) * 1.5,
                pitch.centerX - pitch.halfW + 0.8,
                pitch.centerX + pitch.halfW - 0.8
              );
          const targetZ = isChaser
            ? sb.pos.z
            : THREE.MathUtils.clamp(
                pitch.centerZ + (npc.index % 2 === 0 ? -1.4 : 1.4) + Math.cos(elapsedSec * 1.6 + npc.index) * 0.9,
                pitch.centerZ - pitch.halfD + 0.5,
                pitch.centerZ + pitch.halfD - 0.5
              );

          _v1.set(targetX - npc.pos.x, 0, targetZ - npc.pos.z);
          const dTarget = _v1.length();
          if (dTarget > 0.35) {
            if (npc.isExhausted) {
              npc.exhaustTimer -= dt;
              npc.stamina = Math.min(1, npc.stamina + 0.3 * dt);
              if (npc.exhaustTimer <= 0 && npc.stamina >= 0.55) npc.isExhausted = false;
              npc.yaw = Math.atan2(sb.pos.x - npc.pos.x, sb.pos.z - npc.pos.z);
            } else {
              if (isChaser) {
                npc.stamina = Math.max(0, npc.stamina - 0.14 * dt);
                if (npc.stamina <= 0.02) {
                  npc.isExhausted = true;
                  npc.exhaustTimer = 2.6 + Math.random() * 1.0;
                }
              }
              _v1.normalize();
              npc.pos.addScaledVector(_v1, (isChaser ? 4.6 : 3.2) * dt);
              npc.yaw = Math.atan2(_v1.x, _v1.z);
              npc.walkPhase += dt * (isChaser ? 10.4 : 7.5);
              isMoving = true;
              isUrgent = isChaser;
            }
          } else {
            npc.yaw = Math.atan2(sb.pos.x - npc.pos.x, sb.pos.z - npc.pos.z);
          }

          // Kick the soccer ball toward opponent goal!
          if (npc.pos.distanceTo(sb.pos) < 0.92 && npc.kickTimer <= 0 && sb.pos.y < 1.1) {
            npc.kickTimer = 0.75;
            const goalX = pitch.centerX + -npc.soccerTeam * pitch.halfW;
            const goalZ = pitch.centerZ + (Math.random() - 0.5) * 2.1;
            const kickDir = _v2.set(goalX - sb.pos.x, 0, goalZ - sb.pos.z).normalize();
            const power = 7.5 + Math.random() * 4.5;
            sb.vel.set(kickDir.x * power, 2.2 + Math.random() * 2.0, kickDir.z * power);
            if (!this.titlePanMode && this.playerPos.distanceTo(sb.pos) < 18) {
              soundManager.playBounce();
            }
          }
        }
      } else {
        // Married NPC couples tend to stroll near each other
        const partner = npc.marriedToNpcIndex !== null ? this.npcs[npc.marriedToNpcIndex] : null;
        if (partner && partner.insideHouseTimer <= 0 && !partner.injuredPhase && npc.pos.distanceTo(partner.pos) > 10 && npc.pos.distanceTo(partner.pos) < 42) {
          npc.waypoint.set(partner.pos.x + (Math.random() - 0.5) * 2.2, 0.14, partner.pos.z + (Math.random() - 0.5) * 2.2);
        }

        // Pick a house to visit periodically if adult civilian (skip spouse of player so they stay close)
        if (!npc.isPolice && npc.variant !== 'child' && !npc.marriedToPlayer) {
          npc.visitCooldown -= dt;
          if (npc.visitCooldown <= 0 && !npc.targetHouseDoor && this.world.houseDoors.length > 0) {
            const door = this.world.houseDoors[Math.floor(Math.random() * this.world.houseDoors.length)];
            npc.targetHouseDoor = door;
            npc.waypoint.set(door.x, 0.14, door.z);
          }
          if (npc.targetHouseDoor) {
            const dxDoor = npc.pos.x - npc.targetHouseDoor.x;
            const dzDoor = npc.pos.z - npc.targetHouseDoor.z;
            if (dxDoor * dxDoor + dzDoor * dzDoor < 2.0) {
              npc.insideHouseTimer = 4.5 + Math.random() * 5.0;
              npc.rig.root.visible = false;
              npc.shadowMesh.visible = false;
              continue;
            }
          }
        }

        // Wander toward waypoint or target house door
        _v1.copy(npc.waypoint).sub(npc.pos).setY(0);
        if (_v1.lengthSq() < 2.2) {
          npc.targetHouseDoor = null;
          npc.waypoint.set(
            THREE.MathUtils.clamp(npc.pos.x + (Math.random() - 0.5) * 45, -135, 135),
            0.14,
            THREE.MathUtils.clamp(npc.pos.z + (Math.random() - 0.5) * 45, -135, 135)
          );
        } else if (npc.isExhausted) {
          // Rest in place catching breath after running before resuming normal stroll!
          npc.exhaustTimer -= dt;
          npc.stamina = Math.min(1, npc.stamina + 0.28 * dt);
          if (npc.exhaustTimer <= 0 && npc.stamina >= 0.55) {
            npc.isExhausted = false;
          }
        } else {
          _v1.normalize();
          npc.pos.addScaledVector(_v1, (npc.variant === 'child' ? 3.1 : 2.3) * dt);
          npc.yaw = Math.atan2(_v1.x, _v1.z);
          npc.walkPhase += dt * (npc.variant === 'child' ? 8 : 6);
          isMoving = true;
        }
      }

      this.resolveCollisions(npc.pos, 0.45, Boolean(this.hidingHouseId && npc.marriedToPlayer));
      npc.rig.root.visible = true;
      npc.rig.root.position.copy(npc.pos);
      npc.rig.root.rotation.set(0, npc.yaw, 0);
      npc.rig.pregnantBellyGroup.visible = npc.isPregnant;
      if (npc.isPregnant) {
        const bellyPulse = 1 + Math.sin(elapsedSec * 2.1) * 0.018;
        npc.rig.pregnantBellyGroup.scale.setScalar(bellyPulse);
      }

      // Ground contact shadow synced cleanly beneath nearby NPCs only
      npc.shadowMesh.visible = dSqPlayer <= 1600;
      if (npc.shadowMesh.visible) {
        npc.shadowMesh.position.set(npc.pos.x, npc.pos.y + 0.02, npc.pos.z);
      }

      // Rotate wedding ring crest gently above married / proposing NPCs
      if (npc.rig.weddingRingGroup.visible) {
        npc.rig.weddingRingGroup.rotation.y = elapsedSec * 1.8;
      }

      // Conversation speech indicator over chatting NPCs
      npc.chatBadgeGroup.visible = isSocialChatting;
      if (isSocialChatting) {
        npc.chatBadgeGroup.position.y = 0.62 + Math.sin(elapsedSec * 6 + npc.index) * 0.04;
      }

      // Natural stamina recovery when walking calmly or standing still
      if (!isUrgent && !npc.isExhausted) {
        npc.stamina = Math.min(1, npc.stamina + (isMoving ? 0.14 : 0.24) * dt);
      }

      // Falling 3D teardrops when heartbroken NPC is crying
      const isCrying = npc.cryingTimer > 0;
      npc.tearDropGroup.visible = isCrying;
      if (isCrying) {
        const dropShift = ((elapsedSec * 1.9 + npc.index) % 1) * 0.08;
        npc.tearDropGroup.position.y = -dropShift;
      } else {
        npc.tearDropGroup.position.y = 0;
      }

      // Glistening 3D sweat drops when NPC is tired or running low on stamina!
      const showSweat = npc.isExhausted || npc.stamina < 0.52;
      npc.sweatDropGroup.visible = showSweat;
      if (showSweat) {
        const sweatShift = ((elapsedSec * (npc.isExhausted ? 2.4 : 1.7) + npc.index * 0.4) % 1) * 0.095;
        npc.sweatDropGroup.position.y = -sweatShift;
      } else {
        npc.sweatDropGroup.position.y = 0;
      }

      npc.walkBlend = THREE.MathUtils.damp(npc.walkBlend, isMoving ? 1 : 0, isMoving ? 12 : 9, dt);

      if (npc.isExhausted && !isCrying) {
        // Exhausted panting animation: bent forward catching breath, hands braced on knees, heavy shoulder heaves!
        const wb = npc.walkBlend;
        const s = Math.sin(npc.walkPhase);
        const breath = Math.sin(elapsedSec * 9.8 + npc.index * 1.3);
        npc.rig.dastmalMesh.visible = false;
        npc.rig.bodyGroup.position.set(0, -0.09 + breath * 0.022, 0);
        npc.rig.bodyGroup.rotation.set(0.42 + breath * 0.075, 0, Math.sin(elapsedSec * 2.2 + npc.index) * 0.025);
        npc.rig.leftLeg.rotation.set(-0.22 + s * 0.24 * wb, 0, -0.05);
        npc.rig.rightLeg.rotation.set(-0.22 - s * 0.24 * wb, 0, 0.05);
        npc.rig.leftShin.rotation.x = 0.28 + Math.max(0, -breath) * 0.04;
        npc.rig.rightShin.rotation.x = 0.28 + Math.max(0, breath) * 0.04;
        npc.rig.leftArm.rotation.set(-0.78 + breath * 0.06, 0, 0.12);
        npc.rig.leftForearm.rotation.x = -0.35;
        npc.rig.rightArm.rotation.set(-0.78 + breath * 0.06, 0, -0.12);
        npc.rig.rightForearm.rotation.x = -0.35;
        npc.rig.headGroup.rotation.x = -0.18 + breath * 0.11;
        npc.rig.headGroup.rotation.y = Math.sin(elapsedSec * 2.5 + npc.index) * 0.08;
      } else if (isCrying) {
        // Heartbroken crying walk: hunched posture, wiping eyes with hands, sobbing shoulders
        const wb = npc.walkBlend;
        const s = Math.sin(npc.walkPhase);
        const sob = Math.sin(elapsedSec * 7.5 + npc.index);
        npc.rig.dastmalMesh.visible = false;
        npc.rig.bodyGroup.position.set(0, Math.abs(sob) * 0.018, 0);
        npc.rig.bodyGroup.rotation.set(0.14, 0, sob * 0.04);
        npc.rig.leftLeg.rotation.set(s * 0.36 * wb, 0, 0);
        npc.rig.rightLeg.rotation.set(-s * 0.36 * wb, 0, 0);
        npc.rig.leftShin.rotation.x = 0.22;
        npc.rig.rightShin.rotation.x = 0.22;
        npc.rig.leftArm.rotation.set(-0.62, 0, 0.16);
        npc.rig.leftForearm.rotation.x = -0.82;
        npc.rig.rightArm.rotation.set(-1.68 + sob * 0.14, 0, -0.34);
        npc.rig.rightForearm.rotation.x = -1.26;
        npc.rig.headGroup.rotation.x = 0.34 + sob * 0.06;
        npc.rig.headGroup.rotation.y = Math.sin(elapsedSec * 3.2) * 0.15;
      } else if (isProposing) {
        // Romantic one-knee marriage proposal animation!
        npc.rig.dastmalMesh.visible = false;
        npc.rig.weddingRingGroup.visible = true;
        npc.rig.bodyGroup.position.set(0, -0.34, 0);
        npc.rig.bodyGroup.rotation.set(0.08, 0, 0);
        npc.rig.leftLeg.rotation.set(-1.25, 0, 0);
        npc.rig.leftShin.rotation.x = 1.45;
        npc.rig.rightLeg.rotation.set(-0.35, 0, 0);
        npc.rig.rightShin.rotation.x = 1.15;
        npc.rig.leftArm.rotation.set(-0.2, 0, 0.1);
        npc.rig.leftForearm.rotation.x = -0.3;
        npc.rig.rightArm.rotation.set(-1.32, 0, -0.14);
        npc.rig.rightForearm.rotation.x = -0.22 + Math.sin(elapsedSec * 3.5) * 0.06;
        npc.rig.headGroup.rotation.x = -0.16;
      } else if (isNpcShayi) {
        const groove = Math.sin(npc.walkPhase);
        const bounce = Math.abs(groove);
        npc.rig.dastmalMesh.visible = isShayiLeader;
        npc.rig.bodyGroup.position.set(0, bounce * 0.075, 0);
        npc.rig.bodyGroup.rotation.set(0, Math.sin(npc.walkPhase * 0.5) * 0.18, Math.sin(npc.walkPhase * 0.5) * 0.08);
        npc.rig.leftLeg.rotation.set(groove * 0.32, 0, 0);
        npc.rig.rightLeg.rotation.set(-groove * 0.32, 0, 0);
        npc.rig.leftShin.rotation.x = Math.max(0.08, Math.cos(npc.walkPhase) * 0.55);
        npc.rig.rightShin.rotation.x = Math.max(0.08, -Math.cos(npc.walkPhase) * 0.55);
        npc.rig.leftArm.rotation.set(-0.26, 0, -0.68);
        npc.rig.leftForearm.rotation.x = -0.38;
        if (isShayiLeader) {
          npc.rig.rightArm.rotation.set(-2.3 + Math.sin(npc.walkPhase * 2) * 0.24, 0, -0.34);
          npc.rig.rightForearm.rotation.x = -0.32;
          npc.rig.dastmalMesh.rotation.z = Math.sin(npc.walkPhase * 2.5) * 0.45;
        } else {
          npc.rig.rightArm.rotation.set(-0.26, 0, 0.68);
          npc.rig.rightForearm.rotation.x = -0.38;
        }
      } else if (isSeatedAtHome) {
        // Seated comfortably on the living room Diwan Sofa, breathing softly and cradling belly if pregnant
        npc.rig.dastmalMesh.visible = false;
        const rub = Math.sin(elapsedSec * 2.2 + npc.index);
        npc.rig.bodyGroup.position.set(0, -0.34 + Math.sin(elapsedSec * 1.8) * 0.008, 0);
        npc.rig.bodyGroup.rotation.set(-0.06, 0, 0);
        npc.rig.leftLeg.rotation.set(-1.38, 0, -0.05);
        npc.rig.rightLeg.rotation.set(-1.38, 0, 0.05);
        npc.rig.leftShin.rotation.x = 1.42;
        npc.rig.rightShin.rotation.x = 1.42;
        if (npc.isPregnant) {
          npc.rig.leftArm.rotation.set(-0.48, 0, 0.22);
          npc.rig.leftForearm.rotation.set(-0.96 + rub * 0.06, 0, 0.44);
          npc.rig.rightArm.rotation.set(-0.48, 0, -0.22);
          npc.rig.rightForearm.rotation.set(-0.96 - rub * 0.06, 0, -0.44);
        } else {
          npc.rig.leftArm.rotation.set(-0.28, 0, 0.14);
          npc.rig.leftForearm.rotation.set(-0.45, 0, 0.12);
          npc.rig.rightArm.rotation.set(-0.28, 0, -0.14);
          npc.rig.rightForearm.rotation.set(-0.45, 0, -0.12);
        }
        npc.rig.headGroup.rotation.x = 0.04 + Math.sin(elapsedSec * 1.2) * 0.03;
      } else if (isCarryingTeaTray) {
        // Wife carefully cradles steaming brass tray of Kurdish Estikan Tea while bringing it to player
        const wb = npc.walkBlend;
        const s = Math.sin(npc.walkPhase);
        const c = Math.cos(npc.walkPhase);
        npc.rig.dastmalMesh.visible = false;
        npc.rig.bodyGroup.position.set(0, Math.abs(c) * 0.02 * wb, 0);
        npc.rig.bodyGroup.rotation.set(0.02, 0, 0);
        npc.rig.leftLeg.rotation.set(s * 0.46 * wb, 0, 0);
        npc.rig.rightLeg.rotation.set(-s * 0.46 * wb, 0, 0);
        npc.rig.leftShin.rotation.x = THREE.MathUtils.lerp(
          0.04,
          Math.max(0.05, Math.sin(npc.walkPhase + 0.55) * 0.46),
          wb
        );
        npc.rig.rightShin.rotation.x = THREE.MathUtils.lerp(
          0.04,
          Math.max(0.05, -Math.sin(npc.walkPhase + 0.55) * 0.46),
          wb
        );
        npc.rig.leftArm.rotation.set(-0.62, 0, 0.16);
        npc.rig.leftForearm.rotation.set(-0.92, 0, 0.12);
        npc.rig.rightArm.rotation.set(-0.62, 0, -0.16);
        npc.rig.rightForearm.rotation.set(-0.92, 0, -0.12);
        npc.rig.headGroup.rotation.x = 0.08;
      } else if (isSocialChatting) {
        const gWave = Math.sin(elapsedSec * 4.4 + npc.index * 1.9);
        npc.rig.dastmalMesh.visible = false;
        npc.rig.bodyGroup.position.set(0, Math.sin(elapsedSec * 2.1 + npc.lookOffset) * 0.008, 0);
        npc.rig.bodyGroup.rotation.set(0, gWave * 0.06, 0);
        npc.rig.leftLeg.rotation.set(0.03, 0, 0);
        npc.rig.rightLeg.rotation.set(-0.03, 0, 0);
        npc.rig.leftShin.rotation.x = 0.04;
        npc.rig.rightShin.rotation.x = 0.04;
        npc.rig.leftArm.rotation.set(-0.28 + gWave * 0.14, 0, 0.06);
        npc.rig.leftForearm.rotation.x = -0.45 - Math.abs(gWave) * 0.16;
        npc.rig.rightArm.rotation.set(-0.48 - gWave * 0.22, 0, -0.1);
        npc.rig.rightForearm.rotation.x = -0.65;
        npc.rig.headGroup.rotation.x = Math.sin(elapsedSec * 5.2 + npc.index) * 0.09;
      } else if (npc.isPregnant) {
        // Dedicated Kurdish Maternity Animation: proud careful posture + tender hand cradling baby bump!
        npc.rig.dastmalMesh.visible = false;
        const wb = npc.walkBlend;
        const s = Math.sin(npc.walkPhase);
        const c = Math.cos(npc.walkPhase);
        const sway = Math.sin(elapsedSec * 1.6 + npc.index);
        const rub = Math.sin(elapsedSec * 2.5 + npc.index);

        npc.rig.bodyGroup.position.set(
          s * 0.011 * wb,
          Math.abs(c) * 0.016 * wb + Math.sin(elapsedSec * 1.9 + npc.lookOffset) * 0.01 * (1 - wb),
          0
        );
        // Gentle supportive lower-back curve & warm sway
        npc.rig.bodyGroup.rotation.set(
          -0.055 + wb * 0.015,
          s * 0.036 * wb,
          sway * 0.025 * (1 - wb * 0.4) - c * 0.016 * wb
        );

        const leftKnee = Math.max(0.05, Math.sin(npc.walkPhase + 0.55) * 0.42 + 0.06);
        const rightKnee = Math.max(0.05, -Math.sin(npc.walkPhase + 0.55) * 0.42 + 0.06);
        npc.rig.leftLeg.rotation.set(s * 0.42 * wb, 0, -0.04);
        npc.rig.rightLeg.rotation.set(-s * 0.42 * wb, 0, 0.04);
        npc.rig.leftShin.rotation.x = THREE.MathUtils.lerp(0.05, leftKnee, wb);
        npc.rig.rightShin.rotation.x = THREE.MathUtils.lerp(0.05, rightKnee, wb);

        // Left arm cradles & gently caresses her pregnant belly whether walking or standing
        npc.rig.leftArm.rotation.set(-0.52, 0, 0.24);
        npc.rig.leftForearm.rotation.set(-0.98 + rub * 0.075, 0, 0.46);
        // When standing still, both hands lovingly hold her belly; when walking, right arm swings softly for balance
        npc.rig.rightArm.rotation.set(
          THREE.MathUtils.lerp(-0.48, s * 0.36, wb),
          0,
          THREE.MathUtils.lerp(-0.22, 0.06, wb)
        );
        npc.rig.rightForearm.rotation.set(
          THREE.MathUtils.lerp(-0.96 - rub * 0.065, -0.18 - Math.max(0, s) * 0.22, wb),
          0,
          THREE.MathUtils.lerp(-0.44, 0, wb)
        );
        npc.rig.headGroup.rotation.x = 0.05 + sway * 0.025;
      } else {
        npc.rig.dastmalMesh.visible = false;
        npc.rig.leftForearm.rotation.z = 0;
        npc.rig.rightForearm.rotation.z = 0;
        // Articulated GTA-style blended gait (knees, elbows, subtle hip sway & counter-twist)
        const wb = npc.walkBlend;
        const amp = isUrgent ? 0.74 : 0.54;
        const s = Math.sin(npc.walkPhase);
        const c = Math.cos(npc.walkPhase);
        const femaleGrace = npc.variant === 'woman' ? 0.84 : 1.0;

        npc.rig.bodyGroup.position.set(
          s * (isUrgent ? 0.018 : 0.013) * wb,
          (Math.abs(c) * (isUrgent ? 0.048 : 0.026)) * wb +
            Math.sin(elapsedSec * 2.1 + npc.lookOffset) * 0.008 * (1 - wb),
          0
        );
        npc.rig.bodyGroup.rotation.set(
          wb * (isUrgent ? 0.09 : 0.03),
          s * (isUrgent ? 0.08 : 0.048) * femaleGrace * wb,
          -c * 0.02 * femaleGrace * wb
        );

        const leftKnee = Math.max(0.05, Math.sin(npc.walkPhase + 0.55) * (isUrgent ? 0.86 : 0.56) + 0.06);
        const rightKnee = Math.max(0.05, -Math.sin(npc.walkPhase + 0.55) * (isUrgent ? 0.86 : 0.56) + 0.06);
        npc.rig.leftLeg.rotation.set(s * amp * wb, 0, 0);
        npc.rig.rightLeg.rotation.set(npc.kickTimer > 0.5 ? -1.15 : -s * amp * wb, 0, 0);
        npc.rig.leftShin.rotation.x = THREE.MathUtils.lerp(0.04, leftKnee, wb);
        npc.rig.rightShin.rotation.x =
          npc.kickTimer > 0.5 ? 0.2 : THREE.MathUtils.lerp(0.04, rightKnee, wb);

        npc.rig.leftArm.rotation.set(-s * amp * 0.82 * wb, 0, wb * -0.04 * femaleGrace);
        npc.rig.rightArm.rotation.set(s * amp * 0.82 * wb, 0, wb * 0.04 * femaleGrace);
        npc.rig.leftForearm.rotation.x = npc.rig.bagGroup.visible
          ? -0.34
          : THREE.MathUtils.lerp(-0.14, -0.22 - Math.max(0, -s) * 0.44, wb);
        npc.rig.rightForearm.rotation.x = THREE.MathUtils.lerp(-0.14, -0.22 - Math.max(0, s) * 0.44, wb);
        npc.rig.headGroup.rotation.x = 0;
      }

      // Lifelike pedestrian head glance toward nearby player, chat partner, or natural street scan
      if (!isCrying) {
        let targetHeadYaw = Math.sin(elapsedSec * 0.75 + npc.lookOffset) * 0.22;
        if (isProposing || isSocialChatting) {
          targetHeadYaw = isProposing ? 0 : Math.sin(elapsedSec * 1.4 + npc.index) * 0.1;
        } else if (!this.titlePanMode && !this.hidingHouseId && distPlayer < 7.5 && npc.panicTimer <= 0 && !isNpcShayi) {
          const yawToPlayer = Math.atan2(pPos.x - npc.pos.x, pPos.z - npc.pos.z);
          let relYaw = yawToPlayer - npc.yaw;
          while (relYaw > Math.PI) relYaw -= Math.PI * 2;
          while (relYaw < -Math.PI) relYaw += Math.PI * 2;
          if (Math.abs(relYaw) < 1.35) {
            targetHeadYaw = THREE.MathUtils.clamp(relYaw, -0.58, 0.58);
          }
        }
        npc.rig.headGroup.rotation.y = THREE.MathUtils.damp(npc.rig.headGroup.rotation.y, targetHeadYaw, 6, dt);
      }
    }

    // Check if ANY moving car hits the player!
    if (
      !this.titlePanMode &&
      !this.hidingHouseId &&
      !this.activeVehicle &&
      !this.vehicleTransition &&
      !this.isTaxiControllingPlayer() &&
      this.playerHitCooldown <= 0 &&
      this.playerDownTimer <= 0
    ) {
      for (const v of this.vehicles) {
        if (this.isVehicleAmbulanceUnit(v)) continue;
        if (Math.abs(v.speed) <= 3.8) continue;
        if (Math.abs(v.pos.y - this.playerPos.y) > 1.8) continue;
        const dxP = this.playerPos.x - v.pos.x;
        const dzP = this.playerPos.z - v.pos.z;
        const hitRad = Math.max(1.75, v.rig.halfWidth + 0.74);
        if (dxP * dxP + dzP * dzP < hitRad * hitRad) {
          this.triggerPlayerHitByVehicle(v);
          break;
        }
      }
    }
  }

  private triggerPlayerHitByVehicle(v: VehicleEntity) {
    const dx = this.playerPos.x - v.pos.x;
    const dz = this.playerPos.z - v.pos.z;
    const len = Math.hypot(dx, dz) || 1;
    const nx = dx / len;
    const nz = dz / len;

    this.playerPos.x = v.pos.x + nx * (v.rig.halfWidth + 1.05);
    this.playerPos.z = v.pos.z + nz * (v.rig.halfWidth + 1.05);
    this.resolveCollisions(this.playerPos, 0.48);

    const pushSpeed = THREE.MathUtils.clamp(Math.abs(v.speed) * 0.78, 7.5, 16);
    this.playerHitVel.set(nx * pushSpeed, 0, nz * pushSpeed);
    this.playerVelY = 4.2;
    this.isGrounded = false;
    this.isSitting = false;
    this.isHiding = false;
    this.isDancingShayi = false;
    this.playerRig.dastmalMesh.visible = false;
    this.playerDownTimer = 1.65;
    this.playerHitCooldown = 2.6;

    const dmg = Math.round(THREE.MathUtils.clamp(14 + Math.abs(v.speed) * 1.15, 16, 42));
    this.health = Math.max(0, this.health - dmg);
    if (this.health <= 0) {
      this.playerDownTimer = 2.5;
    }

    soundManager.playBounce();
    this.shakeIntensity = 0.42;
    this.hitstopTimer = 0.05;
    this.showToast(
      `سەیارە لێیدا! -${dmg} تەندروستی`,
      `Hit by a vehicle! -${dmg} HP`,
      'warn'
    );
  }

  private getVehicleInvMass(v: VehicleEntity): number {
    if (v.type === 'bus') return 0.25;
    if (v.type === 'ambulance' || v.type === 'marziya' || v.type === 'pickup') return 0.55;
    if (v.type === 'motorcycle' || v.type === 'hondairani') return 1.85;
    return 1.0;
  }

  private resolveAllVehicleCollisions() {
    const count = this.vehicles.length;
    if (count < 2) return;

    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < count; i++) {
        const vA = this.vehicles[i];
        const fxA = Math.sin(vA.yaw);
        const fzA = Math.cos(vA.yaw);
        const isMotoA = vA.rig.halfLength <= 1.25;
        const offA = isMotoA ? 0 : Math.max(0.25, vA.rig.halfLength - vA.rig.halfWidth * 0.72);
        const rA = isMotoA ? vA.rig.halfWidth + 0.2 : vA.rig.halfWidth * 0.94;

        for (let j = i + 1; j < count; j++) {
          const vB = this.vehicles[j];
          if (Math.abs(vA.pos.y - vB.pos.y) > 2.2) continue;

          const maxReach = vA.rig.halfLength + vB.rig.halfLength + 1.8;
          const bdx = vB.pos.x - vA.pos.x;
          const bdz = vB.pos.z - vA.pos.z;
          if (bdx * bdx + bdz * bdz > maxReach * maxReach) continue;

          const fxB = Math.sin(vB.yaw);
          const fzB = Math.cos(vB.yaw);
          const isMotoB = vB.rig.halfLength <= 1.25;
          const offB = isMotoB ? 0 : Math.max(0.25, vB.rig.halfLength - vB.rig.halfWidth * 0.72);
          const rB = isMotoB ? vB.rig.halfWidth + 0.2 : vB.rig.halfWidth * 0.94;
          const sumR = rA + rB;
          const sumRSq = sumR * sumR;

          let bestOverlap = 0;
          let bestNx = 0;
          let bestNz = 0;

          const aOffsets = isMotoA ? [0] : [-offA, offA];
          const bOffsets = isMotoB ? [0] : [-offB, offB];

          for (const oa of aOffsets) {
            const ax = vA.pos.x + fxA * oa;
            const az = vA.pos.z + fzA * oa;
            for (const ob of bOffsets) {
              const bx = vB.pos.x + fxB * ob;
              const bz = vB.pos.z + fzB * ob;
              const dx = bx - ax;
              const dz = bz - az;
              const dSq = dx * dx + dz * dz;
              if (dSq < sumRSq) {
                const dist = Math.sqrt(dSq);
                const overlap = sumR - dist;
                if (overlap > bestOverlap) {
                  bestOverlap = overlap;
                  if (dist > 0.001) {
                    bestNx = dx / dist;
                    bestNz = dz / dist;
                  } else {
                    const fLen = Math.hypot(bdx, bdz);
                    bestNx = fLen > 0.001 ? bdx / fLen : 1;
                    bestNz = fLen > 0.001 ? bdz / fLen : 0;
                  }
                }
              }
            }
          }

          if (bestOverlap <= 0.001) continue;

          const wA = this.getVehicleInvMass(vA);
          const wB = this.getVehicleInvMass(vB);
          const wTotal = wA + wB;
          const sepA = bestOverlap * (wA / wTotal);
          const sepB = bestOverlap * (wB / wTotal);

          vA.pos.x -= bestNx * sepA;
          vA.pos.z -= bestNz * sepA;
          vB.pos.x += bestNx * sepB;
          vB.pos.z += bestNz * sepB;

          this.resolveCollisions(vA.pos, Math.max(vA.rig.halfWidth, 0.92));
          this.resolveCollisions(vB.pos, Math.max(vB.rig.halfWidth, 0.92));

          if (pass === 0) {
            const vxA = fxA * vA.speed;
            const vzA = fzA * vA.speed;
            const vxB = fxB * vB.speed;
            const vzB = fzB * vB.speed;
            const relVn = (vxB - vxA) * bestNx + (vzB - vzA) * bestNz;

            if (relVn < 0) {
              const impact = -relVn;
              const playerInvolved =
                vA === this.activeVehicle ||
                vB === this.activeVehicle ||
                vA === this.taxiRide.vehicle ||
                vB === this.taxiRide.vehicle;

              if (playerInvolved && impact > 6.8 && !this.titlePanMode) {
                soundManager.playBounce();
                this.shakeIntensity = Math.min(0.42, impact * 0.022);
                const playerVeh =
                  vA === this.activeVehicle ? vA : vB === this.activeVehicle ? vB : null;
                const otherVeh = playerVeh === vA ? vB : vA;
                if (
                  playerVeh &&
                  (playerVeh.type === 'motorcycle' || playerVeh.type === 'hondairani') &&
                  !this.isVehicleAmbulanceUnit(otherVeh) &&
                  Math.abs(otherVeh.speed) > 4.2 &&
                  impact > 9.2 &&
                  this.playerHitCooldown <= 0
                ) {
                  this.forceExitVehicleImmediate();
                  this.triggerPlayerHitByVehicle(otherVeh);
                }
              }

              // Dampen/bounce vehicle speeds cleanly so cars cannot pass through each other
              const dotA = fxA * bestNx + fzA * bestNz;
              const dotB = fxB * bestNx + fzB * bestNz;
              if (Math.abs(dotA) > 0.2) {
                vA.speed *= -0.22;
              } else {
                vA.speed *= 0.65;
              }
              if (Math.abs(dotB) > 0.2) {
                vB.speed *= -0.22;
              } else {
                vB.speed *= 0.65;
              }

              if (vA.isAI) vA.aiPauseTimer = Math.max(vA.aiPauseTimer, 0.65);
              if (vB.isAI) vB.aiPauseTimer = Math.max(vB.aiPauseTimer, 0.65);
            }
          }
        }
      }
    }

    for (const v of this.vehicles) {
      v.rig.root.position.copy(v.pos);
    }
    if (this.activeVehicle) {
      this.playerPos.copy(this.activeVehicle.pos);
    }
  }

  private triggerVehicleHitNpc(npc: NpcEntity, hittingVehicle: VehicleEntity) {
    if (npc.injuredPhase || npc.insideHouseTimer > 0) return;

    npc.injuredPhase = 'downed';
    npc.injuredTimer = 0;
    npc.panicTimer = 0;
    npc.socialTimer = 0;
    npc.socialPartnerIdx = null;
    npc.targetHouseDoor = null;
    npc.chatBadgeGroup.visible = false;

    if (this.activeProposal?.npcIndex === npc.index) {
      this.activeProposal = null;
      npc.rig.weddingRingGroup.visible = npc.marriedToPlayer || npc.marriedToNpcIndex !== null;
    }

    // Knock NPC sideways onto the street
    const dx = npc.pos.x - hittingVehicle.pos.x;
    const dz = npc.pos.z - hittingVehicle.pos.z;
    const len = Math.hypot(dx, dz) || 1;
    const sideX = dx / len;
    const sideZ = dz / len;
    npc.pos.x = hittingVehicle.pos.x + sideX * (hittingVehicle.rig.halfWidth + 1.05);
    npc.pos.z = hittingVehicle.pos.z + sideZ * (hittingVehicle.rig.halfWidth + 1.05);
    this.resolveCollisions(npc.pos, 0.45);
    npc.vel.set(sideX * 7.5, 0, sideZ * 7.5);
    npc.yaw = Math.atan2(sideX, sideZ);

    if (hittingVehicle === this.activeVehicle) {
      soundManager.playBounce();
      this.shakeIntensity = 0.28;
      this.hitstopTimer = 0.04;
      if (this.wantedStars < 1) {
        this.addWanted(1);
      }
    }

    this.spawnAmbulanceRescue(npc);
  }

  private spawnAmbulanceRescue(npc: NpcEntity) {
    if (this.activeRescues.length >= 2) return;
    if (this.activeRescues.some((r) => r.npcIndex === npc.index)) return;

    const roadLines = [-120, -60, 0, 60, 120];
    let bestSpawnX = roadLines[2];
    let bestSpawnZ = roadLines[2];
    let bestYaw = 0;
    let bestScore = Infinity;

    for (const rx of roadLines) {
      for (const rz of roadLines) {
        const candidates: Array<{ x: number; z: number; yaw: number }> = [
          { x: rx, z: THREE.MathUtils.clamp(npc.pos.z - 38, -138, 138), yaw: 0 },
          { x: rx, z: THREE.MathUtils.clamp(npc.pos.z + 38, -138, 138), yaw: Math.PI },
          { x: THREE.MathUtils.clamp(npc.pos.x - 38, -138, 138), z: rz, yaw: Math.PI * 0.5 },
          { x: THREE.MathUtils.clamp(npc.pos.x + 38, -138, 138), z: rz, yaw: -Math.PI * 0.5 },
        ];
        for (const cand of candidates) {
          const d = Math.hypot(cand.x - npc.pos.x, cand.z - npc.pos.z);
          if (d < 26) continue;
          const score = Math.abs(d - 38);
          if (score < bestScore) {
            bestScore = score;
            bestSpawnX = cand.x;
            bestSpawnZ = cand.z;
            bestYaw = cand.yaw;
          }
        }
      }
    }

    const ambPos = new THREE.Vector3(bestSpawnX, 0.04, bestSpawnZ);
    this.resolveCollisions(ambPos, 1.5);

    const ambulance = this.spawnVehicle('ambulance', '#ffffff', ambPos.x, ambPos.z, bestYaw, false);
    ambulance.isPolice = false;
    ambulance.speed = 12;

    const medicCustom: PlayerCustomization = {
      ...DEFAULT_CUSTOMIZATION,
      gender: 'boy',
      outfitStyle: 'casual',
      shirtColor: '#0d9488',
      pantsColor: '#0f172a',
      sashColor: '#dc2626',
      hatStyle: 'none',
      hatColor: '#0d9488',
      hairStyle: 'classic',
      hairColor: '#1e293b',
      beardStyle: 'none',
      skinColor: '#e2a882',
    };

    const paramedic1 = buildHumanoidModel(medicCustom, { isParamedic: true, shadow: false });
    const paramedic2 = buildHumanoidModel(
      { ...medicCustom, hairColor: '#3f2c22', skinColor: '#d4946a' },
      { isParamedic: true, shadow: false }
    );
    paramedic1.root.visible = false;
    paramedic2.root.visible = false;
    this.scene.add(paramedic1.root, paramedic2.root);

    const stretcher = buildStretcherModel();
    stretcher.root.visible = false;
    this.scene.add(stretcher.root);

    // Pulsing SOS medical cross beacon over the downed NPC
    const sosBeacon = new THREE.Group();
    const sosMat = new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: '#ef4444',
      emissiveIntensity: 1.5,
      roughness: 0.3,
    });
    const sosRingMat = new THREE.MeshBasicMaterial({
      color: '#f87171',
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.28, 24), sosRingMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.56, 0.1), sosMat);
    crossV.position.y = 1.15;
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.1), sosMat);
    crossH.position.y = 1.15;
    sosBeacon.add(ring, crossV, crossH);
    sosBeacon.position.set(npc.pos.x, 0.1, npc.pos.z);
    this.scene.add(sosBeacon);

    const stopSpot = new THREE.Vector3(npc.pos.x + 4.4, 0.04, npc.pos.z + 2.8);
    this.resolveCollisions(stopSpot, 2.1);

    this.activeRescues.push({
      npcIndex: npc.index,
      ambulance,
      paramedic1,
      paramedic2,
      stretcher,
      sosBeacon,
      phase: 'dispatch',
      timer: 0,
      stopSpot,
    });

    this.showToast(
      'ئەنبوڵانس (١٢٢) بەڕێکەوت بۆ فریاکەوتنی بریندارەکە!',
      'Ambulance (122) dispatched to rescue injured pedestrian!',
      'warn'
    );
  }

  private steerAmbulanceToward(amb: VehicleEntity, targetX: number, targetZ: number, maxSpeed: number, dt: number) {
    const dx = targetX - amb.pos.x;
    const dz = targetZ - amb.pos.z;
    const desiredYaw = Math.atan2(dx, dz);

    // Lightweight building avoidance whisker probes ahead left & right
    const steerYaw = desiredYaw;
    const probeDist = 6.2;
    const leftX = amb.pos.x + Math.sin(steerYaw + 0.55) * probeDist;
    const leftZ = amb.pos.z + Math.cos(steerYaw + 0.55) * probeDist;
    const rightX = amb.pos.x + Math.sin(steerYaw - 0.55) * probeDist;
    const rightZ = amb.pos.z + Math.cos(steerYaw - 0.55) * probeDist;
    const midX = amb.pos.x + Math.sin(steerYaw) * probeDist;
    const midZ = amb.pos.z + Math.cos(steerYaw) * probeDist;

    let hitMid = false;
    let hitLeft = false;
    let hitRight = false;
    for (const c of this.world.colliders) {
      if (midX >= c.minX - 1.3 && midX <= c.maxX + 1.3 && midZ >= c.minZ - 1.3 && midZ <= c.maxZ + 1.3) hitMid = true;
      if (leftX >= c.minX - 1.2 && leftX <= c.maxX + 1.2 && leftZ >= c.minZ - 1.2 && leftZ <= c.maxZ + 1.2) hitLeft = true;
      if (rightX >= c.minX - 1.2 && rightX <= c.maxX + 1.2 && rightZ >= c.minZ - 1.2 && rightZ <= c.maxZ + 1.2) hitRight = true;
    }

    let finalYaw = desiredYaw;
    if (hitMid) {
      finalYaw += hitLeft && !hitRight ? -0.95 : 0.95;
    }

    let diff = finalYaw - amb.yaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    amb.yaw += THREE.MathUtils.clamp(diff, -2.8 * dt, 2.8 * dt);
    amb.steerAngle = THREE.MathUtils.clamp(diff * 0.65, -0.45, 0.45);
    amb.speed = THREE.MathUtils.damp(amb.speed, maxSpeed, 5, dt);

    amb.pos.x += Math.sin(amb.yaw) * amb.speed * dt;
    amb.pos.z += Math.cos(amb.yaw) * amb.speed * dt;
    this.resolveCollisions(amb.pos, 1.45);
    amb.pos.y = this.groundHeightAt(amb.pos.x, amb.pos.z) - 0.08;

    amb.rig.root.position.copy(amb.pos);
    amb.rig.root.rotation.y = amb.yaw;
    for (const p of amb.rig.frontSteerPivots) p.rotation.y = amb.steerAngle;
    for (const w of amb.rig.wheels) w.rotation.x += amb.speed * dt * 2.2;
  }

  private updateAmbulanceRescues(dt: number, elapsedSec: number) {
    for (let i = this.activeRescues.length - 1; i >= 0; i--) {
      const r = this.activeRescues[i];
      const npc = this.npcs[r.npcIndex];
      const amb = r.ambulance;
      if (!npc || !amb) {
        this.cleanupAmbulanceRescue(i);
        continue;
      }

      r.timer += dt;

      // Flash red & blue medical siren lights
      if (amb.rig.sirenRedMat && amb.rig.sirenBlueMat) {
        const flash = Math.sin(elapsedSec * 16) > 0;
        amb.rig.sirenRedMat.emissiveIntensity = flash ? 2.6 : 0.25;
        amb.rig.sirenBlueMat.emissiveIntensity = !flash ? 2.6 : 0.25;
      }

      const fwdX = Math.sin(amb.yaw);
      const fwdZ = Math.cos(amb.yaw);
      const sideX = Math.cos(amb.yaw);
      const sideZ = -Math.sin(amb.yaw);
      const rearPos = _v1.set(amb.pos.x - fwdX * 3.15, 0.14, amb.pos.z - fwdZ * 3.15);
      const bayPos = _v2.set(amb.pos.x - fwdX * 0.9, 0.72, amb.pos.z - fwdZ * 0.9);

      if (r.phase === 'dispatch') {
        r.sosBeacon.visible = true;
        r.sosBeacon.position.set(npc.pos.x, 0.1 + Math.sin(elapsedSec * 4) * 0.08, npc.pos.z);
        r.sosBeacon.rotation.y = elapsedSec * 2.4;

        const distStop = Math.hypot(r.stopSpot.x - amb.pos.x, r.stopSpot.z - amb.pos.z);
        if (distStop > 2.4 && r.timer < 14) {
          this.steerAmbulanceToward(amb, r.stopSpot.x, r.stopSpot.z, distStop > 10 ? 18 : 11, dt);
        } else {
          // Turn so the rear doors face toward the downed patient
          const rearFaceYaw = Math.atan2(amb.pos.x - npc.pos.x, amb.pos.z - npc.pos.z);
          amb.yaw = rearFaceYaw;
          amb.speed = 0;
          amb.rig.root.position.copy(amb.pos);
          amb.rig.root.rotation.y = amb.yaw;
          r.phase = 'treating';
          r.timer = 0;
        }
      } else if (r.phase === 'treating') {
        const openAlpha = smoothstep01(0, 0.65, r.timer);
        if (amb.rig.rearDoorLeftPivot) amb.rig.rearDoorLeftPivot.rotation.y = openAlpha * 1.95;
        if (amb.rig.rearDoorRightPivot) amb.rig.rearDoorRightPivot.rotation.y = -openAlpha * 1.95;

        const patientSideX = npc.pos.x + sideX * 0.95;
        const patientSideZ = npc.pos.z + sideZ * 0.95;
        const pYaw = Math.atan2(npc.pos.x - patientSideX, npc.pos.z - patientSideZ);

        r.sosBeacon.visible = r.timer < 3.4;
        r.sosBeacon.position.set(npc.pos.x, 0.1 + Math.sin(elapsedSec * 4) * 0.08, npc.pos.z);
        r.sosBeacon.rotation.y = elapsedSec * 2.4;

        r.stretcher.root.visible = true;
        r.paramedic1.root.visible = true;
        r.paramedic2.root.visible = true;

        if (r.timer < 1.35) {
          // Roll stretcher and run paramedics from rear doors to patient's side
          const a = smoothstep01(0.15, 1.35, r.timer);
          r.stretcher.root.position.set(
            THREE.MathUtils.lerp(rearPos.x, patientSideX, a),
            0.14,
            THREE.MathUtils.lerp(rearPos.z, patientSideZ, a)
          );
          r.stretcher.root.rotation.y = amb.yaw;

          const p1x = r.stretcher.root.position.x - fwdX * 1.1;
          const p1z = r.stretcher.root.position.z - fwdZ * 1.1;
          const p2x = r.stretcher.root.position.x + fwdX * 1.1;
          const p2z = r.stretcher.root.position.z + fwdZ * 1.1;
          r.paramedic1.root.position.set(p1x, 0.14, p1z);
          r.paramedic2.root.position.set(p2x, 0.14, p2z);
          r.paramedic1.root.rotation.y = amb.yaw;
          r.paramedic2.root.rotation.y = amb.yaw;
          const walkS = Math.sin(r.timer * 12) * 0.55;
          r.paramedic1.leftLeg.rotation.x = walkS;
          r.paramedic1.rightLeg.rotation.x = -walkS;
          r.paramedic2.leftLeg.rotation.x = -walkS;
          r.paramedic2.rightLeg.rotation.x = walkS;
          r.paramedic1.leftArm.rotation.set(-0.75, 0, 0);
          r.paramedic1.rightArm.rotation.set(-0.75, 0, 0);
          r.paramedic2.leftArm.rotation.set(-0.75, 0, 0);
          r.paramedic2.rightArm.rotation.set(-0.75, 0, 0);
        } else if (r.timer < 3.1) {
          // Kneel beside patient & administer emergency aid / vitals check!
          r.stretcher.root.position.set(patientSideX, 0.14, patientSideZ);
          r.stretcher.root.rotation.y = npc.yaw;

          const cpr = Math.sin((r.timer - 1.35) * 10);
          const kneelY = -0.34;
          r.paramedic1.root.position.set(npc.pos.x - sideX * 0.85, 0.14, npc.pos.z - sideZ * 0.85);
          r.paramedic1.root.rotation.y = Math.atan2(sideX, sideZ);
          r.paramedic1.bodyGroup.position.y = kneelY;
          r.paramedic1.leftLeg.rotation.x = -1.2;
          r.paramedic1.rightLeg.rotation.x = -0.35;
          r.paramedic1.leftShin.rotation.x = 1.4;
          r.paramedic1.rightShin.rotation.x = 1.15;
          r.paramedic1.leftArm.rotation.set(-1.1 + cpr * 0.18, 0, 0);
          r.paramedic1.rightArm.rotation.set(-1.1 + cpr * 0.18, 0, 0);

          r.paramedic2.root.position.set(npc.pos.x + fwdX * 0.85, 0.14, npc.pos.z + fwdZ * 0.85);
          r.paramedic2.root.rotation.y = pYaw;
          r.paramedic2.bodyGroup.position.y = kneelY;
          r.paramedic2.leftLeg.rotation.x = -1.2;
          r.paramedic2.rightLeg.rotation.x = -0.35;
          r.paramedic2.leftShin.rotation.x = 1.4;
          r.paramedic2.rightShin.rotation.x = 1.15;
          r.paramedic2.leftArm.rotation.set(-0.8, 0, 0);
          r.paramedic2.rightArm.rotation.set(-0.95 - cpr * 0.1, 0, 0);
        } else if (r.timer < 4.2) {
          // Gently lift injured NPC onto the medical stretcher!
          const lift = smoothstep01(3.1, 4.15, r.timer);
          npc.injuredPhase = 'on_stretcher';
          r.stretcher.root.position.set(patientSideX, 0.14, patientSideZ);
          r.stretcher.root.rotation.y = amb.yaw;

          npc.rig.root.visible = true;
          npc.rig.root.position.set(
            THREE.MathUtils.lerp(npc.pos.x, patientSideX, lift),
            0.2 + Math.sin(lift * Math.PI) * 0.45 + lift * 0.72,
            THREE.MathUtils.lerp(npc.pos.z, patientSideZ, lift)
          );
          npc.rig.root.rotation.set(-Math.PI / 2, lerpAngleRadians(npc.yaw, amb.yaw, lift), 0);

          for (const med of [r.paramedic1, r.paramedic2]) {
            med.bodyGroup.position.y = THREE.MathUtils.lerp(-0.34, 0, lift);
            med.leftLeg.rotation.x = 0;
            med.rightLeg.rotation.x = 0;
            med.leftShin.rotation.x = 0.05;
            med.rightShin.rotation.x = 0.05;
            med.leftArm.rotation.set(-0.95, 0, 0);
            med.rightArm.rotation.set(-0.95, 0, 0);
          }
          r.paramedic1.root.position.set(patientSideX - fwdX * 1.15, 0.14, patientSideZ - fwdZ * 1.15);
          r.paramedic2.root.position.set(patientSideX + fwdX * 1.15, 0.14, patientSideZ + fwdZ * 1.15);
          r.paramedic1.root.rotation.y = amb.yaw;
          r.paramedic2.root.rotation.y = amb.yaw;
        } else {
          r.sosBeacon.visible = false;
          r.phase = 'loading';
          r.timer = 0;
        }
      } else if (r.phase === 'loading') {
        if (r.timer < 1.65) {
          // Roll stretcher smoothly into rear cargo bay of Ambulance
          const loadA = smoothstep01(0, 1.55, r.timer);
          const sPos = _v3.lerpVectors(rearPos, bayPos, loadA);
          r.stretcher.root.visible = loadA < 0.94;
          r.stretcher.root.position.set(sPos.x, 0.14 + smoothstep01(0.45, 0.95, loadA) * 0.52, sPos.z);
          r.stretcher.root.rotation.y = amb.yaw;

          npc.rig.root.visible = loadA < 0.94;
          npc.rig.root.position.set(
            r.stretcher.root.position.x,
            r.stretcher.root.position.y + 0.78,
            r.stretcher.root.position.z
          );
          npc.rig.root.rotation.set(-Math.PI / 2, amb.yaw, 0);

          const walkS = Math.sin(r.timer * 10) * 0.45;
          r.paramedic1.root.visible = loadA < 0.85;
          r.paramedic2.root.visible = loadA < 0.78;
          r.paramedic1.root.position.set(sPos.x - fwdX * 1.1, 0.14, sPos.z - fwdZ * 1.1);
          r.paramedic2.root.position.set(sPos.x + fwdX * 1.1, 0.14, sPos.z + fwdZ * 1.1);
          r.paramedic1.leftLeg.rotation.x = walkS;
          r.paramedic1.rightLeg.rotation.x = -walkS;
          r.paramedic2.leftLeg.rotation.x = -walkS;
          r.paramedic2.rightLeg.rotation.x = walkS;
        } else if (r.timer < 2.45) {
          // Close rear ambulance doors before speeding to Hospital
          npc.injuredPhase = 'in_ambulance';
          npc.rig.root.visible = false;
          r.stretcher.root.visible = false;
          r.paramedic1.root.visible = false;
          r.paramedic2.root.visible = false;
          const closeA = 1 - smoothstep01(1.65, 2.35, r.timer);
          if (amb.rig.rearDoorLeftPivot) amb.rig.rearDoorLeftPivot.rotation.y = closeA * 1.95;
          if (amb.rig.rearDoorRightPivot) amb.rig.rearDoorRightPivot.rotation.y = -closeA * 1.95;
        } else {
          if (amb.rig.rearDoorLeftPivot) amb.rig.rearDoorLeftPivot.rotation.y = 0;
          if (amb.rig.rearDoorRightPivot) amb.rig.rearDoorRightPivot.rotation.y = 0;
          r.phase = 'transporting';
          r.timer = 0;
          this.showToast(
            'بریندارەکە خرایە ناو ئەنبوڵانس بەرەو نەخۆشخانە!',
            'Patient loaded into Ambulance — heading to Central Hospital!',
            'info'
          );
        }
      } else if (r.phase === 'transporting') {
        const hosp = this.world.hospitalPos;
        const distHosp = Math.hypot(hosp.x - amb.pos.x, hosp.z - amb.pos.z);
        if (distHosp > 6.2 && r.timer < 18) {
          this.steerAmbulanceToward(amb, hosp.x, hosp.z, distHosp > 14 ? 17.5 : 10.5, dt);
          npc.pos.copy(amb.pos);
        } else {
          amb.speed = 0;
          amb.yaw = Math.PI;
          amb.rig.root.position.copy(amb.pos);
          amb.rig.root.rotation.y = amb.yaw;
          r.phase = 'arrived';
          r.timer = 0;
        }
      } else if (r.phase === 'arrived') {
        const openA = smoothstep01(0, 0.65, r.timer);
        if (r.timer < 2.3) {
          if (amb.rig.rearDoorLeftPivot) amb.rig.rearDoorLeftPivot.rotation.y = openA * 1.95;
          if (amb.rig.rearDoorRightPivot) amb.rig.rearDoorRightPivot.rotation.y = -openA * 1.95;
          const rollOut = smoothstep01(0.55, 1.95, r.timer);
          r.stretcher.root.visible = true;
          r.stretcher.root.position.set(
            THREE.MathUtils.lerp(bayPos.x, rearPos.x, rollOut),
            0.14 + (1 - rollOut) * 0.45,
            THREE.MathUtils.lerp(bayPos.z, rearPos.z, rollOut)
          );
          r.stretcher.root.rotation.y = amb.yaw;
          npc.rig.root.visible = true;
          npc.rig.root.position.set(
            r.stretcher.root.position.x,
            r.stretcher.root.position.y + 0.78,
            r.stretcher.root.position.z
          );
          npc.rig.root.rotation.set(-Math.PI / 2, amb.yaw, 0);
          r.paramedic1.root.visible = true;
          r.paramedic1.root.position.set(r.stretcher.root.position.x - 0.9, 0.14, r.stretcher.root.position.z);
          r.paramedic1.root.rotation.y = amb.yaw;
        } else {
          // Patient discharged healthy at Central Hospital entrance!
          const hosp = this.world.hospitalPos;
          npc.pos.set(hosp.x + (Math.random() - 0.5) * 4, 0.14, hosp.z + 2.2);
          this.resolveCollisions(npc.pos, 0.5);
          npc.yaw = 0;
          npc.vel.set(0, 0, 0);
          npc.injuredPhase = null;
          npc.injuredTimer = 0;
          npc.panicTimer = 0;
          npc.rig.root.visible = true;
          npc.rig.root.position.copy(npc.pos);
          npc.rig.root.rotation.set(0, npc.yaw, 0);
          npc.rig.bodyGroup.position.set(0, 0, 0);
          npc.rig.bodyGroup.rotation.set(0, 0, 0);
          this.cleanupAmbulanceRescue(i);
          this.showToast(
            'بریندارەکە گەیەندرایە نەخۆشخانە و بە سەلامەتی چاکبووەوە!',
            'Patient safely admitted to Hospital and recovered!',
            'good'
          );
        }
      }
    }

    const sirenActive =
      (this.activeRescues.some((r) => r.phase === 'dispatch' || r.phase === 'transporting') ||
        Boolean(this.birthAmbulanceEvent && (this.birthAmbulanceEvent.phase === 'dispatch' || this.birthAmbulanceEvent.phase === 'transport'))) &&
      !this.paused &&
      !this.titlePanMode;
    soundManager.updateAmbulanceSiren(sirenActive, elapsedSec);
  }

  private updateBirthAmbulanceScene(dt: number, elapsedSec: number) {
    const ba = this.birthAmbulanceEvent;
    if (!ba) return;
    const spouseNpc = this.playerSpouse ? this.npcs[this.playerSpouse.npcIndex] : null;
    if (!spouseNpc) {
      this.cleanupBirthAmbulanceEvent();
      return;
    }

    ba.timer += dt;
    const amb = ba.ambulance;
    if (amb && amb.rig.sirenRedMat && amb.rig.sirenBlueMat) {
      const flash = Math.sin(elapsedSec * 16) > 0;
      amb.rig.sirenRedMat.emissiveIntensity = flash ? 2.6 : 0.25;
      amb.rig.sirenBlueMat.emissiveIntensity = !flash ? 2.6 : 0.25;
    }

    if (ba.phase === 'dispatch' && amb) {
      const dist = Math.hypot(spouseNpc.pos.x - amb.pos.x, spouseNpc.pos.z - amb.pos.z);
      if (dist > 5.8 && ba.timer < 12) {
        this.steerAmbulanceToward(amb, spouseNpc.pos.x, spouseNpc.pos.z, dist > 12 ? 19 : 12, dt);
      } else {
        amb.speed = 0;
        amb.yaw = Math.atan2(amb.pos.x - spouseNpc.pos.x, amb.pos.z - spouseNpc.pos.z);
        amb.rig.root.position.copy(amb.pos);
        amb.rig.root.rotation.y = amb.yaw;
        ba.phase = 'pickup';
        ba.timer = 0;
      }
      return;
    }

    if (ba.phase === 'pickup' && amb && ba.stretcher && ba.paramedic1 && ba.paramedic2) {
      const fwdX = Math.sin(amb.yaw);
      const fwdZ = Math.cos(amb.yaw);
      const sideX = Math.cos(amb.yaw);
      const sideZ = -Math.sin(amb.yaw);
      const rearX = amb.pos.x - fwdX * 3.1;
      const rearZ = amb.pos.z - fwdZ * 3.1;
      const bayX = amb.pos.x - fwdX * 0.9;
      const bayZ = amb.pos.z - fwdZ * 0.9;

      if (ba.timer < 1.3) {
        const openA = smoothstep01(0, 0.55, ba.timer);
        if (amb.rig.rearDoorLeftPivot) amb.rig.rearDoorLeftPivot.rotation.y = openA * 1.95;
        if (amb.rig.rearDoorRightPivot) amb.rig.rearDoorRightPivot.rotation.y = -openA * 1.95;
        const a = smoothstep01(0.15, 1.25, ba.timer);
        ba.stretcher.root.visible = true;
        ba.paramedic1.root.visible = true;
        ba.paramedic2.root.visible = true;
        ba.stretcher.root.position.set(
          THREE.MathUtils.lerp(rearX, spouseNpc.pos.x + sideX * 0.85, a),
          0.14,
          THREE.MathUtils.lerp(rearZ, spouseNpc.pos.z + sideZ * 0.85, a)
        );
        ba.stretcher.root.rotation.y = amb.yaw;
        ba.paramedic1.root.position.set(ba.stretcher.root.position.x - fwdX * 1.0, 0.14, ba.stretcher.root.position.z - fwdZ * 1.0);
        ba.paramedic2.root.position.set(ba.stretcher.root.position.x + fwdX * 1.0, 0.14, ba.stretcher.root.position.z + fwdZ * 1.0);
        ba.paramedic1.root.rotation.y = amb.yaw;
        ba.paramedic2.root.rotation.y = amb.yaw;
      } else if (ba.timer < 2.9) {
        const loadA = smoothstep01(1.3, 2.8, ba.timer);
        const sx = THREE.MathUtils.lerp(spouseNpc.pos.x + sideX * 0.85, bayX, loadA);
        const sz = THREE.MathUtils.lerp(spouseNpc.pos.z + sideZ * 0.85, bayZ, loadA);
        const sy = 0.14 + smoothstep01(0.45, 0.95, loadA) * 0.55;
        ba.stretcher.root.visible = loadA < 0.94;
        ba.stretcher.root.position.set(sx, sy, sz);
        spouseNpc.rig.root.visible = loadA < 0.94;
        spouseNpc.rig.root.position.set(sx, sy + 0.78, sz);
        spouseNpc.rig.root.rotation.set(-Math.PI / 2, amb.yaw, 0);
        spouseNpc.shadowMesh.visible = false;
        ba.paramedic1.root.visible = loadA < 0.85;
        ba.paramedic2.root.visible = loadA < 0.8;
        ba.paramedic1.root.position.set(sx - fwdX * 1.0, 0.14, sz - fwdZ * 1.0);
        ba.paramedic2.root.position.set(sx + fwdX * 1.0, 0.14, sz + fwdZ * 1.0);
      } else {
        if (amb.rig.rearDoorLeftPivot) amb.rig.rearDoorLeftPivot.rotation.y = 0;
        if (amb.rig.rearDoorRightPivot) amb.rig.rearDoorRightPivot.rotation.y = 0;
        ba.stretcher.root.visible = false;
        ba.paramedic1.root.visible = false;
        ba.paramedic2.root.visible = false;
        spouseNpc.rig.root.visible = false;
        ba.phase = 'transport';
        ba.timer = 0;
        this.showToast(
          `🚑 بەرەو ژووری لەدایکبوون لە نەخۆشخانەی ناوەندی!`,
          `🚑 Heading into the Hospital Maternity Delivery Room!`,
          'info'
        );
      }
      return;
    }

    if (ba.phase === 'transport' && amb) {
      const hosp = this.world.hospitalPos;
      const distHosp = Math.hypot(hosp.x - amb.pos.x, hosp.z - amb.pos.z);
      if (distHosp > 7.5 && ba.timer < 5.0) {
        this.steerAmbulanceToward(amb, hosp.x, hosp.z, 19.5, dt);
        spouseNpc.pos.copy(amb.pos);
        // Let player follow smoothly right outside ambulance camera range
        this.playerPos.set(amb.pos.x - Math.sin(amb.yaw) * 4.5, 0.14, amb.pos.z - Math.cos(amb.yaw) * 4.5);
        this.playerRig.root.visible = false;
      } else {
        // Transition cleanly inside 3D Hospital Maternity & Delivery Room (HOSPITAL_INTERIOR)!
        this.scene.remove(amb.rig.root);
        const vIdx = this.vehicles.indexOf(amb);
        if (vIdx !== -1) this.vehicles.splice(vIdx, 1);
        ba.ambulance = null;
        if (ba.paramedic1) this.scene.remove(ba.paramedic1.root);
        if (ba.paramedic2) this.scene.remove(ba.paramedic2.root);
        if (ba.stretcher) this.scene.remove(ba.stretcher.root);
        ba.paramedic1 = null;
        ba.paramedic2 = null;
        ba.stretcher = null;

        const hx = HOSPITAL_INTERIOR.x;
        const hz = HOSPITAL_INTERIOR.z;

        // Place Wife on Hospital Delivery Bed
        spouseNpc.pos.set(hx, 1.0, hz - 2.38);
        spouseNpc.rig.root.visible = true;
        spouseNpc.rig.root.position.copy(spouseNpc.pos);
        spouseNpc.rig.root.rotation.set(-Math.PI / 2, 0, 0);
        spouseNpc.rig.pregnantBellyGroup.visible = false;
        spouseNpc.shadowMesh.visible = false;

        // Place Player standing eagerly beside Delivery Bed
        this.playerPos.set(hx - 1.25, HOSPITAL_INTERIOR.y, hz - 1.25);
        this.playerYaw = 0.88;
        this.playerRig.root.visible = true;
        this.playerRig.root.position.copy(this.playerPos);
        resetHumanoidPose(this.playerRig, this.playerYaw);
        applyWeaponToRig(this.playerRig, 'hand');
        this.playerShadowMesh.visible = true;
        this.playerShadowMesh.position.set(this.playerPos.x, HOSPITAL_INTERIOR.y + 0.02, this.playerPos.z);

        // Spawn 3D Kurdish Doctor in White Coat + Stethoscope holding Swaddled Newborn Baby!
        const doctorRig = buildHumanoidModel(
          {
            outfitStyle: 'casual',
            shirtColor: '#f8fafc',
            pantsColor: '#0f172a',
            skinColor: '#e0ac69',
            hairColor: '#1f2937',
            hatStyle: 'none',
            hatColor: '#f8fafc',
            glasses: true,
            beardStyle: 'stubble',
          },
          { variant: 'man', isDoctor: true, shadow: false }
        );
        doctorRig.root.position.set(hx + 2.1, HOSPITAL_INTERIOR.y, hz - 1.5);
        doctorRig.root.rotation.y = -Math.PI * 0.55;
        this.scene.add(doctorRig.root);
        ba.doctorRig = doctorRig;

        const newbornMesh = buildNewbornBabyModel(ba.gender, spouseNpc.skinColor);
        newbornMesh.position.set(0, 1.06, 0.36);
        newbornMesh.rotation.set(0.14, Math.PI * 0.5, 0.12);
        doctorRig.bodyGroup.add(newbornMesh);
        ba.newbornMesh = newbornMesh;

        ba.phase = 'doctor_walk';
        ba.timer = 0;
        soundManager.playRomanticChime();
        this.showToast(
          ba.gender === 'girl'
            ? '🏥 پیرۆزە! منداڵێکی کچی جوان لەدایکبوو — دکتۆر دەیگەیەنێتە دەستت!'
            : '🏥 پیرۆزە! منداڵێکی کوڕی قۆز لەدایکبوو — دکتۆر دەیگەیەنێتە دەستت!',
          ba.gender === 'girl'
            ? '🏥 Congratulations! A healthy baby girl is born — Doctor is bringing her to you!'
            : '🏥 Congratulations! A healthy baby boy is born — Doctor is bringing him to you!',
          'good'
        );
        this.pushHudState();
      }
      return;
    }

    const hx = HOSPITAL_INTERIOR.x;
    const hz = HOSPITAL_INTERIOR.z;
    const doc = ba.doctorRig;
    if (!doc) return;

    // Subtle proud mother breathing on bed
    const momBreath = Math.sin(elapsedSec * 2.2);
    spouseNpc.rig.bodyGroup.position.set(0, 0, momBreath * 0.014);
    spouseNpc.rig.leftArm.rotation.set(-0.22, 0, 0.14);
    spouseNpc.rig.rightArm.rotation.set(-0.22, 0, -0.14);

    if (ba.phase === 'doctor_walk') {
      // Doctor walks gently from bassinet toward Player holding the swaddled newborn
      const a = smoothstep01(0, 2.2, ba.timer);
      const startX = hx + 2.1;
      const startZ = hz - 1.5;
      const endX = hx - 0.15;
      const endZ = hz - 1.05;
      const dx = THREE.MathUtils.lerp(startX, endX, a);
      const dz = THREE.MathUtils.lerp(startZ, endZ, a);
      doc.root.position.set(dx, HOSPITAL_INTERIOR.y, dz);
      const targetYaw = Math.atan2(this.playerPos.x - dx, this.playerPos.z - dz);
      doc.root.rotation.y = lerpAngleRadians(-Math.PI * 0.55, targetYaw, a);

      const walkSin = Math.sin(ba.timer * 7.2) * (1 - smoothstep01(1.85, 2.2, ba.timer));
      doc.leftLeg.rotation.x = walkSin * 0.42;
      doc.rightLeg.rotation.x = -walkSin * 0.42;
      doc.leftShin.rotation.x = Math.max(0.05, walkSin * 0.4);
      doc.rightShin.rotation.x = Math.max(0.05, -walkSin * 0.4);
      // Cradling arms bent carefully forward holding newborn
      doc.leftArm.rotation.set(-0.62, 0, 0.18);
      doc.rightArm.rotation.set(-0.62, 0, -0.18);
      doc.leftForearm.rotation.set(-0.92, 0, 0.35);
      doc.rightForearm.rotation.set(-0.92, 0, -0.35);
      doc.headGroup.rotation.x = 0.14;

      if (ba.timer >= 2.25) {
        ba.phase = 'handover';
        ba.timer = 0;
      }
      return;
    }

    if (ba.phase === 'handover') {
      // Doctor extends baby forward and places baby gently into the Player's cradling arms!
      const hAlpha = smoothstep01(0, 1.45, ba.timer);
      doc.leftLeg.rotation.x = 0;
      doc.rightLeg.rotation.x = 0;
      doc.leftShin.rotation.x = 0.04;
      doc.rightShin.rotation.x = 0.04;

      if (hAlpha < 0.6) {
        const extend = smoothstep01(0, 0.6, hAlpha);
        doc.leftArm.rotation.set(-0.62 - extend * 0.28, 0, 0.18);
        doc.rightArm.rotation.set(-0.62 - extend * 0.28, 0, -0.18);
        doc.leftForearm.rotation.set(-0.92 + extend * 0.28, 0, 0.28);
        doc.rightForearm.rotation.set(-0.92 + extend * 0.28, 0, -0.28);
      } else {
        // Transfer newborn cleanly from Doctor's arms into Player's arms!
        if (ba.newbornMesh && ba.newbornMesh.parent === doc.bodyGroup) {
          doc.bodyGroup.remove(ba.newbornMesh);
          ba.newbornMesh.position.set(0, 1.04, 0.35);
          ba.newbornMesh.rotation.set(0.16, Math.PI * 0.48, 0.1);
          this.playerRig.bodyGroup.add(ba.newbornMesh);
          this.newbornPlayerCarryMesh = ba.newbornMesh;
          this.spawnWeddingConfetti(_v3.set(this.playerPos.x, 1.2, this.playerPos.z));
          soundManager.playWeddingFanfare();
        }
        // Doctor steps back smiling warmly
        const relax = smoothstep01(0.6, 1.0, hAlpha);
        doc.leftArm.rotation.set(THREE.MathUtils.lerp(-0.9, -0.15, relax), 0, 0.08);
        doc.rightArm.rotation.set(THREE.MathUtils.lerp(-0.9, -0.15, relax), 0, -0.08);
        doc.leftForearm.rotation.set(THREE.MathUtils.lerp(-0.65, -0.25, relax), 0, 0);
        doc.rightForearm.rotation.set(THREE.MathUtils.lerp(-0.65, -0.25, relax), 0, 0);
      }

      // Player bends both arms lovingly forward to receive and rock the newborn
      const cradleAlpha = smoothstep01(0.15, 0.9, hAlpha);
      const rock = Math.sin(elapsedSec * 3.1) * 0.04 * cradleAlpha;
      this.playerRig.leftArm.rotation.set(-0.62 * cradleAlpha, 0, 0.22 * cradleAlpha);
      this.playerRig.rightArm.rotation.set(-0.62 * cradleAlpha, 0, -0.22 * cradleAlpha);
      this.playerRig.leftForearm.rotation.set(-0.95 * cradleAlpha, 0, 0.38 * cradleAlpha);
      this.playerRig.rightForearm.rotation.set(-0.95 * cradleAlpha, 0, -0.38 * cradleAlpha);
      this.playerRig.headGroup.rotation.x = 0.24 * cradleAlpha;
      this.playerRig.bodyGroup.rotation.set(0.06 * cradleAlpha, 0, rock);

      if (ba.timer >= 2.2) {
        ba.phase = 'await_naming';
        ba.timer = 0;
        this.callbacks.onBirthAnnouncement?.({
          gender: ba.gender,
          motherNameCkb: spouseNpc.nameCkb,
          motherNameEn: spouseNpc.nameEn,
          doctorNameCkb: 'د. سۆران ئەحمەد (پزیشکی منداڵان)',
          doctorNameEn: 'Dr. Soran Ahmed (OB/GYN)',
        });
        this.pushHudState();
      }
      return;
    }

    if (ba.phase === 'await_naming') {
      // Gently keep rocking newborn in player's arms until player confirms baby's name!
      const rock = Math.sin(elapsedSec * 2.8) * 0.045;
      this.playerRig.bodyGroup.rotation.set(0.06, 0, rock);
      if (this.newbornPlayerCarryMesh) {
        this.newbornPlayerCarryMesh.rotation.z = 0.1 + rock;
      }
    }
  }

  private cleanupAmbulanceRescue(rescueIdx: number) {
    const r = this.activeRescues[rescueIdx];
    if (!r) return;
    const npc = this.npcs[r.npcIndex];
    if (npc && npc.injuredPhase) {
      npc.injuredPhase = null;
      npc.injuredTimer = 0;
      npc.vel.set(0, 0, 0);
      npc.rig.root.visible = true;
      npc.rig.root.rotation.set(0, npc.yaw, 0);
      npc.rig.bodyGroup.position.set(0, 0, 0);
      npc.rig.bodyGroup.rotation.set(0, 0, 0);
    }
    this.scene.remove(r.paramedic1.root, r.paramedic2.root, r.stretcher.root, r.sosBeacon, r.ambulance.rig.root);
    const vIdx = this.vehicles.indexOf(r.ambulance);
    if (vIdx !== -1) this.vehicles.splice(vIdx, 1);
    this.activeRescues.splice(rescueIdx, 1);
  }

  private updatePoliceSystem(dt: number, elapsedSec: number) {
    if (this.wantedStars <= 0) {
      this.bustedProgress = 0;
      this.stealthClearProgress = 0;
      this.spottedByPolice = false;
      soundManager.updateSiren(false, elapsedSec);
      return;
    }
    soundManager.updateSiren(!this.paused && !this.titlePanMode && !this.hidingHouseId, elapsedSec);

    const pPos = this.activeVehicle ? this.activeVehicle.pos : this.playerPos;
    let closestPolice = 999;
    for (const v of this.vehicles) {
      if (v.isPolice) closestPolice = Math.min(closestPolice, v.pos.distanceTo(pPos));
    }
    for (const n of this.npcs) {
      if (n.isPolice) closestPolice = Math.min(closestPolice, n.pos.distanceTo(pPos));
    }

    // Check House Safehouse Stealth or Bush/Alley Stealth!
    if (this.hidingHouseId) {
      this.spottedByPolice = false;
      this.bustedProgress = 0;
      this.stealthClearProgress = Math.min(1, this.stealthClearProgress + dt * 0.45);
      if (this.stealthClearProgress >= 1) {
        this.wantedStars = 0;
        this.stealthClearProgress = 0;
        if (this.activeMission?.type === 'policeescape' || this.activeMission?.type === 'night_chase') {
          this.completeMission();
        } else {
          this.cash += 120;
          soundManager.playCash();
          this.showToast('لە ناو ماڵەکەت خۆت حەشاردا و پۆلیس وازی هێنا! +120 دینار', 'Safehouse Escape! Police lost you +120 IQD', 'good');
        }
      }
      return;
    }

    if (this.isHiding) {
      const inCover = this.isPlayerInHideSpot();
      const detectRadius = inCover ? 6.5 : 12.5;
      if (closestPolice >= detectRadius) {
        this.spottedByPolice = false;
        this.bustedProgress = 0;
        const rate = inCover ? 0.32 : 0.16;
        this.stealthClearProgress = Math.min(1, this.stealthClearProgress + dt * rate);
        if (this.stealthClearProgress >= 1) {
          this.wantedStars = 0;
          this.stealthClearProgress = 0;
          if (this.activeMission?.type === 'policeescape' || this.activeMission?.type === 'night_chase') {
            this.completeMission();
          } else {
            this.cash += 120;
            soundManager.playCash();
            this.showToast('خۆت حەشاردا و لە پۆلیس ڕزگارت بوو! +120 دینار', 'Stealth Escape! Police lost your trail +120 IQD', 'good');
          }
        }
        return;
      } else {
        this.spottedByPolice = true;
        this.stealthClearProgress = Math.max(0, this.stealthClearProgress - dt * 0.45);
      }
    } else {
      this.stealthClearProgress = 0;
      this.spottedByPolice = closestPolice < 26;
    }

    const playerSpeed = this.activeVehicle ? Math.abs(this.activeVehicle.speed) : 0;
    if (closestPolice < 5.5 && playerSpeed < 3.5) {
      this.bustedProgress += dt * 0.35;
      if (this.bustedProgress >= 1) {
        // Busted! Respawn at downtown plaza with small fine
        const fine = Math.min(this.cash, 100);
        this.cash -= fine;
        this.wantedStars = 0;
        this.bustedProgress = 0;
        this.isHiding = false;
        this.forceExitVehicleImmediate();
        this.playerPos.set(0, 0.14, 18);
        this.showToast(`دەستگیرکرایت! -${fine} دینار`, `Busted! Paid -${fine} IQD fine`, 'warn');
        if (this.activeMission?.type === 'policeescape' || this.activeMission?.type === 'night_chase') {
          this.cancelMission();
        }
      }
    } else {
      this.bustedProgress = Math.max(0, this.bustedProgress - dt * 0.5);
    }

    if (closestPolice > 26) {
      this.wantedCooldown -= dt;
      if (this.wantedCooldown <= 0) {
        this.wantedStars = 0;
        if (this.activeMission?.type === 'policeescape' || this.activeMission?.type === 'night_chase') {
          this.completeMission();
        } else {
          this.cash += 120;
          soundManager.playCash();
          this.showToast('لە پۆلیس ڕزگارت بوو! +120 دینار', 'Escaped the police! +120 IQD', 'good');
        }
      }
    } else {
      this.wantedCooldown = 14;
    }
  }

  private updateProjectiles(dt: number) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      p.vel.y -= 17.5 * dt;
      p.pos.addScaledVector(p.vel, dt);
      if (p.pos.y < 0.34) {
        p.pos.y = 0.34;
        p.vel.y = Math.abs(p.vel.y) * 0.68;
        p.vel.x *= 0.85;
        p.vel.z *= 0.85;
        if (p.vel.y > 2) soundManager.playBounce();
      }
      p.mesh.position.copy(p.pos);

      // Basketball hoop scoring check
      if (p.isBasketball && !p.scored && p.pos.distanceTo(this.world.hoopPos) < 0.82) {
        p.scored = true;
        this.cash += 40;
        this.highScoreBasketball += 1;
        soundManager.playCash();
        this.showToast('گۆڵی باسکە! +40 دینار', 'Swish! Hoop Scored +40 IQD', 'good');
        if (this.activeMission?.type === 'basketball') {
          this.activeMission.score += 1;
          if (this.activeMission.score >= this.activeMission.targetScore) {
            this.completeMission();
          }
        }
      }

      // Toy Blaster & Weapon NPC impulse
      if (!p.isBasketball) {
        for (const npc of this.npcs) {
          if (npc.insideHouseTimer > 0) continue;
          if (npc.pos.distanceTo(p.pos) < 1.2) {
            const push = _v2.copy(p.vel).setY(0).normalize().multiplyScalar(11);
            p.life = 0;
            soundManager.playBounce();
            this.triggerHitNpc(npc, push);
            break;
          }
        }
      }

      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.projectiles.splice(i, 1);
      }
    }
  }

  private updatePickupsAndMissions(dt: number, elapsedSec: number) {
    const pPos = this.activeVehicle ? this.activeVehicle.pos : this.playerPos;

    // Spin mission beacons & cash stacks
    for (const m of this.world.missions) {
      m.mesh.children[2].rotation.y = elapsedSec * 2.2;
      m.mesh.children[2].position.y = 1.9 + Math.sin(elapsedSec * 3) * 0.22;
    }

    for (const cp of this.world.cashPickups) {
      if (cp.collectedAt > 0 && elapsedSec - cp.collectedAt < 35) {
        cp.mesh.visible = false;
        continue;
      }
      cp.mesh.visible = true;
      cp.mesh.rotation.y = elapsedSec * 2.4;
      cp.mesh.position.y = cp.y + Math.sin(elapsedSec * 3 + cp.id) * 0.16;

      if (cp.mesh.position.distanceTo(pPos) < 2.2) {
        cp.collectedAt = elapsedSec;
        this.cash += cp.amount;
        soundManager.playCash();
        this.showToast(`+${cp.amount} دینار پارەت دۆزییەوە!`, `Picked up +${cp.amount} IQD!`, 'good');
      }
    }

    // Active Mission timer & checkpoint checks
    if (this.activeMission) {
      this.activeMission.timeLeft -= dt;
      if (this.activeMission.timeLeft <= 0) {
        this.showToast('کات تەواو بوو!', 'Mission time expired!', 'warn');
        this.cancelMission();
        return;
      }

      if (this.activeMission.checkpoints.length > 0) {
        const target = this.activeMission.checkpoints[this.activeMission.currentIdx];
        if (Math.hypot(pPos.x - target.x, pPos.z - target.z) < 5.2) {
          soundManager.playCash();
          this.activeMission.currentIdx += 1;
          this.activeMission.score = this.activeMission.currentIdx;
          if (this.activeMission.currentIdx >= this.activeMission.checkpoints.length) {
            this.completeMission();
          } else {
            this.activeMission.markerMesh.position.copy(
              this.activeMission.checkpoints[this.activeMission.currentIdx]
            );
          }
        }
      }
    }
  }

  private updateVehicleTransition(dt: number) {
    const tr = this.vehicleTransition;
    if (!tr) return;
    const v = tr.vehicle;
    tr.elapsed += dt;
    const t = Math.min(1, tr.elapsed / tr.duration);

    // Gently bring any rolling vehicle to a halt during boarding/exiting
    if (Math.abs(v.speed) > 0.05) {
      v.speed *= Math.pow(0.04, dt);
      v.pos.x += Math.sin(v.yaw) * v.speed * dt;
      v.pos.z += Math.cos(v.yaw) * v.speed * dt;
      this.resolveCollisions(v.pos, Math.max(v.rig.halfWidth, 1.15));
      for (const w of v.rig.wheels) w.rotation.x += v.speed * dt * 2.2;
    } else {
      v.speed = 0;
    }
    const floorY = this.groundHeightAt(v.pos.x, v.pos.z);
    v.pos.y = floorY - 0.08;
    v.rig.root.position.copy(v.pos);
    v.rig.root.rotation.y = v.yaw;

    this.localToWorldOnVehicle(v, tr.doorStepLocal, _v1);
    this.localToWorldOnVehicle(v, tr.seatLocal, _v2);

    const isMoto = v.type === 'motorcycle' || v.type === 'hondairani';
    const isThirdPerson = this.cameraMode === 'third';

    if (tr.mode === 'enter') {
      const hasJack = Boolean(tr.carjack);
      const pApproach = smoothstep01(0.0, hasJack ? 0.24 : 0.36, t);
      const pDoorOpen = smoothstep01(0.06, hasJack ? 0.26 : 0.38, t);
      const pPullNpc = hasJack ? smoothstep01(0.22, 0.48, t) : 0;
      const pClimb = smoothstep01(hasJack ? 0.50 : 0.36, hasJack ? 0.84 : 0.76, t);
      const pDoorClose = smoothstep01(hasJack ? 0.80 : 0.74, 0.98, t);
      const doorAngle = (pDoorOpen - pDoorClose) * 1.15;

      if (v.rig.driverDoorPivot) {
        v.rig.driverDoorPivot.rotation.y = -doorAngle;
      }

      if (t >= 0.12 && !tr.doorOpenedSoundPlayed) {
        tr.doorOpenedSoundPlayed = true;
        soundManager.playClick();
      }
      if (t >= 0.9 && !tr.doorClosedSoundPlayed) {
        tr.doorClosedSoundPlayed = true;
        soundManager.playClick();
      }

      // Dramatic NPC yank-out & throw onto asphalt!
      if (tr.carjack && !tr.carjack.thrown) {
        const jRig = tr.carjack.rig;
        if (t >= 0.18) {
          jRig.root.visible = true;
          const yankPos = _v3.lerpVectors(_v2, _v1, pPullNpc);
          yankPos.y = Math.max(0.14, yankPos.y + Math.sin(pPullNpc * Math.PI) * 0.28);
          jRig.root.position.copy(yankPos);
          jRig.root.rotation.set(0, v.yaw + Math.PI * 0.5 * pPullNpc, -pPullNpc * 0.28);
          jRig.bodyGroup.position.set(0, -0.32 * (1 - pPullNpc), 0);
          jRig.leftLeg.rotation.x = -1.2 * (1 - pPullNpc) + Math.sin(pPullNpc * 18) * 0.35;
          jRig.rightLeg.rotation.x = -1.2 * (1 - pPullNpc) - Math.sin(pPullNpc * 18) * 0.35;
          jRig.leftArm.rotation.set(-1.35 * pPullNpc, 0, -0.5 * pPullNpc);
          jRig.rightArm.rotation.set(-1.35 * pPullNpc, 0, 0.5 * pPullNpc);
          jRig.headGroup.rotation.set(-0.3 * pPullNpc, 0, Math.sin(pPullNpc * 20) * 0.2);
        }
        if (t >= 0.48) {
          tr.carjack.thrown = true;
          const outX = Math.cos(v.yaw); // Local +X (LEFT door) outward vector!
          const outZ = -Math.sin(v.yaw);
          const launchPos = _v1.clone();
          launchPos.y = Math.max(0.42, launchPos.y);
          this.ejectedDrivers.push({
            rig: jRig,
            pos: launchPos,
            vel: new THREE.Vector3(outX * 7.2 + Math.sin(v.yaw) * 0.8, 3.8, outZ * 7.2 + Math.cos(v.yaw) * 0.8),
            yaw: v.yaw - Math.PI * 0.5,
            elapsed: 0,
            bounced: false,
            isPolice: tr.carjack.isPolice,
            runDirX: outX,
            runDirZ: outZ,
            spinSign: 1,
          });
          soundManager.playBounce();
          this.shakeIntensity = Math.max(this.shakeIntensity, 0.28);
          this.hitstopTimer = 0.045;
          if (!tr.carjack.isPolice) {
            this.showToast(
              'سەیارەکەت دزی و شۆفێرەکەت فڕێدایە سەر زەوی!',
              'Car hijacked! Driver thrown onto the ground!',
              'warn'
            );
          } else {
            this.addWanted(2);
            this.showToast(
              'سەیارەی پۆلیست دزی! پۆلیس بەدواتەوەیە!',
              'Police cruiser hijacked! Wanted level up!',
              'warn'
            );
          }
        }
      }

      const faceDoorYaw = v.yaw - Math.PI * 0.5;
      if (t < (hasJack ? 0.24 : 0.36)) {
        this.playerPos.lerpVectors(tr.startPos, _v1, pApproach);
        this.playerPos.y = this.groundHeightAt(this.playerPos.x, this.playerPos.z);
        this.playerYaw = lerpAngleRadians(tr.startYaw, faceDoorYaw, pApproach);

        const stride = Math.sin(pApproach * Math.PI * 2) * 0.48 * (1 - pDoorOpen * 0.5);
        this.playerRig.bodyGroup.position.y = Math.abs(stride) * 0.05;
        this.playerRig.leftLeg.rotation.x = stride;
        this.playerRig.rightLeg.rotation.x = -stride;
        this.playerRig.leftShin.rotation.x = Math.max(0.06, Math.cos(pApproach * Math.PI * 2) * 0.45);
        this.playerRig.rightShin.rotation.x = Math.max(0.06, -Math.cos(pApproach * Math.PI * 2) * 0.45);
        this.playerRig.leftArm.rotation.x = -stride * 0.75;
        this.playerRig.rightArm.rotation.x = THREE.MathUtils.lerp(stride * 0.75, -1.18, smoothstep01(0.12, 0.24, t));
        this.playerRig.leftForearm.rotation.x = -0.22;
        this.playerRig.rightForearm.rotation.x = -0.28;
      } else if (hasJack && t < 0.50) {
        // Player violently grabs & yanks NPC driver out the door and throws them aside!
        const shove = smoothstep01(0.24, 0.48, t);
        this.playerPos.copy(_v1);
        this.playerPos.y = this.groundHeightAt(this.playerPos.x, this.playerPos.z);
        this.playerYaw = lerpAngleRadians(faceDoorYaw, v.yaw + Math.PI * 0.3, Math.sin(shove * Math.PI));
        this.playerRig.bodyGroup.position.y = -0.06 * Math.sin(shove * Math.PI);
        this.playerRig.bodyGroup.rotation.x = 0.28 * Math.sin(shove * Math.PI);
        this.playerRig.leftArm.rotation.set(-1.65 + shove * 0.55, 0.35, -0.22);
        this.playerRig.rightArm.rotation.set(-1.65 + shove * 0.55, -0.35, 0.22);
        this.playerRig.leftForearm.rotation.x = -0.28;
        this.playerRig.rightForearm.rotation.x = -0.28;
        v.rig.chassisGroup.rotation.z = -Math.sin(shove * Math.PI) * 0.06;
      } else {
        this.playerRig.bodyGroup.rotation.x = 0;
        this.playerPos.lerpVectors(_v1, _v2, pClimb);
        this.playerPos.y += Math.sin(pClimb * Math.PI) * (isMoto ? 0.58 : 0.24);
        this.playerYaw = lerpAngleRadians(faceDoorYaw, v.yaw, pClimb);

        if (isMoto) {
          this.playerRig.bodyGroup.position.y = -0.15 * pClimb;
          this.playerRig.leftLeg.rotation.x = -0.65 * pClimb;
          this.playerRig.rightLeg.rotation.x = -0.65 * pClimb - Math.sin(pClimb * Math.PI) * 1.08;
          this.playerRig.leftShin.rotation.x = 0.95 * pClimb;
          this.playerRig.rightShin.rotation.x = 0.95 * pClimb;
          this.playerRig.leftArm.rotation.x = -0.75 * pClimb;
          this.playerRig.rightArm.rotation.x = THREE.MathUtils.lerp(-0.95, -0.75, pClimb);
          this.playerRig.leftForearm.rotation.x = -0.35 * pClimb;
          this.playerRig.rightForearm.rotation.x = -0.35 * pClimb;
          v.rig.chassisGroup.rotation.z = Math.sin(pClimb * Math.PI) * 0.14;
        } else {
          this.playerRig.bodyGroup.position.y = -0.36 * pClimb;
          this.playerRig.leftLeg.rotation.x = -Math.PI * 0.45 * pClimb;
          this.playerRig.rightLeg.rotation.x = -Math.PI * 0.42 * pClimb;
          this.playerRig.leftShin.rotation.x = 1.15 * pClimb;
          this.playerRig.rightShin.rotation.x = 1.15 * pClimb;
          this.playerRig.leftArm.rotation.x = -0.55 * pClimb;
          this.playerRig.rightArm.rotation.x = THREE.MathUtils.lerp(-1.1, -0.65, pClimb);
          this.playerRig.leftForearm.rotation.x = -0.35 * pClimb;
          this.playerRig.rightForearm.rotation.x = -0.4 * pClimb;
          const dip = Math.sin(smoothstep01(hasJack ? 0.56 : 0.45, 0.94, t) * Math.PI);
          v.rig.chassisGroup.rotation.z = -dip * 0.048;
        }
      }

      if (!isMoto && t >= (hasJack ? 0.80 : 0.72)) {
        this.playerRig.root.visible = false;
        v.rig.driverGroup.visible = true;
      } else {
        this.playerRig.root.visible = isThirdPerson;
      }

      this.playerRig.root.position.copy(this.playerPos);
      this.playerRig.root.rotation.y = this.playerYaw;
      this.playerShadowMesh.visible = this.playerRig.root.visible;
      this.playerShadowMesh.position.set(this.playerPos.x, this.groundHeightAt(this.playerPos.x, this.playerPos.z) + 0.02, this.playerPos.z);

      if (isThirdPerson) {
        this.camYaw = lerpAngleRadians(this.camYaw, v.yaw + Math.PI, Math.min(1, dt * 4.5));
      }

      if (t >= 1) {
        this.playerRig.bodyGroup.rotation.x = 0;
        if (v.rig.driverDoorPivot) v.rig.driverDoorPivot.rotation.y = 0;
        v.rig.chassisGroup.rotation.z = 0;
        v.occupantDriver = true;
        v.rig.driverGroup.visible = !isMoto;
        this.activeVehicle = v;
        this.gear = 'D';
        this.vehicleTransition = null;
        if (v.isPolice && !hasJack) {
          this.addWanted(1);
        }
      }
    } else {
      // Exiting vehicle smoothly
      this.resolveCollisions(_v1, 0.46);
      const pDoorOpen = smoothstep01(0.0, 0.30, t);
      const pStepOut = smoothstep01(0.24, 0.74, t);
      const pDoorClose = smoothstep01(0.72, 0.98, t);
      const doorAngle = (pDoorOpen - pDoorClose) * 1.08;

      if (v.rig.driverDoorPivot) {
        v.rig.driverDoorPivot.rotation.y = -doorAngle;
      }

      if (t >= 0.06 && !tr.doorOpenedSoundPlayed) {
        tr.doorOpenedSoundPlayed = true;
        soundManager.playClick();
      }
      if (t >= 0.88 && !tr.doorClosedSoundPlayed) {
        tr.doorClosedSoundPlayed = true;
        soundManager.playClick();
      }

      if (!isMoto && t < 0.25) {
        v.rig.driverGroup.visible = true;
        this.playerRig.root.visible = false;
      } else {
        v.rig.driverGroup.visible = false;
        this.playerRig.root.visible = isThirdPerson;
      }

      this.playerPos.lerpVectors(_v2, _v1, pStepOut);
      this.playerPos.y += Math.sin(pStepOut * Math.PI) * (isMoto ? 0.52 : 0.2);
      const exitYaw = v.yaw + Math.PI * 0.32;
      this.playerYaw = lerpAngleRadians(v.yaw, exitYaw, pStepOut);

      if (isMoto) {
        this.playerRig.bodyGroup.position.y = -0.15 * (1 - pStepOut);
        this.playerRig.leftLeg.rotation.x = -0.65 * (1 - pStepOut);
        this.playerRig.rightLeg.rotation.x = -0.65 * (1 - pStepOut) - Math.sin(pStepOut * Math.PI) * 1.02;
        this.playerRig.leftShin.rotation.x = 0.95 * (1 - pStepOut);
        this.playerRig.rightShin.rotation.x = 0.95 * (1 - pStepOut);
        this.playerRig.leftArm.rotation.x = -0.75 * (1 - pStepOut);
        this.playerRig.rightArm.rotation.x = -0.75 * (1 - pStepOut);
        this.playerRig.leftForearm.rotation.x = -0.35 * (1 - pStepOut);
        this.playerRig.rightForearm.rotation.x = -0.35 * (1 - pStepOut);
        v.rig.chassisGroup.rotation.z = Math.sin(pStepOut * Math.PI) * -0.12;
      } else {
        this.playerRig.bodyGroup.position.y = -0.34 * (1 - pStepOut);
        const stepWave = Math.sin(pStepOut * Math.PI) * 0.38;
        this.playerRig.leftLeg.rotation.x = -Math.PI * 0.42 * (1 - pStepOut) + stepWave;
        this.playerRig.rightLeg.rotation.x = -Math.PI * 0.42 * (1 - pStepOut) - stepWave;
        this.playerRig.leftShin.rotation.x = 1.15 * (1 - pStepOut);
        this.playerRig.rightShin.rotation.x = 1.15 * (1 - pStepOut);
        this.playerRig.leftArm.rotation.x = -0.5 * (1 - pStepOut) - stepWave * 0.6;
        this.playerRig.rightArm.rotation.x = -0.5 * (1 - pStepOut) + stepWave * 0.6;
        this.playerRig.leftForearm.rotation.x = -0.35 * (1 - pStepOut);
        this.playerRig.rightForearm.rotation.x = -0.35 * (1 - pStepOut);
        v.rig.chassisGroup.rotation.z = Math.sin(pStepOut * Math.PI) * 0.032;
      }

      this.playerRig.root.position.copy(this.playerPos);
      this.playerRig.root.rotation.y = this.playerYaw;
      this.playerShadowMesh.visible = this.playerRig.root.visible;
      this.playerShadowMesh.position.set(this.playerPos.x, this.groundHeightAt(this.playerPos.x, this.playerPos.z) + 0.02, this.playerPos.z);

      if (t >= 1) {
        if (v.rig.driverDoorPivot) v.rig.driverDoorPivot.rotation.y = 0;
        v.rig.chassisGroup.rotation.z = 0;
        this.playerPos.copy(_v1);
        this.playerPos.y = this.groundHeightAt(this.playerPos.x, this.playerPos.z);
        this.playerVelY = 0;
        this.isGrounded = true;
        this.playerRig.bodyGroup.position.set(0, 0, 0);
        this.playerRig.bodyGroup.rotation.set(0, 0, 0);
        this.playerRig.leftLeg.rotation.set(0, 0, 0);
        this.playerRig.rightLeg.rotation.set(0, 0, 0);
        this.playerRig.leftShin.rotation.x = 0;
        this.playerRig.rightShin.rotation.x = 0;
        this.playerRig.leftArm.rotation.set(0, 0, 0);
        this.playerRig.rightArm.rotation.set(0, 0, 0);
        this.playerRig.leftForearm.rotation.x = 0;
        this.playerRig.rightForearm.rotation.x = 0;
        this.playerRig.headGroup.rotation.set(0, 0, 0);
        this.playerRig.root.position.copy(this.playerPos);
        this.playerRig.root.visible = isThirdPerson;
        this.vehicleTransition = null;
      }
    }
  }

  private updateEjectedDrivers(dt: number) {
    for (let i = this.ejectedDrivers.length - 1; i >= 0; i--) {
      const ed = this.ejectedDrivers[i];
      ed.elapsed += dt;

      if (ed.elapsed < 0.72) {
        // Tumbling flight through air after being thrown out of car!
        ed.vel.y -= 16.5 * dt;
        ed.pos.addScaledVector(ed.vel, dt);
        const floorY = this.groundHeightAt(ed.pos.x, ed.pos.z);
        if (ed.pos.y <= floorY + 0.06) {
          ed.pos.y = floorY + 0.06;
          if (!ed.bounced) {
            ed.bounced = true;
            ed.vel.y = 1.9;
            ed.vel.x *= 0.42;
            ed.vel.z *= 0.42;
            soundManager.playBounce();
            this.shakeIntensity = Math.max(this.shakeIntensity, 0.16);
          } else {
            ed.vel.set(0, 0, 0);
          }
        } else {
          ed.vel.x *= Math.pow(0.85, dt);
          ed.vel.z *= Math.pow(0.85, dt);
        }
        const flyT = Math.min(1, ed.elapsed / 0.52);
        ed.rig.root.position.copy(ed.pos);
        ed.rig.root.rotation.set(0, ed.yaw, 0);
        ed.rig.bodyGroup.position.set(0, 0.18 * (1 - flyT), 0);
        ed.rig.bodyGroup.rotation.set(-flyT * Math.PI * 0.48, 0, ed.spinSign * Math.sin(flyT * Math.PI) * 0.65);
        ed.rig.leftArm.rotation.set(-1.6 + Math.sin(ed.elapsed * 22) * 0.45, 0, -0.7);
        ed.rig.rightArm.rotation.set(-1.6 - Math.sin(ed.elapsed * 22) * 0.45, 0, 0.7);
        ed.rig.leftLeg.rotation.set(-0.35 + Math.cos(ed.elapsed * 18) * 0.3, 0, -0.18);
        ed.rig.rightLeg.rotation.set(-0.2 - Math.cos(ed.elapsed * 18) * 0.3, 0, 0.18);
      } else if (ed.elapsed < 2.25) {
        // Lying dazed flat on the ground, groaning slightly!
        const floorY = this.groundHeightAt(ed.pos.x, ed.pos.z);
        ed.pos.y = floorY + 0.08;
        ed.rig.root.position.copy(ed.pos);
        ed.rig.bodyGroup.position.set(0, 0, 0);
        ed.rig.bodyGroup.rotation.set(-Math.PI * 0.48, 0, 0.12);
        const groan = Math.sin(ed.elapsed * 6.5) * 0.08;
        ed.rig.leftArm.rotation.set(-0.3 + groan, 0, -0.95);
        ed.rig.rightArm.rotation.set(-0.4 - groan, 0, 0.85);
        ed.rig.leftLeg.rotation.set(0.08, 0, -0.18);
        ed.rig.rightLeg.rotation.set(-0.08, 0, 0.16);
        ed.rig.headGroup.rotation.set(0.1, Math.sin(ed.elapsed * 4) * 0.25, 0);
      } else if (ed.elapsed < 2.85) {
        // Scrambles up onto feet!
        const up = smoothstep01(2.25, 2.85, ed.elapsed);
        const floorY = this.groundHeightAt(ed.pos.x, ed.pos.z);
        ed.pos.y = floorY + 0.02;
        ed.rig.root.position.copy(ed.pos);
        ed.rig.bodyGroup.rotation.set(-Math.PI * 0.48 * (1 - up), 0, 0.12 * (1 - up));
        ed.rig.leftArm.rotation.set(-0.5 * (1 - up), 0, -0.5 * (1 - up));
        ed.rig.rightArm.rotation.set(-0.5 * (1 - up), 0, 0.5 * (1 - up));
        ed.rig.leftLeg.rotation.set(0, 0, 0);
        ed.rig.rightLeg.rotation.set(0, 0, 0);
        ed.rig.headGroup.rotation.set(0, 0, 0);
      } else if (ed.elapsed < 6.0) {
        // Runs away frantically!
        const runSpeed = 5.4;
        ed.pos.x += ed.runDirX * runSpeed * dt;
        ed.pos.z += ed.runDirZ * runSpeed * dt;
        this.resolveCollisions(ed.pos, 0.45);
        ed.pos.y = this.groundHeightAt(ed.pos.x, ed.pos.z);
        ed.rig.root.position.copy(ed.pos);
        ed.rig.root.rotation.y = Math.atan2(ed.runDirX, ed.runDirZ);
        const stride = Math.sin(ed.elapsed * 14) * 0.65;
        ed.rig.bodyGroup.rotation.set(0.14, 0, 0);
        ed.rig.bodyGroup.position.y = Math.abs(stride) * 0.08;
        ed.rig.leftLeg.rotation.x = stride;
        ed.rig.rightLeg.rotation.x = -stride;
        ed.rig.leftShin.rotation.x = Math.max(0.08, -stride * 0.7);
        ed.rig.rightShin.rotation.x = Math.max(0.08, stride * 0.7);
        ed.rig.leftArm.rotation.set(-stride * 0.8 - 0.8, 0, -0.15);
        ed.rig.rightArm.rotation.set(stride * 0.8 - 0.8, 0, 0.15);
      } else {
        this.scene.remove(ed.rig.root);
        this.ejectedDrivers.splice(i, 1);
      }
    }
  }

  private updatePhonePose(dt: number, elapsedSec: number) {
    const targetVal = this.phoneOpen ? 1 : 0;
    this.phoneAnim = THREE.MathUtils.damp(this.phoneAnim, targetVal, 10, dt);

    if (!this.phoneOpen && this.phoneAnim < 0.01) {
      this.phoneAnim = 0;
      if (this.playerRig.phoneMesh.visible) {
        this.playerRig.phoneMesh.visible = false;
        applyWeaponToRig(this.playerRig, this.activeGadget);
        this.playerRig.rightArm.rotation.z = 0;
        this.playerRig.rightForearm.rotation.x = 0;
        this.playerRig.headGroup.rotation.x = 0;
      }
      return;
    }

    const ease = smoothstep01(0, 1, this.phoneAnim);
    this.playerRig.phoneMesh.visible = true;
    const isInClosedCar = Boolean(
      this.activeVehicle && this.activeVehicle.type !== 'motorcycle' && this.activeVehicle.type !== 'hondairani'
    );
    if (isInClosedCar) return;

    const breathe = Math.sin(elapsedSec * 2.5) * 0.025;
    if (this.phoneCamActive && this.phoneCamSelfie) {
      this.playerRig.rightArm.rotation.x = THREE.MathUtils.lerp(this.playerRig.rightArm.rotation.x, -1.25 + breathe, ease);
      this.playerRig.rightForearm.rotation.x = THREE.MathUtils.lerp(this.playerRig.rightForearm.rotation.x, -0.35, ease);
      this.playerRig.rightArm.rotation.z = THREE.MathUtils.lerp(0, -0.18, ease);
      this.playerRig.headGroup.rotation.x = THREE.MathUtils.lerp(0, -0.05, ease);
    } else {
      this.playerRig.rightArm.rotation.x = THREE.MathUtils.lerp(
        this.playerRig.rightArm.rotation.x,
        -0.86 + breathe,
        ease
      );
      this.playerRig.rightForearm.rotation.x = THREE.MathUtils.lerp(
        this.playerRig.rightForearm.rotation.x,
        -0.68,
        ease
      );
      this.playerRig.rightArm.rotation.z = THREE.MathUtils.lerp(0, -0.32, ease);
      this.playerRig.headGroup.rotation.x = THREE.MathUtils.lerp(0, 0.24, ease);
    }
    if (this.paused) {
      this.playerRig.leftArm.rotation.x = THREE.MathUtils.lerp(0, -0.18 + breathe * 0.5, ease);
      this.playerRig.leftForearm.rotation.x = THREE.MathUtils.lerp(0, -0.22, ease);
    }
  }

  private updateCamera(dt: number) {
    const camDt = Math.min(dt, 0.055);
    const isDriving = Boolean(this.activeVehicle);
    const taxiActive =
      this.taxiRide.phase !== 'idle' &&
      this.taxiRide.phase !== 'approaching' &&
      this.taxiRide.vehicle !== null;
    const taxiCab = taxiActive ? this.taxiRide.vehicle! : null;
    const tr = this.vehicleTransition;
    const target = taxiCab ? taxiCab.pos : isDriving ? this.activeVehicle!.pos : this.playerPos;

    if (
      this.birthAmbulanceEvent &&
      ['doctor_walk', 'handover', 'await_naming'].includes(this.birthAmbulanceEvent.phase)
    ) {
      const hx = HOSPITAL_INTERIOR.x;
      const hz = HOSPITAL_INTERIOR.z;
      _v1.set(hx - 2.45, 2.15, hz + 0.85);
      _v2.set(hx - 0.35, 1.15, hz - 1.55);
      const dampCut = 1 - Math.exp(-6 * camDt);
      this.camCurrentPos.lerp(_v1, dampCut);
      this.camCurrentLook.lerp(_v2, dampCut);
      const nextFov = THREE.MathUtils.damp(this.camera.fov, 50, 8, camDt);
      if (Math.abs(nextFov - this.camera.fov) > 0.03) {
        this.camera.fov = nextFov;
        this.camera.updateProjectionMatrix();
      }
      this.camera.position.copy(this.camCurrentPos);
      this.camera.lookAt(this.camCurrentLook);
      return;
    }

    if (this.sleepEvent && this.hidingHouseId) {
      const ix = HOUSE_INTERIOR.x;
      const iz = HOUSE_INTERIOR.z;
      _v1.set(ix + 1.0, 2.75, iz + 0.2);
      _v2.set(ix + 4.3, 1.08, iz - 3.25);
      const dampCut = 1 - Math.exp(-6 * camDt);
      this.camCurrentPos.lerp(_v1, dampCut);
      this.camCurrentLook.lerp(_v2, dampCut);
      const nextFov = THREE.MathUtils.damp(this.camera.fov, 54, 8, camDt);
      if (Math.abs(nextFov - this.camera.fov) > 0.03) {
        this.camera.fov = nextFov;
        this.camera.updateProjectionMatrix();
      }
      this.camera.position.copy(this.camCurrentPos);
      this.camera.lookAt(this.camCurrentLook);
      return;
    }

    if (this.phoneCamActive && !this.titlePanMode) {
      this.playerRig.root.visible = !isDriving && this.phoneCamSelfie;
      if (this.phoneCamSelfie) {
        const fwdX = Math.sin(this.playerYaw);
        const fwdZ = Math.cos(this.playerYaw);
        _v1.set(
          target.x + fwdX * 1.95 + Math.cos(this.playerYaw) * 0.25,
          target.y + 1.56,
          target.z + fwdZ * 1.95 - Math.sin(this.playerYaw) * 0.25
        );
        _v2.set(target.x, target.y + 1.48, target.z);
      } else {
        const eyeY = target.y + (isDriving ? this.activeVehicle!.rig.cameraHeight : 1.56);
        _v1.set(target.x, eyeY, target.z);
        _v2.set(
          _v1.x - Math.sin(this.camYaw) * Math.cos(this.camPitch) * 12,
          _v1.y - Math.sin(this.camPitch) * 12,
          _v1.z - Math.cos(this.camYaw) * Math.cos(this.camPitch) * 12
        );
      }
      const dampPhone = 1 - Math.exp(-14 * camDt);
      this.camCurrentPos.lerp(_v1, dampPhone);
      this.camCurrentLook.lerp(_v2, dampPhone);
      const camFov = this.phoneCamZoom > 1 ? 33 : 56;
      const nextFov = THREE.MathUtils.damp(this.camera.fov, camFov, 10, camDt);
      if (Math.abs(nextFov - this.camera.fov) > 0.03) {
        this.camera.fov = nextFov;
        this.camera.updateProjectionMatrix();
      }
      this.camera.position.copy(this.camCurrentPos);
      this.camera.lookAt(this.camCurrentLook);
      return;
    }

    if (this.cameraMode === 'first') {
      const eyeHeight = taxiCab
        ? taxiCab.rig.cameraHeight
        : isDriving
        ? this.activeVehicle!.rig.cameraHeight
        : tr
        ? THREE.MathUtils.lerp(1.62, tr.vehicle.rig.cameraHeight, tr.mode === 'enter' ? tr.elapsed / tr.duration : 1 - tr.elapsed / tr.duration)
        : 1.62;
      _v1.set(target.x, target.y + eyeHeight, target.z);
      if (taxiCab) {
        const vYaw = taxiCab.yaw;
        _v2.set(
          target.x + Math.sin(vYaw) * 10,
          target.y + eyeHeight - 0.12,
          target.z + Math.cos(vYaw) * 10
        );
      } else if (isDriving) {
        const vYaw = this.activeVehicle!.yaw;
        _v2.set(
          target.x + Math.sin(vYaw) * 10,
          target.y + eyeHeight - 0.15,
          target.z + Math.cos(vYaw) * 10
        );
      } else {
        _v2.set(
          _v1.x - Math.sin(this.camYaw) * Math.cos(this.camPitch) * 10,
          _v1.y - Math.sin(this.camPitch) * 10,
          _v1.z - Math.cos(this.camYaw) * Math.cos(this.camPitch) * 10
        );
      }
      this.camCurrentPos.copy(_v1);
      this.camCurrentLook.copy(_v2);
    } else {
      const isIndoor = Boolean(this.hidingHouseId && !isDriving && !taxiCab);
      let dist = taxiCab
        ? this.taxiRide.phase === 'choosing_dest' || this.taxiRide.phase === 'boarding'
          ? 4.4
          : 7.6
        : isDriving
        ? this.activeVehicle!.type === 'bus'
          ? 11.5
          : 8.2
        : isIndoor
        ? 3.4
        : 5.4;
      let height = taxiCab
        ? this.taxiRide.phase === 'choosing_dest' || this.taxiRide.phase === 'boarding'
          ? 1.55
          : 2.45
        : isDriving
        ? 2.6
        : isIndoor
        ? 1.45
        : 1.7;
      if (tr) {
        const alpha = smoothstep01(0, 1, tr.mode === 'enter' ? tr.elapsed / tr.duration : 1 - tr.elapsed / tr.duration);
        const vehDist = tr.vehicle.type === 'bus' ? 11.5 : 8.2;
        dist = THREE.MathUtils.lerp(5.4, vehDist, alpha);
        height = THREE.MathUtils.lerp(1.7, 2.6, alpha);
      }

      const canFramePhone =
        this.phoneAnim > 0.01 &&
        !tr &&
        !taxiCab &&
        (!isDriving || this.activeVehicle?.type === 'motorcycle' || this.activeVehicle?.type === 'hondairani');
      const pEase = canFramePhone ? smoothstep01(0, 1, this.phoneAnim) : 0;

      let effYaw = this.camYaw;
      let effPitch = this.camPitch;
      if (taxiCab) {
        if (this.taxiRide.phase === 'boarding' || this.taxiRide.phase === 'choosing_dest') {
          effYaw = lerpAngleRadians(this.camYaw, taxiCab.yaw - 1.16, 0.85);
          effPitch = 0.14;
        } else if (this.taxiRide.phase === 'driving') {
          this.camYaw = lerpAngleRadians(this.camYaw, taxiCab.yaw + Math.PI - 0.18, Math.min(1, dt * 2.4));
          effYaw = this.camYaw;
        }
      } else if (pEase > 0) {
        effYaw = lerpAngleRadians(this.camYaw, this.playerYaw + 0.52, pEase);
        effPitch = THREE.MathUtils.lerp(this.camPitch, 0.14, pEase);
      } else if ((this.activeConsumable || this.activeBarberAnim) && !isDriving) {
        effYaw = lerpAngleRadians(this.camYaw, this.playerYaw + 0.34, 0.52);
      }

      if (pEase > 0) {
        dist = THREE.MathUtils.lerp(dist, isIndoor ? 2.85 : 3.25, pEase);
        height = THREE.MathUtils.lerp(height, isIndoor ? 1.32 : 1.42, pEase);
      } else if ((this.activeConsumable || this.activeBarberAnim) && !isDriving && !taxiCab) {
        dist = THREE.MathUtils.lerp(dist, isIndoor ? 2.8 : 3.35, 0.62);
        height = THREE.MathUtils.lerp(height, isIndoor ? 1.32 : 1.48, 0.62);
      }

      const desiredX = target.x + Math.sin(effYaw) * Math.cos(effPitch) * dist;
      const desiredY = Math.max(0.8, target.y + height + Math.sin(effPitch) * dist);
      const desiredZ = target.z + Math.cos(effYaw) * Math.cos(effPitch) * dist;

      this.camCurrentPos.x = THREE.MathUtils.damp(this.camCurrentPos.x, desiredX, 10, dt);
      this.camCurrentPos.y = THREE.MathUtils.damp(this.camCurrentPos.y, desiredY, 10, dt);
      this.camCurrentPos.z = THREE.MathUtils.damp(this.camCurrentPos.z, desiredZ, 10, dt);

      if (isIndoor) {
        // Keep the camera strictly inside the 4 walls and ceiling of the house!
        this.camCurrentPos.x = THREE.MathUtils.clamp(
          this.camCurrentPos.x,
          HOUSE_INTERIOR.x - HOUSE_INTERIOR.halfW + 0.15,
          HOUSE_INTERIOR.x + HOUSE_INTERIOR.halfW - 0.15
        );
        this.camCurrentPos.z = THREE.MathUtils.clamp(
          this.camCurrentPos.z,
          HOUSE_INTERIOR.z - HOUSE_INTERIOR.halfD + 0.15,
          HOUSE_INTERIOR.z + HOUSE_INTERIOR.halfD - 0.15
        );
        this.camCurrentPos.y = THREE.MathUtils.clamp(this.camCurrentPos.y, 0.75, 4.35);
      }

      const lookShift = -0.56 * pEase;
      const desiredLookX = target.x + Math.cos(effYaw) * lookShift;
      const desiredLookY = target.y + THREE.MathUtils.lerp(isDriving || taxiCab ? 1.2 : 1.35, 1.36, pEase);
      const desiredLookZ = target.z - Math.sin(effYaw) * lookShift;

      this.camCurrentLook.x = THREE.MathUtils.damp(this.camCurrentLook.x, desiredLookX, 14, dt);
      this.camCurrentLook.y = THREE.MathUtils.damp(this.camCurrentLook.y, desiredLookY, 14, dt);
      this.camCurrentLook.z = THREE.MathUtils.damp(this.camCurrentLook.z, desiredLookZ, 14, dt);
    }

    // Dynamic FOV boost when sprinting or driving fast (only rebuild projection matrix when FOV changes meaningfully)
    const targetFov = taxiCab
      ? 64 + Math.min(10, Math.abs(taxiCab.speed) * 0.35)
      : isDriving
      ? 65 + Math.min(16, Math.abs(this.activeVehicle!.speed) * 0.42)
      : this.isRunning
      ? 70
      : 64;
    const nextFov = THREE.MathUtils.damp(this.camera.fov, targetFov, 7, camDt);
    if (Math.abs(nextFov - this.camera.fov) > 0.03) {
      this.camera.fov = nextFov;
      this.camera.updateProjectionMatrix();
    }

    // Camera Shake decay
    let sx = 0;
    let sy = 0;
    if (this.shakeIntensity > 0.005) {
      sx = (Math.random() - 0.5) * this.shakeIntensity;
      sy = (Math.random() - 0.5) * this.shakeIntensity;
      this.shakeIntensity *= Math.pow(0.03, camDt);
    }

    this.camera.position.set(this.camCurrentPos.x + sx, this.camCurrentPos.y + sy, this.camCurrentPos.z);
    this.camera.lookAt(this.camCurrentLook);
  }

  private pushHudState() {
    let nearbyPrompt: HudState['nearbyPrompt'] = null;
    const blockPrompts = this.isTaxiControllingPlayer();

    if (this.hidingHouseId && !this.activeVehicle && !blockPrompts && !this.sleepEvent) {
      if (Math.hypot(this.playerPos.x - HOUSE_INTERIOR.exitX, this.playerPos.z - HOUSE_INTERIOR.exitZ) < 1.8) {
        nearbyPrompt = {
          type: 'house',
          houseId: this.hidingHouseId,
          labelCkb: 'چوونە دەرەوە لە خانوو',
          labelEn: 'Exit House',
        };
      } else if (
        Math.hypot(this.playerPos.x - (HOUSE_INTERIOR.x + 3.4), this.playerPos.z - (HOUSE_INTERIOR.z - 2.6)) < 2.6
      ) {
        nearbyPrompt = {
          type: 'bed',
          labelCkb: this.playerSpouse ? 'خەوتن لەگەڵ هاوسەرەکەت' : 'خەوتن لەسەر قەرەوێڵە',
          labelEn: this.playerSpouse ? 'Sleep Together in Bed' : 'Sleep in Bed',
        };
      } else {
        for (const s of this.world.sitSpots) {
          if (Math.hypot(this.playerPos.x - s.x, this.playerPos.z - s.z) < 2.1) {
            nearbyPrompt = {
              type: 'bench',
              labelCkb: 'دانیشتن لەسەر دیوان',
              labelEn: 'Sit on Sofa',
            };
            break;
          }
        }
      }
    } else if (!this.activeVehicle && !this.vehicleTransition && !this.hidingHouseId && !blockPrompts) {
      const cityDef = getKurdistanCity(this.cityId);
      for (const shop of this.world.shops) {
        if (Math.hypot(this.playerPos.x - shop.x, this.playerPos.z - shop.z) < shop.radius) {
          nearbyPrompt = {
            type: 'shop',
            shopType: shop.type,
            labelCkb:
              shop.type === 'garage'
                ? 'چوونە ناو گەراج'
                : shop.type === 'clothes'
                ? 'دوکانی جل و بەرگی کوردی'
                : shop.type === 'weapons'
                ? 'دوکانی دەمانچە و چەک'
                : shop.type === 'teahouse'
                ? `چوونە ناو ${cityDef.teahouseCkb}`
                : shop.type === 'barber'
                ? 'چوونە ناو سەرتاشخانە'
                : shop.type === 'salon'
                ? 'چوونە ناو ساڵۆنی کچان و مەیکئەپ'
                : shop.type === 'police_station'
                ? 'چوونە ناو بنکەی پۆلیس'
                : shop.type === 'bank'
                ? 'چوونە ناو بانکی ناوەندی (ATM و پاشەکەوت)'
                : 'دوکانی کەرەستە',
            labelEn:
              shop.type === 'garage'
                ? 'Enter Auto Garage'
                : shop.type === 'clothes'
                ? 'Open Kurdish Tailor'
                : shop.type === 'weapons'
                ? 'Open Gun Shop'
                : shop.type === 'teahouse'
                ? `Enter ${cityDef.teahouseEn}`
                : shop.type === 'barber'
                ? 'Enter Barbershop'
                : shop.type === 'salon'
                ? 'Enter Girls Hair & Makeup Salon'
                : shop.type === 'police_station'
                ? 'Enter Police Station'
                : shop.type === 'bank'
                ? 'Enter Central Bank (Deposit & ATM Card)'
                : 'Open Gadget Shop',
          };
          break;
        }
      }

      if (!nearbyPrompt) {
        for (const atm of this.world.atms) {
          if (Math.hypot(this.playerPos.x - atm.x, this.playerPos.z - atm.z) < atm.radius) {
            nearbyPrompt = {
              type: 'shop',
              shopType: 'atm',
              labelCkb: this.hasAtmCard
                ? 'بەکارهێنانی ATM (مووچە و بانک)'
                : 'ئامێری ATM (سەرەتا کارت لە بانک وەربگرە)',
              labelEn: this.hasAtmCard
                ? 'Use Street ATM (Salary & Bank)'
                : 'Street ATM (Get Card at Bank First)',
            };
            break;
          }
        }
      }

      if (!nearbyPrompt) {
        for (const h of this.world.houses) {
          if (Math.hypot(this.playerPos.x - h.x, this.playerPos.z - h.z) < h.radius) {
            const def = CITY_HOUSES.find((d) => d.id === h.id);
            const localizedHouse = cityDef.houseNames[h.id];
            const isOwned = this.ownedHouses.includes(h.id);
            nearbyPrompt = {
              type: 'house',
              houseId: h.id,
              labelCkb: isOwned
                ? `چوونە ناو ${localizedHouse?.nameCkb ?? def?.nameCkb ?? 'ماڵەکەت'} (خۆحەشاردان)`
                : `کڕینی ${localizedHouse?.nameCkb ?? def?.nameCkb ?? 'خانوو'} (${def?.price ?? 0} دینار)`,
              labelEn: isOwned
                ? `Enter ${localizedHouse?.nameEn ?? def?.nameEn ?? 'Safehouse'} (Hide)`
                : `Buy ${localizedHouse?.nameEn ?? def?.nameEn ?? 'House'} (${def?.price ?? 0} IQD)`,
            };
            break;
          }
        }
      }

      if (!nearbyPrompt && !this.isHiding && this.isPlayerInHideSpot()) {
        nearbyPrompt = {
          type: 'hideout',
          labelCkb: 'خۆحەشاردان لێرە (لە پۆلیس)',
          labelEn: 'Hide in Cover (Stealth)',
        };
      }

      if (!nearbyPrompt && !this.activeMission) {
        for (const m of this.world.missions) {
          if (Math.hypot(this.playerPos.x - m.x, this.playerPos.z - m.z) < 3.2) {
            nearbyPrompt = {
              type: 'mission',
              missionType: m.type,
              labelCkb: 'دەستپێکردنی چالاکی',
              labelEn: 'Start Activity',
            };
            break;
          }
        }
      }

      if (!nearbyPrompt) {
        for (const v of this.vehicles) {
          if (v.pos.distanceTo(this.playerPos) < 5.2) {
            const spec = VEHICLE_SPECS[v.type];
            nearbyPrompt = {
              type: 'vehicle',
              labelCkb: `سواربوونی ${spec.nameCkb}`,
              labelEn: `Drive ${spec.nameEn}`,
            };
            break;
          }
        }
      }

      if (!nearbyPrompt) {
        for (const s of this.world.sitSpots) {
          if (Math.hypot(this.playerPos.x - s.x, this.playerPos.z - s.z) < 2.4) {
            nearbyPrompt = {
              type: 'bench',
              labelCkb: 'دانیشتن لەسەر کورسی',
              labelEn: 'Sit on Bench',
            };
            break;
          }
        }
      }
    }

    let closestNpc = !this.activeVehicle && !this.hidingHouseId ? this.findClosestVisibleNpc(4.2) : null;
    if (!closestNpc && this.hidingHouseId && this.playerSpouse && !this.sleepEvent) {
      const sp = this.npcs[this.playerSpouse.npcIndex];
      if (sp && sp.pos.distanceTo(this.playerPos) < 3.6) {
        closestNpc = sp;
      }
    }
    const nearbyNpc = closestNpc
      ? {
          npcIndex: closestNpc.index,
          nameCkb: closestNpc.nameCkb,
          nameEn: closestNpc.nameEn,
          variant: closestNpc.variant,
        }
      : null;

    if (!nearbyPrompt && nearbyNpc) {
      nearbyPrompt = {
        type: 'npcChat',
        npcIndex: nearbyNpc.npcIndex,
        labelCkb: `قسەکردن لەگەڵ ${nearbyNpc.nameCkb} (AI)`,
        labelEn: `Talk to ${nearbyNpc.nameEn} (AI)`,
      };
    }

    const missionTitleMap: Record<MissionType, [string, string]> = {
      race: ['کێبڕکێی شەقام', 'Street Race'],
      delivery: ['گەیاندنی پۆست', 'Parcel Delivery'],
      basketball: ['یاری باسکە', 'Park Basketball'],
      stunts: ['بازدانی ڕامپ', 'Stunt Jumps'],
      cashhunt: ['دۆزینەوەی جانتای پارە', 'Cash Briefcase Hunt'],
      policeescape: ['ڕزگاربوون لە پۆلیس', 'Police Escape'],
      busroute: ['شۆفێری پاسی شار', 'City Bus Route'],
      taxi: ['تاکسی VIP', 'VIP City Taxi'],
      bmw_sprint: ['خێرایی BMW 770i', 'BMW 770i Sprint'],
      marziya_cargo: ['بارهەڵگری مەرزیە', 'Marziya Heavy Cargo'],
      vectra_rally: ['ڕالی ئۆپڵ ڤێکترا', 'Opel Vectra Rally'],
      honda_courier: ['ماتۆڕی هۆندا ئێرانی', 'Honda Irani Express'],
      bazaarrun: ['بازاڕکردنی خێرا', 'Grand Bazaar Run'],
      riverpatrol: ['گەڕانی قەراغ چەم', 'Waterfront Patrol'],
      citadel_tour: ['گەشتی قەڵا و مۆنۆمێنت', 'Landmark Tour'],
      ambush_clear: ['گەڕانی ٤ گۆشەی شار', 'Tactical Patrol'],
      mega_stunt: ['بازدانی شاهانە (٤ جار)', 'Mega Stunt Tour'],
      night_chase: ['ڕزگاربوونی ٣ ئەستێرە', '3-Star Code Red Escape'],
      wedding_convoy: ['کاروانی بووک و زاوا', 'Wedding Convoy'],
      tea_delivery: ['گەیاندنی چای سەماوەر', 'Chaikhana Supply'],
    };

    const pPos = this.activeVehicle ? this.activeVehicle.pos : this.playerPos;
    const waypointDist =
      this.activeMission &&
      this.activeMission.type !== 'policeescape' &&
      this.activeMission.type !== 'night_chase'
        ? Math.round(
            Math.hypot(
              pPos.x - this.activeMission.markerMesh.position.x,
              pPos.z - this.activeMission.markerMesh.position.z
            )
          )
        : null;

    const isNight = this.settings.timeOfDay < 6 || this.settings.timeOfDay > 18.5;
    const taxiDist =
      this.taxiRide.phase === 'approaching' && this.taxiRide.vehicle
        ? Math.round(this.taxiRide.vehicle.pos.distanceTo(this.playerPos))
        : this.taxiRide.phase === 'driving' && this.taxiRide.vehicle
        ? Math.round(Math.hypot(this.taxiRide.destX - this.taxiRide.vehicle.pos.x, this.taxiRide.destZ - this.taxiRide.vehicle.pos.z))
        : 0;

    this.callbacks.onHudUpdate({
      cityId: this.cityId,
      cash: this.cash,
      bankBalance: this.bankBalance,
      hasAtmCard: this.hasAtmCard,
      salaryAmount: this.getSalaryAmount(),
      salaryCooldownSec: Math.ceil(this.salaryCooldownSec),
      health: this.health,
      wantedStars: this.wantedStars,
      bustedProgress: this.bustedProgress,
      inVehicle: Boolean(this.activeVehicle),
      vehicleType: this.activeVehicle ? this.activeVehicle.type : null,
      gear: this.gear,
      speedKmh: this.taxiRide.phase === 'driving' && this.taxiRide.vehicle
        ? Math.round(Math.abs(this.taxiRide.vehicle.speed) * 3.4)
        : this.activeVehicle
        ? Math.round(Math.abs(this.activeVehicle.speed) * 3.4)
        : 0,
      cameraMode: this.cameraMode,
      isSitting: this.isSitting,
      isRunning: this.isRunning,
      isDancingShayi: this.isDancingShayi,
      isHiding: this.isHiding,
      hidingHouseId: this.hidingHouseId,
      stealthClearProgress: this.stealthClearProgress,
      spottedByPolice: this.spottedByPolice,
      timeOfDay: this.settings.timeOfDay,
      isNight,
      weather: this.weather,
      activeGadget: this.activeGadget,
      ownedGadgets: [...this.ownedGadgets],
      ownedVehicles: [...this.ownedVehicles],
      ownedHouses: [...this.ownedHouses],
      completedMissionTypes: [...this.completedMissionTypes],
      playerSpouse: this.playerSpouse ? { ...this.playerSpouse } : null,
      girlContacts: this.girlContacts.map((c) => ({ ...c })),
      isSleeping: Boolean(this.sleepEvent),
      gameDay: this.gameDay,
      hairGrowthDays: this.hairGrowthDays,
      spouseFollowMode: this.spouseFollowMode,
      childFollowMode: this.childFollowMode,
      teaServiceActive: Boolean(this.spouseTeaEvent),
      familyBaby: this.familyBaby ? { ...this.familyBaby } : null,
      isBirthScene: Boolean(
        this.birthAmbulanceEvent &&
          ['doctor_walk', 'handover', 'await_naming'].includes(this.birthAmbulanceEvent.phase)
      ),
      ambulanceLaborActive: Boolean(this.birthAmbulanceEvent),
      npcMarriagesCount: this.npcMarriagesCount,
      activeShayiLabel:
        this.shayiEvent && performance.now() * 0.001 < this.shayiEvent.endTime
          ? { ckb: this.shayiEvent.labelCkb, en: this.shayiEvent.labelEn }
          : null,
      customWaypoint: this.customWaypoint ? { ...this.customWaypoint } : null,
      taxiState: {
        phase: this.taxiRide.phase,
        distanceMeters: taxiDist,
        fare: this.taxiRide.fare,
        driverNameCkb: this.taxiRide.driverNameCkb,
        driverNameEn: this.taxiRide.driverNameEn,
        destLabelCkb: this.taxiRide.destLabelCkb,
        destLabelEn: this.taxiRide.destLabelEn,
      },
      nearbyNpc,
      nearbyPrompt,
      activeMission: this.activeMission
        ? {
            type: this.activeMission.type,
            titleCkb: missionTitleMap[this.activeMission.type][0],
            titleEn: missionTitleMap[this.activeMission.type][1],
            progressText: `${this.activeMission.score} / ${this.activeMission.targetScore}`,
            timeLeft: Math.ceil(this.activeMission.timeLeft),
            reward: this.activeMission.reward,
            distanceMeters: waypointDist,
          }
        : null,
      toast: this.currentToast,
      incomingProposal: (() => {
        if (!this.activeProposal || this.customization.gender !== 'girl') return null;
        const pNpc = this.npcs[this.activeProposal.npcIndex];
        if (!pNpc || pNpc.injuredPhase || pNpc.marriedToPlayer || pNpc.variant !== 'man') return null;
        return {
          npcIndex: pNpc.index,
          nameCkb: pNpc.nameCkb,
          nameEn: pNpc.nameEn,
          shirtColor: pNpc.shirtColor,
          skinColor: pNpc.skinColor,
          hatColor: pNpc.hatColor,
          hairColor: pNpc.hairColor,
          marayiGift: this.activeProposal.marayiGift,
        };
      })(),
      fpsActual: this.fpsActual,
    });
  }

  private findClosestVisibleNpc(maxDist: number): NpcEntity | null {
    let best: NpcEntity | null = null;
    let bestD = maxDist;
    for (const npc of this.npcs) {
      if (npc.insideHouseTimer > 0 || npc.injuredPhase) continue;
      const d = npc.pos.distanceTo(this.playerPos);
      if (d < bestD) {
        bestD = d;
        best = npc;
      }
    }
    return best;
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.cleanupBirthAmbulanceEvent();
    for (let i = this.activeRescues.length - 1; i >= 0; i--) {
      this.cleanupAmbulanceRescue(i);
    }
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    soundManager.stopEngine();
    soundManager.stopSiren();
    soundManager.stopAmbulanceSiren();
    soundManager.stopRain();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { soundManager } from './audio';
import {
  applyCustomizationToRig,
  applyWeaponToRig,
  buildHumanoidModel,
  buildSoccerBall,
  buildVehicleModel,
  HumanoidRig,
  VehicleRig,
} from './models';
import { CityTextures, createCityTextures } from './textures';
import {
  ActiveGadget,
  CITY_HOUSES,
  CameraMode,
  GameSettings,
  getKurdistanCity,
  HudState,
  KurdistanCityId,
  MinimapSnapshot,
  MissionType,
  NpcConfrontationInfo,
  NpcVariant,
  PlayerCustomization,
  SaveSlotData,
  ShopType,
  SpouseInfo,
  VEHICLE_SPECS,
  VehicleType,
} from './types';
import { buildCityWorld, CITY_LIMIT, HOUSE_INTERIOR, WorldData } from './world';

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
  soccerPitchId: number | null;
  soccerTeam: -1 | 1;
  kickTimer: number;
  marriedToNpcIndex: number | null;
  marriedToPlayer: boolean;
  marayiAmount: number;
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

  // Lighting & Weather
  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private ambientLight!: THREE.AmbientLight;
  private rainMesh!: THREE.InstancedMesh;
  private rainDrops: Array<{ x: number; y: number; z: number; speed: number }> = [];

  // Player
  private playerRig!: HumanoidRig;
  private playerShadowMesh!: THREE.Mesh;
  private playerPos = new THREE.Vector3(0, 0.14, 18);
  private playerVelY = 0;
  private playerYaw = Math.PI;
  private playerWalkPhase = 0;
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
  private phoneOpen = false;
  private phoneAnim = 0;
  private customization: PlayerCustomization;
  private customWaypoint: { x: number; z: number } | null = null;
  private customPinMesh: THREE.Group | null = null;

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
  private vehicleTransition: VehicleTransitionState | null = null;
  private npcs: NpcEntity[] = [];
  private soccerBalls: SoccerBallEntity[] = [];
  private projectiles: ProjectileOrb[] = [];
  private weddingParticles: Array<{ mesh: THREE.Mesh; vel: THREE.Vector3; life: number }> = [];
  private nextVehicleId = 1;
  private npcChatCooldown = 0;
  private nextAutoMarriageTimer = 9;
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
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && this.settings.graphicsQuality === 'high';
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#7dd3fc');
    this.scene.fog = new THREE.FogExp2('#7dd3fc', 0.0052);

    this.camera = new THREE.PerspectiveCamera(65, width / height, 0.15, 450);

    // Mandatory studio environment map for crisp vehicle clearcoat & chrome reflections
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Lighting rig (Key Sun + Cool/Warm Hemisphere + soft Ambient)
    this.hemiLight = new THREE.HemisphereLight('#bae6fd', '#4ade80', 0.72);
    this.scene.add(this.hemiLight);

    this.ambientLight = new THREE.AmbientLight('#ffffff', 0.22);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight('#fffbeb', 1.65);
    this.sunLight.position.set(45, 75, 35);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 1024;
    this.sunLight.shadow.mapSize.height = 1024;
    const d = 55;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 180;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Textures & City World
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createCityTextures(maxAniso);
    this.world = buildCityWorld(this.scene, this.textures, !this.isSoftwareGl, this.cityId);

    // Player Rig + Ground Contact Shadow
    this.playerRig = buildHumanoidModel(this.customization, { shadow: !this.isSoftwareGl });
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

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
  }

  private initEntities() {
    // Spawn parked starter vehicles near downtown & neighborhoods
    const parked: Array<[VehicleType, string, number, number, number]> = [
      ['sedan', '#3b82f6', -6, 12, Math.PI * 0.5],
      ['sports', '#ef4444', 8, 12, -Math.PI * 0.5],
      ['motorcycle', '#f97316', -9, 22, 0],
      ['pickup', '#10b981', -48, -14, Math.PI],
      ['bus', '#f59e0b', 42, 12, 0],
      ['sports', '#a855f7', 50, -45, Math.PI * 0.5],
      ['sedan', '#06b6d4', -80, 42, 0],
      ['motorcycle', '#ec4899', 26, -12, Math.PI],
    ];
    for (const [type, color, x, z, yaw] of parked) {
      this.spawnVehicle(type, color, x, z, yaw, false);
    }

    // Spawn AI Traffic vehicles along road lanes
    const trafficDefs: Array<[VehicleType, string, 'x' | 'z', 1 | -1, number, number]> = [
      ['sedan', '#eab308', 'x', 1, 2.8, -80],
      ['sports', '#06b6d4', 'x', -1, -2.8, 70],
      ['bus', '#f59e0b', 'z', 1, 2.8, -90],
      ['motorcycle', '#ef4444', 'z', -1, -2.8, 50],
      ['pickup', '#22c55e', 'x', 1, 62.8, -40],
      ['sedan', '#8b5cf6', 'x', -1, -62.8, 40],
      ['police', '#1e293b', 'z', 1, 62.8, -50],
      ['sedan', '#ec4899', 'z', -1, -62.8, 60],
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
        shadow: false,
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
        soccerPitchId: null,
        soccerTeam: 1,
        kickTimer: 0,
        marriedToNpcIndex: null,
        marriedToPlayer: false,
        marayiAmount: 0,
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
        shadow: false,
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
        soccerPitchId: null,
        soccerTeam: 1,
        kickTimer: 0,
        marriedToNpcIndex: null,
        marriedToPlayer: false,
        marayiAmount: 0,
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
        const rig = buildHumanoidModel(custom, { variant: 'child', shadow: false });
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
          soccerPitchId: pitch.id,
          soccerTeam: sl.team,
          kickTimer: Math.random() * 0.6,
          marriedToNpcIndex: null,
          marriedToPlayer: false,
          marayiAmount: 0,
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
      const rig = buildHumanoidModel(custom, { variant: 'child', shadow: false });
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
        soccerPitchId: null,
        soccerTeam: 1,
        kickTimer: 0,
        marriedToNpcIndex: null,
        marriedToPlayer: false,
        marayiAmount: 0,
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
      const rig = buildHumanoidModel(custom, { isPolice: true, variant: 'police', shadow: false });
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
        soccerPitchId: null,
        soccerTeam: 1,
        kickTimer: 0,
        marriedToNpcIndex: null,
        marriedToPlayer: false,
        marayiAmount: 0,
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
    rig.driverGroup.visible = isAI;
    if (isAI) {
      const npcShirts = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#a855f7'];
      rig.driverShirtMat.color.set(type === 'police' ? '#1e3a8a' : npcShirts[this.nextVehicleId % npcShirts.length]);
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
    if (this.titlePanMode) return;
    const code = e.code;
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
      if (code === 'Escape') this.callbacks.onPauseRequest();
    }
    this.keys.add(code);
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private onPointerDown = (e: PointerEvent) => {
    if (this.titlePanMode || this.paused) return;
    this.draggingLook = true;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
  };

  private onPointerMove = (e: PointerEvent) => {
    if (!this.draggingLook || this.paused || this.titlePanMode) return;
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
    // Teleport player & camera INSIDE the 3D furnished Kurdish house room!
    this.playerPos.set(HOUSE_INTERIOR.spawnX, HOUSE_INTERIOR.y, HOUSE_INTERIOR.spawnZ);
    this.playerYaw = Math.PI;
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

    // Bring player's married spouse inside the house!
    if (this.playerSpouse) {
      const spouseNpc = this.npcs[this.playerSpouse.npcIndex];
      if (spouseNpc) {
        spouseNpc.insideHouseTimer = 0;
        spouseNpc.targetHouseDoor = null;
        spouseNpc.pos.set(HOUSE_INTERIOR.x + 1.8, HOUSE_INTERIOR.y, HOUSE_INTERIOR.z - 0.8);
        spouseNpc.yaw = -Math.PI * 0.35;
        spouseNpc.rig.root.position.copy(spouseNpc.pos);
        spouseNpc.rig.root.visible = true;
        spouseNpc.shadowMesh.visible = true;
      }
    }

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
    this.hidingHouseId = null;
    this.isHiding = false;
    this.isSitting = false;
    this.isDancingShayi = false;
    this.playerRig.dastmalMesh.visible = false;
    this.stealthClearProgress = 0;
    this.playerPos.copy(this.houseReturnPos);
    if (this.playerSpouse) {
      const spouseNpc = this.npcs[this.playerSpouse.npcIndex];
      if (spouseNpc) {
        spouseNpc.pos.set(this.houseReturnPos.x + 1.6, 0.14, this.houseReturnPos.z + 1.4);
        spouseNpc.rig.root.position.copy(spouseNpc.pos);
      }
    }
    this.camCurrentPos.set(this.playerPos.x, 4.5, this.playerPos.z + 5.5);
    this.playerRig.root.visible = this.cameraMode === 'third';
    this.playerShadowMesh.visible = this.cameraMode === 'third';
    soundManager.playClick();
  }

  restInHouse() {
    if (!this.hidingHouseId) return;
    this.settings.timeOfDay = (this.settings.timeOfDay + 8) % 24;
    this.health = 100;
    this.wantedStars = 0;
    this.bustedProgress = 0;
    this.stealthClearProgress = 0;
    soundManager.playCash();
    this.showToast('پشووت دا و پۆلیس بڵاوەی کرد!', 'Rested! Health 100% & Wanted cleared', 'good');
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
    };

    soundManager.playWeddingFanfare();
    this.spawnWeddingConfetti(npc.pos);
    this.toggleShayi(true);
    this.startShayiCircleAround(
      npc.pos,
      `شایی و مارەیی لەگەڵ ${npc.nameCkb} ($${marayiAmount})`,
      `Wedding & Shayi with ${npc.nameEn} ($${marayiAmount} Marayi)`,
      npc.index,
      26
    );
    this.showToast(
      `پیرۆزە! مارەیی $${marayiAmount} لەگەڵ ${npc.nameCkb} بڕدرا — شایی دەستی پێکرد!`,
      `Congratulations! Married ${npc.nameEn} ($${marayiAmount} Marayi) — Let's dance Shayi!`,
      'good'
    );
    return true;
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
      `شایی ${groom.nameCkb} و ${bride.nameCkb} (مارەیی $${marayi})`,
      `${groom.nameEn} & ${bride.nameEn} Wedding Shayi ($${marayi})`,
      groom.index,
      24
    );

    if (!this.titlePanMode) {
      this.showToast(
        `${groom.nameCkb} و ${bride.nameCkb} مارەییان بڕی ($${marayi}) و شایی دەکەن!`,
        `${groom.nameEn} & ${bride.nameEn} got married ($${marayi} Marayi) and started a Shayi!`,
        'good'
      );
    }
    return true;
  }

  triggerJump() {
    if (this.activeVehicle || this.vehicleTransition) {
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
    if (this.activeVehicle || this.vehicleTransition) return;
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
    v.rig.driverGroup.visible = this.activeVehicle === v && v.type !== 'motorcycle';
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
    this.vehicleTransition = null;
  }

  private forceExitVehicleImmediate() {
    this.cancelVehicleTransition();
    if (!this.activeVehicle) return;
    const v = this.activeVehicle;
    v.occupantDriver = false;
    v.rig.driverGroup.visible = false;
    if (v.rig.driverDoorPivot) v.rig.driverDoorPivot.rotation.y = 0;
    this.activeVehicle = null;
    const sideX = -Math.cos(v.yaw) * 2.4;
    const sideZ = Math.sin(v.yaw) * 2.4;
    this.playerPos.set(v.pos.x + sideX, 0.14, v.pos.z + sideZ);
    this.playerVelY = 0;
    this.playerRig.root.visible = this.cameraMode === 'third';
    this.playerRig.bodyGroup.rotation.set(0, 0, 0);
    this.playerRig.bodyGroup.position.set(0, 0, 0);
    soundManager.stopEngine();
  }

  private getVehicleDoorAndSeatOffsets(v: VehicleEntity) {
    if (v.type === 'motorcycle') {
      return {
        doorStepLocal: new THREE.Vector3(-0.92, 0, -0.15),
        seatLocal: new THREE.Vector3(0, 0.12, 0),
        enterDuration: 0.64,
        exitDuration: 0.54,
      };
    }
    if (v.type === 'bus') {
      return {
        doorStepLocal: new THREE.Vector3(-v.rig.halfWidth - 0.5, 0, 2.35),
        seatLocal: new THREE.Vector3(-0.55, 0.35, 2.35),
        enterDuration: 0.78,
        exitDuration: 0.68,
      };
    }
    return {
      doorStepLocal: new THREE.Vector3(-v.rig.halfWidth - 0.48, 0, -0.18),
      seatLocal: new THREE.Vector3(-0.32, 0.16, -0.12),
      enterDuration: 0.76,
      exitDuration: 0.66,
    };
  }

  triggerVehicleToggle() {
    if (this.vehicleTransition || this.hidingHouseId) return;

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
      const d = v.pos.distanceTo(this.playerPos);
      if (d < bestDist) {
        bestDist = d;
        closest = v;
      }
    }
    if (closest) {
      this.isSitting = false;
      this.isHiding = false;
      closest.isAI = false;
      closest.rig.driverHeadMat.color.set(this.customization.skinColor);
      closest.rig.driverShirtMat.color.set(this.customization.shirtColor);
      closest.rig.driverGroup.visible = false;
      const { doorStepLocal, seatLocal, enterDuration } = this.getVehicleDoorAndSeatOffsets(closest);
      this.vehicleTransition = {
        mode: 'enter',
        vehicle: closest,
        elapsed: 0,
        duration: enterDuration,
        startPos: this.playerPos.clone(),
        startYaw: this.playerYaw,
        doorStepLocal,
        seatLocal,
        doorOpenedSoundPlayed: false,
        doorClosedSoundPlayed: false,
      };
    }
  }

  openNpcChat(npcIndex: number) {
    const npc = this.npcs[npcIndex];
    if (!npc || npc.insideHouseTimer > 0) return;
    soundManager.playClick();
    const partner = npc.marriedToNpcIndex !== null ? this.npcs[npc.marriedToNpcIndex] : null;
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
    if (this.activeVehicle || this.vehicleTransition) return;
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
    if (this.vehicleTransition) return;
    if (this.hidingHouseId) {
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
      this.showToast('پارەی پێویستت نییە ($150)', 'Need $150 to clear wanted', 'warn');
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
    }
  }

  cancelMission() {
    if (!this.activeMission) return;
    this.scene.remove(this.activeMission.markerMesh);
    this.activeMission = null;
  }

  private completeMission() {
    if (!this.activeMission) return;
    const reward = this.activeMission.reward;
    if (!this.completedMissionTypes.includes(this.activeMission.type)) {
      this.completedMissionTypes.push(this.activeMission.type);
    }
    this.cash += reward;
    this.completedMissions += 1;
    soundManager.playCash();
    this.showToast(`ئەرکەکە تەواو بوو! +$${reward}`, `Mission Complete! +$${reward}`, 'good');
    this.cancelMission();
  }

  // Shop Actions
  buyOutfitOrUpdateCustom(next: PlayerCustomization, cost: number): boolean {
    if (cost > this.cash) {
      this.showToast('پارەت بەشی ناکات!', 'Not enough cash!', 'warn');
      return false;
    }
    this.cash -= cost;
    this.customization = { ...next };
    applyCustomizationToRig(this.playerRig, this.customization);
    if (cost > 0) soundManager.playCash();
    return true;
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
    v.occupantDriver = true;
    v.rig.driverGroup.visible = v.type !== 'motorcycle';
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
    if (this.cash < 50) {
      this.showToast('پارەت بەشی ناکات!', 'Not enough cash!', 'warn');
      return false;
    }
    this.cash -= 50;
    this.health = 100;
    soundManager.playCash();
    this.showToast('تەندروستی بوو بە 100%!', 'Health restored to 100%!', 'good');
    return true;
  }

  buyTea(item: 'tea' | 'kulecha' | 'samovar'): boolean {
    const price = item === 'tea' ? 15 : item === 'kulecha' ? 40 : 80;
    if (this.cash < price) {
      this.showToast('پارەت بەشی ناکات!', 'Not enough cash!', 'warn');
      return false;
    }
    this.cash -= price;
    if (item === 'tea') {
      this.health = Math.min(100, this.health + 35);
      soundManager.playCash();
      this.showToast('چای کوردیت خواردەوە (+35% تەندروستی)!', 'Enjoyed hot Kurdish Tea (+35% Health)!', 'good');
    } else if (item === 'kulecha') {
      this.health = 100;
      soundManager.playCash();
      this.showToast('چا و کولیچە! تەندروستی بوو بە 100%', 'Tea & Kulecha! Health restored to 100%', 'good');
    } else {
      this.health = 100;
      this.wantedStars = Math.max(0, this.wantedStars - 1);
      soundManager.playCash();
      this.showToast('چای سەماوەری قەڵا! تەندروستی ١٠٠٪ و پۆلیس کەمبووەوە', 'Samovar Special! 100% HP & -1 Wanted Star', 'good');
    }
    return true;
  }

  // Game Lifecycle & Settings
  startGame() {
    this.titlePanMode = false;
    this.paused = false;
    soundManager.playClick();
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    if (paused) {
      soundManager.stopEngine();
      soundManager.stopSiren();
      this.keys.clear();
    }
  }

  setPhoneOpen(open: boolean) {
    if (this.phoneOpen === open) return;
    this.phoneOpen = open;
    if (open) {
      soundManager.playClick();
      this.playerRig.pistolMesh.visible = false;
      this.playerRig.smgMesh.visible = false;
      this.playerRig.shotgunMesh.visible = false;
      this.playerRig.phoneMesh.visible = true;
    }
  }

  returnToTitle() {
    this.titlePanMode = true;
    this.paused = false;
    this.phoneOpen = false;
    this.phoneAnim = 0;
    this.playerRig.phoneMesh.visible = false;
    this.playerRig.rightArm.rotation.z = 0;
    this.playerRig.headGroup.rotation.x = 0;
    soundManager.stopEngine();
    soundManager.stopSiren();
  }

  setCity(nextCityId: KurdistanCityId) {
    if (nextCityId === this.cityId) return;
    this.cityId = nextCityId;
    this.settings.cityId = nextCityId;
    this.forceExitVehicleImmediate();
    this.exitOwnedHouse();
    this.cancelMission();
    this.scene.remove(this.world.worldGroup);
    this.world = buildCityWorld(this.scene, this.textures, !this.isSoftwareGl, nextCityId);
    this.refreshHouseMarkers();
    const cDef = getKurdistanCity(nextCityId);
    for (const npc of this.npcs) {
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

  updateSettings(next: GameSettings) {
    const prevCity = this.cityId;
    this.settings = { ...next };
    soundManager.setEnabled(next.soundEnabled);
    if (next.weatherMode === 'sunny') this.weather = 'sunny';
    if (next.weatherMode === 'rain') this.weather = 'rain';
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && next.graphicsQuality === 'high';
    this.sunLight.castShadow = !this.isSoftwareGl && next.graphicsQuality === 'high';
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
    };
    localStorage.setItem(`arez_city_save_${slotId}`, JSON.stringify(data));
    this.showToast('یاری پاشەکەوت کرا!', 'Game Saved!', 'good');
    return data;
  }

  loadSaveSlot(data: SaveSlotData) {
    if (data.cityId && data.cityId !== this.cityId) {
      this.setCity(data.cityId);
    }
    this.forceExitVehicleImmediate();
    this.exitOwnedHouse();
    this.cancelMission();
    this.cash = data.cash;
    this.health = data.health;
    this.settings.timeOfDay = data.timeOfDay;
    this.weather = data.weather;
    this.playerPos.set(data.playerPos[0], data.playerPos[1], data.playerPos[2]);
    this.playerYaw = data.playerYaw;
    this.customization = { ...data.customization };
    applyCustomizationToRig(this.playerRig, this.customization);
    this.ownedVehicles = [...data.ownedVehicles];
    this.selectedVehicleColor = data.selectedVehicleColor;
    this.ownedGadgets = [...data.ownedGadgets];
    this.ownedHouses = data.ownedHouses ? [...data.ownedHouses] : [];
    this.refreshHouseMarkers();
    this.completedMissions = data.completedMissions;
    this.completedMissionTypes = data.completedMissionTypes ? [...data.completedMissionTypes] : [];
    this.highScoreBasketball = data.highScoreBasketball;
    this.playerSpouse = data.playerSpouse ? { ...data.playerSpouse } : null;
    for (const n of this.npcs) {
      n.marriedToPlayer = Boolean(this.playerSpouse && n.index === this.playerSpouse.npcIndex);
      if (n.marriedToPlayer && this.playerSpouse) {
        n.marayiAmount = this.playerSpouse.marayiAmount;
      }
      n.rig.weddingRingGroup.visible = n.marriedToPlayer || n.marriedToNpcIndex !== null;
    }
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
    return {
      playerX: px,
      playerZ: pz,
      playerYaw: pyaw,
      waypointX: this.activeMission ? this.activeMission.markerMesh.position.x : null,
      waypointZ: this.activeMission ? this.activeMission.markerMesh.position.z : null,
      customWaypointX: this.customWaypoint ? this.customWaypoint.x : null,
      customWaypointZ: this.customWaypoint ? this.customWaypoint.z : null,
      vehicles: this.vehicles.slice(0, 22).map((v) => ({
        x: v.pos.x,
        z: v.pos.z,
        isPolice: v.isPolice,
      })),
      shops: this.world.shops.map((s) => ({ x: s.x, z: s.z, type: s.type })),
      missions: this.world.missions.map((m) => ({ x: m.x, z: m.z, type: m.type })),
      houses: this.world.houses.map((h) => ({
        id: h.id,
        x: h.x,
        z: h.z,
        owned: this.ownedHouses.includes(h.id),
      })),
    };
  }

  showToast(textCkb: string, textEn: string, tone: 'good' | 'warn' | 'info') {
    this.currentToast = { id: this.toastId++, textCkb, textEn, tone };
    this.toastTimer = 3.2;
  }

  // Main Game Loop with 30/60 FPS limiter & Software WebGL afterDraw
  private startLoop() {
    this.lastTime = performance.now();
    const tick = () => {
      if (this.disposed) return;

      const now = performance.now();
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;

      const targetFrameTime = 1 / this.settings.fpsLimit;
      this.accumulator += Math.min(rawDt, 0.1);

      if (this.isSoftwareGl || this.accumulator >= targetFrameTime * 0.85) {
        const dt = Math.min(this.isSoftwareGl ? Math.max(rawDt, 0.016) : this.accumulator, 0.05);
        this.accumulator = 0;

        this.fpsCounterFrames++;
        this.fpsCounterTime += rawDt;
        if (this.fpsCounterTime >= 0.6) {
          this.fpsActual = Math.round(this.fpsCounterFrames / this.fpsCounterTime);
          this.fpsCounterFrames = 0;
          this.fpsCounterTime = 0;
        }

        if (!this.paused) {
          this.updateSimulation(dt, now * 0.001);
        } else if (!this.titlePanMode && (this.phoneOpen || this.phoneAnim > 0.001)) {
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

    // 3. Player, Vehicle Transition, or Active Vehicle Physics
    if (this.vehicleTransition) {
      this.updateVehicleTransition(dt);
    } else if (this.activeVehicle) {
      this.updatePlayerDriving(dt);
    } else {
      this.updatePlayerOnFoot(dt);
    }

    this.updatePhonePose(dt, elapsedSec);

    // 4. Traffic, NPCs, Police, Projectiles, Missions, Pickups & Wedding Celebration
    this.updateTrafficAndNpcs(dt, elapsedSec);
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

    // 6. Push HUD snapshot at ~15Hz so React UI stays snappy without slowing WebGL
    const nowMs = performance.now();
    if (nowMs - this.lastHudPush > 65) {
      this.lastHudPush = nowMs;
      this.pushHudState();
    }
  }

  private updateDayNightAndWeather(dt: number, elapsedSec: number) {
    if (this.settings.autoTimeCycle && !this.titlePanMode) {
      // Full 24h day every ~4 minutes
      this.settings.timeOfDay = (this.settings.timeOfDay + dt * 0.1) % 24;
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

    // Sky & Fog colors
    if (elev > 0.25) {
      _skyColor.set(isRain ? '#64748b' : '#7dd3fc');
      _sunColor.set('#fffbeb');
      _hemiSky.set(isRain ? '#94a3b8' : '#bae6fd');
      _hemiGround.set('#4ade80');
    } else if (elev > -0.1) {
      _skyColor.set(isRain ? '#475569' : '#fb923c');
      _sunColor.set('#fdba74');
      _hemiSky.set('#f97316');
      _hemiGround.set('#334155');
    } else {
      _skyColor.set('#0f172a');
      _sunColor.set('#93c5fd');
      _hemiSky.set('#1e293b');
      _hemiGround.set('#0f172a');
    }

    _fogColor.copy(_skyColor);
    (this.scene.background as THREE.Color).lerp(_skyColor, 0.08);
    (this.scene.fog as THREE.FogExp2).color.lerp(_fogColor, 0.08);

    const targetPos = this.activeVehicle ? this.activeVehicle.pos : this.playerPos;
    this.sunLight.position.set(
      targetPos.x + Math.cos(sunAngle) * 70,
      Math.max(18, Math.abs(elev) * 85),
      targetPos.z + 35
    );
    this.sunLight.target.position.set(targetPos.x, 0, targetPos.z);
    this.sunLight.color.copy(_sunColor);
    this.sunLight.intensity = isNight ? 0.55 : isRain ? 0.9 : 1.65;

    this.hemiLight.color.copy(_hemiSky);
    this.hemiLight.groundColor.copy(_hemiGround);
    this.hemiLight.intensity = isNight ? 0.38 : 0.72;

    // Night emissive lights on buildings & streetlamps
    const lampGlow = isNight ? 1.4 : 0.1;
    this.world.streetLampBulbMat.emissiveIntensity = lampGlow;
    const winGlow = isNight ? 0.85 : 0.06;
    for (const wm of this.world.buildingWindowMats) {
      wm.emissiveIntensity = winGlow;
    }

    // Wet road reflection look during rain
    this.world.roadMat.roughness = isRain ? 0.3 : 0.82;
    this.world.roadMat.metalness = isRain ? 0.25 : 0.05;

    // Rain particle animation
    this.rainMesh.visible = isRain && !this.titlePanMode;
    soundManager.updateRain(isRain && !this.titlePanMode && !this.paused);
    if (this.rainMesh.visible) {
      const center = targetPos;
      for (let i = 0; i < this.rainDrops.length; i++) {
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

  private resolveCollisions(pos: THREE.Vector3, radius: number) {
    if (this.hidingHouseId && pos === this.playerPos) {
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

      this.playerWalkPhase += dt * (this.isHiding && !this.hidingHouseId ? 5.5 : sprinting ? 13 : 8.5);
      if (this.isGrounded && (!this.isHiding || this.hidingHouseId)) soundManager.playStep(sprinting);
    } else {
      this.playerWalkPhase = THREE.MathUtils.damp(this.playerWalkPhase, Math.round(this.playerWalkPhase / Math.PI) * Math.PI, 8, dt);
    }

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
    this.playerRig.root.rotation.y = this.playerYaw;
    this.playerRig.root.visible = this.cameraMode === 'third';

    if (this.punchAnimTimer > 0) {
      this.punchAnimTimer = Math.max(0, this.punchAnimTimer - dt);
    }

    if (this.isSitting) {
      this.isDancingShayi = false;
      this.playerRig.dastmalMesh.visible = false;
      this.playerRig.bodyGroup.position.y = -0.38;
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
      const crouchSwing = mag > 0.1 ? Math.sin(this.playerWalkPhase) * 0.35 : 0;
      this.playerRig.bodyGroup.position.y = -0.44;
      this.playerRig.bodyGroup.rotation.set(0, 0, 0);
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
      this.playerRig.bodyGroup.position.y = bounce * 0.085;
      this.playerRig.bodyGroup.rotation.y = Math.sin(this.shayiPhase * 0.5) * 0.2;
      this.playerRig.bodyGroup.rotation.z = Math.sin(this.shayiPhase * 0.5) * 0.085;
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
      const s = Math.sin(this.playerWalkPhase);
      const c = Math.cos(this.playerWalkPhase);
      const swing = moving ? s * (sprinting ? 0.78 : 0.52) : 0;
      this.playerRig.bodyGroup.position.y = moving
        ? Math.abs(c) * (sprinting ? 0.052 : 0.028)
        : Math.sin(performance.now() * 0.0022) * 0.01;
      this.playerRig.bodyGroup.rotation.y = moving ? s * (sprinting ? 0.09 : 0.05) : 0;
      this.playerRig.bodyGroup.rotation.z = 0;
      this.playerRig.leftLeg.rotation.x = swing;
      this.playerRig.rightLeg.rotation.x = -swing;
      this.playerRig.leftShin.rotation.x = moving ? Math.max(0.06, c * (sprinting ? 0.85 : 0.54)) : 0.04;
      this.playerRig.rightShin.rotation.x = moving ? Math.max(0.06, -c * (sprinting ? 0.85 : 0.54)) : 0.04;
      this.playerRig.leftArm.rotation.set(-swing * 0.85, 0, 0);
      this.playerRig.leftForearm.rotation.x = moving ? -0.24 - Math.max(0, -s) * 0.44 : -0.14;
      if (this.punchAnimTimer > 0) {
        const punchWave = Math.sin((this.punchAnimTimer / 0.28) * Math.PI);
        this.playerRig.rightArm.rotation.set(-1.6 * punchWave, 0, 0);
        this.playerRig.rightForearm.rotation.x = -0.65 * punchWave;
      } else if (
        this.activeGadget === 'pistol' ||
        this.activeGadget === 'smg' ||
        this.activeGadget === 'shotgun' ||
        this.activeGadget === 'blaster'
      ) {
        this.playerRig.rightArm.rotation.set(-1.18, 0, 0);
        this.playerRig.rightForearm.rotation.x = -0.22;
      } else {
        this.playerRig.rightArm.rotation.set(swing * 0.85, 0, 0);
        this.playerRig.rightForearm.rotation.x = moving ? -0.24 - Math.max(0, s) * 0.44 : -0.14;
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

    if (throttle > 0) {
      v.speed += spec.accel * dt;
    } else if (throttle < 0) {
      v.speed -= spec.accel * 1.15 * dt;
    } else {
      v.speed *= Math.pow(0.25, dt);
    }
    v.speed = THREE.MathUtils.clamp(v.speed, -spec.maxSpeed * 0.45, spec.maxSpeed);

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
        this.showToast(`بازدانی نایاب! +$${bonus}`, `Stunt Air Bonus! +$${bonus}`, 'good');
        if (this.activeMission?.type === 'stunts') {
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
    v.rig.root.position.copy(v.pos);
    v.rig.root.rotation.y = v.yaw;
    v.rig.chassisGroup.rotation.z = v.type === 'motorcycle' ? -steer * speedFactor * 0.32 : -steer * speedFactor * 0.05;
    v.rig.chassisGroup.rotation.x = THREE.MathUtils.clamp(-v.velY * 0.025, -0.35, 0.35);

    for (const p of v.rig.frontSteerPivots) p.rotation.y = v.steerAngle;
    for (const w of v.rig.wheels) w.rotation.x += v.speed * dt * 2.2;

    // Headlight & brake glow
    const isNight = this.settings.timeOfDay < 6 || this.settings.timeOfDay > 18.5;
    v.rig.headlightMat.emissiveIntensity = isNight ? 1.8 : 0.35;
    v.rig.taillightMat.emissiveIntensity = throttle < 0 ? 1.6 : 0.4;

    // Position player visibly on motorcycle, hidden inside closed cars
    this.playerPos.copy(v.pos);
    this.playerYaw = v.yaw;
    if (v.type === 'motorcycle' && this.cameraMode === 'third') {
      this.playerRig.root.visible = true;
      this.playerRig.root.position.set(v.pos.x, v.pos.y + 0.12, v.pos.z);
      this.playerRig.root.rotation.y = v.yaw;
      this.playerRig.bodyGroup.position.y = -0.15;
      this.playerRig.bodyGroup.rotation.y = 0;
      this.playerRig.leftLeg.rotation.x = -0.65;
      this.playerRig.rightLeg.rotation.x = -0.65;
      this.playerRig.leftShin.rotation.x = 0.95;
      this.playerRig.rightShin.rotation.x = 0.95;
      this.playerRig.leftArm.rotation.x = -0.75;
      this.playerRig.rightArm.rotation.x = -0.75;
      this.playerRig.leftForearm.rotation.x = -0.35;
      this.playerRig.rightForearm.rotation.x = -0.35;
    } else {
      this.playerRig.root.visible = false;
    }
    this.playerShadowMesh.visible = false;

    soundManager.updateEngine(true, v.speed / spec.maxSpeed, v.type === 'motorcycle');
  }

  private updateTrafficAndNpcs(dt: number, elapsedSec: number) {
    const pPos = this.activeVehicle ? this.activeVehicle.pos : this.playerPos;

    // AI Traffic Vehicles
    for (const v of this.vehicles) {
      if (v === this.activeVehicle || v === this.vehicleTransition?.vehicle) continue;
      if (v.rig.driverDoorPivot) v.rig.driverDoorPivot.rotation.y = 0;

      if (v.isPolice && this.wantedStars > 0 && !this.titlePanMode && !this.hidingHouseId && !(this.isHiding && !this.spottedByPolice)) {
        // Police Cruiser chases player when player is visible!
        const toPlayer = _v1.copy(pPos).sub(v.pos);
        const dist = toPlayer.length();
        const targetYaw = Math.atan2(toPlayer.x, toPlayer.z);
        let diff = targetYaw - v.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        v.yaw += THREE.MathUtils.clamp(diff, -2.5 * dt, 2.5 * dt);
        v.speed = dist > 6.5 ? 16 + this.wantedStars * 2.2 : 0;
        v.pos.x += Math.sin(v.yaw) * v.speed * dt;
        v.pos.z += Math.cos(v.yaw) * v.speed * dt;
        this.resolveCollisions(v.pos, 1.3);
        v.rig.root.position.copy(v.pos);
        v.rig.root.rotation.y = v.yaw;
        for (const w of v.rig.wheels) w.rotation.x += v.speed * dt * 2;
      } else if (v.isAI || (v.isPolice && (this.hidingHouseId !== null || (this.isHiding && !this.spottedByPolice)))) {
        // Regular lane traffic (police also patrol normally when player is hidden!)
        const distToPlayer = v.pos.distanceTo(pPos);
        if (distToPlayer < 6.5) {
          v.aiPauseTimer = 0.8;
        }
        if (v.aiPauseTimer > 0) {
          v.aiPauseTimer -= dt;
          v.speed = THREE.MathUtils.damp(v.speed, 0, 8, dt);
        } else {
          v.speed = THREE.MathUtils.damp(v.speed, v.type === 'bus' ? 9 : 13, 4, dt);
        }
        v.pos.x += Math.sin(v.yaw) * v.speed * dt;
        v.pos.z += Math.cos(v.yaw) * v.speed * dt;
        if (v.pos.x > 142) v.pos.x = -142;
        if (v.pos.x < -142) v.pos.x = 142;
        if (v.pos.z > 142) v.pos.z = -142;
        if (v.pos.z < -142) v.pos.z = 142;
        v.rig.root.position.copy(v.pos);
        v.rig.root.rotation.y = v.yaw;
        for (const w of v.rig.wheels) w.rotation.x += v.speed * dt * 2;
      }

      // Flash police sirens if police cruiser
      if (v.rig.sirenRedMat && v.rig.sirenBlueMat) {
        const activeSiren = this.wantedStars > 0 || v.isAI;
        const flash = Math.sin(elapsedSec * 14) > 0;
        v.rig.sirenRedMat.emissiveIntensity = activeSiren && flash ? 2.4 : 0.2;
        v.rig.sirenBlueMat.emissiveIntensity = activeSiren && !flash ? 2.4 : 0.2;
      }

      // Player driving impact on AI vehicles
      if (this.activeVehicle && v.pos.distanceTo(this.activeVehicle.pos) < 3.0) {
        const push = _v2.copy(v.pos).sub(this.activeVehicle.pos).setY(0).normalize();
        v.pos.addScaledVector(push, 0.35);
        this.activeVehicle.speed *= 0.65;
        if (Math.abs(this.activeVehicle.speed) > 9) {
          this.shakeIntensity = 0.35;
          soundManager.playBounce();
          if (v.isPolice) this.addWanted(1);
        }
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
            this.showToast('گۆڵێکی نایاب لە شەقام! +$25', 'Street Football GOAL! +$25', 'good');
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

    // Smart City Pedestrians, Women, Soccer Kids & Police Officers
    for (const npc of this.npcs) {
      if (npc.chatCooldown > 0) npc.chatCooldown = Math.max(0, npc.chatCooldown - dt);
      if (npc.kickTimer > 0) npc.kickTimer = Math.max(0, npc.kickTimer - dt);

      // Visiting inside a chosen city house
      if (npc.insideHouseTimer > 0) {
        npc.insideHouseTimer -= dt;
        npc.rig.root.visible = false;
        npc.shadowMesh.visible = false;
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

      if (npc.vel.lengthSq() > 0.1) {
        npc.pos.addScaledVector(npc.vel, dt);
        npc.vel.multiplyScalar(Math.pow(0.08, dt));
      }

      const distPlayer = npc.pos.distanceTo(pPos);
      // Knocked by fast driving car
      if (this.activeVehicle && Math.abs(this.activeVehicle.speed) > 8 && distPlayer < 2.1) {
        const push = _v2.copy(npc.pos).sub(pPos).setY(0).normalize().multiplyScalar(14);
        soundManager.playBounce();
        this.triggerHitNpc(npc, push);
      }

      let isMoving = false;
      let isUrgent = false;
      let isNpcShayi = false;
      let isShayiLeader = false;

      const shayiSlotIdx =
        this.shayiEvent && elapsedSec < this.shayiEvent.endTime
          ? this.shayiEvent.participants.indexOf(npc.index)
          : -1;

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
        _v1.copy(npc.pos).sub(pPos).setY(0).normalize();
        npc.pos.addScaledVector(_v1, 7.2 * dt);
        npc.yaw = Math.atan2(_v1.x, _v1.z);
        npc.walkPhase += dt * 12;
        isMoving = true;
        isUrgent = true;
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
        // Player's married spouse affectionately follows near player (in city or inside house)
        const dSpouse = npc.pos.distanceTo(this.playerPos);
        if (dSpouse > 3.2 && dSpouse < 48) {
          _v1.copy(this.playerPos).sub(npc.pos).setY(0).normalize();
          npc.pos.addScaledVector(_v1, (dSpouse > 10 ? 4.8 : 2.9) * dt);
          npc.yaw = Math.atan2(_v1.x, _v1.z);
          npc.walkPhase += dt * (dSpouse > 10 ? 9 : 6.8);
          isMoving = true;
        } else {
          npc.yaw = Math.atan2(this.playerPos.x - npc.pos.x, this.playerPos.z - npc.pos.z);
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
            _v1.normalize();
            npc.pos.addScaledVector(_v1, (isChaser ? 4.4 : 3.2) * dt);
            npc.yaw = Math.atan2(_v1.x, _v1.z);
            npc.walkPhase += dt * (isChaser ? 10 : 7.5);
            isMoving = true;
            isUrgent = isChaser;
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
        if (partner && partner.insideHouseTimer <= 0 && npc.pos.distanceTo(partner.pos) > 10 && npc.pos.distanceTo(partner.pos) < 42) {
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
        } else {
          _v1.normalize();
          npc.pos.addScaledVector(_v1, (npc.variant === 'child' ? 3.1 : 2.3) * dt);
          npc.yaw = Math.atan2(_v1.x, _v1.z);
          npc.walkPhase += dt * (npc.variant === 'child' ? 8 : 6);
          isMoving = true;
        }
      }

      if (!this.hidingHouseId || !npc.marriedToPlayer) {
        this.resolveCollisions(npc.pos, 0.45);
      }
      npc.rig.root.visible = true;
      npc.rig.root.position.copy(npc.pos);
      npc.rig.root.rotation.y = npc.yaw;

      // Ground contact shadow synced cleanly beneath each NPC
      npc.shadowMesh.visible = true;
      npc.shadowMesh.position.set(npc.pos.x, npc.pos.y + 0.02, npc.pos.z);

      // Rotate wedding ring crest gently above married NPCs
      if (npc.rig.weddingRingGroup.visible) {
        npc.rig.weddingRingGroup.rotation.y = elapsedSec * 1.8;
      }

      if (isNpcShayi) {
        const groove = Math.sin(npc.walkPhase);
        const bounce = Math.abs(groove);
        npc.rig.dastmalMesh.visible = isShayiLeader;
        npc.rig.bodyGroup.position.y = bounce * 0.075;
        npc.rig.bodyGroup.rotation.y = Math.sin(npc.walkPhase * 0.5) * 0.18;
        npc.rig.bodyGroup.rotation.z = Math.sin(npc.walkPhase * 0.5) * 0.08;
        npc.rig.leftLeg.rotation.x = groove * 0.32;
        npc.rig.rightLeg.rotation.x = -groove * 0.32;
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
      } else {
        npc.rig.dastmalMesh.visible = false;
        // Articulated GTA-style gait (knees, elbows, subtle hip/torso counter-rotation & bounce)
        const amp = isUrgent ? 0.72 : 0.52;
        const s = Math.sin(npc.walkPhase);
        const c = Math.cos(npc.walkPhase);

        npc.rig.bodyGroup.position.y = isMoving
          ? Math.abs(c) * (isUrgent ? 0.044 : 0.024)
          : Math.sin(elapsedSec * 2.1 + npc.lookOffset) * 0.008;
        npc.rig.bodyGroup.rotation.y = isMoving ? s * (isUrgent ? 0.08 : 0.045) : 0;
        npc.rig.bodyGroup.rotation.z = 0;

        npc.rig.leftLeg.rotation.x = isMoving ? s * amp : 0;
        npc.rig.rightLeg.rotation.x = npc.kickTimer > 0.5 ? -1.15 : isMoving ? -s * amp : 0;
        npc.rig.leftShin.rotation.x = isMoving ? Math.max(0.06, c * (isUrgent ? 0.8 : 0.5)) : 0.04;
        npc.rig.rightShin.rotation.x =
          npc.kickTimer > 0.5 ? 0.2 : isMoving ? Math.max(0.06, -c * (isUrgent ? 0.8 : 0.5)) : 0.04;

        npc.rig.leftArm.rotation.set(isMoving ? -s * amp * 0.82 : 0, 0, 0);
        npc.rig.rightArm.rotation.set(isMoving ? s * amp * 0.82 : 0, 0, 0);
        npc.rig.leftForearm.rotation.x = npc.rig.bagGroup.visible
          ? -0.34
          : isMoving
          ? -0.22 - Math.max(0, -s) * 0.42
          : -0.14;
        npc.rig.rightForearm.rotation.x = isMoving ? -0.22 - Math.max(0, s) * 0.42 : -0.14;
      }

      // Lifelike pedestrian head glance toward nearby player or natural street scan
      let targetHeadYaw = Math.sin(elapsedSec * 0.75 + npc.lookOffset) * 0.22;
      if (!this.titlePanMode && !this.hidingHouseId && distPlayer < 7.5 && npc.panicTimer <= 0 && !isNpcShayi) {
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
        if (this.activeMission?.type === 'policeescape') {
          this.completeMission();
        } else {
          this.cash += 120;
          soundManager.playCash();
          this.showToast('لە ناو ماڵەکەت خۆت حەشاردا و پۆلیس وازی هێنا! +$120', 'Safehouse Escape! Police lost you +$120', 'good');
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
          if (this.activeMission?.type === 'policeescape') {
            this.completeMission();
          } else {
            this.cash += 120;
            soundManager.playCash();
            this.showToast('خۆت حەشاردا و لە پۆلیس ڕزگارت بوو! +$120', 'Stealth Escape! Police lost your trail +$120', 'good');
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
        this.showToast(`دەستگیرکرایت! -$${fine}`, `Busted! Paid -$${fine} fine`, 'warn');
        if (this.activeMission?.type === 'policeescape') {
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
        if (this.activeMission?.type === 'policeescape') {
          this.completeMission();
        } else {
          this.cash += 120;
          soundManager.playCash();
          this.showToast('لە پۆلیس ڕزگارت بوو! +$120', 'Escaped the police! +$120', 'good');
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
        this.showToast('گۆڵی باسکە! +$40', 'Swish! Hoop Scored +$40', 'good');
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
        this.showToast(`+$${cp.amount} پارەت دۆزییەوە!`, `Picked up +$${cp.amount}!`, 'good');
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

    const isMoto = v.type === 'motorcycle';
    const isThirdPerson = this.cameraMode === 'third';

    if (tr.mode === 'enter') {
      const pApproach = smoothstep01(0.0, 0.36, t);
      const pDoorOpen = smoothstep01(0.08, 0.38, t);
      const pClimb = smoothstep01(0.36, 0.76, t);
      const pDoorClose = smoothstep01(0.74, 0.98, t);
      const doorAngle = (pDoorOpen - pDoorClose) * 1.12;

      if (v.rig.driverDoorPivot) {
        v.rig.driverDoorPivot.rotation.y = doorAngle;
      }

      if (t >= 0.12 && !tr.doorOpenedSoundPlayed) {
        tr.doorOpenedSoundPlayed = true;
        soundManager.playClick();
      }
      if (t >= 0.9 && !tr.doorClosedSoundPlayed) {
        tr.doorClosedSoundPlayed = true;
        soundManager.playClick();
      }

      const faceDoorYaw = v.yaw + Math.PI * 0.5;
      if (t < 0.36) {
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
        this.playerRig.rightArm.rotation.x = THREE.MathUtils.lerp(stride * 0.75, -1.18, smoothstep01(0.12, 0.36, t));
        this.playerRig.leftForearm.rotation.x = -0.22;
        this.playerRig.rightForearm.rotation.x = -0.28;
      } else {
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
          const dip = Math.sin(smoothstep01(0.45, 0.94, t) * Math.PI);
          v.rig.chassisGroup.rotation.z = dip * 0.048;
        }
      }

      if (!isMoto && t >= 0.72) {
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
        if (v.rig.driverDoorPivot) v.rig.driverDoorPivot.rotation.y = 0;
        v.rig.chassisGroup.rotation.z = 0;
        v.occupantDriver = true;
        v.rig.driverGroup.visible = !isMoto;
        this.activeVehicle = v;
        this.vehicleTransition = null;
        if (v.isPolice) {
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
        v.rig.driverDoorPivot.rotation.y = doorAngle;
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
      const exitYaw = v.yaw - Math.PI * 0.32;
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
        v.rig.chassisGroup.rotation.z = Math.sin(pStepOut * Math.PI) * -0.032;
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
        this.playerRig.leftLeg.rotation.x = 0;
        this.playerRig.rightLeg.rotation.x = 0;
        this.playerRig.leftShin.rotation.x = 0;
        this.playerRig.rightShin.rotation.x = 0;
        this.playerRig.leftArm.rotation.x = 0;
        this.playerRig.rightArm.rotation.x = 0;
        this.playerRig.leftForearm.rotation.x = 0;
        this.playerRig.rightForearm.rotation.x = 0;
        this.playerRig.root.position.copy(this.playerPos);
        this.playerRig.root.visible = isThirdPerson;
        this.vehicleTransition = null;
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
    const isInClosedCar = Boolean(this.activeVehicle && this.activeVehicle.type !== 'motorcycle');
    if (isInClosedCar) return;

    const breathe = Math.sin(elapsedSec * 2.5) * 0.025;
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
    if (this.paused) {
      this.playerRig.leftArm.rotation.x = THREE.MathUtils.lerp(0, -0.18 + breathe * 0.5, ease);
      this.playerRig.leftForearm.rotation.x = THREE.MathUtils.lerp(0, -0.22, ease);
    }
  }

  private updateCamera(dt: number) {
    const isDriving = Boolean(this.activeVehicle);
    const tr = this.vehicleTransition;
    const target = isDriving ? this.activeVehicle!.pos : this.playerPos;

    if (this.cameraMode === 'first') {
      const eyeHeight = isDriving
        ? this.activeVehicle!.rig.cameraHeight
        : tr
        ? THREE.MathUtils.lerp(1.62, tr.vehicle.rig.cameraHeight, tr.mode === 'enter' ? tr.elapsed / tr.duration : 1 - tr.elapsed / tr.duration)
        : 1.62;
      _v1.set(target.x, target.y + eyeHeight, target.z);
      if (isDriving) {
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
      const isIndoor = Boolean(this.hidingHouseId && !isDriving);
      let dist = isDriving ? (this.activeVehicle!.type === 'bus' ? 11.5 : 8.2) : isIndoor ? 3.4 : 5.4;
      let height = isDriving ? 2.6 : isIndoor ? 1.45 : 1.7;
      if (tr) {
        const alpha = smoothstep01(0, 1, tr.mode === 'enter' ? tr.elapsed / tr.duration : 1 - tr.elapsed / tr.duration);
        const vehDist = tr.vehicle.type === 'bus' ? 11.5 : 8.2;
        dist = THREE.MathUtils.lerp(5.4, vehDist, alpha);
        height = THREE.MathUtils.lerp(1.7, 2.6, alpha);
      }

      const canFramePhone =
        this.phoneAnim > 0.01 &&
        !tr &&
        (!isDriving || this.activeVehicle?.type === 'motorcycle');
      const pEase = canFramePhone ? smoothstep01(0, 1, this.phoneAnim) : 0;
      const effYaw =
        pEase > 0 ? lerpAngleRadians(this.camYaw, this.playerYaw + 0.52, pEase) : this.camYaw;
      const effPitch = pEase > 0 ? THREE.MathUtils.lerp(this.camPitch, 0.14, pEase) : this.camPitch;
      if (pEase > 0) {
        dist = THREE.MathUtils.lerp(dist, isIndoor ? 2.85 : 3.25, pEase);
        height = THREE.MathUtils.lerp(height, isIndoor ? 1.32 : 1.42, pEase);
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
      const desiredLookY = target.y + THREE.MathUtils.lerp(isDriving ? 1.2 : 1.35, 1.36, pEase);
      const desiredLookZ = target.z - Math.sin(effYaw) * lookShift;

      this.camCurrentLook.x = THREE.MathUtils.damp(this.camCurrentLook.x, desiredLookX, 14, dt);
      this.camCurrentLook.y = THREE.MathUtils.damp(this.camCurrentLook.y, desiredLookY, 14, dt);
      this.camCurrentLook.z = THREE.MathUtils.damp(this.camCurrentLook.z, desiredLookZ, 14, dt);
    }

    // Dynamic FOV boost when sprinting or driving fast
    const targetFov = isDriving
      ? 65 + Math.min(16, Math.abs(this.activeVehicle!.speed) * 0.42)
      : this.isRunning
      ? 70
      : 64;
    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 7, dt);
    this.camera.updateProjectionMatrix();

    // Camera Shake decay
    let sx = 0;
    let sy = 0;
    if (this.shakeIntensity > 0.005) {
      sx = (Math.random() - 0.5) * this.shakeIntensity;
      sy = (Math.random() - 0.5) * this.shakeIntensity;
      this.shakeIntensity *= Math.pow(0.03, dt);
    }

    this.camera.position.set(this.camCurrentPos.x + sx, this.camCurrentPos.y + sy, this.camCurrentPos.z);
    this.camera.lookAt(this.camCurrentLook);
  }

  private pushHudState() {
    let nearbyPrompt: HudState['nearbyPrompt'] = null;

    if (this.hidingHouseId && !this.activeVehicle) {
      if (Math.hypot(this.playerPos.x - HOUSE_INTERIOR.exitX, this.playerPos.z - HOUSE_INTERIOR.exitZ) < 1.8) {
        nearbyPrompt = {
          type: 'house',
          houseId: this.hidingHouseId,
          labelCkb: 'چوونە دەرەوە لە خانوو',
          labelEn: 'Exit House',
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
    } else if (!this.activeVehicle && !this.vehicleTransition && !this.hidingHouseId) {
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
                : 'Open Gadget Shop',
          };
          break;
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
                : `کڕینی ${localizedHouse?.nameCkb ?? def?.nameCkb ?? 'خانوو'} ($${def?.price ?? 0})`,
              labelEn: isOwned
                ? `Enter ${localizedHouse?.nameEn ?? def?.nameEn ?? 'Safehouse'} (Hide)`
                : `Buy ${localizedHouse?.nameEn ?? def?.nameEn ?? 'House'} ($${def?.price ?? 0})`,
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

    const closestNpc = !this.activeVehicle && !this.hidingHouseId ? this.findClosestVisibleNpc(4.2) : null;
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
    };

    const pPos = this.activeVehicle ? this.activeVehicle.pos : this.playerPos;
    const waypointDist =
      this.activeMission && this.activeMission.type !== 'policeescape'
        ? Math.round(
            Math.hypot(
              pPos.x - this.activeMission.markerMesh.position.x,
              pPos.z - this.activeMission.markerMesh.position.z
            )
          )
        : null;

    const isNight = this.settings.timeOfDay < 6 || this.settings.timeOfDay > 18.5;

    this.callbacks.onHudUpdate({
      cityId: this.cityId,
      cash: this.cash,
      health: this.health,
      wantedStars: this.wantedStars,
      bustedProgress: this.bustedProgress,
      inVehicle: Boolean(this.activeVehicle),
      vehicleType: this.activeVehicle ? this.activeVehicle.type : null,
      speedKmh: this.activeVehicle ? Math.round(Math.abs(this.activeVehicle.speed) * 3.4) : 0,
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
      npcMarriagesCount: this.npcMarriagesCount,
      activeShayiLabel:
        this.shayiEvent && performance.now() * 0.001 < this.shayiEvent.endTime
          ? { ckb: this.shayiEvent.labelCkb, en: this.shayiEvent.labelEn }
          : null,
      customWaypoint: this.customWaypoint ? { ...this.customWaypoint } : null,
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
      fpsActual: this.fpsActual,
    });
  }

  private findClosestVisibleNpc(maxDist: number): NpcEntity | null {
    let best: NpcEntity | null = null;
    let bestD = maxDist;
    for (const npc of this.npcs) {
      if (npc.insideHouseTimer > 0) continue;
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
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    soundManager.stopEngine();
    soundManager.stopSiren();
    soundManager.stopRain();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}

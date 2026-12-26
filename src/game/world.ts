import * as THREE from 'three';
import { CityTextures } from './textures';
import { CITY_HOUSES, getKurdistanCity, KurdistanCityId, MissionType, ShopType } from './types';

export interface BoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
}

export interface SitSpot {
  x: number;
  y: number;
  z: number;
  yaw: number;
}

export interface ShopTrigger {
  type: ShopType;
  x: number;
  z: number;
  radius: number;
}

export interface HouseTrigger {
  id: string;
  x: number;
  z: number;
  radius: number;
  ringMat: THREE.MeshBasicMaterial;
  signMat: THREE.MeshStandardMaterial;
}

export interface HideSpot {
  x: number;
  z: number;
  radius: number;
  kind: 'bush' | 'alley';
}

export interface MissionTrigger {
  type: MissionType;
  x: number;
  z: number;
  mesh: THREE.Group;
}

export interface StuntRamp {
  x: number;
  z: number;
  yaw: number;
  width: number;
  length: number;
  height: number;
}

export interface CashPickup {
  id: number;
  x: number;
  y: number;
  z: number;
  amount: number;
  mesh: THREE.Group;
  collectedAt: number;
}

export interface SoccerPitch {
  id: number;
  centerX: number;
  centerZ: number;
  halfW: number;
  halfD: number;
}

export const HOUSE_INTERIOR = {
  x: 260,
  y: 0.14,
  z: 0,
  halfW: 6.1,
  halfD: 5.1,
  spawnX: 260,
  spawnZ: 2.8,
  exitX: 260,
  exitZ: 4.7,
};

export const HOSPITAL_INTERIOR = {
  x: 260,
  y: 0.14,
  z: -34,
  halfW: 6.2,
  halfD: 5.0,
};

export interface WorldData {
  cityId: KurdistanCityId;
  worldGroup: THREE.Group;
  colliders: BoxCollider[];
  interiorColliders: BoxCollider[];
  sitSpots: SitSpot[];
  shops: ShopTrigger[];
  houses: HouseTrigger[];
  houseDoors: Array<{ x: number; z: number }>;
  hideSpots: HideSpot[];
  missions: MissionTrigger[];
  ramps: StuntRamp[];
  cashPickups: CashPickup[];
  roadLanes: number[];
  buildingWindowMats: THREE.MeshStandardMaterial[];
  streetLampBulbMat: THREE.MeshStandardMaterial;
  streetLampPoolMat: THREE.MeshBasicMaterial;
  roadMat: THREE.MeshStandardMaterial;
  hoopPos: THREE.Vector3;
  waterMesh: THREE.Mesh;
  citadelPos: { x: number; z: number };
  teahousePos: { x: number; z: number };
  hospitalPos: { x: number; z: number };
  babaGurgurPos: { x: number; z: number };
  babaFlameMesh: THREE.Mesh;
  homeCradleGroup: THREE.Group;
  houseBedBlanket: THREE.Mesh;
  soccerPitches: SoccerPitch[];
  atms: Array<{ x: number; z: number; radius: number }>;
}

const ROAD_CENTERS = [-120, -60, 0, 60, 120];
export const CITY_LIMIT = 155;

export function buildCityWorld(
  scene: THREE.Scene,
  textures: CityTextures,
  enableShadows: boolean,
  cityId: KurdistanCityId = 'kirkuk'
): WorldData {
  const cityDef = getKurdistanCity(cityId);
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);
  const colliders: BoxCollider[] = [];
  const interiorColliders: BoxCollider[] = [];
  const sitSpots: SitSpot[] = [];
  const shops: ShopTrigger[] = [];
  const houses: HouseTrigger[] = [];
  const houseDoors: Array<{ x: number; z: number }> = [];
  const hideSpots: HideSpot[] = [];
  const missions: MissionTrigger[] = [];
  const ramps: StuntRamp[] = [];
  const cashPickups: CashPickup[] = [];
  const buildingWindowMats: THREE.MeshStandardMaterial[] = [];
  const soccerPitches: SoccerPitch[] = [];
  const atms: Array<{ x: number; z: number; radius: number }> = [];

  // 1. Vast Outer Terrain (prevents empty void) + Coastal Sea on +Z side
  const groundGeo = new THREE.PlaneGeometry(820, 820);
  const groundMat = new THREE.MeshStandardMaterial({
    map: textures.grass,
    bumpMap: textures.grassBump,
    bumpScale: 0.16,
    roughness: 0.96,
    metalness: 0.0,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.12;
  ground.receiveShadow = enableShadows;
  worldGroup.add(ground);

  // Shimmering Mediterranean-toned Ocean Coast along South edge (z > 168)
  const waterMat = new THREE.MeshStandardMaterial({
    color: '#0c4a6e',
    bumpMap: textures.waterBump,
    bumpScale: 0.22,
    roughness: 0.14,
    metalness: 0.62,
    envMapIntensity: 1.35,
  });
  const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(820, 260), waterMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.set(0, -0.01, 295);
  worldGroup.add(waterMesh);

  // Natural coastal dune sand strip
  const beachMat = new THREE.MeshStandardMaterial({
    color: '#cfbc99',
    bumpMap: textures.asphaltBump,
    bumpScale: 0.04,
    roughness: 0.95,
  });
  const beach = new THREE.Mesh(new THREE.BoxGeometry(520, 0.08, 22), beachMat);
  beach.position.set(0, 0.0, 158);
  beach.receiveShadow = true;
  worldGroup.add(beach);

  // Natural perimeter rolling hills / Zagros peaks on West, North, East horizon
  const hillHeightMult = cityId === 'slemani' || cityId === 'duhok' || cityId === 'zakho' ? 1.55 : cityId === 'halabja' ? 1.35 : 1.0;
  const hillMat = new THREE.MeshStandardMaterial({
    color: cityDef.hillColor,
    bumpMap: textures.stoneBump,
    bumpScale: 0.18,
    roughness: 0.94,
  });
  const hillRockMat = new THREE.MeshStandardMaterial({
    color: '#5a6470',
    bumpMap: textures.stoneBump,
    bumpScale: 0.24,
    roughness: 0.9,
  });
  const hillPlacements: Array<[number, number, number, number]> = [
    [-210, -210, 48, 22],
    [-110, -230, 55, 28],
    [0, -240, 62, 32],
    [115, -225, 50, 24],
    [350, -205, 56, 26],
    [-235, -90, 52, 26],
    [-240, 30, 58, 28],
    [-225, 130, 44, 20],
    [360, -105, 52, 24],
    [365, 35, 56, 28],
    [350, 140, 42, 18],
  ];
  for (const [hx, hz, rad, baseH] of hillPlacements) {
    const hh = baseH * hillHeightMult;
    const hill = new THREE.Mesh(new THREE.ConeGeometry(rad, hh, 8), hillMat);
    hill.position.set(hx, hh * 0.42, hz);
    hill.rotation.y = hx * 0.1;
    worldGroup.add(hill);
    if (hx < -200 || hx > 300) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rad * 0.22, 0), hillRockMat);
      rock.position.set(hx * 0.9, 2.2, hz * 0.86);
      worldGroup.add(rock);
    }
  }

  // 2. City Asphalt Base Slab & Road Grid with PBR Bump + Roughness Wear Maps
  const roadMat = new THREE.MeshStandardMaterial({
    map: textures.asphalt,
    bumpMap: textures.asphaltBump,
    bumpScale: 0.08,
    roughnessMap: textures.asphaltRough,
    roughness: 0.92,
    metalness: 0.06,
  });
  const cityAsphalt = new THREE.Mesh(new THREE.BoxGeometry(310, 0.06, 310), roadMat);
  cityAsphalt.position.set(0, 0.01, 0);
  cityAsphalt.receiveShadow = enableShadows;
  worldGroup.add(cityAsphalt);

  // Weathered painted road lines along each road
  const lineMat = new THREE.MeshStandardMaterial({
    color: '#d9a416',
    roughness: 0.72,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const whiteLineMat = new THREE.MeshStandardMaterial({
    color: '#e2e8f0',
    roughness: 0.72,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const dashGeo = new THREE.PlaneGeometry(0.32, 3.4);
  const crossGeo = new THREE.PlaneGeometry(0.65, 2.8);
  for (const rc of ROAD_CENTERS) {
    for (let d = -132; d <= 132; d += 8) {
      if (ROAD_CENTERS.some((cross) => Math.abs(d - cross) < 7)) continue;
      const dashZ = new THREE.Mesh(dashGeo, lineMat);
      dashZ.rotation.x = -Math.PI / 2;
      dashZ.position.set(rc, 0.048, d);
      worldGroup.add(dashZ);

      const dashX = new THREE.Mesh(dashGeo, lineMat);
      dashX.rotation.x = -Math.PI / 2;
      dashX.rotation.z = Math.PI / 2;
      dashX.position.set(d, 0.048, rc);
      worldGroup.add(dashX);
    }
    for (const rc2 of ROAD_CENTERS) {
      for (let s = -4.2; s <= 4.2; s += 2.1) {
        const cw1 = new THREE.Mesh(crossGeo, whiteLineMat);
        cw1.rotation.x = -Math.PI / 2;
        cw1.position.set(rc + s, 0.049, rc2 + 6.5);
        worldGroup.add(cw1);

        const cw2 = new THREE.Mesh(crossGeo, whiteLineMat);
        cw2.rotation.x = -Math.PI / 2;
        cw2.rotation.z = Math.PI / 2;
        cw2.position.set(rc + 6.5, 0.049, rc2 + s);
        worldGroup.add(cw2);
      }
    }
  }

  // Sidewalk Block Pads (4x4 city blocks between road centers)
  const blockCenters = [-90, -30, 30, 90];
  const sidewalkMat = new THREE.MeshStandardMaterial({
    map: textures.sidewalk,
    bumpMap: textures.sidewalkBump,
    bumpScale: 0.06,
    roughness: 0.88,
  });

  const addBuildingCollider = (cx: number, cz: number, w: number, d: number, h: number) => {
    colliders.push({
      minX: cx - w * 0.5,
      maxX: cx + w * 0.5,
      minZ: cz - d * 0.5,
      maxZ: cz + d * 0.5,
      height: h,
    });
  };

  // Helper: GTA V Multi-Tier Downtown Skyscraper or Residential Apartment (شوقە)
  const spawnTower = (
    cx: number,
    cz: number,
    w: number,
    d: number,
    h: number,
    accentColor: string,
    kind: 'skyscraper' | 'apartment' = 'skyscraper'
  ) => {
    const group = new THREE.Group();
    group.position.set(cx, 0.14, cz);

    const lobbyH = 3.2;
    const upperH = Math.max(6, h - lobbyH);

    // Ground-floor dark granite/stone podium lobby
    const lobbyMat = new THREE.MeshStandardMaterial({
      color: kind === 'apartment' ? '#475569' : '#1e293b',
      roughness: 0.52,
      metalness: 0.18,
    });
    const lobby = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, lobbyH, d + 0.4), lobbyMat);
    lobby.position.y = lobbyH * 0.5;
    lobby.castShadow = enableShadows;
    lobby.receiveShadow = true;
    group.add(lobby);

    // Glazed Lobby Entrance Vestibule + Illuminated Canopy
    const lobbyGlass = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.46, 2.5, 0.28),
      new THREE.MeshStandardMaterial({
        color: '#0c4a6e',
        emissive: '#fef08a',
        emissiveIntensity: 0.28,
        roughness: 0.12,
        metalness: 0.78,
      })
    );
    lobbyGlass.position.set(0, 1.35, d * 0.5 + 0.16);
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.54, 0.28, 1.6),
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.35, metalness: 0.6 })
    );
    canopy.position.set(0, 2.85, d * 0.5 + 0.85);
    group.add(lobbyGlass, canopy);

    // Main Curtain-Wall or Apartment Travertine Facade
    const winMat = new THREE.MeshStandardMaterial({
      map: kind === 'apartment' ? textures.apartmentFacade : textures.buildingWindows,
      color: kind === 'apartment' ? '#f5f2eb' : accentColor,
      emissive: '#fcd34d',
      emissiveMap: kind === 'apartment' ? textures.apartmentFacade : textures.buildingWindows,
      emissiveIntensity: 0.06,
      roughness: kind === 'apartment' ? 0.52 : 0.24,
      metalness: kind === 'apartment' ? 0.1 : 0.45,
      envMapIntensity: kind === 'apartment' ? 0.9 : 1.32,
    });
    buildingWindowMats.push(winMat);

    const upperBody = new THREE.Mesh(new THREE.BoxGeometry(w, upperH, d), winMat);
    upperBody.position.y = lobbyH + upperH * 0.5;
    upperBody.castShadow = enableShadows;
    upperBody.receiveShadow = true;
    group.add(upperBody);

    // 4 Corner Structural Pilasters + Mid-height Cornice Band for 3D Silhouette Depth
    const pierMat = new THREE.MeshStandardMaterial({
      color: kind === 'apartment' ? '#cbd5e1' : '#334155',
      roughness: 0.6,
      metalness: 0.2,
    });
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(0.65, upperH + 0.4, 0.65), pierMat);
        pier.position.set(sx * (w * 0.5 - 0.15), lobbyH + upperH * 0.5, sz * (d * 0.5 - 0.15));
        group.add(pier);
      }
    }
    const midLedge = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.45, d + 0.5), pierMat);
    midLedge.position.y = lobbyH + 0.2;
    group.add(midLedge);

    // 3D Cantilevered Apartment Balconies with Glass Railings (شوقەکان)
    if (kind === 'apartment') {
      const slabMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.65 });
      const glassRailMat = new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        transparent: true,
        opacity: 0.48,
        roughness: 0.15,
        metalness: 0.4,
      });
      const railTopMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.6, roughness: 0.3 });
      const balcW = Math.min(4.8, w * 0.38);

      for (let by = lobbyH + 2.4; by < h - 1.5; by += 3.8) {
        for (const side of [-1, 1]) {
          for (const offsetSide of [-1, 1]) {
            const bxOff = offsetSide * (w * 0.24);
            const bzOff = side * (d * 0.5 + 0.58);
            const slab = new THREE.Mesh(new THREE.BoxGeometry(balcW, 0.2, 1.2), slabMat);
            slab.position.set(bxOff, by, bzOff);
            const rail = new THREE.Mesh(new THREE.BoxGeometry(balcW, 0.85, 0.08), glassRailMat);
            rail.position.set(bxOff, by + 0.48, bzOff + side * 0.55);
            const railTop = new THREE.Mesh(new THREE.BoxGeometry(balcW + 0.06, 0.08, 0.12), railTopMat);
            railTop.position.set(bxOff, by + 0.92, bzOff + side * 0.55);
            group.add(slab, rail, railTop);
          }
        }
      }
    }

    // Parapet Perimeter & Detailed Rooftop Mechanical Core + HVAC + Antenna
    const roofRim = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.6, 0.75, d + 0.6),
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.68 })
    );
    roofRim.position.y = h + 0.35;
    group.add(roofRim);

    const penthouse = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.52, 2.3, d * 0.52),
      new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.48, metalness: 0.15 })
    );
    penthouse.position.y = h + 1.55;
    group.add(penthouse);

    const hvac = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 1.1, 1.8),
      new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.5, metalness: 0.4 })
    );
    hvac.position.set(w * 0.22, h + 1.1, -d * 0.2);
    group.add(hvac);

    if (kind === 'skyscraper') {
      const spire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.22, 6.2, 8),
        new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.75, roughness: 0.3 })
      );
      spire.position.y = h + 5.6;
      const beacon = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 8, 8),
        new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 1.8 })
      );
      beacon.position.y = h + 8.75;
      group.add(spire, beacon);
    }

    worldGroup.add(group);
    addBuildingCollider(cx, cz, w + 0.5, d + 0.5, h + 2.0);
  };

  // Helper: GTA V Vinewood / Modern Kurdish Villa House with Garage Bay, Portico & Recessed Windows
  const spawnHouse = (cx: number, cz: number, wallColor: string, roofColor: string, yaw = 0) => {
    const g = new THREE.Group();
    g.position.set(cx, 0.14, cz);
    g.rotation.y = yaw;

    const wallMat = new THREE.MeshStandardMaterial({
      map: textures.houseWall,
      bumpMap: textures.stoneBump,
      bumpScale: 0.06,
      color: wallColor,
      roughness: 0.82,
    });
    const stoneMat = new THREE.MeshStandardMaterial({
      color: '#8f96a0',
      bumpMap: textures.stoneBump,
      bumpScale: 0.08,
      roughness: 0.9,
    });
    const trimMat = new THREE.MeshStandardMaterial({ color: '#f1ede6', roughness: 0.5 });
    const frameMat = new THREE.MeshStandardMaterial({ color: '#1b222e', roughness: 0.32, metalness: 0.42 });
    const roofMat = new THREE.MeshStandardMaterial({
      map: textures.roofTile,
      bumpMap: textures.stoneBump,
      bumpScale: 0.08,
      color: roofColor,
      roughness: 0.68,
    });

    // 1. Stone Foundation Plinth
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.42, 8.6), stoneMat);
    plinth.position.y = 0.21;
    plinth.receiveShadow = true;
    g.add(plinth);

    // 2. Main Living Wing (Left) + Attached Garage Wing (Right)
    const body = new THREE.Mesh(new THREE.BoxGeometry(7.0, 4.9, 7.8), wallMat);
    body.position.set(-1.6, 2.85, 0);
    body.castShadow = enableShadows;
    body.receiveShadow = true;
    g.add(body);

    const garageWing = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.6, 6.6), wallMat);
    garageWing.position.set(3.4, 2.2, -0.35);
    garageWing.castShadow = enableShadows;
    garageWing.receiveShadow = true;
    g.add(garageWing);

    // Sectional Paneled Garage Door + Driveway Apron
    const garageDoor = new THREE.Mesh(
      new THREE.BoxGeometry(2.7, 2.55, 0.16),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.42, metalness: 0.15 })
    );
    garageDoor.position.set(3.4, 1.5, 2.98);
    g.add(garageDoor);
    for (let rib = 0.7; rib <= 2.3; rib += 0.52) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.06, 0.2), frameMat);
      slat.position.set(3.4, rib, 2.99);
      g.add(slat);
    }
    const driveway = new THREE.Mesh(
      new THREE.BoxGeometry(3.1, 0.06, 2.4),
      new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.88 })
    );
    driveway.position.set(3.4, 0.03, 4.15);
    g.add(driveway);

    // 3. Layered Overhanging Roofs with White Fascia Trim
    const mainRoof = new THREE.Mesh(new THREE.ConeGeometry(6.3, 3.2, 4), roofMat);
    mainRoof.position.set(-1.6, 6.85, 0);
    mainRoof.rotation.y = Math.PI / 4;
    mainRoof.castShadow = enableShadows;
    const roofEave = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.22, 8.3), trimMat);
    roofEave.position.set(-1.6, 5.3, 0);

    const garageRoof = new THREE.Mesh(new THREE.ConeGeometry(3.5, 1.7, 4), roofMat);
    garageRoof.position.set(3.4, 4.85, -0.35);
    garageRoof.rotation.y = Math.PI / 4;
    const garageEave = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.2, 7.0), trimMat);
    garageEave.position.set(3.4, 4.0, -0.35);
    g.add(mainRoof, roofEave, garageRoof, garageEave);

    // 4. Front Portico Entry Porch, Twin Columns & Warm Porch Lamp
    const porchStep = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.34, 1.7), stoneMat);
    porchStep.position.set(-1.6, 0.17, 4.55);
    const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.26, 1.85), trimMat);
    porticoRoof.position.set(-1.6, 3.45, 4.6);
    for (const px of [-3.05, -0.15]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 3.1, 10), trimMat);
      col.position.set(px, 1.85, 5.2);
      g.add(col);
    }
    const porchGlow = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.14, 0.25),
      new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#fde047', emissiveIntensity: 1.4 })
    );
    porchGlow.position.set(-1.6, 3.25, 4.1);
    g.add(porchStep, porticoRoof, porchGlow);

    // Hardwood Door with Trim Frame & Brass Handle
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.8, 0.22), trimMat);
    doorFrame.position.set(-1.6, 1.72, 3.92);
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 2.55, 0.26),
      new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.6 })
    );
    door.position.set(-1.6, 1.62, 3.95);
    const handle = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 6, 6),
      new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.85, roughness: 0.2 })
    );
    handle.position.set(-1.08, 1.55, 4.12);
    g.add(doorFrame, door, handle);

    // 5. Recessed 3D Framed Windows with Sills & Mullions (Front + Sides)
    const winMat = new THREE.MeshStandardMaterial({
      color: '#bae6fd',
      emissive: '#fef08a',
      emissiveIntensity: 0.16,
      roughness: 0.18,
      metalness: 0.35,
    });
    buildingWindowMats.push(winMat);

    const addWindow = (wx: number, wy: number, wz: number, rotY = 0) => {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      wg.rotation.y = rotY;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.5, 0.18), frameMat);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.28, 0.21), winMat);
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.28, 0.23), trimMat);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.16, 0.34), stoneMat);
      sill.position.y = -0.8;
      wg.add(frame, glass, mullion, sill);
      g.add(wg);
    };

    addWindow(-3.7, 2.8, 3.95, 0);
    addWindow(0.35, 2.8, 3.95, 0);
    addWindow(-5.12, 2.8, -1.2, -Math.PI / 2);
    addWindow(-5.12, 2.8, 1.6, -Math.PI / 2);
    addWindow(-1.6, 2.8, -3.95, Math.PI);

    // Stone Chimney with Cap
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.5, 0.95), stoneMat);
    chimney.position.set(-3.8, 6.8, -1.8);
    const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, 1.15), frameMat);
    chimneyCap.position.set(-3.8, 8.1, -1.8);
    g.add(chimney, chimneyCap);

    worldGroup.add(g);
    addBuildingCollider(cx, cz, 10.6, 8.4, 8.5);
    houseDoors.push({
      x: cx + Math.sin(yaw) * 5.6,
      z: cz + Math.cos(yaw) * 5.6,
    });
  };

  // Helper: Shop Building with Glowing Canopy & Trigger Pad
  const spawnShop = (
    cx: number,
    cz: number,
    shopType: ShopType,
    color: string,
    signColor: string,
    doorOffsetZ: number
  ) => {
    const g = new THREE.Group();
    g.position.set(cx, 0.14, cz);

    const bodyW = shopType === 'police_station' ? 13.5 : shopType === 'bank' ? 12.6 : 11;
    const bodyH = shopType === 'police_station' ? 6.8 : shopType === 'bank' ? 7.2 : 6.4;
    const bodyD = shopType === 'police_station' ? 10.4 : shopType === 'bank' ? 10.0 : 10;
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW, bodyH, bodyD),
      new THREE.MeshStandardMaterial({
        color,
        roughness: shopType === 'salon' ? 0.38 : shopType === 'bank' ? 0.42 : 0.65,
      })
    );
    body.position.y = bodyH * 0.5;
    body.castShadow = enableShadows;
    body.receiveShadow = true;
    g.add(body);

    const signDir = doorOffsetZ > 0 ? 1 : -1;
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW - 1.2, 0.6, 2.4),
      new THREE.MeshStandardMaterial({ color: signColor, roughness: 0.38 })
    );
    awning.position.set(0, 4.2, signDir * (bodyD * 0.5 + 1.0));
    g.add(awning);

    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 1.5, 0.5),
      new THREE.MeshStandardMaterial({
        color: signColor,
        emissive: signColor,
        emissiveIntensity: 0.52,
        roughness: 0.25,
      })
    );
    signBoard.position.set(0, bodyH - 0.3, signDir * (bodyD * 0.5 + 0.2));
    g.add(signBoard);

    const glassFront = new THREE.Mesh(
      new THREE.BoxGeometry(7.6, 3.2, 0.25),
      new THREE.MeshStandardMaterial({
        color: shopType === 'salon' ? '#fdf2f8' : '#0f172a',
        emissive: shopType === 'salon' ? '#f472b6' : '#38bdf8',
        emissiveIntensity: shopType === 'salon' ? 0.18 : 0.08,
        roughness: 0.1,
        metalness: 0.78,
      })
    );
    glassFront.position.set(0, 1.8, signDir * (bodyD * 0.5 + 0.05));
    g.add(glassFront);

    if (shopType === 'barber') {
      // Classic Red-White-Blue Barbershop Pole outside the entrance!
      for (const sideX of [-4.6, 4.6]) {
        const poleCap = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.24, 2.2, 12),
          new THREE.MeshStandardMaterial({ color: '#f8fafc', emissive: '#e2e8f0', emissiveIntensity: 0.25 })
        );
        poleCap.position.set(sideX, 2.1, signDir * 5.35);
        const redStripe = new THREE.Mesh(
          new THREE.CylinderGeometry(0.26, 0.26, 0.55, 12),
          new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 0.45 })
        );
        redStripe.position.set(sideX, 2.6, signDir * 5.35);
        const blueStripe = new THREE.Mesh(
          new THREE.CylinderGeometry(0.26, 0.26, 0.55, 12),
          new THREE.MeshStandardMaterial({ color: '#2563eb', emissive: '#3b82f6', emissiveIntensity: 0.45 })
        );
        blueStripe.position.set(sideX, 1.6, signDir * 5.35);
        g.add(poleCap, redStripe, blueStripe);
      }
    } else if (shopType === 'salon') {
      // Glamorous Gold Vanity Mirror Arch + Twin Pink Flower Columns
      const goldMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.85, roughness: 0.22 });
      const crownRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.14, 8, 22), goldMat);
      crownRing.position.set(0, bodyH + 1.15, signDir * 3.8);
      const heartGem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.45, 0),
        new THREE.MeshStandardMaterial({ color: '#f43f5e', emissive: '#ec4899', emissiveIntensity: 0.9 })
      );
      heartGem.position.set(0, bodyH + 1.15, signDir * 3.8);
      g.add(crownRing, heartGem);
      for (const sideX of [-4.6, 4.6]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 3.8, 10), goldMat);
        col.position.set(sideX, 1.9, signDir * 5.4);
        const globe = new THREE.Mesh(
          new THREE.SphereGeometry(0.32, 10, 10),
          new THREE.MeshStandardMaterial({ color: '#fbcfe8', emissive: '#f472b6', emissiveIntensity: 0.9 })
        );
        globe.position.set(sideX, 3.95, signDir * 5.4);
        g.add(col, globe);
      }
    } else if (shopType === 'police_station') {
      // Police Precinct: Twin Flashing Rooftop Siren Domes + Shield Badge + Columns
      const pillarMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.45 });
      for (const sideX of [-5.2, 5.2]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.35, 4.2, 10), pillarMat);
        col.position.set(sideX, 2.1, signDir * (bodyD * 0.5 + 0.9));
        g.add(col);
      }
      const badge = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.85, 0),
        new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#f59e0b', emissiveIntensity: 0.45, metalness: 0.85 })
      );
      badge.scale.set(1, 1.25, 0.35);
      badge.position.set(0, bodyH + 1.35, signDir * 4.5);
      const redBeacon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.52, 0.65, 12),
        new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 1.5 })
      );
      redBeacon.position.set(-2.6, bodyH + 0.35, signDir * 3.6);
      const blueBeacon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.52, 0.65, 12),
        new THREE.MeshStandardMaterial({ color: '#3b82f6', emissive: '#3b82f6', emissiveIntensity: 1.5 })
      );
      blueBeacon.position.set(2.6, bodyH + 0.35, signDir * 3.6);
      g.add(badge, redBeacon, blueBeacon);
    } else if (shopType === 'bank') {
      // Grand Kurdistan Central Bank: 4 Marble Columns, Golden Roof Pediment & Glowing Diamond Vault Emblem
      const marbleMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.32 });
      const goldMat = new THREE.MeshStandardMaterial({
        color: '#fbbf24',
        emissive: '#d97706',
        emissiveIntensity: 0.32,
        metalness: 0.82,
        roughness: 0.22,
      });
      const emeraldMat = new THREE.MeshStandardMaterial({
        color: '#10b981',
        emissive: '#059669',
        emissiveIntensity: 0.85,
        roughness: 0.2,
      });
      for (const colX of [-4.8, -1.7, 1.7, 4.8]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, bodyH - 1.1, 12), marbleMat);
        col.position.set(colX, (bodyH - 1.1) * 0.5, signDir * (bodyD * 0.5 + 0.95));
        const base = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.36, 1.05), goldMat);
        base.position.set(colX, 0.18, signDir * (bodyD * 0.5 + 0.95));
        g.add(col, base);
      }
      const frieze = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.9, 0.65, 2.2), marbleMat);
      frieze.position.set(0, bodyH - 0.85, signDir * (bodyD * 0.5 + 0.6));
      const pediment = new THREE.Mesh(new THREE.ConeGeometry(4.2, 2.1, 4), goldMat);
      pediment.rotation.y = Math.PI * 0.25;
      pediment.scale.set(1.55, 1, 0.55);
      pediment.position.set(0, bodyH + 1.0, signDir * (bodyD * 0.5 - 0.2));
      const vaultGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.72, 0), emeraldMat);
      vaultGem.position.set(0, bodyH + 1.35, signDir * (bodyD * 0.5 + 0.9));
      const steps = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 1.6, 0.26, 2.2), marbleMat);
      steps.position.set(0, 0.13, signDir * (bodyD * 0.5 + 1.35));
      g.add(frieze, pediment, vaultGem, steps);
    }

    worldGroup.add(g);
    addBuildingCollider(cx, cz, bodyW + 0.3, bodyD + 0.3, bodyH + 0.8);

    // Interactive Glowing Trigger Ring outside shop door
    const trigX = cx;
    const trigZ = cz + signDir * (bodyD * 0.5 + 3.2);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.5, 2.1, 24),
      new THREE.MeshBasicMaterial({ color: signColor, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(trigX, 0.19, trigZ);
    worldGroup.add(ring);

    shops.push({ type: shopType, x: trigX, z: trigZ, radius: 3.0 });
  };

  // Helper: Park Bench (Sit-able!)
  const spawnBench = (x: number, z: number, yaw: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0.14, z);
    g.rotation.y = yaw;
    const woodMat = new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.7 });
    const metalMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.4, metalness: 0.7 });

    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 0.72), woodMat);
    seat.position.y = 0.55;
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.65, 0.14), woodMat);
    back.position.set(0, 0.96, -0.3);
    back.rotation.x = -0.15;
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.55, 0.66), metalMat);
    legL.position.set(-1.05, 0.275, 0);
    const legR = legL.clone();
    legR.position.x = 1.05;
    g.add(seat, back, legL, legR);
    worldGroup.add(g);
    sitSpots.push({ x, y: 0.58, z, yaw });
  };

  let hoopPos = new THREE.Vector3(38, 3.4, -30);

  // Build each of the 16 city blocks
  for (const bx of blockCenters) {
    for (const bz of blockCenters) {
      const isPark = bx === 30 && bz === -30;
      const isDowntown = Math.abs(bx) === 30 && Math.abs(bz) === 30 && !isPark;
      const isResidential = bx <= -30 && bz >= -30;
      const isSportsOrDocks = bx >= 30 && bz >= 30;

      // Block Sidewalk Base
      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(44, 0.14, 44),
        isPark ? new THREE.MeshStandardMaterial({ map: textures.grass, roughness: 0.9 }) : sidewalkMat
      );
      pad.position.set(bx, 0.07, bz);
      pad.receiveShadow = enableShadows;
      worldGroup.add(pad);

      if (isPark) {
        // Central Park: Fountain, Benches, Basketball Court!
        const fountainBase = new THREE.Mesh(
          new THREE.CylinderGeometry(4.2, 4.6, 0.7, 16),
          new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.5 })
        );
        fountainBase.position.set(bx - 10, 0.49, bz);
        fountainBase.castShadow = enableShadows;
        const fountainWater = new THREE.Mesh(
          new THREE.CylinderGeometry(3.6, 3.6, 0.2, 16),
          waterMat
        );
        fountainWater.position.set(bx - 10, 0.76, bz);
        const fountainPillar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.7, 1.1, 2.6, 12),
          new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.4 })
        );
        fountainPillar.position.set(bx - 10, 1.7, bz);
        worldGroup.add(fountainBase, fountainWater, fountainPillar);
        addBuildingCollider(bx - 10, bz, 8.6, 8.6, 3.0);

        // Sit-able Park Benches
        spawnBench(bx - 10, bz + 7, 0);
        spawnBench(bx - 10, bz - 7, Math.PI);
        spawnBench(bx - 2, bz + 12, Math.PI / 2);

        // Basketball Court
        const court = new THREE.Mesh(
          new THREE.PlaneGeometry(18, 22),
          new THREE.MeshStandardMaterial({ map: textures.court, roughness: 0.75 })
        );
        court.rotation.x = -Math.PI / 2;
        court.position.set(bx + 9, 0.15, bz);
        court.receiveShadow = enableShadows;
        worldGroup.add(court);

        // Basketball Hoop
        const hoopG = new THREE.Group();
        hoopG.position.set(bx + 9, 0.14, bz - 9.5);
        const pole = new THREE.Mesh(
          new THREE.CylinderGeometry(0.16, 0.2, 4.1, 10),
          new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.7, roughness: 0.3 })
        );
        pole.position.y = 2.05;
        const board = new THREE.Mesh(
          new THREE.BoxGeometry(2.4, 1.6, 0.14),
          new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.2 })
        );
        board.position.set(0, 3.8, 0.45);
        const rim = new THREE.Mesh(
          new THREE.TorusGeometry(0.45, 0.05, 8, 16),
          new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.35 })
        );
        rim.rotation.x = Math.PI / 2;
        rim.position.set(0, 3.35, 0.95);
        hoopG.add(pole, board, rim);
        worldGroup.add(hoopG);
        hoopPos = new THREE.Vector3(bx + 9, 3.49, bz - 8.55);
      } else if (bx === -30 && bz === -30) {
        // Downtown West: Auto Garage + Kirkuk Chaikhana (Teahouse) + Tower
        spawnShop(bx + 10, bz + 10, 'garage', '#1e293b', '#06b6d4', 1);
        spawnTower(bx - 10, bz - 10, 14, 14, 24, '#d97706');
        spawnBench(bx + 10, bz - 12, 0);
      } else if (bx === -30 && bz === 30) {
        // Downtown South-West: Gadget Shop + Kurdish Tailor Clothes Shop + Barbershop
        spawnShop(bx + 10, bz - 10, 'gadgets', '#312e81', '#a855f7', -1);
        spawnShop(bx - 10, bz - 10, 'clothes', '#be185d', '#f472b6', -1);
        spawnShop(bx - 10, bz + 10, 'barber', '#0f172a', '#38bdf8', 1);
        spawnTower(bx + 8, bz + 10, 13, 12, 18, '#f59e0b');
      } else if (bx === 30 && bz === 30) {
        // Downtown South-East: Towers, Gun Shop & Kurdistan Central Bank!
        spawnTower(bx - 10, bz - 10, 15, 14, 30, '#f59e0b');
        spawnTower(bx + 10, bz + 8, 14, 14, 22, '#f43f5e');
        spawnShop(bx + 10, bz - 10, 'weapons', '#1e293b', '#ef4444', -1);
        spawnShop(bx - 10, bz + 10, 'bank', '#064e3b', '#fbbf24', 1);
      } else if (bx === 30 && bz === -90) {
        // City Primary Kurdistan Landmark at (30, -90)
        const citGroup = new THREE.Group();
        citGroup.position.set(bx, 0.14, bz);
        const stoneMat = new THREE.MeshStandardMaterial({
          map: textures.citadelStone,
          bumpMap: textures.stoneBump,
          bumpScale: 0.12,
          color: cityId === 'erbil' ? '#f5d0a9' : cityId === 'duhok' || cityId === 'zakho' ? '#cbd5e1' : cityId === 'halabja' ? '#f8fafc' : '#f5efe6',
          roughness: 0.88,
        });
        const darkStoneMat = new THREE.MeshStandardMaterial({
          color: cityId === 'erbil' ? '#9a3412' : cityId === 'duhok' || cityId === 'zakho' ? '#475569' : cityId === 'halabja' ? '#0f766e' : '#92400e',
          roughness: 0.9,
        });

        if (cityId === 'halabja') {
          // Halabja Memorial Dome & White Pillars
          const plinth = new THREE.Mesh(new THREE.CylinderGeometry(16, 17, 2.0, 24), darkStoneMat);
          plinth.position.y = 1.0;
          const whiteMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 });
          const dome = new THREE.Mesh(
            new THREE.SphereGeometry(8.5, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
            new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.25, metalness: 0.35 })
          );
          dome.position.y = 2.0;
          citGroup.add(plinth, dome);
          for (let a = 0; a < 8; a++) {
            const ang = (a / 8) * Math.PI * 2;
            const col = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.75, 11.5, 10), whiteMat);
            col.position.set(Math.cos(ang) * 12.2, 7.6, Math.sin(ang) * 12.2);
            citGroup.add(col);
          }
        } else if (cityId === 'slemani') {
          // Goyzha Mountain Peak + Illuminated Observation Spire
          const mountain = new THREE.Mesh(new THREE.ConeGeometry(18, 16, 8), new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.9 }));
          mountain.position.y = 8;
          const spireBase = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.0, 6.5, 12), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 }));
          spireBase.position.y = 15.5;
          const spireRing = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.55, 8, 20), new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 0.7 }));
          spireRing.rotation.x = Math.PI / 2;
          spireRing.position.y = 18.2;
          citGroup.add(mountain, spireBase, spireRing);
        } else {
          // Citadel Fort (Kirkuk, Erbil, or Duhok Zawa Fortress)
          const mound = new THREE.Mesh(new THREE.BoxGeometry(36, cityId === 'erbil' ? 4.0 : 2.2, 36), darkStoneMat);
          mound.position.y = cityId === 'erbil' ? 2.0 : 1.1;
          mound.receiveShadow = enableShadows;
          citGroup.add(mound);

          const wallH = cityId === 'erbil' ? 8.8 : 7.5;
          const fortWalls = new THREE.Mesh(
            cityId === 'erbil' ? new THREE.CylinderGeometry(15.5, 16.5, wallH, 16) : new THREE.BoxGeometry(28, wallH, 28),
            stoneMat
          );
          fortWalls.position.y = (cityId === 'erbil' ? 4.0 : 2.2) + wallH * 0.5;
          fortWalls.castShadow = enableShadows;
          fortWalls.receiveShadow = true;
          citGroup.add(fortWalls);

          for (const [tx, tz] of [
            [-13.5, -13.5],
            [13.5, -13.5],
            [-13.5, 13.5],
            [13.5, 13.5],
          ]) {
            const bastion = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.0, 10.5, 12), stoneMat);
            bastion.position.set(tx, 7.2, tz);
            bastion.castShadow = enableShadows;
            const cap = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.9, 12), darkStoneMat);
            cap.position.set(tx, 12.6, tz);
            citGroup.add(bastion, cap);
          }

          const gateArch = new THREE.Mesh(
            new THREE.BoxGeometry(6.2, 5.2, 1.2),
            new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.8 })
          );
          gateArch.position.set(0, 4.8, 14.1);
          citGroup.add(gateArch);

          const dome = new THREE.Mesh(
            new THREE.SphereGeometry(3.8, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
            new THREE.MeshStandardMaterial({ color: '#fbbf24', roughness: 0.45, metalness: 0.3 })
          );
          dome.position.set(0, 9.7, 0);
          citGroup.add(dome);
        }

        // Kurdish Flagpole atop every city landmark
        const poleY = cityId === 'slemani' ? 22.5 : 15.2;
        const pole = new THREE.Mesh(
          new THREE.CylinderGeometry(0.12, 0.16, 11, 8),
          new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.6, roughness: 0.3 })
        );
        pole.position.set(0, poleY, 6);
        const flagRed = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.75, 0.12), new THREE.MeshStandardMaterial({ color: '#dc2626' }));
        flagRed.position.set(2.1, poleY + 4.9, 6);
        const flagWhite = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.75, 0.12), new THREE.MeshStandardMaterial({ color: '#ffffff' }));
        flagWhite.position.set(2.1, poleY + 4.15, 6);
        const flagGreen = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.75, 0.12), new THREE.MeshStandardMaterial({ color: '#16a34a' }));
        flagGreen.position.set(2.1, poleY + 3.4, 6);
        const flagSun = new THREE.Mesh(
          new THREE.CylinderGeometry(0.36, 0.36, 0.16, 12),
          new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#facc15', emissiveIntensity: 0.4 })
        );
        flagSun.rotation.x = Math.PI / 2;
        flagSun.position.set(2.1, poleY + 4.15, 6);
        citGroup.add(pole, flagRed, flagWhite, flagGreen, flagSun);

        worldGroup.add(citGroup);
        addBuildingCollider(bx, bz, 34, 34, 14);
      } else if (bx === -30 && bz === -90) {
        // Civic North Block: Police Station (بنکەی پۆلیس) + Girls Beauty & Makeup Salon (ساڵۆنی کچان)
        spawnShop(bx - 10, bz + 10, 'salon', '#fdf2f8', '#ec4899', 1);
        spawnShop(bx + 10, bz + 10, 'police_station', '#1e293b', '#3b82f6', 1);
        spawnTower(bx, bz - 11, 22, 12, 22, '#64748b', 'apartment');
        spawnBench(bx - 10, bz - 1, 0);
      } else if (isDowntown) {
        spawnTower(bx, bz, 16, 16, 28, cityDef.accentHex, 'skyscraper');
      } else if (bx === -90 && bz === -30) {
        // West Residential Apartment Complex + Buyable Shorja Homes (placed via CITY_HOUSES)
        spawnTower(bx - 9, bz + 10, 14, 12, 20, '#e2e8f0', 'apartment');
        spawnTower(bx + 10, bz + 10, 14, 12, 22, '#cbd5e1', 'apartment');
      } else if (bx === 90 && bz === -30) {
        // East Park Quarter + Buyable Iskan Villas (placed via CITY_HOUSES)
        spawnTower(bx + 13, bz, 12, 18, 21, '#34d399', 'apartment');
      } else if (isResidential || (bx === -90 && bz === -90) || (bx === -30 && bz === 90) || (bx === 90 && bz === -90)) {
        // Houses on these blocks are built dynamically from CITY_HOUSES (25 buyable homes!)
      } else if (isSportsOrDocks) {
        // City Secondary Landmark at (90, 30)!
        if (bx === 90 && bz === 30) {
          const bgGroup = new THREE.Group();
          bgGroup.position.set(bx, 0.14, bz);
          if (cityId === 'erbil') {
            const base = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 5.2, 5, 8), new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.85 }));
            base.position.y = 2.5;
            const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.8, 22, 8), new THREE.MeshStandardMaterial({ map: textures.citadelStone, color: '#fed7aa', roughness: 0.8 }));
            shaft.position.y = 14;
            bgGroup.add(base, shaft);
          } else if (cityId === 'slemani') {
            const wheelMat = new THREE.MeshStandardMaterial({ color: '#0ea5e9', emissive: '#0284c7', emissiveIntensity: 0.4, metalness: 0.5 });
            const rim = new THREE.Mesh(new THREE.TorusGeometry(8.5, 0.45, 8, 24), wheelMat);
            rim.position.set(0, 11.5, 0);
            const legL = new THREE.Mesh(new THREE.BoxGeometry(0.7, 13, 0.7), new THREE.MeshStandardMaterial({ color: '#e2e8f0' }));
            legL.position.set(-4, 6, 0);
            legL.rotation.z = -0.28;
            const legR = legL.clone();
            legR.position.x = 4;
            legR.rotation.z = 0.28;
            bgGroup.add(rim, legL, legR);
          } else if (cityId === 'duhok') {
            const damWall = new THREE.Mesh(new THREE.BoxGeometry(24, 9.5, 4.2), new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.85 }));
            damWall.position.set(0, 4.75, 4);
            const basin = new THREE.Mesh(new THREE.BoxGeometry(24, 2.8, 16), new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.15, metalness: 0.4 }));
            basin.position.set(0, 1.4, -6);
            bgGroup.add(damWall, basin);
          } else if (cityId === 'zakho') {
            // Historic Delal Stone Bridge over Khabur River
            const stoneBridgeMat = new THREE.MeshStandardMaterial({
              map: textures.citadelStone,
              bumpMap: textures.stoneBump,
              bumpScale: 0.12,
              color: '#d9c6a3',
              roughness: 0.88,
            });
            const khabur = new THREE.Mesh(new THREE.BoxGeometry(28, 0.7, 16), new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.16, metalness: 0.55 }));
            khabur.position.set(0, 0.35, 0);
            const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(24, 1.6, 4.6), stoneBridgeMat);
            bridgeDeck.position.set(0, 6.2, 0);
            const bridgeArch = new THREE.Mesh(new THREE.TorusGeometry(5.6, 1.35, 10, 20, Math.PI), stoneBridgeMat);
            bridgeArch.position.set(0, 0.7, 0);
            const pierL = new THREE.Mesh(new THREE.BoxGeometry(5.6, 6.2, 4.8), stoneBridgeMat);
            pierL.position.set(-8.6, 3.1, 0);
            const pierR = pierL.clone();
            pierR.position.x = 8.6;
            bgGroup.add(khabur, bridgeDeck, bridgeArch, pierL, pierR);
          } else if (cityId === 'halabja') {
            const fountain = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6.2, 1.4, 16), new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.6 }));
            fountain.position.y = 0.7;
            const waterPool = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 1.5, 16), new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.2 }));
            waterPool.position.y = 0.75;
            bgGroup.add(fountain, waterPool);
            const fruitMat = new THREE.MeshStandardMaterial({ color: '#e11d48', roughness: 0.4 });
            for (const [px, pz] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) {
              const fruit = new THREE.Mesh(new THREE.SphereGeometry(1.1, 8, 8), fruitMat);
              fruit.position.set(px, 3.2, pz);
              const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 2.6, 6), new THREE.MeshStandardMaterial({ color: '#78350f' }));
              trunk.position.set(px, 1.3, pz);
              bgGroup.add(trunk, fruit);
            }
          } else {
            const crater = new THREE.Mesh(
              new THREE.CylinderGeometry(7.5, 9.5, 1.4, 12),
              new THREE.MeshStandardMaterial({ color: '#57534e', roughness: 0.9 })
            );
            crater.position.y = 0.7;
            const derrick = new THREE.Mesh(
              new THREE.CylinderGeometry(0.6, 2.2, 13, 4),
              new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.65, roughness: 0.4 })
            );
            derrick.position.set(-8, 6.5, -8);
            bgGroup.add(crater, derrick);
          }
          worldGroup.add(bgGroup);
          addBuildingCollider(bx, bz, 14, 14, 3);
        } else if (bx === 30 && bz === 90) {
          // Kurdistan Central Emergency Hospital (نەخۆشخانەی فریاکەوتنی ناوەندی)
          const hg = new THREE.Group();
          hg.position.set(bx, 0.14, bz + 4);

          const hWallMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.42 });
          const hTrimMat = new THREE.MeshStandardMaterial({ color: '#0d9488', roughness: 0.35 });
          const hGlassMat = new THREE.MeshStandardMaterial({
            color: '#7dd3fc',
            emissive: '#0284c7',
            emissiveIntensity: 0.25,
            roughness: 0.18,
            metalness: 0.35,
          });
          buildingWindowMats.push(hGlassMat);
          const redCrossMat = new THREE.MeshStandardMaterial({
            color: '#dc2626',
            emissive: '#ef4444',
            emissiveIntensity: 0.85,
            roughness: 0.25,
          });

          const mainWing = new THREE.Mesh(new THREE.BoxGeometry(22, 9.6, 13.5), hWallMat);
          mainWing.position.y = 4.8;
          mainWing.castShadow = enableShadows;
          mainWing.receiveShadow = true;

          const topParapet = new THREE.Mesh(new THREE.BoxGeometry(22.6, 0.55, 14.1), hTrimMat);
          topParapet.position.y = 9.85;

          const canopy = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.5, 5.2), hWallMat);
          canopy.position.set(0, 3.6, -9.2);
          canopy.castShadow = enableShadows;
          for (const px of [-4.6, 4.6]) {
            const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.6, 10), hTrimMat);
            pillar.position.set(px, 1.8, -11.3);
            hg.add(pillar);
          }

          // Emergency glass windows across front & sides
          const frontWin = new THREE.Mesh(new THREE.BoxGeometry(18.5, 4.6, 0.2), hGlassMat);
          frontWin.position.set(0, 6.4, -6.72);
          const autoDoors = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.9, 0.22), hGlassMat);
          autoDoors.position.set(0, 1.45, -6.72);

          // Glowing 3D Red Crosses on facade & canopy
          const crossH = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.85, 0.35), redCrossMat);
          crossH.position.set(0, 7.6, -6.92);
          const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.85, 3.2, 0.35), redCrossMat);
          crossV.position.set(0, 7.6, -6.92);

          const emPad = new THREE.Mesh(
            new THREE.PlaneGeometry(8.5, 5.5),
            new THREE.MeshBasicMaterial({ color: '#334155', side: THREE.DoubleSide })
          );
          emPad.rotation.x = -Math.PI / 2;
          emPad.position.set(0, 0.04, -14.2);

          const emRing = new THREE.Mesh(
            new THREE.RingGeometry(2.1, 2.55, 28),
            new THREE.MeshBasicMaterial({ color: '#ef4444', side: THREE.DoubleSide })
          );
          emRing.rotation.x = -Math.PI / 2;
          emRing.position.set(0, 0.06, -15.5);

          hg.add(
            mainWing,
            topParapet,
            canopy,
            frontWin,
            autoDoors,
            crossH,
            crossV,
            emPad,
            emRing
          );
          worldGroup.add(hg);
          addBuildingCollider(bx, bz + 4, 22.4, 14.0, 10.4);
        } else {
          spawnTower(bx - 10, bz - 10, 14, 13, 18, '#94a3b8', 'apartment');
          const cColors = ['#ef4444', '#2563eb', '#eab308'];
          cColors.forEach((cc, idx) => {
            const cont = new THREE.Mesh(
              new THREE.BoxGeometry(8, 3.2, 3.2),
              new THREE.MeshStandardMaterial({ color: cc, roughness: 0.65 })
            );
            cont.position.set(bx + 8, 1.74, bz + idx * 5 - 2);
            cont.castShadow = enableShadows;
            worldGroup.add(cont);
            addBuildingCollider(bx + 8, bz + idx * 5 - 2, 8.2, 3.4, 3.5);
          });
        }
      }
    }
  }

  // 2A. Kirkuk Traditional Chaikhana (چایخانەی کەرکوک) right beside Central Park at (-41, -18) facing Park/Avenue!
  const teahousePos = { x: -41, z: -10.5 };
  {
    const cx = -41;
    const cz = -20;
    const tg = new THREE.Group();
    tg.position.set(cx, 0.14, cz);

    const brickMat = new THREE.MeshStandardMaterial({ map: textures.citadelStone, color: '#fef3c7', roughness: 0.78 });
    const woodMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.72 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.85, roughness: 0.25 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(10.5, 5.0, 8.0), brickMat);
    body.position.y = 2.5;
    body.castShadow = enableShadows;
    body.receiveShadow = true;

    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(11.0, 0.35, 3.4),
      new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.65 })
    );
    awning.position.set(0, 3.6, 5.5);

    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(7.8, 1.3, 0.4),
      new THREE.MeshStandardMaterial({
        color: '#b45309',
        emissive: '#f59e0b',
        emissiveIntensity: 0.5,
        roughness: 0.3,
      })
    );
    signBoard.position.set(0, 4.9, 4.15);

    // Outdoor Samovar Tea Counter & Cups
    const counter = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.0, 1.0), woodMat);
    counter.position.set(0, 0.5, 4.8);
    const samovar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.9, 10), brassMat);
    samovar.position.set(-1.1, 1.45, 4.8);
    const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), brassMat);
    teapot.position.set(-1.1, 2.0, 4.8);

    // Small Outdoor Tea Table
    const teaTable = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.65, 1.2), woodMat);
    teaTable.position.set(3.3, 0.35, 5.6);

    tg.add(body, awning, signBoard, counter, samovar, teapot, teaTable);
    worldGroup.add(tg);
    addBuildingCollider(cx, cz, 10.8, 8.4, 5.5);

    // Interactive Chaikhana Bench (Sit & Drink Tea)
    spawnBench(cx + 3.3, cz + 7.2, Math.PI);

    // Interactive Glowing Trigger Ring outside Chaikhana
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.5, 2.1, 24),
      new THREE.MeshBasicMaterial({ color: '#f59e0b', side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(teahousePos.x, 0.19, teahousePos.z);
    worldGroup.add(ring);
    shops.push({ type: 'teahouse', x: teahousePos.x, z: teahousePos.z, radius: 3.3 });
  }

  // Baba Gurgur Eternal Flame Mesh (visible for Kirkuk)
  const babaGurgurPos = { x: 90, z: 30 };
  const babaFlameMesh = new THREE.Mesh(
    new THREE.ConeGeometry(2.2, 5.4, 7),
    new THREE.MeshStandardMaterial({
      color: '#fb923c',
      emissive: '#f97316',
      emissiveIntensity: 1.8,
      roughness: 0.25,
    })
  );
  babaFlameMesh.position.set(babaGurgurPos.x, 4.0, babaGurgurPos.z);
  babaFlameMesh.visible = cityId === 'kirkuk';
  worldGroup.add(babaFlameMesh);

  // 2A-2. Walkable 3D Luxury Kurdish House Interior Arena (Centered at HOUSE_INTERIOR.x, z)
  let homeCradleGroup!: THREE.Group;
  let houseBedBlanket!: THREE.Mesh;
  {
    const ix = HOUSE_INTERIOR.x;
    const iz = HOUSE_INTERIOR.z;
    const ig = new THREE.Group();
    ig.position.set(ix, 0, iz);

    const floorMat = new THREE.MeshStandardMaterial({ map: textures.woodFloor, roughness: 0.45, metalness: 0.08 });
    const wallMat = new THREE.MeshStandardMaterial({ map: textures.houseWall, color: '#fef9ef', roughness: 0.72 });
    const trimMat = new THREE.MeshStandardMaterial({ color: '#5c2d16', roughness: 0.55 });
    const crownMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 });
    const sofaMat = new THREE.MeshStandardMaterial({ color: '#7f1d1d', roughness: 0.68 });
    const cushionMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.58 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.85, roughness: 0.22 });

    const floor = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.2, 11.6), floorMat);
    floor.position.y = 0.04;
    floor.receiveShadow = true;

    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(6.4, 4.8),
      new THREE.MeshStandardMaterial({ map: textures.kurdishRug, roughness: 0.85 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.155, -0.2);

    const ceiling = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.25, 11.6), crownMat);
    ceiling.position.y = 4.9;

    // 4 Enclosed Walls + Baseboards
    const wallN = new THREE.Mesh(new THREE.BoxGeometry(13.6, 4.8, 0.35), wallMat);
    wallN.position.set(0, 2.5, -5.65);
    const wallS = new THREE.Mesh(new THREE.BoxGeometry(13.6, 4.8, 0.35), wallMat);
    wallS.position.set(0, 2.5, 5.65);
    const wallW = new THREE.Mesh(new THREE.BoxGeometry(0.35, 4.8, 11.6), wallMat);
    wallW.position.set(-6.65, 2.5, 0);
    const wallE = new THREE.Mesh(new THREE.BoxGeometry(0.35, 4.8, 11.6), wallMat);
    wallE.position.set(6.65, 2.5, 0);

    const baseN = new THREE.Mesh(new THREE.BoxGeometry(13.1, 0.22, 0.08), trimMat);
    baseN.position.set(0, 0.25, -5.45);
    const baseS = baseN.clone();
    baseS.position.z = 5.45;
    const baseW = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 11.0), trimMat);
    baseW.position.set(-6.45, 0.25, 0);
    const baseE = baseW.clone();
    baseE.position.x = 6.45;

    // Framed Window with Drapes + Framed City Painting
    const winOutline = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.0, 0.14), trimMat);
    winOutline.position.set(-2.5, 2.65, -5.44);
    const winFrame = new THREE.Mesh(
      new THREE.BoxGeometry(3.3, 1.72, 0.18),
      new THREE.MeshStandardMaterial({ color: '#7dd3fc', emissive: '#38bdf8', emissiveIntensity: 0.45 })
    );
    winFrame.position.set(-2.5, 2.65, -5.41);
    const curtainMat = new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.8 });
    const drapeL = new THREE.Mesh(new THREE.BoxGeometry(0.48, 2.4, 0.22), curtainMat);
    drapeL.position.set(-4.15, 2.5, -5.36);
    const drapeR = drapeL.clone();
    drapeR.position.x = -0.85;

    const artFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.7, 0.12), brassMat);
    artFrame.position.set(2.2, 2.7, -5.44);
    const painting = new THREE.Mesh(
      new THREE.BoxGeometry(2.36, 1.46, 0.14),
      new THREE.MeshStandardMaterial({ map: textures.citadelStone, color: '#f59e0b', roughness: 0.5 })
    );
    painting.position.set(2.2, 2.7, -5.41);

    // Multi-piece Kurdish Diwan Sofa along West wall
    const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.55, 4.7), sofaMat);
    sofaBase.position.set(-5.2, 0.42, -0.2);
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.98, 4.7), sofaMat);
    sofaBack.position.set(-5.85, 0.86, -0.2);
    const armL = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.72, 0.26), trimMat);
    armL.position.set(-5.2, 0.52, -2.5);
    const armR = armL.clone();
    armR.position.z = 2.1;
    const pillow1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.4, 0.75), cushionMat);
    pillow1.position.set(-5.45, 0.88, -1.6);
    const pillow2 = pillow1.clone();
    pillow2.position.z = 0.0;
    const pillow3 = pillow1.clone();
    pillow3.position.z = 1.4;

    // Coffee Table with Brass Samovar & Tea Tray
    const table = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 2.2), trimMat);
    table.position.set(-2.8, 0.39, -0.2);
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 14), brassMat);
    tray.position.set(-2.8, 0.67, -0.2);
    const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), brassMat);
    teapot.position.set(-2.8, 0.82, -0.2);

    // Modern Media Console & Wide Framed TV + Soundbar
    const tvStand = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.72, 3.2), trimMat);
    tvStand.position.set(5.4, 0.5, 0.2);
    const tvBezel = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 1.5, 2.6),
      new THREE.MeshStandardMaterial({ color: '#020617', roughness: 0.2, metalness: 0.6 })
    );
    tvBezel.position.set(5.55, 1.7, 0.2);
    const tvScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 1.36, 2.44),
      new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: '#0284c7', emissiveIntensity: 0.38 })
    );
    tvScreen.position.set(5.53, 1.7, 0.2);

    // Bed with Headboard & Pillows in North-East Corner
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 3.4), trimMat);
    bedFrame.position.set(4.5, 0.42, -3.4);
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.35, 0.2), trimMat);
    headboard.position.set(4.5, 0.85, -5.05);
    const mattress = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.35, 3.2),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.8 })
    );
    mattress.position.set(4.5, 0.78, -3.4);
    const blanket = new THREE.Mesh(
      new THREE.BoxGeometry(2.48, 0.22, 2.15),
      new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.72 })
    );
    blanket.position.set(4.5, 0.89, -2.85);
    houseBedBlanket = blanket;
    const bedPillow = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.2, 0.55), crownMat);
    bedPillow.position.set(4.5, 1.0, -4.55);

    // Wardrobe in North-West Corner
    const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.75, 1.3), trimMat);
    wardrobe.position.set(-4.9, 1.52, -4.4);

    // Front Exit Door + Glowing Green Floor Mat at South Wall
    const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.8, 0.22), trimMat);
    exitDoor.position.set(0, 1.54, 5.42);
    const exitMat = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.35, 22),
      new THREE.MeshBasicMaterial({ color: '#10b981', side: THREE.DoubleSide })
    );
    exitMat.rotation.x = -Math.PI / 2;
    exitMat.position.set(0, 0.17, 4.7);

    // Brass Chandelier & PointLight
    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 8), brassMat);
    lampStem.position.set(0, 4.65, 0);
    const lampBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 10, 10),
      new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#fef08a', emissiveIntensity: 1.5 })
    );
    lampBulb.position.set(0, 4.35, 0);
    const indoorLight = new THREE.PointLight('#fffbeb', 4.6, 26, 1.4);
    indoorLight.position.set(0, 4.15, 0);

    // Traditional Carved Wooden Kurdish Baby Cradle (لانک / بێشکە) shown once a baby is born
    homeCradleGroup = new THREE.Group();
    homeCradleGroup.position.set(1.55, 0.14, -4.25);
    const cradleWoodMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.55 });
    const cradleSheetMat = new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.78 });
    const cradleQuiltMat = new THREE.MeshStandardMaterial({ color: '#fb7185', roughness: 0.7 });
    const rockerL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.92), cradleWoodMat);
    rockerL.position.set(-0.42, 0.04, 0);
    const rockerR = rockerL.clone();
    rockerR.position.x = 0.42;
    const cradleBase = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.08, 1.18), cradleWoodMat);
    cradleBase.position.y = 0.34;
    const cSideL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 1.16), cradleWoodMat);
    cSideL.position.set(-0.41, 0.5, 0);
    const cSideR = cSideL.clone();
    cSideR.position.x = 0.41;
    const cHead = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.42, 0.07), cradleWoodMat);
    cHead.position.set(0, 0.54, -0.56);
    const cFoot = cHead.clone();
    cFoot.position.z = 0.56;
    const cMattress = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.1, 1.04), cradleSheetMat);
    cMattress.position.y = 0.42;
    const cQuilt = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.07, 0.62), cradleQuiltMat);
    cQuilt.position.set(0, 0.48, 0.15);
    const cArch = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.024, 6, 16, Math.PI), brassMat);
    cArch.position.set(0, 0.68, -0.45);
    const cMobileStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), brassMat);
    cMobileStar.position.set(0, 0.98, -0.45);
    homeCradleGroup.add(
      rockerL,
      rockerR,
      cradleBase,
      cSideL,
      cSideR,
      cHead,
      cFoot,
      cMattress,
      cQuilt,
      cArch,
      cMobileStar
    );
    homeCradleGroup.visible = false;

    ig.add(
      floor,
      rug,
      ceiling,
      wallN,
      wallS,
      wallW,
      wallE,
      baseN,
      baseS,
      baseW,
      baseE,
      winOutline,
      winFrame,
      drapeL,
      drapeR,
      artFrame,
      painting,
      sofaBase,
      sofaBack,
      armL,
      armR,
      pillow1,
      pillow2,
      pillow3,
      table,
      tray,
      teapot,
      tvStand,
      tvBezel,
      tvScreen,
      bedFrame,
      headboard,
      mattress,
      blanket,
      bedPillow,
      wardrobe,
      exitDoor,
      exitMat,
      lampStem,
      lampBulb,
      indoorLight,
      homeCradleGroup
    );
    worldGroup.add(ig);

    // Indoor furniture colliders & sit spots
    interiorColliders.push(
      { minX: ix - 6.1, maxX: ix - 4.3, minZ: iz - 2.6, maxZ: iz + 2.2, height: 2 },
      { minX: ix - 3.6, maxX: ix - 2.0, minZ: iz - 1.4, maxZ: iz + 1.0, height: 1 },
      { minX: ix + 4.8, maxX: ix + 6.1, minZ: iz - 1.4, maxZ: iz + 1.8, height: 2 },
      { minX: ix + 3.1, maxX: ix + 5.9, minZ: iz - 5.2, maxZ: iz - 1.6, height: 2 },
      { minX: ix - 6.0, maxX: ix - 3.9, minZ: iz - 5.2, maxZ: iz - 3.6, height: 3 }
    );
    sitSpots.push({ x: ix - 5.1, y: 0.65, z: iz - 0.2, yaw: Math.PI / 2 });

    // 2A-3. Detailed 3D Hospital Maternity & Delivery Room Interior (ژووری لەدایکبوونی نەخۆشخانە)
    {
      const hx = HOSPITAL_INTERIOR.x;
      const hz = HOSPITAL_INTERIOR.z;
      const hg = new THREE.Group();
      hg.position.set(hx, 0, hz);

      const hFloorMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.26, metalness: 0.08 });
      const hWallMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.55 });
      const hMintMat = new THREE.MeshStandardMaterial({ color: '#99f6e4', roughness: 0.52 });
      const hTealMat = new THREE.MeshStandardMaterial({ color: '#0d9488', roughness: 0.42 });
      const hChromeMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.88, roughness: 0.18 });
      const hSheetMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.72 });
      const hBlanketMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.68 });
      const hMonitorMat = new THREE.MeshStandardMaterial({
        color: '#022c22',
        emissive: '#10b981',
        emissiveIntensity: 0.85,
        roughness: 0.25,
      });

      const hFloor = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.2, 11.4), hFloorMat);
      hFloor.position.y = 0.04;
      hFloor.receiveShadow = true;
      const hCeil = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.24, 11.4), hWallMat);
      hCeil.position.y = 4.9;

      const hWallN = new THREE.Mesh(new THREE.BoxGeometry(13.6, 4.8, 0.32), hWallMat);
      hWallN.position.set(0, 2.5, -5.55);
      const hWallS = new THREE.Mesh(new THREE.BoxGeometry(13.6, 4.8, 0.32), hWallMat);
      hWallS.position.set(0, 2.5, 5.55);
      const hWallW = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.8, 11.4), hWallMat);
      hWallW.position.set(-6.65, 2.5, 0);
      const hWallE = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.8, 11.4), hWallMat);
      hWallE.position.set(6.65, 2.5, 0);

      // Soothing mint hospital wainscot strip
      const wainN = new THREE.Mesh(new THREE.BoxGeometry(13.1, 1.35, 0.06), hMintMat);
      wainN.position.set(0, 0.82, -5.36);
      const wainW = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.35, 10.9), hMintMat);
      wainW.position.set(-6.45, 0.82, 0);
      const wainE = wainW.clone();
      wainE.position.x = 6.45;

      // Red Cross Emblem above delivery bed
      const hCrossMat = new THREE.MeshStandardMaterial({
        color: '#ef4444',
        emissive: '#dc2626',
        emissiveIntensity: 0.55,
      });
      const hCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.82, 0.08), hCrossMat);
      hCrossV.position.set(0, 3.05, -5.36);
      const hCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.22, 0.08), hCrossMat);
      hCrossH.position.set(0, 3.05, -5.36);

      // Delivery / Maternity Hospital Bed at center-north (0, -2.5)
      const mBedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.52, 2.65), hChromeMat);
      mBedFrame.position.set(0, 0.42, -2.5);
      const mHeadboard = new THREE.Mesh(new THREE.BoxGeometry(1.82, 1.15, 0.14), hTealMat);
      mHeadboard.position.set(0, 0.78, -3.82);
      const mMattress = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.24, 2.48), hSheetMat);
      mMattress.position.set(0, 0.78, -2.5);
      const mBlanket = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.16, 1.55), hBlanketMat);
      mBlanket.position.set(0, 0.86, -2.05);
      const mPillow = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.16, 0.48), hSheetMat);
      mPillow.position.set(0, 0.96, -3.38);

      // IV Drip Stand + Vital Monitor next to Delivery Bed
      const ivPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 2.1, 8), hChromeMat);
      ivPole.position.set(-1.35, 1.18, -3.2);
      const ivBag = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.24, 0.08),
        new THREE.MeshStandardMaterial({ color: '#bae6fd', transparent: true, opacity: 0.85 })
      );
      ivBag.position.set(-1.22, 2.04, -3.2);
      const vitalsStand = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.15, 0.36), hChromeMat);
      vitalsStand.position.set(1.42, 0.72, -3.3);
      const vitalsScreen = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.38, 0.22), hMonitorMat);
      vitalsScreen.position.set(1.42, 1.48, -3.3);

      // Rolling Hospital Baby Bassinet (beside bed on right)
      const cribLegs = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.62, 1.05), hChromeMat);
      cribLegs.position.set(2.45, 0.45, -1.85);
      const cribTub = new THREE.Mesh(
        new THREE.BoxGeometry(0.78, 0.32, 1.08),
        new THREE.MeshStandardMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.78 })
      );
      cribTub.position.set(2.45, 0.92, -1.85);
      const cribBlanket = new THREE.Mesh(
        new THREE.BoxGeometry(0.66, 0.08, 0.72),
        new THREE.MeshStandardMaterial({ color: '#fda4af', roughness: 0.7 })
      );
      cribBlanket.position.set(2.45, 0.84, -1.85);

      // Ceiling Surgical / Maternity Light Panels + Warm PointLight
      const panelMat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        emissive: '#e0f2fe',
        emissiveIntensity: 1.65,
      });
      const ceilPanel1 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 1.2), panelMat);
      ceilPanel1.position.set(0, 4.74, -2.0);
      const ceilPanel2 = ceilPanel1.clone();
      ceilPanel2.position.z = 1.6;
      const hospLight = new THREE.PointLight('#f8fafc', 5.2, 26, 1.2);
      hospLight.position.set(0, 4.2, -1.2);

      hg.add(
        hFloor,
        hCeil,
        hWallN,
        hWallS,
        hWallW,
        hWallE,
        wainN,
        wainW,
        wainE,
        hCrossV,
        hCrossH,
        mBedFrame,
        mHeadboard,
        mMattress,
        mBlanket,
        mPillow,
        ivPole,
        ivBag,
        vitalsStand,
        vitalsScreen,
        cribLegs,
        cribTub,
        cribBlanket,
        ceilPanel1,
        ceilPanel2,
        hospLight
      );
      worldGroup.add(hg);
    }
  }

  // 2B. GTA V Vinewood-Style Two-Story Luxury Mansion (Buyable Safehouse #3)
  const mansion = CITY_HOUSES.find((h) => h.id === 'beach_mansion');
  if (mansion) {
    const mg = new THREE.Group();
    mg.position.set(mansion.houseX, 0.14, mansion.houseZ);
    mg.rotation.y = mansion.yaw;

    const wallMat = new THREE.MeshStandardMaterial({
      map: textures.houseWall,
      color: mansion.wallColor,
      roughness: 0.68,
    });
    const trimMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.42 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.78 });
    const roofMat = new THREE.MeshStandardMaterial({
      map: textures.roofTile,
      color: mansion.roofColor,
      roughness: 0.55,
    });
    const winMat = new THREE.MeshStandardMaterial({
      color: '#bae6fd',
      emissive: '#fef08a',
      emissiveIntensity: 0.22,
      roughness: 0.15,
      metalness: 0.55,
    });
    buildingWindowMats.push(winMat);

    const terraceBase = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.44, 10.6), stoneMat);
    terraceBase.position.y = 0.22;
    terraceBase.receiveShadow = true;

    const groundFloor = new THREE.Mesh(new THREE.BoxGeometry(13.4, 4.4, 9.6), wallMat);
    groundFloor.position.y = 2.6;
    groundFloor.castShadow = enableShadows;
    groundFloor.receiveShadow = true;

    const upperFloor = new THREE.Mesh(new THREE.BoxGeometry(10.6, 3.8, 7.8), trimMat);
    upperFloor.position.set(0, 6.7, -0.4);
    upperFloor.castShadow = enableShadows;

    // 2nd Story Front Balcony Terrace with Glass Railing
    const balcDeck = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.24, 2.2), stoneMat);
    balcDeck.position.set(0, 4.75, 4.3);
    const balcGlass = new THREE.Mesh(
      new THREE.BoxGeometry(10.5, 0.9, 0.1),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', transparent: true, opacity: 0.48, roughness: 0.15 })
    );
    balcGlass.position.set(0, 5.3, 5.32);

    const upperRoof = new THREE.Mesh(new THREE.ConeGeometry(8.9, 2.9, 4), roofMat);
    upperRoof.position.set(0, 10.0, -0.4);
    upperRoof.rotation.y = Math.PI / 4;

    // Grand Double-Height Portico Columns & Panoramic Windows
    const porch = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.32, 3.2), stoneMat);
    porch.position.set(0, 0.22, 6.0);
    for (const px of [-2.8, 2.8]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 4.5, 12), trimMat);
      col.position.set(px, 2.55, 5.35);
      mg.add(col);
    }
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 3.1, 0.26),
      new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.55 })
    );
    door.position.set(0, 1.9, 4.82);

    const wLeft = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.4, 0.22), winMat);
    wLeft.position.set(-4.2, 2.5, 4.82);
    const wRight = wLeft.clone();
    wRight.position.x = 4.2;
    const wUpper = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.2, 0.22), winMat);
    wUpper.position.set(0, 6.6, 3.55);

    // Side Illuminated Swimming Pool Deck
    const poolDeck = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.28, 3.4), stoneMat);
    poolDeck.position.set(-9.4, 0.14, 0);
    const poolWater = new THREE.Mesh(
      new THREE.BoxGeometry(4.1, 0.32, 2.7),
      new THREE.MeshStandardMaterial({ color: '#06b6d4', emissive: '#0891b2', emissiveIntensity: 0.35, roughness: 0.12 })
    );
    poolWater.position.set(-9.4, 0.16, 0);

    mg.add(
      terraceBase,
      groundFloor,
      upperFloor,
      balcDeck,
      balcGlass,
      upperRoof,
      porch,
      door,
      wLeft,
      wRight,
      wUpper,
      poolDeck,
      poolWater
    );
    worldGroup.add(mg);
    addBuildingCollider(mansion.houseX, mansion.houseZ, 13.8, 10.2, 10.5);
    houseDoors.push({ x: mansion.doorX, z: mansion.doorZ });
  }

  // 2C. Spawn 3D Villas & Real Estate Triggers for all 25+ Buyable Houses
  for (const h of CITY_HOUSES) {
    if (h.id !== 'beach_mansion') {
      spawnHouse(h.houseX, h.houseZ, h.wallColor, h.roofColor, h.yaw);
    }

    const ringMat = new THREE.MeshBasicMaterial({ color: '#f59e0b', side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.4, 2.0, 24), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(h.doorX, 0.2, h.doorZ);
    worldGroup.add(ring);

    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 2.1, 8),
      new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.6, roughness: 0.4 })
    );
    post.position.set(h.doorX + 2.2, 1.15, h.doorZ);
    const signMat = new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      emissive: '#f59e0b',
      emissiveIntensity: 0.45,
      roughness: 0.3,
    });
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 0.16), signMat);
    signBoard.position.set(h.doorX + 2.2, 2.2, h.doorZ);
    worldGroup.add(post, signBoard);

    houses.push({ id: h.id, x: h.doorX, z: h.doorZ, radius: 3.1, ringMat, signMat });
  }

  // 2D. Stealth Hideout Spots (Dense Bushes & Alley Bins for Hiding from Police!)
  const hideDefs: Array<{ x: number; z: number; kind: 'bush' | 'alley' }> = [
    { x: 18, z: -42, kind: 'bush' },     // Park North-West bush
    { x: 18, z: -18, kind: 'bush' },     // Park South-West bush
    { x: 46, z: -42, kind: 'bush' },     // Park North-East bush
    { x: -16, z: -42, kind: 'alley' },   // Downtown West alley cover
    { x: -42, z: 16, kind: 'alley' },    // Downtown South-West alley
    { x: 16, z: 42, kind: 'alley' },     // Downtown South-East alley
    { x: -74, z: 44, kind: 'bush' },     // Residential West hedge
    { x: -74, z: -16, kind: 'bush' },    // Residential North hedge
    { x: 74, z: -16, kind: 'bush' },     // Suburb East hedge
    { x: -12, z: 144, kind: 'bush' },    // Beach palm bush
  ];
  const bushMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.85 });
  const bushTopMat = new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.82 });
  const alleyCrateMat = new THREE.MeshStandardMaterial({ color: '#0f766e', roughness: 0.7 });
  const hideRingMat = new THREE.MeshBasicMaterial({
    color: '#22c55e',
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  for (const hd of hideDefs) {
    const hg = new THREE.Group();
    hg.position.set(hd.x, 0.14, hd.z);
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.0, 20), hideRingMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.03;
    hg.add(ring);

    if (hd.kind === 'bush') {
      // Hollow outer foliage ring so player can crouch INSIDE the bush!
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), i % 2 === 0 ? bushMat : bushTopMat);
        leaf.position.set(Math.cos(ang) * 1.15, 0.75, Math.sin(ang) * 1.15);
        leaf.castShadow = enableShadows;
        hg.add(leaf);
      }
    } else {
      // Side-alley stealth cover boxes flanking a hiding nook
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.35, 1.1), alleyCrateMat);
      b1.position.set(-1.35, 0.68, 0);
      b1.castShadow = enableShadows;
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.15, 1.1), alleyCrateMat);
      b2.position.set(1.35, 0.58, 0);
      b2.castShadow = enableShadows;
      hg.add(b1, b2);
    }

    worldGroup.add(hg);
    hideSpots.push({ x: hd.x, z: hd.z, radius: 2.5, kind: hd.kind });
  }

  // 3. Stunt Ramps around avenues
  const rampSpecs: Array<[number, number, number]> = [
    [0, -45, 0],
    [60, 15, Math.PI / 2],
    [-60, 75, -Math.PI / 2],
    [0, 105, Math.PI],
  ];
  const rampMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.55 });
  const rampStripeMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.7 });
  for (const [rx, rz, ryaw] of rampSpecs) {
    const rg = new THREE.Group();
    rg.position.set(rx, 0.04, rz);
    rg.rotation.y = ryaw;
    const slope = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.35, 9.5), rampMat);
    slope.rotation.x = -0.26;
    slope.position.y = 1.2;
    slope.castShadow = enableShadows;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.38, 1.2), rampStripeMat);
    stripe.rotation.x = -0.26;
    stripe.position.set(0, 1.9, 2.6);
    rg.add(slope, stripe);
    worldGroup.add(rg);
    ramps.push({ x: rx, z: rz, yaw: ryaw, width: 5.6, length: 9.5, height: 2.4 });
  }

  // 4. Instanced Cartoon Trees across park & residential avenues
  const treeCoords: Array<[number, number]> = [];
  for (const bx of blockCenters) {
    for (const bz of blockCenters) {
      if (bx === 30 && bz === -30) {
        // Dense park grove
        treeCoords.push(
          [bx - 18, bz - 18],
          [bx - 18, bz + 16],
          [bx - 2, bz - 18],
          [bx + 18, bz + 16],
          [bx + 18, bz - 18],
          [bx - 18, bz + 2]
        );
      } else {
        treeCoords.push([bx - 19, bz - 19], [bx + 19, bz + 19]);
      }
    }
  }
  const trunkGeo = new THREE.CylinderGeometry(0.32, 0.45, 2.4, 7);
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.9 });
  const crownGeo = new THREE.DodecahedronGeometry(1.9, 0);
  const crownMat = new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.8 });

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCoords.length);
  const crownInst = new THREE.InstancedMesh(crownGeo, crownMat, treeCoords.length);
  trunkInst.castShadow = enableShadows;
  crownInst.castShadow = enableShadows;

  const dummy = new THREE.Object3D();
  const tintColor = new THREE.Color();
  treeCoords.forEach(([tx, tz], i) => {
    const scale = 0.88 + (i % 5) * 0.08;
    dummy.position.set(tx, 1.2 * scale + 0.14, tz);
    dummy.scale.set(scale, scale, scale);
    dummy.rotation.y = i * 1.1;
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, 3.1 * scale + 0.14, tz);
    dummy.scale.set(scale * 1.1, scale * 1.15, scale * 1.1);
    dummy.updateMatrix();
    crownInst.setMatrixAt(i, dummy.matrix);
    tintColor.setHSL(0.32 + ((i % 4) - 1.5) * 0.025, 0.65, 0.44);
    crownInst.setColorAt(i, tintColor);
  });
  trunkInst.computeBoundingSphere();
  crownInst.computeBoundingSphere();
  worldGroup.add(trunkInst, crownInst);

  // 5. Instanced Streetlights along roads (glow at night!)
  const lampCoords: Array<[number, number]> = [];
  for (const rc of [-60, 0, 60]) {
    for (let d = -105; d <= 105; d += 35) {
      lampCoords.push([rc - 9, d]);
      lampCoords.push([rc + 9, d]);
    }
  }
  const poleGeo = new THREE.CylinderGeometry(0.09, 0.14, 5.7, 8);
  const poleMat = new THREE.MeshStandardMaterial({ color: '#27303f', metalness: 0.72, roughness: 0.34 });
  const armGeo = new THREE.BoxGeometry(0.95, 0.08, 0.08);
  const bulbGeo = new THREE.SphereGeometry(0.26, 8, 8);
  const streetLampBulbMat = new THREE.MeshStandardMaterial({
    color: '#fff7d6',
    emissive: '#fbbf24',
    emissiveIntensity: 0.15,
    roughness: 0.18,
  });
  const poolGeo = new THREE.PlaneGeometry(7.8, 7.8);
  const streetLampPoolMat = new THREE.MeshBasicMaterial({
    color: '#fde68a',
    map: textures.contactShadow,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const poleInst = new THREE.InstancedMesh(poleGeo, poleMat, lampCoords.length);
  const armInst = new THREE.InstancedMesh(armGeo, poleMat, lampCoords.length);
  const bulbInst = new THREE.InstancedMesh(bulbGeo, streetLampBulbMat, lampCoords.length);
  const poolInst = new THREE.InstancedMesh(poolGeo, streetLampPoolMat, lampCoords.length);
  lampCoords.forEach(([lx, lz], i) => {
    const nearestRoad = Math.round(lx / 60) * 60;
    const roadDir = lx < nearestRoad ? 1 : -1;
    dummy.position.set(lx, 2.9, lz);
    dummy.scale.set(1, 1, 1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    poleInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(lx + roadDir * 0.45, 5.72, lz);
    dummy.updateMatrix();
    armInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(lx + roadDir * 0.85, 5.62, lz);
    dummy.updateMatrix();
    bulbInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(lx + roadDir * 0.85, 0.165, lz);
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.updateMatrix();
    poolInst.setMatrixAt(i, dummy.matrix);
  });
  poleInst.computeBoundingSphere();
  armInst.computeBoundingSphere();
  bulbInst.computeBoundingSphere();
  poolInst.computeBoundingSphere();
  worldGroup.add(poleInst, armInst, bulbInst, poolInst);

  // 6. Mission Trigger Beacons
  const missionDefs: Array<{ type: MissionType; x: number; z: number; color: string }> = [
    { type: 'race', x: -60, z: -48, color: '#ef4444' },
    { type: 'delivery', x: 60, z: 48, color: '#3b82f6' },
    { type: 'basketball', x: 39, z: -22, color: '#f97316' },
    { type: 'stunts', x: 0, z: -32, color: '#facc15' },
    { type: 'bmw_sprint', x: 18, z: 48, color: '#0ea5e9' },
    { type: 'marziya_cargo', x: -72, z: 12, color: '#84cc16' },
    { type: 'honda_courier', x: -16, z: -48, color: '#f97316' },
    { type: 'wedding_convoy', x: -12, z: 48, color: '#ec4899' },
  ];
  for (const m of missionDefs) {
    const mg = new THREE.Group();
    mg.position.set(m.x, 0.18, m.z);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.7, 2.3, 28),
      new THREE.MeshBasicMaterial({ color: m.color, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.4, 1.4, 3.2, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: m.color,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    beam.position.y = 1.6;
    const iconBox = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.6, 0),
      new THREE.MeshStandardMaterial({ color: m.color, emissive: m.color, emissiveIntensity: 0.5 })
    );
    iconBox.position.y = 2.0;
    mg.add(ring, beam, iconBox);
    worldGroup.add(mg);
    missions.push({ type: m.type, x: m.x, z: m.z, mesh: mg });
  }

  // 7. Cash Pickups scattered around city
  const cashSpots: Array<[number, number, number]> = [
    [12, 0.9, 2],
    [-28, 0.9, -20],
    [35, 0.9, -35],
    [60, 0.9, -12],
    [-60, 0.9, 30],
    [0, 2.7, -45], // top of ramp!
    [90, 0.9, 60],
    [-90, 0.9, -90],
    [15, 0.9, 148], // beach cash
    [-45, 0.9, 148],
  ];
  const billMat = new THREE.MeshStandardMaterial({
    color: '#22c55e',
    emissive: '#16a34a',
    emissiveIntensity: 0.35,
    roughness: 0.3,
  });
  const bandMat = new THREE.MeshStandardMaterial({ color: '#fef08a', roughness: 0.4 });
  cashSpots.forEach(([cx, cy, cz], idx) => {
    const cg = new THREE.Group();
    cg.position.set(cx, cy, cz);
    const stack = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.32, 0.45), billMat);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.35, 0.48), bandMat);
    cg.add(stack, band);
    worldGroup.add(cg);
    cashPickups.push({
      id: idx,
      x: cx,
      y: cy,
      z: cz,
      amount: 75 + (idx % 3) * 50,
      mesh: cg,
      collectedAt: -999,
    });
  });

  // 8. Kirkuk Street Football Pitches (منداڵانی کەرکوک لەسەر شەقام یاری تۆپێن دەکەن!)
  const pitchDefs: Array<{ id: number; cx: number; cz: number; hw: number; hd: number }> = [
    { id: 0, cx: 16, cz: -12.5, hw: 6.4, hd: 3.6 }, // Downtown / Park Promenade Street
    { id: 1, cx: -90, cz: 30, hw: 6.2, hd: 3.4 }, // Rahimawa Neighborhood Alley Street
  ];
  const chalkMat = new THREE.MeshBasicMaterial({ color: '#f8fafc', side: THREE.DoubleSide });
  const postMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4, metalness: 0.25 });
  const netMat = new THREE.MeshStandardMaterial({
    color: '#e2e8f0',
    transparent: true,
    opacity: 0.4,
    roughness: 0.8,
  });

  for (const pd of pitchDefs) {
    const pg = new THREE.Group();
    pg.position.set(pd.cx, 0.16, pd.cz);

    // Chalk Center Line & Circle
    const midLine = new THREE.Mesh(new THREE.PlaneGeometry(0.14, pd.hd * 2), chalkMat);
    midLine.rotation.x = -Math.PI / 2;
    const centerRing = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.24, 24), chalkMat);
    centerRing.rotation.x = -Math.PI / 2;

    const topLine = new THREE.Mesh(new THREE.PlaneGeometry(pd.hw * 2, 0.14), chalkMat);
    topLine.rotation.x = -Math.PI / 2;
    topLine.position.z = -pd.hd;
    const botLine = topLine.clone();
    botLine.position.z = pd.hd;
    pg.add(midLine, centerRing, topLine, botLine);

    // Left & Right Street Mini-Goals
    for (const side of [-1, 1]) {
      const gx = side * pd.hw;
      const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.35, 8), postMat);
      postL.position.set(gx, 0.67, -1.35);
      const postR = postL.clone();
      postR.position.z = 1.35;
      const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.75, 8), postMat);
      crossbar.rotation.x = Math.PI / 2;
      crossbar.position.set(gx, 1.35, 0);
      const net = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.3, 2.65), netMat);
      net.position.set(gx + side * 0.35, 0.65, 0);
      pg.add(postL, postR, crossbar, net);
    }

    worldGroup.add(pg);
    soccerPitches.push({
      id: pd.id,
      centerX: pd.cx,
      centerZ: pd.cz,
      halfW: pd.hw,
      halfD: pd.hd,
    });
  }

  // 9. Street ATM Kiosks (ئامێرەکانی ATM لەسەر شەقامەکان بۆ مووچە وەرگرتن و بەکارهێنانی کارتی بانک)
  const atmSpots: Array<[number, number, number]> = [
    [9.4, 9.4, -Math.PI * 0.5], // Downtown Central right near spawn!
    [11.8, 46.8, 0], // Right beside Central Bank entrance
    [-10.5, -10.5, 0], // Near Auto Garage & Chaikhana
    [-10.5, 10.5, Math.PI], // Near Clothes, Gadgets & Barbershop
    [-10.5, -69.5, 0], // Near Police Station & Girls Salon
    [19.5, 69.5, Math.PI], // Outside Central Emergency Hospital
  ];
  const atmBodyMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.35, metalness: 0.65 });
  const atmTrimMat = new THREE.MeshStandardMaterial({ color: '#10b981', roughness: 0.3, metalness: 0.45 });
  const atmScreenMat = new THREE.MeshStandardMaterial({
    color: '#7dd3fc',
    emissive: '#38bdf8',
    emissiveIntensity: 1.35,
    roughness: 0.18,
  });
  const atmSlotMat = new THREE.MeshStandardMaterial({
    color: '#34d399',
    emissive: '#10b981',
    emissiveIntensity: 1.4,
    roughness: 0.25,
  });
  const atmHoodMat = new THREE.MeshStandardMaterial({
    color: '#fbbf24',
    emissive: '#d97706',
    emissiveIntensity: 0.55,
    roughness: 0.25,
  });

  for (const [ax, az, ayaw] of atmSpots) {
    const ag = new THREE.Group();
    ag.position.set(ax, 0.14, az);
    ag.rotation.y = ayaw;

    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(1.35, 0.18, 0.95),
      new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.8 })
    );
    plinth.position.y = 0.09;
    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.92, 0.66), atmBodyMat);
    cabinet.position.y = 1.12;
    cabinet.castShadow = enableShadows;
    const sideAccentL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.9, 0.68), atmTrimMat);
    sideAccentL.position.set(-0.52, 1.12, 0);
    const sideAccentR = sideAccentL.clone();
    sideAccentR.position.x = 0.52;
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.46, 0.06), atmScreenMat);
    screen.position.set(0, 1.42, 0.34);
    const keypad = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.16, 0.14),
      new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.4 })
    );
    keypad.position.set(-0.08, 1.05, 0.36);
    keypad.rotation.x = 0.4;
    const cardSlot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, 0.08), atmSlotMat);
    cardSlot.position.set(0.28, 1.12, 0.35);
    const cashSlot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.08), atmHoodMat);
    cashSlot.position.set(0, 0.82, 0.34);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.24, 0.92), atmHoodMat);
    hood.position.set(0, 2.16, 0.12);
    const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.14, 0.12), atmSlotMat);
    beacon.position.set(0, 2.16, 0.56);

    ag.add(plinth, cabinet, sideAccentL, sideAccentR, screen, keypad, cardSlot, cashSlot, hood, beacon);
    worldGroup.add(ag);
    addBuildingCollider(ax, az, 1.25, 0.95, 2.3);

    const trigX = ax + Math.sin(ayaw) * 1.45;
    const trigZ = az + Math.cos(ayaw) * 1.45;
    const atmRing = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.28, 20),
      new THREE.MeshBasicMaterial({ color: '#10b981', side: THREE.DoubleSide })
    );
    atmRing.rotation.x = -Math.PI / 2;
    atmRing.position.set(trigX, 0.19, trigZ);
    worldGroup.add(atmRing);

    atms.push({ x: trigX, z: trigZ, radius: 2.5 });
  }

  return {
    cityId,
    worldGroup,
    colliders,
    interiorColliders,
    sitSpots,
    shops,
    houses,
    houseDoors,
    hideSpots,
    missions,
    ramps,
    cashPickups,
    roadLanes: ROAD_CENTERS,
    buildingWindowMats,
    streetLampBulbMat,
    streetLampPoolMat,
    roadMat,
    hoopPos,
    waterMesh,
    citadelPos: { x: 30, z: -90 },
    teahousePos,
    hospitalPos: { x: 30, z: 75.5 },
    babaGurgurPos,
    babaFlameMesh,
    homeCradleGroup,
    houseBedBlanket,
    soccerPitches,
    atms,
  };
}

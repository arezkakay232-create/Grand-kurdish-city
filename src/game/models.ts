import * as THREE from 'three';
import { ActiveGadget, FoodDrinkItem, NpcVariant, PlayerCustomization, VehicleType } from './types';

export interface HumanoidRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftForearm: THREE.Group;
  rightForearm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftShin: THREE.Group;
  rightShin: THREE.Group;
  shirtMat: THREE.MeshStandardMaterial;
  pantsMat: THREE.MeshStandardMaterial;
  skinMat: THREE.MeshStandardMaterial;
  hairMat: THREE.MeshStandardMaterial;
  hairContainerGroup: THREE.Group;
  overgrownHairGroup: THREE.Group;
  hairClassicGroup: THREE.Group;
  hairFadeGroup: THREE.Group;
  hairSpikyGroup: THREE.Group;
  hairLongGroup: THREE.Group;
  hairWavyGroup: THREE.Group;
  hairBraidsGroup: THREE.Group;
  hairBunGroup: THREE.Group;
  lipsMat: THREE.MeshStandardMaterial;
  eyeshadowGroup: THREE.Group;
  eyeshadowMat: THREE.MeshStandardMaterial;
  blushGroup: THREE.Group;
  blushMat: THREE.MeshStandardMaterial;
  beardStubbleGroup: THREE.Group;
  beardFullGroup: THREE.Group;
  beardHeavyGroup: THREE.Group;
  hatMesh: THREE.Mesh;
  hatBrim: THREE.Mesh;
  hatMat: THREE.MeshStandardMaterial;
  jamadaniGroup: THREE.Group;
  jamadaniMat: THREE.MeshStandardMaterial;
  sashMesh: THREE.Mesh;
  sashMat: THREE.MeshStandardMaterial;
  leftLegMesh: THREE.Mesh;
  rightLegMesh: THREE.Mesh;
  leftShinMesh: THREE.Mesh;
  rightShinMesh: THREE.Mesh;
  glassesGroup: THREE.Group;
  bagGroup: THREE.Group;
  dastmalMesh: THREE.Group;
  weddingRingGroup: THREE.Group;
  weaponGroup: THREE.Group;
  pistolMesh: THREE.Group;
  smgMesh: THREE.Group;
  shotgunMesh: THREE.Group;
  phoneMesh: THREE.Group;
  consumeGroup: THREE.Group;
  teaGlassGroup: THREE.Group;
  coffeeCupGroup: THREE.Group;
  mastawGlassGroup: THREE.Group;
  energyCanGroup: THREE.Group;
  pastryGroup: THREE.Group;
  kebabGroup: THREE.Group;
  kubbaGroup: THREE.Group;
  isFemale: boolean;
  lachikGroup: THREE.Group;
  lachikMat: THREE.MeshStandardMaterial;
  skirtGroup: THREE.Group;
  pregnantBellyGroup: THREE.Group;
  teaTrayGroup: THREE.Group;
}

export interface VehicleRig {
  root: THREE.Group;
  chassisGroup: THREE.Group;
  bodyMesh: THREE.Mesh;
  bodyMat: THREE.MeshPhysicalMaterial;
  wheels: THREE.Group[];
  frontSteerPivots: THREE.Group[];
  headlightMat: THREE.MeshStandardMaterial;
  taillightMat: THREE.MeshStandardMaterial;
  sirenRedMat?: THREE.MeshStandardMaterial;
  sirenBlueMat?: THREE.MeshStandardMaterial;
  driverGroup: THREE.Group;
  driverHeadGroup?: THREE.Group;
  driverHeadMat: THREE.MeshStandardMaterial;
  driverShirtMat: THREE.MeshStandardMaterial;
  driverHairMat?: THREE.MeshStandardMaterial;
  driverBeardMesh?: THREE.Mesh;
  driverCapGroup?: THREE.Group;
  driverArmL?: THREE.Group;
  driverArmR?: THREE.Group;
  steeringWheelGroup?: THREE.Group;
  driverDoorPivot?: THREE.Group;
  passengerDoorPivot?: THREE.Group;
  rearDoorLeftPivot?: THREE.Group;
  rearDoorRightPivot?: THREE.Group;
  motoRiderRig?: HumanoidRig;
  taxiSignGroup?: THREE.Group;
  riderSeatOffset: THREE.Vector3;
  cameraHeight: number;
  halfWidth: number;
  halfLength: number;
}

export function resetHumanoidPose(rig: HumanoidRig, yaw: number): void {
  rig.root.rotation.set(0, yaw, 0);
  rig.bodyGroup.position.set(0, 0, 0);
  rig.bodyGroup.rotation.set(0, 0, 0);
  rig.headGroup.rotation.set(0, 0, 0);
  rig.leftArm.rotation.set(0, 0, 0);
  rig.rightArm.rotation.set(0, 0, 0);
  rig.leftForearm.rotation.set(0, 0, 0);
  rig.rightForearm.rotation.set(0, 0, 0);
  rig.leftLeg.rotation.set(0, 0, 0);
  rig.rightLeg.rotation.set(0, 0, 0);
  rig.leftShin.rotation.set(0, 0, 0);
  rig.rightShin.rotation.set(0, 0, 0);
}

export function poseMotorcycleRider(rig: HumanoidRig, steerAngle = 0): void {
  rig.bodyGroup.position.set(0, -0.1, -0.22);
  rig.bodyGroup.rotation.set(0.36, steerAngle * 0.14, 0);
  rig.leftLeg.rotation.set(-0.92, 0, -0.18);
  rig.rightLeg.rotation.set(-0.92, 0, 0.18);
  rig.leftShin.rotation.set(1.12, 0, 0);
  rig.rightShin.rotation.set(1.12, 0, 0);
  rig.leftArm.rotation.set(-1.26 - steerAngle * 0.24, 0.04, 0.04);
  rig.rightArm.rotation.set(-1.26 + steerAngle * 0.24, -0.04, -0.04);
  rig.leftForearm.rotation.set(-0.28, 0, 0);
  rig.rightForearm.rotation.set(-0.28, 0, 0);
  rig.headGroup.rotation.set(-0.22, steerAngle * 0.2, 0);
}

export function buildStretcherModel(): {
  root: THREE.Group;
  patientBed: THREE.Group;
} {
  const root = new THREE.Group();
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.78, roughness: 0.25 });
  const frameMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.4 });
  const padMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.72 });
  const blanketMat = new THREE.MeshStandardMaterial({ color: '#0ea5e9', roughness: 0.65 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.85 });

  // Scissor legs & 4 small caster wheels
  for (const [wx, wz] of [
    [-0.36, -0.82],
    [0.36, -0.82],
    [-0.36, 0.82],
    [0.36, 0.82],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.56, 6), chromeMat);
    leg.position.set(wx, 0.34, wz);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.045, 10), wheelMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(wx, 0.08, wz);
    root.add(leg, wheel);
  }

  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.07, 1.98), frameMat);
  rail.position.y = 0.62;
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, 1.88), padMat);
  mattress.position.y = 0.69;
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 1.05), blanketMat);
  blanket.position.set(0, 0.75, -0.25);

  const patientBed = new THREE.Group();
  patientBed.position.set(0, 0.78, 0);
  root.add(rail, mattress, blanket, patientBed);
  return { root, patientBed };
}

export function buildHumanoidModel(
  custom: PlayerCustomization,
  options?: {
    isPolice?: boolean;
    isParamedic?: boolean;
    isDoctor?: boolean;
    shadow?: boolean;
    hasBeard?: boolean;
    variant?: NpcVariant;
    hasLachik?: boolean;
    hasBag?: boolean;
  }
): HumanoidRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const variant: NpcVariant = options?.isPolice ? 'police' : options?.variant ?? 'man';
  const isWoman = variant === 'woman';
  const isChild = variant === 'child';
  const castShadow = options?.shadow ?? true;

  const skinMat = new THREE.MeshStandardMaterial({
    color: custom.skinColor,
    roughness: 0.54,
    metalness: 0.04,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: options?.isPolice ? '#1e3a8a' : custom.shirtColor,
    roughness: isWoman ? 0.42 : 0.64,
    metalness: isWoman ? 0.14 : 0.04,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: options?.isPolice ? '#0f172a' : custom.pantsColor,
    roughness: 0.78,
    metalness: 0.02,
  });
  const hairMat = new THREE.MeshStandardMaterial({ color: custom.hairColor, roughness: 0.62, metalness: 0.08 });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: isWoman ? '#f5efe2' : options?.isPolice ? '#111827' : '#e2e8f0',
    roughness: 0.36,
    metalness: 0.12,
  });
  const soleMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.92 });
  const hatMat = new THREE.MeshStandardMaterial({
    color: options?.isPolice ? '#172554' : custom.hatColor,
    roughness: 0.52,
  });

  const isKurdish = !options?.isPolice && (custom.outfitStyle ?? 'kurdish') === 'kurdish';
  const sashMat = new THREE.MeshStandardMaterial({
    color: custom.sashColor ?? (isWoman ? '#facc15' : '#dc2626'),
    roughness: isWoman ? 0.3 : 0.55,
    metalness: isWoman ? 0.45 : 0.06,
  });
  const jamadaniMat = new THREE.MeshStandardMaterial({
    color: custom.hatColor || '#f8fafc',
    roughness: 0.7,
  });

  // Pelvis / Hip block (prevents gaps during walking/sitting)
  const pelvis = new THREE.Mesh(
    new THREE.CylinderGeometry(isWoman ? 0.18 : 0.21, isWoman ? 0.2 : 0.22, 0.16, 12),
    isWoman && isKurdish ? shirtMat : pantsMat
  );
  pelvis.scale.set(1.12, 1, 0.78);
  pelvis.position.y = 0.78;
  pelvis.castShadow = castShadow;
  bodyGroup.add(pelvis);

  // Sculpted Athletic / Tailored Upper Torso
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(isWoman ? 0.195 : 0.245, isWoman ? 0.165 : 0.205, 0.54, 14),
    shirtMat
  );
  torso.scale.set(isWoman ? 1.1 : 1.18, 1, isWoman ? 0.74 : 0.78);
  torso.position.y = 1.09;
  torso.castShadow = castShadow;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  // Rounded Shoulder Deltoid Yoke
  const shoulderYoke = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.115, isWoman ? 0.44 : 0.54, 10),
    shirtMat
  );
  shoulderYoke.rotation.z = Math.PI / 2;
  shoulderYoke.scale.set(1, 0.85, 0.92);
  shoulderYoke.position.set(0, 1.31, 0);
  shoulderYoke.castShadow = castShadow;
  bodyGroup.add(shoulderYoke);

  // Shirt Collar & Inner V-neck / Police Tactical Vest / Kurdish Vest Trim
  const collarRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.102, 0.024, 6, 14),
    options?.isPolice ? new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.6 }) : shirtMat
  );
  collarRing.rotation.x = Math.PI / 2 + 0.12;
  collarRing.position.set(0, 1.375, 0.01);
  bodyGroup.add(collarRing);

  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: '#fbbf24',
    roughness: 0.28,
    metalness: 0.75,
  });

  if (options?.isDoctor) {
    // Crisp White Medical Doctor Coat + Stethoscope + Turquoise Scrub Collar + ID Badge
    const coatMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.42, metalness: 0.04 });
    const scrubMat = new THREE.MeshStandardMaterial({ color: '#0d9488', roughness: 0.55 });
    const stethMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.4 });
    const steelMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.9, roughness: 0.16 });
    const coatTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.258, 0.275, 0.72, 14), coatMat);
    coatTorso.scale.set(1.2, 1, 0.86);
    coatTorso.position.y = 0.96;
    coatTorso.castShadow = castShadow;
    const scrubNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.24, 10), scrubMat);
    scrubNeck.scale.set(1.25, 1, 0.4);
    scrubNeck.position.set(0, 1.24, 0.18);
    const stethRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.014, 6, 16, Math.PI * 1.3), stethMat);
    stethRing.rotation.x = Math.PI * 0.42;
    stethRing.rotation.z = -Math.PI * 0.15;
    stethRing.position.set(0, 1.34, 0.06);
    const stethBell = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 10), steelMat);
    stethBell.rotation.x = Math.PI / 2;
    stethBell.position.set(-0.08, 1.15, 0.215);
    const idCard = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.065, 0.015),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.3 })
    );
    idCard.position.set(0.12, 1.22, 0.215);
    bodyGroup.add(coatTorso, scrubNeck, stethRing, stethBell, idCard);
  } else if (options?.isParamedic) {
    // Emergency Paramedic / Doctor High-Vis Reflective Vest + Red Cross Emblem
    const vestMat = new THREE.MeshStandardMaterial({ color: '#0d9488', roughness: 0.45 });
    const reflectiveMat = new THREE.MeshStandardMaterial({
      color: '#facc15',
      emissive: '#facc15',
      emissiveIntensity: 0.35,
      roughness: 0.3,
    });
    const crossMat = new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: '#dc2626',
      emissiveIntensity: 0.35,
    });
    const emtVest = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.225, 0.38, 12), vestMat);
    emtVest.scale.set(1.2, 1, 0.84);
    emtVest.position.y = 1.1;
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.23, 0.06, 12), reflectiveMat);
    stripe.scale.set(1.21, 1, 0.85);
    stripe.position.y = 1.02;
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.035, 0.03), crossMat);
    crossH.position.set(0.11, 1.2, 0.2);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.11, 0.03), crossMat);
    crossV.position.set(0.11, 1.2, 0.2);
    bodyGroup.add(emtVest, stripe, crossH, crossV);
  } else if (options?.isPolice) {
    // Police Kevlar Tactical Vest + Shield Badge + Radio + Duty Belt
    const vestMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.58, metalness: 0.1 });
    const kevlarVest = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.225, 0.4, 12), vestMat);
    kevlarVest.scale.set(1.2, 1, 0.84);
    kevlarVest.position.y = 1.11;
    kevlarVest.castShadow = castShadow;
    bodyGroup.add(kevlarVest);

    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.025, 6), goldTrimMat);
    badge.rotation.x = Math.PI / 2;
    badge.position.set(0.12, 1.19, 0.195);
    const dutyBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.09, 12), vestMat);
    dutyBelt.scale.set(1.16, 1, 0.84);
    dutyBelt.position.y = 0.82;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.065, 0.03), goldTrimMat);
    buckle.position.set(0, 0.82, 0.19);
    const holster = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.15, 0.1), vestMat);
    holster.position.set(0.24, 0.74, 0.02);
    bodyGroup.add(badge, dutyBelt, buckle, holster);
  } else if (isWoman) {
    // Embroidered Kurdish Kras Neckline & Decorative Medallion
    const embroidery = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.03, 0.24, 8), goldTrimMat);
    embroidery.scale.set(1.3, 1, 0.35);
    embroidery.position.set(0, 1.18, 0.145);
    bodyGroup.add(embroidery);
  } else {
    // Inner light shirt placket / Chokha lapel + tailored chest pockets & buttons
    const undershirtMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.74 });
    const chestPlacket = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.032, 0.26, 8), undershirtMat);
    chestPlacket.scale.set(1.3, 1, 0.35);
    chestPlacket.position.set(0, 1.22, 0.175);
    const lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.22, 0.025), shirtMat);
    lapelL.position.set(-0.075, 1.21, 0.172);
    lapelL.rotation.z = 0.24;
    const lapelR = lapelL.clone();
    lapelR.position.x = 0.075;
    lapelR.rotation.z = -0.24;
    const pocketMat = new THREE.MeshStandardMaterial({ color: custom.shirtColor, roughness: 0.7 });
    const pocketL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.085, 0.018), pocketMat);
    pocketL.position.set(-0.125, 1.13, 0.172);
    const pocketFlap = new THREE.Mesh(new THREE.BoxGeometry(0.094, 0.024, 0.024), goldTrimMat);
    pocketFlap.position.set(-0.125, 1.175, 0.174);
    const btn1 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 8), goldTrimMat);
    btn1.rotation.x = Math.PI / 2;
    btn1.position.set(0, 1.04, 0.178);
    const btn2 = btn1.clone();
    btn2.position.y = 0.96;
    bodyGroup.add(chestPlacket, lapelL, lapelR, pocketL, pocketFlap, btn1, btn2);
  }

  // Flowing Kurdish Woman Kras Skirt (کراس و کەوا) with delicate gold hem
  const skirtGroup = new THREE.Group();
  if (isWoman) {
    const skirtMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.195, 0.365, 0.68, 16),
      shirtMat
    );
    skirtMesh.scale.set(1.12, 1, 0.88);
    skirtMesh.position.set(0, 0.45, 0);
    skirtMesh.castShadow = castShadow;
    skirtMesh.receiveShadow = true;
    const hemTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.355, 0.018, 6, 20),
      goldTrimMat
    );
    hemTrim.rotation.x = Math.PI / 2;
    hemTrim.scale.set(1.12, 0.88, 1);
    hemTrim.position.y = 0.13;
    skirtGroup.add(skirtMesh, hemTrim);
  }
  skirtGroup.visible = isWoman && isKurdish;
  bodyGroup.add(skirtGroup);

  // Smooth 3D Pregnancy Maternity Belly & Draped Sash (shown once pregnant)
  const pregnantBellyGroup = new THREE.Group();
  pregnantBellyGroup.position.set(0, 0.89, 0.115);
  if (isWoman) {
    const bumpMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.195, 16, 12),
      shirtMat
    );
    bumpMesh.scale.set(1.12, 1.08, 0.94);
    bumpMesh.castShadow = castShadow;
    bumpMesh.receiveShadow = true;
    const upperDrape = new THREE.Mesh(
      new THREE.SphereGeometry(0.145, 14, 10),
      shirtMat
    );
    upperDrape.scale.set(1.12, 0.82, 0.85);
    upperDrape.position.set(0, 0.11, -0.02);
    const bellyRibbon = new THREE.Mesh(
      new THREE.TorusGeometry(0.185, 0.018, 6, 18, Math.PI * 1.15),
      sashMat
    );
    bellyRibbon.rotation.x = Math.PI / 2 + 0.18;
    bellyRibbon.rotation.z = -Math.PI * 0.075;
    bellyRibbon.position.set(0, 0.095, -0.02);
    pregnantBellyGroup.add(bumpMesh, upperDrape, bellyRibbon);
  }
  pregnantBellyGroup.visible = false;
  bodyGroup.add(pregnantBellyGroup);

  // Kurdish Traditional Waist Sash (Pshtend / پشتێند or Golden Women's Belt)
  const sashMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(isWoman ? 0.205 : 0.235, isWoman ? 0.215 : 0.245, isWoman ? 0.09 : 0.155, 14),
    sashMat
  );
  sashMesh.scale.set(1.14, 1, 0.81);
  sashMesh.position.set(0, 0.82, 0);
  sashMesh.castShadow = castShadow;
  const sashKnot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), sashMat);
  sashKnot.scale.set(1.2, 0.9, 0.7);
  sashKnot.position.set(-0.12, -0.01, 0.21);
  sashMesh.add(sashKnot);
  sashMesh.visible = isKurdish;
  bodyGroup.add(sashMesh);

  // Casual Jacket/Backpack (for casual modern outfits)
  const backpack = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.38, 0.13),
    new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.72 })
  );
  backpack.position.set(0, 1.09, -0.2);
  backpack.castShadow = castShadow;
  backpack.visible = !options?.isPolice && !isKurdish && !isWoman;
  bodyGroup.add(backpack);

  // Sculpted Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 0.14, 10), skinMat);
  neck.position.set(0, 1.42, 0);
  neck.castShadow = castShadow;
  bodyGroup.add(neck);

  // Expressive GTA-Style Sculpted Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.47, 0);
  if (isChild) headGroup.scale.setScalar(1.14);
  bodyGroup.add(headGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.195, 16, 14), skinMat);
  cranium.scale.set(0.95, 1.08, 1.02);
  cranium.position.y = 0.23;
  cranium.castShadow = castShadow;
  headGroup.add(cranium);

  const jawMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.162, 0.115, 0.14, 12),
    skinMat
  );
  jawMesh.scale.set(0.94, 1, 0.95);
  jawMesh.position.set(0, 0.115, 0.015);
  jawMesh.castShadow = castShadow;
  headGroup.add(jawMesh);

  // Sculpted Ears
  const earGeo = new THREE.SphereGeometry(0.044, 8, 8);
  const earL = new THREE.Mesh(earGeo, skinMat);
  earL.scale.set(0.45, 1.15, 0.72);
  earL.position.set(-0.184, 0.21, -0.01);
  const earR = earL.clone();
  earR.position.x = 0.184;
  headGroup.add(earL, earR);

  // Detailed Realistic Eyes (Sclera + Colored Iris + Pupil + Angled Brows)
  const scleraMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.18 });
  const irisMat = new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.25 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: '#090d16', roughness: 0.08 });
  const browMat = new THREE.MeshStandardMaterial({ color: custom.hairColor, roughness: 0.82 });

  const scleraGeo = new THREE.SphereGeometry(0.031, 8, 8);
  const scleraL = new THREE.Mesh(scleraGeo, scleraMat);
  scleraL.scale.set(1.15, 0.72, 0.45);
  scleraL.position.set(-0.068, 0.242, 0.172);
  const scleraR = scleraL.clone();
  scleraR.position.x = 0.068;

  const irisGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.01, 10);
  const irisL = new THREE.Mesh(irisGeo, irisMat);
  irisL.rotation.x = Math.PI / 2;
  irisL.position.set(-0.066, 0.242, 0.184);
  const irisR = irisL.clone();
  irisR.position.x = 0.066;

  const pupilGeo = new THREE.SphereGeometry(0.009, 6, 6);
  const pupilL = new THREE.Mesh(pupilGeo, pupilMat);
  pupilL.position.set(-0.066, 0.242, 0.188);
  const pupilR = pupilL.clone();
  pupilR.position.x = 0.066;

  // Lifelike eye specular catchlights + subtle upper eyelid crease
  const catchMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const catchL = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 6, 6), catchMat);
  catchL.position.set(-0.06, 0.249, 0.194);
  const catchR = catchL.clone();
  catchR.position.x = 0.072;

  const lidL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.011, 0.022), skinMat);
  lidL.position.set(-0.068, 0.262, 0.179);
  const lidR = lidL.clone();
  lidR.position.x = 0.068;

  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.015, 0.022), browMat);
  browL.position.set(-0.07, 0.285, 0.176);
  browL.rotation.z = 0.08;
  const browR = browL.clone();
  browR.position.x = 0.07;
  browR.rotation.z = -0.08;

  // Sculpted Nose Bridge + Rounded Nose Tip
  const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 0.068, 8), skinMat);
  nose.rotation.x = -0.24;
  nose.position.set(0, 0.194, 0.192);
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.021, 8, 8), skinMat);
  noseTip.scale.set(1.15, 0.78, 0.92);
  noseTip.position.set(0, 0.165, 0.205);

  // Expressive Mouth / Lips + Dynamic Lipstick Material
  const lipsMat = new THREE.MeshStandardMaterial({
    color: custom.lipstickColor && custom.lipstickColor !== 'none' ? custom.lipstickColor : isWoman ? '#be185d' : '#9a3412',
    roughness: custom.lipstickColor && custom.lipstickColor !== 'none' ? 0.22 : 0.42,
    metalness: custom.lipstickColor && custom.lipstickColor !== 'none' ? 0.14 : 0.0,
  });
  const mouth = new THREE.Mesh(
    new THREE.BoxGeometry(isWoman ? 0.072 : 0.084, 0.02, 0.026),
    lipsMat
  );
  mouth.position.set(0, 0.116, 0.177);

  // Makeup Layers: Eyeshadow & Cheek Blush
  const eyeshadowMat = new THREE.MeshStandardMaterial({
    color: custom.eyeshadowColor && custom.eyeshadowColor !== 'none' ? custom.eyeshadowColor : '#a855f7',
    roughness: 0.35,
    metalness: 0.25,
    transparent: true,
    opacity: 0.85,
  });
  const eyeshadowGroup = new THREE.Group();
  const shadowL = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.022, 0.018), eyeshadowMat);
  shadowL.position.set(-0.07, 0.266, 0.178);
  const shadowR = shadowL.clone();
  shadowR.position.x = 0.07;
  eyeshadowGroup.add(shadowL, shadowR);
  eyeshadowGroup.visible = Boolean(custom.eyeshadowColor && custom.eyeshadowColor !== 'none');

  const blushMat = new THREE.MeshStandardMaterial({
    color: custom.blushColor && custom.blushColor !== 'none' ? custom.blushColor : '#fda4af',
    roughness: 0.65,
    transparent: true,
    opacity: 0.55,
  });
  const blushGroup = new THREE.Group();
  const blushL = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.012, 10), blushMat);
  blushL.rotation.x = Math.PI / 2;
  blushL.position.set(-0.1, 0.165, 0.168);
  const blushR = blushL.clone();
  blushR.position.x = 0.1;
  blushGroup.add(blushL, blushR);
  blushGroup.visible = Boolean(custom.blushColor && custom.blushColor !== 'none');

  headGroup.add(scleraL, scleraR, irisL, irisR, pupilL, pupilR, catchL, catchR, lidL, lidR, browL, browR, nose, noseTip, mouth, eyeshadowGroup, blushGroup);

  // Grooming: Toggleable Beards (Stubble trim vs Full Beard vs Heavy Overgrown Beard) for men/player
  const beardStubbleGroup = new THREE.Group();
  const beardFullGroup = new THREE.Group();
  const beardHeavyGroup = new THREE.Group();
  if (!isWoman && !isChild) {
    const stubbleJaw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.165, 0.12, 0.105, 12, 1, false, -Math.PI * 0.4, Math.PI * 0.8),
      hairMat
    );
    stubbleJaw.scale.set(0.95, 1, 0.96);
    stubbleJaw.position.set(0, 0.1, 0.016);
    const stubbleMustache = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.016, 0.025), hairMat);
    stubbleMustache.position.set(0, 0.142, 0.18);
    beardStubbleGroup.add(stubbleJaw, stubbleMustache);

    const fullJaw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.178, 0.105, 0.175, 12, 1, false, -Math.PI * 0.44, Math.PI * 0.88),
      hairMat
    );
    fullJaw.scale.set(0.98, 1, 1.04);
    fullJaw.position.set(0, 0.078, 0.024);
    const fullMustache = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.024, 0.032), hairMat);
    fullMustache.position.set(0, 0.144, 0.184);
    beardFullGroup.add(fullJaw, fullMustache);

    // Thick long beard grown over days without visiting the barbershop
    const heavyUpper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.186, 0.125, 0.22, 12, 1, false, -Math.PI * 0.46, Math.PI * 0.92),
      hairMat
    );
    heavyUpper.scale.set(1.02, 1, 1.08);
    heavyUpper.position.set(0, 0.06, 0.032);
    const heavyTip = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.18, 10), hairMat);
    heavyTip.rotation.x = Math.PI;
    heavyTip.scale.set(1.12, 1, 0.72);
    heavyTip.position.set(0, -0.055, 0.105);
    const heavyMustache = new THREE.Mesh(new THREE.BoxGeometry(0.128, 0.03, 0.038), hairMat);
    heavyMustache.position.set(0, 0.144, 0.186);
    beardHeavyGroup.add(heavyUpper, heavyTip, heavyMustache);
  }
  const initialBeard = custom.beardStyle ?? (options?.hasBeard ? 'stubble' : 'none');
  beardStubbleGroup.visible = !isWoman && !isChild && initialBeard === 'stubble';
  beardFullGroup.visible = !isWoman && !isChild && initialBeard === 'full';
  beardHeavyGroup.visible = false;
  headGroup.add(beardStubbleGroup, beardFullGroup, beardHeavyGroup);

  // Volumetric Hairstyles: Classic, Modern Fade, Spiky, Long
  const hairClassicGroup = new THREE.Group();
  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.204, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairCrown.scale.set(0.97, 1.05, 1.04);
  hairCrown.position.set(0, 0.252, -0.012);
  const hairBack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.185, isWoman ? 0.215 : 0.16, isWoman ? 0.44 : 0.2, 12, 1, false, Math.PI * 0.55, Math.PI * 0.9),
    hairMat
  );
  hairBack.position.set(0, isWoman ? 0.08 : 0.21, -0.03);
  hairClassicGroup.add(hairCrown, hairBack);
  if (!isWoman) {
    const hairFrontSweep = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.12), hairMat);
    hairFrontSweep.position.set(0, 0.405, 0.105);
    hairFrontSweep.rotation.x = -0.22;
    hairClassicGroup.add(hairFrontSweep);
  }

  const hairFadeGroup = new THREE.Group();
  const fadeTop = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.095, 0.27), hairMat);
  fadeTop.position.set(0, 0.42, 0.01);
  const fadeCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.185, 0.09, 12),
    hairMat
  );
  fadeCap.position.set(0, 0.37, -0.01);
  hairFadeGroup.add(fadeTop, fadeCap);

  const hairSpikyGroup = new THREE.Group();
  const spikeBase = new THREE.Mesh(
    new THREE.SphereGeometry(0.195, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.46),
    hairMat
  );
  spikeBase.position.set(0, 0.26, -0.01);
  hairSpikyGroup.add(spikeBase);
  for (let i = -2; i <= 2; i++) {
    for (let j = -1; j <= 1; j++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.14, 5), hairMat);
      spike.position.set(j * 0.072, 0.44 - Math.abs(i) * 0.015, i * 0.062);
      spike.rotation.x = i * 0.18;
      spike.rotation.z = -j * 0.22;
      hairSpikyGroup.add(spike);
    }
  }

  const hairLongGroup = new THREE.Group();
  const longCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.208, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  longCrown.position.set(0, 0.255, -0.01);
  const longBack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.21, 0.38, 12, 1, false, Math.PI * 0.48, Math.PI * 1.04),
    hairMat
  );
  longBack.position.set(0, 0.11, -0.035);
  const longPartL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.26, 0.12), hairMat);
  longPartL.position.set(-0.165, 0.19, 0.03);
  const longPartR = longPartL.clone();
  longPartR.position.x = 0.165;
  hairLongGroup.add(longCrown, longBack, longPartL, longPartR);

  // Girls Hair Style #5: Voluminous Wavy Curls
  const hairWavyGroup = new THREE.Group();
  const wavyCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.212, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  wavyCrown.position.set(0, 0.255, -0.01);
  hairWavyGroup.add(wavyCrown);
  for (const side of [-1, 1]) {
    for (let w = 0; w < 4; w++) {
      const wave = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), hairMat);
      wave.position.set(side * (0.165 + (w % 2) * 0.025), 0.28 - w * 0.11, -0.02 + (w % 2) * 0.035);
      hairWavyGroup.add(wave);
    }
  }
  const wavyBack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.24, 0.46, 12, 1, false, Math.PI * 0.48, Math.PI * 1.04),
    hairMat
  );
  wavyBack.position.set(0, 0.08, -0.04);
  hairWavyGroup.add(wavyBack);

  // Girls Hair Style #6: Twin Kurdish Braids (پرچی کوردی)
  const hairBraidsGroup = new THREE.Group();
  const braidsCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.205, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  braidsCrown.position.set(0, 0.255, -0.01);
  hairBraidsGroup.add(braidsCrown);
  const braidTieMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', roughness: 0.3, metalness: 0.65 });
  for (const side of [-1, 1]) {
    for (let b = 0; b < 5; b++) {
      const node = new THREE.Mesh(new THREE.SphereGeometry(0.046 - b * 0.004, 8, 8), hairMat);
      node.position.set(side * 0.175, 0.24 - b * 0.082, 0.02);
      hairBraidsGroup.add(node);
    }
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.009, 6, 12), braidTieMat);
    tie.rotation.x = Math.PI / 2;
    tie.position.set(side * 0.175, -0.1, 0.02);
    hairBraidsGroup.add(tie);
  }

  // Girls Hair Style #7: Glamorous High Bun Updo with Gold Band
  const hairBunGroup = new THREE.Group();
  const bunCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.202, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  bunCrown.position.set(0, 0.255, -0.01);
  const topBun = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), hairMat);
  topBun.position.set(0, 0.49, -0.04);
  const bunRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.105, 0.016, 8, 16),
    new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.25, metalness: 0.78 })
  );
  bunRing.rotation.x = Math.PI / 2;
  bunRing.position.set(0, 0.44, -0.04);
  hairBunGroup.add(bunCrown, topBun, bunRing);

  const hairChoice = isWoman
    ? custom.hairStyle && ['long', 'wavy', 'braids', 'bun', 'classic'].includes(custom.hairStyle)
      ? custom.hairStyle
      : 'long'
    : custom.hairStyle ?? 'classic';
  hairClassicGroup.visible = hairChoice === 'classic';
  hairFadeGroup.visible = hairChoice === 'fade';
  hairSpikyGroup.visible = hairChoice === 'spiky';
  hairLongGroup.visible = hairChoice === 'long';
  hairWavyGroup.visible = hairChoice === 'wavy';
  hairBraidsGroup.visible = hairChoice === 'braids';
  hairBunGroup.visible = hairChoice === 'bun';

  // Realistic Overgrown Hair locks (grow visibly down nape & sides as days pass!)
  const overgrownHairGroup = new THREE.Group();
  const overgrownBack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.195, 0.228, isWoman ? 0.56 : 0.36, 12, 1, false, Math.PI * 0.48, Math.PI * 1.04),
    hairMat
  );
  overgrownBack.position.set(0, isWoman ? -0.04 : 0.12, -0.042);
  const sideGrowL = new THREE.Mesh(new THREE.BoxGeometry(0.06, isWoman ? 0.4 : 0.25, 0.13), hairMat);
  sideGrowL.position.set(-0.175, isWoman ? 0.06 : 0.18, 0.02);
  const sideGrowR = sideGrowL.clone();
  sideGrowR.position.x = 0.175;
  overgrownHairGroup.add(overgrownBack, sideGrowL, sideGrowR);
  overgrownHairGroup.visible = false;

  const hairContainerGroup = new THREE.Group();
  hairContainerGroup.add(
    hairClassicGroup,
    hairFadeGroup,
    hairSpikyGroup,
    hairLongGroup,
    hairWavyGroup,
    hairBraidsGroup,
    hairBunGroup,
    overgrownHairGroup
  );
  headGroup.add(hairContainerGroup);

  const lachikGroup = new THREE.Group();
  const lachikMat = new THREE.MeshStandardMaterial({
    color: custom.hatColor || '#f8fafc',
    roughness: 0.42,
    transparent: true,
    opacity: 0.92,
  });
  if (isWoman) {
    const sideLockL = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.36, 8), hairMat);
    sideLockL.position.set(-0.16, 0.11, -0.02);
    const sideLockR = sideLockL.clone();
    sideLockR.position.x = 0.16;
    headGroup.add(sideLockL, sideLockR);

    const veilDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.215, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
      lachikMat
    );
    veilDome.scale.set(1.0, 1.04, 1.06);
    veilDome.position.set(0, 0.255, -0.015);
    const veilDrape = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.24, 0.48, 12, 1, false, Math.PI * 0.52, Math.PI * 0.96),
      lachikMat
    );
    veilDrape.position.set(0, 0.06, -0.03);
    const goldBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.195, 0.015, 6, 18, Math.PI * 0.85),
      goldTrimMat
    );
    goldBand.rotation.x = Math.PI / 2 - 0.18;
    goldBand.rotation.z = Math.PI * 0.075;
    goldBand.position.set(0, 0.33, 0.04);
    lachikGroup.add(veilDome, veilDrape, goldBand);
  }
  lachikGroup.visible = isWoman && (Boolean(options?.hasLachik) || custom.hatStyle === 'jamadani');
  headGroup.add(lachikGroup);

  // Contoured Hat (Cap / Police Peak Cap / Beanie)
  const hatMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.212, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
    hatMat
  );
  hatMesh.scale.set(0.98, 1.0, 1.04);
  hatMesh.position.set(0, 0.275, -0.005);
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 0.025, 12, 1, false, -Math.PI * 0.36, Math.PI * 0.72), hatMat);
  hatBrim.position.set(0, 0.31, 0.13);
  hatBrim.rotation.x = 0.12;
  headGroup.add(hatMesh, hatBrim);

  // Traditional Kurdish Jamadani Turban / Headwrap
  const jamadaniGroup = new THREE.Group();
  const jamTop = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.225, 0.14, 14), jamadaniMat);
  jamTop.position.set(0, 0.38, -0.005);
  const jamBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.195, 0.048, 8, 18),
    new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.72 })
  );
  jamBand.rotation.x = Math.PI / 2;
  jamBand.position.set(0, 0.35, 0);
  const jamTail = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.2, 0.036), jamadaniMat);
  jamTail.position.set(0.18, 0.27, -0.11);
  jamTail.rotation.z = -0.2;
  jamadaniGroup.add(jamTop, jamBand, jamTail);
  headGroup.add(jamadaniGroup);

  const isJamadani = !options?.isPolice && !isWoman && !isChild && custom.hatStyle === 'jamadani';
  const showHat = options?.isPolice || (!isWoman && custom.hatStyle !== 'none' && !isJamadani);
  hatMesh.visible = showHat;
  hatBrim.visible = options?.isPolice || custom.hatStyle === 'cap';
  jamadaniGroup.visible = isJamadani;

  // Translucent Aviator / Wayfarer Sunglasses
  const glassesGroup = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({
    color: '#020617',
    roughness: 0.12,
    metalness: 0.6,
    transparent: true,
    opacity: 0.76,
  });
  const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.056, 0.025), frameMat);
  lensL.position.set(-0.072, 0.242, 0.188);
  const lensR = lensL.clone();
  lensR.position.x = 0.072;
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.018, 0.022), frameMat);
  bridge.position.set(0, 0.25, 0.188);
  const templeL = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.016, 0.18), frameMat);
  templeL.position.set(-0.125, 0.245, 0.095);
  const templeR = templeL.clone();
  templeR.position.x = 0.125;
  glassesGroup.add(lensL, lensR, bridge, templeL, templeR);
  glassesGroup.visible = custom.glasses && !options?.isPolice;
  headGroup.add(glassesGroup);

  // Golden Wedding Ring / Crown Badge (visible once married via Marayi!)
  const weddingRingGroup = new THREE.Group();
  const ringMat = new THREE.MeshStandardMaterial({
    color: '#fbbf24',
    emissive: '#f59e0b',
    emissiveIntensity: 0.45,
    metalness: 0.9,
    roughness: 0.18,
  });
  const weddingHalo = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.018, 8, 20), ringMat);
  weddingHalo.rotation.x = Math.PI / 2;
  weddingHalo.position.set(0, 0.56, 0);
  const weddingGem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.036, 0),
    new THREE.MeshStandardMaterial({
      color: '#fda4af',
      emissive: '#fb7185',
      emissiveIntensity: 0.55,
      roughness: 0.15,
    })
  );
  weddingGem.position.set(0, 0.56, 0.14);
  weddingRingGroup.add(weddingHalo, weddingGem);
  weddingRingGroup.visible = false;
  headGroup.add(weddingRingGroup);

  // Articulated 2-Segment Arms (Shoulder Pivot + Elbow Forearm Pivot)
  const armOffset = isWoman ? 0.275 : 0.325;
  const makeArm = (xOffset: number): { shoulder: THREE.Group; forearm: THREE.Group } => {
    const shoulder = new THREE.Group();
    shoulder.position.set(xOffset, 1.31, 0);

    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.082, 8, 8), shirtMat);
    shoulderCap.castShadow = castShadow;
    const upperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.066, 0.24, 10), shirtMat);
    upperSleeve.position.y = -0.12;
    upperSleeve.castShadow = castShadow;
    const elbowCap = new THREE.Mesh(new THREE.SphereGeometry(0.064, 8, 8), shirtMat);
    elbowCap.position.y = -0.24;

    const forearm = new THREE.Group();
    forearm.position.set(0, -0.24, 0);
    const lowerSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.055, 0.17, 10), shirtMat);
    lowerSleeve.position.y = -0.085;
    lowerSleeve.castShadow = castShadow;
    const wristCuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.058, 0.058, 0.022, 10),
      options?.isPolice ? new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.6 }) : shirtMat
    );
    wristCuff.position.y = -0.165;
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.106, 0.092), skinMat);
    hand.position.y = -0.22;
    const fingerBlock = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.052, 0.028), skinMat);
    fingerBlock.position.set(0, -0.268, 0.012);
    const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.055, 0.036), skinMat);
    thumb.position.set(xOffset < 0 ? 0.044 : -0.044, -0.2, 0.04);

    forearm.add(lowerSleeve, wristCuff, hand, fingerBlock, thumb);
    // Metallic wristwatch on left wrist for adults
    if (xOffset < 0 && !isChild) {
      const watchBand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 0.022, 10),
        new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.88, roughness: 0.2 })
      );
      watchBand.position.y = -0.155;
      const watchFace = new THREE.Mesh(
        new THREE.CylinderGeometry(0.024, 0.024, 0.014, 10),
        new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.7, roughness: 0.15 })
      );
      watchFace.rotation.z = Math.PI / 2;
      watchFace.position.set(-0.058, -0.155, 0.012);
      forearm.add(watchBand, watchFace);
    }
    shoulder.add(shoulderCap, upperSleeve, elbowCap, forearm);
    bodyGroup.add(shoulder);
    return { shoulder, forearm };
  };
  const leftA = makeArm(-armOffset);
  const rightA = makeArm(armOffset);
  const leftArm = leftA.shoulder;
  const rightArm = rightA.shoulder;
  const leftForearm = leftA.forearm;
  const rightForearm = rightA.forearm;

  // Optional Pedestrian Handbag / Briefcase attached to Left Hand
  const bagGroup = new THREE.Group();
  bagGroup.position.set(-0.02, -0.27, 0.01);
  const bagMat = new THREE.MeshStandardMaterial({
    color: isWoman ? '#9d174d' : '#451a03',
    roughness: 0.45,
    metalness: 0.15,
  });
  const bagBody = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.22, 0.28), bagMat);
  bagBody.position.y = -0.11;
  bagBody.castShadow = castShadow;
  const bagHandle = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 12, Math.PI), bagMat);
  bagHandle.rotation.y = Math.PI / 2;
  bagHandle.position.y = 0.01;
  bagGroup.add(bagBody, bagHandle);
  bagGroup.visible = Boolean(options?.hasBag);
  leftForearm.add(bagGroup);

  // Weapon Models attached to Right Hand
  const weaponGroup = new THREE.Group();
  weaponGroup.position.set(0, -0.24, 0.14);
  rightForearm.add(weaponGroup);

  const gunMetal = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.28, metalness: 0.78 });
  const gunGrip = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.7 });

  const pistolMesh = new THREE.Group();
  const pBarrel = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.085, 0.3), gunMetal);
  pBarrel.position.set(0, 0.055, 0.095);
  const pHandle = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.15, 0.085), gunGrip);
  pHandle.position.set(0, -0.04, 0.0);
  pistolMesh.add(pBarrel, pHandle);
  pistolMesh.visible = false;

  const smgMesh = new THREE.Group();
  const sBody = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.125, 0.46), gunMetal);
  sBody.position.set(0, 0.055, 0.17);
  const sMag = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.21, 0.075), gunMetal);
  sMag.position.set(0, -0.075, 0.21);
  smgMesh.add(sBody, sMag);
  smgMesh.visible = false;

  const shotgunMesh = new THREE.Group();
  const shBarrel = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.095, 0.66), gunMetal);
  shBarrel.position.set(0, 0.055, 0.27);
  const shStock = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.135, 0.23), gunGrip);
  shStock.position.set(0, 0.02, -0.04);
  shotgunMesh.add(shBarrel, shStock);
  shotgunMesh.visible = false;

  weaponGroup.add(pistolMesh, smgMesh, shotgunMesh);

  // 3D Smartphone held in Right Hand (visible when phone UI is opened)
  const phoneMesh = new THREE.Group();
  phoneMesh.position.set(0, -0.25, 0.08);
  phoneMesh.rotation.x = -0.28;
  const phoneCase = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.028, 0.26),
    new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.25, metalness: 0.78 })
  );
  const phoneScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.128, 0.008, 0.232),
    new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0ea5e9',
      emissiveIntensity: 1.5,
      roughness: 0.15,
    })
  );
  phoneScreen.position.y = 0.015;
  const phoneGlowTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.156, 0.01, 0.266),
    new THREE.MeshStandardMaterial({
      color: '#7dd3fc',
      emissive: '#38bdf8',
      emissiveIntensity: 0.75,
      roughness: 0.2,
    })
  );
  phoneGlowTrim.position.y = 0.008;
  const phoneCamBump = new THREE.Mesh(
    new THREE.BoxGeometry(0.052, 0.009, 0.064),
    new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.2, metalness: 0.85 })
  );
  phoneCamBump.position.set(-0.036, -0.016, 0.08);
  const phoneLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.013, 0.013, 0.011, 10),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.6 })
  );
  phoneLens.position.set(-0.036, -0.02, 0.09);
  phoneMesh.add(phoneCase, phoneScreen, phoneGlowTrim, phoneCamBump, phoneLens);
  phoneMesh.visible = false;
  rightForearm.add(phoneMesh);

  // Traditional Kurdish Shayi / Sar-Chopi Silk Handkerchief (Dastmal / دەسماڵ) held in Right Hand
  const dastmalMesh = new THREE.Group();
  dastmalMesh.position.set(0, -0.25, 0.06);
  const dastmalRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.035, 0.008, 6, 12),
    goldTrimMat
  );
  const silkCloth1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.34, 0.014),
    new THREE.MeshStandardMaterial({
      color: '#f43f5e',
      emissive: '#be123c',
      emissiveIntensity: 0.2,
      roughness: 0.35,
    })
  );
  silkCloth1.position.set(0, -0.18, 0.01);
  silkCloth1.rotation.z = 0.14;
  const silkCloth2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.28, 0.012),
    new THREE.MeshStandardMaterial({
      color: '#fef3c7',
      emissive: '#fde68a',
      emissiveIntensity: 0.18,
      roughness: 0.35,
    })
  );
  silkCloth2.position.set(0.03, -0.16, -0.01);
  silkCloth2.rotation.z = -0.18;
  dastmalMesh.add(dastmalRing, silkCloth1, silkCloth2);
  dastmalMesh.visible = false;
  rightForearm.add(dastmalMesh);

  // 3D Hand-held Drinks & Kurdish Foods (Tea Istikan, Coffee, Mastaw, Energy Can, Kulecha, Kebab, Kubba)
  const consumeGroup = new THREE.Group();
  consumeGroup.position.set(0, -0.24, 0.08);
  consumeGroup.visible = false;
  rightForearm.add(consumeGroup);

  // 1. Kurdish Istikan Tea Glass + Saucer + Spoon
  const teaGlassGroup = new THREE.Group();
  const saucer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.052, 0.014, 14),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.2 })
  );
  saucer.position.y = -0.045;
  const saucerRim = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.005, 6, 16), goldTrimMat);
  saucerRim.rotation.x = Math.PI / 2;
  saucerRim.position.y = -0.039;
  const teaLiquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.026, 0.095, 12),
    new THREE.MeshStandardMaterial({
      color: '#9a3412',
      emissive: '#7c2d12',
      emissiveIntensity: 0.35,
      roughness: 0.12,
    })
  );
  teaLiquid.position.y = 0.008;
  const teaGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.03, 0.112, 14, 1, true),
    new THREE.MeshStandardMaterial({
      color: '#e0f2fe',
      roughness: 0.08,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
    })
  );
  teaGlass.position.y = 0.015;
  const spoon = new THREE.Mesh(
    new THREE.BoxGeometry(0.008, 0.11, 0.008),
    new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.9, roughness: 0.15 })
  );
  spoon.position.set(0.02, 0.03, 0);
  spoon.rotation.z = -0.25;
  teaGlassGroup.add(saucer, saucerRim, teaLiquid, teaGlass, spoon);
  teaGlassGroup.visible = false;

  // 2. Kurdish Qazwan Coffee Cup
  const coffeeCupGroup = new THREE.Group();
  const cCup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.034, 0.086, 12),
    new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.3 })
  );
  const cFoam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 0.01, 12),
    new THREE.MeshStandardMaterial({ color: '#d6a87c', roughness: 0.7 })
  );
  cFoam.position.y = 0.041;
  const cHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.022, 0.006, 6, 10, Math.PI),
    new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.3 })
  );
  cHandle.rotation.z = -Math.PI / 2;
  cHandle.position.set(0.04, 0.002, 0);
  coffeeCupGroup.add(cCup, cFoam, cHandle);
  coffeeCupGroup.visible = false;

  // 3. Chilled Mastaw (Yogurt Drink) Tall Frosted Glass + Mint
  const mastawGlassGroup = new THREE.Group();
  const mLiquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.034, 0.145, 14),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 })
  );
  mLiquid.position.y = 0.015;
  const mMint = new THREE.Mesh(
    new THREE.SphereGeometry(0.018, 6, 6),
    new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.55 })
  );
  mMint.scale.set(1.2, 0.35, 0.8);
  mMint.position.set(0.008, 0.088, 0.005);
  mastawGlassGroup.add(mLiquid, mMint);
  mastawGlassGroup.visible = false;

  // 4. Energy Drink Can
  const energyCanGroup = new THREE.Group();
  const canBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.135, 14),
    new THREE.MeshStandardMaterial({ color: '#0284c7', metalness: 0.75, roughness: 0.22 })
  );
  const canTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.034, 0.036, 0.016, 14),
    new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.9, roughness: 0.2 })
  );
  canTop.position.y = 0.072;
  const canStripe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.037, 0.037, 0.035, 14),
    new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.25 })
  );
  energyCanGroup.add(canBody, canTop, canStripe);
  energyCanGroup.visible = false;

  // 5. Golden Kurdish Kulecha Pastry
  const pastryGroup = new THREE.Group();
  const kulechaDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.058, 0.054, 0.034, 14),
    new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.65 })
  );
  const sesameDotMat = new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.5 });
  for (let i = 0; i < 4; i++) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.007, 5, 5), sesameDotMat);
    const a = (i / 4) * Math.PI * 2;
    dot.position.set(Math.cos(a) * 0.025, 0.018, Math.sin(a) * 0.025);
    pastryGroup.add(dot);
  }
  pastryGroup.rotation.x = 0.45;
  pastryGroup.add(kulechaDisc);
  pastryGroup.visible = false;

  // 6. Grilled Kurdish Kebab + Warm Nan Wrap
  const kebabGroup = new THREE.Group();
  const nanWrap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.038, 0.16, 10),
    new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.78 })
  );
  const meatCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.034, 0.032, 0.185, 8),
    new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.55 })
  );
  meatCore.position.y = 0.015;
  const tomatoBit = new THREE.Mesh(
    new THREE.SphereGeometry(0.018, 6, 6),
    new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.4 })
  );
  tomatoBit.position.set(0.016, 0.088, 0.015);
  kebabGroup.add(nanWrap, meatCore, tomatoBit);
  kebabGroup.visible = false;

  // 7. Kurdish Kubba & Dolma Skewer/Bowl
  const kubbaGroup = new THREE.Group();
  const plateBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.045, 0.026, 12),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25 })
  );
  plateBowl.position.y = -0.02;
  const kubba1 = new THREE.Mesh(
    new THREE.SphereGeometry(0.028, 8, 8),
    new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.65 })
  );
  kubba1.scale.set(1.25, 0.85, 0.9);
  kubba1.position.set(-0.02, 0.006, 0.01);
  const dolma1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.052, 8),
    new THREE.MeshStandardMaterial({ color: '#3f6212', roughness: 0.5 })
  );
  dolma1.rotation.z = 1.2;
  dolma1.position.set(0.022, 0.008, -0.005);
  kubbaGroup.add(plateBowl, kubba1, dolma1);
  kubbaGroup.visible = false;

  consumeGroup.add(
    teaGlassGroup,
    coffeeCupGroup,
    mastawGlassGroup,
    energyCanGroup,
    pastryGroup,
    kebabGroup,
    kubbaGroup
  );

  // Brass Serving Tray with Steaming Kurdish Tea Estikan & Teapot (held by spouse when serving tea!)
  const teaTrayGroup = new THREE.Group();
  teaTrayGroup.position.set(0, 1.05, 0.42);
  const serveTrayBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.21, 0.022, 16),
    goldTrimMat
  );
  const servePot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), goldTrimMat);
  servePot.position.set(-0.07, 0.075, -0.02);
  const serveGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.026, 0.095, 12),
    new THREE.MeshStandardMaterial({ color: '#9a3412', emissive: '#7c2d12', emissiveIntensity: 0.4, roughness: 0.15 })
  );
  serveGlass.position.set(0.08, 0.058, 0.04);
  const serveSaucer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.04, 0.012, 12),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.2 })
  );
  serveSaucer.position.set(0.08, 0.016, 0.04);
  teaTrayGroup.add(serveTrayBase, servePot, serveGlass, serveSaucer);
  teaTrayGroup.visible = false;
  bodyGroup.add(teaTrayGroup);

  // Articulated 2-Segment Legs (Hip Thigh Pivot + Knee Shin Pivot + Sculpted Footwear)
  const makeLeg = (
    xOffset: number
  ): { hip: THREE.Group; shin: THREE.Group; thighMesh: THREE.Mesh; shinMesh: THREE.Mesh } => {
    const hip = new THREE.Group();
    hip.position.set(xOffset, 0.76, 0);

    const thighMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.092, 0.36, 10), pantsMat);
    thighMesh.position.y = -0.17;
    const baggy = isKurdish && !isWoman && !isChild;
    thighMesh.scale.set(baggy ? 1.26 : 1, 1, baggy ? 1.22 : 1);
    thighMesh.castShadow = castShadow;

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.088, 8, 8), pantsMat);
    kneeCap.position.y = -0.34;
    if (baggy) kneeCap.scale.set(1.18, 1, 1.15);

    const shin = new THREE.Group();
    shin.position.set(0, -0.34, 0);
    const shinMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.072, 0.34, 10), pantsMat);
    shinMesh.position.y = -0.17;
    shinMesh.scale.set(baggy ? 1.24 : 1, 1, baggy ? 1.2 : 1);
    shinMesh.castShadow = castShadow;

    const shoeUpper = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.082, 0.24), shoeMat);
    shoeUpper.position.set(0, -0.358, 0.028);
    shoeUpper.castShadow = castShadow;
    const shoeToe = new THREE.Mesh(new THREE.SphereGeometry(0.079, 10, 8), shoeMat);
    shoeToe.scale.set(1, 0.54, 1.0);
    shoeToe.position.set(0, -0.368, 0.122);
    const heelCounter = new THREE.Mesh(
      new THREE.BoxGeometry(0.164, 0.072, 0.06),
      new THREE.MeshStandardMaterial({ color: isWoman ? '#d6c8b0' : '#334155', roughness: 0.55 })
    );
    heelCounter.position.set(0, -0.355, -0.068);
    const midsole = new THREE.Mesh(
      new THREE.BoxGeometry(0.17, 0.022, 0.27),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.55 })
    );
    midsole.position.set(0, -0.39, 0.034);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.174, 0.024, 0.278), soleMat);
    sole.position.set(0, -0.41, 0.036);

    shin.add(shinMesh, shoeUpper, shoeToe, heelCounter, midsole, sole);
    hip.add(thighMesh, kneeCap, shin);
    bodyGroup.add(hip);
    return { hip, shin, thighMesh, shinMesh };
  };
  const leftL = makeLeg(-0.145);
  const rightL = makeLeg(0.145);

  if (isChild) {
    root.scale.setScalar(0.64);
  }

  return {
    root,
    bodyGroup,
    headGroup,
    leftArm,
    rightArm,
    leftForearm,
    rightForearm,
    leftLeg: leftL.hip,
    rightLeg: rightL.hip,
    leftShin: leftL.shin,
    rightShin: rightL.shin,
    shirtMat,
    pantsMat,
    skinMat,
    hairMat,
    hairContainerGroup,
    overgrownHairGroup,
    hairClassicGroup,
    hairFadeGroup,
    hairSpikyGroup,
    hairLongGroup,
    hairWavyGroup,
    hairBraidsGroup,
    hairBunGroup,
    lipsMat,
    eyeshadowGroup,
    eyeshadowMat,
    blushGroup,
    blushMat,
    beardStubbleGroup,
    beardFullGroup,
    beardHeavyGroup,
    hatMesh,
    hatBrim,
    hatMat,
    jamadaniGroup,
    jamadaniMat,
    sashMesh,
    sashMat,
    leftLegMesh: leftL.thighMesh,
    rightLegMesh: rightL.thighMesh,
    leftShinMesh: leftL.shinMesh,
    rightShinMesh: rightL.shinMesh,
    glassesGroup,
    bagGroup,
    dastmalMesh,
    weddingRingGroup,
    weaponGroup,
    pistolMesh,
    smgMesh,
    shotgunMesh,
    phoneMesh,
    consumeGroup,
    teaGlassGroup,
    coffeeCupGroup,
    mastawGlassGroup,
    energyCanGroup,
    pastryGroup,
    kebabGroup,
    kubbaGroup,
    isFemale: isWoman,
    lachikGroup,
    lachikMat,
    skirtGroup,
    pregnantBellyGroup,
    teaTrayGroup,
  };
}

export function buildSoccerBall(): THREE.Group {
  const g = new THREE.Group();
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.27, 14, 14),
    new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.45 })
  );
  ball.castShadow = true;
  g.add(ball);

  const patchMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.6 });
  const patchGeo = new THREE.SphereGeometry(0.095, 6, 6);
  const dirs: Array<[number, number, number]> = [
    [0, 0.22, 0],
    [0, -0.22, 0],
    [0.21, 0.06, 0],
    [-0.21, 0.06, 0],
    [0, 0.06, 0.21],
    [0, 0.06, -0.21],
  ];
  for (const [px, py, pz] of dirs) {
    const p = new THREE.Mesh(patchGeo, patchMat);
    p.position.set(px, py, pz);
    g.add(p);
  }
  return g;
}

export function buildNewbornBabyModel(gender: 'boy' | 'girl', skinColor = '#f4c7a1'): THREE.Group {
  const root = new THREE.Group();
  const wrapColor = gender === 'girl' ? '#f9a8d4' : '#7dd3fc';
  const accentColor = gender === 'girl' ? '#fb7185' : '#38bdf8';

  const wrapMat = new THREE.MeshStandardMaterial({ color: wrapColor, roughness: 0.72 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.65 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.45 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.5 });
  const blushMat = new THREE.MeshStandardMaterial({ color: '#f43f5e', roughness: 0.6, transparent: true, opacity: 0.45 });

  // Cozy Swaddle Blanket Body
  const bundle = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.085, 0.36, 12), wrapMat);
  bundle.rotation.x = Math.PI / 2;
  bundle.scale.set(1.12, 1, 0.85);
  bundle.castShadow = true;

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.022, 6, 14), trimMat);
  collar.position.set(0, 0.02, 0.14);

  const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.108, 0.04, 12), ribbonMat);
  ribbon.rotation.x = Math.PI / 2;
  ribbon.scale.set(1.14, 1, 0.88);
  ribbon.position.set(0, 0, 0.02);

  // Sculpted Baby Head + Rosy Cheeks + Knit Cap
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), skinMat);
  head.position.set(0, 0.04, 0.21);
  head.castShadow = true;

  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.109, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
    wrapMat
  );
  cap.position.set(0, 0.045, 0.205);
  cap.rotation.x = -0.35;

  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), trimMat);
  pom.position.set(0, 0.135, 0.135);

  const eyeMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.4 });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), eyeMat);
  eyeL.position.set(-0.036, 0.055, 0.302);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.036;

  const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), blushMat);
  cheekL.scale.set(1.2, 0.7, 0.5);
  cheekL.position.set(-0.058, 0.028, 0.285);
  const cheekR = cheekL.clone();
  cheekR.position.x = 0.058;

  root.add(bundle, collar, ribbon, head, cap, pom, eyeL, eyeR, cheekL, cheekR);
  return root;
}

export function applyCustomizationToRig(rig: HumanoidRig, custom: PlayerCustomization) {
  const isKurdish = (custom.outfitStyle ?? 'kurdish') === 'kurdish';
  rig.shirtMat.color.set(custom.shirtColor);
  rig.pantsMat.color.set(custom.pantsColor);
  rig.sashMat.color.set(custom.sashColor ?? (rig.isFemale ? '#facc15' : '#dc2626'));
  rig.sashMesh.visible = isKurdish;
  rig.skirtGroup.visible = rig.isFemale && isKurdish;

  const baggy = isKurdish && !rig.isFemale;
  rig.leftLegMesh.scale.set(baggy ? 1.26 : 1, 1, baggy ? 1.22 : 1);
  rig.rightLegMesh.scale.set(baggy ? 1.26 : 1, 1, baggy ? 1.22 : 1);
  rig.leftShinMesh.scale.set(baggy ? 1.24 : 1, 1, baggy ? 1.2 : 1);
  rig.rightShinMesh.scale.set(baggy ? 1.24 : 1, 1, baggy ? 1.2 : 1);
  rig.skinMat.color.set(custom.skinColor);
  rig.hairMat.color.set(custom.hairColor);

  const hs = rig.isFemale
    ? custom.hairStyle && ['long', 'wavy', 'braids', 'bun', 'classic'].includes(custom.hairStyle)
      ? custom.hairStyle
      : 'long'
    : custom.hairStyle ?? 'classic';
  rig.hairClassicGroup.visible = hs === 'classic';
  rig.hairFadeGroup.visible = hs === 'fade';
  rig.hairSpikyGroup.visible = hs === 'spiky';
  rig.hairLongGroup.visible = hs === 'long';
  rig.hairWavyGroup.visible = hs === 'wavy';
  rig.hairBraidsGroup.visible = hs === 'braids';
  rig.hairBunGroup.visible = hs === 'bun';

  const bs = rig.isFemale ? 'none' : custom.beardStyle ?? 'none';
  rig.beardStubbleGroup.visible = bs === 'stubble';
  rig.beardFullGroup.visible = bs === 'full';

  if (custom.lipstickColor && custom.lipstickColor !== 'none') {
    rig.lipsMat.color.set(custom.lipstickColor);
    rig.lipsMat.roughness = 0.22;
    rig.lipsMat.metalness = 0.14;
  } else {
    rig.lipsMat.color.set(rig.isFemale ? '#be185d' : '#9a3412');
    rig.lipsMat.roughness = 0.42;
    rig.lipsMat.metalness = 0.0;
  }

  const hasShadow = Boolean(custom.eyeshadowColor && custom.eyeshadowColor !== 'none');
  rig.eyeshadowGroup.visible = hasShadow;
  if (hasShadow && custom.eyeshadowColor) {
    rig.eyeshadowMat.color.set(custom.eyeshadowColor);
  }

  const hasBlush = Boolean(custom.blushColor && custom.blushColor !== 'none');
  rig.blushGroup.visible = hasBlush;
  if (hasBlush && custom.blushColor) {
    rig.blushMat.color.set(custom.blushColor);
  }

  rig.hatMat.color.set(custom.hatColor);
  rig.jamadaniMat.color.set(custom.hatColor);
  rig.lachikMat.color.set(custom.hatColor || '#f8fafc');
  const isJam = custom.hatStyle === 'jamadani';
  rig.jamadaniGroup.visible = !rig.isFemale && isJam;
  rig.lachikGroup.visible = rig.isFemale && isJam;
  rig.hatMesh.visible = !rig.isFemale && custom.hatStyle !== 'none' && !isJam;
  rig.hatBrim.visible = !rig.isFemale && custom.hatStyle === 'cap';
  rig.glassesGroup.visible = custom.glasses;
}

export function applyHairGrowthToRig(
  rig: HumanoidRig,
  growthDays: number,
  custom: PlayerCustomization
) {
  const days = Math.max(0, Math.min(8, growthDays));
  // Hair visibly grows fuller & longer as days pass!
  const scaleXZ = 1 + Math.min(0.2, days * 0.035);
  const scaleY = 1 + Math.min(0.28, days * 0.048);
  rig.hairContainerGroup.scale.set(scaleXZ, scaleY, scaleXZ);
  rig.overgrownHairGroup.visible = days >= 2;
  if (days >= 2) {
    const lockGrow = Math.min(1.38, 0.72 + (days - 2) * 0.14);
    rig.overgrownHairGroup.scale.set(1, lockGrow, 1);
  }

  if (rig.isFemale) {
    rig.beardStubbleGroup.visible = false;
    rig.beardFullGroup.visible = false;
    rig.beardHeavyGroup.visible = false;
    return;
  }

  // Beard progresses realistically: clean -> stubble -> full -> heavy long beard
  const baseBeard = custom.beardStyle ?? 'none';
  const baseLevel = baseBeard === 'full' ? 2 : baseBeard === 'stubble' ? 1 : 0;
  const totalLevel = baseLevel + days;

  rig.beardStubbleGroup.visible = totalLevel === 1 || totalLevel === 2;
  rig.beardFullGroup.visible = totalLevel === 3 || totalLevel === 4;
  rig.beardHeavyGroup.visible = totalLevel >= 5;

  if (rig.beardFullGroup.visible) {
    const fullScale = totalLevel >= 4 ? 1.08 : 1.0;
    rig.beardFullGroup.scale.set(fullScale, fullScale, fullScale);
  }
  if (rig.beardHeavyGroup.visible) {
    const heavyScale = Math.min(1.32, 1.0 + (totalLevel - 5) * 0.08);
    rig.beardHeavyGroup.scale.set(1, heavyScale, 1);
  }
}

export function applyWeaponToRig(rig: HumanoidRig, gadget: ActiveGadget) {
  rig.pistolMesh.visible = gadget === 'pistol' || gadget === 'blaster';
  rig.smgMesh.visible = gadget === 'smg';
  rig.shotgunMesh.visible = gadget === 'shotgun';
}

export function applyConsumableToRig(rig: HumanoidRig, item: FoodDrinkItem | null) {
  rig.teaGlassGroup.visible = item === 'tea' || item === 'samovar';
  rig.coffeeCupGroup.visible = item === 'coffee';
  rig.mastawGlassGroup.visible = item === 'mastaw';
  rig.energyCanGroup.visible = item === 'energy';
  rig.pastryGroup.visible = item === 'kulecha';
  rig.kebabGroup.visible = item === 'kebab';
  rig.kubbaGroup.visible = item === 'kubba';
  rig.consumeGroup.visible = item !== null;
}

function createWheel(radius: number, width: number): THREE.Group {
  const g = new THREE.Group();
  const tireMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.88, metalness: 0.05 });
  const rimMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.25, metalness: 0.85 });

  const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 16), tireMat);
  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.03, 12), rimMat);
  rim.rotation.z = Math.PI / 2;

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.2, radius * 0.2, width + 0.05, 8), tireMat);
  hub.rotation.z = Math.PI / 2;

  g.add(tire, rim, hub);
  return g;
}

export function poseCarDriver(
  rig: VehicleRig,
  steerAngle: number,
  speed: number,
  elapsedSec: number
): void {
  const wheelSpin = -steerAngle * 2.6;
  if (rig.steeringWheelGroup) {
    rig.steeringWheelGroup.rotation.z = wheelSpin;
  }
  const speedBob = Math.min(1, Math.abs(speed) / 14);
  const breath = Math.sin(elapsedSec * 2.4 + (rig.root.id % 11)) * 0.012;
  const roadJitter = Math.sin(elapsedSec * 14 + (rig.root.id % 7)) * 0.01 * speedBob;

  if (rig.driverArmL) {
    rig.driverArmL.rotation.x = -wheelSpin * 0.42 + roadJitter;
    rig.driverArmL.rotation.z = Math.max(-0.18, Math.min(0.18, -wheelSpin * 0.14));
  }
  if (rig.driverArmR) {
    rig.driverArmR.rotation.x = wheelSpin * 0.42 - roadJitter;
    rig.driverArmR.rotation.z = Math.max(-0.18, Math.min(0.18, -wheelSpin * 0.14));
  }
  if (rig.driverHeadGroup) {
    rig.driverHeadGroup.rotation.y = steerAngle * 0.65 + Math.sin(elapsedSec * 0.8 + (rig.root.id % 13)) * 0.06;
    rig.driverHeadGroup.rotation.x = breath + roadJitter * 0.7;
    rig.driverHeadGroup.rotation.z = -steerAngle * 0.12;
  }
  rig.driverGroup.rotation.z = -steerAngle * 0.1 * speedBob;
}

function buildSteeringWheel(
  radius: number,
  rimMat: THREE.MeshStandardMaterial,
  chromeMat: THREE.MeshStandardMaterial
): { holder: THREE.Group; spinGroup: THREE.Group } {
  const holder = new THREE.Group();
  holder.rotation.x = -0.32;

  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 0.24, 8), rimMat);
  column.rotation.x = Math.PI * 0.5;
  column.position.z = 0.13;
  holder.add(column);

  const spinGroup = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.026, 8, 16), rimMat);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.28, radius * 0.3, 0.045, 10), rimMat);
  hub.rotation.x = Math.PI * 0.5;
  const badge = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.12, radius * 0.12, 0.052, 8), chromeMat);
  badge.rotation.x = Math.PI * 0.5;

  const spokeTop = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.85, 0.036, 0.024), rimMat);
  const spokeBot = new THREE.Mesh(new THREE.BoxGeometry(0.038, radius * 0.92, 0.024), rimMat);
  spokeBot.position.y = -radius * 0.44;
  // Bright 12-o'clock sport stripe so wheel rotation is super readable from outside
  const topMark = new THREE.Mesh(
    new THREE.BoxGeometry(0.032, 0.055, 0.056),
    new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.35 })
  );
  topMark.position.y = radius;

  spinGroup.add(rim, hub, badge, spokeTop, spokeBot, topMark);
  holder.add(spinGroup);
  return { holder, spinGroup };
}

function buildInteriorDriver(): {
  driverGroup: THREE.Group;
  driverHeadGroup: THREE.Group;
  driverHeadMat: THREE.MeshStandardMaterial;
  driverShirtMat: THREE.MeshStandardMaterial;
  driverHairMat: THREE.MeshStandardMaterial;
  driverBeardMesh: THREE.Mesh;
  driverCapGroup: THREE.Group;
  driverArmL: THREE.Group;
  driverArmR: THREE.Group;
} {
  const driverGroup = new THREE.Group();
  const driverHeadMat = new THREE.MeshStandardMaterial({ color: '#f1c27d', roughness: 0.58 });
  const driverShirtMat = new THREE.MeshStandardMaterial({ color: '#3b82f6', roughness: 0.6 });
  const driverHairMat = new THREE.MeshStandardMaterial({ color: '#1f2937', roughness: 0.85 });
  const collarMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.55 });
  const cuffMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.55 });
  const capMat = new THREE.MeshStandardMaterial({ color: '#172554', roughness: 0.5 });

  // Broad, contoured driver torso + shoulders + collar/lapel + shirt pocket
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.44, 12), driverShirtMat);
  torso.scale.set(1.18, 1, 0.78);
  torso.position.y = 0.22;

  const chestPatch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.06), collarMat);
  chestPatch.position.set(0, 0.36, 0.155);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.025, 6, 12), driverShirtMat);
  collar.rotation.x = Math.PI * 0.5;
  collar.position.set(0, 0.44, 0.01);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.14, 10), driverHeadMat);
  neck.position.set(0, 0.49, 0);

  // Articulated Head Group (turns into corners!)
  const driverHeadGroup = new THREE.Group();
  driverHeadGroup.position.set(0, 0.56, 0.01);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.162, 14, 12), driverHeadMat);
  head.scale.set(0.95, 1.07, 1.0);
  head.position.y = 0.09;

  // Ears
  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), driverHeadMat);
  earL.scale.set(0.55, 1.0, 0.75);
  earL.position.set(0.152, 0.085, 0.0);
  const earR = earL.clone();
  earR.position.x = -0.152;

  // Nose
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.056, 0.045), driverHeadMat);
  nose.position.set(0, 0.078, 0.158);

  // Crisp Eyes + Pupils + Expressive Eyebrows + Smile
  const scleraMat = new THREE.MeshStandardMaterial({ color: '#ffffff' });
  const pupilMat = new THREE.MeshStandardMaterial({ color: '#0f172a' });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.027, 8, 6), scleraMat);
  eyeL.scale.set(1.12, 0.78, 0.5);
  eyeL.position.set(0.056, 0.105, 0.145);
  const eyeR = eyeL.clone();
  eyeR.position.x = -0.056;

  const pupL = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), pupilMat);
  pupL.position.set(0.056, 0.105, 0.155);
  const pupR = pupL.clone();
  pupR.position.x = -0.056;

  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.014, 0.02), driverHairMat);
  browL.position.set(0.056, 0.135, 0.15);
  browL.rotation.z = -0.06;
  const browR = browL.clone();
  browR.position.x = -0.056;
  browR.rotation.z = 0.06;

  const mouth = new THREE.Mesh(
    new THREE.BoxGeometry(0.062, 0.012, 0.018),
    new THREE.MeshStandardMaterial({ color: '#7f1d1d', roughness: 0.7 })
  );
  mouth.position.set(0, 0.03, 0.152);

  // Hair cap
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.168, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
    driverHairMat
  );
  hair.position.set(0, 0.10, -0.01);

  // Optional Beard / Mustache (varied per vehicle!)
  const driverBeardMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.17, 0.085, 0.09),
    driverHairMat
  );
  driverBeardMesh.position.set(0, 0.012, 0.118);
  driverBeardMesh.visible = false;

  // Optional Driver Cap (Police / Taxi / Medic)
  const driverCapGroup = new THREE.Group();
  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.162, 0.158, 0.085, 12), capMat);
  capTop.position.set(0, 0.215, 0);
  const capBrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.022, 0.12),
    new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.45 })
  );
  capBrim.position.set(0, 0.18, 0.145);
  const capBadge = new THREE.Mesh(
    new THREE.SphereGeometry(0.024, 6, 6),
    new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.7, roughness: 0.25 })
  );
  capBadge.position.set(0, 0.222, 0.16);
  driverCapGroup.add(capTop, capBrim, capBadge);
  driverCapGroup.visible = false;

  driverHeadGroup.add(
    head,
    earL,
    earR,
    nose,
    eyeL,
    eyeR,
    pupL,
    pupR,
    browL,
    browR,
    mouth,
    hair,
    driverBeardMesh,
    driverCapGroup
  );

  // Articulated Left (+X) and Right (-X) Arms with clearly visible hands reaching the steering wheel rim!
  const makeDriverArm = (side: 1 | -1) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.22, 0.40, 0.02);

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), driverShirtMat);
    armPivot.add(shoulder);

    // Upper arm angled forward toward wheel
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.048, 0.20, 8), driverShirtMat);
    upper.rotation.x = Math.PI * 0.42;
    upper.rotation.z = side * 0.14;
    upper.position.set(-side * 0.015, -0.02, 0.09);
    armPivot.add(upper);

    // Forearm sleeve reaching forward to 9/3 o'clock on wheel rim
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.04, 0.17, 8), driverShirtMat);
    forearm.rotation.x = Math.PI * 0.52;
    forearm.rotation.z = side * 0.18;
    forearm.position.set(-side * 0.042, -0.025, 0.22);
    armPivot.add(forearm);

    // Crisp wrist cuff
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.041, 0.028, 8), cuffMat);
    cuff.rotation.x = Math.PI * 0.5;
    cuff.position.set(-side * 0.056, -0.022, 0.285);
    armPivot.add(cuff);

    // Clearly visible Hand + Thumb gripping steering wheel rim!
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 8), driverHeadMat);
    hand.scale.set(0.95, 0.88, 1.15);
    hand.position.set(-side * 0.062, -0.02, 0.325);
    const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), driverHeadMat);
    thumb.position.set(-side * 0.036, 0.008, 0.325);
    armPivot.add(hand, thumb);

    return armPivot;
  };

  const driverArmL = makeDriverArm(1);
  const driverArmR = makeDriverArm(-1);

  driverGroup.add(torso, chestPatch, collar, neck, driverHeadGroup, driverArmL, driverArmR);
  return {
    driverGroup,
    driverHeadGroup,
    driverHeadMat,
    driverShirtMat,
    driverHairMat,
    driverBeardMesh,
    driverCapGroup,
    driverArmL,
    driverArmR,
  };
}

export function buildVehicleModel(type: VehicleType, colorHex: string): VehicleRig {
  const root = new THREE.Group();
  const chassisGroup = new THREE.Group();
  root.add(chassisGroup);

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    roughness: 0.22,
    metalness: 0.45,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.28,
  });
  // Crystal-clear tinted automotive glass with crisp clearcoat sky reflections so left-hand drivers remain clearly visible!
  const clearGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#dbeafe',
    roughness: 0.04,
    metalness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.35,
    transparent: true,
    opacity: 0.21,
    depthWrite: false,
  });
  const interiorMat = new THREE.MeshStandardMaterial({ color: '#18202c', roughness: 0.88 });
  const bumperMat = new THREE.MeshStandardMaterial({ color: '#161b24', roughness: 0.58, metalness: 0.26 });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: '#f1f5f9',
    roughness: 0.12,
    metalness: 0.96,
    envMapIntensity: 1.45,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#fffbeb',
    emissive: '#fef3c7',
    emissiveIntensity: 0.45,
    roughness: 0.14,
    metalness: 0.2,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: '#dc2626',
    emissive: '#ef4444',
    emissiveIntensity: 0.4,
    roughness: 0.18,
    metalness: 0.15,
  });

  const wheels: THREE.Group[] = [];
  const frontSteerPivots: THREE.Group[] = [];
  const {
    driverGroup,
    driverHeadGroup,
    driverHeadMat,
    driverShirtMat,
    driverHairMat,
    driverBeardMesh,
    driverCapGroup,
    driverArmL,
    driverArmR,
  } = buildInteriorDriver();
  let steeringWheelGroup: THREE.Group | undefined;

  if (type === 'motorcycle' || type === 'hondairani') {
    const isHonda = type === 'hondairani';
    const frameColor = isHonda ? '#111827' : bodyMat;
    const frameMat = isHonda ? new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.7 }) : bodyMat;
    const bodyMesh = new THREE.Mesh(
      new THREE.BoxGeometry(isHonda ? 0.34 : 0.42, isHonda ? 0.28 : 0.36, isHonda ? 1.48 : 1.55),
      frameMat
    );
    bodyMesh.position.set(0, 0.64, 0);
    bodyMesh.castShadow = true;
    chassisGroup.add(bodyMesh);

    const tank = new THREE.Mesh(new THREE.BoxGeometry(isHonda ? 0.42 : 0.46, 0.24, isHonda ? 0.58 : 0.56), bodyMat);
    tank.position.set(0, 0.87, 0.18);
    chassisGroup.add(tank);

    if (isHonda) {
      // Signature white/gold Honda CG 125 Irani tank stripes & twin chrome rear shocks
      const stripeMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.3 });
      const stripeL = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 0.48), stripeMat);
      stripeL.position.set(0, 0.89, 0.18);
      chassisGroup.add(stripeL);
      for (const sx of [-0.18, 0.18]) {
        const shock = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.44, 6), chromeMat);
        shock.position.set(sx, 0.56, -0.52);
        shock.rotation.x = 0.25;
        chassisGroup.add(shock);
      }
    }

    const seat = new THREE.Mesh(new THREE.BoxGeometry(isHonda ? 0.36 : 0.38, 0.13, isHonda ? 0.72 : 0.64), bumperMat);
    seat.position.set(0, 0.85, -0.34);
    chassisGroup.add(seat);

    const exhaust = new THREE.Mesh(
      new THREE.CylinderGeometry(isHonda ? 0.055 : 0.06, isHonda ? 0.065 : 0.07, isHonda ? 1.05 : 0.85, 8),
      chromeMat
    );
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(0.24, 0.42, -0.42);
    chassisGroup.add(exhaust);

    driverGroup.visible = false;

    const frontPivot = new THREE.Group();
    frontPivot.position.set(0, 0.36, 0.72);
    const fw = createWheel(isHonda ? 0.35 : 0.36, isHonda ? 0.14 : 0.18);
    const handlebar = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.05, 0.05), chromeMat);
    handlebar.position.set(0, 0.62, -0.08);
    const gripMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.85 });
    const gripL = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.16, 8), gripMat);
    gripL.rotation.z = Math.PI / 2;
    gripL.position.set(-0.33, 0.62, -0.08);
    const gripR = gripL.clone();
    gripR.position.x = 0.33;
    const fork = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, 0.1), chromeMat);
    fork.position.set(0, 0.32, -0.04);
    const headlight = isHonda
      ? new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 12), headlightMat)
      : new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.12), headlightMat);
    if (isHonda) {
      headlight.rotation.x = Math.PI / 2;
      headlight.position.set(0, 0.52, 0.06);
      const amberMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#f59e0b', emissiveIntensity: 0.25 });
      const blinkL = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), amberMat);
      blinkL.position.set(-0.16, 0.52, 0.04);
      const blinkR = blinkL.clone();
      blinkR.position.x = 0.16;
      frontPivot.add(blinkL, blinkR);
    } else {
      headlight.position.set(0, 0.5, 0.06);
    }
    frontPivot.add(fw, handlebar, gripL, gripR, fork, headlight);
    chassisGroup.add(frontPivot);
    frontSteerPivots.push(frontPivot);
    wheels.push(fw);

    // Full articulated NPC motorcycle rider whose hands grip the handlebars!
    const motoRiderRig = buildHumanoidModel(
      {
        outfitStyle: isHonda ? 'kurdish' : 'casual',
        shirtColor: isHonda ? '#334155' : '#0f172a',
        pantsColor: '#1e293b',
        sashColor: '#dc2626',
        skinColor: '#f1c27d',
        hairColor: '#1f2937',
        hatStyle: isHonda ? 'jamadani' : 'beanie',
        hatColor: isHonda ? '#f8fafc' : '#dc2626',
        glasses: !isHonda,
      },
      { shadow: false, hasBeard: isHonda }
    );
    motoRiderRig.root.position.set(0, 0.08, 0);
    poseMotorcycleRider(motoRiderRig, 0);
    motoRiderRig.root.visible = false;
    chassisGroup.add(motoRiderRig.root);

    const rw = createWheel(isHonda ? 0.35 : 0.36, isHonda ? 0.16 : 0.22);
    rw.position.set(0, 0.36, -0.72);
    chassisGroup.add(rw);
    wheels.push(rw);

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.08), taillightMat);
    tail.position.set(0, 0.78, -0.8);
    chassisGroup.add(tail);

    return {
      root,
      chassisGroup,
      bodyMesh,
      bodyMat,
      wheels,
      frontSteerPivots,
      headlightMat,
      taillightMat,
      driverGroup,
      driverHeadMat,
      driverShirtMat,
      motoRiderRig,
      riderSeatOffset: new THREE.Vector3(0, 0.88, -0.15),
      cameraHeight: 1.5,
      halfWidth: 0.55,
      halfLength: 1.1,
    };
  }

  const isBus = type === 'bus';
  const isAmbulance = type === 'ambulance';
  const isSports = type === 'sports';
  const isBmw = type === 'bmw770i';
  const isVectra = type === 'vectra';
  const isMarziya = type === 'marziya';
  const isPickup = type === 'pickup' || isMarziya;
  const isPolice = type === 'police';

  const w = isBus ? 2.45 : isAmbulance ? 2.25 : isMarziya ? 2.15 : isPickup ? 2.1 : isBmw ? 2.04 : 1.98;
  const len = isBus ? 7.2 : isAmbulance ? 5.15 : isMarziya ? 4.75 : isBmw ? 4.65 : isSports || isVectra ? 4.35 : isPickup ? 4.6 : 4.25;
  const h = isBus ? 1.05 : isAmbulance ? 0.74 : isSports ? 0.58 : isBmw ? 0.62 : isMarziya ? 0.78 : isPickup ? 0.76 : 0.68;
  const wheelR = isBus ? 0.48 : isAmbulance ? 0.42 : isMarziya ? 0.45 : isPickup ? 0.44 : 0.38;

  const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, len), bodyMat);
  bodyMesh.position.y = wheelR + h * 0.5 + 0.06;
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  chassisGroup.add(bodyMesh);

  let sirenRedMat: THREE.MeshStandardMaterial | undefined;
  let sirenBlueMat: THREE.MeshStandardMaterial | undefined;
  let driverDoorPivot: THREE.Group | undefined;
  let passengerDoorPivot: THREE.Group | undefined;
  let rearDoorLeftPivot: THREE.Group | undefined;
  let rearDoorRightPivot: THREE.Group | undefined;
  let taxiSignGroup: THREE.Group | undefined;
  let doorStripeMat: THREE.MeshStandardMaterial | undefined;
  if (isPolice) {
    doorStripeMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 });
    const doorStripe = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.03, h * 0.9, len * 0.42),
      doorStripeMat
    );
    doorStripe.position.y = bodyMesh.position.y;
    chassisGroup.add(doorStripe);
  }

  if (isBus) {
    // Open-window Metro Bus cabin with roof, pillars, steering wheel & visible driver + passenger seats!
    const roofY = bodyMesh.position.y + h * 0.5 + 1.08;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, len * 0.98), bodyMat);
    roof.position.set(0, roofY, 0);
    roof.castShadow = true;

    const roofAC = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.22, 2.2),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.6 })
    );
    roofAC.position.set(0, roofY + 0.18, -0.4);

    // 4 Corner + 4 Mid Pillars
    for (const px of [-w * 0.46, w * 0.46]) {
      for (const pz of [-len * 0.46, -len * 0.15, len * 0.15, len * 0.46]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.08, 0.16), bodyMat);
        pillar.position.set(px, bodyMesh.position.y + h * 0.5 + 0.54, pz);
        chassisGroup.add(pillar);
      }
    }

    // Transparent panoramic bus windows
    const glassShell = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, 0.98, len * 0.94), clearGlassMat);
    glassShell.position.set(0, bodyMesh.position.y + h * 0.5 + 0.52, 0);
    glassShell.renderOrder = 2;

    // Left-hand driver (+X) inside Bus front seat with visible hands on spinning steering wheel!
    const busBaseY = bodyMesh.position.y + h * 0.5;
    driverGroup.position.set(0.55, busBaseY + 0.06, len * 0.34);
    const busDash = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 0.34, 0.32), interiorMat);
    busDash.position.set(0, busBaseY + 0.28, len * 0.43);
    const busSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.12), interiorMat);
    busSeat.position.set(0.55, busBaseY + 0.28, len * 0.34 - 0.22);
    const busWheel = buildSteeringWheel(0.18, interiorMat, chromeMat);
    busWheel.holder.position.set(0.55, busBaseY + 0.44, len * 0.34 + 0.30);
    steeringWheelGroup = busWheel.spinGroup;

    chassisGroup.add(roof, roofAC, glassShell, busDash, busSeat, driverGroup, busWheel.holder);

    // Hinged LEFT-side (+X) driver cab door for bus
    driverDoorPivot = new THREE.Group();
    driverDoorPivot.position.set(w * 0.5, bodyMesh.position.y, len * 0.44);
    const busDoorLen = 1.05;
    const busDoorLower = new THREE.Mesh(new THREE.BoxGeometry(0.08, h * 0.92, busDoorLen), bodyMat);
    busDoorLower.position.set(-0.02, 0, -busDoorLen * 0.5);
    const busDoorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.9, busDoorLen * 0.84), clearGlassMat);
    busDoorGlass.position.set(-0.03, h * 0.5 + 0.48, -busDoorLen * 0.5);
    const busDoorTop = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, busDoorLen), bodyMat);
    busDoorTop.position.set(-0.02, h * 0.5 + 0.98, -busDoorLen * 0.5);
    const busHandle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.24), chromeMat);
    busHandle.position.set(0.04, h * 0.2, -busDoorLen * 0.8);
    driverDoorPivot.add(busDoorLower, busDoorGlass, busDoorTop, busHandle);
    chassisGroup.add(driverDoorPivot);
  } else if (isAmbulance) {
    // Kurdistan 122 Emergency Ambulance Box Van with Red Crosses, Siren Bar & Hinged Rear Doors
    const baseTopY = bodyMesh.position.y + h * 0.5;
    const whiteMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.3 });
    const emsRedMat = new THREE.MeshStandardMaterial({
      color: '#dc2626',
      emissive: '#ef4444',
      emissiveIntensity: 0.3,
      roughness: 0.3,
    });
    const cabLen = 1.55;
    const cabH = 0.92;
    const cabZ = len * 0.5 - cabLen * 0.5 - 0.55;

    // Front Cab & Transparent Windshield
    const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.12, cabLen), whiteMat);
    cabRoof.position.set(0, baseTopY + cabH, cabZ);
    const windGlass = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, cabH * 0.82, cabLen * 0.86), clearGlassMat);
    windGlass.position.set(0, baseTopY + cabH * 0.45, cabZ);
    windGlass.renderOrder = 2;
    for (const px of [-w * 0.42, w * 0.42]) {
      const pFront = new THREE.Mesh(new THREE.BoxGeometry(0.11, cabH, 0.11), whiteMat);
      pFront.position.set(px, baseTopY + cabH * 0.5, cabZ + cabLen * 0.42);
      chassisGroup.add(pFront);
    }

    // Rear Medical Patient Box (open-ended at back behind hinged rear doors!)
    const boxLen = 3.05;
    const boxH = 1.24;
    const boxZ = -len * 0.5 + boxLen * 0.5;
    const boxRoof = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, boxLen), whiteMat);
    boxRoof.position.set(0, baseTopY + boxH, boxZ);
    const boxWallL = new THREE.Mesh(new THREE.BoxGeometry(0.1, boxH, boxLen), whiteMat);
    boxWallL.position.set(-w * 0.5 + 0.05, baseTopY + boxH * 0.5, boxZ);
    const boxWallR = boxWallL.clone();
    boxWallR.position.x = w * 0.5 - 0.05;
    const boxFront = new THREE.Mesh(new THREE.BoxGeometry(w, boxH, 0.1), whiteMat);
    boxFront.position.set(0, baseTopY + boxH * 0.5, boxZ + boxLen * 0.5 - 0.05);

    // High-Vis Red Stripe & Side/Roof Red Crosses
    const sideStripe = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.14, len * 0.92), emsRedMat);
    sideStripe.position.set(0, bodyMesh.position.y + 0.06, 0);
    for (const sx of [-w * 0.5 - 0.02, w * 0.5 + 0.02]) {
      const ch = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.68), emsRedMat);
      ch.position.set(sx, baseTopY + boxH * 0.55, boxZ);
      const cv = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.68, 0.22), emsRedMat);
      cv.position.set(sx, baseTopY + boxH * 0.55, boxZ);
      chassisGroup.add(ch, cv);
    }
    const roofCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 0.28), emsRedMat);
    roofCrossH.position.set(0, baseTopY + boxH + 0.08, boxZ);
    const roofCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.92), emsRedMat);
    roofCrossV.position.set(0, baseTopY + boxH + 0.08, boxZ);

    // Flashing Red & Blue Roof Siren Bar
    sirenRedMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 0.6 });
    sirenBlueMat = new THREE.MeshStandardMaterial({ color: '#3b82f6', emissive: '#3b82f6', emissiveIntensity: 0.6 });
    const sirenBase = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 0.3), bumperMat);
    sirenBase.position.set(0, baseTopY + boxH + 0.1, boxZ + boxLen * 0.4);
    const redLamp = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.26), sirenRedMat);
    redLamp.position.set(-0.32, sirenBase.position.y + 0.05, sirenBase.position.z);
    const blueLamp = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.26), sirenBlueMat);
    blueLamp.position.set(0.32, sirenBase.position.y + 0.05, sirenBase.position.z);

    // Hinged Rear Double Doors for Stretcher Loading
    rearDoorLeftPivot = new THREE.Group();
    rearDoorLeftPivot.position.set(-w * 0.48, baseTopY, -len * 0.5);
    const rdL = new THREE.Mesh(new THREE.BoxGeometry(w * 0.47, boxH, 0.08), whiteMat);
    rdL.position.set(w * 0.235, boxH * 0.5, 0);
    const rdStripeL = new THREE.Mesh(new THREE.BoxGeometry(w * 0.46, 0.14, 0.1), emsRedMat);
    rdStripeL.position.set(w * 0.235, 0.22, 0);
    rearDoorLeftPivot.add(rdL, rdStripeL);

    rearDoorRightPivot = new THREE.Group();
    rearDoorRightPivot.position.set(w * 0.48, baseTopY, -len * 0.5);
    const rdR = new THREE.Mesh(new THREE.BoxGeometry(w * 0.47, boxH, 0.08), whiteMat);
    rdR.position.set(-w * 0.235, boxH * 0.5, 0);
    const rdStripeR = new THREE.Mesh(new THREE.BoxGeometry(w * 0.46, 0.14, 0.1), emsRedMat);
    rdStripeR.position.set(-w * 0.235, 0.22, 0);
    rearDoorRightPivot.add(rdR, rdStripeR);

    // Left-hand (+X) EMS driver with visible hands gripping spinning steering wheel!
    const ambDash = new THREE.Mesh(new THREE.BoxGeometry(w * 0.8, 0.26, 0.26), interiorMat);
    ambDash.position.set(0, baseTopY + 0.18, cabZ + cabLen * 0.34);
    const ambSeatL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.12), interiorMat);
    ambSeatL.position.set(0.48, baseTopY + 0.24, cabZ - 0.22);
    const ambSeatR = ambSeatL.clone();
    ambSeatR.position.x = -0.48;
    const ambWheel = buildSteeringWheel(0.165, interiorMat, chromeMat);
    ambWheel.holder.position.set(0.48, baseTopY + 0.38, cabZ + 0.28);
    steeringWheelGroup = ambWheel.spinGroup;

    driverGroup.position.set(0.48, baseTopY + 0.02, cabZ - 0.02);
    driverGroup.scale.setScalar(0.95);
    driverShirtMat.color.set('#0d9488');
    driverCapGroup.visible = true;

    chassisGroup.add(
      cabRoof,
      windGlass,
      ambDash,
      ambSeatL,
      ambSeatR,
      ambWheel.holder,
      boxRoof,
      boxWallL,
      boxWallR,
      boxFront,
      sideStripe,
      roofCrossH,
      roofCrossV,
      sirenBase,
      redLamp,
      blueLamp,
      rearDoorLeftPivot,
      rearDoorRightPivot,
      driverGroup
    );
  } else {
    // Open-cabin Car with Roof, 4 Corner Pillars, Transparent Glass, Seats, Steering Wheel & Visible Driver!
    const cabW = w * 0.84;
    const cabH = isSports ? 0.56 : 0.68;
    const cabLen = isPickup ? len * 0.38 : isSports ? len * 0.48 : len * 0.54;
    const cabZ = isPickup ? 0.38 : -0.14;
    const baseTopY = bodyMesh.position.y + h * 0.5;
    const roofColor = isPolice ? '#f8fafc' : colorHex;
    const roofMat = isPolice ? new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.3 }) : bodyMat;

    const roof = new THREE.Mesh(new THREE.BoxGeometry(cabW, 0.1, cabLen), roofMat);
    roof.position.set(0, baseTopY + cabH, cabZ);
    roof.castShadow = true;
    chassisGroup.add(roof);

    // 4 Corner Cabin Pillars
    for (const px of [-cabW * 0.45, cabW * 0.45]) {
      for (const pz of [cabZ - cabLen * 0.44, cabZ + cabLen * 0.44]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.1, cabH, 0.1), roofMat);
        pillar.position.set(px, baseTopY + cabH * 0.5, pz);
        chassisGroup.add(pillar);
      }
    }

    // Transparent Glass Enclosure
    const glassBand = new THREE.Mesh(new THREE.BoxGeometry(cabW * 0.96, cabH * 0.9, cabLen * 0.92), clearGlassMat);
    glassBand.position.set(0, baseTopY + cabH * 0.5, cabZ);
    glassBand.renderOrder = 2;
    chassisGroup.add(glassBand);

    // Articulated LEFT-Side (+X) Driver Door (hinged at front-left pillar so it swings outward smoothly!)
    driverDoorPivot = new THREE.Group();
    const doorLen = cabLen * 0.84;
    driverDoorPivot.position.set(w * 0.5, bodyMesh.position.y, cabZ + cabLen * 0.42);
    const doorPanel = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, h * 0.88, doorLen),
      doorStripeMat ?? bodyMat
    );
    doorPanel.position.set(-0.02, 0, -doorLen * 0.5);
    doorPanel.castShadow = true;
    const doorWindow = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, cabH * 0.8, doorLen * 0.84),
      clearGlassMat
    );
    doorWindow.position.set(-0.07, h * 0.5 + cabH * 0.44, -doorLen * 0.5);
    doorWindow.renderOrder = 2;
    const doorTopFrame = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, doorLen), roofMat);
    doorTopFrame.position.set(-0.07, h * 0.5 + cabH * 0.88, -doorLen * 0.5);
    const doorRearFrame = new THREE.Mesh(new THREE.BoxGeometry(0.07, cabH * 0.88, 0.08), roofMat);
    doorRearFrame.position.set(-0.07, h * 0.5 + cabH * 0.44, -doorLen + 0.04);
    const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.22), chromeMat);
    doorHandle.position.set(0.04, h * 0.24, -doorLen * 0.78);
    driverDoorPivot.add(doorPanel, doorWindow, doorTopFrame, doorRearFrame, doorHandle);
    chassisGroup.add(driverDoorPivot);

    // Articulated RIGHT-Side (-X) Front Passenger Door (for Taxi & passenger boarding!)
    passengerDoorPivot = new THREE.Group();
    passengerDoorPivot.position.set(-w * 0.5, bodyMesh.position.y, cabZ + cabLen * 0.42);
    const pDoorPanel = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, h * 0.88, doorLen),
      doorStripeMat ?? bodyMat
    );
    pDoorPanel.position.set(0.02, 0, -doorLen * 0.5);
    pDoorPanel.castShadow = true;
    const pDoorWindow = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, cabH * 0.8, doorLen * 0.84),
      clearGlassMat
    );
    pDoorWindow.position.set(0.07, h * 0.5 + cabH * 0.44, -doorLen * 0.5);
    pDoorWindow.renderOrder = 2;
    const pDoorTopFrame = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, doorLen), roofMat);
    pDoorTopFrame.position.set(0.07, h * 0.5 + cabH * 0.88, -doorLen * 0.5);
    const pDoorRearFrame = new THREE.Mesh(new THREE.BoxGeometry(0.07, cabH * 0.88, 0.08), roofMat);
    pDoorRearFrame.position.set(0.07, h * 0.5 + cabH * 0.44, -doorLen + 0.04);
    const pDoorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.22), chromeMat);
    pDoorHandle.position.set(-0.04, h * 0.24, -doorLen * 0.78);
    passengerDoorPivot.add(pDoorPanel, pDoorWindow, pDoorTopFrame, pDoorRearFrame, pDoorHandle);
    chassisGroup.add(passengerDoorPivot);

    // Side Wing Mirrors for sharper automotive silhouette
    for (const mx of [-w * 0.54, w * 0.54]) {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.16), bumperMat);
      mirror.position.set(mx, baseTopY + 0.14, cabZ + cabLen * 0.36);
      chassisGroup.add(mirror);
    }

    // Interior Left-Hand (+X) Driver Seat + Right (-X) Passenger Seat + Dashboard + Spinning Steering Wheel!
    const driverScale = isSports ? 0.86 : 0.94;
    const dashBoard = new THREE.Mesh(new THREE.BoxGeometry(cabW * 0.88, 0.22, 0.26), interiorMat);
    dashBoard.position.set(0, baseTopY + 0.12, cabZ + cabLen * 0.34);
    const clusterGlow = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.06, 0.04),
      new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#38bdf8',
        emissiveIntensity: 0.45,
        roughness: 0.25,
      })
    );
    clusterGlow.position.set(0.32, baseTopY + 0.21, cabZ + cabLen * 0.32);

    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.46, 0.12), interiorMat);
    seatBack.position.set(0.32, baseTopY + 0.20, cabZ - 0.18);
    const headRestL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.1), interiorMat);
    headRestL.position.set(0.32, baseTopY + 0.49, cabZ - 0.20);
    const passengerSeatBack = seatBack.clone();
    passengerSeatBack.position.x = -0.32;
    const headRestR = headRestL.clone();
    headRestR.position.x = -0.32;

    const carWheel = buildSteeringWheel(isSports ? 0.145 : 0.155, interiorMat, chromeMat);
    carWheel.holder.position.set(0.32, baseTopY - 0.02 + 0.375 * driverScale, cabZ + 0.02 + 0.295 * driverScale);
    steeringWheelGroup = carWheel.spinGroup;
    chassisGroup.add(dashBoard, clusterGlow, seatBack, headRestL, passengerSeatBack, headRestR, carWheel.holder);

    // Illuminated TAXI Roof Topper (shown when spawned as AI Taxi cab)
    taxiSignGroup = new THREE.Group();
    taxiSignGroup.position.set(0, baseTopY + cabH + 0.14, cabZ + 0.06);
    const taxiBase = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.06, 0.32), bumperMat);
    const taxiGlow = new THREE.Mesh(
      new THREE.BoxGeometry(0.64, 0.17, 0.24),
      new THREE.MeshStandardMaterial({
        color: '#fde047',
        emissive: '#facc15',
        emissiveIntensity: 1.4,
        roughness: 0.25,
      })
    );
    taxiGlow.position.y = 0.1;
    const taxiStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.06, 0.25),
      new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.4 })
    );
    taxiStrip.position.y = 0.1;
    taxiSignGroup.add(taxiBase, taxiGlow, taxiStrip);
    taxiSignGroup.visible = false;
    chassisGroup.add(taxiSignGroup);

    driverGroup.position.set(0.32, baseTopY - 0.02, cabZ + 0.02);
    driverGroup.scale.setScalar(driverScale);
    if (isPolice) driverCapGroup.visible = true;
    chassisGroup.add(driverGroup);

    if (isSports) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, 0.08, 0.34), bumperMat);
      wing.position.set(0, baseTopY + 0.26, -len * 0.44);
      const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.16), bumperMat);
      strutL.position.set(-0.55, baseTopY + 0.12, -len * 0.44);
      const strutR = strutL.clone();
      strutR.position.x = 0.55;
      chassisGroup.add(wing, strutL, strutR);
    }

    if (isPickup) {
      const bed = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, 0.18, len * 0.4), bumperMat);
      bed.position.set(0, baseTopY + 0.02, -len * 0.26);
      chassisGroup.add(bed);
    }

    if (isMarziya) {
      // Iconic Land Cruiser / Marziya chrome front bull-bar, desert stripe, rear roll-bar & cargo rails
      const bullBar = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 0.34, 0.1), chromeMat);
      bullBar.position.set(0, bodyMesh.position.y + 0.02, len * 0.5 + 0.14);
      const stripeMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.4 });
      const stripeL = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, 0.1, len * 0.86), stripeMat);
      stripeL.position.set(0, bodyMesh.position.y + 0.08, -0.05);
      const rollbarL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.72, 8), chromeMat);
      rollbarL.position.set(-w * 0.38, baseTopY + 0.34, -len * 0.08);
      const rollbarR = rollbarL.clone();
      rollbarR.position.x = w * 0.38;
      const rollbarTop = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, w * 0.76, 8), chromeMat);
      rollbarTop.rotation.z = Math.PI / 2;
      rollbarTop.position.set(0, baseTopY + 0.68, -len * 0.08);
      chassisGroup.add(bullBar, stripeL, rollbarL, rollbarR, rollbarTop);
    }

    if (isBmw) {
      // Signature BMW 770i twin kidney grille + 4 angel-eye halo headlamps + dual exhausts
      for (const gx of [-0.24, 0.24]) {
        const kidney = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.08), chromeMat);
        kidney.position.set(gx, bodyMesh.position.y + 0.04, len * 0.5 + 0.02);
        const kidneyIn = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.09), bumperMat);
        kidneyIn.position.copy(kidney.position);
        chassisGroup.add(kidney, kidneyIn);
      }
      for (const ex of [-0.52, 0.52]) {
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.18, 8), chromeMat);
        tip.rotation.x = Math.PI / 2;
        tip.position.set(ex, wheelR + 0.02, -len * 0.5 - 0.05);
        chassisGroup.add(tip);
      }
    }

    if (isVectra) {
      // Classic Opel Vectra chrome V-grille bar & sleek rear trunk lip spoiler
      const grillePlate = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.18, 0.06), bumperMat);
      grillePlate.position.set(0, bodyMesh.position.y + 0.04, len * 0.5 + 0.01);
      const grilleBar = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.045, 0.08), chromeMat);
      grilleBar.position.set(0, bodyMesh.position.y + 0.06, len * 0.5 + 0.02);
      const lip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, 0.07, 0.18), bodyMat);
      lip.position.set(0, baseTopY + 0.04, -len * 0.46);
      chassisGroup.add(grillePlate, grilleBar, lip);
    }

    if (isPolice) {
      sirenRedMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 0.5 });
      sirenBlueMat = new THREE.MeshStandardMaterial({ color: '#3b82f6', emissive: '#3b82f6', emissiveIntensity: 0.5 });
      const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 0.28), bumperMat);
      barBase.position.set(0, baseTopY + cabH + 0.08, cabZ);
      const redLamp = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.24), sirenRedMat);
      redLamp.position.set(-0.28, barBase.position.y + 0.05, cabZ);
      const blueLamp = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.24), sirenBlueMat);
      blueLamp.position.set(0.28, barBase.position.y + 0.05, cabZ);
      chassisGroup.add(barBase, redLamp, blueLamp);
    }
  }

  // Bumpers & Headlights / Taillights
  const fBump = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.22, 0.18), bumperMat);
  fBump.position.set(0, wheelR + 0.06, len * 0.5 + 0.02);
  const rBump = fBump.clone();
  rBump.position.z = -len * 0.5 - 0.02;
  chassisGroup.add(fBump, rBump);

  const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.08), headlightMat);
  hlL.position.set(-w * 0.33, bodyMesh.position.y + 0.04, len * 0.5 + 0.01);
  const hlR = hlL.clone();
  hlR.position.x = w * 0.33;

  const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.08), taillightMat);
  tlL.position.set(-w * 0.33, bodyMesh.position.y + 0.04, -len * 0.5 - 0.01);
  const tlR = tlL.clone();
  tlR.position.x = w * 0.33;
  chassisGroup.add(hlL, hlR, tlL, tlR);

  // 4 Wheels
  const wheelZ = len * 0.32;
  const wheelX = w * 0.5 + 0.04;
  const positions: Array<[number, number, boolean]> = [
    [-wheelX, wheelZ, true],
    [wheelX, wheelZ, true],
    [-wheelX, -wheelZ, false],
    [wheelX, -wheelZ, false],
  ];
  for (const [wx, wz, isFront] of positions) {
    const wheel = createWheel(wheelR, 0.28);
    if (isFront) {
      const pivot = new THREE.Group();
      pivot.position.set(wx, wheelR, wz);
      pivot.add(wheel);
      chassisGroup.add(pivot);
      frontSteerPivots.push(pivot);
    } else {
      wheel.position.set(wx, wheelR, wz);
      chassisGroup.add(wheel);
    }
    wheels.push(wheel);
  }

  // Soft grounded chassis under-shadow + front/rear license plates for realism
  const underShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 1.18, len * 1.08),
    new THREE.MeshBasicMaterial({
      color: '#020617',
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    })
  );
  underShadow.rotation.x = -Math.PI / 2;
  underShadow.position.y = 0.03;
  root.add(underShadow);

  const plateMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 });
  const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.04), plateMat);
  frontPlate.position.set(0, wheelR + 0.06, len * 0.5 + 0.11);
  const rearPlate = frontPlate.clone();
  rearPlate.position.z = -len * 0.5 - 0.11;
  chassisGroup.add(frontPlate, rearPlate);

  return {
    root,
    chassisGroup,
    bodyMesh,
    bodyMat,
    wheels,
    frontSteerPivots,
    headlightMat,
    taillightMat,
    sirenRedMat,
    sirenBlueMat,
    driverGroup,
    driverHeadGroup,
    driverHeadMat,
    driverShirtMat,
    driverHairMat,
    driverBeardMesh,
    driverCapGroup,
    driverArmL,
    driverArmR,
    steeringWheelGroup,
    driverDoorPivot,
    passengerDoorPivot,
    rearDoorLeftPivot,
    rearDoorRightPivot,
    taxiSignGroup,
    riderSeatOffset: new THREE.Vector3(0, bodyMesh.position.y + h * 0.5 + 0.25, 0.2),
    cameraHeight: isBus ? 2.6 : isAmbulance ? 2.15 : 1.45,
    halfWidth: w * 0.5 + 0.15,
    halfLength: len * 0.5 + 0.15,
  };
}

import * as THREE from 'three';
import { ActiveGadget, NpcVariant, PlayerCustomization, VehicleType } from './types';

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
  driverHeadMat: THREE.MeshStandardMaterial;
  driverShirtMat: THREE.MeshStandardMaterial;
  driverDoorPivot?: THREE.Group;
  riderSeatOffset: THREE.Vector3;
  cameraHeight: number;
  halfWidth: number;
  halfLength: number;
}

export function buildHumanoidModel(
  custom: PlayerCustomization,
  options?: {
    isPolice?: boolean;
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
    roughness: 0.62,
    metalness: 0.02,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: options?.isPolice ? '#1e3a8a' : custom.shirtColor,
    roughness: isWoman ? 0.44 : 0.62,
    metalness: isWoman ? 0.14 : 0.05,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: options?.isPolice ? '#0f172a' : custom.pantsColor,
    roughness: 0.78,
    metalness: 0.03,
  });
  const hairMat = new THREE.MeshStandardMaterial({ color: custom.hairColor, roughness: 0.82 });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: isWoman ? '#fef3c7' : options?.isPolice ? '#111827' : '#e2e8f0',
    roughness: 0.42,
    metalness: 0.1,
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

  if (options?.isPolice) {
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
    // Inner light shirt placket / Chokha lapel detail
    const undershirtMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.72 });
    const chestPlacket = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.032, 0.26, 8), undershirtMat);
    chestPlacket.scale.set(1.3, 1, 0.35);
    chestPlacket.position.set(0, 1.22, 0.175);
    bodyGroup.add(chestPlacket);
  }

  // Flowing Kurdish Woman Kras Skirt (کراس و کەوا) with delicate gold hem
  if (isWoman && isKurdish) {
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
    bodyGroup.add(skirtMesh, hemTrim);
  }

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

  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.016, 0.022), browMat);
  browL.position.set(-0.07, 0.285, 0.176);
  browL.rotation.z = 0.08;
  const browR = browL.clone();
  browR.position.x = 0.07;
  browR.rotation.z = -0.08;

  // Sculpted Nose Bridge
  const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.024, 0.072, 6), skinMat);
  nose.rotation.x = -0.24;
  nose.position.set(0, 0.192, 0.194);

  // Expressive Mouth / Lips
  const mouth = new THREE.Mesh(
    new THREE.BoxGeometry(isWoman ? 0.072 : 0.084, 0.018, 0.024),
    new THREE.MeshStandardMaterial({ color: isWoman ? '#be185d' : '#9a3412', roughness: 0.42 })
  );
  mouth.position.set(0, 0.116, 0.176);

  headGroup.add(scleraL, scleraR, irisL, irisR, pupilL, pupilR, browL, browR, nose, mouth);

  if (options?.hasBeard && !isWoman && !isChild) {
    const jawBeard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.168, 0.122, 0.115, 12, 1, false, -Math.PI * 0.4, Math.PI * 0.8),
      hairMat
    );
    jawBeard.scale.set(0.96, 1, 0.98);
    jawBeard.position.set(0, 0.1, 0.018);
    const mustache = new THREE.Mesh(new THREE.BoxGeometry(0.094, 0.019, 0.028), hairMat);
    mustache.position.set(0, 0.142, 0.18);
    headGroup.add(jawBeard, mustache);
  }

  // Volumetric Hair Cap + Flowing Hair /Lachik for Women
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
  headGroup.add(hairCrown, hairBack);

  if (!isWoman) {
    const hairFrontSweep = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.12), hairMat);
    hairFrontSweep.position.set(0, 0.405, 0.105);
    hairFrontSweep.rotation.x = -0.22;
    headGroup.add(hairFrontSweep);
  }

  if (isWoman) {
    const sideLockL = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.36, 8), hairMat);
    sideLockL.position.set(-0.16, 0.11, -0.02);
    const sideLockR = sideLockL.clone();
    sideLockR.position.x = 0.16;
    headGroup.add(sideLockL, sideLockR);

    if (options?.hasLachik) {
      const lachikMat = new THREE.MeshStandardMaterial({
        color: custom.hatColor || '#f8fafc',
        roughness: 0.42,
        transparent: true,
        opacity: 0.92,
      });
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
      headGroup.add(veilDome, veilDrape, goldBand);
    }
  }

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
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.11, 0.094), skinMat);
    hand.position.y = -0.22;
    const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.055, 0.036), skinMat);
    thumb.position.set(xOffset < 0 ? 0.044 : -0.044, -0.2, 0.04);

    forearm.add(lowerSleeve, wristCuff, hand, thumb);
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

    const shoeUpper = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.086, 0.24), shoeMat);
    shoeUpper.position.set(0, -0.36, 0.028);
    const shoeToe = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), shoeMat);
    shoeToe.scale.set(1, 0.54, 1.0);
    shoeToe.position.set(0, -0.37, 0.12);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.172, 0.032, 0.275), soleMat);
    sole.position.set(0, -0.405, 0.036);

    shin.add(shinMesh, shoeUpper, shoeToe, sole);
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

export function applyCustomizationToRig(rig: HumanoidRig, custom: PlayerCustomization) {
  const isKurdish = (custom.outfitStyle ?? 'kurdish') === 'kurdish';
  rig.shirtMat.color.set(custom.shirtColor);
  rig.pantsMat.color.set(custom.pantsColor);
  rig.sashMat.color.set(custom.sashColor ?? '#dc2626');
  rig.sashMesh.visible = isKurdish;
  rig.leftLegMesh.scale.set(isKurdish ? 1.26 : 1, 1, isKurdish ? 1.22 : 1);
  rig.rightLegMesh.scale.set(isKurdish ? 1.26 : 1, 1, isKurdish ? 1.22 : 1);
  rig.leftShinMesh.scale.set(isKurdish ? 1.24 : 1, 1, isKurdish ? 1.2 : 1);
  rig.rightShinMesh.scale.set(isKurdish ? 1.24 : 1, 1, isKurdish ? 1.2 : 1);
  rig.skinMat.color.set(custom.skinColor);
  rig.hairMat.color.set(custom.hairColor);
  rig.hatMat.color.set(custom.hatColor);
  rig.jamadaniMat.color.set(custom.hatColor);
  const isJam = custom.hatStyle === 'jamadani';
  rig.jamadaniGroup.visible = isJam;
  rig.hatMesh.visible = custom.hatStyle !== 'none' && !isJam;
  rig.hatBrim.visible = custom.hatStyle === 'cap';
  rig.glassesGroup.visible = custom.glasses;
}

export function applyWeaponToRig(rig: HumanoidRig, gadget: ActiveGadget) {
  rig.pistolMesh.visible = gadget === 'pistol' || gadget === 'blaster';
  rig.smgMesh.visible = gadget === 'smg';
  rig.shotgunMesh.visible = gadget === 'shotgun';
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

function buildInteriorDriver(): {
  driverGroup: THREE.Group;
  driverHeadMat: THREE.MeshStandardMaterial;
  driverShirtMat: THREE.MeshStandardMaterial;
} {
  const driverGroup = new THREE.Group();
  const driverHeadMat = new THREE.MeshStandardMaterial({ color: '#f1c27d', roughness: 0.65 });
  const driverShirtMat = new THREE.MeshStandardMaterial({ color: '#3b82f6', roughness: 0.65 });

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.19, 0.44, 10), driverShirtMat);
  torso.scale.set(1.15, 1, 0.78);
  torso.position.y = 0.22;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.165, 12, 10), driverHeadMat);
  head.scale.set(0.95, 1.08, 1.0);
  head.position.y = 0.6;

  const scleraMat = new THREE.MeshStandardMaterial({ color: '#ffffff' });
  const pupilMat = new THREE.MeshStandardMaterial({ color: '#0f172a' });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), scleraMat);
  eyeL.scale.set(1.1, 0.75, 0.5);
  eyeL.position.set(-0.058, 0.61, 0.148);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.058;

  const pupL = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), pupilMat);
  pupL.position.set(-0.058, 0.61, 0.156);
  const pupR = pupL.clone();
  pupR.position.x = 0.058;

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.172, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
    new THREE.MeshStandardMaterial({ color: '#1f2937', roughness: 0.85 })
  );
  hair.position.set(0, 0.61, -0.008);

  driverGroup.add(torso, head, eyeL, eyeR, pupL, pupR, hair);
  return { driverGroup, driverHeadMat, driverShirtMat };
}

export function buildVehicleModel(type: VehicleType, colorHex: string): VehicleRig {
  const root = new THREE.Group();
  const chassisGroup = new THREE.Group();
  root.add(chassisGroup);

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    roughness: 0.3,
    metalness: 0.35,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
  });
  // Transparent clear automotive glass so interior NPCs / players are clearly visible through windshields & side windows!
  const clearGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#bae6fd',
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  const interiorMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.85 });
  const bumperMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.65, metalness: 0.2 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.2, metalness: 0.9 });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#fef08a',
    emissive: '#fef08a',
    emissiveIntensity: 0.3,
    roughness: 0.2,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: '#ef4444',
    emissive: '#ef4444',
    emissiveIntensity: 0.35,
    roughness: 0.25,
  });

  const wheels: THREE.Group[] = [];
  const frontSteerPivots: THREE.Group[] = [];
  const { driverGroup, driverHeadMat, driverShirtMat } = buildInteriorDriver();

  if (type === 'motorcycle') {
    const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 1.55), bodyMat);
    bodyMesh.position.set(0, 0.66, 0);
    bodyMesh.castShadow = true;
    chassisGroup.add(bodyMesh);

    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.56), bodyMat);
    tank.position.set(0, 0.88, 0.18);
    chassisGroup.add(tank);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.64), bumperMat);
    seat.position.set(0, 0.86, -0.34);
    chassisGroup.add(seat);

    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.85, 8), chromeMat);
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(0.24, 0.44, -0.45);
    chassisGroup.add(exhaust);

    driverGroup.position.set(0, 0.85, -0.2);
    chassisGroup.add(driverGroup);

    const frontPivot = new THREE.Group();
    frontPivot.position.set(0, 0.36, 0.72);
    const fw = createWheel(0.36, 0.18);
    const handlebar = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.06), chromeMat);
    handlebar.position.set(0, 0.62, -0.08);
    const fork = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, 0.1), chromeMat);
    fork.position.set(0, 0.32, -0.04);
    const headlight = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.12), headlightMat);
    headlight.position.set(0, 0.5, 0.06);
    frontPivot.add(fw, handlebar, fork, headlight);
    chassisGroup.add(frontPivot);
    frontSteerPivots.push(frontPivot);
    wheels.push(fw);

    const rw = createWheel(0.36, 0.22);
    rw.position.set(0, 0.36, -0.72);
    chassisGroup.add(rw);
    wheels.push(rw);

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.08), taillightMat);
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
      riderSeatOffset: new THREE.Vector3(0, 0.88, -0.15),
      cameraHeight: 1.5,
      halfWidth: 0.55,
      halfLength: 1.1,
    };
  }

  const isBus = type === 'bus';
  const isSports = type === 'sports';
  const isPickup = type === 'pickup';
  const isPolice = type === 'police';

  const w = isBus ? 2.45 : isPickup ? 2.1 : 1.98;
  const len = isBus ? 7.2 : isSports ? 4.35 : isPickup ? 4.6 : 4.25;
  const h = isBus ? 1.05 : isSports ? 0.58 : isPickup ? 0.76 : 0.68;
  const wheelR = isBus ? 0.48 : isPickup ? 0.44 : 0.38;

  const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, len), bodyMat);
  bodyMesh.position.y = wheelR + h * 0.5 + 0.06;
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  chassisGroup.add(bodyMesh);

  let sirenRedMat: THREE.MeshStandardMaterial | undefined;
  let sirenBlueMat: THREE.MeshStandardMaterial | undefined;
  let driverDoorPivot: THREE.Group | undefined;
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

    // Driver inside Bus front seat
    driverGroup.position.set(-0.55, bodyMesh.position.y + h * 0.5 - 0.02, len * 0.34);
    const wheelRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 6, 12), interiorMat);
    wheelRing.rotation.x = Math.PI * 0.35;
    wheelRing.position.set(-0.55, bodyMesh.position.y + h * 0.5 + 0.48, len * 0.42);

    chassisGroup.add(roof, roofAC, glassShell, driverGroup, wheelRing);

    // Hinged driver-side cab door for Kirkuk bus
    driverDoorPivot = new THREE.Group();
    driverDoorPivot.position.set(-w * 0.5, bodyMesh.position.y, len * 0.44);
    const busDoorLen = 1.05;
    const busDoorLower = new THREE.Mesh(new THREE.BoxGeometry(0.08, h * 0.92, busDoorLen), bodyMat);
    busDoorLower.position.set(0.02, 0, -busDoorLen * 0.5);
    const busDoorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.9, busDoorLen * 0.84), clearGlassMat);
    busDoorGlass.position.set(0.03, h * 0.5 + 0.48, -busDoorLen * 0.5);
    const busDoorTop = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, busDoorLen), bodyMat);
    busDoorTop.position.set(0.02, h * 0.5 + 0.98, -busDoorLen * 0.5);
    const busHandle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.24), chromeMat);
    busHandle.position.set(-0.04, h * 0.2, -busDoorLen * 0.8);
    driverDoorPivot.add(busDoorLower, busDoorGlass, busDoorTop, busHandle);
    chassisGroup.add(driverDoorPivot);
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

    // Articulated Left-Side Driver Door (hinged at front-left pillar so it swings open smoothly!)
    driverDoorPivot = new THREE.Group();
    const doorLen = cabLen * 0.84;
    driverDoorPivot.position.set(-w * 0.5, bodyMesh.position.y, cabZ + cabLen * 0.42);
    const doorPanel = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, h * 0.88, doorLen),
      doorStripeMat ?? bodyMat
    );
    doorPanel.position.set(0.02, 0, -doorLen * 0.5);
    doorPanel.castShadow = true;
    const doorWindow = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, cabH * 0.8, doorLen * 0.84),
      clearGlassMat
    );
    doorWindow.position.set(0.07, h * 0.5 + cabH * 0.44, -doorLen * 0.5);
    doorWindow.renderOrder = 2;
    const doorTopFrame = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, doorLen), roofMat);
    doorTopFrame.position.set(0.07, h * 0.5 + cabH * 0.88, -doorLen * 0.5);
    const doorRearFrame = new THREE.Mesh(new THREE.BoxGeometry(0.07, cabH * 0.88, 0.08), roofMat);
    doorRearFrame.position.set(0.07, h * 0.5 + cabH * 0.44, -doorLen + 0.04);
    const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.22), chromeMat);
    doorHandle.position.set(-0.04, h * 0.24, -doorLen * 0.78);
    driverDoorPivot.add(doorPanel, doorWindow, doorTopFrame, doorRearFrame, doorHandle);
    chassisGroup.add(driverDoorPivot);

    // Interior Driver Seat + Steering Wheel + Visible Seated Driver NPC!
    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.46, 0.12), interiorMat);
    seatBack.position.set(-0.32, baseTopY + 0.22, cabZ - 0.18);
    const wheelRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 12), interiorMat);
    wheelRing.rotation.x = Math.PI * 0.32;
    wheelRing.position.set(-0.32, baseTopY + 0.28, cabZ + 0.34);
    chassisGroup.add(seatBack, wheelRing);

    driverGroup.position.set(-0.32, baseTopY - 0.14, cabZ + 0.02);
    driverGroup.scale.setScalar(isSports ? 0.88 : 0.94);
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
    driverHeadMat,
    driverShirtMat,
    driverDoorPivot,
    riderSeatOffset: new THREE.Vector3(0, bodyMesh.position.y + h * 0.5 + 0.25, 0.2),
    cameraHeight: isBus ? 2.6 : 1.45,
    halfWidth: w * 0.5 + 0.15,
    halfLength: len * 0.5 + 0.15,
  };
}

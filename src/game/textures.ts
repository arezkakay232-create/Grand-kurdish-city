import * as THREE from 'three';

export interface CityTextures {
  asphalt: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  buildingWindows: THREE.CanvasTexture;
  apartmentFacade: THREE.CanvasTexture;
  houseWall: THREE.CanvasTexture;
  roofTile: THREE.CanvasTexture;
  woodFloor: THREE.CanvasTexture;
  court: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  citadelStone: THREE.CanvasTexture;
  kurdishRug: THREE.CanvasTexture;
  jamadani: THREE.CanvasTexture;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createCityTextures(maxAnisotropy: number): CityTextures {
  // 1. High-detail Asphalt with fine aggregate noise & subtle tire wear
  const [aCanvas, aCtx] = makeCanvas(512, 512);
  aCtx.fillStyle = '#2b323f';
  aCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4200; i++) {
    const x = (i * 73) % 512;
    const y = (i * 137 + Math.floor(i / 7) * 19) % 512;
    aCtx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.09)';
    aCtx.fillRect(x, y, 2, 2);
  }
  const asphalt = finalizeTexture(aCanvas, maxAnisotropy, 14, 14);

  // 2. Crisp Paver Sidewalk Tiles with subtle bevel shading
  const [sCanvas, sCtx] = makeCanvas(512, 512);
  sCtx.fillStyle = '#d4d0c8';
  sCtx.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const px = col * 128;
      const py = row * 128;
      sCtx.fillStyle = (row + col) % 2 === 0 ? '#dbd7cf' : '#cfcbc2';
      sCtx.fillRect(px + 2, py + 2, 124, 124);
      sCtx.strokeStyle = 'rgba(255,255,255,0.35)';
      sCtx.lineWidth = 2;
      sCtx.strokeRect(px + 3, py + 3, 122, 122);
    }
  }
  sCtx.strokeStyle = '#9ca3af';
  sCtx.lineWidth = 4;
  for (let i = 0; i <= 512; i += 128) {
    sCtx.beginPath();
    sCtx.moveTo(i, 0);
    sCtx.lineTo(i, 512);
    sCtx.stroke();
    sCtx.beginPath();
    sCtx.moveTo(0, i);
    sCtx.lineTo(512, i);
    sCtx.stroke();
  }
  const sidewalk = finalizeTexture(sCanvas, maxAnisotropy, 4, 4);

  // 3. Natural Layered Park Grass
  const [gCanvas, gCtx] = makeCanvas(256, 256);
  gCtx.fillStyle = '#3cb868';
  gCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 600; i++) {
    const x = (i * 41) % 256;
    const y = (i * 97) % 256;
    gCtx.fillStyle = i % 3 === 0 ? '#2ea054' : i % 3 === 1 ? '#57cc7e' : '#268a47';
    gCtx.fillRect(x, y, 5, 3);
  }
  const grass = finalizeTexture(gCanvas, maxAnisotropy, 18, 18);

  // 4. GTA V Curtain-Wall Skyscraper Glass & Mullions (512x512)
  const [bCanvas, bCtx] = makeCanvas(512, 512);
  bCtx.fillStyle = '#1e293b';
  bCtx.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 4; row++) {
    const sy = row * 128;
    // Concrete / aluminum spandrel floor band
    const bandGrad = bCtx.createLinearGradient(0, sy, 0, sy + 28);
    bandGrad.addColorStop(0, '#cbd5e1');
    bandGrad.addColorStop(1, '#64748b');
    bCtx.fillStyle = bandGrad;
    bCtx.fillRect(0, sy, 512, 26);
    bCtx.fillStyle = 'rgba(0,0,0,0.28)';
    bCtx.fillRect(0, sy + 24, 512, 4);

    for (let col = 0; col < 4; col++) {
      const wx = col * 128 + 10;
      const wy = sy + 32;
      const ww = 108;
      const wh = 88;

      // Dark outer mullion frame
      bCtx.fillStyle = '#0f172a';
      bCtx.fillRect(wx - 4, wy - 3, ww + 8, wh + 6);

      // Realistic glass pane gradient + sky reflection + night interior variation
      const paneGrad = bCtx.createLinearGradient(wx, wy, wx + ww, wy + wh);
      const litType = (row * 5 + col * 3) % 5;
      if (litType === 0) {
        paneGrad.addColorStop(0, '#fef08a');
        paneGrad.addColorStop(0.55, '#f59e0b');
        paneGrad.addColorStop(1, '#78350f');
      } else if (litType === 2) {
        paneGrad.addColorStop(0, '#bae6fd');
        paneGrad.addColorStop(0.5, '#38bdf8');
        paneGrad.addColorStop(1, '#0369a1');
      } else {
        paneGrad.addColorStop(0, '#64748b');
        paneGrad.addColorStop(0.45, '#1e3a5f');
        paneGrad.addColorStop(1, '#0f172a');
      }
      bCtx.fillStyle = paneGrad;
      bCtx.fillRect(wx, wy, ww, wh);

      // Subtle blinds / interior floor reflection
      bCtx.fillStyle = 'rgba(255,255,255,0.14)';
      bCtx.beginPath();
      bCtx.moveTo(wx, wy);
      bCtx.lineTo(wx + ww * 0.55, wy);
      bCtx.lineTo(wx + ww * 0.2, wy + wh);
      bCtx.lineTo(wx, wy + wh);
      bCtx.closePath();
      bCtx.fill();

      // Center vertical window divider
      bCtx.fillStyle = '#1e293b';
      bCtx.fillRect(wx + ww * 0.5 - 2, wy, 4, wh);
      bCtx.fillRect(wx, wy + wh * 0.65, ww, 3);
    }
  }
  const buildingWindows = finalizeTexture(bCanvas, maxAnisotropy, 2, 3);

  // 5. Modern Apartment Complex (Shuqaa) Facade with Travertine Panels & Recessed Windows
  const [apCanvas, apCtx] = makeCanvas(512, 512);
  apCtx.fillStyle = '#e7e2d8';
  apCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) {
    apCtx.fillStyle = 'rgba(0,0,0,0.045)';
    apCtx.fillRect(0, y, 512, 2);
  }
  for (let row = 0; row < 4; row++) {
    const fy = row * 128;
    // Floor cornice ledge shadow
    apCtx.fillStyle = '#cbd5e1';
    apCtx.fillRect(0, fy, 512, 16);
    apCtx.fillStyle = 'rgba(15,23,42,0.16)';
    apCtx.fillRect(0, fy + 16, 512, 5);

    for (let col = 0; col < 4; col++) {
      const wx = col * 128 + 18;
      const wy = fy + 32;
      const ww = 92;
      const wh = 76;
      // Frame & shadow
      apCtx.fillStyle = '#334155';
      apCtx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
      // Glass with blinds
      const wGrad = apCtx.createLinearGradient(wx, wy, wx, wy + wh);
      const warm = (row + col * 2) % 3 === 0;
      wGrad.addColorStop(0, warm ? '#fde68a' : '#7dd3fc');
      wGrad.addColorStop(0.6, warm ? '#d97706' : '#1e3a5f');
      wGrad.addColorStop(1, '#0f172a');
      apCtx.fillStyle = wGrad;
      apCtx.fillRect(wx, wy, ww, wh);
      // Horizontal shutter slats on upper third
      apCtx.fillStyle = 'rgba(255,255,255,0.22)';
      for (let slat = 4; slat < 24; slat += 6) {
        apCtx.fillRect(wx + 2, wy + slat, ww - 4, 2);
      }
      // Stone window sill
      apCtx.fillStyle = '#94a3b8';
      apCtx.fillRect(wx - 8, wy + wh + 2, ww + 16, 8);
    }
  }
  const apartmentFacade = finalizeTexture(apCanvas, maxAnisotropy, 1, 2);

  // 6. House Wall Stucco + Lower Natural Stone Cladding (Vinewood / Kurdish Villa style)
  const [hCanvas, hCtx] = makeCanvas(512, 512);
  hCtx.fillStyle = '#f5efe6';
  hCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3200; i++) {
    const sx = (i * 89) % 512;
    const sy = (i * 151) % 380;
    hCtx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.035)' : 'rgba(255,255,255,0.06)';
    hCtx.fillRect(sx, sy, 3, 3);
  }
  // Stone wainscot course along bottom quarter
  hCtx.fillStyle = '#b6aa99';
  hCtx.fillRect(0, 384, 512, 128);
  for (let row = 0; row < 4; row++) {
    const sy = 384 + row * 32;
    const offset = (row % 2) * 32;
    for (let col = -1; col < 9; col++) {
      const sx = col * 64 + offset;
      hCtx.fillStyle = (row + col) % 2 === 0 ? '#a89c8a' : '#c4b8a6';
      hCtx.fillRect(sx + 2, sy + 2, 60, 28);
    }
  }
  const houseWall = finalizeTexture(hCanvas, maxAnisotropy, 1, 1);

  // 7. Sculpted Roof Shingle / Barrel Tile Texture
  const [rtCanvas, rtCtx] = makeCanvas(256, 256);
  rtCtx.fillStyle = '#e2e8f0';
  rtCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    const y = row * 32;
    const offset = (row % 2) * 16;
    for (let col = -1; col < 9; col++) {
      const x = col * 32 + offset;
      rtCtx.fillStyle = (row + col) % 2 === 0 ? 'rgba(255,255,255,0.92)' : 'rgba(203,213,225,0.92)';
      rtCtx.fillRect(x + 1, y + 1, 30, 30);
    }
    rtCtx.fillStyle = 'rgba(0,0,0,0.18)';
    rtCtx.fillRect(0, y + 29, 256, 3);
  }
  const roofTile = finalizeTexture(rtCanvas, maxAnisotropy, 3, 3);

  // 8. Warm Parquet Hardwood Interior Flooring
  const [wfCanvas, wfCtx] = makeCanvas(256, 256);
  wfCtx.fillStyle = '#a1622e';
  wfCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    const y = row * 32;
    const offset = (row % 2) * 48;
    for (let col = -1; col < 4; col++) {
      const x = col * 96 + offset;
      wfCtx.fillStyle = (row + col) % 3 === 0 ? '#925423' : (row + col) % 3 === 1 ? '#ab6b35' : '#b77741';
      wfCtx.fillRect(x + 1, y + 1, 94, 30);
    }
  }
  const woodFloor = finalizeTexture(wfCanvas, maxAnisotropy, 3, 3);

  // 9. Basketball Court
  const [cCanvas, cCtx] = makeCanvas(512, 512);
  cCtx.fillStyle = '#c2410c';
  cCtx.fillRect(0, 0, 512, 512);
  cCtx.strokeStyle = '#ffffff';
  cCtx.lineWidth = 8;
  cCtx.strokeRect(24, 24, 464, 464);
  cCtx.beginPath();
  cCtx.moveTo(24, 256);
  cCtx.lineTo(488, 256);
  cCtx.stroke();
  cCtx.beginPath();
  cCtx.arc(256, 256, 62, 0, Math.PI * 2);
  cCtx.stroke();
  cCtx.beginPath();
  cCtx.arc(256, 68, 95, 0, Math.PI);
  cCtx.stroke();
  cCtx.beginPath();
  cCtx.arc(256, 444, 95, Math.PI, Math.PI * 2);
  cCtx.stroke();
  const court = finalizeTexture(cCanvas, maxAnisotropy, 1, 1);

  // 10. Radial Contact Shadow
  const [csCanvas, csCtx] = makeCanvas(128, 128);
  const grad = csCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0,0,0,0.52)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.22)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  csCtx.fillStyle = grad;
  csCtx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(csCanvas);
  contactShadow.colorSpace = THREE.SRGBColorSpace;

  // 11. Kirkuk Citadel Sandstone Brick Wall Texture
  const [stCanvas, stCtx] = makeCanvas(256, 256);
  stCtx.fillStyle = '#d6b484';
  stCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    const y = row * 32;
    const offset = (row % 2) * 32;
    for (let col = -1; col < 5; col++) {
      const x = col * 64 + offset;
      stCtx.fillStyle = (row + col) % 2 === 0 ? '#cfa974' : '#dfc196';
      stCtx.fillRect(x + 2, y + 2, 60, 28);
    }
  }
  const citadelStone = finalizeTexture(stCanvas, maxAnisotropy, 3, 2);

  // 12. Traditional Kurdish Kilim Rug Texture
  const [rCanvas, rCtx] = makeCanvas(256, 256);
  rCtx.fillStyle = '#991b1b';
  rCtx.fillRect(0, 0, 256, 256);
  rCtx.strokeStyle = '#facc15';
  rCtx.lineWidth = 10;
  rCtx.strokeRect(12, 12, 232, 232);
  rCtx.strokeStyle = '#1e3a8a';
  rCtx.lineWidth = 8;
  rCtx.strokeRect(26, 26, 204, 204);
  rCtx.fillStyle = '#fef3c7';
  for (let i = 0; i < 3; i++) {
    const cy = 68 + i * 60;
    rCtx.beginPath();
    rCtx.moveTo(128, cy - 22);
    rCtx.lineTo(170, cy);
    rCtx.lineTo(128, cy + 22);
    rCtx.lineTo(86, cy);
    rCtx.closePath();
    rCtx.fill();
    rCtx.fillStyle = '#15803d';
    rCtx.beginPath();
    rCtx.moveTo(128, cy - 10);
    rCtx.lineTo(148, cy);
    rCtx.lineTo(128, cy + 10);
    rCtx.lineTo(108, cy);
    rCtx.closePath();
    rCtx.fill();
    rCtx.fillStyle = '#fef3c7';
  }
  const kurdishRug = finalizeTexture(rCanvas, maxAnisotropy, 1, 1);

  // 13. Kurdish Jamadani Checkered Pattern
  const [jCanvas, jCtx] = makeCanvas(128, 128);
  jCtx.fillStyle = '#f8fafc';
  jCtx.fillRect(0, 0, 128, 128);
  jCtx.fillStyle = '#1e293b';
  for (let y = 0; y < 128; y += 16) {
    for (let x = 0; x < 128; x += 16) {
      if (((x + y) / 16) % 2 === 0) {
        jCtx.fillRect(x, y, 10, 10);
      }
    }
  }
  const jamadani = finalizeTexture(jCanvas, maxAnisotropy, 2, 2);

  return {
    asphalt,
    sidewalk,
    grass,
    buildingWindows,
    apartmentFacade,
    houseWall,
    roofTile,
    woodFloor,
    court,
    contactShadow,
    citadelStone,
    kurdishRug,
    jamadani,
  };
}

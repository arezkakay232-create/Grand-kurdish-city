import * as THREE from 'three';

export interface CityTextures {
  asphalt: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  asphaltRough: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  sidewalkBump: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  grassBump: THREE.CanvasTexture;
  buildingWindows: THREE.CanvasTexture;
  apartmentFacade: THREE.CanvasTexture;
  houseWall: THREE.CanvasTexture;
  roofTile: THREE.CanvasTexture;
  woodFloor: THREE.CanvasTexture;
  court: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  citadelStone: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  waterBump: THREE.CanvasTexture;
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

function hash2d(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
  isLinearData = false
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isLinearData ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createCityTextures(maxAnisotropy: number): CityTextures {
  // 1. Photorealistic Asphalt Albedo + Bump + Roughness Maps (512x512)
  const [aCanvas, aCtx] = makeCanvas(512, 512);
  const [abCanvas, abCtx] = makeCanvas(512, 512);
  const [arCanvas, arCtx] = makeCanvas(512, 512);

  aCtx.fillStyle = '#252a33';
  aCtx.fillRect(0, 0, 512, 512);
  abCtx.fillStyle = '#808080';
  abCtx.fillRect(0, 0, 512, 512);
  arCtx.fillStyle = '#d4d4d4';
  arCtx.fillRect(0, 0, 512, 512);

  // Subtle dark longitudinal tire-track wear bands
  for (const tx of [120, 392]) {
    const grad = aCtx.createLinearGradient(tx - 60, 0, tx + 60, 0);
    grad.addColorStop(0, 'rgba(10,12,16,0)');
    grad.addColorStop(0.5, 'rgba(10,12,16,0.28)');
    grad.addColorStop(1, 'rgba(10,12,16,0)');
    aCtx.fillStyle = grad;
    aCtx.fillRect(tx - 60, 0, 120, 512);

    const rGrad = arCtx.createLinearGradient(tx - 60, 0, tx + 60, 0);
    rGrad.addColorStop(0, 'rgba(140,140,140,0)');
    rGrad.addColorStop(0.5, 'rgba(115,115,115,0.55)');
    rGrad.addColorStop(1, 'rgba(140,140,140,0)');
    arCtx.fillStyle = rGrad;
    arCtx.fillRect(tx - 60, 0, 120, 512);
  }

  // Dense mineral aggregate stone speckle (albedo + height bump + roughness variation)
  for (let i = 0; i < 16000; i++) {
    const x = Math.floor(hash2d(i, 1.3) * 512);
    const y = Math.floor(hash2d(i, 7.9) * 512);
    const r = hash2d(i, 3.7);
    const s = r > 0.85 ? 2 : 1;
    if (r > 0.72) {
      aCtx.fillStyle = 'rgba(205,212,222,0.09)';
      abCtx.fillStyle = 'rgba(235,235,235,0.42)';
      arCtx.fillStyle = 'rgba(175,175,175,0.35)';
    } else if (r > 0.36) {
      aCtx.fillStyle = 'rgba(125,134,148,0.065)';
      abCtx.fillStyle = 'rgba(155,155,155,0.3)';
      arCtx.fillStyle = 'rgba(218,218,218,0.3)';
    } else {
      aCtx.fillStyle = 'rgba(6,8,12,0.22)';
      abCtx.fillStyle = 'rgba(30,30,30,0.45)';
      arCtx.fillStyle = 'rgba(248,248,248,0.35)';
    }
    aCtx.fillRect(x, y, s, s);
    abCtx.fillRect(x, y, s, s);
    arCtx.fillRect(x, y, s, s);
  }

  // Organic micro-patching & subtle oil stains
  for (let p = 0; p < 10; p++) {
    const px = hash2d(p, 11.1) * 512;
    const py = hash2d(p, 21.7) * 512;
    const rad = 18 + hash2d(p, 5.2) * 34;
    const pg = aCtx.createRadialGradient(px, py, 2, px, py, rad);
    pg.addColorStop(0, p % 2 === 0 ? 'rgba(15,18,24,0.24)' : 'rgba(62,68,78,0.12)');
    pg.addColorStop(1, 'rgba(0,0,0,0)');
    aCtx.fillStyle = pg;
    aCtx.beginPath();
    aCtx.arc(px, py, rad, 0, Math.PI * 2);
    aCtx.fill();
  }

  // Subtle sealed tar micro-cracks
  aCtx.strokeStyle = 'rgba(8,10,14,0.36)';
  abCtx.strokeStyle = 'rgba(10,10,10,0.7)';
  aCtx.lineWidth = 1.2;
  abCtx.lineWidth = 1.8;
  for (let c = 0; c < 5; c++) {
    let cx = (c * 107 + 23) % 512;
    let cy = 0;
    aCtx.beginPath();
    abCtx.beginPath();
    aCtx.moveTo(cx, cy);
    abCtx.moveTo(cx, cy);
    for (let step = 0; step < 12; step++) {
      cy += 44;
      cx += (hash2d(c * 20 + step, 9.1) - 0.5) * 38;
      aCtx.lineTo(cx, cy);
      abCtx.lineTo(cx, cy);
    }
    aCtx.stroke();
    abCtx.stroke();
  }

  const asphalt = finalizeTexture(aCanvas, maxAnisotropy, 16, 16);
  const asphaltBump = finalizeTexture(abCanvas, maxAnisotropy, 16, 16, true);
  const asphaltRough = finalizeTexture(arCanvas, maxAnisotropy, 16, 16, true);

  // 2. Natural Weathered Travertine Paver Sidewalk Tiles + Bump (512x512)
  const [sCanvas, sCtx] = makeCanvas(512, 512);
  const [sbCanvas, sbCtx] = makeCanvas(512, 512);
  sCtx.fillStyle = '#c8c1b4';
  sCtx.fillRect(0, 0, 512, 512);
  sbCtx.fillStyle = '#b0b0b0';
  sbCtx.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const px = col * 128;
      const py = row * 128;
      const tint = hash2d(row * 7 + col, 4.4);
      const base = Math.round(192 + (tint - 0.5) * 26);
      sCtx.fillStyle = `rgb(${base + 12}, ${base + 7}, ${base - 4})`;
      sCtx.fillRect(px + 3, py + 3, 122, 122);
      sbCtx.fillStyle = `rgb(${Math.round(188 + (tint - 0.5) * 22)},${Math.round(188 + (tint - 0.5) * 22)},${Math.round(188 + (tint - 0.5) * 22)})`;
      sbCtx.fillRect(px + 3, py + 3, 122, 122);

      // Subtle bevel edge highlight + lower-right shadow
      sCtx.strokeStyle = 'rgba(255,252,244,0.34)';
      sCtx.lineWidth = 2;
      sCtx.strokeRect(px + 4, py + 4, 120, 120);
      sCtx.strokeStyle = 'rgba(65,58,48,0.16)';
      sCtx.beginPath();
      sCtx.moveTo(px + 125, py + 4);
      sCtx.lineTo(px + 125, py + 125);
      sCtx.lineTo(px + 4, py + 125);
      sCtx.stroke();
    }
  }
  // Fine stone grain
  for (let i = 0; i < 4200; i++) {
    const gx = Math.floor(hash2d(i, 31.2) * 512);
    const gy = Math.floor(hash2d(i, 17.8) * 512);
    sCtx.fillStyle = i % 2 === 0 ? 'rgba(80,70,58,0.06)' : 'rgba(255,252,245,0.08)';
    sCtx.fillRect(gx, gy, 2, 2);
    sbCtx.fillStyle = i % 2 === 0 ? 'rgba(110,110,110,0.22)' : 'rgba(235,235,235,0.22)';
    sbCtx.fillRect(gx, gy, 2, 2);
  }
  // Recessed mortar joints
  sCtx.strokeStyle = '#6f6a61';
  sCtx.lineWidth = 4;
  sbCtx.strokeStyle = '#262626';
  sbCtx.lineWidth = 5;
  for (let i = 0; i <= 512; i += 128) {
    sCtx.beginPath();
    sCtx.moveTo(i, 0);
    sCtx.lineTo(i, 512);
    sCtx.stroke();
    sCtx.beginPath();
    sCtx.moveTo(0, i);
    sCtx.lineTo(512, i);
    sCtx.stroke();
    sbCtx.beginPath();
    sbCtx.moveTo(i, 0);
    sbCtx.lineTo(i, 512);
    sbCtx.stroke();
    sbCtx.beginPath();
    sbCtx.moveTo(0, i);
    sbCtx.lineTo(512, i);
    sbCtx.stroke();
  }
  const sidewalk = finalizeTexture(sCanvas, maxAnisotropy, 5, 5);
  const sidewalkBump = finalizeTexture(sbCanvas, maxAnisotropy, 5, 5, true);

  // 3. Photorealistic Kurdistan Meadow / Park Grass Turf + Bump (512x512)
  const [gCanvas, gCtx] = makeCanvas(512, 512);
  const [gbCanvas, gbCtx] = makeCanvas(512, 512);
  gCtx.fillStyle = '#4c6d3b';
  gCtx.fillRect(0, 0, 512, 512);
  gbCtx.fillStyle = '#808080';
  gbCtx.fillRect(0, 0, 512, 512);

  // Natural soil/meadow tonal patches
  for (let p = 0; p < 28; p++) {
    const px = hash2d(p, 2.1) * 512;
    const py = hash2d(p, 8.7) * 512;
    const rad = 28 + hash2d(p, 14.3) * 54;
    const gg = gCtx.createRadialGradient(px, py, 4, px, py, rad);
    gg.addColorStop(
      0,
      p % 3 === 0 ? 'rgba(60,84,42,0.45)' : p % 3 === 1 ? 'rgba(104,126,64,0.34)' : 'rgba(128,118,74,0.2)'
    );
    gg.addColorStop(1, 'rgba(0,0,0,0)');
    gCtx.fillStyle = gg;
    gCtx.beginPath();
    gCtx.arc(px, py, rad, 0, Math.PI * 2);
    gCtx.fill();
  }

  for (let i = 0; i < 8500; i++) {
    const x = Math.floor(hash2d(i, 41.3) * 512);
    const y = Math.floor(hash2d(i, 67.1) * 512);
    const r = hash2d(i, 91.7);
    gCtx.fillStyle =
      r < 0.28 ? '#3a572d' : r < 0.56 ? '#53773e' : r < 0.8 ? '#65884a' : r < 0.93 ? '#7c8b52' : '#8d8356';
    gCtx.fillRect(x, y, 2, 4);
    gbCtx.fillStyle = r < 0.45 ? 'rgba(40,40,40,0.45)' : 'rgba(220,220,220,0.42)';
    gbCtx.fillRect(x, y, 2, 4);
  }
  const grass = finalizeTexture(gCanvas, maxAnisotropy, 24, 24);
  const grassBump = finalizeTexture(gbCanvas, maxAnisotropy, 24, 24, true);

  // 4. Photorealistic Curtain-Wall Skyscraper Glass & Mullions (512x512)
  const [bCanvas, bCtx] = makeCanvas(512, 512);
  bCtx.fillStyle = '#182230';
  bCtx.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 4; row++) {
    const sy = row * 128;
    const bandGrad = bCtx.createLinearGradient(0, sy, 0, sy + 28);
    bandGrad.addColorStop(0, '#a8b5c4');
    bandGrad.addColorStop(0.75, '#596778');
    bandGrad.addColorStop(1, '#334155');
    bCtx.fillStyle = bandGrad;
    bCtx.fillRect(0, sy, 512, 26);
    bCtx.fillStyle = 'rgba(0,0,0,0.42)';
    bCtx.fillRect(0, sy + 24, 512, 6);

    for (let col = 0; col < 4; col++) {
      const wx = col * 128 + 10;
      const wy = sy + 32;
      const ww = 108;
      const wh = 88;

      bCtx.fillStyle = '#0c1320';
      bCtx.fillRect(wx - 4, wy - 3, ww + 8, wh + 6);

      const paneGrad = bCtx.createLinearGradient(wx, wy, wx + ww, wy + wh);
      const litType = (row * 5 + col * 3) % 7;
      if (litType === 0) {
        paneGrad.addColorStop(0, '#fde68a');
        paneGrad.addColorStop(0.45, '#b47a32');
        paneGrad.addColorStop(1, '#3d2814');
      } else if (litType === 2 || litType === 5) {
        paneGrad.addColorStop(0, '#9db9d2');
        paneGrad.addColorStop(0.45, '#3b5878');
        paneGrad.addColorStop(1, '#122033');
      } else {
        paneGrad.addColorStop(0, '#5a728a');
        paneGrad.addColorStop(0.42, '#24364a');
        paneGrad.addColorStop(1, '#0d1522');
      }
      bCtx.fillStyle = paneGrad;
      bCtx.fillRect(wx, wy, ww, wh);

      // Realistic interior floor slab / desk / blinds silhouette
      bCtx.fillStyle = 'rgba(8,12,20,0.28)';
      bCtx.fillRect(wx, wy + wh * 0.68, ww, wh * 0.32);
      // Soft diagonal sky reflection
      bCtx.fillStyle = 'rgba(225,240,255,0.13)';
      bCtx.beginPath();
      bCtx.moveTo(wx, wy);
      bCtx.lineTo(wx + ww * 0.5, wy);
      bCtx.lineTo(wx + ww * 0.16, wy + wh);
      bCtx.lineTo(wx, wy + wh);
      bCtx.closePath();
      bCtx.fill();

      // Mullions
      bCtx.fillStyle = '#182230';
      bCtx.fillRect(wx + ww * 0.5 - 2, wy, 4, wh);
      bCtx.fillRect(wx, wy + wh * 0.64, ww, 3);
    }
  }
  const buildingWindows = finalizeTexture(bCanvas, maxAnisotropy, 2, 3);

  // 5. Realistic Travertine Apartment Complex (Shuqaa) Facade (512x512)
  const [apCanvas, apCtx] = makeCanvas(512, 512);
  apCtx.fillStyle = '#dcd4c5';
  apCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) {
    apCtx.fillStyle = 'rgba(40,35,28,0.06)';
    apCtx.fillRect(0, y, 512, 2);
  }
  for (let i = 0; i < 3200; i++) {
    const sx = Math.floor(hash2d(i, 6.2) * 512);
    const sy = Math.floor(hash2d(i, 19.4) * 512);
    apCtx.fillStyle = i % 2 === 0 ? 'rgba(60,50,40,0.04)' : 'rgba(255,250,240,0.05)';
    apCtx.fillRect(sx, sy, 3, 2);
  }
  for (let row = 0; row < 4; row++) {
    const fy = row * 128;
    apCtx.fillStyle = '#b9b0a0';
    apCtx.fillRect(0, fy, 512, 16);
    apCtx.fillStyle = 'rgba(20,18,16,0.22)';
    apCtx.fillRect(0, fy + 16, 512, 6);

    for (let col = 0; col < 4; col++) {
      const wx = col * 128 + 18;
      const wy = fy + 32;
      const ww = 92;
      const wh = 76;
      apCtx.fillStyle = '#2c3440';
      apCtx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
      const wGrad = apCtx.createLinearGradient(wx, wy, wx, wy + wh);
      const warm = (row + col * 2) % 4 === 0;
      wGrad.addColorStop(0, warm ? '#f3d492' : '#7393b0');
      wGrad.addColorStop(0.58, warm ? '#8c602c' : '#25394f');
      wGrad.addColorStop(1, '#0f1824');
      apCtx.fillStyle = wGrad;
      apCtx.fillRect(wx, wy, ww, wh);
      apCtx.fillStyle = 'rgba(255,255,255,0.16)';
      for (let slat = 4; slat < 24; slat += 6) {
        apCtx.fillRect(wx + 2, wy + slat, ww - 4, 2);
      }
      apCtx.fillStyle = '#8b8378';
      apCtx.fillRect(wx - 8, wy + wh + 2, ww + 16, 8);
      apCtx.fillStyle = 'rgba(0,0,0,0.2)';
      apCtx.fillRect(wx - 6, wy + wh + 10, ww + 12, 4);
    }
  }
  const apartmentFacade = finalizeTexture(apCanvas, maxAnisotropy, 1, 2);

  // 6. House Wall Stucco + Lower Natural Stone Cladding + Base Weathering (512x512)
  const [hCanvas, hCtx] = makeCanvas(512, 512);
  hCtx.fillStyle = '#eae1d3';
  hCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4800; i++) {
    const sx = Math.floor(hash2d(i, 12.1) * 512);
    const sy = Math.floor(hash2d(i, 55.4) * 384);
    hCtx.fillStyle = i % 2 === 0 ? 'rgba(55,46,36,0.045)' : 'rgba(255,252,245,0.06)';
    hCtx.fillRect(sx, sy, 3, 3);
  }
  hCtx.fillStyle = '#a69a88';
  hCtx.fillRect(0, 384, 512, 128);
  for (let row = 0; row < 4; row++) {
    const sy = 384 + row * 32;
    const offset = (row % 2) * 32;
    for (let col = -1; col < 9; col++) {
      const sx = col * 64 + offset;
      const tone = 152 + Math.round((hash2d(row * 13 + col, 3.8) - 0.5) * 28);
      hCtx.fillStyle = `rgb(${tone + 10}, ${tone + 3}, ${tone - 8})`;
      hCtx.fillRect(sx + 2, sy + 2, 60, 28);
    }
  }
  // Subtle ambient occlusion gradient near ground line
  const aoGrad = hCtx.createLinearGradient(0, 440, 0, 512);
  aoGrad.addColorStop(0, 'rgba(30,25,20,0)');
  aoGrad.addColorStop(1, 'rgba(30,25,20,0.34)');
  hCtx.fillStyle = aoGrad;
  hCtx.fillRect(0, 440, 512, 72);
  const houseWall = finalizeTexture(hCanvas, maxAnisotropy, 1, 1);

  // 7. Sculpted Roof Shingle / Barrel Tile Texture
  const [rtCanvas, rtCtx] = makeCanvas(256, 256);
  rtCtx.fillStyle = '#cbd5e1';
  rtCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    const y = row * 32;
    const offset = (row % 2) * 16;
    for (let col = -1; col < 9; col++) {
      const x = col * 32 + offset;
      const shade = 206 + Math.round((hash2d(row * 9 + col, 7.2) - 0.5) * 28);
      rtCtx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 5})`;
      rtCtx.fillRect(x + 1, y + 1, 30, 30);
    }
    rtCtx.fillStyle = 'rgba(0,0,0,0.22)';
    rtCtx.fillRect(0, y + 29, 256, 3);
  }
  const roofTile = finalizeTexture(rtCanvas, maxAnisotropy, 3, 3);

  // 8. Warm Parquet Hardwood Interior Flooring
  const [wfCanvas, wfCtx] = makeCanvas(256, 256);
  wfCtx.fillStyle = '#92582b';
  wfCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    const y = row * 32;
    const offset = (row % 2) * 48;
    for (let col = -1; col < 4; col++) {
      const x = col * 96 + offset;
      wfCtx.fillStyle = (row + col) % 3 === 0 ? '#7e4820' : (row + col) % 3 === 1 ? '#965d30' : '#a86b3a';
      wfCtx.fillRect(x + 1, y + 1, 94, 30);
    }
  }
  const woodFloor = finalizeTexture(wfCanvas, maxAnisotropy, 3, 3);

  // 9. Basketball Court
  const [cCanvas, cCtx] = makeCanvas(512, 512);
  cCtx.fillStyle = '#a8441c';
  cCtx.fillRect(0, 0, 512, 512);
  cCtx.strokeStyle = '#f1f5f9';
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
  grad.addColorStop(0, 'rgba(0,0,0,0.58)');
  grad.addColorStop(0.5, 'rgba(0,0,0,0.24)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  csCtx.fillStyle = grad;
  csCtx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(csCanvas);
  contactShadow.colorSpace = THREE.SRGBColorSpace;

  // 11. Kirkuk Citadel Sandstone Brick Wall Texture + Shared Stone Bump (256x256)
  const [stCanvas, stCtx] = makeCanvas(256, 256);
  const [stbCanvas, stbCtx] = makeCanvas(256, 256);
  stCtx.fillStyle = '#c9a678';
  stCtx.fillRect(0, 0, 256, 256);
  stbCtx.fillStyle = '#383838';
  stbCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    const y = row * 32;
    const offset = (row % 2) * 32;
    for (let col = -1; col < 5; col++) {
      const x = col * 64 + offset;
      const tone = Math.round((hash2d(row * 11 + col, 6.4) - 0.5) * 24);
      stCtx.fillStyle = `rgb(${202 + tone}, ${166 + tone}, ${118 + tone})`;
      stCtx.fillRect(x + 2, y + 2, 60, 28);
      stbCtx.fillStyle = `rgb(${195 + tone}, ${195 + tone}, ${195 + tone})`;
      stbCtx.fillRect(x + 2, y + 2, 60, 28);
    }
  }
  for (let i = 0; i < 2400; i++) {
    const sx = Math.floor(hash2d(i, 73.2) * 256);
    const sy = Math.floor(hash2d(i, 29.8) * 256);
    stCtx.fillStyle = i % 2 === 0 ? 'rgba(60,40,20,0.08)' : 'rgba(255,245,220,0.08)';
    stCtx.fillRect(sx, sy, 2, 2);
    stbCtx.fillStyle = i % 2 === 0 ? 'rgba(90,90,90,0.28)' : 'rgba(240,240,240,0.28)';
    stbCtx.fillRect(sx, sy, 2, 2);
  }
  const citadelStone = finalizeTexture(stCanvas, maxAnisotropy, 3, 2);
  const stoneBump = finalizeTexture(stbCanvas, maxAnisotropy, 3, 2, true);

  // 12. Procedural Seamless Water Ripple Bump Map (256x256)
  const [wbCanvas, wbCtx] = makeCanvas(256, 256);
  wbCtx.fillStyle = '#808080';
  wbCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    for (let x = 0; x < 256; x += 2) {
      const u = (x / 256) * Math.PI * 2;
      const v = (y / 256) * Math.PI * 2;
      const wave =
        Math.sin(u * 3 + v * 2) * 0.36 +
        Math.cos(u * 5 - v * 4) * 0.28 +
        Math.sin(u * 8 + v * 6) * 0.16;
      const c = Math.max(0, Math.min(255, Math.round(128 + wave * 90)));
      wbCtx.fillStyle = `rgb(${c},${c},${c})`;
      wbCtx.fillRect(x, y, 2, 2);
    }
  }
  const waterBump = finalizeTexture(wbCanvas, maxAnisotropy, 12, 5, true);

  // 13. Traditional Kurdish Kilim Rug Texture
  const [rCanvas, rCtx] = makeCanvas(256, 256);
  rCtx.fillStyle = '#8c1d1d';
  rCtx.fillRect(0, 0, 256, 256);
  rCtx.strokeStyle = '#eab308';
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

  // 14. Kurdish Jamadani Checkered Pattern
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
    asphaltBump,
    asphaltRough,
    sidewalk,
    sidewalkBump,
    grass,
    grassBump,
    buildingWindows,
    apartmentFacade,
    houseWall,
    roofTile,
    woodFloor,
    court,
    contactShadow,
    citadelStone,
    stoneBump,
    waterBump,
    kurdishRug,
    jamadani,
  };
}

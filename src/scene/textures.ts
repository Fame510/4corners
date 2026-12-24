import * as THREE from 'three';

export function createRoadTextures(maxAnisotropy: number) {
  const w = 1024;
  const h = 1024;

  // Color / Albedo map
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#14171c';
  ctx.fillRect(0, 0, w, h);

  // Subtle asphalt aggregate grain
  for (let i = 0; i < 18000; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const v = 18 + Math.floor(Math.random() * 24);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Dark tire-wear tracks
  ctx.fillStyle = 'rgba(6,8,10,0.42)';
  ctx.fillRect(w * 0.16, 0, w * 0.12, h);
  ctx.fillRect(w * 0.34, 0, w * 0.12, h);
  ctx.fillRect(w * 0.56, 0, w * 0.12, h);
  ctx.fillRect(w * 0.74, 0, w * 0.12, h);

  // Outer shoulder white lines
  ctx.fillStyle = '#c8cdd4';
  ctx.fillRect(w * 0.04, 0, w * 0.015, h);
  ctx.fillRect(w * 0.945, 0, w * 0.015, h);

  // Double amber center divider
  ctx.fillStyle = '#d39b38';
  ctx.fillRect(w * 0.482, 0, w * 0.012, h);
  ctx.fillRect(w * 0.506, 0, w * 0.012, h);

  // Dashed lane lines
  ctx.fillStyle = '#cfd4db';
  for (let y = 0; y < h; y += 160) {
    ctx.fillRect(w * 0.255, y + 20, w * 0.01, 78);
    ctx.fillRect(w * 0.735, y + 20, w * 0.01, 78);
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, 14);
  map.anisotropy = maxAnisotropy;

  // Roughness map (glossy puddles vs rougher damp asphalt)
  const rc = document.createElement('canvas');
  rc.width = 512;
  rc.height = 512;
  const rctx = rc.getContext('2d')!;
  rctx.fillStyle = '#5c5c5c'; // Damp satin asphalt
  rctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 42; i++) {
    const px = Math.random() * 512;
    const py = Math.random() * 512;
    const rx = 22 + Math.random() * 68;
    const ry = 35 + Math.random() * 95;
    const grad = rctx.createRadialGradient(px, py, 2, px, py, Math.max(rx, ry));
    grad.addColorStop(0, '#0d0d0d'); // Mirror-wet puddle center
    grad.addColorStop(0.65, '#222222');
    grad.addColorStop(1, 'rgba(92,92,92,0)');
    rctx.fillStyle = grad;
    rctx.beginPath();
    rctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
    rctx.fill();
  }

  const roughnessMap = new THREE.CanvasTexture(rc);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(1, 14);
  roughnessMap.anisotropy = maxAnisotropy;

  return { map, roughnessMap };
}

export function createShopSignTexture(maxAnisotropy: number) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#0d0f13';
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle brushed bronze accent bar
  const grad = ctx.createLinearGradient(0, 0, c.width, 0);
  grad.addColorStop(0, '#8e6f3d');
  grad.addColorStop(0.5, '#e2c58a');
  grad.addColorStop(1, '#8e6f3d');
  ctx.fillStyle = grad;
  ctx.fillRect(48, 28, c.width - 96, 5);
  ctx.fillRect(48, c.height - 33, c.width - 96, 5);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#f8f2e4';
  ctx.font = '700 84px "Barlow Condensed", Arial, sans-serif';
  ctx.fillText('4 CORNERS WHEELS & TIRES', c.width / 2, 112);

  ctx.fillStyle = '#d8b778';
  ctx.font = '600 28px "DM Sans", Arial, sans-serif';
  ctx.fillText('16881 LAKESHORE DR  ·  LAKE ELSINORE  ·  (951) 399-0002', c.width / 2, 182);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 120);
  grad.addColorStop(0, 'rgba(0,0,0,0.85)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.42)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

export function createSoftParticleTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  grad.addColorStop(0, 'rgba(235,244,255,0.9)');
  grad.addColorStop(0.45, 'rgba(195,215,235,0.42)');
  grad.addColorStop(1, 'rgba(195,215,235,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export function createPuddleTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
  grad.addColorStop(0, 'rgba(165,195,225,0.55)');
  grad.addColorStop(0.65, 'rgba(90,120,150,0.22)');
  grad.addColorStop(1, 'rgba(40,60,80,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

export function createConcreteLotTexture(maxAnisotropy: number) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#20242c';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 9000; i++) {
    const v = 26 + Math.floor(Math.random() * 20);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  // Painted parking stall lines
  ctx.fillStyle = 'rgba(201,169,110,0.68)';
  ctx.fillRect(16, 40, 8, 280);
  ctx.fillRect(252, 40, 8, 280);
  ctx.fillRect(488, 40, 8, 280);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createInfotainmentTexture(state: 'idle' | 'incoming' | 'connected') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  if (state === 'incoming') {
    grad.addColorStop(0, '#10241b');
    grad.addColorStop(1, '#1e3528');
  } else if (state === 'connected') {
    grad.addColorStop(0, '#0f1f26');
    grad.addColorStop(1, '#1c3430');
  } else {
    grad.addColorStop(0, '#0f131b');
    grad.addColorStop(1, '#1c222e');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = 'rgba(201,169,110,0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 236);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#c9a96e';
  ctx.font = '600 22px "DM Sans", Arial, sans-serif';
  ctx.fillText(
    state === 'incoming'
      ? 'INCOMING CALL · HANDS-FREE'
      : state === 'connected'
        ? 'CALL ACTIVE · BLUETOOTH'
        : 'LAKESHORE DR · 98.5 FM',
    256,
    66,
  );

  ctx.fillStyle = '#f8f6f0';
  ctx.font = '700 48px "Barlow Condensed", Arial, sans-serif';
  ctx.fillText(state === 'idle' ? 'Evening Drive' : 'Home Mobile', 256, 134);

  if (state === 'incoming') {
    ctx.fillStyle = '#38c77a';
    ctx.beginPath();
    ctx.roundRect(148, 170, 216, 46, 23);
    ctx.fill();
    ctx.fillStyle = '#07140d';
    ctx.font = '700 22px "DM Sans", Arial, sans-serif';
    ctx.fillText('TAP WHEEL TO ANSWER', 256, 201);
  } else {
    ctx.fillStyle = state === 'connected' ? '#49d49d' : '#c9a96e';
    for (let i = 0; i < 11; i++) {
      const h = 14 + Math.sin(i * 1.15) * 18 + (i % 2) * 10;
      ctx.fillRect(146 + i * 20, 198 - h / 2, 10, h);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHighwaySignTexture(topLine: string, bottomLine: string, maxAnisotropy: number) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  // Authentic California Caltrans reflective highway green
  ctx.fillStyle = '#065f3a';
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 996, 228);

  ctx.fillStyle = '#f8fafc';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 84px "Barlow Condensed", Arial, sans-serif';
  ctx.fillText(topLine, 512, 98);

  ctx.fillStyle = '#f2f5f3';
  ctx.font = '600 54px "DM Sans", Arial, sans-serif';
  ctx.fillText(bottomLine, 512, 182);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createLocalSignTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  accentHex: string,
  maxAnisotropy: number,
) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 1024, 256);

  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 1024, 18);
  ctx.fillRect(0, 238, 1024, 18);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f8f6f0';
  ctx.font = '700 88px "Barlow Condensed", Arial, sans-serif';
  ctx.fillText(title, 512, 108);

  ctx.fillStyle = accentHex;
  ctx.font = '600 34px "DM Sans", Arial, sans-serif';
  ctx.fillText(subtitle, 512, 188);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createCrosswalkTexture(maxAnisotropy: number) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 128);
  ctx.fillStyle = '#e5e9f0';
  for (let x = 22; x < 490; x += 62) {
    ctx.fillRect(x, 10, 34, 108);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createPylonSignTexture(maxAnisotropy: number) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#0c0e12';
  ctx.fillRect(0, 0, 512, 1024);

  // Brushed bronze frame
  ctx.strokeStyle = '#c9a96e';
  ctx.lineWidth = 18;
  ctx.strokeRect(24, 24, 464, 976);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#e5c88c';
  ctx.font = '700 176px "Barlow Condensed", Arial, sans-serif';
  ctx.fillText('4C', 256, 250);

  ctx.fillStyle = '#f6f2e8';
  ctx.font = '700 68px "Barlow Condensed", Arial, sans-serif';
  ctx.fillText('4 CORNERS', 256, 375);

  ctx.fillStyle = '#c9a96e';
  ctx.font = '600 38px "DM Sans", Arial, sans-serif';
  ctx.fillText('WHEELS & TIRES', 256, 438);

  ctx.fillStyle = '#252932';
  ctx.fillRect(72, 505, 368, 4);

  ctx.fillStyle = '#d4d8e0';
  ctx.font = '500 30px "DM Sans", Arial, sans-serif';
  ctx.fillText('NEW & USED TIRES', 256, 590);
  ctx.fillText('CUSTOM WHEELS', 256, 650);
  ctx.fillText('MOUNT & BALANCE', 256, 710);
  ctx.fillText('FLAT REPAIR', 256, 770);

  ctx.fillStyle = '#c9a96e';
  ctx.font = '700 42px "IBM Plex Mono", monospace';
  ctx.fillText('OPEN LATE', 256, 875);

  ctx.fillStyle = '#f6f2e8';
  ctx.font = '600 30px "DM Sans", Arial, sans-serif';
  ctx.fillText('(951) 399-0002', 256, 932);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createSparkTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 28);
  grad.addColorStop(0, 'rgba(255,252,225,1.0)');
  grad.addColorStop(0.28, 'rgba(255,186,78,0.95)');
  grad.addColorStop(0.65, 'rgba(255,95,20,0.35)');
  grad.addColorStop(1, 'rgba(255,60,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

import * as THREE from 'three';
import { createSoftParticleTexture, createSparkTexture } from './textures';

export interface ParticleSystems {
  group: THREE.Group;
  updateRain: (
    dt: number,
    center: THREE.Vector3,
    intensity: number,
    slantX: number,
    speedMult: number,
  ) => void;
  triggerBlowout: (origin: THREE.Vector3) => void;
  updateBlowout: (dt: number) => void;
  updateSpray: (dt: number, wheelPositions: THREE.Vector3[], amount: number) => void;
  updateSparks: (dt: number, origin: THREE.Vector3, active: boolean) => void;
  dispose: () => void;
}

interface BurstParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

export function buildParticles(isSoftwareGl: boolean): ParticleSystems {
  const group = new THREE.Group();
  const softTex = createSoftParticleTexture();
  const sparkTex = createSparkTexture();

  // ------------------------------------------------------------------
  // 1. 3D World-Space Rain Streaks (LineSegments wrapping around vehicle)
  // ------------------------------------------------------------------
  const rainCount = isSoftwareGl ? 360 : 1200;
  const rainBoxW = 36;
  const rainBoxH = 20;
  const rainBoxD = 36;

  const rainPositions = new Float32Array(rainCount * 2 * 3);
  const rainSeeds = new Float32Array(rainCount * 4);

  for (let i = 0; i < rainCount; i++) {
    rainSeeds[i * 4 + 0] = (Math.random() - 0.5) * rainBoxW;
    rainSeeds[i * 4 + 1] = Math.random() * rainBoxH;
    rainSeeds[i * 4 + 2] = (Math.random() - 0.5) * rainBoxD;
    rainSeeds[i * 4 + 3] = 17 + Math.random() * 11;
  }

  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = new THREE.LineBasicMaterial({
    color: 0xd4e6fa,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.frustumCulled = false;
  group.add(rainLines);

  const updateRain = (
    dt: number,
    center: THREE.Vector3,
    intensity: number,
    slantX: number,
    speedMult: number,
  ) => {
    const attr = rainGeo.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const activeCount = Math.min(rainCount, Math.floor(rainCount * intensity));
    rainGeo.setDrawRange(0, activeCount * 2);
    rainMat.opacity = Math.min(0.68, 0.24 + intensity * 0.36);

    for (let i = 0; i < activeCount; i++) {
      let ox = rainSeeds[i * 4 + 0];
      let oy = rainSeeds[i * 4 + 1];
      let oz = rainSeeds[i * 4 + 2];
      const sp = rainSeeds[i * 4 + 3] * speedMult;

      oy -= sp * dt;
      ox += slantX * sp * 0.3 * dt;

      if (oy < -0.5) {
        oy += rainBoxH;
        ox = (Math.random() - 0.5) * rainBoxW;
        oz = (Math.random() - 0.5) * rainBoxD;
      }
      if (ox > rainBoxW * 0.5) ox -= rainBoxW;
      if (ox < -rainBoxW * 0.5) ox += rainBoxW;

      rainSeeds[i * 4 + 0] = ox;
      rainSeeds[i * 4 + 1] = oy;
      rainSeeds[i * 4 + 2] = oz;

      const wx = center.x + ox;
      const wy = Math.max(0.05, oy);
      const wz = center.z + oz;
      const streak = 0.65 + sp * 0.036;

      const base = i * 6;
      arr[base + 0] = wx;
      arr[base + 1] = wy;
      arr[base + 2] = wz;
      arr[base + 3] = wx - slantX * streak * 0.34;
      arr[base + 4] = wy + streak;
      arr[base + 5] = wz;
    }

    attr.needsUpdate = true;
  };

  // ------------------------------------------------------------------
  // 2. Tire Blowout Radial Water & Rubber Debris Burst
  // ------------------------------------------------------------------
  const burstCount = isSoftwareGl ? 70 : 190;
  const burstPositions = new Float32Array(burstCount * 3);
  const burstPool: BurstParticle[] = Array.from({ length: burstCount }, () => ({
    x: 0,
    y: -100,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    life: 0,
    maxLife: 1,
  }));

  const burstGeo = new THREE.BufferGeometry();
  burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPositions, 3));
  const burstMat = new THREE.PointsMaterial({
    map: softTex,
    color: 0xe6f2ff,
    size: 0.85,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const burstPoints = new THREE.Points(burstGeo, burstMat);
  burstPoints.frustumCulled = false;
  group.add(burstPoints);

  let burstActive = false;

  const triggerBlowout = (origin: THREE.Vector3) => {
    burstActive = true;
    for (let i = 0; i < burstCount; i++) {
      const p = burstPool[i];
      const ang = Math.random() * Math.PI * 2;
      const speed = 3.0 + Math.random() * 9.5;
      p.x = origin.x + (Math.random() - 0.5) * 0.35;
      p.y = origin.y + 0.1 + Math.random() * 0.25;
      p.z = origin.z + (Math.random() - 0.5) * 0.35;
      p.vx = Math.cos(ang) * speed + 1.4;
      p.vy = 2.8 + Math.random() * 6.8;
      p.vz = Math.sin(ang) * speed;
      p.life = 0;
      p.maxLife = 0.6 + Math.random() * 0.72;
    }
  };

  const updateBlowout = (dt: number) => {
    if (!burstActive) return;
    const attr = burstGeo.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    let alive = 0;

    for (let i = 0; i < burstCount; i++) {
      const p = burstPool[i];
      p.life += dt;
      if (p.life < p.maxLife) {
        alive++;
        p.vy -= 11.8 * dt;
        p.x += p.vx * dt;
        p.y = Math.max(0.05, p.y + p.vy * dt);
        p.z += p.vz * dt;
        arr[i * 3 + 0] = p.x;
        arr[i * 3 + 1] = p.y;
        arr[i * 3 + 2] = p.z;
      } else {
        arr[i * 3 + 1] = -100;
      }
    }

    burstMat.opacity = alive > 0 ? Math.min(0.95, (alive / burstCount) * 1.35) : 0;
    if (alive === 0) burstActive = false;
    attr.needsUpdate = true;
  };

  // ------------------------------------------------------------------
  // 3. Hydroplane Rooster-Tail Spray & Volumetric Tire Vapor
  // ------------------------------------------------------------------
  const sprayCount = isSoftwareGl ? 80 : 210;
  const sprayPositions = new Float32Array(sprayCount * 3);
  const sprayPool: BurstParticle[] = Array.from({ length: sprayCount }, () => ({
    x: 0,
    y: -100,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    life: 1,
    maxLife: 1,
  }));
  let sprayCursor = 0;

  const sprayGeo = new THREE.BufferGeometry();
  sprayGeo.setAttribute('position', new THREE.BufferAttribute(sprayPositions, 3));
  const sprayMat = new THREE.PointsMaterial({
    map: softTex,
    color: 0xcfe2f5,
    size: 1.25,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  const sprayPoints = new THREE.Points(sprayGeo, sprayMat);
  sprayPoints.frustumCulled = false;
  group.add(sprayPoints);

  const updateSpray = (dt: number, wheelPositions: THREE.Vector3[], amount: number) => {
    const attr = sprayGeo.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;

    const spawnPerFrame = Math.floor(amount * (isSoftwareGl ? 5 : 12));
    for (let s = 0; s < spawnPerFrame; s++) {
      const origin = wheelPositions[s % wheelPositions.length];
      if (!origin) continue;
      const p = sprayPool[sprayCursor % sprayCount];
      sprayCursor++;
      p.x = origin.x + (Math.random() - 0.5) * 0.5;
      p.y = 0.16 + Math.random() * 0.25;
      p.z = origin.z + (Math.random() - 0.5) * 0.48;
      p.vx = (Math.random() - 0.5) * 2.8;
      p.vy = 1.4 + Math.random() * (3.2 * amount);
      p.vz = -1.8 - Math.random() * 3.0;
      p.life = 0;
      p.maxLife = 0.4 + Math.random() * 0.55;
    }

    for (let i = 0; i < sprayCount; i++) {
      const p = sprayPool[i];
      p.life += dt;
      if (p.life < p.maxLife) {
        p.vy -= 5.2 * dt;
        p.x += p.vx * dt;
        p.y = Math.max(0.08, p.y + p.vy * dt);
        p.z += p.vz * dt;
        arr[i * 3 + 0] = p.x;
        arr[i * 3 + 1] = p.y;
        arr[i * 3 + 2] = p.z;
      } else {
        arr[i * 3 + 1] = -100;
      }
    }

    sprayMat.opacity = 0.16 + Math.min(0.46, amount * 0.42);
    attr.needsUpdate = true;
  };

  // ------------------------------------------------------------------
  // 4. Metallic Rim-Scrape Amber Sparks (bouncing off wet asphalt!)
  // ------------------------------------------------------------------
  const sparkCount = isSoftwareGl ? 36 : 95;
  const sparkPositions = new Float32Array(sparkCount * 3);
  const sparkPool: BurstParticle[] = Array.from({ length: sparkCount }, () => ({
    x: 0,
    y: -100,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    life: 1,
    maxLife: 1,
  }));
  let sparkCursor = 0;

  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
  const sparkMat = new THREE.PointsMaterial({
    map: sparkTex,
    color: 0xffd27a,
    size: 0.34,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
  sparkPoints.frustumCulled = false;
  group.add(sparkPoints);

  const updateSparks = (dt: number, origin: THREE.Vector3, active: boolean) => {
    const attr = sparkGeo.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;

    if (active) {
      const spawn = isSoftwareGl ? 2 : 5;
      for (let i = 0; i < spawn; i++) {
        const p = sparkPool[sparkCursor % sparkCount];
        sparkCursor++;
        p.x = origin.x + (Math.random() - 0.5) * 0.25;
        p.y = 0.08 + Math.random() * 0.1;
        p.z = origin.z - 0.15 + (Math.random() - 0.5) * 0.25;
        p.vx = 0.5 + (Math.random() - 0.2) * 3.8;
        p.vy = 1.6 + Math.random() * 3.4;
        p.vz = -3.8 - Math.random() * 4.2;
        p.life = 0;
        p.maxLife = 0.24 + Math.random() * 0.36;
      }
    }

    let alive = 0;
    for (let i = 0; i < sparkCount; i++) {
      const p = sparkPool[i];
      p.life += dt;
      if (p.life < p.maxLife) {
        alive++;
        p.vy -= 14.5 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        if (p.y < 0.03) {
          p.y = 0.03;
          p.vy = Math.abs(p.vy) * 0.42; // wet asphalt bounce
        }
        arr[i * 3 + 0] = p.x;
        arr[i * 3 + 1] = p.y;
        arr[i * 3 + 2] = p.z;
      } else {
        arr[i * 3 + 1] = -100;
      }
    }

    sparkMat.opacity = alive > 0 ? 1.0 : 0.0;
    attr.needsUpdate = true;
  };

  const dispose = () => {
    rainGeo.dispose();
    rainMat.dispose();
    burstGeo.dispose();
    burstMat.dispose();
    sprayGeo.dispose();
    sprayMat.dispose();
    sparkGeo.dispose();
    sparkMat.dispose();
    softTex.dispose();
    sparkTex.dispose();
  };

  return { group, updateRain, triggerBlowout, updateBlowout, updateSpray, updateSparks, dispose };
}

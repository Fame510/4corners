import * as THREE from 'three';
import {
  createLakeWaterMaterial,
  createLampHaloMaterial,
  createMountainRidgeMaterial,
  createPalmFrondMaterial,
} from './shaders';
import {
  createCrosswalkTexture,
  createHighwaySignTexture,
  createLocalSignTexture,
  createPuddleTexture,
  createPylonSignTexture,
  createRoadTextures,
  createShopSignTexture,
} from './textures';
import nbSkyUrl from '../assets/images/nb_gta6_sky_1798062812793.jpg';
import nbShopBaysUrl from '../assets/images/nb_shop_bays_1798061962850.jpg';
import nbShowroomUrl from '../assets/images/nb_showroom_lounge_1798061964137.jpg';
import nbConcreteUrl from '../assets/images/nb_concrete_lot_1798061964819.jpg';
import nbFasciaCladUrl from '../assets/images/nb_shop_roof_sign_1798062376471.jpg';
import nbFacadePlazaUrl from '../assets/images/nb_facade_plaza_1798063969875.jpg';
import nbFacadeAutoUrl from '../assets/images/nb_facade_auto_1798063970204.jpg';
import nbFacadeMarketUrl from '../assets/images/nb_facade_market_1798063982474.jpg';
import nbFacadeWestRowUrl from '../assets/images/nb_facade_west_row_1798063983210.jpg';
import nbMountainRidgeUrl from '../assets/images/nb_mountain_ridge_1798063982591.jpg';
import nbPalmFrondUrl from '../assets/images/nb_palm_frond_cutout_1798063971098.jpg';
import nbWetAsphaltUrl from '../assets/images/nb_wet_asphalt_pbr_1798063970931.jpg';

/** Authentic Lake Elsinore Multi-Block Coordinates (1 unit = 1m) */
export const INTERSECTION_POS = new THREE.Vector3(0, 0, -72); // SR-74 / Riverside Dr & Machado St
export const BLOWOUT_HAZARD_POS = new THREE.Vector3(2.4, 0.02, -8.5); // Flooded storm drain on Lakeshore Dr
export const SHOP_ARRIVAL_POS = new THREE.Vector3(10.8, 0, 18.0); // 16881 Lakeshore Dr (4 Corners)

export interface TrafficCar {
  group: THREE.Group;
  axis: 'x' | 'z';
  dir: 1 | -1;
  speed: number;
  min: number;
  max: number;
}

export function buildLakeElsinoreWorld(
  scene: THREE.Scene,
  maxAnisotropy: number,
  isSoftwareGl: boolean,
) {
  const world = new THREE.Group();
  scene.add(world);

  const loader = new THREE.TextureLoader();
  const loadSRGB = (url: string, rx = 1, ry = 1, ox = 0, oy = 0) => {
    const tex = loader.load(url);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    if (rx !== 1 || ry !== 1 || ox !== 0 || oy !== 0) {
      if (ox === 0 && oy === 0) {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
      } else {
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
      }
      tex.repeat.set(rx, ry);
      tex.offset.set(ox, oy);
    }
    return tex;
  };

  // ------------------------------------------------------------------
  // 1. Crisp GTA 6 Coral-Teal Lake Elsinore Twilight Sky Dome
  // ------------------------------------------------------------------
  const skyTex = loadSRGB(nbSkyUrl);
  const skyMat = new THREE.MeshBasicMaterial({
    map: skyTex,
    color: 0xffffff,
    side: THREE.BackSide,
    fog: false,
    depthWrite: false,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(280, 40, 22), skyMat);
  skyDome.position.y = -22;
  skyDome.rotation.y = Math.PI * 0.72;
  world.add(skyDome);

  // 360° Panoramic Ortega Mountains Silhouette with Twinkling Hillside Lights
  // Replaces low-poly pyramids with an authentic SoCal dusk ridge cutout!
  const ridgeTex = loadSRGB(nbMountainRidgeUrl);
  ridgeTex.wrapS = THREE.RepeatWrapping;
  ridgeTex.wrapT = THREE.ClampToEdgeWrapping;
  const ridgeMat = createMountainRidgeMaterial(ridgeTex);
  const ridgeCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(235, 235, 68, 64, 1, true),
    ridgeMat,
  );
  ridgeCylinder.position.set(-10, 22, -10);
  world.add(ridgeCylinder);

  // ------------------------------------------------------------------
  // 2. Ground + Animated GLSL Rippling Lake Elsinore Water Basin (West Side)
  // ------------------------------------------------------------------
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x0f131a,
    roughness: 0.9,
    metalness: 0.08,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(560, 560), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.04;
  ground.receiveShadow = true;
  world.add(ground);

  const lakeMat = createLakeWaterMaterial();
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(210, 270, 1, 1), lakeMat);
  lake.rotation.x = -Math.PI / 2;
  lake.position.set(-119, 0.012, 16);
  world.add(lake);

  // Concrete seawall curb + warm promenade bollard lights separating Lakeshore Dr from water
  const curbMat = new THREE.MeshStandardMaterial({ color: 0x2a303a, roughness: 0.74 });
  const seawall = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.82, 195), curbMat);
  seawall.position.set(-13.8, 0.41, 12);
  world.add(seawall);

  // Top rail along seawall promenade
  const railMat = new THREE.MeshStandardMaterial({ color: 0x3b424e, metalness: 0.68, roughness: 0.36 });
  const seawallRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 195), railMat);
  seawallRail.position.set(-13.8, 1.24, 12);
  world.add(seawallRail);

  const promGlow = new THREE.MeshStandardMaterial({
    color: 0xffe4b5,
    emissive: 0xffb354,
    emissiveIntensity: 1.85,
  });
  for (let z = -54; z <= 74; z += 12) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.08, 8), curbMat);
    post.position.set(-12.85, 0.54, z);
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.16, 8), promGlow);
    bulb.position.set(-12.85, 1.06, z);
    const fencePost = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.08), railMat);
    fencePost.position.set(-13.8, 1.02, z);
    world.add(post, bulb, fencePost);
  }

  // Raised concrete sidewalks flanking Lakeshore Dr & SR-74
  const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x262c36, roughness: 0.72, metalness: 0.1 });
  const swLakeshoreW = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.22, 185), sidewalkMat);
  swLakeshoreW.position.set(-10.4, 0.11, 8);
  const swLakeshoreE1 = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.22, 64), sidewalkMat);
  swLakeshoreE1.position.set(9.6, 0.11, -34);
  const swSR74N = new THREE.Mesh(new THREE.BoxGeometry(195, 0.22, 4.6), sidewalkMat);
  swSR74N.position.set(-34, 0.11, -81.8);
  const swSR74S = new THREE.Mesh(new THREE.BoxGeometry(125, 0.22, 4.6), sidewalkMat);
  swSR74S.position.set(-70, 0.11, -62.2);
  world.add(swLakeshoreW, swLakeshoreE1, swSR74N, swSR74S);

  // Subtle painted red fire-lane curb accents near intersections
  const redCurbMat = new THREE.MeshStandardMaterial({ color: 0x8f2424, roughness: 0.78 });
  const rc1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.23, 14), redCurbMat);
  rc1.position.set(7.6, 0.115, -14);
  const rc2 = new THREE.Mesh(new THREE.BoxGeometry(14, 0.23, 0.28), redCurbMat);
  rc2.position.set(-18, 0.115, -64.4);
  world.add(rc1, rc2);

  // ------------------------------------------------------------------
  // 3. Rain-Soaked Wet Asphalt Road Network (SR-74 + Machado St + Lakeshore Dr)
  // ------------------------------------------------------------------
  const wetAsphaltTex = loadSRGB(nbWetAsphaltUrl, 1, 14);
  const { map: nsRoadMap, roughnessMap: nsRoadRough } = createRoadTextures(maxAnisotropy);
  const roadMatNS = new THREE.MeshStandardMaterial({
    map: nsRoadMap,
    bumpMap: wetAsphaltTex,
    bumpScale: 0.045,
    roughnessMap: nsRoadRough,
    roughness: 0.34,
    metalness: 0.28,
    envMapIntensity: 1.38,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  // LAKESHORE DR (North-South at x = 0)
  const lakeshore = new THREE.Mesh(new THREE.PlaneGeometry(15.0, 190), roadMatNS);
  lakeshore.rotation.x = -Math.PI / 2;
  lakeshore.position.set(0, 0.0, 2);
  lakeshore.receiveShadow = true;
  world.add(lakeshore);

  // SR-74 / RIVERSIDE DR (East-West at z = -72)
  const ewRoadMap = nsRoadMap.clone();
  ewRoadMap.needsUpdate = true;
  ewRoadMap.repeat.set(1, 14);
  const ewRoadRough = nsRoadRough.clone();
  ewRoadRough.needsUpdate = true;
  ewRoadRough.repeat.set(1, 14);
  const roadMatEW = new THREE.MeshStandardMaterial({
    map: ewRoadMap,
    bumpMap: wetAsphaltTex,
    bumpScale: 0.045,
    roughnessMap: ewRoadRough,
    roughness: 0.34,
    metalness: 0.28,
    envMapIntensity: 1.38,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const riversideDr = new THREE.Mesh(new THREE.PlaneGeometry(15.0, 210), roadMatEW);
  riversideDr.rotation.x = -Math.PI / 2;
  riversideDr.rotation.z = Math.PI / 2;
  riversideDr.position.set(-35, 0.004, -72);
  riversideDr.receiveShadow = true;
  world.add(riversideDr);

  // Crisp dark wet intersection asphalt patch at SR-74 & Machado/Lakeshore
  const interPatch = new THREE.Mesh(
    new THREE.PlaneGeometry(15.2, 15.2),
    new THREE.MeshStandardMaterial({
      map: loadSRGB(nbWetAsphaltUrl, 2, 2),
      color: 0x3a404c,
      roughness: 0.28,
      metalness: 0.32,
      envMapIntensity: 1.35,
    }),
  );
  interPatch.rotation.x = -Math.PI / 2;
  interPatch.position.set(0, 0.008, -72);
  interPatch.receiveShadow = true;
  world.add(interPatch);

  // Vivid white painted crosswalk zebra bars
  const cwTex = createCrosswalkTexture(maxAnisotropy);
  const cwMat = new THREE.MeshBasicMaterial({
    map: cwTex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
  });
  [
    { x: -9.0, z: -72, ry: Math.PI / 2 },
    { x: 9.0, z: -72, ry: Math.PI / 2 },
    { x: 0, z: -63.0, ry: 0 },
    { x: 0, z: -81.0, ry: 0 },
    { x: 0, z: 4.5, ry: 0 },
  ].forEach((cw) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(13.8, 3.0), cwMat);
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = cw.ry;
    m.position.set(cw.x, 0.015, cw.z);
    world.add(m);
  });

  // Flooded storm-drain blowout puddle on right lane of Lakeshore Dr
  const puddleMat = new THREE.MeshStandardMaterial({
    map: createPuddleTexture(),
    color: 0x8db8e8,
    transparent: true,
    opacity: 0.82,
    roughness: 0.04,
    metalness: 0.85,
    depthWrite: false,
  });
  const hazardPuddle = new THREE.Mesh(new THREE.CircleGeometry(3.2, 32), puddleMat);
  hazardPuddle.rotation.x = -Math.PI / 2;
  hazardPuddle.position.set(BLOWOUT_HAZARD_POS.x, 0.022, BLOWOUT_HAZARD_POS.z);
  world.add(hazardPuddle);

  // Reflective road cones & steel drain grate flanking blowout puddle
  const coneMat = new THREE.MeshStandardMaterial({ color: 0xff5a18, roughness: 0.38 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f9, emissive: 0xc8d8ee, emissiveIntensity: 0.7 });
  [
    [5.6, -11.4],
    [5.9, -8.5],
    [5.6, -5.6],
  ].forEach(([cx, cz]) => {
    const c = new THREE.Group();
    c.position.set(cx, 0, cz);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.46), new THREE.MeshStandardMaterial({ color: 0x16181c }));
    base.position.y = 0.03;
    const b = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.78, 12), coneMat);
    b.position.y = 0.42;
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.145, 0.13, 12), stripeMat);
    s.position.y = 0.51;
    c.add(base, b, s);
    world.add(c);
  });

  // ------------------------------------------------------------------
  // 4. Overhead Caltrans Highway Gantries + Traffic Signals at Machado St
  // ------------------------------------------------------------------
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x2b313b, metalness: 0.8, roughness: 0.32 });

  const buildOverheadGantry = (
    x: number,
    z: number,
    rotY: number,
    topLine: string,
    bottomLine: string,
  ) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    const poleL = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 8.2, 12), steelMat);
    poleL.position.set(-8.6, 4.1, 0);
    const poleR = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 8.2, 12), steelMat);
    poleR.position.set(8.6, 4.1, 0);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.34, 0.34), steelMat);
    beam.position.set(0, 7.6, 0);

    const signTex = createHighwaySignTexture(topLine, bottomLine, maxAnisotropy);
    const signMat = new THREE.MeshStandardMaterial({
      map: signTex,
      emissiveMap: signTex,
      emissive: 0xdff5ea,
      emissiveIntensity: 0.58,
      roughness: 0.34,
    });
    const board = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 2.2), signMat);
    board.position.set(0, 7.6, -0.22);
    board.rotation.y = Math.PI;
    const boardBack = new THREE.Mesh(new THREE.BoxGeometry(8.8, 2.35, 0.14), steelMat);
    boardBack.position.set(0, 7.6, -0.14);

    // Realistic 3-aspect traffic signal heads (Red / Amber / Glowing Green)
    const housingMat = new THREE.MeshStandardMaterial({ color: 0x111316, roughness: 0.6 });
    const greenGlow = new THREE.MeshStandardMaterial({ color: 0x22ff99, emissive: 0x16e885, emissiveIntensity: 2.1 });
    const dimRed = new THREE.MeshStandardMaterial({ color: 0x451215, roughness: 0.4 });
    const dimAmber = new THREE.MeshStandardMaterial({ color: 0x4a330c, roughness: 0.4 });
    [-5.6, 5.6].forEach((sx) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.48, 0.44), housingMat);
      box.position.set(sx, 6.72, 0);
      const rLens = new THREE.Mesh(new THREE.CircleGeometry(0.15, 14), dimRed);
      rLens.position.set(sx, 7.12, -0.23);
      rLens.rotation.y = Math.PI;
      const aLens = new THREE.Mesh(new THREE.CircleGeometry(0.15, 14), dimAmber);
      aLens.position.set(sx, 6.72, -0.23);
      aLens.rotation.y = Math.PI;
      const gLens = new THREE.Mesh(new THREE.CircleGeometry(0.16, 14), greenGlow);
      gLens.position.set(sx, 6.32, -0.23);
      gLens.rotation.y = Math.PI;
      g.add(box, rLens, aLens, gLens);
    });

    g.add(poleL, poleR, beam, board, boardBack);
    world.add(g);
  };

  buildOverheadGantry(-32, -72, Math.PI / 2, 'SR-74 · RIVERSIDE DR', 'MACHADO ST  ·  LAKESHORE DR  →');
  buildOverheadGantry(0, -61.5, Math.PI, 'LAKESHORE DR SOUTH', '16800 BLOCK · AUTO DISTRICT');

  // ------------------------------------------------------------------
  // 5. Photorealistic Architectural Storefront Helper (Nano Banana Facades!)
  // ------------------------------------------------------------------
  const roofDarkMat = new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: 0.78 });
  const hvacMat = new THREE.MeshStandardMaterial({ color: 0x3b404a, metalness: 0.65, roughness: 0.45 });

  const buildPhotoStorefront = (opts: {
    x: number;
    z: number;
    rotY: number;
    width: number;
    height: number;
    depth: number;
    facadeUrl: string;
    uvRepeat: [number, number];
    uvOffset: [number, number];
    emissiveHex?: number;
    emissiveIntensity?: number;
    sign?: { title: string; subtitle: string; bg: string; accent: string; w: number; h: number; y: number };
    pointLightHex?: number;
  }) => {
    const g = new THREE.Group();
    g.position.set(opts.x, 0, opts.z);
    g.rotation.y = opts.rotY;

    // Building shell with dark masonry sides & back
    const hull = new THREE.Mesh(new THREE.BoxGeometry(opts.width, opts.height, opts.depth), roofDarkMat);
    hull.position.y = opts.height / 2;
    g.add(hull);

    // Parapet cap molding along roofline
    const parapet = new THREE.Mesh(
      new THREE.BoxGeometry(opts.width + 0.35, 0.32, opts.depth + 0.35),
      new THREE.MeshStandardMaterial({ color: 0x262b35, roughness: 0.6, metalness: 0.25 }),
    );
    parapet.position.y = opts.height + 0.14;
    g.add(parapet);

    // Rooftop HVAC units for believable urban skyline silhouette
    [-opts.width * 0.26, opts.width * 0.22].forEach((hx, i) => {
      const unit = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.95, 1.8), hvacMat);
      unit.position.set(hx, opts.height + 0.75, i === 0 ? -0.6 : 0.8);
      g.add(unit);
    });

    // Crisp UV-cropped photorealistic storefront facade facing +Z
    const fTex = loadSRGB(opts.facadeUrl, opts.uvRepeat[0], opts.uvRepeat[1], opts.uvOffset[0], opts.uvOffset[1]);
    const fMat = new THREE.MeshStandardMaterial({
      map: fTex,
      emissiveMap: fTex,
      emissive: opts.emissiveHex ?? 0xffe8cc,
      emissiveIntensity: opts.emissiveIntensity ?? 0.92,
      roughness: 0.42,
      metalness: 0.14,
    });
    const facade = new THREE.Mesh(new THREE.PlaneGeometry(opts.width, opts.height), fMat);
    facade.position.set(0, opts.height / 2, opts.depth / 2 + 0.05);
    g.add(facade);

    if (opts.sign) {
      const sTex = createLocalSignTexture(opts.sign.title, opts.sign.subtitle, opts.sign.bg, opts.sign.accent, maxAnisotropy);
      const sMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(opts.sign.w, opts.sign.h),
        new THREE.MeshStandardMaterial({
          map: sTex,
          emissiveMap: sTex,
          emissive: 0xffffff,
          emissiveIntensity: 0.92,
        }),
      );
      sMesh.position.set(0, opts.sign.y, opts.depth / 2 + 0.16);
      g.add(sMesh);
    }

    if (opts.pointLightHex) {
      const pl = new THREE.PointLight(opts.pointLightHex, isSoftwareGl ? 22 : 38, 24, 1.45);
      pl.position.set(0, opts.height * 0.58, opts.depth / 2 + 2.2);
      g.add(pl);
    }

    world.add(g);
    return g;
  };

  // Block 1 (SR-74 South): Gas Canopy + Ortega Market photorealistic convenience store
  const gasGroup = new THREE.Group();
  gasGroup.position.set(-54, 0, -52);
  world.add(gasGroup);

  const canopyRoof = new THREE.Mesh(
    new THREE.BoxGeometry(20.5, 1.32, 11.4),
    new THREE.MeshStandardMaterial({ color: 0x171b22, roughness: 0.42, metalness: 0.35 }),
  );
  canopyRoof.position.y = 5.4;
  const canopyNeonCoral = new THREE.Mesh(
    new THREE.BoxGeometry(20.7, 0.22, 11.6),
    new THREE.MeshStandardMaterial({ color: 0xff7054, emissive: 0xff5a3c, emissiveIntensity: 1.5 }),
  );
  canopyNeonCoral.position.y = 4.92;
  const canopyNeonTeal = new THREE.Mesh(
    new THREE.BoxGeometry(20.7, 0.18, 11.6),
    new THREE.MeshStandardMaterial({ color: 0x38d2c6, emissive: 0x20c4b8, emissiveIntensity: 1.4 }),
  );
  canopyNeonTeal.position.y = 5.22;
  gasGroup.add(canopyRoof, canopyNeonCoral, canopyNeonTeal);

  const canopyGlow = new THREE.PointLight(0xffbe88, isSoftwareGl ? 30 : 54, 28, 1.38);
  canopyGlow.position.set(0, 4.4, 0);
  gasGroup.add(canopyGlow);

  [-6, 0, 6].forEach((px) => {
    if (px !== 0) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, 5.2, 0.65), steelMat);
      col.position.set(px, 2.6, 0);
      gasGroup.add(col);
    }
    const pump = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1.95, 0.78),
      new THREE.MeshStandardMaterial({ color: 0x242a34, roughness: 0.48 }),
    );
    pump.position.set(px, 0.98, 2.8);
    const pumpScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.58, 0.36),
      new THREE.MeshBasicMaterial({ color: 0x56d8d0 }),
    );
    pumpScreen.position.set(px, 1.38, 2.4);
    pumpScreen.rotation.y = Math.PI;
    gasGroup.add(pump, pumpScreen);
  });

  // Photorealistic Ortega Market building behind gas pumps
  buildPhotoStorefront({
    x: -54,
    z: -40.5,
    rotY: Math.PI,
    width: 21,
    height: 5.8,
    depth: 9.0,
    facadeUrl: nbFacadeMarketUrl,
    uvRepeat: [0.84, 0.55],
    uvOffset: [0.08, 0.22],
    emissiveHex: 0xffeef8,
    emissiveIntensity: 0.94,
    pointLightHex: 0x55d8ce,
  });

  // Block 1 (SR-74 North): Photorealistic Elsinore Plaza (Cafe, Barber, Taco Spot)
  buildPhotoStorefront({
    x: -28,
    z: -90,
    rotY: 0,
    width: 28,
    height: 7.4,
    depth: 9.5,
    facadeUrl: nbFacadePlazaUrl,
    uvRepeat: [0.94, 0.65],
    uvOffset: [0.03, 0.16],
    emissiveHex: 0xffe4c4,
    emissiveIntensity: 0.9,
    pointLightHex: 0xffc688,
  });

  // Block 1 (SR-74 Far West): Photorealistic Diner / Tint & Glass / Liquor / Cleaners strip!
  buildPhotoStorefront({
    x: -74,
    z: -90.5,
    rotY: 0,
    width: 34,
    height: 7.2,
    depth: 9.8,
    facadeUrl: nbFacadeWestRowUrl,
    uvRepeat: [0.86, 0.45],
    uvOffset: [0.09, 0.26],
    emissiveHex: 0xffe0c0,
    emissiveIntensity: 0.95,
    pointLightHex: 0xffaa68,
  });

  // Extra distant corner commercial block east of SR-74 intersection for depth
  buildPhotoStorefront({
    x: 22,
    z: -90.5,
    rotY: 0,
    width: 26,
    height: 6.8,
    depth: 9.2,
    facadeUrl: nbFacadePlazaUrl,
    uvRepeat: [0.94, 0.65],
    uvOffset: [0.03, 0.16],
    emissiveHex: 0xe6e4ff,
    emissiveIntensity: 0.72,
  });

  // Block 2 (Real Neighbor): Longtin's Auto Supply (16791 Lakeshore Dr) — Photorealistic Masonry Storefront!
  buildPhotoStorefront({
    x: 17.5,
    z: -40,
    rotY: -Math.PI / 2,
    width: 18,
    height: 6.8,
    depth: 11.2,
    facadeUrl: nbFacadeAutoUrl,
    uvRepeat: [0.72, 0.71],
    uvOffset: [0.25, 0.14],
    emissiveHex: 0xffe2ba,
    emissiveIntensity: 0.96,
    sign: {
      title: "LONGTIN'S AUTO",
      subtitle: '16791 LAKESHORE DR · PARTS & SUPPLY',
      bg: '#0d1b2a',
      accent: '#ffb703',
      w: 12.8,
      h: 1.9,
      y: 5.55,
    },
    pointLightHex: 0xffcb80,
  });

  // Adjacent commercial strip north of 4 Corners driveway for continuous Lakeshore streetwall
  buildPhotoStorefront({
    x: 18.0,
    z: -18.5,
    rotY: -Math.PI / 2,
    width: 14,
    height: 6.2,
    depth: 10.6,
    facadeUrl: nbFacadeWestRowUrl,
    uvRepeat: [0.86, 0.45],
    uvOffset: [0.09, 0.26],
    emissiveHex: 0xffe4cc,
    emissiveIntensity: 0.85,
  });

  // ------------------------------------------------------------------
  // 6. Authentic SoCal Wooden Utility Poles & Sagging Overhead Power Lines!
  // ------------------------------------------------------------------
  const woodPoleMat = new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.94 });
  const wireMat = new THREE.LineBasicMaterial({ color: 0x0c0e12, transparent: true, opacity: 0.72 });

  const buildPowerLineRow = (points: [number, number][]) => {
    const tops: THREE.Vector3[] = [];
    points.forEach(([px, pz]) => {
      const pole = new THREE.Group();
      pole.position.set(px, 0, pz);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 9.8, 8), woodPoleMat);
      trunk.position.y = 4.9;
      const crossArm = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 0.16), woodPoleMat);
      crossArm.position.y = 9.0;
      pole.add(trunk, crossArm);
      world.add(pole);
      tops.push(new THREE.Vector3(px, 9.05, pz));
    });

    for (let i = 0; i < tops.length - 1; i++) {
      const a = tops[i];
      const b = tops[i + 1];
      [-0.95, 0.95].forEach((offset) => {
        const mid = a.clone().lerp(b, 0.5);
        mid.y -= 0.72; // realistic gravity sag!
        const p1 = a.clone().add(new THREE.Vector3(offset * 0.4, 0, offset * 0.4));
        const p2 = b.clone().add(new THREE.Vector3(offset * 0.4, 0, offset * 0.4));
        const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
        const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(16));
        world.add(new THREE.Line(geo, wireMat));
      });
    }
  };

  buildPowerLineRow([
    [-108, -82.8],
    [-82, -82.8],
    [-56, -82.8],
    [-30, -82.8],
    [12, -82.8],
  ]);
  buildPowerLineRow([
    [10.8, -58],
    [10.8, -32],
    [10.8, -6],
    [10.8, 42],
  ]);

  // ------------------------------------------------------------------
  // 7. Lush 12-Frond Cutout California Queen Palms + Warm Streetlamps
  // ------------------------------------------------------------------
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x2f231a, roughness: 0.94 });
  const frondTex = loadSRGB(nbPalmFrondUrl);
  const frondMat = createPalmFrondMaterial(frondTex);

  // Curved botanical frond plane geometry built once and shared
  const frondGeo = new THREE.PlaneGeometry(4.4, 1.55, 6, 1);
  frondGeo.translate(2.2, 0, 0); // Pivot at stem base
  const fPos = frondGeo.attributes.position;
  for (let v = 0; v < fPos.count; v++) {
    const x = fPos.getX(v);
    const tNorm = x / 4.4;
    fPos.setY(v, fPos.getY(v) - tNorm * tNorm * 1.15);
  }
  frondGeo.computeVertexNormals();

  const palmSpots: [number, number][] = [
    // Along SR-74 / Riverside Dr
    [-104, -61], [-82, -61], [-68, -83], [-44, -83], [-18, -61], [16, -61],
    // Along Lakeshore Dr (lakefront & shop side)
    [-11.8, -52], [-11.8, -28], [-11.8, -4], [-11.8, 22], [-11.8, 46],
    [11.0, -56], [11.0, -24], [11.0, -2], [13.5, 42],
  ];
  palmSpots.forEach(([px, pz], idx) => {
    const p = new THREE.Group();
    p.position.set(px, 0, pz);
    const h = 10.6 + (idx % 3) * 1.9;
    const lean = ((idx % 2) * 2 - 1) * 0.78;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(lean * 0.42, h * 0.5, 0.22),
      new THREE.Vector3(lean, h, 0),
    ]);
    p.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.23, 8, false), trunkMat));
    const crown = new THREE.Vector3(lean, h, 0);
    const frondsCount = isSoftwareGl ? 8 : 12;
    for (let f = 0; f < frondsCount; f++) {
      const frond = new THREE.Mesh(frondGeo, frondMat);
      frond.position.copy(crown);
      frond.rotation.order = 'YXZ';
      frond.rotation.y = (f / frondsCount) * Math.PI * 2 + (idx % 3) * 0.3;
      frond.rotation.z = f % 2 === 0 ? 0.14 : -0.22;
      p.add(frond);
    }
    world.add(p);
  });

  // Crisp sodium-amber streetlamps along both corridors + fire hydrant prop
  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffdfad,
    emissive: 0xffb34e,
    emissiveIntensity: 2.2,
  });
  const haloMat = createLampHaloMaterial(0xffb866, 0.065);
  const haloGeo = new THREE.ConeGeometry(4.2, 6.8, 16, 1, true);

  const placeLamp = (x: number, z: number, armDirX: number, armDirZ: number) => {
    const pole = new THREE.Group();
    pole.position.set(x, 0, z);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 7.6, 8), steelMat);
    shaft.position.y = 3.8;
    pole.add(shaft);
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(armDirX !== 0 ? 2.0 : 0.14, 0.12, armDirZ !== 0 ? 2.0 : 0.14),
      steelMat,
    );
    arm.position.set(armDirX * 1.0, 7.5, armDirZ * 1.0);
    pole.add(arm);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.1, 0.3), lampGlowMat);
    lamp.position.set(armDirX * 1.85, 7.42, armDirZ * 1.85);
    pole.add(lamp);
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.position.set(armDirX * 1.85, 3.8, armDirZ * 1.85);
    pole.add(halo);
    world.add(pole);
  };

  [-92, -62, -26].forEach((lx) => placeLamp(lx, -81.2, 0, 1));
  [-48, -22, 6, 36].forEach((lz) => placeLamp(-9.6, lz, 1, 0));

  // Fire hydrant near Longtin's sidewalk corner
  const hydrantMat = new THREE.MeshStandardMaterial({ color: 0xc92c24, roughness: 0.42, metalness: 0.3 });
  const hydrant = new THREE.Group();
  hydrant.position.set(8.3, 0.22, -28.0);
  const hBody = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.68, 10), hydrantMat);
  hBody.position.y = 0.34;
  const hCap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), hydrantMat);
  hCap.position.y = 0.7;
  hydrant.add(hBody, hCap);
  world.add(hydrant);

  // ------------------------------------------------------------------
  // 8. Destination: 4 CORNERS WHEELS & TIRES INC. (16881 Lakeshore Dr)
  // ------------------------------------------------------------------
  const concreteTex = loadSRGB(nbConcreteUrl, 5, 7);
  const lot = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 38),
    new THREE.MeshStandardMaterial({
      map: concreteTex,
      roughness: 0.3,
      metalness: 0.28,
      envMapIntensity: 1.32,
    }),
  );
  lot.rotation.x = -Math.PI / 2;
  lot.position.set(17.5, 0.01, 18.0);
  lot.receiveShadow = true;
  world.add(lot);

  const stallMat = new THREE.MeshStandardMaterial({ color: 0xc9a96e, roughness: 0.52 });
  [-9.6, -3.2, 3.2, 9.6].forEach((sz) => {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 0.14), stallMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(14.5, 0.018, 18.0 + sz);
    world.add(line);
  });

  // Illuminated monument pylon at 4 Corners driveway entrance
  const pylonTex = createPylonSignTexture(maxAnisotropy);
  const pylon = new THREE.Group();
  pylon.position.set(7.6, 0, 5.4);
  const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.46, 5.2, 2.1), steelMat);
  pFrame.position.y = 2.6;
  const pFaceMat = new THREE.MeshStandardMaterial({
    map: pylonTex,
    emissiveMap: pylonTex,
    emissive: 0xffe4b8,
    emissiveIntensity: 1.05,
    roughness: 0.32,
  });
  const pf1 = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 4.65), pFaceMat);
  pf1.position.set(0, 2.7, -1.07);
  pf1.rotation.y = Math.PI;
  const pf2 = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 4.65), pFaceMat);
  pf2.position.set(0, 2.7, 1.07);
  pylon.add(pFrame, pf1, pf2);
  world.add(pylon);

  const shop = new THREE.Group();
  shop.position.set(22.5, 0, 18.0);
  world.add(shop);

  const fasciaTex = loadSRGB(nbFasciaCladUrl, 4, 1);
  const bronzeTrim = new THREE.MeshStandardMaterial({ color: 0xc9a96e, metalness: 0.9, roughness: 0.22 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: 0.65, metalness: 0.2 });

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10.0, 6.8, 29.0), wallMat);
  backWall.position.set(2.2, 3.4, 3.2);
  shop.add(backWall);

  const fascia = new THREE.Mesh(
    new THREE.BoxGeometry(3.9, 2.05, 30.4),
    new THREE.MeshStandardMaterial({ map: fasciaTex, roughness: 0.45, metalness: 0.42 }),
  );
  fascia.position.set(-2.65, 6.12, 3.2);
  shop.add(fascia);

  const bronzeCap = new THREE.Mesh(new THREE.BoxGeometry(4.15, 0.24, 30.7), bronzeTrim);
  bronzeCap.position.set(-2.7, 7.22, 3.2);
  shop.add(bronzeCap);

  // Razor-sharp main sign
  const signTex = createShopSignTexture(maxAnisotropy);
  const signBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(16.4, 2.48),
    new THREE.MeshStandardMaterial({
      map: signTex,
      emissiveMap: signTex,
      emissive: 0xffe4b8,
      emissiveIntensity: 1.05,
      roughness: 0.3,
    }),
  );
  signBoard.rotation.y = -Math.PI / 2;
  signBoard.position.set(-4.62, 6.14, 0.2);
  shop.add(signBoard);

  const bayTex = loadSRGB(nbShopBaysUrl);
  const bayMat = new THREE.MeshStandardMaterial({
    map: bayTex,
    emissiveMap: bayTex,
    emissive: 0xffe8c2,
    emissiveIntensity: 0.94,
    roughness: 0.38,
  });

  const warmStripMat = new THREE.MeshStandardMaterial({
    color: 0xfff0cc,
    emissive: 0xffc66e,
    emissiveIntensity: 2.05,
  });

  [-6.4, 0, 6.4].forEach((bz) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 5.15, 1.05), wallMat);
    pillar.position.set(-2.5, 2.57, bz - 3.2);
    const pTrim = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.9, 0.08), bronzeTrim);
    pTrim.position.set(-3.26, 2.55, bz - 3.2);
    const bayBack = new THREE.Mesh(new THREE.PlaneGeometry(5.55, 4.85), bayMat);
    bayBack.rotation.y = -Math.PI / 2;
    bayBack.position.set(-2.12, 2.42, bz);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 4.6), warmStripMat);
    strip.position.set(-2.95, 4.92, bz);
    const bayLight = new THREE.PointLight(0xffcb80, isSoftwareGl ? 32 : 52, 28, 1.35);
    bayLight.position.set(-4.5, 4.4, bz);
    shop.add(pillar, pTrim, bayBack, strip, bayLight);
  });

  const midPillar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 5.15, 1.05), wallMat);
  midPillar.position.set(-2.5, 2.57, 9.6);
  const loungeTex = loadSRGB(nbShowroomUrl);
  const loungeWin = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 4.85),
    new THREE.MeshStandardMaterial({
      map: loungeTex,
      emissiveMap: loungeTex,
      emissive: 0xffe4b8,
      emissiveIntensity: 0.92,
      roughness: 0.25,
    }),
  );
  loungeWin.rotation.y = -Math.PI / 2;
  loungeWin.position.set(-2.18, 2.42, 13.5);
  const endPillar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 5.15, 1.1), wallMat);
  endPillar.position.set(-2.5, 2.57, 17.15);
  shop.add(midPillar, loungeWin, endPillar);

  // ------------------------------------------------------------------
  // 9. Sculpted Multi-Piece Traffic Cars & Parked Coupe (Zero boxy bricks!)
  // ------------------------------------------------------------------
  const traffic: TrafficCar[] = [];
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfff0cc });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xff2832 });
  const glassDarkMat = new THREE.MeshPhysicalMaterial({ color: 0x101824, metalness: 0.25, roughness: 0.08, clearcoat: 1.0 });
  const tireDarkMat = new THREE.MeshStandardMaterial({ color: 0x111316, roughness: 0.8 });

  const buildTrafficCarMesh = (colorHex: number, isSuv: boolean) => {
    const tc = new THREE.Group();
    const paint = new THREE.MeshPhysicalMaterial({
      color: colorHex,
      metalness: 0.82,
      roughness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const lower = new THREE.Mesh(new THREE.BoxGeometry(1.82, isSuv ? 0.64 : 0.52, 4.35), paint);
    lower.position.y = isSuv ? 0.66 : 0.56;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.56, isSuv ? 0.56 : 0.44, isSuv ? 2.65 : 2.15), glassDarkMat);
    cabin.position.set(0, isSuv ? 1.24 : 1.02, -0.25);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, isSuv ? 2.48 : 1.9), paint);
    roof.position.set(0, isSuv ? 1.52 : 1.24, -0.28);
    tc.add(lower, cabin, roof);

    // 4 real round wheels
    const wGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 14);
    [
      [-0.86, 0.32, 1.32],
      [0.86, 0.32, 1.32],
      [-0.86, 0.32, -1.32],
      [0.86, 0.32, -1.32],
    ].forEach(([wx, wy, wz]) => {
      const wheel = new THREE.Mesh(wGeo, tireDarkMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, wy, wz);
      tc.add(wheel);
    });

    // Sleek full-width rear LED tailbar + dual front headlights
    const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.075, 0.06), tailMat);
    tailBar.position.set(0, isSuv ? 0.8 : 0.68, -2.18);
    tc.add(tailBar);

    [-0.62, 0.62].forEach((ox) => {
      const h = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.07), headMat);
      h.position.set(ox, isSuv ? 0.72 : 0.62, 2.18);
      tc.add(h);
    });

    return tc;
  };

  // Parked luxury coupe at Bay 1
  const coupe = buildTrafficCarMesh(0x303846, false);
  coupe.position.set(16.2, 0, 11.6);
  coupe.rotation.y = Math.PI / 2;
  world.add(coupe);

  const spawnCar = (
    axis: 'x' | 'z',
    dir: 1 | -1,
    laneOffset: number,
    start: number,
    speed: number,
    min: number,
    max: number,
    colorHex: number,
    isSuv: boolean,
  ) => {
    const tc = buildTrafficCarMesh(colorHex, isSuv);
    if (axis === 'x') {
      tc.rotation.y = dir === 1 ? Math.PI / 2 : -Math.PI / 2;
      tc.position.set(start, 0, laneOffset);
    } else {
      tc.rotation.y = dir === 1 ? 0 : Math.PI;
      tc.position.set(laneOffset, 0, start);
    }
    world.add(tc);
    traffic.push({ group: tc, axis, dir, speed, min, max });
  };

  // Multi-lane active SoCal twilight traffic (kept clear of hero SUV lane!)
  spawnCar('x', -1, -76.2, -12, 16.5, -122, 52, 0x262f3e, true);
  spawnCar('x', -1, -76.2, -68, 15.2, -122, 52, 0x5c1a20, false);
  spawnCar('x', 1, -68.4, 18, 14.0, 12, 58, 0xd4d6dc, false);
  spawnCar('z', -1, -3.6, 52, 15.0, -86, 76, 0x1b2430, true);
  spawnCar('z', -1, -3.6, 4, 14.2, -86, 76, 0x3b4858, false);
  spawnCar('z', -1, -3.6, -42, 13.8, -86, 76, 0x4b5563, false);

  const updateTraffic = (dt: number) => {
    traffic.forEach((tc) => {
      if (tc.axis === 'x') {
        tc.group.position.x += tc.dir * tc.speed * dt;
        if (tc.group.position.x < tc.min) tc.group.position.x = tc.max;
        if (tc.group.position.x > tc.max) tc.group.position.x = tc.min;
      } else {
        tc.group.position.z += tc.dir * tc.speed * dt;
        if (tc.group.position.z < tc.min) tc.group.position.z = tc.max;
        if (tc.group.position.z > tc.max) tc.group.position.z = tc.min;
      }
    });
  };

  const updateWater = (t: number) => {
    lakeMat.uniforms.uTime.value = t;
  };

  return { world, hazardPuddle, skyDome, skyMat, updateTraffic, updateWater };
}

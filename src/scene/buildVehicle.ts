import * as THREE from 'three';
import { createVolumetricBeamMaterial } from './shaders';
import { createContactShadowTexture, createInfotainmentTexture } from './textures';
import nbTireTreadUrl from '../assets/images/nb_tire_tread_1798062376144.jpg';

export interface VehicleRig {
  root: THREE.Group;
  body: THREE.Group;
  wheels: THREE.Group[]; // [FL, FR, RL, RR]
  wheelSteerPivots: THREE.Group[]; // [FL, FR]
  tireMeshes: THREE.Mesh[]; // [FL, FR, RL, RR]
  wipers: THREE.Group[];
  headlightSpots: THREE.SpotLight[];
  beamMaterials: THREE.ShaderMaterial[];
  brakeMat: THREE.MeshStandardMaterial;
  hazardMat: THREE.MeshStandardMaterial;
  callScreenMat: THREE.MeshStandardMaterial;
  setCallScreenState: (state: 'idle' | 'incoming' | 'connected') => void;
  momHead: THREE.Group;
  momRightArm: THREE.Group;
  childHead: THREE.Group;
  contactShadow: THREE.Mesh;
}

export function buildVehicle(maxAnisotropy = 4): VehicleRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  // Flagship metallic clearcoat obsidian paint (reflects real HDRI streetlamps!)
  const paintMat = new THREE.MeshPhysicalMaterial({
    color: 0x161c26,
    metalness: 0.88,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.45,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x0e1014,
    metalness: 0.25,
    roughness: 0.62,
  });

  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0xd4b274,
    metalness: 0.94,
    roughness: 0.18,
    envMapIntensity: 1.6,
  });

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0xc2c8d2,
    metalness: 0.95,
    roughness: 0.18,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e2c3d,
    metalness: 0.1,
    roughness: 0.05,
    transparent: true,
    opacity: 0.42,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.75,
    depthWrite: false,
  });

  // Nano Banana high-performance grooved V-tread tire material
  const loader = new THREE.TextureLoader();
  const treadTex = loader.load(nbTireTreadUrl);
  treadTex.colorSpace = THREE.SRGBColorSpace;
  treadTex.wrapS = THREE.RepeatWrapping;
  treadTex.wrapT = THREE.RepeatWrapping;
  treadTex.repeat.set(6, 1);
  treadTex.anisotropy = maxAnisotropy;

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x202226,
    map: treadTex,
    bumpMap: treadTex,
    bumpScale: 0.032,
    metalness: 0.05,
    roughness: 0.72,
  });

  const rotorMat = new THREE.MeshStandardMaterial({
    color: 0x9fa6b2,
    metalness: 0.95,
    roughness: 0.28,
  });

  const caliperMat = new THREE.MeshStandardMaterial({
    color: 0xc81e24,
    metalness: 0.4,
    roughness: 0.25,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff2d6,
    emissiveIntensity: 2.1,
    roughness: 0.1,
  });

  const drlMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xdceeff,
    emissiveIntensity: 1.45,
    roughness: 0.12,
  });

  const brakeMat = new THREE.MeshStandardMaterial({
    color: 0x700c12,
    emissive: 0xff1620,
    emissiveIntensity: 1.15,
    roughness: 0.18,
  });

  const hazardMat = new THREE.MeshStandardMaterial({
    color: 0x5c3606,
    emissive: 0xff9b1f,
    emissiveIntensity: 0.0,
    roughness: 0.18,
  });

  // Swappable CarPlay infotainment screen textures
  const screenTextures = {
    idle: createInfotainmentTexture('idle'),
    incoming: createInfotainmentTexture('incoming'),
    connected: createInfotainmentTexture('connected'),
  };
  let activeScreenState: 'idle' | 'incoming' | 'connected' = 'idle';

  const callScreenMat = new THREE.MeshStandardMaterial({
    map: screenTextures.idle,
    emissiveMap: screenTextures.idle,
    emissive: 0xffffff,
    emissiveIntensity: 0.65,
    roughness: 0.18,
  });

  const setCallScreenState = (state: 'idle' | 'incoming' | 'connected') => {
    if (state === activeScreenState) return;
    activeScreenState = state;
    callScreenMat.map = screenTextures[state];
    callScreenMat.emissiveMap = screenTextures[state];
    callScreenMat.needsUpdate = true;
  };

  // Sculpted lower SUV body shell with clean bevels
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-2.26, 0.36);
  lowerShape.lineTo(2.24, 0.36);
  lowerShape.quadraticCurveTo(2.42, 0.44, 2.4, 0.72);
  lowerShape.lineTo(2.3, 1.0);
  lowerShape.lineTo(1.24, 1.12);
  lowerShape.lineTo(-2.14, 1.12);
  lowerShape.lineTo(-2.34, 0.76);
  lowerShape.closePath();

  const lowerGeo = new THREE.ExtrudeGeometry(lowerShape, {
    depth: 1.82,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.08,
    bevelSegments: 5,
  });
  lowerGeo.center();
  const lowerMesh = new THREE.Mesh(lowerGeo, paintMat);
  lowerMesh.rotation.y = -Math.PI / 2;
  lowerMesh.position.set(0, 0.74, 0);
  lowerMesh.castShadow = true;
  lowerMesh.receiveShadow = true;
  body.add(lowerMesh);

  // Sculpted hood power dome crease
  const hoodCrease = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.06, 1.08), paintMat);
  hoodCrease.position.set(0, 1.16, 1.62);
  hoodCrease.rotation.x = 0.06;
  body.add(hoodCrease);

  // Flared fender wheel-arch haunches (gives true aggressive luxury SUV stance!)
  const archGeo = new THREE.TorusGeometry(0.49, 0.09, 10, 20, Math.PI);
  [
    [-0.95, 0.44, 1.38],
    [0.95, 0.44, 1.38],
    [-0.95, 0.44, -1.42],
    [0.95, 0.44, -1.42],
  ].forEach(([ax, ay, az]) => {
    const arch = new THREE.Mesh(archGeo, trimMat);
    arch.rotation.y = Math.PI / 2;
    arch.position.set(ax, ay, az);
    body.add(arch);
  });

  // Side rocker bronze luxury accent strips
  [-0.99, 0.99].forEach((sx) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.045, 2.15), bronzeMat);
    strip.position.set(sx, 0.45, -0.02);
    body.add(strip);

    // Amber front fender side marker
    const marker = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.04, 0.14),
      new THREE.MeshStandardMaterial({
        color: 0xffa030,
        emissive: 0xff8c1a,
        emissiveIntensity: 2.2,
      }),
    );
    marker.position.set(sx, 0.68, 1.98);
    body.add(marker);
  });

  // Upper sculpted cabin greenhouse
  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(-1.86, 0);
  cabinShape.lineTo(1.12, 0);
  cabinShape.lineTo(0.46, 0.64);
  cabinShape.lineTo(-1.42, 0.66);
  cabinShape.lineTo(-1.92, 0.16);
  cabinShape.closePath();

  const cabinGeo = new THREE.ExtrudeGeometry(cabinShape, {
    depth: 1.56,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.05,
    bevelSegments: 4,
  });
  cabinGeo.center();
  const cabinShell = new THREE.Mesh(cabinGeo, glassMat);
  cabinShell.rotation.y = -Math.PI / 2;
  cabinShell.position.set(0, 1.4, -0.28);
  cabinShell.renderOrder = 3;
  body.add(cabinShell);

  // Structural black A/B/C/D pillars inside greenhouse glass
  [-0.77, 0.77].forEach((px) => {
    const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.76, 0.08), trimMat);
    aPillar.position.set(px, 1.44, 0.56);
    aPillar.rotation.x = -0.62;
    body.add(aPillar);

    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.64, 0.09), trimMat);
    bPillar.position.set(px, 1.44, -0.28);
    body.add(bPillar);

    const dPillar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.68, 0.14), paintMat);
    dPillar.position.set(px, 1.44, -1.78);
    dPillar.rotation.x = 0.54;
    body.add(dPillar);

    // Chrome-bronze window beltline trim
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.03, 2.75), bronzeMat);
    belt.position.set(px * 1.09, 1.14, -0.38);
    body.add(belt);
  });

  // Roof cap + panoramic dark glass insert + bronze rails + rear spoiler
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.09, 2.02), paintMat);
  roof.position.set(0, 1.75, -0.46);
  roof.castShadow = true;
  body.add(roof);

  const sunroof = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.32), trimMat);
  sunroof.rotation.x = -Math.PI / 2;
  sunroof.position.set(0, 1.802, -0.36);
  body.add(sunroof);

  [-0.66, 0.66].forEach((x) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.055, 1.86), bronzeMat);
    rail.position.set(x, 1.82, -0.5);
    body.add(rail);
  });

  // Sport rear roof spoiler with 3rd LED brake strip
  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.07, 0.34), paintMat);
  spoiler.position.set(0, 1.76, -1.56);
  spoiler.rotation.x = -0.14;
  body.add(spoiler);

  const thirdBrake = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.03, 0.04), brakeMat);
  thirdBrake.position.set(0, 1.75, -1.73);
  body.add(thirdBrake);

  // Warm interior ambient dome + subtle cyan-bronze dash glow
  const cabinLight = new THREE.PointLight(0xffd7a0, 2.6, 4.2, 2);
  cabinLight.position.set(0, 1.5, -0.1);
  body.add(cabinLight);

  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.24, 0.44), trimMat);
  dash.position.set(0, 1.09, 0.52);
  body.add(dash);

  // Digital gauge cluster glow behind steering wheel
  const cluster = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.11, 0.02),
    new THREE.MeshStandardMaterial({
      color: 0x1a3048,
      emissive: 0x5aa8e8,
      emissiveIntensity: 1.4,
    }),
  );
  cluster.position.set(-0.36, 1.22, 0.38);
  body.add(cluster);

  // Center CarPlay infotainment display
  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.03), callScreenMat);
  screen.position.set(0.02, 1.24, 0.34);
  screen.rotation.x = -0.18;
  body.add(screen);

  // Steering wheel
  const steeringWheel = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 8, 24), trimMat);
  steeringWheel.position.set(-0.36, 1.18, 0.32);
  steeringWheel.rotation.x = -0.42;
  body.add(steeringWheel);

  // Stylized warm animated figures: Mom (front left) & Child (back right)
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6be9e, roughness: 0.58 });
  const momCoatMat = new THREE.MeshStandardMaterial({ color: 0x262f3e, roughness: 0.72 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x261a12, roughness: 0.65 });
  const childCoatMat = new THREE.MeshStandardMaterial({ color: 0xc4484f, roughness: 0.66 });

  const momTorso = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.28, 6, 14), momCoatMat);
  momTorso.position.set(-0.36, 1.18, -0.06);
  body.add(momTorso);

  const momHead = new THREE.Group();
  momHead.position.set(-0.36, 1.48, -0.04);
  const momSkull = new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 16), skinMat);
  const momHair = new THREE.Mesh(
    new THREE.SphereGeometry(0.123, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.68),
    hairMat,
  );
  momHair.position.set(0, 0.015, -0.015);
  const momBun = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), hairMat);
  momBun.position.set(0, 0.03, -0.12);
  momHead.add(momSkull, momHair, momBun);
  body.add(momHead);

  const momRightArm = new THREE.Group();
  momRightArm.position.set(-0.22, 1.25, 0.0);
  const armMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.3, 4, 8), momCoatMat);
  armMesh.rotation.x = Math.PI / 2.2;
  armMesh.position.set(0, -0.03, 0.17);
  momRightArm.add(armMesh);
  body.add(momRightArm);

  // Child in booster seat (back right)
  const booster = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.2, 0.36), trimMat);
  booster.position.set(0.34, 1.02, -0.84);
  body.add(booster);

  const childTorso = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.2, 6, 10), childCoatMat);
  childTorso.position.set(0.34, 1.2, -0.84);
  body.add(childTorso);

  const childHead = new THREE.Group();
  childHead.position.set(0.34, 1.42, -0.82);
  const cSkull = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 14), skinMat);
  const cHair = new THREE.Mesh(
    new THREE.SphereGeometry(0.102, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
    new THREE.MeshStandardMaterial({ color: 0xc89858, roughness: 0.68 }),
  );
  cHair.position.set(0, 0.015, -0.01);
  childHead.add(cSkull, cHair);
  body.add(childHead);

  // Front & rear sculpted bumpers + skid plate + dual titanium exhaust tips
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.28, 0.28), trimMat);
  frontBumper.position.set(0, 0.44, 2.3);
  body.add(frontBumper);

  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.28, 0.28), trimMat);
  rearBumper.position.set(0, 0.44, -2.3);
  body.add(rearBumper);

  [-0.58, 0.58].forEach((ex) => {
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.14, 16), titaniumMat);
    tip.rotation.x = Math.PI / 2;
    tip.position.set(ex, 0.36, -2.44);
    body.add(tip);
  });

  // Aggressive honeycomb grille & bronze signature bar
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.26, 0.08), trimMat);
  grille.position.set(0, 0.74, 2.41);
  body.add(grille);

  const grilleBar = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.045, 0.09), bronzeMat);
  grilleBar.position.set(0, 0.76, 2.43);
  body.add(grilleBar);

  // Matrix LED headlights + GLSL Volumetric Fog Beams + Dual SpotLights
  const headlightSpots: THREE.SpotLight[] = [];
  const beamMaterials: THREE.ShaderMaterial[] = [];

  [-0.76, 0.76].forEach((x) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.08), headlightMat);
    hl.position.set(x, 0.85, 2.38);
    body.add(hl);

    // Sleek DRL eyebrow blade
    const drl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.025, 0.09), drlMat);
    drl.position.set(x, 0.92, 2.38);
    body.add(drl);

    // Soft Fresnel-faded GLSL volumetric light shaft
    const beamMat = createVolumetricBeamMaterial(0xfff0cc, 0.24);
    beamMaterials.push(beamMat);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(2.8, 16.5, 24, 1, true), beamMat);
    cone.rotation.x = -Math.PI / 2 - 0.07;
    cone.position.set(x, 0.68, 10.6);
    body.add(cone);

    const spot = new THREE.SpotLight(0xfff0cc, 58, 52, Math.PI / 5.0, 0.6, 1.38);
    spot.position.set(x, 0.85, 2.44);
    spot.target.position.set(x * 1.15, 0.0, 16.5);
    body.add(spot);
    body.add(spot.target);
    headlightSpots.push(spot);
  });

  // Full-width 3D LED crimson tailgate blade + dual amber hazard flashers
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.09, 0.07), brakeMat);
  tailBar.position.set(0, 0.94, -2.38);
  body.add(tailBar);

  [-0.78, 0.78].forEach((hx) => {
    const hRear = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.055, 0.08), hazardMat);
    hRear.position.set(hx, 0.85, -2.39);
    body.add(hRear);

    const hFront = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.09), hazardMat);
    hFront.position.set(hx, 0.76, 2.39);
    body.add(hFront);
  });

  // Sculpted side mirrors with integrated turn signal strips
  [-1.03, 1.03].forEach((x) => {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.16), paintMat);
    mirror.position.set(x, 1.18, 0.56);
    body.add(mirror);

    const turnStrip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 0.03), hazardMat);
    turnStrip.position.set(x, 1.18, 0.645);
    body.add(turnStrip);
  });

  // Animated windshield wipers
  const wipers: THREE.Group[] = [];
  [-0.42, 0.2].forEach((x) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 1.14, 0.92);
    pivot.rotation.x = -0.78;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.6, 0.02), trimMat);
    arm.position.set(0, 0.29, 0);
    pivot.add(arm);
    body.add(pivot);
    wipers.push(pivot);
  });

  // 4 Articulated 10-Spoke Concave Forged Bronze Wheels + Red Calipers + Grooved Tires
  const wheelPositions: [number, number, number][] = [
    [-0.98, 0.42, 1.38],
    [0.98, 0.42, 1.38], // FR (blowout target!)
    [-0.98, 0.42, -1.42],
    [0.98, 0.42, -1.42],
  ];

  const wheels: THREE.Group[] = [];
  const wheelSteerPivots: THREE.Group[] = [];
  const tireMeshes: THREE.Mesh[] = [];

  const tireGeo = new THREE.TorusGeometry(0.325, 0.118, 18, 36);
  const rimBarrelGeo = new THREE.CylinderGeometry(0.285, 0.285, 0.23, 28);
  const rotorGeo = new THREE.CylinderGeometry(0.225, 0.225, 0.04, 24);
  const spokeGeo = new THREE.BoxGeometry(0.026, 0.54, 0.028);
  const caliperGeo = new THREE.BoxGeometry(0.09, 0.16, 0.11);

  wheelPositions.forEach(([x, y, z], idx) => {
    const steerPivot = new THREE.Group();
    steerPivot.position.set(x, y, z);
    root.add(steerPivot);

    // Non-spinning red performance brake caliper
    const caliper = new THREE.Mesh(caliperGeo, caliperMat);
    caliper.position.set(x > 0 ? 0.02 : -0.02, 0.02, -0.17);
    steerPivot.add(caliper);

    const spinGroup = new THREE.Group();
    steerPivot.add(spinGroup);

    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    spinGroup.add(tire);
    tireMeshes.push(tire);

    const barrel = new THREE.Mesh(rimBarrelGeo, trimMat);
    barrel.rotation.z = Math.PI / 2;
    spinGroup.add(barrel);

    const rotor = new THREE.Mesh(rotorGeo, rotorMat);
    rotor.rotation.z = Math.PI / 2;
    rotor.position.x = x > 0 ? -0.04 : 0.04;
    spinGroup.add(rotor);

    // 10 crisp split bronze forged spokes
    const outerFaceX = x > 0 ? 0.105 : -0.105;
    for (let s = 0; s < 5; s++) {
      const spoke = new THREE.Mesh(spokeGeo, bronzeMat);
      spoke.position.x = outerFaceX;
      spoke.rotation.x = (s / 5) * Math.PI * 2;
      spinGroup.add(spoke);

      const spokeSplit = new THREE.Mesh(spokeGeo, bronzeMat);
      spokeSplit.position.x = outerFaceX;
      spokeSplit.rotation.x = (s / 5) * Math.PI * 2 + 0.18;
      spinGroup.add(spokeSplit);
    }

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.055, 16), bronzeMat);
    cap.rotation.z = Math.PI / 2;
    cap.position.x = outerFaceX;
    spinGroup.add(cap);

    wheels.push(spinGroup);
    if (idx < 2) wheelSteerPivots.push(steerPivot);
  });

  // Ground contact shadow plane
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 5.9),
    new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.82,
    }),
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.025;
  root.add(contactShadow);

  return {
    root,
    body,
    wheels,
    wheelSteerPivots,
    tireMeshes,
    wipers,
    headlightSpots,
    beamMaterials,
    brakeMat,
    hazardMat,
    callScreenMat,
    setCallScreenState,
    momHead,
    momRightArm,
    childHead,
    contactShadow,
  };
}

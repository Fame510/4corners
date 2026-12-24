import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  Repeat,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SHOP_INFO } from '../data/shop';
import { buildLakeElsinoreWorld, SHOP_ARRIVAL_POS } from '../scene/buildLakeElsinoreWorld';
import { buildParticles } from '../scene/buildParticles';
import { buildSkidTrails } from '../scene/buildSkidTrails';
import { buildVehicle } from '../scene/buildVehicle';
import { CinemaGradeShader } from '../scene/shaders';
import { useCinemaAudio } from '../scene/useCinemaAudio';
import nbCarEnvUrl from '../assets/images/nb_car_env_studio_1798062375148.jpg';

interface ChapterDef {
  id: string;
  label: string;
  caption: string;
  detail: string;
  start: number;
  end: number;
}

const TOTAL_DURATION = 22.0;

const CHAPTERS: ChapterDef[] = [
  {
    id: 'rain-drive',
    label: '01 · SR-74 West',
    caption: '6:48 PM. Storm over Ortega Hwy.',
    detail: 'Kid in the back. Radio low. Heading east past the market.',
    start: 0.0,
    end: 4.0,
  },
  {
    id: 'handsfree-call',
    label: '02 · Machado St',
    caption: 'Phone rings. One tap on the wheel.',
    detail: 'Right turn onto Lakeshore Dr. Eyes forward.',
    start: 4.0,
    end: 7.8,
  },
  {
    id: 'lakeshore',
    label: '03 · Lakeshore Dr',
    caption: "Past Longtin's Auto. Right lane floods.",
    detail: 'Standing water hides the storm-drain drop.',
    start: 7.8,
    end: 11.4,
  },
  {
    id: 'tire-blowout',
    label: '04 · Blowout',
    caption: 'Front-right shreds. Rim drops hard.',
    detail: 'Sparks fly off the wet asphalt.',
    start: 11.4,
    end: 13.8,
  },
  {
    id: 'wet-slide',
    label: '05 · Recovery',
    caption: 'Rear end kicks wide. She catches it.',
    detail: 'Clean counter-steer off Lakeshore Dr.',
    start: 13.8,
    end: 17.2,
  },
  {
    id: 'arrive-shop',
    label: '06 · 16881 Lakeshore',
    caption: 'Straight into 4 Corners Wheels & Tires.',
    detail: `${SHOP_INFO.street} · ${SHOP_INFO.cityStateZip}`,
    start: 17.2,
    end: 22.0,
  },
];

function getChapterIndexAt(t: number): number {
  for (let i = CHAPTERS.length - 1; i >= 0; i--) {
    if (t >= CHAPTERS[i].start) return i;
  }
  return 0;
}

function easeInOut(u: number): number {
  const c = Math.max(0, Math.min(1, u));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

interface CinematicIntroProps {
  onEnterSite: () => void;
}

export function CinematicIntro({ onEnterSite }: CinematicIntroProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [loopEnabled, setLoopEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [progress, setProgress] = useState(0);
  const [loopFade, setLoopFade] = useState(0);
  const [exiting, setExiting] = useState(false);

  const playingRef = useRef(playing);
  const loopRef = useRef(loopEnabled);
  const timeRef = useRef(0);
  const blowoutTriggeredRef = useRef(false);
  const lastChapterRef = useRef(0);
  const exitingRef = useRef(false);
  const skidResetReqRef = useRef(false);
  const camSnapReqRef = useRef(true);

  playingRef.current = playing;
  loopRef.current = loopEnabled;

  const { playCue } = useCinemaAudio(soundEnabled);
  const playCueRef = useRef(playCue);
  playCueRef.current = playCue;

  const handleExit = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    setExiting(true);
    setTimeout(() => onEnterSite(), 420);
  }, [onEnterSite]);

  const handleExitRef = useRef(handleExit);
  handleExitRef.current = handleExit;

  const jumpToChapter = (idx: number) => {
    const ch = CHAPTERS[idx];
    if (!ch) return;
    timeRef.current = ch.start + 0.01;
    blowoutTriggeredRef.current = idx > 3;
    if (idx <= 3) skidResetReqRef.current = true;
    camSnapReqRef.current = true;
    lastChapterRef.current = idx;
    setChapterIdx(idx);
    setLoopFade(0);
    setProgress(ch.start / TOTAL_DURATION);
    playCue(ch.id);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleExit();
      if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleExit]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let isSoftwareGl = false;
    try {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (probe) {
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const str = ext ? String(probe.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
        isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(str);
      }
    } catch {
      isSoftwareGl = false;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), isSoftwareGl ? 2 : 8);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x132036);
    scene.fog = new THREE.FogExp2(0x162238, 0.0032);

    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    let envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    const envLoader = new THREE.TextureLoader();
    let disposed = false;
    envLoader.load(nbCarEnvUrl, (hdrTex) => {
      if (disposed) {
        hdrTex.dispose();
        return;
      }
      hdrTex.mapping = THREE.EquirectangularReflectionMapping;
      hdrTex.colorSpace = THREE.SRGBColorSpace;
      const nextTarget = pmrem.fromEquirectangular(hdrTex);
      envTarget.dispose();
      envTarget = nextTarget;
      scene.environment = envTarget.texture;
      hdrTex.dispose();
    });

    // Steady cinema 44° lens — ZERO jarring FOV whipping!
    const camera = new THREE.PerspectiveCamera(44, width / Math.max(1, height), 0.25, 440);

    let composer: EffectComposer | null = null;
    let gradePass: ShaderPass | null = null;
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));

      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.13,
        0.18,
        1.5,
      );
      composer.addPass(bloomPass);

      gradePass = new ShaderPass(CinemaGradeShader);
      composer.addPass(gradePass);

      composer.addPass(new OutputPass());
    }

    const hemi = new THREE.HemisphereLight(0x8bb6ea, 0x261d24, 0.9);
    scene.add(hemi);

    const sunsetKey = new THREE.DirectionalLight(0xffb482, 2.05);
    sunsetKey.position.set(-85, 28, -32);
    if (!isSoftwareGl) {
      sunsetKey.castShadow = true;
      sunsetKey.shadow.mapSize.set(1024, 1024);
      sunsetKey.shadow.camera.near = 5;
      sunsetKey.shadow.camera.far = 220;
      const d = 65;
      sunsetKey.shadow.camera.left = -d;
      sunsetKey.shadow.camera.right = d;
      sunsetKey.shadow.camera.top = d;
      sunsetKey.shadow.camera.bottom = -d;
      sunsetKey.shadow.bias = -0.0008;
    }
    scene.add(sunsetKey);

    const coolRim = new THREE.DirectionalLight(0x6ea8f0, 0.92);
    coolRim.position.set(40, 32, -60);
    scene.add(coolRim);

    const { skyDome, skyMat, hazardPuddle, updateTraffic, updateWater } = buildLakeElsinoreWorld(
      scene,
      maxAnisotropy,
      isSoftwareGl,
    );
    const vehicle = buildVehicle(maxAnisotropy);
    scene.add(vehicle.root);
    const skidTrails = buildSkidTrails(isSoftwareGl ? 90 : 200);
    scene.add(skidTrails.group);
    const particles = buildParticles(isSoftwareGl);
    scene.add(particles.group);

    // =========================================================================
    // ONE UNIFIED CONTINUOUS CENTRIPETAL SPLINE FOR THE VEHICLE (Zero Cuts!)
    // SR-74 West -> Machado St Turn -> Lakeshore Dr -> 16881 4 Corners Lot
    // =========================================================================
    const carSpline = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-102, 0, -68.4), // Start: SR-74 West Elsinore (Ortega Hwy)
        new THREE.Vector3(-62, 0, -68.4),  // Past Ortega Market Gas Canopy
        new THREE.Vector3(-26, 0, -68.4),  // Under SR-74 Caltrans gantry
        new THREE.Vector3(-4, 0, -68.2),   // Enter Machado St intersection
        new THREE.Vector3(2.4, 0, -56.0),  // Complete right turn onto Lakeshore Dr
        new THREE.Vector3(2.6, 0, -34.0),  // Past Longtin's Auto (16791)
        new THREE.Vector3(2.4, 0, -8.5),   // Blowout storm-drain puddle
        new THREE.Vector3(3.4, 0, 5.0),    // Slide across crosswalk
        new THREE.Vector3(6.8, 0, 15.2),   // Smooth recovery off boulevard
        new THREE.Vector3(SHOP_ARRIVAL_POS.x, 0, SHOP_ARRIVAL_POS.z), // Park at 4 Corners!
      ],
      false,
      'centripetal',
      0.5,
    );

    // =========================================================================
    // ONE UNIFIED STEADICAM / CRANE SPLINE FOR THE CAMERA (Butter Smooth!)
    // Zero sudden jumps, zero random jitter, zero Euler fighting!
    // =========================================================================
    const camSpline = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-112, 3.0, -72.8), // Sweeping behind SUV on SR-74
        new THREE.Vector3(-72, 2.8, -73.0),  // Framing Ortega Market gas canopy
        new THREE.Vector3(-34, 2.7, -72.5),  // Under Caltrans green highway gantry
        new THREE.Vector3(-10.5, 2.8, -69.5),// Smooth arc through Machado St intersection
        new THREE.Vector3(-4.5, 2.6, -54.0), // Gliding alongside Lakeshore Dr
        new THREE.Vector3(-4.8, 2.5, -36.0), // Framing Longtin's Auto + Lake water
        new THREE.Vector3(-4.2, 2.1, -13.5), // Steady hero low angle through blowout
        new THREE.Vector3(-5.0, 2.6, 0.5),   // Wide chase tracking hydroplane slide
        new THREE.Vector3(-3.8, 3.4, 15.0),  // Pulling out smoothly during recovery
        new THREE.Vector3(-2.6, 4.4, 33.5),  // Hero crane reveal of 4 Corners + lounge!
      ],
      false,
      'centripetal',
      0.5,
    );

    const WORLD_UP = new THREE.Vector3(0, 1, 0);
    const carPos = new THREE.Vector3();
    const carTan = new THREE.Vector3();
    const desiredCamPos = new THREE.Vector3();
    const targetLookPos = new THREE.Vector3();
    const rotMat = new THREE.Matrix4();
    const targetQuat = new THREE.Quaternion();
    const rainCenter = new THREE.Vector3();
    const blowoutWorld = new THREE.Vector3();
    const sparkOrigin = new THREE.Vector3();
    const wheelWorldPositions = [
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
    ];

    let wheelSpin = 0;
    let lastPerf = performance.now();
    let uiSyncAccum = 0;
    let skidAccum = 0;
    let rafId = 0;
    let syncTimerId = 0;
    let shaderTime = 0;

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer?.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const frame = (now: number) => {
      if (disposed) return;

      // Clamped delta eliminates frame-drop teleports & jitter
      const dt = Math.min(0.033, Math.max(0.001, (now - lastPerf) / 1000));
      lastPerf = now;
      shaderTime += dt;
      updateWater(shaderTime);

      if (skidResetReqRef.current) {
        skidResetReqRef.current = false;
        skidTrails.reset();
      }

      if (playingRef.current) {
        timeRef.current += dt;
        updateTraffic(dt);
        if (timeRef.current >= TOTAL_DURATION) {
          if (loopRef.current) {
            timeRef.current = 0;
            blowoutTriggeredRef.current = false;
            skidTrails.reset();
            camSnapReqRef.current = true;
            lastChapterRef.current = 0;
            setChapterIdx(0);
            playCueRef.current(CHAPTERS[0].id);
          } else {
            timeRef.current = TOTAL_DURATION;
            handleExitRef.current();
          }
        }
      }

      const t = timeRef.current;
      const uTotal = Math.max(0, Math.min(1, t / TOTAL_DURATION));
      // Smooth ease-out stop at the parking stall (no abrupt slam!)
      const uCar = uTotal < 0.86 ? uTotal / 0.86 : 1.0;
      const uCarSmooth = uCar < 0.88 ? uCar * 0.96 : 0.8448 + easeInOut((uCar - 0.88) / 0.12) * 0.1552;
      const uCam = Math.min(1, uTotal * 1.015);

      const activeIdx = getChapterIndexAt(t);
      if (activeIdx !== lastChapterRef.current) {
        lastChapterRef.current = activeIdx;
        setChapterIdx(activeIdx);
        playCueRef.current(CHAPTERS[activeIdx].id);
      }

      // Clean cross-town loop fade on edges
      let fadeAmt = 0;
      if (t < 0.5) fadeAmt = 1 - t / 0.5;
      else if (t > TOTAL_DURATION - 0.8) fadeAmt = (t - (TOTAL_DURATION - 0.8)) / 0.8;

      // Subtle lightning sheet flash just before blowout
      let lightning = 0;
      if (t > 11.15 && t < 11.35) lightning = Math.sin(((t - 11.15) / 0.2) * Math.PI) * 0.55;
      skyMat.color.setRGB(1 + lightning * 0.7, 1 + lightning * 0.75, 1 + lightning * 0.9);

      vehicle.beamMaterials.forEach((bm) => {
        bm.uniforms.uTime.value = shaderTime;
      });

      // Sample continuous arc-length uniform positions along both splines!
      carSpline.getPointAt(uCarSmooth, carPos);
      carSpline.getTangentAt(uCarSmooth, carTan);
      camSpline.getPointAt(uCam, desiredCamPos);

      let baseYaw = Math.atan2(carTan.x, carTan.z);
      // Park facing directly east toward the 4 Corners bays
      if (uCarSmooth > 0.9) {
        baseYaw = THREE.MathUtils.lerp(baseYaw, Math.PI / 2, easeInOut((uCarSmooth - 0.9) / 0.1));
      }

      // Smooth physics overlays (NO random shaking, NO discontinuous snaps!)
      let yawSlip = 0;
      let steerAngle = 0;
      let chassisRoll = 0;
      let brakeGlow = 1.1;
      let callGlow = 0.65;
      let armLift = 0;
      let tireDeflate = 1.0;
      let rainIntensity = 0.58;
      let rainSlant = 0.16;
      let sprayAmount = 0.28;
      let sparksActive = false;
      let skidIntensity = 0;
      let screenMode: 'idle' | 'incoming' | 'connected' = 'idle';

      if (t >= 4.0 && t < 7.8) {
        const u = (t - 4.0) / 3.8;
        screenMode = u < 0.42 ? 'incoming' : 'connected';
        callGlow = 1.1;
        armLift = easeInOut(Math.min(1, u * 2.2)) * (u < 0.72 ? 1 : 1 - (u - 0.72) / 0.28);
        steerAngle = -0.18 * Math.sin(u * Math.PI);
        rainIntensity = 0.72;
      } else if (t >= 7.8 && t < 11.4) {
        screenMode = 'connected';
        rainIntensity = 0.85;
        sprayAmount = 0.42;
      } else if (t >= 11.4 && t < 13.8) {
        const u = (t - 11.4) / 2.4;
        screenMode = 'connected';
        tireDeflate = THREE.MathUtils.lerp(1.0, 0.72, Math.min(1, u * 2.2));
        yawSlip = Math.sin(u * Math.PI) * 0.22;
        chassisRoll = Math.sin(u * Math.PI) * 0.065;
        brakeGlow = 2.6;
        rainIntensity = 0.96;
        sprayAmount = 0.88;
        sparksActive = u > 0.12;
        skidIntensity = 0.72;
        if (!blowoutTriggeredRef.current) {
          blowoutTriggeredRef.current = true;
          vehicle.wheels[1].getWorldPosition(blowoutWorld);
          particles.triggerBlowout(blowoutWorld);
        }
      } else if (t >= 13.8 && t < 17.2) {
        const u = (t - 13.8) / 3.4;
        screenMode = 'connected';
        tireDeflate = 0.72;
        // Graceful, smooth hydroplane drift + effortless counter-steer
        yawSlip = Math.sin(u * Math.PI) * 0.56;
        steerAngle = -yawSlip * 0.62;
        chassisRoll = -Math.sin(u * Math.PI) * 0.095;
        brakeGlow = 3.2;
        rainIntensity = 0.84;
        sprayAmount = 0.86 * (1 - u * 0.4);
        sparksActive = u < 0.48;
        skidIntensity = 0.92 * (1 - u * 0.45);
      } else if (t >= 17.2) {
        screenMode = 'connected';
        tireDeflate = 0.73;
        rainIntensity = 0.34;
        sprayAmount = 0.05;
        brakeGlow = t < 19.2 ? 2.1 : 1.1;
      }

      // Apply vehicle transforms
      vehicle.root.position.copy(carPos);
      vehicle.root.rotation.y = baseYaw + yawSlip;
      vehicle.body.rotation.z = chassisRoll;
      vehicle.body.rotation.x = 0;
      vehicle.body.position.y = 0;
      vehicle.setCallScreenState(screenMode);
      vehicle.callScreenMat.emissiveIntensity = callGlow;
      vehicle.brakeMat.emissiveIntensity = brakeGlow;

      const hazardOn = t >= 11.8 && Math.sin(t * 7.0) > 0.0;
      vehicle.hazardMat.emissiveIntensity = hazardOn ? 3.0 : 0.0;

      const speed = uCar < 0.98 ? 11.5 : 0.0;
      if (playingRef.current) wheelSpin += speed * dt * 2.0;
      vehicle.wheels.forEach((w) => {
        w.rotation.x = wheelSpin;
        w.rotation.z = 0;
      });
      vehicle.tireMeshes[1].scale.set(1, tireDeflate, 1);
      vehicle.wheelSteerPivots[0].rotation.y = steerAngle;
      vehicle.wheelSteerPivots[1].rotation.y = steerAngle;

      const wiperWave = Math.sin(t * 3.4) * 0.58 - 0.1;
      vehicle.wipers[0].rotation.z = wiperWave;
      vehicle.wipers[1].rotation.z = wiperWave;

      vehicle.momRightArm.rotation.x = -armLift * 0.55;
      vehicle.momHead.rotation.y = Math.sin(t * 0.7) * 0.06;
      vehicle.childHead.rotation.y = Math.sin(t * 0.9 + 1.0) * 0.09;

      skyDome.rotation.y += dt * 0.003;
      hazardPuddle.rotation.z += dt * 0.025;

      // Smooth Steadicam target: look slightly ahead of the car (or at the 4 Corners facade on arrival)
      if (t >= 17.2) {
        targetLookPos.set(19.0, 3.1, 18.8);
      } else {
        targetLookPos.set(carPos.x + carTan.x * 3.2, 1.45, carPos.z + carTan.z * 3.2);
      }

      // Compute clean target quaternion via lookAt matrix (ZERO Euler fighting / gimbal lock!)
      if (camSnapReqRef.current) {
        camSnapReqRef.current = false;
        camera.position.copy(desiredCamPos);
        rotMat.lookAt(camera.position, targetLookPos, WORLD_UP);
        camera.quaternion.setFromRotationMatrix(rotMat);
      } else {
        const posAlpha = Math.min(1.0, 4.2 * dt);
        camera.position.lerp(desiredCamPos, posAlpha);
        rotMat.lookAt(camera.position, targetLookPos, WORLD_UP);
        targetQuat.setFromRotationMatrix(rotMat);
        const rotAlpha = Math.min(1.0, 5.2 * dt);
        camera.quaternion.slerp(targetQuat, rotAlpha);
      }

      rainCenter.set((carPos.x + camera.position.x) * 0.5, 0, (carPos.z + camera.position.z) * 0.5);
      if (playingRef.current) {
        vehicle.wheels.forEach((w, idx) => w.getWorldPosition(wheelWorldPositions[idx]));
        particles.updateRain(dt, rainCenter, rainIntensity, rainSlant, 1.15);
        particles.updateBlowout(dt);
        particles.updateSpray(dt, wheelWorldPositions, sprayAmount);
        sparkOrigin.copy(wheelWorldPositions[1]);
        particles.updateSparks(dt, sparkOrigin, sparksActive);

        skidAccum += dt;
        if (skidIntensity > 0.08 && skidAccum >= 0.05) {
          skidAccum = 0;
          skidTrails.pushMarks(wheelWorldPositions, vehicle.root.rotation.y, skidIntensity);
        }
      }

      if (gradePass) {
        gradePass.uniforms.uTime.value = shaderTime;
        gradePass.uniforms.uChroma.value = 0;
        gradePass.uniforms.uFlash.value = lightning * 0.14;
      }

      if (composer) composer.render();
      else renderer.render(scene, camera);

      uiSyncAccum += dt;
      if (uiSyncAccum >= 0.065) {
        uiSyncAccum = 0;
        setProgress(uTotal);
        setLoopFade(fadeAmt);
      }

      if (isSoftwareGl) {
        syncTimerId = window.setTimeout(() => {
          rafId = requestAnimationFrame(frame);
        }, 55);
      } else {
        rafId = requestAnimationFrame(frame);
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(syncTimerId);
      window.removeEventListener('resize', onResize);
      particles.dispose();
      skidTrails.dispose();
      composer?.dispose();

      scene.traverse((obj) => {
        if (
          obj instanceof THREE.Mesh ||
          obj instanceof THREE.LineSegments ||
          obj instanceof THREE.Points ||
          obj instanceof THREE.InstancedMesh
        ) {
          obj.geometry?.dispose();
          const mat = obj.material;
          if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
          else mat?.dispose();
        }
      });

      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const currentChapter = CHAPTERS[chapterIdx];
  const isArrival = currentChapter.id === 'arrive-shop';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="4 Corners Wheels and Tires 3D animated intro"
      className={`fixed inset-0 z-50 bg-[#07090d] text-[#F4F3EF] overflow-hidden transition-opacity duration-400 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Clean loop fade transition between SR-74 West start & 16881 arrival */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#07090d]"
        style={{ opacity: loopFade }}
      />

      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[4vh] max-h-9 bg-black/95" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[4vh] max-h-9 bg-black/95" />

      <div className="relative z-10 flex items-center justify-between gap-4 px-5 sm:px-8 pt-6 sm:pt-7 pointer-events-none">
        <span className="font-display text-[22px] sm:text-[26px] font-bold tracking-[0.015em] text-[#F4F3EF] drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
          4 Corners Wheels &amp; Tires
        </span>

        <button
          type="button"
          onClick={handleExit}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#F4F3EF] hover:bg-white text-[#0B0C0E] text-[12px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
        >
          Skip Intro
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {isArrival && (
        <div className="pointer-events-none absolute inset-x-0 top-[14%] sm:top-[16%] z-10 flex flex-col items-center text-center px-5">
          <p className="text-[12px] sm:text-[13px] font-semibold text-[#C9A96E] tracking-[0.06em] mb-2 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
            {SHOP_INFO.street} · {SHOP_INFO.cityStateZip}
          </p>
          <h2
            className="font-display font-bold text-[#F4F3EF] text-[clamp(2.2rem,5.2vw,4.1rem)] leading-[0.98] max-w-[760px] drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)]"
            style={{ textWrap: 'balance' }}
          >
            4 Corners Wheels &amp; Tires. Open now on Lakeshore.
          </h2>
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 z-10 px-4 sm:px-8 pb-4 sm:pb-5 pointer-events-none">
        <div className="mx-auto max-w-[1260px] pointer-events-auto">
          <div className="flex justify-end mb-1.5">
            <button
              type="button"
              onClick={() => setDockOpen((o) => !o)}
              aria-label={dockOpen ? 'Hide story controls' : 'Show story controls'}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0B0C0E]/95 border border-white/15 text-[11px] font-medium text-[#C7CBD4] hover:text-[#F4F3EF] cursor-pointer"
            >
              {dockOpen ? (
                <>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  Controls
                </>
              ) : (
                <>
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  Controls
                </>
              )}
            </button>
          </div>

          {dockOpen && (
            <div className="rounded-lg bg-[#0B0C0E]/95 border border-white/12 px-4 sm:px-6 py-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] text-[#C9A96E] mb-0.5 tabular-nums">
                    {currentChapter.label}
                  </p>
                  <p className="font-display text-[clamp(1.35rem,2.4vw,2rem)] font-bold leading-[1.06] text-[#F4F3EF]">
                    {currentChapter.caption}
                  </p>
                  <p className="text-[13px] text-[#AEB3BE]">{currentChapter.detail}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    aria-label={playing ? 'Pause animation' : 'Play animation'}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-white/20 bg-[#14171D] hover:bg-[#1C2029] text-[#F4F3EF] text-[12px] font-semibold cursor-pointer min-h-[36px]"
                  >
                    {playing ? (
                      <>
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        Play
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setSoundEnabled((s) => !s)}
                    aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md border text-[12px] font-semibold transition-colors cursor-pointer min-h-[36px] ${
                      soundEnabled
                        ? 'bg-[#C9A96E] border-[#C9A96E] text-[#0B0C0E]'
                        : 'bg-[#14171D] border-white/20 text-[#F4F3EF] hover:border-[#C9A96E]/60'
                    }`}
                  >
                    {soundEnabled ? (
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Sound'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLoopEnabled((l) => !l)}
                    aria-label={loopEnabled ? 'Disable closed loop' : 'Enable closed loop'}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md border text-[12px] font-semibold transition-colors cursor-pointer min-h-[36px] ${
                      loopEnabled
                        ? 'bg-[#1A1D24] border-[#C9A96E]/60 text-[#C9A96E]'
                        : 'bg-[#14171D] border-white/20 text-[#9CA3AF]'
                    }`}
                  >
                    <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">{loopEnabled ? 'Loop On' : 'Loop Off'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExit}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#C9A96E] hover:bg-[#D8BA80] text-[#0B0C0E] text-[12px] font-semibold cursor-pointer min-h-[36px]"
                  >
                    Enter Website
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-6 gap-2" role="tablist" aria-label="Animation chapters">
                {CHAPTERS.map((ch, idx) => {
                  const chDuration = ch.end - ch.start;
                  const tNow = progress * TOTAL_DURATION;
                  const fillPct =
                    tNow >= ch.end
                      ? 100
                      : tNow <= ch.start
                        ? 0
                        : Math.round(((tNow - ch.start) / chDuration) * 100);
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === chapterIdx}
                      aria-label={`Jump to ${ch.label}`}
                      onClick={() => jumpToChapter(idx)}
                      className="group py-1.5 cursor-pointer text-left"
                    >
                      <div className="h-[3px] w-full rounded-full bg-white/20 overflow-hidden">
                        <div className="h-full bg-[#C9A96E]" style={{ width: `${fillPct}%` }} />
                      </div>
                      <span
                        className={`hidden md:block mt-1.5 text-[11px] truncate transition-colors ${
                          idx === chapterIdx
                            ? 'text-[#F4F3EF] font-semibold'
                            : 'text-[#8D93A0] group-hover:text-[#D7DBE3]'
                        }`}
                      >
                        {ch.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import * as THREE from 'three';

/** Subtle crisp Fresnel-faded volumetric headlight shafts (no muddy haze!) */
export function createVolumetricBeamMaterial(colorHex = 0xfff0d0, opacity = 0.11) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: opacity },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        float longitudinal = smoothstep(0.0, 0.72, vUv.y) * smoothstep(1.0, 0.88, vUv.y);
        vec3 viewDir = normalize(vViewPos);
        float fresnel = pow(abs(dot(normalize(vNormal), viewDir)), 2.2);
        float mist = 0.9 + 0.1 * sin(vUv.y * 20.0 + uTime * 7.0);
        gl_FragColor = vec4(uColor, longitudinal * fresnel * uOpacity * mist);
      }
    `,
  });
}

/** Subtle sodium-amber glow cone under streetlamps (kept razor clean) */
export function createLampHaloMaterial(colorHex = 0xffb354, opacity = 0.065) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: opacity },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        float vert = pow(smoothstep(0.0, 1.0, vUv.y), 1.6);
        float edge = pow(abs(dot(normalize(vNormal), normalize(vViewPos))), 2.2);
        gl_FragColor = vec4(uColor, vert * edge * uOpacity);
      }
    `,
  });
}

/** Razor-sharp GTA 6 twilight color-grade shader (zero blur, rich saturation & deep clean blacks) */
export const CinemaGradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uChroma: { value: 0.0 },
    uFlash: { value: 0.0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uChroma;
    uniform float uFlash;
    varying vec2 vUv;

    void main() {
      vec2 centered = vUv - 0.5;
      float dist = length(centered);

      vec3 col;
      if (uChroma > 0.0005) {
        vec2 shift = centered * uChroma * dist;
        col = vec3(
          texture2D(tDiffuse, vUv + shift).r,
          texture2D(tDiffuse, vUv).g,
          texture2D(tDiffuse, vUv - shift).b
        );
      } else {
        col = texture2D(tDiffuse, vUv).rgb;
      }

      // Clean saturation boost (vivid SoCal coral/teal/bronze without clipping)
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(vec3(lum), col, 1.18);

      // Subtle GTA 6 twilight split-grade: cool slate-teal shadows, warm golden-coral highs
      col *= mix(vec3(0.95, 0.98, 1.04), vec3(1.05, 1.0, 0.95), smoothstep(0.2, 0.8, lum));

      // Lightning sky flash spike (brief, clean)
      col += vec3(0.75, 0.86, 1.0) * uFlash;

      // Crisp gentle edge vignette
      float vig = smoothstep(1.05, 0.42, dist * 1.18);
      col *= mix(0.68, 1.0, vig);

      gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
    }
  `,
};

/** Animated rippling Lake Elsinore twilight water reflecting coral sunset & shoreline lights */
export function createLakeWaterMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSkyColor: { value: new THREE.Color(0x132844) },
      uSunsetColor: { value: new THREE.Color(0xf08c68) },
      uTealColor: { value: new THREE.Color(0x1f6278) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSkyColor;
      uniform vec3 uSunsetColor;
      uniform vec3 uTealColor;
      varying vec2 vUv;
      varying vec3 vWorldPos;

      float wave(vec2 p, float t) {
        float w = sin(p.x * 0.42 + t * 1.8) * cos(p.y * 0.34 - t * 1.3) * 0.45;
        w += sin(p.x * 1.15 - p.y * 0.8 + t * 2.6) * 0.28;
        w += cos(p.x * 2.4 + p.y * 1.9 - t * 3.1) * 0.14;
        return w;
      }

      void main() {
        vec2 p = vWorldPos.xz;
        float e = 0.35;
        float h = wave(p, uTime);
        float hx = wave(p + vec2(e, 0.0), uTime);
        float hz = wave(p + vec2(0.0, e), uTime);
        vec3 n = normalize(vec3((h - hx) * 0.6, 1.0, (h - hz) * 0.6));

        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, n), 0.0), 3.2);

        // Deep water base blended with cool teal near seawall
        float shoreDist = smoothstep(-15.0, -90.0, vWorldPos.x);
        vec3 waterCol = mix(uTealColor * 0.42, uSkyColor * 0.65, shoreDist);

        // Coral-amber sunset specular shimmer across ripples
        vec3 sunDir = normalize(vec3(-0.82, 0.22, -0.45));
        vec3 halfVec = normalize(sunDir + viewDir);
        float spec = pow(max(dot(n, halfVec), 0.0), 28.0);
        float broadSpec = pow(max(dot(n, halfVec), 0.0), 6.0);

        waterCol = mix(waterCol, uSunsetColor * 0.55, fresnel * 0.48 + broadSpec * 0.32);
        waterCol += uSunsetColor * spec * 1.25;

        // Subtle reflected amber seawall promenade light streaks near east edge
        float edgeGlow = smoothstep(-32.0, -14.0, vWorldPos.x);
        float streak = 0.5 + 0.5 * sin(vWorldPos.z * 0.45 + h * 1.5);
        waterCol += vec3(1.0, 0.68, 0.34) * edgeGlow * pow(streak, 6.0) * 0.32;

        // Faint raindrop concentric shimmer modulation
        float rainSpark = pow(max(0.0, sin(p.x * 5.2 + uTime * 7.0) * sin(p.y * 5.8 - uTime * 6.3)), 18.0);
        waterCol += vec3(0.65, 0.85, 1.0) * rainSpark * 0.22;

        gl_FragColor = vec4(waterCol, 1.0);
      }
    `,
  });
}

/** Luminance-keyed panoramic dusk Ortega Mountains ridge (eliminates pure black sky!) */
export function createMountainRidgeMaterial(tex: THREE.Texture) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    uniforms: {
      uMap: { value: tex },
      uTint: { value: new THREE.Color(0x8899c2) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform vec3 uTint;
      varying vec2 vUv;
      void main() {
        vec2 uv = vec2(fract(vUv.x * 3.0), vUv.y);
        vec3 col = texture2D(uMap, uv).rgb;
        float peak = max(col.r, max(col.g, col.b));
        // Cleanly cut out the pure black sky above the mountain ridge
        float alpha = smoothstep(0.03, 0.085, peak);
        // Keep distant hillside house lights vibrant while softly grading mountain silhouette
        float isLight = smoothstep(0.32, 0.68, peak);
        vec3 graded = mix(col * uTint * 1.15, col * vec3(1.3, 1.15, 0.92), isLight);
        // Soft atmospheric bottom ground blend
        float bottomFade = smoothstep(0.0, 0.14, vUv.y);
        gl_FragColor = vec4(graded, alpha * (0.65 + 0.35 * bottomFade));
      }
    `,
  });
}

/** Crisp botanical alpha-cutout palm frond shader (discards solid black studio background) */
export function createPalmFrondMaterial(tex: THREE.Texture) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      uMap: { value: tex },
      uRimColor: { value: new THREE.Color(0xf09270) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform vec3 uRimColor;
      varying vec2 vUv;
      void main() {
        vec3 col = texture2D(uMap, vUv).rgb;
        float lum = max(col.r, max(col.g, col.b));
        if (lum < 0.065) discard;
        // Moody twilight palm green with subtle coral dusk rim along tips
        vec3 palmCol = col * vec3(0.42, 0.56, 0.44);
        palmCol += uRimColor * pow(vUv.x, 2.2) * 0.12;
        gl_FragColor = vec4(palmCol, 1.0);
      }
    `,
  });
}


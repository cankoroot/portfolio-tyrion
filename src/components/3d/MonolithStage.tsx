'use client';

import * as React from 'react';
import { PerformanceMonitor } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { webglBridge } from '@/lib/webgl-bridge';

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, label, summary, [contenteditable="true"], [role="button"], [role="dialog"], [role="option"], [role="tab"], [role="menuitem"], [data-radix-portal], [cmdk-root]';

const CORE_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  vec3 safeNormalize(vec3 v) {
    float len = length(v);
    return len > 0.0001 ? v / len : vec3(0.0, 0.0, 1.0);
  }

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = safeNormalize(normalMatrix * normal);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const CORE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uEnergy;
  uniform float uOpacity;
  uniform vec3 uAccentColor;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  vec3 safeNormalize(vec3 v) {
    float len = length(v);
    return len > 0.0001 ? v / len : vec3(0.0, 0.0, 1.0);
  }

  void main() {
    vec3 n = safeNormalize(vNormal);
    vec3 v = safeNormalize(vViewPos);
    float ndotv = clamp(abs(dot(n, v)), 0.0, 1.0);
    float fresnel = pow(max(1.0 - ndotv, 0.0001), 1.8);

    // Upward laser scan bands running along the anodized spine
    float bandA = smoothstep(0.62, 0.98, sin(vUv.y * 28.0 - uTime * 3.4) * 0.5 + 0.5);
    float bandB = smoothstep(0.82, 0.995, sin(vUv.y * 62.0 - uTime * 6.2 + 1.4) * 0.5 + 0.5);
    float d = fract(vUv.y - uTime * 0.55) - 0.5;
    float pulseSweep = exp(-(d * d) * 34.0);
    float edgeMask = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.86, vUv.y);

    vec3 darkCore = vec3(0.075, 0.042, 0.032);
    vec3 signalOrange = clamp(uAccentColor, 0.0, 1.0);
    vec3 boneWhite = vec3(0.941, 0.929, 0.902);

    float intensity = clamp(0.45 + uEnergy * 0.95, 0.35, 2.2);
    vec3 color = darkCore;
    color += signalOrange * (bandA * 0.85 + pulseSweep * 1.15 + fresnel * 0.65) * intensity;
    color += boneWhite * bandB * (0.45 + uEnergy * 0.35);

    float alpha = clamp((0.72 + pulseSweep * 0.25 + bandA * 0.15) * edgeMask * uOpacity, 0.0, 1.0);
    gl_FragColor = vec4(clamp(color, 0.0, 1.0), alpha);
  }
`;

function createMachinedSliceGeometry(): THREE.ExtrudeGeometry {
  const outerRadius = 1.0;
  const innerRadius = 0.42;
  const sides = 8;
  const chamferShift = Math.PI / sides;

  const shape = new THREE.Shape();
  for (let i = 0; i < sides; i += 1) {
    const angle = (i / sides) * Math.PI * 2 + chamferShift;
    const x = Math.cos(angle) * outerRadius;
    const y = Math.sin(angle) * outerRadius;
    if (i === 0) {
      shape.moveTo(x, y);
    } else {
      shape.lineTo(x, y);
    }
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.048,
    bevelEnabled: true,
    bevelThickness: 0.011,
    bevelSize: 0.013,
    bevelSegments: 2,
    curveSegments: 24,
  });

  geom.center();
  geom.rotateX(Math.PI / 2);
  geom.computeVertexNormals();
  return geom;
}

function createBrokenArcGeometry(
  radius: number,
  segments: number,
  gapMod: number,
  arcSpan: number,
  startAngle: number
): THREE.BufferGeometry {
  const verts: number[] = [];
  for (let i = 0; i < segments; i += 1) {
    if (gapMod > 1 && i % gapMod === 0) continue;
    const a0 = startAngle + (i / segments) * arcSpan;
    const a1 = startAngle + ((i + 1) / segments) * arcSpan;
    verts.push(
      Math.cos(a0) * radius,
      0,
      Math.sin(a0) * radius,
      Math.cos(a1) * radius,
      0,
      Math.sin(a1) * radius
    );
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  return geom;
}

function createDatumPointsGeometry(count: number): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const bone = new THREE.Color('#f0ede6');
  const orange = new THREE.Color('#ff4d00');

  let seed = 88421;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < count; i += 1) {
    const r = 1.9 + nextRand() * 2.5;
    const theta = nextRand() * Math.PI * 2;
    const y = (nextRand() - 0.5) * 4.4;
    const i3 = i * 3;
    positions[i3] = Math.cos(theta) * r;
    positions[i3 + 1] = y;
    positions[i3 + 2] = Math.sin(theta) * r;

    const c = nextRand() < 0.24 ? orange : bone;
    colors[i3] = c.r;
    colors[i3 + 1] = c.g;
    colors[i3 + 2] = c.b;
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geom;
}

function buildTurbineProfile(count: number): number[] {
  const profile: number[] = [];
  for (let i = 0; i < count; i += 1) {
    const u = count > 1 ? i / (count - 1) : 0.5;
    const s = u * 2 - 1; // -1..1
    const envelope = Math.pow(Math.max(0.18, 1 - s * s * 0.72), 0.75);
    const shoulderStep =
      Math.abs(s) > 0.36 && Math.abs(s) < 0.62 ? 0.14 : 0.0;
    const waistGroove = Math.abs(s) < 0.08 ? -0.1 : 0.0;
    const fineRib = i % 3 === 0 ? 0.055 : 0.0;
    profile.push(
      THREE.MathUtils.clamp(0.46 + envelope * 0.64 + shoulderStep + waistGroove + fineRib, 0.38, 1.28)
    );
  }
  return profile;
}

interface TurbineProps {
  isDesktop: boolean;
  reducedMotion: boolean;
  active: boolean;
}

function CarbonTurbine({ isDesktop, reducedMotion, active }: TurbineProps) {
  const sliceCount = isDesktop ? 42 : 26;
  const pointCount = isDesktop ? 260 : 110;
  const speedScale = reducedMotion ? 0.55 : 1.0;

  const groupRef = React.useRef<THREE.Group | null>(null);
  const instancedRef = React.useRef<THREE.InstancedMesh | null>(null);
  const coreMeshRef = React.useRef<THREE.Mesh | null>(null);
  const coreLightRef = React.useRef<THREE.PointLight | null>(null);
  const ringARef = React.useRef<THREE.LineSegments | null>(null);
  const ringBRef = React.useRef<THREE.LineSegments | null>(null);
  const ringCRef = React.useRef<THREE.LineSegments | null>(null);
  const pointsRef = React.useRef<THREE.Points | null>(null);

  // Pre-allocated scratch object & smooth refs (zero per-frame allocation)
  const dummyRef = React.useRef(new THREE.Object3D());
  const smoothPointerXRef = React.useRef(0);
  const smoothPointerYRef = React.useRef(0);
  const smoothExplodeRef = React.useRef(0);
  const smoothRibbonRef = React.useRef(0);
  const smoothEnergyRef = React.useRef(0);
  const simTimeRef = React.useRef(0);
  const spinBurstRef = React.useRef(0);
  const accentTargetRef = React.useRef(new THREE.Color(1.0, 0.302, 0.0));
  const accentCurrentRef = React.useRef(new THREE.Color(1.0, 0.302, 0.0));

  const sliceGeometry = React.useMemo(() => createMachinedSliceGeometry(), []);
  const sliceMaterial = React.useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        metalness: 0.84,
        roughness: 0.28,
      }),
    []
  );

  const coreGeometry = React.useMemo(
    () => new THREE.CylinderGeometry(0.18, 0.18, 3.3, 24, 1, true),
    []
  );
  const coreMaterial = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: CORE_VERTEX_SHADER,
        fragmentShader: CORE_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uEnergy: { value: 0.35 },
          uOpacity: { value: 1.0 },
          uAccentColor: { value: new THREE.Color('#ff4d00') },
        },
      }),
    []
  );

  const ringAGeometry = React.useMemo(
    () => createBrokenArcGeometry(1.78, 96, 8, Math.PI * 2, 0),
    []
  );
  const ringBGeometry = React.useMemo(
    () => createBrokenArcGeometry(2.08, 72, 0, Math.PI * 1.15, 0.35),
    []
  );
  const ringCGeometry = React.useMemo(
    () => createBrokenArcGeometry(2.38, 108, 6, Math.PI * 2, 0.18),
    []
  );

  const ringBoneMaterial = React.useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: '#f0ede6',
        transparent: true,
        opacity: 0.24,
      }),
    []
  );
  const ringSignalMaterial = React.useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: '#ff4d00',
        transparent: true,
        opacity: 0.85,
      }),
    []
  );

  const pointsGeometry = React.useMemo(
    () => createDatumPointsGeometry(pointCount),
    [pointCount]
  );
  const pointsMaterial = React.useMemo(
    () =>
      new THREE.PointsMaterial({
        size: isDesktop ? 0.028 : 0.036,
        vertexColors: true,
        transparent: true,
        opacity: 0.58,
        depthWrite: false,
        sizeAttenuation: true,
      }),
    [isDesktop]
  );

  const profile = React.useMemo(() => buildTurbineProfile(sliceCount), [sliceCount]);

  // Separate .dispose() hooks for every geometry and material
  React.useEffect(() => () => sliceGeometry.dispose(), [sliceGeometry]);
  React.useEffect(() => () => sliceMaterial.dispose(), [sliceMaterial]);
  React.useEffect(() => () => coreGeometry.dispose(), [coreGeometry]);
  React.useEffect(() => () => coreMaterial.dispose(), [coreMaterial]);
  React.useEffect(() => () => ringAGeometry.dispose(), [ringAGeometry]);
  React.useEffect(() => () => ringBGeometry.dispose(), [ringBGeometry]);
  React.useEffect(() => () => ringCGeometry.dispose(), [ringCGeometry]);
  React.useEffect(() => () => ringBoneMaterial.dispose(), [ringBoneMaterial]);
  React.useEffect(() => () => ringSignalMaterial.dispose(), [ringSignalMaterial]);
  React.useEffect(() => () => pointsGeometry.dispose(), [pointsGeometry]);
  React.useEffect(() => () => pointsMaterial.dispose(), [pointsMaterial]);

  // Assign alternating anodized carbon / gunmetal / calibration colors
  React.useEffect(() => {
    const mesh = instancedRef.current;
    if (!mesh) return;

    const carbon = new THREE.Color('#17191f');
    const gunmetal = new THREE.Color('#22252e');
    const calibration = new THREE.Color('#2c303a');
    const accent = new THREE.Color('#383b44');

    const calibIdx = new Set([
      Math.floor(sliceCount * 0.22),
      Math.floor(sliceCount * 0.5),
      Math.floor(sliceCount * 0.78),
    ]);
    const accentIdx = new Set([
      Math.floor(sliceCount * 0.34),
      Math.floor(sliceCount * 0.66),
    ]);

    for (let i = 0; i < sliceCount; i += 1) {
      if (accentIdx.has(i)) {
        mesh.setColorAt(i, accent);
      } else if (calibIdx.has(i)) {
        mesh.setColorAt(i, calibration);
      } else {
        mesh.setColorAt(i, i % 2 === 0 ? carbon : gunmetal);
      }
    }
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, [sliceCount]);

  // Global HUD-free pointer, click pulse & drag inertia listeners + bridge reset
  React.useEffect(() => {
    let lastX = 0;
    let lastY = 0;
    let dragStartX = 0;
    let dragStartY = 0;

    const resetBridge = () => {
      webglBridge.clockTime = 0;
      webglBridge.isDragging = false;
      webglBridge.dragOffsetX = 0;
      webglBridge.dragOffsetY = 0;
      webglBridge.pointerVelX = 0;
      webglBridge.pointerVelY = 0;
      webglBridge.pulses[0] = { x: 0, y: 0, z: 0, startTime: -99, amp: 0 };
      webglBridge.pulses[1] = { x: 0, y: 0, z: 0, startTime: -99, amp: 0 };
      webglBridge.pulses[2] = { x: 0, y: 0, z: 0, startTime: -99, amp: 0 };
      webglBridge.nextPulseIndex = 0;
    };

    resetBridge();
    if (!active) {
      return;
    }

    const onPointerMove = (event: PointerEvent) => {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const ndcX = (event.clientX / vw) * 2 - 1;
      const ndcY = -(event.clientY / vh) * 2 + 1;
      if (!Number.isFinite(ndcX) || !Number.isFinite(ndcY)) {
        return;
      }
      webglBridge.pointerVelX = ndcX - lastX;
      webglBridge.pointerVelY = ndcY - lastY;
      webglBridge.pointerNdcX = ndcX;
      webglBridge.pointerNdcY = ndcY;
      lastX = ndcX;
      lastY = ndcY;

      if (webglBridge.isDragging) {
        webglBridge.dragOffsetX += (event.clientX - dragStartX) * 0.0055;
        webglBridge.dragOffsetY += (event.clientY - dragStartY) * 0.004;
        dragStartX = event.clientX;
        dragStartY = event.clientY;
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest(INTERACTIVE_SELECTOR)) {
        return;
      }
      webglBridge.isDragging = true;
      dragStartX = event.clientX;
      dragStartY = event.clientY;

      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const ndcX = (event.clientX / vw) * 2 - 1;
      const ndcY = -(event.clientY / vh) * 2 + 1;
      webglBridge.pushPulse(ndcX * 1.4, ndcY * 1.6, 0, 1.0);
    };

    const onPointerUp = () => {
      webglBridge.isDragging = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    window.addEventListener('blur', onPointerUp);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('blur', onPointerUp);
      resetBridge();
    };
  }, [active]);

  useFrame((state, delta) => {
    const rawDt = Number.isFinite(delta) ? Math.min(Math.max(delta, 0), 0.05) : 0;
    const dt = rawDt * speedScale;
    const elapsed = state.clock.getElapsedTime();
    webglBridge.clockTime = elapsed;
    simTimeRef.current += dt;
    const t = simTimeRef.current;

    // Gentle damping on drag & scroll velocity
    if (!webglBridge.isDragging) {
      webglBridge.dragOffsetX = THREE.MathUtils.lerp(webglBridge.dragOffsetX, 0, 0.04);
      webglBridge.dragOffsetY = THREE.MathUtils.lerp(webglBridge.dragOffsetY, 0, 0.04);
    }
    webglBridge.scrollVelocity = THREE.MathUtils.lerp(webglBridge.scrollVelocity, 0, 0.06);

    const p = Number.isFinite(webglBridge.scrollProgress)
      ? THREE.MathUtils.clamp(webglBridge.scrollProgress, 0, 1)
      : 0;

    // 4-Act Lenis Scroll Choreography curves
    const explodeTarget =
      p < 0.2
        ? 0
        : p < 0.38
          ? THREE.MathUtils.smoothstep(p, 0.2, 0.38)
          : p < 0.56
            ? 1 - THREE.MathUtils.smoothstep(p, 0.38, 0.56)
            : 0;
    const ribbonTarget = THREE.MathUtils.smoothstep(p, 0.46, 0.74);

    smoothExplodeRef.current = THREE.MathUtils.lerp(
      smoothExplodeRef.current,
      explodeTarget,
      0.08
    );
    smoothRibbonRef.current = THREE.MathUtils.lerp(
      smoothRibbonRef.current,
      ribbonTarget,
      0.06
    );
    smoothPointerXRef.current = THREE.MathUtils.lerp(
      smoothPointerXRef.current,
      webglBridge.pointerNdcX,
      0.08
    );
    smoothPointerYRef.current = THREE.MathUtils.lerp(
      smoothPointerYRef.current,
      webglBridge.pointerNdcY,
      0.08
    );

    const explode = smoothExplodeRef.current;
    const ribbon = smoothRibbonRef.current;

    // Aggregate 3-slot shockwave pulse energy
    let totalPulseBoost = 0;
    for (let k = 0; k < 3; k += 1) {
      const pulse = webglBridge.pulses[k];
      const age = elapsed - pulse.startTime;
      if (age >= 0 && age < 3.6 && pulse.amp > 0.001) {
        totalPulseBoost += Math.exp(-age * 1.8) * pulse.amp;
      }
    }
    spinBurstRef.current = THREE.MathUtils.lerp(
      spinBurstRef.current,
      Math.min(1.6, totalPulseBoost * 1.1),
      0.08
    );

    // Map cursor NDC relative to turbine screen center
    const turbineNdcX = THREE.MathUtils.lerp(isDesktop ? 0.42 : 0, 0, Math.min(1, explode + ribbon));
    const dxScreen = smoothPointerXRef.current - turbineNdcX;
    const distToTurbine = Math.hypot(dxScreen, smoothPointerYRef.current * 0.85);
    const hoverProximity = THREE.MathUtils.clamp(1 - distToTurbine / 0.95, 0, 1);

    const energyTarget = THREE.MathUtils.clamp(
      hoverProximity * 0.85 + explode * 0.95 + totalPulseBoost * 1.35,
      0,
      2.2
    );
    smoothEnergyRef.current = THREE.MathUtils.lerp(
      smoothEnergyRef.current,
      energyTarget,
      0.1
    );

    // Update 42/26 machined slices inside single InstancedMesh draw call
    const mesh = instancedRef.current;
    const dummy = dummyRef.current;
    if (mesh) {
      const baseHeight = 3.1;
      const velWave = THREE.MathUtils.clamp(Math.abs(webglBridge.scrollVelocity) * 0.035, 0, 0.65);

      for (let i = 0; i < sliceCount; i += 1) {
        const u = sliceCount > 1 ? i / (sliceCount - 1) : 0.5;
        const centered = u - 0.5;

        // Vertical stack position with Act II 2.45x explode gap
        const stackSpacing = baseHeight * (1 + explode * 1.45);
        const yStack = centered * stackSpacing;

        // Hover slice separation & tilt toward cursor
        const cursorFocusY = smoothPointerYRef.current * 1.45;
        const focusDy = yStack - cursorFocusY;
        const sliceFocus = Math.exp(-(focusDy * focusDy) * 1.9) * hoverProximity;

        // 3-slot shockwave wave across slices
        let pulseDisp = 0;
        let pulseRadial = 0;
        for (let k = 0; k < 3; k += 1) {
          const pulse = webglBridge.pulses[k];
          const age = elapsed - pulse.startTime;
          if (age >= 0 && age < 3.6 && pulse.amp > 0.001) {
            const dy = Math.abs(yStack - pulse.y);
            const front = age * 2.8;
            const env = Math.exp(-age * 1.8) * Math.exp(-Math.abs(dy - front) * 1.65) * pulse.amp;
            pulseDisp += Math.sin((dy - front) * 7.5) * env * 0.24;
            pulseRadial += env * 0.26;
          }
        }

        // First-frame hypnotic wave motion
        const twist =
          Math.sin(t * 1.25 - i * 0.26) * 0.48 +
          t * 0.34 +
          spinBurstRef.current * 0.45 +
          webglBridge.dragOffsetX * 1.4;
        const radialBreath = 1 + Math.sin(t * 1.7 - i * 0.35) * 0.065;

        // Act III–IV: Horizontal architectural louver / ribbon plane
        const xSpread = centered * (isDesktop ? 10.6 : 6.4);
        const ribbonWave =
          Math.sin(centered * 9.5 + t * 1.1 * webglBridge.scrollDirection) * (0.48 + velWave) +
          Math.cos(centered * 4.2 - t * 0.6) * 0.22;
        const zRibbon = Math.sin(centered * 6.0 + t * 0.45) * 0.65;

        const posX = THREE.MathUtils.lerp(0, xSpread, ribbon);
        const posY = THREE.MathUtils.lerp(
          yStack + Math.sign(yStack - cursorFocusY || 1) * sliceFocus * 0.14 + pulseDisp,
          ribbonWave - 0.55,
          ribbon
        );
        const posZ = THREE.MathUtils.lerp(0, zRibbon, ribbon);

        const baseRadius = profile[i];
        const radialScale = THREE.MathUtils.lerp(
          baseRadius * radialBreath * (1 + sliceFocus * 0.16 + pulseRadial),
          0.62 + Math.sin(centered * 8.0 + t * 1.2) * 0.08 + velWave * 0.18,
          ribbon
        );
        const thickScale = THREE.MathUtils.lerp(1 + sliceFocus * 0.1, 0.85, ribbon);

        dummy.position.set(posX, posY, posZ);
        dummy.rotation.set(
          THREE.MathUtils.lerp(
            sliceFocus * smoothPointerYRef.current * -0.22,
            Math.PI * 0.5 * 0.82 + Math.sin(centered * 6.0 + t) * 0.14,
            ribbon
          ),
          twist * (1 - ribbon * 0.72),
          THREE.MathUtils.lerp(
            sliceFocus * -dxScreen * 0.28,
            Math.sin(centered * 5.0 - t * 0.8) * 0.22,
            ribbon
          )
        );
        dummy.scale.set(radialScale, thickScale, THREE.MathUtils.lerp(radialScale, 1.55, ribbon));
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }

    // Smooth atmosphere accent tint lerp (zero per-frame allocation)
    accentTargetRef.current.setRGB(
      webglBridge.atmosphereR,
      webglBridge.atmosphereG,
      webglBridge.atmosphereB
    );
    accentCurrentRef.current.lerp(accentTargetRef.current, 0.05);

    // Update inner GLSL energy spine via ref (React 19 immutability safe)
    if (
      coreMeshRef.current &&
      coreMeshRef.current.material instanceof THREE.ShaderMaterial
    ) {
      const u = coreMeshRef.current.material.uniforms;
      u.uTime.value = t;
      u.uEnergy.value = smoothEnergyRef.current;
      u.uOpacity.value = Math.max(0.0, 1 - ribbon * 1.25);
      if (u.uAccentColor?.value instanceof THREE.Color) {
        u.uAccentColor.value.copy(accentCurrentRef.current);
      }
      coreMeshRef.current.scale.set(
        1 + explode * 0.18 + totalPulseBoost * 0.12,
        1 + explode * 0.9,
        1 + explode * 0.18 + totalPulseBoost * 0.12
      );
      coreMeshRef.current.visible = ribbon < 0.88;
    }

    // Internal dynamic pointLight catching dark bevels
    if (coreLightRef.current) {
      coreLightRef.current.color.copy(accentCurrentRef.current);
      const targetIntensity =
        5.0 +
        hoverProximity * 7.5 +
        explode * 6.0 +
        totalPulseBoost * 9.5 +
        Math.sin(t * 2.2) * 0.9;
      coreLightRef.current.intensity = THREE.MathUtils.lerp(
        coreLightRef.current.intensity,
        Math.min(18.0, targetIntensity) * (1 - ribbon * 0.55),
        0.14
      );
      coreLightRef.current.position.y = THREE.MathUtils.lerp(
        coreLightRef.current.position.y,
        smoothPointerYRef.current * 0.85,
        0.1
      );
    }

    // 3 counter-rotating gyroscopic calibration rings
    const ringScale = 1 + explode * 0.32 + totalPulseBoost * 0.16;
    const ringFade = Math.max(0, 1 - ribbon * 1.3);
    if (ringARef.current) {
      ringARef.current.rotation.y += dt * (0.28 + spinBurstRef.current * 0.35);
      ringARef.current.rotation.x = 0.42 + Math.sin(t * 0.45) * 0.08;
      ringARef.current.scale.setScalar(ringScale);
      if (ringARef.current.material instanceof THREE.LineBasicMaterial) {
        ringARef.current.material.opacity = 0.24 * ringFade;
      }
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.y -= dt * (0.42 + spinBurstRef.current * 0.5);
      ringBRef.current.rotation.z = -0.35 + Math.cos(t * 0.38) * 0.1;
      ringBRef.current.scale.setScalar(ringScale * (1 + Math.sin(t * 1.3) * 0.02));
      if (ringBRef.current.material instanceof THREE.LineBasicMaterial) {
        ringBRef.current.material.color.copy(accentCurrentRef.current);
        ringBRef.current.material.opacity = (0.72 + Math.min(0.28, totalPulseBoost * 0.3)) * ringFade;
      }
    }
    if (ringCRef.current) {
      ringCRef.current.rotation.x -= dt * 0.16;
      ringCRef.current.rotation.y += dt * 0.19;
      ringCRef.current.scale.setScalar(ringScale);
      if (ringCRef.current.material instanceof THREE.LineBasicMaterial) {
        ringCRef.current.material.opacity = 0.16 * ringFade;
      }
    }

    // Micro-datum coordinate points
    if (pointsRef.current) {
      pointsRef.current.rotation.y -= dt * 0.09 * webglBridge.scrollDirection;
      const pointScale = 1 + explode * 0.18 + totalPulseBoost * 0.14 + ribbon * 0.45;
      pointsRef.current.scale.setScalar(pointScale);
    }

    // Whole group choreography (Act I right -> Act II/III/IV centered)
    if (groupRef.current) {
      const heroX = isDesktop ? 1.65 : 0;
      const targetX =
        p < 0.24
          ? heroX
          : p < 0.5
            ? THREE.MathUtils.lerp(heroX, 0, THREE.MathUtils.smoothstep(p, 0.24, 0.5))
            : 0;
      const targetY =
        p < 0.5
          ? 0.05
          : THREE.MathUtils.lerp(0.05, -0.38, THREE.MathUtils.smoothstep(p, 0.5, 0.78));

      groupRef.current.position.x = THREE.MathUtils.lerp(
        groupRef.current.position.x,
        targetX,
        0.06
      );
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        targetY,
        0.06
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        0.16 + webglBridge.dragOffsetY - smoothPointerYRef.current * 0.14 + explode * 0.24,
        0.06
      );
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        smoothPointerXRef.current * -0.06 * (1 - ribbon),
        0.06
      );
    }

    // 4-Act Camera path via state.camera (React 19 immutability safe)
    const camZ =
      p < 0.24
        ? 6.15
        : p < 0.5
          ? THREE.MathUtils.lerp(6.15, 5.45, THREE.MathUtils.smoothstep(p, 0.24, 0.5))
          : p < 0.78
            ? THREE.MathUtils.lerp(5.45, 7.2, THREE.MathUtils.smoothstep(p, 0.5, 0.78))
            : THREE.MathUtils.lerp(7.2, 5.2, THREE.MathUtils.smoothstep(p, 0.78, 1.0));
    const camY =
      p < 0.24
        ? 0.25
        : p < 0.5
          ? THREE.MathUtils.lerp(0.25, 1.45, THREE.MathUtils.smoothstep(p, 0.24, 0.5))
          : p < 0.78
            ? THREE.MathUtils.lerp(1.45, 2.25, THREE.MathUtils.smoothstep(p, 0.5, 0.78))
            : THREE.MathUtils.lerp(2.25, 1.05, THREE.MathUtils.smoothstep(p, 0.78, 1.0));
    const camX = smoothPointerXRef.current * 0.34;

    const cam = state.camera;
    cam.position.x = THREE.MathUtils.lerp(cam.position.x, camX, 0.05);
    cam.position.y = THREE.MathUtils.lerp(cam.position.y, camY, 0.05);
    cam.position.z = THREE.MathUtils.lerp(cam.position.z, camZ, 0.05);
    cam.lookAt(
      p < 0.24 && isDesktop ? 0.45 : 0,
      p > 0.5 ? -0.35 : 0,
      0
    );
  });

  return (
    <group
      ref={groupRef}
      position={[isDesktop ? 1.65 : 0, 0.05, 0]}
      scale={isDesktop ? 1.0 : 0.72}
    >
      <pointLight
        ref={coreLightRef}
        color="#ff4d00"
        intensity={5.0}
        distance={9}
        decay={2}
        position={[0, 0, 0]}
      />

      <instancedMesh
        key={sliceCount}
        ref={instancedRef}
        args={[sliceGeometry, sliceMaterial, sliceCount]}
        frustumCulled={false}
      />

      <mesh ref={coreMeshRef} geometry={coreGeometry} material={coreMaterial} />

      <lineSegments
        ref={ringARef}
        geometry={ringAGeometry}
        material={ringBoneMaterial}
        rotation={[0.42, 0, 0.12]}
      />
      <lineSegments
        ref={ringBRef}
        geometry={ringBGeometry}
        material={ringSignalMaterial}
        rotation={[0.68, 0.4, -0.35]}
      />
      <lineSegments
        ref={ringCRef}
        geometry={ringCGeometry}
        material={ringBoneMaterial}
        rotation={[-0.5, 0.8, 0.2]}
      />

      <points ref={pointsRef} geometry={pointsGeometry} material={pointsMaterial} />
    </group>
  );
}

export interface MonolithStageProps {
  isDesktop: boolean;
  reducedMotion: boolean;
  active: boolean;
  onContextLost: () => void;
}

export default function MonolithStage({
  isDesktop,
  reducedMotion,
  active,
  onContextLost,
}: MonolithStageProps) {
  const [adaptiveDpr, setAdaptiveDpr] = React.useState(1.5);

  return (
    <Canvas
      dpr={isDesktop ? [1, adaptiveDpr] : [1, 1]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0.25, 6.15], fov: 42, near: 0.1, far: 45 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement;
        const handleLost = (event: Event) => {
          event.preventDefault();
          onContextLost();
        };
        canvas.addEventListener('webglcontextlost', handleLost, { once: true });
      }}
      className="h-full w-full"
    >
      <PerformanceMonitor
        onDecline={() => setAdaptiveDpr(1)}
        onIncline={() => setAdaptiveDpr(1.5)}
      />
      <ambientLight color="#f0ede6" intensity={0.38} />
      <directionalLight color="#f0ede6" intensity={3.2} position={[5, 6, 6]} />
      <directionalLight color="#d6d2c8" intensity={2.0} position={[-6, 2, -4]} />
      <CarbonTurbine
        isDesktop={isDesktop}
        reducedMotion={reducedMotion}
        active={active}
      />
    </Canvas>
  );
}

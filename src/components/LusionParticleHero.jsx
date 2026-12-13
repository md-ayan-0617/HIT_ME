import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const PARTICLE_COUNT = 42000;

function buildMrGlitchBustData(count) {
  const home = new Float32Array(count * 3);
  const pos = new Float32Array(count * 3);
  const vel = new Float32Array(count * 3);
  const baseCol = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const sizes = new Float32Array(count);

  const cWhite = [0.957, 0.957, 0.965]; // #F4F4F6
  const cSteel = [0.557, 0.573, 0.624]; // #8E929F
  const cLime = [0.8, 1.0, 0.0]; // #CCFF00
  const cCyan = [0.0, 0.941, 1.0]; // #00F0FF
  const cOrange = [1.0, 0.302, 0.0]; // #FF4D00

  let idx = 0;

  const pushPoint = (x, y, z, color, size = 1.0) => {
    if (idx >= count) return;
    const i3 = idx * 3;
    home[i3] = x;
    home[i3 + 1] = y;
    home[i3 + 2] = z;

    pos[i3] = x;
    pos[i3 + 1] = y;
    pos[i3 + 2] = z;

    baseCol[i3] = color[0];
    baseCol[i3 + 1] = color[1];
    baseCol[i3 + 2] = color[2];

    col[i3] = color[0];
    col[i3 + 1] = color[1];
    col[i3 + 2] = color[2];

    sizes[idx] = size;
    idx++;
  };

  // 1. Cranium & Jawline Sculpt (21,000 pts)
  const headCount = 21000;
  for (let i = 0; i < headCount && idx < count; i++) {
    const u = Math.random();
    const v = Math.random();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);

    const sinP = Math.sin(phi);
    const cosP = Math.cos(phi);
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    // Taper lower jaw slightly and flatten front face slightly
    const jawTaper = cosP < 0 ? 1 + cosP * 0.24 : 1;
    const shell = 0.94 + Math.random() * 0.08;
    let x = sinP * cosT * 1.02 * jawTaper * shell;
    let y = cosP * 1.24 * shell + 0.55;
    let z = sinP * sinT * 1.06 * jawTaper * shell;

    // Slight cheekbone & nose ridge definition on front (z > 0)
    if (z > 0.4 && y > 0.25 && y < 0.72 && Math.abs(x) < 0.2) {
      z += (0.2 - Math.abs(x)) * 0.42;
    }

    // Crash-test helmet seam & quadrant markings
    const isCenterSeam = Math.abs(x) < 0.035 && y > 0.55;
    const isEquatorialBand = Math.abs(y - 0.95) < 0.045;
    const isVisorBand = z > 0.25 && y > 0.46 && y < 0.82 && Math.abs(x) < 0.85;

    let color = cWhite;
    let size = 1.0 + Math.random() * 0.65;

    if (isVisorBand) {
      color = Math.abs(x) < 0.07 ? cOrange : cCyan;
      z += 0.07;
      size = 1.35;
    } else if (isCenterSeam || isEquatorialBand) {
      color = Math.sin(theta * 4) > 0 ? cLime : cSteel;
      size = 1.15;
    } else if (z < -0.2) {
      color = cSteel;
    }

    pushPoint(x, y, z, color, size);
  }

  // 2. EarPods / Side Sensors (2,600 pts)
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 1300 && idx < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * 0.34;
      const depth = (Math.random() - 0.5) * 0.22;
      const x = side * (1.03 + depth);
      const y = 0.62 + Math.sin(a) * r;
      const z = Math.cos(a) * r;
      const isRing = r > 0.26;
      pushPoint(x, y, z, isRing ? cLime : cSteel, isRing ? 1.3 : 1.0);
    }
  }

  // 3. Twin Antennae + Glowing Tips (3,400 pts)
  for (let side = -1; side <= 1; side += 2) {
    // Antenna stalk
    for (let i = 0; i < 950 && idx < count; i++) {
      const t = Math.random();
      const angle = Math.random() * Math.PI * 2;
      const rad = 0.045 * (1 - t * 0.45);
      const x = side * (0.58 + t * 0.26) + Math.cos(angle) * rad;
      const y = 1.62 + t * 0.92;
      const z = -0.05 + Math.sin(angle) * rad;
      pushPoint(x, y, z, cSteel, 1.0);
    }
    // Glowing antenna bulb
    for (let i = 0; i < 750 && idx < count; i++) {
      const u = Math.random();
      const v = Math.random();
      const th = u * Math.PI * 2;
      const ph = Math.acos(2 * v - 1);
      const r = 0.14 * (0.7 + Math.random() * 0.3);
      const x = side * 0.84 + Math.sin(ph) * Math.cos(th) * r;
      const y = 2.58 + Math.cos(ph) * r;
      const z = -0.05 + Math.sin(ph) * Math.sin(th) * r;
      pushPoint(x, y, z, side === -1 ? cLime : cOrange, 1.45);
    }
  }

  // 4. Hydraulic Neck & Collar Ring (4,500 pts)
  for (let i = 0; i < 4500 && idx < count; i++) {
    const t = Math.random();
    const angle = Math.random() * Math.PI * 2;
    const isRing = t < 0.25 || t > 0.78;
    const radius = isRing ? 0.56 + Math.random() * 0.08 : 0.43 + Math.sin(t * 28) * 0.04;
    const x = Math.cos(angle) * radius;
    const y = -0.95 + t * 0.65;
    const z = Math.sin(angle) * radius;
    pushPoint(x, y, z, isRing ? cLime : cSteel, isRing ? 1.25 : 0.95);
  }

  // 5. Broad Crash-Test Shoulders & Upper Torso Emblem (8,500 pts)
  for (let i = 0; i < 8500 && idx < count; i++) {
    const u = Math.random() * 2 - 1; // -1..1 width
    const v = Math.random(); // 0..1 vertical torso depth
    const ang = Math.random() * Math.PI * 2;

    const width = 1.95 * (1 - v * 0.18);
    const x = u * width;
    const shoulderArch = Math.cos(u * Math.PI * 0.5) * 0.32;
    const y = -1.05 - v * 1.15 + shoulderArch * (1 - v * 0.4);
    const depth = (0.68 - Math.abs(u) * 0.22) * (0.85 + Math.random() * 0.18);
    const z = Math.sin(ang) * depth;

    // Chest Crash-Test Quadrant Circle on front center
    const chestDist = Math.hypot(x, y + 1.55);
    const isChestTarget = z > 0.2 && chestDist < 0.46;
    let color = cWhite;
    let size = 1.0;

    if (isChestTarget) {
      const quad = (x >= 0 && y + 1.55 >= 0) || (x < 0 && y + 1.55 < 0);
      color = quad ? cLime : cOrange;
      size = 1.3;
    } else if (Math.abs(u) > 0.72) {
      color = Math.abs(y + 1.4) < 0.12 ? cOrange : cSteel;
    } else if (z < 0) {
      color = cSteel;
    }

    pushPoint(x, y, z, color, size);
  }

  // 6. Floating Ambient Telemetry Halo Particles (remaining points up to 42,000)
  while (idx < count) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 2.0 + Math.random() * 1.45;
    const y = (Math.random() - 0.45) * 4.4;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius * 0.75;
    const tint = Math.random() > 0.65 ? cCyan : Math.random() > 0.5 ? cLime : cSteel;
    pushPoint(x, y, z, tint, 0.75 + Math.random() * 0.7);
  }

  return { home, pos, vel, baseCol, col, sizes };
}

export default function LusionParticleHero() {
  const containerRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    let scene;
    let camera;
    let geometry;
    let material;
    let points;
    let rafId = null;
    let isVisible = true;

    try {
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(0, 0.25, 6.75);

      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);
      container.appendChild(renderer.domElement);

      const { home, pos, vel, baseCol, col, sizes } = buildMrGlitchBustData(PARTICLE_COUNT);

      geometry = new THREE.BufferGeometry();
      const posAttr = new THREE.BufferAttribute(pos, 3);
      posAttr.setUsage(THREE.DynamicDrawUsage);
      const colAttr = new THREE.BufferAttribute(col, 3);
      colAttr.setUsage(THREE.DynamicDrawUsage);

      geometry.setAttribute('position', posAttr);
      geometry.setAttribute('color', colAttr);
      geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

      material = new THREE.ShaderMaterial({
        uniforms: {
          uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        },
        vertexShader: `
          attribute float aSize;
          attribute vec3 color;
          varying vec3 vColor;
          uniform float uPixelRatio;

          void main() {
            vColor = color;
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = aSize * uPixelRatio * (18.0 / -mvPosition.z);
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          varying vec3 vColor;

          void main() {
            vec2 uv = gl_PointCoord - vec2(0.5);
            float dist = length(uv);
            if (dist > 0.5) discard;
            float alpha = smoothstep(0.5, 0.12, dist) * 0.92;
            gl_FragColor = vec4(vColor, alpha);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      points = new THREE.Points(geometry, material);
      // Offset Mr. Glitch slightly right on desktop so left typography breathes
      const updateBustOffset = (w) => {
        points.position.x = w >= 1024 ? 1.58 : 0;
        points.position.y = w >= 1024 ? -0.35 : -0.45;
      };
      updateBustOffset(width);
      scene.add(points);

      const raycaster = new THREE.Raycaster();
      const pointerNDC = new THREE.Vector2(99, 99);
      const hitPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
      const pointerWorld = new THREE.Vector3(99, 99, 0);
      const prevPointerWorld = new THREE.Vector3(99, 99, 0);
      const pointerVel = new THREE.Vector3();
      let hasPointer = false;
      let pointerActiveTime = 0;

      const updatePointer = (clientX, clientY) => {
        const rect = container.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(pointerNDC, camera);
        const intersection = new THREE.Vector3();
        if (raycaster.ray.intersectPlane(hitPlane, intersection)) {
          prevPointerWorld.copy(pointerWorld);
          pointerWorld.copy(intersection);
          pointerVel.subVectors(pointerWorld, prevPointerWorld);
          hasPointer = true;
          pointerActiveTime = performance.now();
        }
      };

      const onPointerMove = (e) => {
        updatePointer(e.clientX, e.clientY);
      };

      const onTouchMove = (e) => {
        if (e.touches && e.touches[0]) {
          updatePointer(e.touches[0].clientX, e.touches[0].clientY);
        }
      };

      const onPointerLeave = () => {
        hasPointer = false;
      };

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('touchmove', onTouchMove, { passive: true });
      document.addEventListener('mouseleave', onPointerLeave);

      const onResize = () => {
        if (!container || !renderer || !camera) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        const pr = Math.min(window.devicePixelRatio || 1, 2);
        renderer.setPixelRatio(pr);
        renderer.setSize(w, h);
        material.uniforms.uPixelRatio.value = pr;
        updateBustOffset(w);
      };
      window.addEventListener('resize', onResize);

      const observer = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.05 }
      );
      observer.observe(container);

      const clock = new THREE.Clock();
      const invMatrix = new THREE.Matrix4();
      const localCursor = new THREE.Vector3();

      const animate = () => {
        rafId = window.requestAnimationFrame(animate);
        if (!isVisible) return;

        const time = clock.getElapsedTime();
        const nowMs = performance.now();
        const pointerFresh = hasPointer && nowMs - pointerActiveTime < 2200;

        // Subtle head idle sway & mouse tracking
        const targetRotY = pointerFresh ? pointerNDC.x * 0.28 : Math.sin(time * 0.45) * 0.16;
        const targetRotX = pointerFresh ? -pointerNDC.y * 0.16 : Math.cos(time * 0.35) * 0.06;
        points.rotation.y += (targetRotY - points.rotation.y) * 0.05;
        points.rotation.x += (targetRotX - points.rotation.x) * 0.05;
        points.updateMatrixWorld();
        invMatrix.copy(points.matrixWorld).invert();

        if (pointerFresh) {
          localCursor.copy(pointerWorld).applyMatrix4(invMatrix);
        }

        const cx = localCursor.x;
        const cy = localCursor.y;
        const cz = localCursor.z;
        const pSpeed = Math.min(pointerVel.length(), 0.5);
        pointerVel.multiplyScalar(0.85);

        const repulseRadius = 1.38;
        const repulseRadiusSq = repulseRadius * repulseRadius;
        const springK = 0.068;
        const damping = 0.84;

        for (let i = 0; i < PARTICLE_COUNT; i++) {
          const i3 = i * 3;
          const hx = home[i3];
          const hy = home[i3 + 1];
          const hz = home[i3 + 2];

          let px = pos[i3];
          let py = pos[i3 + 1];
          let pz = pos[i3 + 2];

          let vx = vel[i3];
          let vy = vel[i3 + 1];
          let vz = vel[i3 + 2];

          // Hooke's Law spring return to home coordinate
          vx += (hx - px) * springK;
          vy += (hy - py) * springK;
          vz += (hz - pz) * springK;

          // Cursor repulsion & curl-noise turbulence forcefield
          if (pointerFresh) {
            const dx = px - cx;
            const dy = py - cy;
            const dz = (pz - cz) * 0.65;
            const distSq = dx * dx + dy * dy + dz * dz;

            if (distSq < repulseRadiusSq && distSq > 0.0001) {
              const dist = Math.sqrt(distSq);
              const falloff = 1 - dist / repulseRadius;
              const invDist = 1 / dist;
              const push = falloff * falloff * (0.24 + pSpeed * 0.65);

              // Curl turbulence vector
              const curlX = Math.sin(py * 2.9 + time * 3.2) * Math.cos(pz * 2.4);
              const curlY = Math.cos(px * 2.7 - time * 2.8) * Math.sin(pz * 2.1);
              const curlZ = Math.sin((px + py) * 2.4 + time * 2.4);

              vx += (dx * invDist + curlX * 0.68) * push;
              vy += (dy * invDist + curlY * 0.68) * push;
              vz += (dz * invDist + curlZ * 0.72) * push;
            }
          }

          vx *= damping;
          vy *= damping;
          vz *= damping;

          px += vx;
          py += vy;
          pz += vz;

          pos[i3] = px;
          pos[i3 + 1] = py;
          pos[i3 + 2] = pz;

          vel[i3] = vx;
          vel[i3 + 1] = vy;
          vel[i3 + 2] = vz;

          // RGB Chromatic Velocity Shift (#F4F4F6 -> #00F0FF / #FF4D00 -> cools through #CCFF00)
          const speed = Math.abs(vx) + Math.abs(vy) + Math.abs(vz);
          const disp = Math.abs(px - hx) + Math.abs(py - hy) + Math.abs(pz - hz);

          if (speed > 0.014 || disp > 0.05) {
            const energy = Math.min(1, speed * 9.5 + disp * 0.65);
            if (energy > 0.55) {
              // Hot displacement: mix Cyber Cyan (#00F0FF) and Hyper Orange (#FF4D00)
              const t = Math.min(1, (energy - 0.55) / 0.45);
              const split = ((i & 1) === 0) ? 1 : 0;
              if (split) {
                col[i3] = t * 1.0; // orange R
                col[i3 + 1] = (1 - t) * 0.94 + t * 0.3;
                col[i3 + 2] = (1 - t) * 1.0;
              } else {
                col[i3] = 0.0;
                col[i3 + 1] = 0.94;
                col[i3 + 2] = 1.0;
              }
            } else {
              // Cooling back through Electric Acid-Lime (#CCFF00)
              const cMix = Math.min(1, energy / 0.55);
              col[i3] = baseCol[i3] * (1 - cMix) + 0.8 * cMix;
              col[i3 + 1] = baseCol[i3 + 1] * (1 - cMix) + 1.0 * cMix;
              col[i3 + 2] = baseCol[i3 + 2] * (1 - cMix) + 0.0 * cMix;
            }
          } else {
            col[i3] = baseCol[i3];
            col[i3 + 1] = baseCol[i3 + 1];
            col[i3 + 2] = baseCol[i3 + 2];
          }
        }

        posAttr.needsUpdate = true;
        colAttr.needsUpdate = true;

        renderer.render(scene, camera);
      };

      animate();

      return () => {
        if (rafId) window.cancelAnimationFrame(rafId);
        observer.disconnect();
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('touchmove', onTouchMove);
        document.removeEventListener('mouseleave', onPointerLeave);
        window.removeEventListener('resize', onResize);

        if (geometry) geometry.dispose();
        if (material) material.dispose();
        if (renderer) {
          renderer.dispose();
          if (renderer.domElement && renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
        }
      };
    } catch {
      setWebglFailed(true);
      return undefined;
    }
  }, []);

  if (webglFailed) {
    return (
      <div
        ref={containerRef}
        className="pointer-events-none absolute inset-0 flex items-center justify-end pr-12 opacity-60"
      >
        <div className="h-[380px] w-[380px] rounded-full bg-gradient-to-br from-[#CCFF00]/25 via-[#00F0FF]/15 to-[#FF4D00]/20 blur-3xl" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 42,000-particle 3D bust of Mr. Glitch"
      className="absolute inset-0 z-0 overflow-hidden"
    />
  );
}

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { Observer } from 'gsap/Observer';
import { TARGETS, TOOLS } from '../data/labData';
import SoundEngine from './SoundEngine';
import { drawTargetBody, traceTargetClipPath } from './targetRenderer';

gsap.registerPlugin(Draggable, Observer);

const MAX_SHARDS = 10000;
const SPLAT_COLORS = ['#CCFF00', '#FF4D00', '#00F0FF', '#FF00AA'];
const CONFETTI_PALETTE = [
  '#CCFF00',
  '#FF4D00',
  '#00F0FF',
  '#FF00AA',
  '#F4F4F6',
  '#FFE600',
];

const SmashArenaCanvas = forwardRef(function SmashArenaCanvas(
  {
    selectedTarget,
    selectedTool,
    dummyCustomization,
    onImpact,
    onReassembled,
    onShatterStateChange,
  },
  ref
) {
  const stageWrapperRef = useRef(null);
  const shakeContainerRef = useRef(null);
  const canvasRef = useRef(null);
  const calloutLayerRef = useRef(null);
  const slingKnobRef = useRef(null);
  const slingTrackRef = useRef(null);

  const [shattered, setShattered] = useState(false);

  const selectedTargetRef = useRef(selectedTarget);
  const selectedToolRef = useRef(selectedTool);
  const customizationRef = useRef(dummyCustomization);

  useEffect(() => {
    selectedTargetRef.current = selectedTarget;
  }, [selectedTarget]);

  useEffect(() => {
    selectedToolRef.current = selectedTool;
  }, [selectedTool]);

  useEffect(() => {
    customizationRef.current = dummyCustomization;
  }, [dummyCustomization]);

  // Persistent physics & rendering state inside mutable refs for zero-GC 60fps loop
  const physicsRef = useRef({
    width: 960,
    height: 600,
    dpr: 1,
    centerX: 480,
    centerY: 310,
    targetScale: 1,
    // Pendulum + spring bob physics
    angle: 0,
    angVel: 0,
    bobX: 0,
    bobY: 0,
    velX: 0,
    velY: 0,
    // Squash & stretch
    squashX: 1,
    squashY: 1,
    squashTimerMs: 0,
    squashTargetX: 1,
    squashTargetY: 1,
    // Damage / integrity / visual flash
    integrity: 100,
    hitFlash: 0,
    ledPulse: 0,
    rimFlashColor: '#CCFF00',
    rimFlashAlpha: 0,
    shattered: false,
    reassembling: false,
    reassembleProgress: 0,
    // Active tool animations (glove punch, hammer swing, paintball shot, laser beam)
    toolEffects: [],
    shockwaves: [],
    drips: [],
    lastHitTime: 0,
  });

  // Offscreen persistent paintball + fracture canvas (320x400 centered at target origin)
  const splatCanvasRef = useRef(null);
  const getSplatCanvas = useCallback(() => {
    if (!splatCanvasRef.current && typeof document !== 'undefined') {
      const c = document.createElement('canvas');
      c.width = 320;
      c.height = 400;
      splatCanvasRef.current = c;
    }
    return splatCanvasRef.current;
  }, []);

  // Pre-allocated typed arrays for 10,000 confetti / shatter / spark particles
  const poolRef = useRef(null);
  if (!poolRef.current) {
    poolRef.current = {
      px: new Float32Array(MAX_SHARDS),
      py: new Float32Array(MAX_SHARDS),
      pvx: new Float32Array(MAX_SHARDS),
      pvy: new Float32Array(MAX_SHARDS),
      phx: new Float32Array(MAX_SHARDS),
      phy: new Float32Array(MAX_SHARDS),
      prot: new Float32Array(MAX_SHARDS),
      pvrot: new Float32Array(MAX_SHARDS),
      psize: new Float32Array(MAX_SHARDS),
      plife: new Float32Array(MAX_SHARDS),
      pcolor: new Uint8Array(MAX_SHARDS),
      pactive: new Uint8Array(MAX_SHARDS),
      cursor: 0,
    };
  }

  const spawnCallout = useCallback((text, x, y, color, isBig = false) => {
    const layer = calloutLayerRef.current;
    if (!layer) return;

    const el = document.createElement('div');
    el.className = 'pointer-events-none absolute select-none whitespace-nowrap font-display font-extrabold uppercase';
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.color = color;
    el.style.fontSize = isBig ? 'clamp(1.35rem, 2.8vw, 2.2rem)' : 'clamp(1rem, 2vw, 1.5rem)';
    el.style.textShadow = `0 4px 18px rgba(0,0,0,0.9), 0 0 16px ${color}88`;
    el.style.transform = 'translate(-50%, -50%)';
    el.textContent = text;
    layer.appendChild(el);

    const driftX = (Math.random() - 0.5) * 76;
    const driftY = -(68 + Math.random() * 54);
    const rot = (Math.random() - 0.5) * 18;

    gsap.fromTo(
      el,
      { scale: 0.35, opacity: 0, y: 0, x: 0, rotation: -rot },
      {
        scale: isBig ? 1.2 : 1.05,
        opacity: 1,
        duration: 0.12,
        ease: 'back.out(2.2)',
        onComplete: () => {
          gsap.to(el, {
            x: driftX,
            y: driftY,
            rotation: rot,
            scale: 0.85,
            opacity: 0,
            duration: 0.65,
            ease: 'power2.out',
            onComplete: () => el.remove(),
          });
        },
      }
    );
  }, []);

  const triggerCameraShake = useCallback((strength = 10) => {
    const el = shakeContainerRef.current;
    if (!el) return;
    gsap.killTweensOf(el);
    gsap.fromTo(
      el,
      {
        x: (Math.random() - 0.5) * strength * 2,
        y: (Math.random() - 0.5) * strength * 1.6,
        rotation: (Math.random() - 0.5) * (strength * 0.12),
      },
      {
        x: 0,
        y: 0,
        rotation: 0,
        duration: 0.24,
        ease: 'elastic.out(1.2, 0.35)',
      }
    );
  }, []);

  const stampPaintSplatter = useCallback(
    (localX, localY, color) => {
      const c = getSplatCanvas();
      if (!c) return;
      const sctx = c.getContext('2d');
      const cx = localX + 160;
      const cy = localY + 200;

      sctx.save();
      sctx.fillStyle = color;

      // Central organic splash
      const mainR = 22 + Math.random() * 16;
      sctx.beginPath();
      const lobes = 10;
      for (let i = 0; i <= lobes; i++) {
        const a = (i / lobes) * Math.PI * 2;
        const r = mainR * (0.68 + Math.random() * 0.55);
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) sctx.moveTo(px, py);
        else sctx.lineTo(px, py);
      }
      sctx.closePath();
      sctx.fill();

      // Satellite spray droplets
      for (let i = 0; i < 11; i++) {
        const a = Math.random() * Math.PI * 2;
        const dist = mainR * (0.9 + Math.random() * 1.55);
        const sr = 2.5 + Math.random() * 6.5;
        sctx.beginPath();
        sctx.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, sr, 0, Math.PI * 2);
        sctx.fill();
      }

      // Glossy specular shine on splatter
      sctx.fillStyle = 'rgba(255,255,255,0.52)';
      sctx.beginPath();
      sctx.ellipse(cx - mainR * 0.25, cy - mainR * 0.25, mainR * 0.3, mainR * 0.14, -0.5, 0, Math.PI * 2);
      sctx.fill();
      sctx.restore();

      // Add slow downward paint drips
      const p = physicsRef.current;
      for (let d = 0; d < 3; d++) {
        if (p.drips.length > 85) p.drips.shift();
        p.drips.push({
          x: cx + (Math.random() - 0.5) * mainR * 1.1,
          y: cy + mainR * 0.4,
          color,
          speed: 14 + Math.random() * 20,
          radius: 2 + Math.random() * 2.5,
          life: 2.8 + Math.random() * 2.4,
        });
      }
    },
    [getSplatCanvas]
  );

  const stampDentCracks = useCallback(
    (localX, localY, color) => {
      const c = getSplatCanvas();
      if (!c) return;
      const sctx = c.getContext('2d');
      const cx = localX + 160;
      const cy = localY + 200;

      sctx.save();
      // Scuff shadow
      sctx.fillStyle = 'rgba(7, 7, 9, 0.34)';
      sctx.beginPath();
      sctx.arc(cx, cy, 12 + Math.random() * 8, 0, Math.PI * 2);
      sctx.fill();

      // Comic impact fracture lines
      sctx.strokeStyle = 'rgba(7, 7, 9, 0.85)';
      sctx.lineWidth = 2.2;
      const branches = 5;
      for (let i = 0; i < branches; i++) {
        let bx = cx;
        let by = cy;
        const baseA = (i / branches) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
        sctx.beginPath();
        sctx.moveTo(bx, by);
        for (let seg = 0; seg < 3; seg++) {
          const step = 9 + Math.random() * 10;
          const ang = baseA + (Math.random() - 0.5) * 0.65;
          bx += Math.cos(ang) * step;
          by += Math.sin(ang) * step;
          sctx.lineTo(bx, by);
        }
        sctx.stroke();
      }

      // Neon micro-spark ring
      sctx.strokeStyle = `${color}88`;
      sctx.lineWidth = 1.4;
      sctx.beginPath();
      sctx.arc(cx, cy, 15, 0, Math.PI * 2);
      sctx.stroke();
      sctx.restore();
    },
    [getSplatCanvas]
  );

  const emitBurstParticles = useCallback((count, originX, originY, speedScale = 1, shatterTarget = false) => {
    const pool = poolRef.current;
    const p = physicsRef.current;
    const cx = p.centerX + p.bobX;
    const cy = p.centerY + p.bobY;
    const sc = p.targetScale;

    for (let n = 0; n < count; n++) {
      const i = pool.cursor;
      pool.cursor = (pool.cursor + 1) % MAX_SHARDS;

      // Sample anatomical home coordinate inside target bounds for accurate reverse-time implosion
      const hx = cx + (Math.random() - 0.5) * 140 * sc;
      const hy = cy + (Math.random() - 0.5) * 260 * sc;

      pool.phx[i] = hx;
      pool.phy[i] = hy;

      if (shatterTarget) {
        pool.px[i] = hx;
        pool.py[i] = hy;
        const dx = hx - originX;
        const dy = hy - originY;
        const dist = Math.hypot(dx, dy) + 12;
        const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.9;
        const spd = (240 + Math.random() * 680) * speedScale * (140 / Math.max(80, dist));
        pool.pvx[i] = Math.cos(angle) * spd;
        pool.pvy[i] = Math.sin(angle) * spd - (140 + Math.random() * 240);
        pool.plife[i] = 6.5 + Math.random() * 4;
      } else {
        pool.px[i] = originX;
        pool.py[i] = originY;
        const angle = Math.random() * Math.PI * 2;
        const spd = (120 + Math.random() * 440) * speedScale;
        pool.pvx[i] = Math.cos(angle) * spd;
        pool.pvy[i] = Math.sin(angle) * spd - 90;
        pool.plife[i] = 0.8 + Math.random() * 1.4;
      }

      pool.prot[i] = Math.random() * Math.PI * 2;
      pool.pvrot[i] = (Math.random() - 0.5) * 14;
      pool.psize[i] = shatterTarget ? 3 + Math.random() * 6 : 2.5 + Math.random() * 4.5;
      pool.pcolor[i] = n % CONFETTI_PALETTE.length;
      pool.pactive[i] = 1;
    }
  }, []);

  const triggerReassemble = useCallback(() => {
    const p = physicsRef.current;
    if (p.reassembling) return;

    SoundEngine.playReassemble();
    p.reassembling = true;
    p.reassembleProgress = 0;
    p.shattered = false;
    p.drips.length = 0;
    p.rimFlashColor = '#00F0FF';
    p.rimFlashAlpha = 1;
    setShattered(false);
    if (onShatterStateChange) onShatterStateChange(false);

    // Reverse shockwave ripple
    p.shockwaves.push({
      x: p.centerX,
      y: p.centerY,
      r: 320,
      targetR: 12,
      color: '#00F0FF',
      alpha: 1,
      reverse: true,
    });

    const pool = poolRef.current;
    // Give any active particles cyan lock-on targets
    for (let i = 0; i < MAX_SHARDS; i++) {
      if (pool.pactive[i]) {
        pool.plife[i] = 1.2;
      }
    }

    const animObj = { progress: 0 };
    gsap.to(animObj, {
      progress: 1,
      duration: 0.72,
      ease: 'power3.inOut',
      onUpdate: () => {
        p.reassembleProgress = animObj.progress;
      },
      onComplete: () => {
        p.reassembling = false;
        p.reassembleProgress = 0;
        p.integrity = 100;
        p.angle = 0;
        p.angVel = 0;
        p.bobX = 0;
        p.bobY = 0;
        p.velX = 0;
        p.velY = 0;
        p.squashX = 1.18;
        p.squashY = 0.86;
        p.squashTargetX = 1.18;
        p.squashTargetY = 0.86;
        p.squashTimerMs = 45;
        p.shockwaves.push({
          x: p.centerX,
          y: p.centerY,
          r: 20,
          targetR: 260,
          color: '#00F0FF',
          alpha: 0.95,
          reverse: false,
        });

        const c = getSplatCanvas();
        if (c) {
          c.getContext('2d').clearRect(0, 0, c.width, c.height);
        }
        for (let i = 0; i < MAX_SHARDS; i++) {
          pool.pactive[i] = 0;
        }
        spawnCallout('REASSEMBLED!', p.centerX, p.centerY - 120, '#00F0FF', true);
        if (onReassembled) onReassembled();
      },
    });
  }, [getSplatCanvas, onReassembled, onShatterStateChange, spawnCallout]);

  useImperativeHandle(
    ref,
    () => ({
      reassemble: triggerReassemble,
      clearTargetMarks: () => {
        const c = getSplatCanvas();
        if (c) c.getContext('2d').clearRect(0, 0, c.width, c.height);
        physicsRef.current.drips.length = 0;
        physicsRef.current.integrity = 100;
        physicsRef.current.shattered = false;
        setShattered(false);
      },
    }),
    [getSplatCanvas, triggerReassemble]
  );

  // Clear paint & dents smoothly when switching targets
  useEffect(() => {
    const p = physicsRef.current;
    const c = getSplatCanvas();
    if (c) c.getContext('2d').clearRect(0, 0, c.width, c.height);
    p.drips.length = 0;
    p.integrity = 100;
    p.shattered = false;
    p.squashX = 0.88;
    p.squashY = 1.14;
    p.squashTargetX = 0.88;
    p.squashTargetY = 1.14;
    p.squashTimerMs = 50;
    setShattered(false);
    if (onShatterStateChange) onShatterStateChange(false);
  }, [selectedTarget, getSplatCanvas, onShatterStateChange]);

  const applyHitAt = useCallback(
    (canvasX, canvasY, swipeVx = 0, swipeVy = 0) => {
      const p = physicsRef.current;
      if (p.reassembling) return;

      const toolId = selectedToolRef.current;
      const targetId = selectedTargetRef.current;
      const toolMeta = TOOLS.find((t) => t.id === toolId) || TOOLS[0];
      const targetMeta = TARGETS.find((t) => t.id === targetId) || TARGETS[0];

      // If shattered and user hits with a non-confetti tool, swirl & trigger quick reassemble!
      if (p.shattered && toolId !== 'confetti') {
        triggerReassemble();
        return;
      }

      const cx = p.centerX + p.bobX;
      const cy = p.centerY + p.bobY;

      // If user clicked slightly outside the target silhouette, project hit point onto target surface
      const dx = canvasX - cx;
      const dy = canvasY - cy;
      const maxHitW = 115 * p.targetScale;
      const maxHitH = 165 * p.targetScale;
      const clampedX = Math.max(-maxHitW, Math.min(maxHitW, dx));
      const clampedY = Math.max(-maxHitH, Math.min(maxHitH, dy));

      const hitX = cx + clampedX;
      const hitY = cy + clampedY;

      // Convert hit to target's local texture coordinates (-160..160, -200..200)
      const invScale = 1 / Math.max(0.5, p.targetScale);
      const localX = clampedX * invScale;
      const localY = clampedY * invScale;

      // If already shattered & firing confetti again -> stir 10,000 swirling particles vortex!
      if (p.shattered && toolId === 'confetti') {
        SoundEngine.playConfettiCannon();
        triggerCameraShake(9);
        const pool = poolRef.current;
        for (let i = 0; i < MAX_SHARDS; i++) {
          if (pool.pactive[i]) {
            const pdx = pool.px[i] - canvasX;
            const pdy = pool.py[i] - canvasY;
            const dist = Math.hypot(pdx, pdy) + 20;
            if (dist < 320) {
              const force = (1 - dist / 320) * 650;
              pool.pvx[i] += (pdx / dist) * force - (pdy / dist) * 260;
              pool.pvy[i] += (pdy / dist) * force + (pdx / dist) * 260;
            }
          }
        }
        spawnCallout('VORTEX BOOST!', canvasX, canvasY - 20, '#00F0FF', true);
        if (onImpact) onImpact({ toolId, toolMeta, targetMeta, hitX, hitY, integrity: 0 });
        return;
      }

      // Calculate directional impact impulse & realistic angular torque
      const pushDirX =
        Math.abs(swipeVx) > 80
          ? Math.sign(swipeVx)
          : Math.abs(clampedX) > 10
            ? -Math.sign(clampedX)
            : Math.random() > 0.5
              ? 1
              : -1;
      const pushDirY = Math.abs(swipeVy) > 80 ? Math.sign(swipeVy) : -0.35;

      const forcePower =
        toolId === 'glove' ? 1.35 : toolId === 'hammer' ? 1.2 : toolId === 'confetti' ? 1.4 : 0.72;

      const torque = (clampedX * pushDirY - clampedY * pushDirX) * 0.00028 * forcePower;
      p.angVel += torque + pushDirX * 0.095 * forcePower;
      p.velX += pushDirX * (580 * forcePower + Math.min(400, Math.abs(swipeVx) * 0.5));
      p.velY += (toolId === 'hammer' ? 420 : -240) * forcePower;

      // Exact squash & stretch deformation (90ms squash hold -> elastic rebound)
      if (toolId === 'hammer') {
        p.squashTargetX = 1.42;
        p.squashTargetY = 0.58;
      } else {
        p.squashTargetX = 1.28;
        p.squashTargetY = 0.74;
      }
      p.squashX = p.squashTargetX;
      p.squashY = p.squashTargetY;
      p.squashTimerMs = 90;

      p.hitFlash = 1.0;
      p.ledPulse = 1.0;
      p.rimFlashColor = toolMeta.accent;
      p.rimFlashAlpha = 0.85;
      p.lastHitTime = performance.now();

      // Integrity reduction (never prevents hitting except Confetti Cannon full vaporize)
      const nextIntegrity =
        toolId === 'confetti' ? 0 : Math.max(5, p.integrity - toolMeta.damage);
      p.integrity = nextIntegrity;

      // Weapon-specific audio, canvas animations, splatter/dent stamps & particle bursts
      if (toolId === 'glove') {
        SoundEngine.playPunch(forcePower);
        triggerCameraShake(14);
        stampDentCracks(localX, localY, '#FF4D00');
        emitBurstParticles(95, hitX, hitY, 1.15, false);

        const fromLeft = canvasX < cx;
        p.toolEffects.push({
          type: 'glove',
          startX: fromLeft ? Math.max(40, hitX - 280) : Math.min(p.width - 40, hitX + 280),
          startY: hitY + 30,
          targetX: hitX,
          targetY: hitY,
          fromLeft,
          age: 0,
          duration: 0.34,
        });
        p.shockwaves.push({
          x: hitX,
          y: hitY,
          r: 12,
          targetR: 165,
          color: '#FF4D00',
          alpha: 0.95,
          reverse: false,
        });
      } else if (toolId === 'paintball') {
        SoundEngine.playPaintSplat();
        triggerCameraShake(6);
        const splatColor = SPLAT_COLORS[Math.floor(Math.random() * SPLAT_COLORS.length)];
        stampPaintSplatter(localX, localY, splatColor);
        emitBurstParticles(75, hitX, hitY, 0.9, false);

        p.toolEffects.push({
          type: 'paintball',
          startX: p.width * (canvasX < cx ? 0.14 : 0.86),
          startY: p.height - 40,
          targetX: hitX,
          targetY: hitY,
          color: splatColor,
          age: 0,
          duration: 0.22,
        });
        p.shockwaves.push({
          x: hitX,
          y: hitY,
          r: 10,
          targetR: 110,
          color: splatColor,
          alpha: 0.85,
          reverse: false,
        });
      } else if (toolId === 'hammer') {
        SoundEngine.playFoamHammer();
        triggerCameraShake(13);
        stampDentCracks(localX, localY, '#CCFF00');
        emitBurstParticles(110, hitX, hitY, 1.05, false);

        p.toolEffects.push({
          type: 'hammer',
          targetX: hitX,
          targetY: hitY,
          side: canvasX < cx ? -1 : 1,
          age: 0,
          duration: 0.36,
        });
        p.shockwaves.push({
          x: hitX,
          y: hitY,
          r: 14,
          targetR: 190,
          color: '#CCFF00',
          alpha: 0.95,
          reverse: false,
        });
      } else if (toolId === 'confetti') {
        SoundEngine.playConfettiCannon();
        triggerCameraShake(18);
        p.shattered = true;
        setShattered(true);
        if (onShatterStateChange) onShatterStateChange(true);

        // Blast target into 10,000 swirling particles!
        emitBurstParticles(MAX_SHARDS, hitX, hitY, 1.35, true);

        p.toolEffects.push({
          type: 'laser',
          startX: p.width * 0.5,
          startY: p.height - 24,
          targetX: hitX,
          targetY: hitY,
          age: 0,
          duration: 0.32,
        });
        p.shockwaves.push({
          x: cx,
          y: cy,
          r: 16,
          targetR: 340,
          color: '#00F0FF',
          alpha: 1,
          reverse: false,
        });
      }

      const calloutList = toolMeta.calloutWords;
      const word = calloutList[Math.floor(Math.random() * calloutList.length)];
      const result = onImpact
        ? onImpact({
            toolId,
            toolMeta,
            targetMeta,
            hitX,
            hitY,
            integrity: nextIntegrity,
          })
        : null;

      const ptsLabel = result?.pointsEarned ? `+${result.pointsEarned} ${word}` : word;
      spawnCallout(ptsLabel, hitX, hitY - 24, toolMeta.accent, toolId === 'confetti' || (result?.combo >= 5));
    },
    [
      emitBurstParticles,
      onImpact,
      onShatterStateChange,
      spawnCallout,
      stampDentCracks,
      stampPaintSplatter,
      triggerCameraShake,
      triggerReassemble,
    ]
  );

  // Main Canvas Physics & Render Loop + GSAP Observer + Draggable Tether
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = stageWrapperRef.current;
    if (!canvas || !wrapper) return undefined;

    const ctx = canvas.getContext('2d');
    const p = physicsRef.current;
    const pool = poolRef.current;

    const updateSize = () => {
      const rect = wrapper.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(380, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      p.width = w;
      p.height = h;
      p.dpr = dpr;
      p.centerX = w * 0.5;
      p.centerY = h * 0.49;
      p.targetScale = Math.min(1.15, Math.max(0.68, Math.min(w / 620, h / 480)));
    };

    updateSize();
    window.addEventListener('resize', updateSize);

    // GSAP Observer for swipe-to-smash on touch/pointer flicks
    let lastSwipeAt = 0;
    const obs = Observer.create({
      target: canvas,
      type: 'touch,pointer',
      onDrag: (self) => {
        const speed = Math.hypot(self.velocityX, self.velocityY);
        const now = performance.now();
        if (speed > 850 && now - lastSwipeAt > 180) {
          lastSwipeAt = now;
          const rect = canvas.getBoundingClientRect();
          applyHitAt(self.x - rect.left, self.y - rect.top, self.velocityX, self.velocityY);
        }
      },
    });

    // GSAP Draggable on the industrial Swing Slingshot Handle (left/right sling tester)
    let draggableInstance = null;
    if (slingKnobRef.current && slingTrackRef.current) {
      draggableInstance = Draggable.create(slingKnobRef.current, {
        type: 'x',
        bounds: slingTrackRef.current,
        inertia: false,
        onDrag: function () {
          const maxBound = this.maxX || 60;
          const ratio = maxBound ? this.x / maxBound : 0;
          p.bobX = ratio * 150;
          p.angle = ratio * 0.36;
          p.angVel = 0;
          p.velX = 0;
        },
        onRelease: function () {
          const releaseOffset = this.x;
          gsap.to(slingKnobRef.current, {
            x: 0,
            duration: 0.45,
            ease: 'elastic.out(1.2, 0.4)',
          });
          if (Math.abs(releaseOffset) > 10) {
            SoundEngine.playPunch(1.1);
            p.velX = -releaseOffset * 26;
            p.angVel = -releaseOffset * 0.05;
            spawnCallout('SLING RELEASE!', p.centerX, p.centerY - 80, '#CCFF00', false);
          }
        },
      })[0];
    }

    let rafId = null;
    let lastTs = performance.now();

    const renderFrame = (now) => {
      rafId = window.requestAnimationFrame(renderFrame);
      const dt = Math.min(0.033, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;
      const timeSec = now / 1000;

      // 1. Update Spring-Pendulum Physics
      const springK = 38;
      const springDamp = 0.89;
      p.velX += -p.bobX * springK * dt;
      p.velY += -p.bobY * springK * 1.45 * dt;
      p.velX *= Math.pow(springDamp, dt * 60);
      p.velY *= Math.pow(springDamp, dt * 60);
      p.bobX += p.velX * dt;
      p.bobY += p.velY * dt;

      const rotSpringK = 30;
      const rotDamp = 0.9;
      p.angVel += -p.angle * rotSpringK * dt;
      p.angVel *= Math.pow(rotDamp, dt * 60);
      p.angle += p.angVel * dt;

      // 2. Squash & Stretch 90ms impact hold -> elastic rebound
      if (p.squashTimerMs > 0) {
        p.squashTimerMs -= dt * 1000;
        p.squashX = p.squashTargetX;
        p.squashY = p.squashTargetY;
      } else {
        p.squashX += (1 - p.squashX) * Math.min(1, dt * 15);
        p.squashY += (1 - p.squashY) * Math.min(1, dt * 15);
      }

      p.hitFlash = Math.max(0, p.hitFlash - dt * 3.8);
      p.ledPulse = Math.max(0, p.ledPulse - dt * 1.6);
      p.rimFlashAlpha = Math.max(0, p.rimFlashAlpha - dt * 2.8);

      // 3. Update Dripping Paint Layer
      if (p.drips.length > 0 && !p.shattered && !p.reassembling) {
        const sc = getSplatCanvas();
        if (sc) {
          const sctx = sc.getContext('2d');
          for (let i = p.drips.length - 1; i >= 0; i--) {
            const d = p.drips[i];
            d.y += d.speed * dt;
            d.life -= dt;
            d.radius = Math.max(0.8, d.radius - dt * 0.25);

            sctx.fillStyle = d.color;
            sctx.beginPath();
            sctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
            sctx.fill();

            if (d.life <= 0 || d.y > 380) {
              p.drips.splice(i, 1);
            }
          }
        }
      }

      // 4. Begin Drawing Stage
      ctx.save();
      ctx.scale(p.dpr, p.dpr);
      ctx.clearRect(0, 0, p.width, p.height);

      // Studio Ambient Rim Light + Floor Grid
      const rimGrad = ctx.createRadialGradient(
        p.centerX,
        p.centerY * 0.85,
        20,
        p.centerX,
        p.centerY * 0.9,
        Math.max(p.width, p.height) * 0.6
      );
      rimGrad.addColorStop(
        0,
        p.rimFlashAlpha > 0.05
          ? `${p.rimFlashColor}${Math.round(p.rimFlashAlpha * 38)
              .toString(16)
              .padStart(2, '0')}`
          : 'rgba(204, 255, 0, 0.07)'
      );
      rimGrad.addColorStop(0.55, 'rgba(0, 240, 255, 0.03)');
      rimGrad.addColorStop(1, 'rgba(7, 7, 9, 0)');
      ctx.fillStyle = rimGrad;
      ctx.fillRect(0, 0, p.width, p.height);

      // Perspective Lab Floor
      const floorY = p.height * 0.83;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo(p.centerX + i * 56, floorY);
        ctx.lineTo(p.centerX + i * 135, p.height);
        ctx.stroke();
      }
      for (let r = 0; r < 4; r++) {
        const yLine = floorY + r * ((p.height - floorY) / 4);
        ctx.beginPath();
        ctx.moveTo(0, yLine);
        ctx.lineTo(p.width, yLine);
        ctx.stroke();
      }
      ctx.restore();

      const targetX = p.centerX + p.bobX;
      const targetY = p.centerY + p.bobY;

      // Dynamic Elliptical Floor Shadow (reacts to target swing & bounce)
      if (!p.shattered) {
        const shadowScale = Math.max(0.5, 1 - Math.abs(p.bobY) * 0.002) * p.targetScale;
        ctx.save();
        ctx.translate(targetX, floorY + 12);
        ctx.scale(shadowScale * p.squashX, 0.22);
        const sGrad = ctx.createRadialGradient(0, 0, 8, 0, 0, 120);
        sGrad.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
        sGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = sGrad;
        ctx.beginPath();
        ctx.arc(0, 0, 120, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Overhead Industrial Steel Spring Mount
      const mountX = p.centerX;
      const mountTopY = 12;
      const hookLocalY = -146 * p.targetScale;
      const hookWorldX = targetX - Math.sin(p.angle) * hookLocalY;
      const hookWorldY = targetY + Math.cos(p.angle) * hookLocalY;

      // Gantry ceiling bracket
      ctx.save();
      ctx.fillStyle = '#191C24';
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(mountX - 54, 0, 108, 20, [0, 0, 8, 8]);
      ctx.fill();
      ctx.stroke();

      // Dynamic Coiled Steel Spring from Ceiling Mount to Target Hook
      const coils = 11;
      ctx.beginPath();
      ctx.moveTo(mountX, mountTopY + 8);
      for (let i = 1; i <= coils; i++) {
        const t = i / (coils + 1);
        const sx = mountX + (hookWorldX - mountX) * t;
        const sy = mountTopY + 8 + (hookWorldY - (mountTopY + 8)) * t;
        const side = i % 2 === 0 ? 1 : -1;
        ctx.lineTo(sx + side * 14, sy);
      }
      ctx.lineTo(hookWorldX, hookWorldY);
      ctx.strokeStyle = p.reassembling ? '#00F0FF' : '#8E929F';
      ctx.lineWidth = 3.5;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Swivel Bolt
      ctx.beginPath();
      ctx.arc(hookWorldX, hookWorldY, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#CCFF00';
      ctx.fill();
      ctx.restore();

      // 5. Render Hanging Target (or Ghost Wireframe while Shattered)
      ctx.save();
      ctx.translate(targetX, targetY);
      ctx.rotate(p.angle);
      ctx.scale(p.targetScale * p.squashX, p.targetScale * p.squashY);

      if (p.shattered) {
        // Glowing ghost outline after Confetti Cannon vaporization
        ctx.save();
        ctx.setLineDash([7, 7]);
        traceTargetClipPath(ctx, selectedTargetRef.current);
        ctx.strokeStyle = `rgba(0, 240, 255, ${0.42 + Math.sin(timeSec * 6) * 0.22})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      } else {
        drawTargetBody(ctx, selectedTargetRef.current, {
          time: timeSec,
          wobble: p.angle + p.bobX * 0.003,
          hitFlash: p.hitFlash,
          integrity: p.integrity,
          customization: customizationRef.current,
          ledPulse: p.ledPulse,
        });

        // Composite Persistent Paintball & Dent Layer masked inside target bounds
        const sc = getSplatCanvas();
        if (sc) {
          ctx.save();
          traceTargetClipPath(ctx, selectedTargetRef.current);
          ctx.clip();
          if (p.reassembling) {
            ctx.globalAlpha = Math.max(0, 1 - p.reassembleProgress * 1.3);
          }
          ctx.drawImage(sc, -160, -200);
          ctx.restore();
        }
      }
      ctx.restore();

      // 6. Render Active Tool Attack Visuals (Glove Punch, Paintball Streak, Foam Hammer Slam, Laser)
      for (let i = p.toolEffects.length - 1; i >= 0; i--) {
        const fx = p.toolEffects[i];
        fx.age += dt;
        const t = Math.min(1, fx.age / fx.duration);

        if (fx.type === 'glove') {
          const punchT = t < 0.35 ? t / 0.35 : 1 - (t - 0.35) / 0.65;
          const easeT = Math.sin((punchT * Math.PI) / 2);
          const gx = fx.startX + (fx.targetX - fx.startX) * easeT;
          const gy = fx.startY + (fx.targetY - fx.startY) * easeT;

          // Zigzag spring rod
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(fx.startX, fx.startY);
          const steps = 8;
          for (let s = 1; s < steps; s++) {
            const st = s / steps;
            const zx = fx.startX + (gx - fx.startX) * st;
            const zy = fx.startY + (gy - fx.startY) * st + (s % 2 === 0 ? -12 : 12);
            ctx.lineTo(zx, zy);
          }
          ctx.lineTo(gx, gy);
          ctx.strokeStyle = '#8E929F';
          ctx.lineWidth = 4;
          ctx.stroke();

          // Giant Boxing Glove
          ctx.translate(gx, gy);
          if (!fx.fromLeft) ctx.scale(-1, 1);
          ctx.fillStyle = '#FF4D00';
          ctx.strokeStyle = '#070709';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.roundRect(-24, -22, 52, 44, 18);
          ctx.fill();
          ctx.stroke();
          // Thumb + white highlight
          ctx.beginPath();
          ctx.roundRect(-8, -28, 22, 16, 8);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.35)';
          ctx.beginPath();
          ctx.ellipse(6, -8, 12, 6, 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (fx.type === 'paintball') {
          const bx = fx.startX + (fx.targetX - fx.startX) * t;
          const by = fx.startY + (fx.targetY - fx.startY) * t;
          ctx.save();
          ctx.strokeStyle = fx.color;
          ctx.lineWidth = 6 * (1 - t * 0.5);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(fx.startX + (fx.targetX - fx.startX) * Math.max(0, t - 0.3), fx.startY + (fx.targetY - fx.startY) * Math.max(0, t - 0.3));
          ctx.lineTo(bx, by);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(bx, by, 9 * (1 - t * 0.4), 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.restore();
        } else if (fx.type === 'hammer') {
          const swingT = t < 0.32 ? t / 0.32 : Math.max(0, 1 - (t - 0.32) / 0.68);
          const angle = fx.side * (1.2 - swingT * 1.35);
          ctx.save();
          ctx.translate(fx.targetX, fx.targetY);
          ctx.rotate(angle);
          // Handle
          ctx.fillStyle = '#F4F4F6';
          ctx.strokeStyle = '#070709';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(-6, -12, 12, 92, 5);
          ctx.fill();
          ctx.stroke();
          // Oversized Squeaky Lime Mallet Head
          ctx.fillStyle = '#CCFF00';
          ctx.beginPath();
          ctx.roundRect(-36, -54, 72, 44, 14);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#070709';
          ctx.fillRect(-26, -36, 52, 8);
          ctx.restore();
        } else if (fx.type === 'laser') {
          ctx.save();
          ctx.globalAlpha = 1 - t;
          const beamW = 26 * (1 - t * 0.7);
          ctx.strokeStyle = '#00F0FF';
          ctx.lineWidth = beamW;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(fx.startX, fx.startY);
          ctx.lineTo(fx.targetX, fx.targetY);
          ctx.stroke();

          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = beamW * 0.35;
          ctx.beginPath();
          ctx.moveTo(fx.startX, fx.startY);
          ctx.lineTo(fx.targetX, fx.targetY);
          ctx.stroke();
          ctx.restore();
        }

        if (fx.age >= fx.duration) {
          p.toolEffects.splice(i, 1);
        }
      }

      // 7. Render Shockwaves
      for (let i = p.shockwaves.length - 1; i >= 0; i--) {
        const sw = p.shockwaves[i];
        sw.r += (sw.targetR - sw.r) * Math.min(1, dt * 11);
        sw.alpha -= dt * (sw.reverse ? 1.45 : 2.3);
        if (sw.alpha <= 0.02) {
          p.shockwaves.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, sw.alpha);
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, Math.max(2, sw.r), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 8. Update & Render up to 10,000 Swirling Particles / Reverse-Time Implosion
      const gravity = 520;
      const rewinding = p.reassembling;
      for (let i = 0; i < MAX_SHARDS; i++) {
        if (!pool.pactive[i]) continue;

        if (rewinding) {
          // Dramatic reverse-gravity implosion back into exact home position
          const pull = 0.08 + p.reassembleProgress * 0.24;
          pool.px[i] += (pool.phx[i] - pool.px[i]) * pull;
          pool.py[i] += (pool.phy[i] - pool.py[i]) * pull;
          pool.prot[i] *= 0.85;
        } else {
          pool.plife[i] -= dt;
          if (pool.plife[i] <= 0) {
            pool.pactive[i] = 0;
            continue;
          }

          // Curl swirl air resistance for confetti-like float
          const swirlX = Math.sin(pool.py[i] * 0.02 + timeSec * 4 + i * 0.01) * 140;
          const swirlY = Math.cos(pool.px[i] * 0.02 - timeSec * 3.5) * 65;

          pool.pvx[i] = pool.pvx[i] * 0.982 + swirlX * dt;
          pool.pvy[i] = pool.pvy[i] * 0.982 + (gravity * 0.42 + swirlY) * dt;

          pool.px[i] += pool.pvx[i] * dt;
          pool.py[i] += pool.pvy[i] * dt;
          pool.prot[i] += pool.pvrot[i] * dt;

          // Floor bounce for extra arcade chaos
          if (pool.py[i] > floorY + 14) {
            pool.py[i] = floorY + 14;
            pool.pvy[i] *= -0.45;
            pool.pvx[i] *= 0.84;
          }
        }

        const sz = pool.psize[i];
        ctx.fillStyle = rewinding && i % 3 === 0 ? '#00F0FF' : CONFETTI_PALETTE[pool.pcolor[i]];

        // First 1400 active ribbons render rotated; remainder render fast crisp shards for steady 60fps
        if (i < 1400) {
          ctx.save();
          ctx.translate(pool.px[i], pool.py[i]);
          ctx.rotate(pool.prot[i]);
          ctx.fillRect(-sz * 0.5, -sz * 0.3, sz, sz * 0.6);
          ctx.restore();
        } else {
          ctx.fillRect(pool.px[i], pool.py[i], sz * 0.72, sz * 0.72);
        }
      }

      ctx.restore();
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateSize);
      if (obs) obs.kill();
      if (draggableInstance) draggableInstance.kill();
    };
  }, [applyHitAt, getSplatCanvas, spawnCallout]);

  const handleStageClick = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    applyHitAt(e.clientX - rect.left, e.clientY - rect.top, 0, 0);
  };

  return (
    <div
      ref={stageWrapperRef}
      data-arena-stage="true"
      className="relative h-full w-full flex-1 select-none overflow-hidden"
    >
      <div ref={shakeContainerRef} className="relative h-full w-full">
        <canvas
          ref={canvasRef}
          onClick={handleStageClick}
          className="block h-full w-full touch-pan-y"
        />
        <div
          ref={calloutLayerRef}
          className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
        />
      </div>

      {/* Shattered Reassemble Prompt */}
      {shattered && (
        <div className="pointer-events-none absolute inset-x-0 top-[18%] z-20 flex justify-center px-4">
          <div className="glass-hud animate-bounce rounded-xl border border-[#00F0FF]/50 px-4 py-2 text-center shadow-[0_0_25px_rgba(0,240,255,0.28)]">
            <span className="telemetry-badge text-xs text-[#00F0FF]">
              TARGET VAPORIZED INTO 10,000 PARTICLES — PRESS [R] OR CLICK TO REASSEMBLE
            </span>
          </div>
        </div>
      )}

      {/* Draggable Spring-Tension Sling Handle */}
      <div className="absolute bottom-3 left-3 z-20 hidden items-center gap-2.5 rounded-xl border border-white/10 bg-[#070709]/80 px-3 py-2 backdrop-blur-md md:flex">
        <span className="telemetry-badge text-[10px] text-[#8E929F]">DRAG SLING</span>
        <div
          ref={slingTrackRef}
          className="relative flex h-6 w-28 items-center rounded-full border border-white/10 bg-[#111216] px-1"
        >
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-2 w-0.5 -translate-x-1/2 -translate-y-1/2 bg-white/25" />
          <div
            ref={slingKnobRef}
            data-magnetic="true"
            title="Drag & release to fling the target on its spring mount"
            className="h-4 w-6 rounded-full bg-[#CCFF00] shadow-[0_0_12px_rgba(204,255,0,0.6)]"
          />
        </div>
      </div>
    </div>
  );
});

export default SmashArenaCanvas;

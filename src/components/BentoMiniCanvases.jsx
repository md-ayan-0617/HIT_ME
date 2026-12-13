import React, { useEffect, useRef } from 'react';
import SoundEngine from './SoundEngine';

// Card 01: Interactive Spring-Return Ragdoll Physics Mini-Canvas
export function PhysicsMiniCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const state = { angle: 0.28, vel: 0, hoverX: -999, hoverY: -999 };
    let rafId = null;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(200, Math.floor(rect.width)) * dpr;
      canvas.height = Math.max(120, Math.floor(rect.height)) * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const poke = (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const dir = x < rect.width * 0.5 ? 1 : -1;
      state.vel += dir * 0.24;
    };

    canvas.addEventListener('pointerenter', poke);
    canvas.addEventListener('pointerdown', poke);

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      const w = canvas.clientWidth || 300;
      const h = canvas.clientHeight || 160;
      ctx.clearRect(0, 0, w, h);

      // Spring pendulum math
      state.vel += -state.angle * 0.085;
      state.vel *= 0.965;
      state.angle += state.vel;

      const anchorX = w * 0.5;
      const anchorY = 14;
      const len = h * 0.54;
      const bobX = anchorX + Math.sin(state.angle) * len;
      const bobY = anchorY + Math.cos(state.angle) * len;

      // Grid lines
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.lineWidth = 1;
      for (let x = 24; x < w; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }

      // Helical spring line
      ctx.beginPath();
      ctx.moveTo(anchorX, anchorY);
      for (let i = 1; i <= 7; i++) {
        const t = i / 8;
        const sx = anchorX + (bobX - anchorX) * t + (i % 2 === 0 ? 7 : -7);
        const sy = anchorY + (bobY - anchorY) * t;
        ctx.lineTo(sx, sy);
      }
      ctx.lineTo(bobX, bobY);
      ctx.strokeStyle = '#8E929F';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Velocity arc
      ctx.beginPath();
      ctx.arc(anchorX, anchorY, len, Math.PI * 0.32, Math.PI * 0.68);
      ctx.strokeStyle = 'rgba(204, 255, 0, 0.25)';
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Bob
      ctx.save();
      ctx.translate(bobX, bobY);
      ctx.rotate(-state.angle);
      ctx.fillStyle = '#CCFF00';
      ctx.beginPath();
      ctx.roundRect(-18, -18, 36, 36, 10);
      ctx.fill();
      ctx.fillStyle = '#070709';
      ctx.fillRect(-10, -4, 7, 5);
      ctx.fillRect(3, -4, 7, 5);
      ctx.restore();

      // Telemetry readout
      ctx.fillStyle = '#8E929F';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillText(`θ:${(state.angle * 57.3).toFixed(1)}°`, 12, h - 12);
    };
    tick();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerenter', poke);
      canvas.removeEventListener('pointerdown', poke);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      title="Hover or click to impulse spring pendulum"
      className="h-40 w-full rounded-xl border border-white/10 bg-[#070709]"
    />
  );
}

// Card 02: WebGL-style Particle Shatter Mini-Canvas
export function ShatterMiniCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const pts = [];
    const cols = 16;
    const rows = 8;
    const mouse = { x: -999, y: -999 };
    let rafId = null;

    const initPts = (w, h) => {
      pts.length = 0;
      const startX = w * 0.2;
      const spanX = w * 0.6;
      const startY = h * 0.24;
      const spanY = h * 0.52;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const hx = startX + (c / (cols - 1)) * spanX;
          const hy = startY + (r / (rows - 1)) * spanY;
          pts.push({ hx, hy, x: hx, y: hy, vx: 0, vy: 0 });
        }
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(200, Math.floor(rect.width));
      const h = Math.max(120, Math.floor(rect.height));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initPts(w, h);
    };
    resize();
    window.addEventListener('resize', resize);

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    const onBurst = () => {
      pts.forEach((pt) => {
        pt.vx += (Math.random() - 0.5) * 18;
        pt.vy += (Math.random() - 0.5) * 18;
      });
    };
    const onLeave = () => {
      mouse.x = -999;
      mouse.y = -999;
    };

    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onBurst);
    canvas.addEventListener('pointerleave', onLeave);

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      const w = canvas.clientWidth || 300;
      const h = canvas.clientHeight || 160;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < pts.length; i++) {
        const pt = pts[i];
        pt.vx += (pt.hx - pt.x) * 0.08;
        pt.vy += (pt.hy - pt.y) * 0.08;

        const dx = pt.x - mouse.x;
        const dy = pt.y - mouse.y;
        const d = Math.hypot(dx, dy);
        if (d < 56 && d > 0.1) {
          const push = (1 - d / 56) * 4.2;
          pt.vx += (dx / d) * push;
          pt.vy += (dy / d) * push;
        }

        pt.vx *= 0.84;
        pt.vy *= 0.84;
        pt.x += pt.vx;
        pt.y += pt.vy;

        const spd = Math.hypot(pt.vx, pt.vy);
        ctx.fillStyle =
          spd > 2.2 ? '#FF4D00' : spd > 0.7 ? '#00F0FF' : '#CCFF00';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, spd > 1.2 ? 3 : 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#8E929F';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillText('HOVER / CLICK TO SCATTER', 12, h - 12);
    };
    tick();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onBurst);
      canvas.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      title="Hover or click to scatter particle matrix"
      className="h-40 w-full rounded-xl border border-white/10 bg-[#070709]"
    />
  );
}

// Card 03: Zero-Latency Synth Audio Oscilloscope Mini-Canvas
export function SynthMiniCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let amp = 0.25;
    let freq = 220;
    let rafId = null;

    const unsub = SoundEngine.onSynthEvent((evt) => {
      amp = 1.0;
      freq = evt.freq || 320;
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(200, Math.floor(rect.width)) * dpr;
      canvas.height = Math.max(120, Math.floor(rect.height)) * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const onPulse = () => {
      amp = 1.0;
      freq = 520;
      SoundEngine.playComboChime(5);
    };
    canvas.addEventListener('pointerdown', onPulse);

    const tick = (now) => {
      rafId = window.requestAnimationFrame(tick);
      const w = canvas.clientWidth || 300;
      const h = canvas.clientHeight || 160;
      const t = now / 1000;
      amp = Math.max(0.2, amp * 0.94);

      ctx.clearRect(0, 0, w, h);

      // Center baseline
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.5);
      ctx.lineTo(w, h * 0.5);
      ctx.stroke();

      // Dual neon wave trace
      const drawWave = (color, mult, phaseOffset) => {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 4) {
          const norm = x / w;
          const env = Math.sin(norm * Math.PI);
          const y =
            h * 0.5 +
            Math.sin(norm * (8 + (freq % 9)) + t * 8 + phaseOffset) *
              (h * 0.32 * amp * env * mult);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      };

      drawWave('#00F0FF', 0.65, 1.4);
      drawWave('#CCFF00', 1.0, 0);

      ctx.fillStyle = '#8E929F';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillText('CLICK TO PING SYNTH OSC', 12, h - 12);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      unsub();
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', onPulse);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      title="Click to trigger procedural Web Audio synth chime"
      className="h-40 w-full rounded-xl border border-white/10 bg-[#070709]"
    />
  );
}

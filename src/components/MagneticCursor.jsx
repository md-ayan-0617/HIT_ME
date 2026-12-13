import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { useLab } from '../context/LabContext';

export default function MagneticCursor() {
  const { selectedTool } = useLab();
  const { pathname } = useLocation();
  const [enabled, setEnabled] = useState(false);
  const [cursorState, setCursorState] = useState('default'); // 'default' | 'link' | 'arena'
  const [isPressed, setIsPressed] = useState(false);
  const [visible, setVisible] = useState(false);

  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const prismRef = useRef(null);
  const burstContainerRef = useRef(null);

  const mouseRef = useRef({ x: -100, y: -100, prevX: -100, prevY: -100 });
  const ringPosRef = useRef({ x: -100, y: -100 });
  const magneticTargetRef = useRef(null);
  const cursorStateRef = useRef('default');
  const selectedToolRef = useRef(selectedTool);
  const visibleRef = useRef(false);

  useEffect(() => {
    selectedToolRef.current = selectedTool;
  }, [selectedTool]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px) and (pointer: fine)');
    const update = () => setEnabled(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    gsap.set([dot, ring], { xPercent: -50, yPercent: -50 });

    const setDotX = gsap.quickTo(dot, 'x', { duration: 0.02, ease: 'none' });
    const setDotY = gsap.quickTo(dot, 'y', { duration: 0.02, ease: 'none' });
    const setRing = gsap.quickSetter(ring, 'css');

    let rafId = null;
    let rotAngle = 0;

    const spawnClickBurst = (cx, cy) => {
      const container = burstContainerRef.current;
      if (!container) return;

      const wrapper = document.createElement('div');
      wrapper.style.position = 'fixed';
      wrapper.style.left = `${cx}px`;
      wrapper.style.top = `${cy}px`;
      wrapper.style.width = '120px';
      wrapper.style.height = '120px';
      wrapper.style.transform = 'translate(-50%, -50%)';
      wrapper.style.pointerEvents = 'none';
      wrapper.style.zIndex = '9998';

      const colorMap = {
        glove: '#FF4D00',
        paintball: '#00F0FF',
        hammer: '#CCFF00',
        confetti: '#FF00AA',
      };
      const ringColor =
        cursorStateRef.current === 'arena'
          ? colorMap[selectedToolRef.current] || '#CCFF00'
          : '#CCFF00';

      wrapper.innerHTML = `
        <svg viewBox="0 0 120 120" width="120" height="120" style="overflow:visible;">
          <circle cx="60" cy="60" r="14" fill="none" stroke="${ringColor}" stroke-width="2" class="burst-ring" />
        </svg>
      `;
      const ringEl = wrapper.querySelector('.burst-ring');
      container.appendChild(wrapper);

      gsap.fromTo(
        ringEl,
        { attr: { r: 10 }, opacity: 0.95, strokeWidth: 2.5 },
        {
          attr: { r: 58 },
          opacity: 0,
          strokeWidth: 0.5,
          duration: 0.42,
          ease: 'power3.out',
        }
      );

      // 12 radial spark particles
      const palette = ['#CCFF00', '#00F0FF', '#FF4D00', '#F4F4F6'];
      for (let i = 0; i < 12; i++) {
        const spark = document.createElement('span');
        const angle = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.25;
        const dist = 34 + Math.random() * 28;
        spark.style.position = 'absolute';
        spark.style.left = '60px';
        spark.style.top = '60px';
        spark.style.width = '4px';
        spark.style.height = '4px';
        spark.style.borderRadius = '999px';
        spark.style.backgroundColor = palette[i % palette.length];
        spark.style.boxShadow = `0 0 6px ${palette[i % palette.length]}`;
        wrapper.appendChild(spark);

        gsap.fromTo(
          spark,
          { x: -2, y: -2, scale: 1.2, opacity: 1 },
          {
            x: Math.cos(angle) * dist - 2,
            y: Math.sin(angle) * dist - 2,
            scale: 0,
            opacity: 0,
            duration: 0.36 + Math.random() * 0.14,
            ease: 'power2.out',
          }
        );
      }

      window.setTimeout(() => {
        wrapper.remove();
      }, 550);
    };

    const resolveTargetContext = (el) => {
      if (!el || typeof el.closest !== 'function') {
        magneticTargetRef.current = null;
        return 'default';
      }
      const interactive = el.closest('a, button, [role="button"], [data-magnetic="true"]');
      if (interactive) {
        magneticTargetRef.current = interactive;
        return 'link';
      }
      magneticTargetRef.current = null;
      const arenaStage = el.closest('[data-arena-stage="true"]');
      if (arenaStage) {
        return 'arena';
      }
      return 'default';
    };

    const onMouseMove = (e) => {
      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      setDotX(e.clientX);
      setDotY(e.clientY);

      const nextState = resolveTargetContext(e.target);
      if (nextState !== cursorStateRef.current) {
        cursorStateRef.current = nextState;
        setCursorState(nextState);
      }
    };

    const onMouseDown = (e) => {
      setIsPressed(true);
      spawnClickBurst(e.clientX, e.clientY);
    };

    const onMouseUp = () => {
      setIsPressed(false);
    };

    const onMouseLeave = () => {
      visibleRef.current = false;
      setVisible(false);
    };

    const syncUnderCursor = () => {
      if (!visibleRef.current) return;
      const el = document.elementFromPoint(mouseRef.current.x, mouseRef.current.y);
      const nextState = resolveTargetContext(el);
      if (nextState !== cursorStateRef.current) {
        cursorStateRef.current = nextState;
        setCursorState(nextState);
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('scroll', syncUnderCursor, { passive: true });
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    document.addEventListener('mouseleave', onMouseLeave);

    const tick = () => {
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      let targetX = mx;
      let targetY = my;

      // Magnetic attraction toward hovered button/link center (strength: 0.35)
      if (cursorStateRef.current === 'link' && magneticTargetRef.current) {
        const rect = magneticTargetRef.current.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          targetX = mx + (cx - mx) * 0.35;
          targetY = my + (cy - my) * 0.35;
        }
      }

      // Spring-damped inertia lerp: 0.14
      const rx = ringPosRef.current.x + (targetX - ringPosRef.current.x) * 0.14;
      const ry = ringPosRef.current.y + (targetY - ringPosRef.current.y) * 0.14;

      const dx = targetX - ringPosRef.current.x;
      const dy = targetY - ringPosRef.current.y;
      ringPosRef.current.x = rx;
      ringPosRef.current.y = ry;

      const speed = Math.hypot(dx, dy);
      const isArena = cursorStateRef.current === 'arena';
      const isLink = cursorStateRef.current === 'link';

      // Velocity-based liquid mercury stretching
      let scaleX = 1;
      let scaleY = 1;
      let angleDeg = 0;

      if (!isLink && speed > 1.2) {
        const stretch = Math.min(speed * 0.016, 0.45);
        scaleX = 1 + stretch;
        scaleY = Math.max(0.62, 1 - stretch * 0.45);
        angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      }

      if (isArena && selectedToolRef.current === 'confetti' && prismRef.current) {
        rotAngle = (rotAngle + 2.4) % 360;
        prismRef.current.style.transform = `rotate(${rotAngle}deg)`;
      }

      setRing({
        x: rx,
        y: ry,
        rotation: angleDeg,
        scaleX,
        scaleY,
      });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', syncUnderCursor);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [enabled]);

  useEffect(() => {
    cursorStateRef.current = 'default';
    magneticTargetRef.current = null;
    setCursorState('default');
  }, [pathname]);

  if (!enabled) return null;

  const isArena = cursorState === 'arena';
  const isLink = cursorState === 'link';

  const outerSize = isLink
    ? 68
    : isArena && selectedTool === 'hammer'
      ? 84
      : isArena
        ? 64
        : 48;

  const paintTighten = isArena && selectedTool === 'paintball' && isPressed ? 0.72 : 1;

  return (
    <>
      <div ref={burstContainerRef} className="pointer-events-none fixed inset-0 z-[9998]" />

      {/* Inner Precision Dot (8px #CCFF00) */}
      <div
        ref={dotRef}
        className="pointer-events-none fixed left-0 top-0 z-[9999] rounded-full transition-opacity duration-150"
        style={{
          width: '8px',
          height: '8px',
          backgroundColor:
            isArena && selectedTool === 'glove'
              ? '#FF4D00'
              : isArena && selectedTool === 'paintball'
                ? '#00F0FF'
                : '#CCFF00',
          boxShadow: '0 0 10px rgba(204, 255, 0, 0.85)',
          opacity: visible ? 1 : 0,
        }}
      />

      {/* Outer Kinetic Reticle */}
      <div
        ref={ringRef}
        className="pointer-events-none fixed left-0 top-0 z-[9997] flex items-center justify-center transition-[width,height,opacity] duration-150"
        style={{
          width: `${outerSize}px`,
          height: `${outerSize}px`,
          opacity: visible ? 1 : 0,
        }}
      >
        {isLink && (
          <div className="flex h-full w-full items-center justify-center rounded-full border-[1.5px] border-[#CCFF00] bg-[#CCFF00]/10 shadow-[0_0_24px_rgba(204,255,0,0.3)] backdrop-blur-[2px]">
            <span className="font-mono-lab text-[10px] font-bold tracking-[0.18em] text-[#CCFF00]">
              CLICK
            </span>
          </div>
        )}

        {!isLink && !isArena && (
          <div className="h-full w-full rounded-full border-[1.5px] border-[#F4F4F6]/65 shadow-[0_0_16px_rgba(204,255,0,0.16)]" />
        )}

        {/* Arena Context-Aware Weapon Morphing SVGs */}
        {isArena && selectedTool === 'glove' && (
          <svg viewBox="0 0 72 72" className="h-full w-full drop-shadow-[0_0_12px_rgba(255,77,0,0.75)]">
            <path
              d="M 10 36 A 26 26 0 0 1 62 36"
              fill="none"
              stroke="#FF4D00"
              strokeWidth="2"
              strokeDasharray="6 4"
            />
            <circle cx="36" cy="36" r="21" fill="rgba(255,77,0,0.08)" stroke="#FF4D00" strokeWidth="1.5" />
            {/* Stylized Power Fist */}
            <path
              d="M27 38v-9c0-2 1.8-3.5 3.5-3.5 1.5 0 2.5 1 2.5 2.5v-1.5c0-1.5 1.5-2.5 3-2.5s3 1 3 2.5v.5c0-1.3 1.3-2.2 2.7-2.2 1.4 0 2.5 1 2.5 2.4v7.8c0 4.5-3.4 8-8.2 8-4.5 0-9-2.8-9-6z"
              fill="#FF4D00"
              fillOpacity="0.88"
              stroke="#F4F4F6"
              strokeWidth="1.4"
            />
          </svg>
        )}

        {isArena && selectedTool === 'paintball' && (
          <svg
            viewBox="0 0 72 72"
            className="h-full w-full transition-transform duration-75 drop-shadow-[0_0_12px_rgba(0,240,255,0.85)]"
            style={{ transform: `scale(${paintTighten})` }}
          >
            <circle cx="36" cy="36" r="24" fill="none" stroke="#00F0FF" strokeWidth="1.5" strokeDasharray="10 6" />
            <line x1="36" y1="6" x2="36" y2="18" stroke="#00F0FF" strokeWidth="1.8" />
            <line x1="36" y1="54" x2="36" y2="66" stroke="#00F0FF" strokeWidth="1.8" />
            <line x1="6" y1="36" x2="18" y2="36" stroke="#00F0FF" strokeWidth="1.8" />
            <line x1="54" y1="36" x2="66" y2="36" stroke="#00F0FF" strokeWidth="1.8" />
            {/* Triple-dot sniper crosshair */}
            <circle cx="36" cy="24" r="2.8" fill="#00F0FF" />
            <circle cx="25" cy="43" r="2.8" fill="#CCFF00" />
            <circle cx="47" cy="43" r="2.8" fill="#FF00AA" />
          </svg>
        )}

        {isArena && selectedTool === 'hammer' && (
          <svg viewBox="0 0 88 88" className="h-full w-full drop-shadow-[0_0_16px_rgba(204,255,0,0.75)]">
            <circle
              cx="44"
              cy="44"
              r="38"
              fill="rgba(204,255,0,0.08)"
              stroke="#CCFF00"
              strokeWidth="1.8"
              strokeDasharray="12 5"
            />
            <circle cx="44" cy="44" r="28" fill="none" stroke="#CCFF00" strokeOpacity="0.45" strokeWidth="1.2" />
            {/* Hammer Icon */}
            <rect x="28" y="25" width="32" height="14" rx="4" fill="#CCFF00" stroke="#070709" strokeWidth="1.5" />
            <rect x="41" y="39" width="6" height="22" rx="2.5" fill="#F4F4F6" />
          </svg>
        )}

        {isArena && selectedTool === 'confetti' && (
          <div ref={prismRef} className="h-full w-full">
            <svg viewBox="0 0 72 72" className="h-full w-full drop-shadow-[0_0_14px_rgba(255,0,170,0.8)]">
              <polygon
                points="36,8 61,52 11,52"
                fill="rgba(255,0,170,0.08)"
                stroke="#00F0FF"
                strokeWidth="1.8"
              />
              <polygon
                points="36,15 54,48 18,48"
                fill="none"
                stroke="#CCFF00"
                strokeWidth="1.4"
                strokeOpacity="0.9"
              />
              <polygon
                points="36,22 47,44 25,44"
                fill="none"
                stroke="#FF4D00"
                strokeWidth="1.2"
              />
            </svg>
          </div>
        )}
      </div>
    </>
  );
}

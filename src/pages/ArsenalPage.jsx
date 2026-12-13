import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SectionCrosshairs from '../components/SectionCrosshairs';
import SoundEngine from '../components/SoundEngine';
import { drawTargetBody } from '../components/targetRenderer';
import {
  EYEWEAR_OPTIONS,
  HEADGEAR_OPTIONS,
  STICKER_OPTIONS,
  TARGETS,
  TOOLS,
} from '../data/labData';
import { useLab } from '../context/LabContext';

gsap.registerPlugin(ScrollTrigger);

function ToolArtwork({ toolId, accent }) {
  if (toolId === 'glove') {
    return (
      <svg viewBox="0 0 160 100" className="h-24 w-full">
        <polyline
          points="14,50 28,34 40,66 52,34 64,66 76,34 88,50"
          fill="none"
          stroke="#8E929F"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <rect x="86" y="24" width="54" height="50" rx="20" fill={accent} stroke="#070709" strokeWidth="3.5" />
        <rect x="92" y="16" width="22" height="18" rx="8" fill={accent} stroke="#070709" strokeWidth="3" />
        <ellipse cx="120" cy="38" rx="10" ry="5" fill="rgba(255,255,255,0.35)" />
      </svg>
    );
  }
  if (toolId === 'paintball') {
    return (
      <svg viewBox="0 0 160 100" className="h-24 w-full">
        <rect x="26" y="38" width="76" height="24" rx="7" fill="#1F2430" stroke={accent} strokeWidth="2.5" />
        <rect x="40" y="14" width="28" height="22" rx="10" fill={accent} stroke="#070709" strokeWidth="2.5" />
        <rect x="44" y="62" width="16" height="24" rx="5" fill="#8E929F" />
        <circle cx="122" cy="40" r="8" fill="#CCFF00" />
        <circle cx="138" cy="54" r="6" fill="#FF00AA" />
        <circle cx="118" cy="64" r="5" fill={accent} />
      </svg>
    );
  }
  if (toolId === 'hammer') {
    return (
      <svg viewBox="0 0 160 100" className="h-24 w-full">
        <g transform="rotate(-18 80 50)">
          <rect x="74" y="42" width="12" height="48" rx="4" fill="#F4F4F6" stroke="#070709" strokeWidth="2.5" />
          <rect x="40" y="14" width="80" height="36" rx="12" fill={accent} stroke="#070709" strokeWidth="3" />
          <rect x="52" y="28" width="56" height="7" rx="3" fill="#070709" />
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 160 100" className="h-24 w-full">
      <polygon points="24,62 96,30 102,70 28,76" fill="#1B1F2A" stroke="#00F0FF" strokeWidth="2.5" />
      <line x1="100" y1="48" x2="144" y2="24" stroke="#CCFF00" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="102" y1="52" x2="148" y2="52" stroke="#FF00AA" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="100" y1="56" x2="142" y2="80" stroke="#00F0FF" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="132" cy="32" r="4" fill="#FF4D00" />
      <circle cx="144" cy="64" r="3.5" fill="#CCFF00" />
    </svg>
  );
}

function TargetThumbnail({ targetId }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = 200 * dpr;
    c.height = 140 * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, 200, 140);

    ctx.save();
    ctx.translate(100, 82);
    ctx.scale(0.36, 0.36);
    drawTargetBody(ctx, targetId, {
      time: 1.2,
      wobble: 0.04,
      hitFlash: 0,
      integrity: 100,
      ledPulse: 0.8,
    });
    ctx.restore();
  }, [targetId]);

  return <canvas ref={canvasRef} className="h-24 w-full" style={{ width: '100%', height: '96px' }} />;
}

function TiltSpecCard({ item, kind, onEquip }) {
  const cardRef = useRef(null);
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rotY = (px - 0.5) * 24; // ±12deg
    const rotX = (0.5 - py) * 24;

    gsap.to(el, {
      rotateX: rotX,
      rotateY: rotY,
      transformPerspective: 900,
      duration: 0.25,
      ease: 'power2.out',
    });

    setGlare({ x: px * 100, y: py * 100, opacity: 1 });
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    gsap.to(el, {
      rotateX: 0,
      rotateY: 0,
      duration: 0.45,
      ease: 'elastic.out(1, 0.55)',
    });
    setGlare((g) => ({ ...g, opacity: 0 }));
  };

  const statRows = [
    { label: 'IMPACT FORCE', val: item.stats.impactForce },
    { label: 'SPLATTER RADIUS', val: item.stats.splatterRadius },
    { label: 'BOING FACTOR', val: item.stats.boingFactor },
    { label: 'CHAOS RATING', val: item.stats.chaosRating },
  ];

  return (
    <div style={{ perspective: '1000px' }} className="arsenal-card-wrap">
      <article
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="surface-steel relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-6 transition-colors duration-200 will-change-transform"
      >
        {/* Radial Spotlight Border Glare */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: glare.opacity,
            background: `radial-gradient(280px circle at ${glare.x}% ${glare.y}%, ${item.accent}24, transparent 70%)`,
          }}
        />

        <div className="relative z-10">
          <div className="flex items-center justify-between gap-2">
            <span
              className="telemetry-badge rounded-md border px-2 py-0.5 text-[10px]"
              style={{
                borderColor: `${item.accent}55`,
                color: item.accent,
                backgroundColor: `${item.accent}14`,
              }}
            >
              {item.code} // {kind === 'tool' ? 'ARCADE TOY' : 'TEST TARGET'}
            </span>
            {item.key && (
              <span className="telemetry-badge text-[10px] text-[#8E929F]">
                KEY [{item.key}]
              </span>
            )}
          </div>

          <div className="my-4 flex items-center justify-center rounded-xl border border-white/10 bg-[#070709]/90 py-3">
            {kind === 'tool' ? (
              <ToolArtwork toolId={item.id} accent={item.accent} />
            ) : (
              <TargetThumbnail targetId={item.id} />
            )}
          </div>

          <h3 className="text-xl font-bold text-[#F4F4F6] sm:text-2xl">{item.name}</h3>
          <p className="telemetry-badge mt-1 text-[10px] text-[#8E929F]">
            {item.fullName || item.subtitle}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#A1A5B2]">{item.description}</p>

          {/* Arcade Stat Bars */}
          <div className="mt-5 space-y-2.5">
            {statRows.map((row) => (
              <div key={row.label}>
                <div className="flex justify-between text-[10px]">
                  <span className="telemetry-badge text-[#8E929F]">{row.label}</span>
                  <span className="telemetry-badge text-[#F4F4F6]">{row.val}</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="stat-bar-fill h-full rounded-full"
                    data-target-width={`${row.val}%`}
                    style={{
                      width: `${row.val}%`,
                      backgroundColor: item.accent,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          data-magnetic="true"
          onClick={() => onEquip(kind, item.id)}
          className="telemetry-badge relative z-10 mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#070709]/90 py-3 text-xs text-[#F4F4F6] transition-all hover:border-[#CCFF00] hover:bg-[#CCFF00] hover:text-[#070709]"
        >
          <span>EQUIP IN ARENA</span>
          <span aria-hidden="true">→</span>
        </button>
      </article>
    </div>
  );
}

export default function ArsenalPage() {
  const navigate = useNavigate();
  const {
    dummyCustomization,
    updateDummyCustomization,
    setSelectedTarget,
    setSelectedTool,
    setPendingScrollToArena,
  } = useLab();

  const [filter, setFilter] = useState('all'); // 'all' | 'tools' | 'targets'
  const pageRef = useRef(null);
  const previewCanvasRef = useRef(null);
  const previewWobbleRef = useRef({ angle: 0, vel: 0, hitFlash: 0 });

  const triggerPreviewBoing = () => {
    SoundEngine.playFoamHammer();
    previewWobbleRef.current.vel += (Math.random() > 0.5 ? 1 : -1) * 0.25;
    previewWobbleRef.current.hitFlash = 0.85;
  };

  // Live animated preview canvas of Customized Mr. Glitch
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let rafId = null;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(260, Math.floor(rect.width));
      const h = Math.max(320, Math.floor(rect.height));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const render = (now) => {
      rafId = window.requestAnimationFrame(render);
      const w = canvas.clientWidth || 360;
      const h = canvas.clientHeight || 420;
      const t = now / 1000;
      const wb = previewWobbleRef.current;

      wb.vel += -wb.angle * 0.11;
      wb.vel *= 0.89;
      wb.angle += wb.vel;
      wb.hitFlash = Math.max(0, wb.hitFlash - 0.04);

      ctx.clearRect(0, 0, w, h);

      // Spotlight glow
      const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, 10, w * 0.5, h * 0.5, w * 0.55);
      bgGrad.addColorStop(0, 'rgba(204, 255, 0, 0.14)');
      bgGrad.addColorStop(0.6, 'rgba(0, 240, 255, 0.05)');
      bgGrad.addColorStop(1, 'rgba(7, 7, 9, 0)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Hanging spring preview
      const scale = Math.min(1.08, Math.max(0.78, Math.min(w / 320, h / 380)));
      const cx = w * 0.5;
      const cy = h * 0.56;

      ctx.save();
      ctx.strokeStyle = '#8E929F';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      for (let i = 1; i <= 7; i++) {
        const y = (i / 8) * (cy - 146 * scale);
        ctx.lineTo(cx + (i % 2 === 0 ? 10 : -10), y);
      }
      ctx.lineTo(cx, cy - 146 * scale);
      ctx.stroke();

      ctx.translate(cx, cy);
      ctx.rotate(wb.angle);
      ctx.scale(scale, scale);

      drawTargetBody(ctx, 'mr-glitch', {
        time: t,
        wobble: wb.angle + Math.sin(t * 2) * 0.05,
        hitFlash: wb.hitFlash,
        integrity: 100,
        customization: dummyCustomization,
      });
      ctx.restore();
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [dummyCustomization]);

  // GSAP Entrance & ScrollTrigger Choreography
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.arsenal-header-anim', {
        y: 30,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
      });

      gsap.from('.arsenal-card-wrap', {
        y: 44,
        opacity: 0,
        duration: 0.6,
        stagger: 0.06,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.arsenal-grid',
          start: 'top 86%',
          once: true,
        },
      });
    }, pageRef);

    return () => ctx.revert();
  }, [filter]);

  const handleEquip = (kind, id) => {
    SoundEngine.playUiClick();
    if (kind === 'tool') {
      setSelectedTool(id);
    } else {
      setSelectedTarget(id);
    }
    setPendingScrollToArena(true);
    navigate('/');
  };

  const handleLaunchCustom = () => {
    SoundEngine.playReassemble();
    setSelectedTarget('mr-glitch');
    setPendingScrollToArena(true);
    navigate('/');
  };

  const cards = [
    ...(filter === 'all' || filter === 'tools'
      ? TOOLS.map((t) => ({ kind: 'tool', item: t }))
      : []),
    ...(filter === 'all' || filter === 'targets'
      ? TARGETS.map((t) => ({ kind: 'target', item: t }))
      : []),
  ];

  return (
    <div ref={pageRef} className="min-h-screen bg-[#070709] pt-32 pb-24 sm:pt-36">
      {/* SECTION 1: ARSENAL SHOWCASE (3D PERSPECTIVE TILT CARDS) */}
      <section className="relative mx-auto max-w-[1440px] px-5 py-6 sm:px-10 lg:px-14">
        <SectionCrosshairs />

        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="arsenal-header-anim telemetry-badge text-xs text-[#CCFF00]">
              [ LAB INVENTORY // SPEC SHEET ]
            </span>
            <h1 className="arsenal-header-anim section-headline mt-2 text-[#F4F4F6]">
              ARSENAL &amp; TARGETS
            </h1>
            <p className="arsenal-header-anim mt-3 max-w-[62ch] text-base text-[#A1A5B2]">
              Hover any card to inspect 3D telemetry tilt and impact specs—or equip any arcade toy
              and crash-test rig straight into the arena.
            </p>
          </div>

          <div className="arsenal-header-anim flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'ALL // 08' },
              { id: 'tools', label: 'ARCADE TOOLS // 04' },
              { id: 'targets', label: 'DUMMY TARGETS // 04' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                data-magnetic="true"
                onClick={() => {
                  SoundEngine.playUiClick();
                  setFilter(tab.id);
                }}
                className={`telemetry-badge rounded-xl border px-4 py-2.5 text-xs transition-all ${
                  filter === tab.id
                    ? 'border-[#CCFF00] bg-[#CCFF00] text-[#070709]'
                    : 'border-white/10 bg-[#111216] text-[#8E929F] hover:border-white/25 hover:text-[#F4F4F6]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="arsenal-grid grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(({ kind, item }) => (
            <TiltSpecCard
              key={`${kind}-${item.id}`}
              item={item}
              kind={kind}
              onEquip={handleEquip}
            />
          ))}
        </div>
      </section>

      {/* SECTION 2: INTERACTIVE "DRESS YOUR DUMMY" CUSTOMIZER */}
      <section className="relative mx-auto mt-16 max-w-[1440px] px-5 py-10 sm:px-10 lg:px-14">
        <SectionCrosshairs />

        <div className="surface-steel relative overflow-hidden rounded-3xl p-6 sm:p-10">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <span className="telemetry-badge text-xs text-[#00F0FF]">
                [ ACCESSORY RIGGING BAY // MR. GLITCH ]
              </span>
              <h2 className="section-headline mt-2 text-[#F4F4F6]">
                DRESS YOUR DUMMY
              </h2>
            </div>
            <span className="telemetry-badge rounded-lg border border-white/10 bg-[#070709] px-3 py-1.5 text-[11px] text-[#8E929F]">
              CLICK PREVIEW TO TEST BOING
            </span>
          </div>

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Left: Live Preview of Mr. Glitch */}
            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#070709] p-4">
                <div className="flex items-center justify-between">
                  <span className="telemetry-badge text-[10px] text-[#CCFF00]">
                    LIVE RIG PREVIEW
                  </span>
                  <span className="telemetry-badge text-[10px] text-[#8E929F]">
                    {dummyCustomization.sticker}
                  </span>
                </div>
                <canvas
                  ref={previewCanvasRef}
                  onClick={triggerPreviewBoing}
                  className="mt-2 h-[370px] w-full cursor-pointer sm:h-[420px]"
                />
              </div>
            </div>

            {/* Right: Accessory Toggle Controls */}
            <div className="space-y-7 lg:col-span-7">
              {/* Headgear */}
              <div>
                <h3 className="telemetry-badge mb-3 text-xs text-[#8E929F]">
                  01 // HEADGEAR MODULE
                </h3>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {HEADGEAR_OPTIONS.map((opt) => {
                    const active = dummyCustomization.headgear === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-magnetic="true"
                        onClick={() => {
                          updateDummyCustomization({ headgear: opt.id });
                          triggerPreviewBoing();
                        }}
                        className={`rounded-xl border px-3 py-3 text-left transition-all ${
                          active
                            ? 'border-[#CCFF00] bg-[#CCFF00]/15 text-[#CCFF00] shadow-[0_0_18px_rgba(204,255,0,0.2)]'
                            : 'border-white/10 bg-[#070709]/70 text-[#F4F4F6] hover:border-white/25'
                        }`}
                      >
                        <span className="telemetry-badge block text-[9px] opacity-70">
                          {opt.code}
                        </span>
                        <span className="mt-1 block text-xs font-bold">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Eyewear */}
              <div>
                <h3 className="telemetry-badge mb-3 text-xs text-[#8E929F]">
                  02 // EYEWEAR OPTICS
                </h3>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {EYEWEAR_OPTIONS.map((opt) => {
                    const active = dummyCustomization.eyewear === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-magnetic="true"
                        onClick={() => {
                          updateDummyCustomization({ eyewear: opt.id });
                          triggerPreviewBoing();
                        }}
                        className={`rounded-xl border px-4 py-3 text-left transition-all ${
                          active
                            ? 'border-[#00F0FF] bg-[#00F0FF]/15 text-[#00F0FF] shadow-[0_0_18px_rgba(0,240,255,0.2)]'
                            : 'border-white/10 bg-[#070709]/70 text-[#F4F4F6] hover:border-white/25'
                        }`}
                      >
                        <span className="telemetry-badge block text-[9px] opacity-70">
                          {opt.code}
                        </span>
                        <span className="mt-1 block text-xs font-bold">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Chest Sticker */}
              <div>
                <h3 className="telemetry-badge mb-3 text-xs text-[#8E929F]">
                  03 // CHEST STICKER DECAL
                </h3>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {STICKER_OPTIONS.map((opt) => {
                    const active = dummyCustomization.sticker === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-magnetic="true"
                        onClick={() => {
                          updateDummyCustomization({ sticker: opt.id });
                          triggerPreviewBoing();
                        }}
                        className={`rounded-xl border px-3 py-3 text-left transition-all ${
                          active
                            ? 'border-[#FF4D00] bg-[#FF4D00]/15 text-[#FF4D00] shadow-[0_0_18px_rgba(255,77,0,0.2)]'
                            : 'border-white/10 bg-[#070709]/70 text-[#F4F4F6] hover:border-white/25'
                        }`}
                      >
                        <span className="telemetry-badge block text-[9px] opacity-70">
                          {opt.code}
                        </span>
                        <span className="mt-1 block text-xs font-bold">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary Launch CTA */}
              <div className="pt-2">
                <button
                  type="button"
                  data-magnetic="true"
                  onClick={handleLaunchCustom}
                  className="font-display flex w-full items-center justify-center gap-3 rounded-xl bg-[#CCFF00] px-7 py-4 text-sm font-extrabold uppercase tracking-wider text-[#070709] shadow-[0_0_32px_rgba(204,255,0,0.35)] transition-transform duration-200 hover:scale-[1.01] sm:text-base"
                >
                  <span>LAUNCH CUSTOM DUMMY IN ARENA</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import LusionParticleHero from '../components/LusionParticleHero';
import SmashArenaCanvas from '../components/SmashArenaCanvas';
import ToolDock from '../components/ToolDock';
import SectionCrosshairs from '../components/SectionCrosshairs';
import SoundEngine from '../components/SoundEngine';
import {
  PhysicsMiniCanvas,
  ShatterMiniCanvas,
  SynthMiniCanvas,
} from '../components/BentoMiniCanvases';
import { TARGETS, TOOLS } from '../data/labData';
import { useLab } from '../context/LabContext';

gsap.registerPlugin(ScrollTrigger);

const HERO_LINES = ['VENT YOUR', 'CHAOS.', 'ZERO DAMAGE.'];
const MARQUEE_PHRASE =
  'NO REAL HUMANS HARMED ★ PURE KINETIC THERAPY ★ INFINITE RESPAWNS ★ 60FPS PHYSICS CHAOS ★';

function computeMultiplier(streak) {
  if (streak >= 12) return 10;
  if (streak >= 6) return 5;
  if (streak >= 3) return 2;
  return 1;
}

export default function ArenaPage() {
  const {
    selectedTarget,
    setSelectedTarget,
    selectedTool,
    setSelectedTool,
    dummyCustomization,
    recordHit,
    recordReassembly,
    pendingScrollToArena,
    setPendingScrollToArena,
  } = useLab();

  const pageRef = useRef(null);
  const stageSectionRef = useRef(null);
  const arenaRef = useRef(null);
  const marqueeTopRef = useRef(null);
  const marqueeBottomRef = useRef(null);

  const [comboStreak, setComboStreak] = useState(0);
  const [comboMultiplier, setComboMultiplier] = useState(1);
  const [comboDrainPct, setComboDrainPct] = useState(0);
  const [integrity, setIntegrity] = useState(100);
  const [shattered, setShattered] = useState(false);
  const [quip, setQuip] = useState('READY FOR SAFE DIGITAL CATHARSIS!');

  const lastHitAtRef = useRef(0);
  const streakRef = useRef(0);
  const multiplierRef = useRef(1);

  const activeTargetMeta =
    TARGETS.find((t) => t.id === selectedTarget) || TARGETS[0];

  const scrollToStage = useCallback(() => {
    SoundEngine.playUiClick();
    const el = stageSectionRef.current;
    if (!el) return;
    if (window.__smashLabLenis) {
      window.__smashLabLenis.scrollTo(el, { duration: 1.1 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  // Scroll cleanly into Smash Stage if launched from Arsenal Customizer
  useEffect(() => {
    if (!pendingScrollToArena) return undefined;
    const timer = window.setTimeout(() => {
      scrollToStage();
      setPendingScrollToArena(false);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [pendingScrollToArena, scrollToStage, setPendingScrollToArena]);

  // Combo 2.5s decay progress loop
  useEffect(() => {
    let rafId = null;
    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (streakRef.current <= 0) return;

      const elapsed = performance.now() - lastHitAtRef.current;
      const windowMs = 2500;
      if (elapsed >= windowMs) {
        streakRef.current = 0;
        multiplierRef.current = 1;
        setComboStreak(0);
        setComboMultiplier(1);
        setComboDrainPct(0);
      } else {
        setComboDrainPct(Math.max(0, 100 - (elapsed / windowMs) * 100));
      }
    };
    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Reset stage integrity/quip when switching targets
  useEffect(() => {
    setIntegrity(100);
    setShattered(false);
    setQuip(`${activeTargetMeta.name} MOUNTED // READY TO SMASH!`);
  }, [activeTargetMeta.name, selectedTarget]);

  // Keyboard shortcuts: [1-4] select tool, [R] reassemble
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) {
        return;
      }
      const key = e.key.toLowerCase();
      if (['1', '2', '3', '4'].includes(key)) {
        const tool = TOOLS.find((t) => t.key === key);
        if (tool) {
          SoundEngine.playUiClick();
          setSelectedTool(tool.id);
        }
      } else if (key === 'r') {
        arenaRef.current?.reassemble();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setSelectedTool]);

  // GSAP Hero Split-Line Slam, Pinned Smash Stage, Marquee & Bento ScrollTrigger
  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Hero Character Slam-In
      gsap.from('.hero-char', {
        yPercent: 120,
        opacity: 0,
        duration: 0.72,
        stagger: 0.022,
        ease: 'power4.out',
        delay: 0.08,
      });

      gsap.from('.hero-fade', {
        y: 26,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power3.out',
        delay: 0.35,
      });

      // 2. Pinned Smash Stage on Desktop
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        if (stageSectionRef.current) {
          ScrollTrigger.create({
            trigger: stageSectionRef.current,
            start: 'top top',
            end: '+=32%',
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          });
        }
      });

      // 3. Dual Horizontal Kinetic Marquees
      if (marqueeTopRef.current) {
        gsap.to(marqueeTopRef.current, {
          xPercent: -50,
          duration: 24,
          ease: 'none',
          repeat: -1,
        });
      }
      if (marqueeBottomRef.current) {
        gsap.fromTo(
          marqueeBottomRef.current,
          { xPercent: -50 },
          {
            xPercent: 0,
            duration: 28,
            ease: 'none',
            repeat: -1,
          }
        );
      }

      // 4. Staggered 3-Column Bento Grid Reveal
      gsap.from('.bento-card', {
        y: 60,
        opacity: 0,
        duration: 0.75,
        stagger: 0.14,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.bento-grid',
          start: 'top 82%',
          once: true,
        },
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const handleImpact = useCallback(
    ({ toolId, toolMeta, targetMeta, integrity: nextIntegrity }) => {
      lastHitAtRef.current = performance.now();
      const nextStreak = streakRef.current + 1;
      streakRef.current = nextStreak;
      const prevMult = multiplierRef.current;
      const nextMult = computeMultiplier(nextStreak);
      multiplierRef.current = nextMult;

      if (nextMult > prevMult) {
        SoundEngine.playComboChime(nextMult);
      }

      setComboStreak(nextStreak);
      setComboMultiplier(nextMult);
      setComboDrainPct(100);
      setIntegrity(nextIntegrity);

      const quips = targetMeta.quips;
      const randomQuip = quips[Math.floor(Math.random() * quips.length)];
      setQuip(randomQuip);

      const pointsEarned = toolMeta.basePoints * nextMult;
      recordHit(pointsEarned, nextMult, toolId);

      return { pointsEarned, combo: nextMult };
    },
    [recordHit]
  );

  const handleReassembled = useCallback(() => {
    setIntegrity(100);
    setShattered(false);
    setQuip('STRUCTURAL INTEGRITY RESTORED // READY FOR ROUND 2!');
    recordReassembly();
  }, [recordReassembly]);

  return (
    <div ref={pageRef} className="relative w-full">
      {/* SECTION 1: MONUMENTAL HERO (100vh) */}
      <section className="relative flex min-h-screen w-full items-center overflow-hidden bg-[#070709] pt-28 pb-10 sm:pt-28 sm:pb-12">
        <SectionCrosshairs />

        {/* Full-bleed 42,000-Particle Three.js Bust of Mr. Glitch */}
        <LusionParticleHero />

        {/* Contrast gradient scrim for crisp left typography legibility */}
        <div
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background:
              'radial-gradient(circle at 72% 48%, rgba(7,7,9,0.08) 0%, rgba(7,7,9,0.72) 56%, rgba(7,7,9,0.92) 100%)',
          }}
        />

        <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-col justify-between px-5 sm:px-10 lg:px-14">
          <div className="max-w-6xl">
            <div className="hero-fade mb-4 inline-flex items-center gap-2.5 rounded-full border border-[#CCFF00]/30 bg-[#111216]/85 px-4 py-1.5 backdrop-blur-md">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#CCFF00]" />
              <span className="telemetry-badge text-[11px] text-[#CCFF00]">
                [ LAB PROTOCOL v4.2 // SAFE DIGITAL CATHARSIS ]
              </span>
            </div>

            {/* Split-line masked monumental display headline */}
            <h1 className="hero-headline text-[#F4F4F6]">
              {HERO_LINES.map((line, lineIdx) => (
                <span key={line} className="split-line-mask whitespace-nowrap">
                  <span className="inline-block">
                    {line.split('').map((ch, chIdx) => (
                      <span
                        key={`${lineIdx}-${chIdx}`}
                        className={`hero-char inline-block ${
                          lineIdx === 2 ? 'text-[#CCFF00]' : ''
                        }`}
                      >
                        {ch === ' ' ? '\u00A0' : ch}
                      </span>
                    ))}
                  </span>
                </span>
              ))}
            </h1>

            <p className="hero-fade mt-5 max-w-[58ch] text-base leading-[1.6] text-[#A1A5B2] sm:text-lg">
              Bad code? Missed train? Endless Mondays? Step into the kinetic ragdoll lab. Smash,
              splatter, and vaporize goofy 3D crash-test dummies with neon arcade toys—and watch
              them snap right back together.
            </p>

            <div className="hero-fade mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                data-magnetic="true"
                onClick={scrollToStage}
                className="font-display inline-flex items-center gap-3 rounded-xl bg-[#CCFF00] px-7 py-4 text-sm font-extrabold uppercase tracking-wider text-[#070709] shadow-[0_0_32px_rgba(204,255,0,0.35)] transition-transform duration-200 hover:scale-[1.03] sm:text-base"
              >
                <span>ENTER SMASH STAGE</span>
                <span aria-hidden="true">↓</span>
              </button>

              <div className="rounded-xl border border-white/10 bg-[#111216]/75 px-4 py-3 backdrop-blur-md">
                <p className="telemetry-badge text-[10px] text-[#8E929F]">
                  INTERACT WITH <span className="text-[#00F0FF]">42,000 WEBGL PARTICLES</span>
                </p>
                <p className="telemetry-badge mt-0.5 text-[10px] text-[#F4F4F6]">
                  MOVE CURSOR ACROSS MR. GLITCH
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Hero Telemetry Footer */}
          <div className="hero-fade mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <span className="telemetry-badge text-[11px] text-[#8E929F]">
              SYS.STATUS // <span className="text-[#CCFF00]">CATHARSIS_ENGINE_READY</span>
            </span>
            <span className="telemetry-badge text-[11px] text-[#8E929F]">
              ZERO REAL HUMANS HARMED // <span className="text-[#F4F4F6]">100% PURE PIXEL CHAOS</span>
            </span>
          </div>
        </div>
      </section>

      {/* SECTION 2: PINNED FULL-SCREEN INTERACTIVE SMASH STAGE */}
      <section
        id="smash-stage"
        ref={stageSectionRef}
        className="lab-scanlines relative flex min-h-screen w-full flex-col justify-between overflow-hidden border-y border-white/10 bg-[#070709] pt-36 md:pt-28 lg:h-screen"
      >
        <SectionCrosshairs />

        {/* TOP STAGE HUD */}
        <div className="relative z-30 mx-auto grid w-full max-w-[1320px] grid-cols-1 items-center gap-3 px-4 pt-2 sm:px-6 lg:grid-cols-12">
          {/* Left: Combo Multiplier Gauge */}
          <div className="glass-panel-subtle flex items-center justify-between gap-4 rounded-xl px-4 py-2.5 lg:col-span-4">
            <div>
              <span className="telemetry-badge block text-[10px] text-[#8E929F]">
                COMBO MULTIPLIER ({comboStreak} HITS)
              </span>
              <div className="mt-0.5 flex items-baseline gap-2">
                <span
                  className="font-display text-2xl font-extrabold"
                  style={{
                    color:
                      comboMultiplier >= 10
                        ? '#FF4D00'
                        : comboMultiplier >= 5
                          ? '#CCFF00'
                          : '#F4F4F6',
                  }}
                >
                  {comboMultiplier}X
                </span>
                <span className="telemetry-badge text-[10px] text-[#FF4D00]">
                  {comboMultiplier >= 10 ? 'OVERDRIVE' : comboMultiplier >= 5 ? 'RAMPAGE' : 'ACTIVE'}
                </span>
              </div>
            </div>
            <div className="w-28 sm:w-36">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full transition-[width] duration-75"
                  style={{
                    width: `${comboDrainPct}%`,
                    background: 'linear-gradient(90deg, #CCFF00 0%, #FF4D00 100%)',
                  }}
                />
              </div>
              <span className="telemetry-badge mt-1 block text-right text-[9px] text-[#8E929F]">
                DECAY 2.5S
              </span>
            </div>
          </div>

          {/* Center: Structural Integrity Bar + Dynamic Comical Quips */}
          <div className="glass-panel-subtle flex flex-col justify-center rounded-xl px-4 py-2.5 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <span className="telemetry-badge text-[10px] text-[#8E929F]">
                GRAVITY: 9.81 M/S² | TARGET_INTEGRITY: <span className="text-[#CCFF00]">{integrity}%</span>
              </span>
              <span className="telemetry-badge text-[10px] text-[#00F0FF]">
                {activeTargetMeta.code}
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full transition-all duration-200"
                style={{
                  width: `${integrity}%`,
                  backgroundColor:
                    integrity > 60 ? '#CCFF00' : integrity > 30 ? '#FF4D00' : '#00F0FF',
                }}
              />
            </div>
            <p className="telemetry-badge mt-1.5 truncate text-[11px] text-[#F4F4F6]">
              “{quip}”
            </p>
          </div>

          {/* Right: REASSEMBLE [R] Button */}
          <div className="hidden justify-end lg:col-span-3 lg:flex">
            <button
              type="button"
              data-magnetic="true"
              onClick={() => arenaRef.current?.reassemble()}
              className={`telemetry-badge flex items-center gap-2.5 rounded-xl border px-5 py-3.5 text-xs transition-all duration-200 ${
                shattered
                  ? 'animate-pulse border-[#00F0FF] bg-[#00F0FF] text-[#070709] shadow-[0_0_32px_rgba(0,240,255,0.65)]'
                  : 'border-[#00F0FF]/45 bg-[#00F0FF]/12 text-[#00F0FF] shadow-[0_0_20px_rgba(0,240,255,0.2)] hover:bg-[#00F0FF]/25'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-current" />
              <span>REASSEMBLE [R]</span>
            </button>
          </div>
        </div>

        {/* CENTER ARENA CANVAS */}
        <div className="relative flex min-h-[320px] flex-1 flex-col">
          <SmashArenaCanvas
            ref={arenaRef}
            selectedTarget={selectedTarget}
            selectedTool={selectedTool}
            dummyCustomization={dummyCustomization}
            onImpact={handleImpact}
            onReassembled={handleReassembled}
            onShatterStateChange={setShattered}
          />
        </div>

        {/* BOTTOM FLOATING GLASSMORPHIC TOOL DOCK */}
        <ToolDock
          selectedTarget={selectedTarget}
          onSelectTarget={setSelectedTarget}
          selectedTool={selectedTool}
          onSelectTool={setSelectedTool}
          onReassemble={() => arenaRef.current?.reassemble()}
          shattered={shattered}
        />
      </section>

      {/* SECTION 3: HORIZONTAL KINETIC MARQUEES & LAB MECHANICS BENTO GRID */}
      <section className="relative overflow-hidden bg-[#070709] py-20 sm:py-28">
        <SectionCrosshairs />

        {/* Dual Counter-Scrolling Hazard-Tape Marquees */}
        <div className="space-y-3 border-y border-white/10 py-4">
          <div className="overflow-hidden bg-[#CCFF00] py-3 text-[#070709]">
            <div ref={marqueeTopRef} className="flex w-max whitespace-nowrap">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className="font-display mx-4 text-xl font-extrabold uppercase tracking-tight sm:text-3xl"
                >
                  {MARQUEE_PHRASE}
                </span>
              ))}
            </div>
          </div>

          <div className="overflow-hidden border-y border-white/10 bg-[#111216] py-3 text-[#F4F4F6]">
            <div ref={marqueeBottomRef} className="flex w-max whitespace-nowrap">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className="font-display mx-4 text-lg font-bold uppercase tracking-tight sm:text-2xl"
                >
                  <span className="text-[#CCFF00]">★</span> {MARQUEE_PHRASE}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 3-Column Bento Grid ("HOW THE LAB WORKS") */}
        <div className="mx-auto mt-20 max-w-[1440px] px-5 sm:px-10 lg:px-14">
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="telemetry-badge text-xs text-[#CCFF00]">
                [ LAB TELEMETRY // UNDER THE HOOD ]
              </span>
              <h2 className="section-headline mt-2 text-[#F4F4F6]">
                HOW THE LAB WORKS
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#A1A5B2]">
              Every punch, paintball splash, and confetti burst is calculated live in-browser with
              zero server lag—designed strictly for goofy, harmless kinetic release.
            </p>
          </div>

          <div className="bento-grid grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Card 01 */}
            <article className="bento-card surface-steel flex flex-col justify-between rounded-2xl p-6 transition-colors hover:border-[#CCFF00]/40">
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <span className="telemetry-badge text-xs text-[#CCFF00]">CARD 01 // KINEMATICS</span>
                  <span className="telemetry-badge rounded bg-white/5 px-2 py-0.5 text-[10px] text-[#8E929F]">
                    60 FPS
                  </span>
                </div>
                <PhysicsMiniCanvas />
                <h3 className="mt-5 text-xl font-bold text-[#F4F4F6] sm:text-2xl">
                  Spring-Return Ragdoll Physics
                </h3>
                <p className="mt-2.5 max-w-[62ch] text-sm leading-relaxed text-[#A1A5B2]">
                  Each click computes hit coordinates relative to the dummy’s center of mass,
                  applying angular torque, damped pendulum sway, and elastic 90ms squash-and-stretch
                  rebound.
                </p>
              </div>
              <div className="mt-6 border-t border-white/10 pt-4">
                <span className="telemetry-badge text-[10px] text-[#8E929F]">
                  MOD: HOOKE_SPRING_V2 // ACTIVE
                </span>
              </div>
            </article>

            {/* Card 02 */}
            <article className="bento-card surface-steel flex flex-col justify-between rounded-2xl p-6 transition-colors hover:border-[#00F0FF]/40">
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <span className="telemetry-badge text-xs text-[#00F0FF]">CARD 02 // WEBGL + SHARDS</span>
                  <span className="telemetry-badge rounded bg-white/5 px-2 py-0.5 text-[10px] text-[#8E929F]">
                    42K + 10K PTS
                  </span>
                </div>
                <ShatterMiniCanvas />
                <h3 className="mt-5 text-xl font-bold text-[#F4F4F6] sm:text-2xl">
                  WebGL Particle Shatter
                </h3>
                <p className="mt-2.5 max-w-[62ch] text-sm leading-relaxed text-[#A1A5B2]">
                  Curl-noise turbulence scatters particles across RGB chromatic shifts, while the
                  Confetti Cannon blasts targets into 10,000 swirling shards that rewind on command.
                </p>
              </div>
              <div className="mt-6 border-t border-white/10 pt-4">
                <span className="telemetry-badge text-[10px] text-[#8E929F]">
                  MOD: REVERSE_GRAVITY_REWIND // READY
                </span>
              </div>
            </article>

            {/* Card 03 */}
            <article className="bento-card surface-steel flex flex-col justify-between rounded-2xl p-6 transition-colors hover:border-[#FF4D00]/40">
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <span className="telemetry-badge text-xs text-[#FF4D00]">CARD 03 // WEB AUDIO API</span>
                  <span className="telemetry-badge rounded bg-white/5 px-2 py-0.5 text-[10px] text-[#8E929F]">
                    0 MP3 FILES
                  </span>
                </div>
                <SynthMiniCanvas />
                <h3 className="mt-5 text-xl font-bold text-[#F4F4F6] sm:text-2xl">
                  Zero-Latency Synth Audio
                </h3>
                <p className="mt-2.5 max-w-[62ch] text-sm leading-relaxed text-[#A1A5B2]">
                  Every glove thud, wet paintball splat, squeaky hammer boing, and laser chime is
                  synthesized procedurally in real time with oscillators and filtered noise bursts.
                </p>
              </div>
              <div className="mt-6 border-t border-white/10 pt-4">
                <span className="telemetry-badge text-[10px] text-[#8E929F]">
                  MOD: PROCEDURAL_AUDIO_DSP // LIVE
                </span>
              </div>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}

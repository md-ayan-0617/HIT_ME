import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import SectionCrosshairs from '../components/SectionCrosshairs';
import SoundEngine from '../components/SoundEngine';
import { FICTIONAL_LEADERBOARD, TOOLS } from '../data/labData';
import { useLab } from '../context/LabContext';

export default function ZenLeaderboardPage() {
  const { stats, resetStats, sfxMuted } = useLab();

  const pageRef = useRef(null);
  const orbCoreRef = useRef(null);
  const orbGlowRef = useRef(null);
  const orbRingRef = useRef(null);

  const [confirmReset, setConfirmReset] = useState(false);
  const [breathActive, setBreathActive] = useState(true);
  const [breathAudioOn, setBreathAudioOn] = useState(false);
  const [breathPhase, setBreathPhase] = useState('INHALE');
  const [breathCountdown, setBreathCountdown] = useState(4);
  const [cyclesCompleted, setCyclesCompleted] = useState(0);

  const breathAudioRef = useRef(false);
  useEffect(() => {
    breathAudioRef.current = breathAudioOn && !sfxMuted;
    if (!breathAudioRef.current) {
      SoundEngine.stopBreathingCycle();
    }
  }, [breathAudioOn, sfxMuted]);

  const favoriteTool = useMemo(() => {
    const entries = Object.entries(stats.toolUsage || {});
    let bestId = null;
    let bestCount = 0;
    for (const [id, count] of entries) {
      if (count > bestCount) {
        bestCount = count;
        bestId = id;
      }
    }
    if (!bestId) return 'NONE LOGGED';
    return TOOLS.find((t) => t.id === bestId)?.name || bestId.toUpperCase();
  }, [stats.toolUsage]);

  const combinedLeaderboard = useMemo(() => {
    const userRow = {
      id: 'user-operative',
      handle: 'YOU // LAB_OPERATIVE',
      score: stats.stressCleared,
      combo: stats.highestCombo,
      tool: favoriteTool,
      isUser: true,
    };
    return [...FICTIONAL_LEADERBOARD, userRow].sort((a, b) => b.score - a.score);
  }, [favoriteTool, stats.highestCombo, stats.stressCleared]);

  // GSAP Entrance for Leaderboard Terminal
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.zen-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
      });
    }, pageRef);
    return () => ctx.revert();
  }, []);

  // GSAP 4s INHALE -> 4s HOLD -> 6s EXHALE Breathing Orb Choreography
  useEffect(() => {
    if (!breathActive) {
      SoundEngine.stopBreathingCycle();
      return undefined;
    }

    const core = orbCoreRef.current;
    const glow = orbGlowRef.current;
    const ring = orbRingRef.current;
    if (!core || !glow || !ring) return undefined;

    let countdownInterval = null;

    const startCountdown = (seconds) => {
      if (countdownInterval) window.clearInterval(countdownInterval);
      let remaining = seconds;
      setBreathCountdown(remaining);
      countdownInterval = window.setInterval(() => {
        remaining = Math.max(1, remaining - 1);
        setBreathCountdown(remaining);
      }, 1000);
    };

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        repeat: -1,
        onRepeat: () => {
          setCyclesCompleted((c) => c + 1);
        },
      });

      // Phase 1: 4s INHALE
      tl.call(() => {
        setBreathPhase('INHALE');
        startCountdown(4);
        if (breathAudioRef.current) {
          SoundEngine.triggerBreathPulse('INHALE', 4);
        }
      })
        .to(core, {
          scale: 1.32,
          duration: 4,
          ease: 'sine.inOut',
        })
        .to(
          glow,
          {
            scale: 1.48,
            opacity: 0.9,
            duration: 4,
            ease: 'sine.inOut',
          },
          '<'
        )
        .to(
          ring,
          {
            scale: 1.42,
            rotation: 90,
            duration: 4,
            ease: 'sine.inOut',
          },
          '<'
        )

        // Phase 2: 4s HOLD
        .call(() => {
          setBreathPhase('HOLD');
          startCountdown(4);
          if (breathAudioRef.current) {
            SoundEngine.triggerBreathPulse('HOLD', 4);
          }
        })
        .to(core, {
          scale: 1.34,
          duration: 4,
          ease: 'none',
        })
        .to(
          ring,
          {
            rotation: 180,
            duration: 4,
            ease: 'none',
          },
          '<'
        )

        // Phase 3: 6s EXHALE
        .call(() => {
          setBreathPhase('EXHALE');
          startCountdown(6);
          if (breathAudioRef.current) {
            SoundEngine.triggerBreathPulse('EXHALE', 6);
          }
        })
        .to(core, {
          scale: 0.86,
          duration: 6,
          ease: 'sine.inOut',
        })
        .to(
          glow,
          {
            scale: 0.9,
            opacity: 0.42,
            duration: 6,
            ease: 'sine.inOut',
          },
          '<'
        )
        .to(
          ring,
          {
            scale: 0.92,
            rotation: 360,
            duration: 6,
            ease: 'sine.inOut',
          },
          '<'
        );
    }, pageRef);

    return () => {
      if (countdownInterval) window.clearInterval(countdownInterval);
      SoundEngine.stopBreathingCycle();
      ctx.revert();
    };
  }, [breathActive]);

  const handleToggleBreathAudio = () => {
    SoundEngine.playUiClick();
    if (!breathAudioOn) {
      SoundEngine.ensureContext();
      setBreathAudioOn(true);
      if (!sfxMuted && breathActive) {
        SoundEngine.triggerBreathPulse(breathPhase, Math.max(1.5, breathCountdown));
      }
    } else {
      setBreathAudioOn(false);
      SoundEngine.stopBreathingCycle();
    }
  };

  return (
    <div ref={pageRef} className="min-h-screen bg-[#070709] pt-32 sm:pt-36">
      {/* SECTION 1: ARCADE HIGH-SCORE TERMINAL */}
      <section className="relative mx-auto max-w-[1440px] px-5 pb-20 sm:px-10 lg:px-14">
        <SectionCrosshairs />

        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="zen-reveal telemetry-badge text-xs text-[#CCFF00]">
              [ TELEMETRY ARCHIVE // LOCALSTORAGE PERSISTENCE ]
            </span>
            <h1 className="zen-reveal section-headline mt-2 text-[#F4F4F6]">
              RAGE LEADERBOARD &amp; ZEN
            </h1>
            <p className="zen-reveal mt-3 max-w-[62ch] text-base text-[#A1A5B2]">
              Track your virtual stress-clearing milestones stored locally in your browser, then
              decompress with a guided 4-4-6 rhythmic breathing session below.
            </p>
          </div>

          {/* Two-step RESET STATS confirmation toggle */}
          <div className="zen-reveal flex items-center gap-2">
            {!confirmReset ? (
              <button
                type="button"
                data-magnetic="true"
                onClick={() => {
                  SoundEngine.playUiClick();
                  setConfirmReset(true);
                }}
                className="telemetry-badge rounded-xl border border-[#FF4D00]/45 bg-[#FF4D00]/10 px-4 py-2.5 text-xs text-[#FF4D00] transition-colors hover:bg-[#FF4D00]/20"
              >
                RESET STATS
              </button>
            ) : (
              <div className="flex items-center gap-2 rounded-xl border border-[#FF4D00] bg-[#111216] p-1.5">
                <span className="telemetry-badge px-2 text-[10px] text-[#FF4D00]">
                  WIPE LOCAL DATA?
                </span>
                <button
                  type="button"
                  data-magnetic="true"
                  onClick={() => {
                    SoundEngine.playUiClick();
                    resetStats();
                    setConfirmReset(false);
                  }}
                  className="telemetry-badge rounded-lg bg-[#FF4D00] px-3 py-1.5 text-[10px] text-[#070709]"
                >
                  CONFIRM
                </button>
                <button
                  type="button"
                  data-magnetic="true"
                  onClick={() => {
                    SoundEngine.playUiClick();
                    setConfirmReset(false);
                  }}
                  className="telemetry-badge rounded-lg border border-white/15 px-3 py-1.5 text-[10px] text-[#F4F4F6]"
                >
                  CANCEL
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Personal Best Telemetry Cards */}
        <div className="zen-reveal grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="surface-steel rounded-2xl p-6">
            <span className="telemetry-badge text-[10px] text-[#8E929F]">
              TOTAL STRESS POINTS CLEARED
            </span>
            <p className="font-display mt-3 text-3xl font-extrabold text-[#CCFF00]">
              {stats.stressCleared.toLocaleString()}
            </p>
            <span className="telemetry-badge mt-1 block text-[10px] text-[#8E929F]">
              {stats.totalHits.toLocaleString()} TOTAL IMPACTS
            </span>
          </div>

          <div className="surface-steel rounded-2xl p-6">
            <span className="telemetry-badge text-[10px] text-[#8E929F]">
              HIGHEST COMBO STREAK
            </span>
            <p className="font-display mt-3 text-3xl font-extrabold text-[#FF4D00]">
              {stats.highestCombo}X
            </p>
            <span className="telemetry-badge mt-1 block text-[10px] text-[#8E929F]">
              PEAK MULTIPLIER REACHED
            </span>
          </div>

          <div className="surface-steel rounded-2xl p-6">
            <span className="telemetry-badge text-[10px] text-[#8E929F]">
              FAVORITE ARCADE TOOL
            </span>
            <p className="font-display mt-3 text-lg font-extrabold leading-tight text-[#00F0FF] sm:text-xl">
              {favoriteTool}
            </p>
            <span className="telemetry-badge mt-1 block text-[10px] text-[#8E929F]">
              MOST DEPLOYED TOY
            </span>
          </div>

          <div className="surface-steel rounded-2xl p-6">
            <span className="telemetry-badge text-[10px] text-[#8E929F]">
              TOTAL REASSEMBLIES
            </span>
            <p className="font-display mt-3 text-3xl font-extrabold text-[#F4F4F6]">
              {stats.totalReassemblies}
            </p>
            <span className="telemetry-badge mt-1 block text-[10px] text-[#8E929F]">
              REVERSE-TIME REWINDS
            </span>
          </div>
        </div>

        {/* Arcade Terminal Scoreboard Table */}
        <div className="zen-reveal surface-steel mt-8 overflow-hidden rounded-2xl">
          <div className="flex items-center justify-between border-b border-white/10 bg-[#070709]/60 px-6 py-4">
            <span className="telemetry-badge text-xs text-[#CCFF00]">
              // GLOBAL LAB HIGH-SCORE TERMINAL
            </span>
            <span className="telemetry-badge text-[10px] text-[#8E929F]">
              LIVE RANKING
            </span>
          </div>

          <div className="divide-y divide-white/10">
            {combinedLeaderboard.map((row, idx) => (
              <div
                key={row.id}
                className={`flex flex-wrap items-center justify-between gap-4 px-6 py-4 transition-colors ${
                  row.isUser
                    ? 'bg-[#CCFF00]/12 shadow-[inset_3px_0_0_#CCFF00]'
                    : 'hover:bg-white/[0.02]'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span
                    className={`font-display w-10 text-xl font-extrabold ${
                      idx === 0
                        ? 'text-[#CCFF00]'
                        : row.isUser
                          ? 'text-[#00F0FF]'
                          : 'text-[#8E929F]'
                    }`}
                  >
                    #{idx + 1}
                  </span>
                  <div>
                    <p
                      className={`font-mono-lab text-sm font-bold tracking-wider ${
                        row.isUser ? 'text-[#CCFF00]' : 'text-[#F4F4F6]'
                      }`}
                    >
                      {row.handle}
                    </p>
                    <span className="telemetry-badge text-[10px] text-[#8E929F]">
                      TOOL: {row.tool} // PEAK {row.combo}X
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-display text-xl font-extrabold text-[#F4F4F6]">
                    {row.score.toLocaleString()}
                  </span>
                  <span className="telemetry-badge ml-1.5 text-[10px] text-[#8E929F]">
                    PTS
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: GSAP COOL-DOWN BREATHING ZONE */}
      <section
        className="relative overflow-hidden border-t border-white/10 py-24 sm:py-32"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(0, 240, 255, 0.12) 0%, rgba(204, 255, 0, 0.05) 36%, #070709 78%)',
        }}
      >
        <SectionCrosshairs />

        <div className="relative z-10 mx-auto flex max-w-[1100px] flex-col items-center px-5 text-center sm:px-10">
          <span className="telemetry-badge text-xs text-[#00F0FF]">
            [ COOL-DOWN SANCTUARY // 4–4–6 RESPIRATION PROTOCOL ]
          </span>
          <h2 className="section-headline mt-3 text-[#F4F4F6]">
            AMBIENT COOL-DOWN ZONE
          </h2>
          <p className="mt-3 max-w-[56ch] text-base text-[#A1A5B2]">
            Chaos vented. Match your breath to the luminous field: inhale deeply for 4 seconds, hold
            gently for 4 seconds, and exhale completely over 6 seconds.
          </p>

          {/* 320px GSAP Multi-Layered Breathing Orb */}
          <div className="relative my-16 flex h-[340px] w-[340px] items-center justify-center sm:h-[380px] sm:w-[380px]">
            {/* Ambient Outer Halo */}
            <div
              ref={orbGlowRef}
              className="pointer-events-none absolute h-[320px] w-[320px] rounded-full opacity-55 blur-2xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(0,240,255,0.45) 0%, rgba(204,255,0,0.28) 55%, rgba(7,7,9,0) 75%)',
              }}
            />

            {/* Orbital Dashed Ring */}
            <div
              ref={orbRingRef}
              className="pointer-events-none absolute h-[290px] w-[290px] rounded-full border border-dashed border-[#00F0FF]/40 sm:h-[320px] sm:w-[320px]"
            >
              <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#CCFF00] shadow-[0_0_12px_#CCFF00]" />
              <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#00F0FF] shadow-[0_0_12px_#00F0FF]" />
            </div>

            {/* Core 320px Gradient Breathing Orb */}
            <div
              ref={orbCoreRef}
              className="relative flex h-[220px] w-[220px] flex-col items-center justify-center rounded-full border border-white/25 shadow-[0_0_70px_rgba(0,240,255,0.35)] sm:h-[250px] sm:w-[250px]"
              style={{
                background:
                  'radial-gradient(circle at 35% 30%, rgba(204,255,0,0.65) 0%, rgba(0,240,255,0.48) 52%, rgba(17,18,22,0.9) 100%)',
              }}
            >
              <span className="telemetry-badge text-xs text-[#070709]/80">
                {breathActive ? 'BREATH PHASE' : 'PAUSED'}
              </span>
              <span className="font-display mt-1 text-3xl font-extrabold text-[#070709] sm:text-4xl">
                {breathPhase}
              </span>
              <span className="font-mono-lab mt-1 text-lg font-bold text-[#070709]">
                {breathCountdown}S
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              data-magnetic="true"
              onClick={() => {
                SoundEngine.playUiClick();
                setBreathActive((b) => !b);
              }}
              className="telemetry-badge rounded-xl border border-white/15 bg-[#111216] px-5 py-3 text-xs text-[#F4F4F6] hover:border-[#00F0FF]"
            >
              {breathActive ? 'PAUSE BREATHING ORB' : 'RESUME BREATHING ORB'}
            </button>

            <button
              type="button"
              data-magnetic="true"
              onClick={handleToggleBreathAudio}
              className={`telemetry-badge rounded-xl border px-5 py-3 text-xs transition-all ${
                breathAudioOn && !sfxMuted
                  ? 'border-[#00F0FF] bg-[#00F0FF] text-[#070709] shadow-[0_0_24px_rgba(0,240,255,0.35)]'
                  : 'border-[#00F0FF]/40 bg-[#00F0FF]/10 text-[#00F0FF] hover:bg-[#00F0FF]/20'
              }`}
            >
              {sfxMuted
                ? 'UNMUTE GLOBAL SFX FOR AUDIO PULSE'
                : breathAudioOn
                  ? 'AMBIENT SINE PULSE: ACTIVE'
                  : 'ENABLE AMBIENT SINE PULSE'}
            </button>

            <div className="rounded-xl border border-white/10 bg-[#111216]/80 px-4 py-3">
              <span className="telemetry-badge text-xs text-[#8E929F]">
                CYCLES COMPLETED: <span className="text-[#CCFF00]">{cyclesCompleted}</span>
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

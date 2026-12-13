import React, { useEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import gsap from 'gsap';
import { useLab } from '../context/LabContext';
import SoundEngine from './SoundEngine';

const NAV_ITEMS = [
  { to: '/', label: '01 // THE ARENA' },
  { to: '/arsenal', label: '02 // ARSENAL & LAB' },
  { to: '/zen', label: '03 // ZEN & SCORES' },
];

export default function HeaderHUD() {
  const { stats, sfxMuted, toggleSfx } = useLab();
  const [displayScore, setDisplayScore] = useState(stats.stressCleared);
  const counterRef = useRef({ val: stats.stressCleared });

  useEffect(() => {
    const obj = counterRef.current;
    const tween = gsap.to(obj, {
      val: stats.stressCleared,
      duration: 0.45,
      ease: 'power2.out',
      onUpdate: () => {
        setDisplayScore(Math.round(obj.val));
      },
    });
    return () => tween.kill();
  }, [stats.stressCleared]);

  return (
    <header className="pointer-events-none fixed left-0 right-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-6">
      <div className="glass-hud pointer-events-auto mx-auto flex h-[60px] max-w-[1440px] items-center justify-between gap-1.5 rounded-[16px] px-2.5 shadow-[0_18px_50px_rgba(0,0,0,0.55)] sm:h-[72px] sm:gap-2 sm:px-6">
        {/* Left: Custom Geometric Hazard-Skull / Lightning Emblem + SMASH LAB // 01 */}
        <NavLink
          to="/"
          data-magnetic="true"
          onClick={() => SoundEngine.playUiClick()}
          className="group flex shrink-0 items-center gap-2 focus:outline-none sm:gap-2.5"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#CCFF00]/40 bg-[#070709]/80 transition-transform duration-200 group-hover:scale-105 sm:h-10 sm:w-10">
            <svg viewBox="0 0 36 36" className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true">
              {/* Hazard octagon / skull hybrid */}
              <polygon
                points="11,3 25,3 33,11 33,25 25,33 11,33 3,25 3,11"
                fill="none"
                stroke="#CCFF00"
                strokeWidth="2"
              />
              {/* Visor sockets */}
              <rect x="9" y="12" width="7" height="5" rx="1.5" fill="#F4F4F6" />
              <rect x="20" y="12" width="7" height="5" rx="1.5" fill="#FF4D00" />
              {/* Lightning mouth bolt */}
              <path
                d="M19 19 L14 25 L19 25 L16 31 L24 23 L19 23 Z"
                fill="#CCFF00"
              />
            </svg>
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display whitespace-nowrap text-xs font-extrabold tracking-tight text-[#F4F4F6] sm:text-base">
              SMASH LAB <span className="hidden text-[#CCFF00] min-[430px]:inline">// 01</span>
            </span>
            <span className="telemetry-badge hidden text-[10px] text-[#8E929F] lg:block">
              RAGE-TECH.SYS
            </span>
          </div>
        </NavLink>

        {/* Center Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 md:flex lg:gap-2"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              data-magnetic="true"
              onClick={() => SoundEngine.playUiClick()}
              className={({ isActive }) =>
                `telemetry-badge flex items-center gap-2 rounded-xl px-3.5 py-2 text-[11px] transition-all duration-200 lg:px-4 lg:text-xs ${
                  isActive
                    ? 'border border-[#CCFF00]/45 bg-[#CCFF00]/12 text-[#CCFF00]'
                    : 'border border-transparent text-[#8E929F] hover:border-white/10 hover:bg-white/5 hover:text-[#F4F4F6]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`h-2 w-2 rounded-full transition-all ${
                      isActive
                        ? 'bg-[#CCFF00] shadow-[0_0_8px_#CCFF00]'
                        : 'bg-white/20'
                    }`}
                  />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right Telemetry Cluster */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#070709]/80 px-2 py-1.5 sm:gap-2 sm:px-3.5 sm:py-2">
            <span className="hidden h-1.5 w-1.5 animate-pulse rounded-full bg-[#00F0FF] sm:inline-block" />
            <span className="telemetry-badge whitespace-nowrap text-[9px] text-[#8E929F] sm:text-[11px]">
              <span className="hidden sm:inline">STRESS CLEARED: </span>
              <span className="text-[#CCFF00]">{displayScore.toLocaleString()} PTS</span>
            </span>
          </div>

          <button
            type="button"
            data-magnetic="true"
            onClick={toggleSfx}
            aria-label={sfxMuted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
            className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 transition-colors sm:gap-2 sm:px-3.5 sm:py-2 ${
              sfxMuted
                ? 'border-[#FF4D00]/40 bg-[#FF4D00]/10 text-[#FF4D00]'
                : 'border-[#CCFF00]/35 bg-[#CCFF00]/10 text-[#CCFF00] hover:bg-[#CCFF00]/20'
            }`}
          >
            {/* Waveform visualizer bars */}
            <span className="flex h-3 items-end gap-[2px] sm:h-3.5" aria-hidden="true">
              <span
                className={`w-[2px] rounded-full transition-all sm:w-[2.5px] ${
                  sfxMuted ? 'h-1 bg-[#FF4D00]' : 'h-2.5 animate-[pulse_0.9s_ease-in-out_infinite] bg-[#CCFF00] sm:h-3'
                }`}
              />
              <span
                className={`w-[2px] rounded-full transition-all sm:w-[2.5px] ${
                  sfxMuted ? 'h-1 bg-[#FF4D00]' : 'h-3 animate-[pulse_0.65s_ease-in-out_infinite] bg-[#CCFF00] sm:h-3.5'
                }`}
              />
              <span
                className={`w-[2px] rounded-full transition-all sm:w-[2.5px] ${
                  sfxMuted ? 'h-1 bg-[#FF4D00]' : 'h-2 animate-[pulse_1.1s_ease-in-out_infinite] bg-[#CCFF00]'
                }`}
              />
            </span>
            <span className="telemetry-badge text-[9px] sm:text-[11px]">
              {sfxMuted ? 'MUTED' : 'SFX'}
              <span className="hidden sm:inline">{sfxMuted ? '' : ': ON'}</span>
            </span>
          </button>
        </div>
      </div>

      {/* Compact Mobile Navigation Row */}
      <nav
        aria-label="Mobile Navigation"
        className="glass-hud pointer-events-auto mx-auto mt-2 flex max-w-[1440px] items-center justify-around rounded-xl px-2 py-1.5 md:hidden"
      >
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={() => SoundEngine.playUiClick()}
            className={({ isActive }) =>
              `telemetry-badge flex items-center gap-1.5 rounded-lg px-2 py-1 text-[10px] ${
                isActive ? 'bg-[#CCFF00]/15 text-[#CCFF00]' : 'text-[#8E929F]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isActive ? 'bg-[#CCFF00]' : 'bg-white/25'
                  }`}
                />
                <span>{item.label.replace(/^0\d \/\/ /, '')}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}

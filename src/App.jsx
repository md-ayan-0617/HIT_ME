import React, { useEffect, useRef } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { LabProvider, useLab } from './context/LabContext';
import HeaderHUD from './components/HeaderHUD';
import MagneticCursor from './components/MagneticCursor';
import ArenaPage from './pages/ArenaPage';
import ArsenalPage from './pages/ArsenalPage';
import ZenLeaderboardPage from './pages/ZenLeaderboardPage';

gsap.registerPlugin(ScrollTrigger);

function AppShell() {
  const location = useLocation();
  const lenisRef = useRef(null);
  const { pendingScrollToArena } = useLab();
  const pendingScrollRef = useRef(pendingScrollToArena);
  pendingScrollRef.current = pendingScrollToArena;

  // Initialize Lenis + GSAP ScrollTrigger Ticker Sync
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    window.__smashLabLenis = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const updateLenis = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
      if (window.__smashLabLenis === lenis) {
        delete window.__smashLabLenis;
      }
    };
  }, []);

  // Reset scroll position and refresh ScrollTrigger cleanly on route change
  useEffect(() => {
    if (!pendingScrollRef.current) {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo(0, 0);
      }
    }
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 80);
    return () => window.clearTimeout(timer);
  }, [location.pathname]);

  return (
    <div className="relative min-h-screen bg-[#070709] text-[#F4F4F6]">
      {/* Subtle 3% Film Grain Texture Overlay */}
      <div className="film-grain-overlay" aria-hidden="true" />

      {/* Lusion-style Dual-Layer Magnetic Reticle Cursor */}
      <MagneticCursor />

      {/* Global Persistent Glassmorphic HUD Header */}
      <HeaderHUD />

      {/* Active Route View */}
      <main>
        <Routes>
          <Route path="/" element={<ArenaPage />} />
          <Route path="/arsenal" element={<ArsenalPage />} />
          <Route path="/zen" element={<ZenLeaderboardPage />} />
          <Route path="*" element={<ArenaPage />} />
        </Routes>
      </main>

      {/* Minimal Industrial Lab Footer */}
      <footer className="border-t border-white/10 bg-[#070709] px-5 py-8 sm:px-10 lg:px-14">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4">
          <span className="telemetry-badge text-[11px] text-[#8E929F]">
            SMASH LAB // 01 — VIRTUAL STRESS-BUSTER &amp; KINETIC RAGE ROOM
          </span>
          <span className="telemetry-badge text-[11px] text-[#CCFF00]">
            ZERO REAL HUMANS HARMED // 100% PURE PIXEL CHAOS
          </span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <LabProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </LabProvider>
  );
}

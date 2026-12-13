import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import SoundEngine from '../components/SoundEngine';

const STORAGE_STATS_KEY = 'smash_lab_01_stats_v1';
const STORAGE_CUSTOM_KEY = 'smash_lab_01_dummy_custom_v1';

const DEFAULT_STATS = {
  stressCleared: 0,
  highestCombo: 1,
  totalHits: 0,
  totalReassemblies: 0,
  toolUsage: {
    glove: 0,
    paintball: 0,
    hammer: 0,
    confetti: 0,
  },
};

const DEFAULT_CUSTOMIZATION = {
  headgear: 'none',
  eyewear: 'visor',
  sticker: 'CRASH TEST',
};

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

const LabContext = createContext(null);

export function LabProvider({ children }) {
  const [selectedTarget, setSelectedTarget] = useState('mr-glitch');
  const [selectedTool, setSelectedTool] = useState('glove');
  const [sfxMuted, setSfxMuted] = useState(false);
  const [cursorMode, setCursorMode] = useState('default'); // 'default' | 'arena'
  const [stats, setStats] = useState(() => {
    const loaded = readStorage(STORAGE_STATS_KEY, DEFAULT_STATS);
    return {
      ...DEFAULT_STATS,
      ...loaded,
      toolUsage: { ...DEFAULT_STATS.toolUsage, ...(loaded.toolUsage || {}) },
    };
  });
  const [dummyCustomization, setDummyCustomization] = useState(() =>
    readStorage(STORAGE_CUSTOM_KEY, DEFAULT_CUSTOMIZATION)
  );
  const [pendingScrollToArena, setPendingScrollToArena] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_STATS_KEY, JSON.stringify(stats));
    } catch {
      // ignore storage quota errors
    }
  }, [stats]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CUSTOM_KEY, JSON.stringify(dummyCustomization));
    } catch {
      // ignore storage quota errors
    }
  }, [dummyCustomization]);

  useEffect(() => {
    SoundEngine.setMuted(sfxMuted);
  }, [sfxMuted]);

  const toggleSfx = useCallback(() => {
    setSfxMuted((prev) => {
      const next = !prev;
      SoundEngine.setMuted(next);
      if (!next) {
        SoundEngine.playUiClick();
      }
      return next;
    });
  }, []);

  const recordHit = useCallback((pointsEarned, comboMultiplier, toolId) => {
    setStats((prev) => ({
      ...prev,
      stressCleared: prev.stressCleared + pointsEarned,
      highestCombo: Math.max(prev.highestCombo, comboMultiplier),
      totalHits: prev.totalHits + 1,
      toolUsage: {
        ...prev.toolUsage,
        [toolId]: (prev.toolUsage[toolId] || 0) + 1,
      },
    }));
  }, []);

  const recordReassembly = useCallback(() => {
    setStats((prev) => ({
      ...prev,
      totalReassemblies: prev.totalReassemblies + 1,
    }));
  }, []);

  const resetStats = useCallback(() => {
    setStats({
      ...DEFAULT_STATS,
      toolUsage: { ...DEFAULT_STATS.toolUsage },
    });
    try {
      window.localStorage.removeItem(STORAGE_STATS_KEY);
    } catch {
      // ignore
    }
  }, []);

  const updateDummyCustomization = useCallback((patch) => {
    setDummyCustomization((prev) => ({ ...prev, ...patch }));
  }, []);

  const value = {
    selectedTarget,
    setSelectedTarget,
    selectedTool,
    setSelectedTool,
    sfxMuted,
    toggleSfx,
    cursorMode,
    setCursorMode,
    stats,
    recordHit,
    recordReassembly,
    resetStats,
    dummyCustomization,
    updateDummyCustomization,
    pendingScrollToArena,
    setPendingScrollToArena,
  };

  return <LabContext.Provider value={value}>{children}</LabContext.Provider>;
}

export function useLab() {
  const ctx = useContext(LabContext);
  if (!ctx) {
    throw new Error('useLab must be used inside LabProvider');
  }
  return ctx;
}

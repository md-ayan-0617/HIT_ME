import React from 'react';
import { TARGETS, TOOLS } from '../data/labData';
import SoundEngine from './SoundEngine';

export default function ToolDock({
  selectedTarget,
  onSelectTarget,
  selectedTool,
  onSelectTool,
  onReassemble,
  shattered,
}) {
  return (
    <div className="pointer-events-none relative z-30 mx-auto w-full max-w-[1320px] px-3 pb-4 sm:px-6 sm:pb-6">
      <div className="glass-hud pointer-events-auto flex flex-col items-stretch justify-between gap-3 rounded-2xl p-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.75)] lg:flex-row lg:items-center lg:gap-4 lg:p-3">
        {/* Left Group: Target Switcher Pills */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between px-1">
            <span className="telemetry-badge text-[10px] text-[#8E929F]">
              SELECT TARGET // FICTIONAL TEST RIG
            </span>
          </div>
          <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {TARGETS.map((target) => {
              const active = selectedTarget === target.id;
              return (
                <button
                  key={target.id}
                  type="button"
                  data-magnetic="true"
                  onClick={() => {
                    SoundEngine.playUiClick();
                    onSelectTarget(target.id);
                  }}
                  className={`telemetry-badge flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border px-3 py-2 text-[11px] transition-all duration-150 ${
                    active
                      ? 'border-[#CCFF00] bg-[#CCFF00] text-[#070709] shadow-[0_0_20px_rgba(204,255,0,0.35)]'
                      : 'border-white/10 bg-[#070709]/70 text-[#F4F4F6] hover:border-white/25 hover:bg-white/10'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: active ? '#070709' : target.accent,
                    }}
                  />
                  <span>{target.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Divider */}
        <div className="hidden h-11 w-px bg-white/10 lg:block" />

        {/* Right Group: Arcade Tool Selector (Keys 1-4) + Quick Reassemble */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between px-1">
            <span className="telemetry-badge text-[10px] text-[#8E929F]">
              ARCADE TOY ARSENAL [KEYS 1–4]
            </span>
            <button
              type="button"
              data-magnetic="true"
              onClick={onReassemble}
              className={`telemetry-badge rounded-md px-2 py-0.5 text-[10px] transition-all lg:hidden ${
                shattered
                  ? 'animate-pulse bg-[#00F0FF] text-[#070709]'
                  : 'border border-[#00F0FF]/40 text-[#00F0FF]'
              }`}
            >
              REASSEMBLE [R]
            </button>
          </div>
          <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {TOOLS.map((tool) => {
              const active = selectedTool === tool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  data-magnetic="true"
                  onClick={() => {
                    SoundEngine.playUiClick();
                    onSelectTool(tool.id);
                  }}
                  className={`telemetry-badge flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border px-3 py-2 text-[11px] transition-all duration-150 ${
                    active
                      ? 'border-white/30 bg-[#1A1C24] text-[#F4F4F6] shadow-[0_0_22px_rgba(204,255,0,0.22)]'
                      : 'border-white/10 bg-[#070709]/70 text-[#8E929F] hover:border-white/25 hover:text-[#F4F4F6]'
                  }`}
                  style={
                    active
                      ? {
                          borderColor: tool.accent,
                          boxShadow: `0 0 18px ${tool.accent}44`,
                        }
                      : undefined
                  }
                >
                  <span
                    className="flex h-4 w-4 items-center justify-center rounded text-[10px] font-bold"
                    style={{
                      backgroundColor: active ? tool.accent : 'rgba(255,255,255,0.08)',
                      color: active ? '#070709' : '#8E929F',
                    }}
                  >
                    {tool.key}
                  </span>
                  <span style={active ? { color: tool.accent } : undefined}>
                    {tool.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

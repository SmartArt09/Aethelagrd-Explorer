/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { TreePine, Mountain, Pickaxe, Apple, Zap, Heart, RefreshCcw } from 'lucide-react';

interface HUDProps {
  resources: { wood: number; stone: number; iron: number; food: number };
  health: number;
  energy: number;
  seed: string;
  creaturesNearby: number;
  onReset: (seed: string) => void;
  onCollect: () => void;
}

export default function HUD({ resources, health, energy, seed, creaturesNearby, onReset, onCollect }: HUDProps) {
  return (
    <div className="fixed inset-0 pointer-events-none flex flex-col p-6 select-none border-4 border-[#0f172a] shadow-inner" id="hud">
      {/* Header Section */}
      <header className="flex justify-between items-center border-b border-cyan-900 pb-4 mb-6 pointer-events-auto">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-widest text-cyan-700">Exploration System Status</span>
          <h1 className="text-2xl font-bold tracking-tighter text-cyan-400">AETHEL-GEN <span className="text-white opacity-90 underline decoration-cyan-500 font-mono">v4.02</span></h1>
        </div>
        <div className="flex gap-8 text-right">
          <div>
            <span className="block text-[10px] text-cyan-700 uppercase">Realm Seed</span>
            <span className="text-lg font-bold text-white uppercase">{seed}</span>
          </div>
          <button 
            onClick={() => onReset(Math.random().toString(36).substring(7))}
            className="flex flex-col items-end group"
          >
            <span className="block text-[10px] text-cyan-700 uppercase group-hover:text-cyan-400 transition-colors">Re-Generate</span>
            <RefreshCcw size={18} className="text-white opacity-60 group-hover:rotate-180 transition-transform duration-500" />
          </button>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-12 gap-6 overflow-hidden">
        {/* Left Column: Vital Signs & Resources */}
        <aside className="col-span-3 space-y-6 pointer-events-auto">
          <div className="bg-slate-900/50 border border-cyan-900 p-4 rounded-sm">
            <h2 className="text-xs font-bold mb-3 border-b border-cyan-900/50 pb-1 uppercase tracking-wider text-cyan-500">Vital Signs</h2>
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-cyan-200"><span>SHIELD INTEGRITY (HEALTH)</span><span>{Math.round(health)}%</span></div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-emerald-500"
                    initial={{ width: '100%' }}
                    animate={{ width: `${health}%` }}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-cyan-200"><span>POWER CELL (ENERGY)</span><span>{Math.round(energy)}%</span></div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-orange-500"
                    initial={{ width: '100%' }}
                    animate={{ width: `${energy}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/50 border border-cyan-900 p-4 rounded-sm flex flex-col">
            <h2 className="text-xs font-bold mb-3 border-b border-cyan-900/50 pb-1 uppercase tracking-wider text-cyan-500">Extracted Assets</h2>
            <div className="grid grid-cols-2 gap-2">
              <ResourceItemHighTech label="Wood" value={resources.wood} />
              <ResourceItemHighTech label="Stone" value={resources.stone} />
              <ResourceItemHighTech label="Iron" value={resources.iron} />
              <ResourceItemHighTech label="Food" value={resources.food} />
            </div>
          </div>
        </aside>

        {/* Middle Column: Viewport Overlay */}
        <div className="col-span-6 relative pointer-events-none">
          {/* Viewport Labels */}
          <div className="absolute top-4 left-4 text-[10px] font-bold text-cyan-500/50">
            RADAR: ACTIVE | SCAN_FREQ: 412.9Hz
          </div>
          <div className="absolute bottom-4 right-4 text-[10px] font-bold text-cyan-500/50 uppercase">
            Environment Matrix: STABLE
          </div>
          
          {/* Navigation Guide (Center bottom) */}
          <div className="absolute bottom-12 left-1/2 -translate-x-1/2 space-y-2 text-center pointer-events-auto">
            <button
              onClick={onCollect}
              className="bg-cyan-500 p-4 text-black font-black uppercase text-center cursor-pointer hover:bg-white transition-colors shadow-[0_0_30px_rgba(6,182,212,0.3)] min-w-[240px]"
            >
              Execute Extraction [E]
            </button>
          </div>
        </div>

        {/* Right Column: Log & Environment Data */}
        <aside className="col-span-3 flex flex-col gap-6 pointer-events-auto">
          <div className="bg-slate-900/50 border border-cyan-900 p-4 rounded-sm flex-1 overflow-hidden">
            <h2 className="text-xs font-bold mb-3 border-b border-cyan-900/50 pb-1 uppercase tracking-wider text-cyan-500">System Log</h2>
            <div className="text-[10px] space-y-2 text-cyan-200/70 overflow-hidden font-mono">
              <p><span className="text-cyan-600">[08:34:01]</span> Grid initialization sequence complete</p>
              <p><span className="text-cyan-600">[08:34:15]</span> Atmospheric sensors: STABLE</p>
              {creaturesNearby > 0 && <p><span className="text-cyan-300">[i]</span> Life signs detected: {creaturesNearby} units</p>}
              {health < 80 && <p className="text-red-500 animate-pulse"><span className="text-red-600">[!]</span> Critical: Bioshield interference detected</p>}
              {resources.wood > 0 && <p><span className="text-emerald-500">[-]</span> Resource extracted: Carbon Composite</p>}
              {energy < 20 && <p><span className="text-orange-600">[!]</span> Low power warning: Recharge needed</p>}
              <p className="animate-pulse text-cyan-400 mt-4 underline underline-offset-4">{">>"} Awaiting command...</p>
            </div>
          </div>
          
          <div className="text-[9px] text-cyan-700/50 leading-tight p-2 border-t border-cyan-900 mt-auto">
            CAUTION: BEYOND THIS POINT TERRAIN IS UNMAPPED. PROCEED WITH CAUTION.
          </div>
        </aside>
      </div>

      {/* Footer Controls */}
      <footer className="mt-6 flex justify-between items-center text-[11px] uppercase tracking-widest text-cyan-700">
        <div className="flex gap-4 pointer-events-auto">
          <span className="bg-slate-800 px-2 py-1 text-cyan-400">[WASD] Navigate</span>
          <span className="bg-slate-800 px-2 py-1 text-cyan-400">[E] Extract</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span>NEURAL LINK: ACTIVE</span>
        </div>
      </footer>
    </div>
  );
}

function ResourceItemHighTech({ label, value }: { label: string, value: number }) {
  return (
    <div className="bg-slate-800 p-2 rounded border border-slate-700 flex flex-col items-start gap-1">
      <div className="text-[9px] text-cyan-600 uppercase font-bold">{label}</div>
      <div className="text-sm font-bold text-white font-mono">{value}</div>
    </div>
  );
}

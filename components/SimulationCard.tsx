import React from 'react';
import { KineticCanvas } from './KineticCanvas';
import { GlobalSettings, SimulationPreset } from '../types';

interface SimulationCardProps {
  preset: SimulationPreset;
  settings: GlobalSettings;
}

export const SimulationCard: React.FC<SimulationCardProps> = ({ preset, settings }) => {
  return (
    <div className="relative flex flex-col rounded-xl overflow-hidden bg-slate-800/50 border border-slate-700 shadow-lg backdrop-blur-sm group h-[400px]">
      {/* Header Overlay */}
      <div className="absolute top-0 left-0 w-full p-4 z-10 bg-gradient-to-b from-slate-900/80 to-transparent pointer-events-none">
        <h3 className="text-lg font-bold text-cyan-400 tracking-wide">{preset.name}</h3>
        <p className="text-xs text-slate-400">{preset.description}</p>
      </div>

      {/* Canvas Area */}
      <div className="flex-grow w-full h-full relative">
        <KineticCanvas preset={preset} settings={settings} />
      </div>
      
      {/* Info Footer */}
      <div className="absolute bottom-0 w-full px-4 py-2 flex justify-between items-center text-[10px] text-slate-500 bg-slate-900/80 backdrop-blur border-t border-slate-800">
        <span>Sides: {preset.containerSides}</span>
        <span>Balls: {preset.ballCount}</span>
      </div>
    </div>
  );
};
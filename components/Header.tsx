import React from 'react';
import { GlobalSettings, ShapeType } from '../types';
import { 
  Play, Pause, Sliders, RefreshCw, 
  Square, Triangle, Circle, Shapes 
} from 'lucide-react';

interface HeaderProps {
  settings: GlobalSettings;
  setSettings: React.Dispatch<React.SetStateAction<GlobalSettings>>;
  onReset: () => void;
}

export const Header: React.FC<HeaderProps> = ({ settings, setSettings, onReset }) => {
  
  const update = (key: keyof GlobalSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-slate-900/80 backdrop-blur-md border-b border-slate-800 shadow-2xl">
      <div className="max-w-7xl mx-auto p-4">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          
          {/* Logo & Play/Pause */}
          <div className="flex items-center gap-4">
            <div className="bg-cyan-500/10 p-2 rounded-lg border border-cyan-500/20">
              <Shapes className="w-6 h-6 text-cyan-400" />
            </div>
            <h1 className="font-bold text-xl tracking-wider hidden sm:block">
              KINETIC<span className="text-cyan-400">SHAPES</span>
            </h1>
            
            <button 
              onClick={() => update('isPlaying', !settings.isPlaying)}
              className={`ml-4 p-2 rounded-full transition-all ${
                settings.isPlaying 
                  ? 'bg-cyan-500 text-slate-900 hover:bg-cyan-400' 
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              {settings.isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
            </button>

            <button 
                onClick={onReset}
                className="p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 border border-slate-700"
                title="Reset Simulations"
            >
                <RefreshCw size={18} />
            </button>
          </div>

          {/* Controls Grid */}
          <div className="flex-grow grid grid-cols-2 md:grid-cols-4 lg:flex lg:flex-wrap gap-x-6 gap-y-2 items-center justify-end">
            
            {/* Speed */}
            <div className="flex flex-col w-32">
              <label className="text-[10px] uppercase text-slate-500 font-semibold flex justify-between">
                Speed <span>{settings.timeScale.toFixed(1)}x</span>
              </label>
              <input 
                type="range" min="0.1" max="3" step="0.1"
                value={settings.timeScale}
                onChange={(e) => update('timeScale', parseFloat(e.target.value))}
                className="accent-cyan-500 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Gravity */}
            <div className="flex flex-col w-32">
               <label className="text-[10px] uppercase text-slate-500 font-semibold flex justify-between">
                Gravity <span>{settings.gravityMultiplier.toFixed(1)}x</span>
              </label>
              <input 
                type="range" min="0" max="3" step="0.1"
                value={settings.gravityMultiplier}
                onChange={(e) => update('gravityMultiplier', parseFloat(e.target.value))}
                className="accent-cyan-500 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Rotation */}
            <div className="flex flex-col w-32">
               <label className="text-[10px] uppercase text-slate-500 font-semibold flex justify-between">
                Rotation <span>{settings.rotationSpeedMultiplier.toFixed(1)}x</span>
              </label>
              <input 
                type="range" min="0" max="5" step="0.1"
                value={settings.rotationSpeedMultiplier}
                onChange={(e) => update('rotationSpeedMultiplier', parseFloat(e.target.value))}
                className="accent-cyan-500 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Bounciness */}
            <div className="flex flex-col w-32">
               <label className="text-[10px] uppercase text-slate-500 font-semibold flex justify-between">
                Bounce <span>{settings.bounciness.toFixed(1)}</span>
              </label>
              <input 
                type="range" min="0.1" max="1.2" step="0.1"
                value={settings.bounciness}
                onChange={(e) => update('bounciness', parseFloat(e.target.value))}
                className="accent-cyan-500 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>

          {/* Shape & Color Selectors */}
          <div className="flex items-center gap-3 border-l border-slate-700 pl-4">
            
            {/* Shape Buttons */}
            <div className="flex bg-slate-800 rounded-lg p-1">
              {(['circle', 'square', 'triangle', 'mixed'] as ShapeType[]).map((shape) => (
                 <button
                    key={shape}
                    onClick={() => update('objectShape', shape)}
                    className={`p-1.5 rounded-md transition-colors ${
                        settings.objectShape === shape 
                        ? 'bg-cyan-500 text-slate-900 shadow-sm' 
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                    title={shape}
                 >
                    {shape === 'circle' && <Circle size={14} />}
                    {shape === 'square' && <Square size={14} />}
                    {shape === 'triangle' && <Triangle size={14} />}
                    {shape === 'mixed' && <Sliders size={14} />}
                 </button>
              ))}
            </div>

            {/* Color Picker */}
            <div className="relative w-8 h-8 overflow-hidden rounded-full border-2 border-slate-600 hover:border-cyan-400 transition-colors cursor-pointer">
               <input 
                 type="color" 
                 value={settings.objectColor}
                 onChange={(e) => update('objectColor', e.target.value)}
                 className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] p-0 border-0 cursor-pointer"
               />
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};
import React, { useState } from 'react';
import { Header } from './components/Header';
import { SimulationCard } from './components/SimulationCard';
import { GlobalSettings } from './types';
import { SIMULATION_PRESETS } from './utils/presets';

const DEFAULT_SETTINGS: GlobalSettings = {
  isPlaying: true,
  timeScale: 1.0,
  gravityMultiplier: 1.0,
  rotationSpeedMultiplier: 1.0,
  bounciness: 0.7,
  objectShape: 'circle',
  objectColor: '#22d3ee', // cyan-400
};

function App() {
  const [settings, setSettings] = useState<GlobalSettings>(DEFAULT_SETTINGS);
  const [resetKey, setResetKey] = useState(0);

  const handleReset = () => {
    setResetKey(prev => prev + 1);
    // Also reset play state if desired, but keeping it playing is usually better UX
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-cyan-500/30">
      
      <Header 
        settings={settings} 
        setSettings={setSettings} 
        onReset={handleReset}
      />

      <main className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
        <div className="mb-8 text-center md:text-left">
           <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
             Simulation Grid
           </h2>
           <p className="text-slate-400 max-w-2xl">
             All simulations run in real-time. Use the controls above to manipulate time, gravity, and physics properties across the entire grid simultaneously.
           </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SIMULATION_PRESETS.map((preset) => (
            <SimulationCard 
              key={`${preset.id}-${resetKey}`} // Changing key forces full component remount/reset
              preset={preset} 
              settings={settings} 
            />
          ))}
        </div>
      </main>
      
      <footer className="text-center py-8 text-slate-600 text-sm">
        Built with React, TypeScript, and Tailwind CSS. No external physics engines.
      </footer>
    </div>
  );
}

export default App;
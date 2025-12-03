import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import { AVAILABLE_FEATURES } from './constants';
import FeatureView from './components/FeatureView';

const App: React.FC = () => {
  const [selectedFeatureId, setSelectedFeatureId] = useState<string>(AVAILABLE_FEATURES[0].id);

  const selectedFeature = AVAILABLE_FEATURES.find(f => f.id === selectedFeatureId) || AVAILABLE_FEATURES[0];

  return (
    <div className="flex h-screen w-full bg-slate-950 overflow-hidden">
      <Sidebar 
        selectedFeatureId={selectedFeatureId} 
        onSelectFeature={setSelectedFeatureId} 
      />
      
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
        
        <header className="p-8 pb-4 z-10">
            <h2 className="text-2xl font-bold text-white mb-2">{selectedFeature.name}</h2>
            <p className="text-slate-400 max-w-2xl">{selectedFeature.description}</p>
        </header>

        <div className="flex-1 overflow-y-auto p-8 pt-4 z-10 scroll-smooth">
            <div className="max-w-4xl mx-auto">
                <FeatureView feature={selectedFeature} />
            </div>
        </div>
      </main>
    </div>
  );
};

export default App;
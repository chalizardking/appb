import React from 'react';
import { Feature } from '../types';
import { AVAILABLE_FEATURES } from '../constants';

interface SidebarProps {
  selectedFeatureId: string;
  onSelectFeature: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ selectedFeatureId, onSelectFeature }) => {
  return (
    <div className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-full">
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
          App Builder
        </h1>
        <p className="text-xs text-slate-400 mt-1">Gemini & Veo Powered</p>
      </div>
      
      <nav className="flex-1 overflow-y-auto py-4">
        {AVAILABLE_FEATURES.map((feature) => (
          <button
            key={feature.id}
            onClick={() => onSelectFeature(feature.id)}
            className={`w-full text-left px-6 py-3 transition-colors duration-200 flex items-center gap-3
              ${selectedFeatureId === feature.id 
                ? 'bg-blue-600/10 text-blue-400 border-r-2 border-blue-500' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
          >
            {/* Simple icon placeholder/mapping based on category or ID */}
            <span className="material-symbol text-lg opacity-80">
                {feature.icon === 'psychology' && '🧠'}
                {feature.icon === 'auto_awesome' && '✨'}
                {feature.icon === 'image' && '🖼️'}
                {feature.icon === 'edit' && '✏️'}
                {feature.icon === 'image_search' && '🔍'}
                {feature.icon === 'videocam' && '🎥'}
                {feature.icon === 'animation' && '🎬'}
                {feature.icon === 'video_library' && '📼'}
            </span>
            <span className="text-sm font-medium">{feature.name}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="text-xs text-slate-500 text-center">
            Powered by Google GenAI SDK
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

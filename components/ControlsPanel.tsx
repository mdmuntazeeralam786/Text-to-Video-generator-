import React from 'react';
import type { VideoOptions } from '../types';
import { ASPECT_RATIO_OPTIONS, ART_STYLE_OPTIONS, MOTION_SPEED_OPTIONS, TONE_OPTIONS } from '../constants';
import { SettingsIcon } from './icons/SettingsIcon';
import { SparklesIcon } from './icons/SparklesIcon';

interface ControlsPanelProps {
  prompt: string;
  setPrompt: (prompt: string) => void;
  videoOptions: VideoOptions;
  setVideoOptions: (options: VideoOptions) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

const ControlGroup: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
    <div>
        <label className="block text-sm font-medium text-gray-400 mb-2">{label}</label>
        {children}
    </div>
);

const SelectControl = <T extends string,>({ value, onChange, options }: { value: T; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; options: T[] }) => (
    <select
        value={value}
        onChange={onChange}
        className="w-full bg-gray-800 border border-gray-600 rounded-md py-2 px-3 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
    >
        {options.map(option => (
            <option key={option} value={option}>{option}</option>
        ))}
    </select>
);

export const ControlsPanel: React.FC<ControlsPanelProps> = ({ prompt, setPrompt, videoOptions, setVideoOptions, onGenerate, isGenerating }) => {
  const handleOptionChange = (field: keyof VideoOptions) => (e: React.ChangeEvent<HTMLSelectElement>) => {
    setVideoOptions({ ...videoOptions, [field]: e.target.value });
  };
  
  return (
    <div className="bg-gray-800/50 rounded-lg p-6 flex flex-col gap-6 h-full shadow-lg border border-gray-700">
        <h2 className="text-xl font-semibold text-gray-200">Describe Your Vision</h2>
        <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., A futuristic city at night with flying cars..."
            className="w-full h-40 bg-gray-800 border border-gray-600 rounded-md p-3 text-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition resize-none"
            disabled={isGenerating}
        />
        
        <div className="flex items-center gap-2">
            <SettingsIcon className="w-6 h-6 text-gray-400" />
            <h3 className="text-lg font-semibold text-gray-200">Customize Your Video</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ControlGroup label="Aspect Ratio">
                <SelectControl value={videoOptions.aspectRatio} onChange={handleOptionChange('aspectRatio')} options={ASPECT_RATIO_OPTIONS} />
            </ControlGroup>
            <ControlGroup label="Art Style">
                <SelectControl value={videoOptions.artStyle} onChange={handleOptionChange('artStyle')} options={ART_STYLE_OPTIONS} />
            </ControlGroup>
            <ControlGroup label="Motion Speed">
                <SelectControl value={videoOptions.motionSpeed} onChange={handleOptionChange('motionSpeed')} options={MOTION_SPEED_OPTIONS} />
            </ControlGroup>
            <ControlGroup label="Tone">
                <SelectControl value={videoOptions.tone} onChange={handleOptionChange('tone')} options={TONE_OPTIONS} />
            </ControlGroup>
        </div>

        <button
            onClick={onGenerate}
            disabled={isGenerating}
            className="mt-auto w-full flex items-center justify-center gap-3 bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:text-gray-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
        >
            {isGenerating ? (
                <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating...
                </>
            ) : (
                <>
                    <SparklesIcon className="w-5 h-5" />
                    Generate Video
                </>
            )}
        </button>
    </div>
  );
};

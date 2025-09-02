import React from 'react';
import type { GenerationStatus } from '../types';

interface VideoPlayerProps {
  status: GenerationStatus;
  videoUrl: string | null;
  error: string | null;
  loadingMessage: string;
}

const StatusIndicator: React.FC<{ icon: string; title: string; message: string; }> = ({ icon, title, message }) => (
    <div className="text-center">
        <div className="text-5xl mb-4">{icon}</div>
        <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
        <p className="text-gray-400">{message}</p>
    </div>
);

const LoadingIndicator: React.FC<{ message: string }> = ({ message }) => (
  <div className="text-center">
      <div className="relative w-20 h-20 mx-auto mb-6">
        <div className="absolute inset-0 border-4 border-indigo-500/30 rounded-full"></div>
        <div className="absolute inset-0 border-t-4 border-indigo-500 rounded-full animate-spin"></div>
      </div>
      <h3 className="text-xl font-semibold text-white mb-2">Creating Your Masterpiece</h3>
      <p className="text-gray-400 animate-pulse">{message}</p>
  </div>
);

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ status, videoUrl, error, loadingMessage }) => {
  const renderContent = () => {
    switch (status) {
      case 'generating':
      case 'polling':
        return <LoadingIndicator message={loadingMessage} />;
      case 'success':
        if (videoUrl) {
          return (
            <video src={videoUrl} controls autoPlay loop className="w-full h-full object-contain rounded-lg" />
          );
        }
        return <StatusIndicator icon="🤔" title="Something went wrong" message="Video generated but URL is missing." />;
      case 'error':
        return <StatusIndicator icon="😢" title="Generation Failed" message={error || "An unknown error occurred."} />;
      case 'idle':
      default:
        return <StatusIndicator icon="🎬" title="Your Video Awaits" message="Describe your scene and click 'Generate Video' to begin." />;
    }
  };

  return (
    <div className="bg-black rounded-lg p-2 flex items-center justify-center aspect-video h-full shadow-lg border border-gray-700 min-h-[300px] lg:min-h-0">
        <div className="w-full h-full flex items-center justify-center bg-gray-900/50 rounded-md p-4">
            {renderContent()}
        </div>
    </div>
  );
};

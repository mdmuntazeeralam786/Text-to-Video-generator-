import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { ControlsPanel } from './components/ControlsPanel';
import { VideoPlayer } from './components/VideoPlayer';
import { generateVideo } from './services/geminiService';
import * as dbService from './services/dbService';
import type { VideoOptions, GenerationStatus } from './types';
import { AspectRatio, ArtStyle, MotionSpeed, Tone } from './types';
import { POLLING_MESSAGES } from './constants';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('A majestic eagle soaring over a snow-capped mountain range during a golden hour sunset, cinematic 4K.');
  const [videoOptions, setVideoOptions] = useState<VideoOptions>({
    aspectRatio: AspectRatio.SIXTEEN_NINE,
    artStyle: ArtStyle.CINEMATIC,
    motionSpeed: MotionSpeed.NORMAL,
    tone: Tone.DRAMATIC,
  });
  const [generationStatus, setGenerationStatus] = useState<GenerationStatus>('idle');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState<string>('');

  useEffect(() => {
    // Load the last video from IndexedDB when the app starts
    const loadLastVideo = async () => {
      const lastVideo = await dbService.getLastVideo();
      if (lastVideo) {
        setPrompt(lastVideo.prompt);
        setVideoOptions(lastVideo.options);
        const url = URL.createObjectURL(lastVideo.videoBlob);
        setVideoUrl(url);
        setGenerationStatus('success');
      }
    };
    loadLastVideo();
  }, []);

  useEffect(() => {
    let messageInterval: NodeJS.Timeout;
    if (generationStatus === 'polling') {
      let messageIndex = 0;
      setLoadingMessage(POLLING_MESSAGES[messageIndex]);
      messageInterval = setInterval(() => {
        messageIndex = (messageIndex + 1) % POLLING_MESSAGES.length;
        setLoadingMessage(POLLING_MESSAGES[messageIndex]);
      }, 4000);
    }
    return () => clearInterval(messageInterval);
  }, [generationStatus]);

  const handleGenerateVideo = useCallback(async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt to generate a video.');
      return;
    }

    setGenerationStatus('generating');
    setError(null);
    setVideoUrl(null);
    setLoadingMessage('Warming up the AI director...');

    try {
      const videoUri = await generateVideo(prompt, videoOptions, () => {
        setGenerationStatus('polling');
      });
      
      const response = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch video file. Status: ${response.status}`);
      }
      const videoBlob = await response.blob();
      
      // Save the video to IndexedDB for persistence
      await dbService.saveLastVideo({ prompt, options: videoOptions, videoBlob });
      
      const objectUrl = URL.createObjectURL(videoBlob);

      setVideoUrl(objectUrl);
      setGenerationStatus('success');
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred during video generation.');
      setGenerationStatus('error');
    }
  }, [prompt, videoOptions]);

  const isGenerating = generationStatus === 'generating' || generationStatus === 'polling';

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ControlsPanel
          prompt={prompt}
          setPrompt={setPrompt}
          videoOptions={videoOptions}
          setVideoOptions={setVideoOptions}
          onGenerate={handleGenerateVideo}
          isGenerating={isGenerating}
        />
        <VideoPlayer
          status={generationStatus}
          videoUrl={videoUrl}
          error={error}
          loadingMessage={loadingMessage}
          prompt={prompt}
        />
      </main>
    </div>
  );
};

export default App;
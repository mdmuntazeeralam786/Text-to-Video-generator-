import { GoogleGenAI } from "@google/genai";
import type { VideoOptions } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const generateVideo = async (
    userPrompt: string,
    options: VideoOptions,
    onPollingStart: () => void
): Promise<string> => {
    const fullPrompt = `
        Create a video based on the following prompt: "${userPrompt}".
        
        Apply the following cinematic parameters:
        - Art Style: ${options.artStyle}
        - Aspect Ratio: ${options.aspectRatio}
        - Motion Speed: ${options.motionSpeed}
        - Tone: ${options.tone}

        The video should be ultra-realistic, cinematic 4K, with a high frame rate (24-30fps).
        Ensure natural camera movements and smooth, cinematic transitions.
        Add appropriate background music and sound effects to match the specified tone.
    `;

    let operation = await ai.models.generateVideos({
        model: 'veo-2.0-generate-001',
        prompt: fullPrompt,
        config: {
            numberOfVideos: 1
        }
    });

    onPollingStart();

    while (!operation.done) {
        await sleep(10000); // Poll every 10 seconds
        try {
            operation = await ai.operations.getVideosOperation({ operation: operation });
        } catch (error) {
            console.error("Error during polling:", error);
            throw new Error("Failed to get video generation status. The operation may have timed out or failed.");
        }
    }
    
    if (!operation.response?.generatedVideos?.[0]?.video?.uri) {
        console.error("API response missing video URI", operation);
        throw new Error("Video generation completed, but no video URL was returned.");
    }

    return operation.response.generatedVideos[0].video.uri;
};

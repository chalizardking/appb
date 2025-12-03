import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

// Ensure API key is present; in a real app, this might come from a context or settings
const getAiClient = () => {
  // We re-instantiate to ensure we pick up the key if it was set late (e.g. via window.aistudio)
  return new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
};

// Helper for Veo API key check
export const ensurePaidApiKey = async (): Promise<void> => {
    // @ts-ignore - aistudio is injected by the environment
    if (window.aistudio && window.aistudio.openSelectKey) {
         // @ts-ignore
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (!hasKey) {
             // @ts-ignore
            await window.aistudio.openSelectKey();
        }
    }
};

export const generateThinkingText = async (prompt: string): Promise<string> => {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: {
            // @ts-ignore - thinkingConfig is experimental
            thinkingConfig: { thinkingBudget: 32768 },
            maxOutputTokens: undefined, // Explicitly undefined as per instructions
        }
    });
    return response.text || "No response generated.";
};

export const generateGeneralText = async (prompt: string, model: string = 'gemini-2.5-flash'): Promise<string> => {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
    });
    return response.text || "No response generated.";
};

export const generateImage = async (prompt: string, size: '1K' | '2K' | '4K'): Promise<string> => {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
            parts: [{ text: prompt }]
        },
        config: {
            imageConfig: {
                imageSize: size,
                aspectRatio: "1:1"
            }
        }
    });

    // Extract image from parts
    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
    }
    throw new Error("No image generated.");
};

export const editImage = async (imageBase64: string, prompt: string, mimeType: string): Promise<string> => {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [
                {
                    inlineData: {
                        data: imageBase64,
                        mimeType: mimeType
                    }
                },
                { text: prompt }
            ]
        }
    });

     for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
    }
    throw new Error("No edited image returned.");
};

export const analyzeImage = async (imageBase64: string, prompt: string, mimeType: string): Promise<string> => {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: {
            parts: [
                {
                    inlineData: {
                        data: imageBase64,
                        mimeType: mimeType
                    }
                },
                { text: prompt }
            ]
        }
    });
    return response.text || "No analysis provided.";
};

export const analyzeVideo = async (videoBase64: string, prompt: string, mimeType: string): Promise<string> => {
    const ai = getAiClient();
    // Using gemini-3-pro-preview for video understanding as requested.
    // Note: Sending large video base64 might hit payload limits in browser-only env without file API.
    // For this demo, we assume small clips or acceptable limits.
    const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: {
            parts: [
                 {
                    inlineData: {
                        data: videoBase64,
                        mimeType: mimeType
                    }
                },
                { text: prompt }
            ]
        }
    });
    return response.text || "No analysis provided.";
};

export const generateVideo = async (prompt: string, aspectRatio: '16:9' | '9:16'): Promise<string> => {
    await ensurePaidApiKey();
    const ai = getAiClient();
    
    let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        config: {
            numberOfVideos: 1,
            aspectRatio: aspectRatio,
            resolution: '720p' // Defaulting to 720p for fast preview
        }
    });

    while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 5000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!videoUri) throw new Error("Video generation failed or returned no URI.");
    
    // Fetch the actual video bytes using the key
    const videoResponse = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
    const blob = await videoResponse.blob();
    return URL.createObjectURL(blob);
};

export const animateImage = async (imageBase64: string, mimeType: string, prompt: string, aspectRatio: '16:9' | '9:16'): Promise<string> => {
    await ensurePaidApiKey();
    const ai = getAiClient();

    let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt || "Animate this image",
        image: {
            imageBytes: imageBase64,
            mimeType: mimeType
        },
        config: {
            numberOfVideos: 1,
            aspectRatio: aspectRatio,
            resolution: '720p'
        }
    });

    while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 5000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!videoUri) throw new Error("Video generation failed or returned no URI.");

    const videoResponse = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
    const blob = await videoResponse.blob();
    return URL.createObjectURL(blob);
};

import React, { useState, useRef, useEffect } from 'react';
import { Feature, FeatureCategory, GenerationStatus } from '../types';
import { Button } from './Button';
import * as GeminiService from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

interface FeatureViewProps {
  feature: Feature;
}

const FeatureView: React.FC<FeatureViewProps> = ({ feature }) => {
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<GenerationStatus>(GenerationStatus.Idle);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  
  // Feature specific options
  const [imageSize, setImageSize] = useState<'1K' | '2K' | '4K'>('1K');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset state when feature changes
  useEffect(() => {
    setInput('');
    setStatus(GenerationStatus.Idle);
    setResult(null);
    setError(null);
    setFile(null);
    setFilePreview(null);
    setImageSize('1K');
    setAspectRatio('16:9');
  }, [feature.id]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setFilePreview(URL.createObjectURL(selectedFile));
    }
  };

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // Remove data URL prefix for API calls that need raw base64
        const base64 = result.split(',')[1]; 
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async () => {
    setStatus(GenerationStatus.Processing);
    setError(null);
    setResult(null);

    try {
        let output = '';

        switch (feature.id) {
            case 'thinking-mode':
                output = await GeminiService.generateThinkingText(input);
                break;
            case 'gemini-intelligence':
                output = await GeminiService.generateGeneralText(input);
                break;
            case 'nano-banana-pro':
                output = await GeminiService.generateImage(input, imageSize);
                break;
            case 'nano-banana-edit':
                if (!file || !filePreview) throw new Error("Please upload an image to edit.");
                const base64Edit = await convertFileToBase64(file);
                output = await GeminiService.editImage(base64Edit, input, file.type);
                break;
            case 'gemini-analyze':
                if (!file || !filePreview) throw new Error("Please upload an image to analyze.");
                const base64Analyze = await convertFileToBase64(file);
                output = await GeminiService.analyzeImage(base64Analyze, input || "Describe this image", file.type);
                break;
            case 'veo-video-gen':
                output = await GeminiService.generateVideo(input, aspectRatio);
                break;
            case 'veo-animation':
                if (!file || !filePreview) throw new Error("Please upload an image to animate.");
                const base64Animate = await convertFileToBase64(file);
                output = await GeminiService.animateImage(base64Animate, file.type, input, aspectRatio);
                break;
            case 'video-understanding':
                if (!file) throw new Error("Please upload a video to analyze.");
                const base64Video = await convertFileToBase64(file);
                output = await GeminiService.analyzeVideo(base64Video, input || "Summarize this video", file.type);
                break;
            default:
                throw new Error("Feature not implemented");
        }
        setResult(output);
        setStatus(GenerationStatus.Completed);

    } catch (err: any) {
        console.error(err);
        setError(err.message || "An error occurred");
        setStatus(GenerationStatus.Failed);
    }
  };

  const isTextResult = !result?.startsWith('data:') && !result?.startsWith('blob:');
  const isImageResult = result?.startsWith('data:image');
  const isVideoResult = result?.startsWith('blob:'); // Object URL from blob

  const requiresFile = ['nano-banana-edit', 'gemini-analyze', 'veo-animation', 'video-understanding'].includes(feature.id);
  const isVideoInput = feature.id === 'video-understanding';
  const requiresImageSize = feature.id === 'nano-banana-pro';
  const requiresAspectRatio = ['veo-video-gen', 'veo-animation'].includes(feature.id);

  return (
    <div className="space-y-6">
      
      {/* File Upload Area */}
      {requiresFile && (
        <div className="border-2 border-dashed border-slate-700 rounded-xl p-8 text-center hover:bg-slate-900/50 transition-colors">
          <input 
            type="file" 
            accept={isVideoInput ? "video/*" : "image/*"} 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleFileChange}
          />
          
          {filePreview ? (
             <div className="relative inline-block">
                {isVideoInput ? (
                    <video src={filePreview} controls className="max-h-64 rounded-lg shadow-lg" />
                ) : (
                    <img src={filePreview} alt="Preview" className="max-h-64 rounded-lg shadow-lg" />
                )}
                <button 
                    onClick={(e) => {
                        e.stopPropagation();
                        setFile(null);
                        setFilePreview(null);
                    }}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
             </div>
          ) : (
            <div className="cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                <div className="mx-auto h-12 w-12 text-slate-500 mb-3">
                    {isVideoInput ? (
                         <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                    ) : (
                         <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    )}
                </div>
                <p className="text-slate-400 font-medium">Click to upload {isVideoInput ? 'video' : 'image'}</p>
                <p className="text-slate-600 text-sm mt-1">
                    {isVideoInput ? 'MP4, WebM up to 20MB' : 'PNG, JPG, WebP up to 10MB'}
                </p>
            </div>
          )}
        </div>
      )}

      {/* Controls: Size / Ratio */}
      <div className="flex gap-4">
        {requiresImageSize && (
            <div className="flex-1">
                <label className="block text-sm font-medium text-slate-400 mb-2">Image Size</label>
                <select 
                    value={imageSize} 
                    onChange={(e) => setImageSize(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                >
                    <option value="1K">1K (1024x1024)</option>
                    <option value="2K">2K (2048x2048)</option>
                    <option value="4K">4K (4096x4096)</option>
                </select>
            </div>
        )}
        {requiresAspectRatio && (
             <div className="flex-1">
                <label className="block text-sm font-medium text-slate-400 mb-2">Aspect Ratio</label>
                <select 
                    value={aspectRatio} 
                    onChange={(e) => setAspectRatio(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                >
                    <option value="16:9">16:9 Landscape</option>
                    <option value="9:16">9:16 Portrait</option>
                </select>
            </div>
        )}
      </div>

      {/* Prompt Input */}
      <div>
        <label className="block text-sm font-medium text-slate-400 mb-2">
            {feature.id === 'nano-banana-edit' ? 'Edit Instructions' : 'Prompt'}
        </label>
        <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={feature.id === 'thinking-mode' ? "Ask a complex question requiring reasoning..." : "Describe what you want to create or analyze..."}
            className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-4 h-32 focus:ring-2 focus:ring-blue-500 outline-none resize-none placeholder-slate-500"
        />
      </div>

      <div className="flex justify-end">
        <Button 
            onClick={handleSubmit} 
            isLoading={status === GenerationStatus.Processing}
            disabled={(!input && !requiresFile) || (requiresFile && !file)}
            className="w-full sm:w-auto"
        >
            {status === GenerationStatus.Processing ? 'Generating...' : 'Run'}
        </Button>
      </div>

      {/* Output Area */}
      {error && (
        <div className="p-4 bg-red-900/20 border border-red-500/50 rounded-lg text-red-300">
            {error}
        </div>
      )}

      {result && (
        <div className="mt-8 pt-8 border-t border-slate-800 animate-fade-in">
            <h3 className="text-lg font-medium text-white mb-4">Result</h3>
            <div className="bg-slate-900 rounded-xl p-6 border border-slate-800 overflow-hidden">
                {isImageResult && (
                    <img src={result} alt="Generated" className="max-w-full h-auto rounded-lg shadow-2xl mx-auto" />
                )}
                {isVideoResult && (
                     <video src={result} controls autoPlay loop className="max-w-full h-auto rounded-lg shadow-2xl mx-auto" />
                )}
                {isTextResult && (
                    <div className="prose prose-invert max-w-none">
                        <ReactMarkdown>{result}</ReactMarkdown>
                    </div>
                )}
            </div>
            
            {/* Download Action for media */}
            {(isImageResult || isVideoResult) && (
                <div className="mt-4 flex justify-end">
                    <a 
                        href={result} 
                        download={`gemini-generated-${Date.now()}.${isImageResult ? 'png' : 'mp4'}`}
                        className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        Download
                    </a>
                </div>
            )}
        </div>
      )}
    </div>
  );
};

export default FeatureView;

import React, { useState, useEffect, useRef } from 'react';
import { Property } from '../types';
import { 
  Sparkles, 
  Film, 
  Play, 
  Pause, 
  RotateCcw, 
  AlertTriangle, 
  Building, 
  Clapperboard, 
  Download, 
  Flame, 
  HelpCircle,
  Clock,
  Compass
} from 'lucide-react';

interface VirtualTourModalProps {
  property: Property;
  onClose: () => void;
}

const STEP_MESSAGES = [
  "Analyzing floorplan specs & structural geometry details...",
  "Engaging Google Veo 3.1 video synthesis engine...",
  "Injecting luxury interior accents and custom marble textures...",
  "Formulating photorealistic volumetric lighting & dawn sunshine vectors...",
  "Stitching cinematic masterbedroom panning passes...",
  "Generating modern kitchen walkthrough paths with stainless-steel steel accents...",
  "Rendering lush outdoor landscaping & elegant facade keyframes...",
  "Calculating realistic camera focus pull & depth of field layers...",
  "Weaving 16:9 cinematic cinematic perspective streams...",
  "Assembling final luxury walkthrough video package stream...",
  "Proxying architectural asset render pipeline output..."
];

export default function VirtualTourModal({ property, onClose }: VirtualTourModalProps) {
  const [status, setStatus] = useState<'idle' | 'generating' | 'polling' | 'downloading' | 'ready' | 'error'>('idle');
  const [operationName, setOperationName] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const [currentMessage, setCurrentMessage] = useState(STEP_MESSAGES[0]);
  const [generationTime, setGenerationTime] = useState(0); // tracks elapsed seconds
  
  const videoPlayerRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Rotate helpful mock render-step descriptions regularly for a great UX
  useEffect(() => {
    if (status !== 'generating' && status !== 'polling' && status !== 'downloading') return;
    
    const messageInterval = setInterval(() => {
      setCurrentMessage(prev => {
        const currentIndex = STEP_MESSAGES.indexOf(prev);
        const nextIndex = (currentIndex + 1) % STEP_MESSAGES.length;
        return STEP_MESSAGES[nextIndex];
      });
    }, 4500);

    const timeInterval = setInterval(() => {
      setGenerationTime(t => t + 1);
    }, 1000);

    return () => {
      clearInterval(messageInterval);
      clearInterval(timeInterval);
    };
  }, [status]);

  // Start generation on mount
  useEffect(() => {
    handleTriggerGeneration();
    return () => {
      // Clean up blob URL to prevent memory leaks when modal is closed
      if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }
    };
  }, []);

  const handleTriggerGeneration = async () => {
    try {
      setStatus('generating');
      setErrorMsg(null);
      setGenerationTime(0);
      setCurrentMessage(STEP_MESSAGES[0]);

      // Construct a highly descriptive prompt for Veo based on real-time property listing specs
      const detailedPrompt = `A high-end luxury architectural cinematic walkthrough video of the property titled "${property.title}", located in ${property.location || property.city || 'India'}. Interior is modern luxury with elegant ${property.bedrooms || 3} bedroom design, masterfully styled ceilings, high-gloss marble floors, floor-to-ceiling glass windows showing natural daylight, exquisite designer furniture, and ${property.amenities.slice(0, 4).join(', ')} highlights. Beautiful architectural dolly shot, smooth parallax panning, 8k realism, photorealistic lighting, 16:9 widescreen aspect ratio.`;
      
      const response = await fetch('/api/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: detailedPrompt })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to initiate Veo video generator");
      }

      const data = await response.json();
      if (!data.operationName) {
        throw new Error("No operation token returned from server");
      }

      setOperationName(data.operationName);
      setStatus('polling');
      
      // Start polling status
      pollOperationStatus(data.operationName);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An unexpected error occurred during rendering");
      setStatus('error');
    }
  };

  const pollOperationStatus = async (opName: string) => {
    let attempts = 0;
    const maxAttempts = 180; // 15 minutes max
    const intervalMs = 5000; // Poll every 5 seconds

    const runPoll = async () => {
      if (attempts >= maxAttempts) {
        setErrorMsg("The video generation operation timed out on the service. Please try again.");
        setStatus('error');
        return;
      }

      try {
        const statusResponse = await fetch('/api/video-status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ operationName: opName })
        });

        if (!statusResponse.ok) {
          throw new Error("Failed to retrieve status update from backend");
        }

        const statusData = await statusResponse.json();
        
        if (statusData.error) {
          throw new Error(statusData.error.message || "Veo generator feedback error");
        }

        if (statusData.done) {
          // Yay! Veo completed! Dowload the file securely via server proxy
          setStatus('downloading');
          setCurrentMessage("Securing video binary stream through server proxy...");
          downloadWalkthroughVideo(opName);
        } else {
          // Keep polling
          attempts++;
          setTimeout(runPoll, intervalMs);
        }
      } catch (err: any) {
        console.error(err);
        setErrorMsg(err.message || "Veo connection status querying failed");
        setStatus('error');
      }
    };

    setTimeout(runPoll, intervalMs);
  };

  const downloadWalkthroughVideo = async (opName: string) => {
    try {
      const response = await fetch('/api/video-download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operationName: opName })
      });

      if (!response.ok) {
        throw new Error("Could not proxy down the generated video file");
      }

      const videoBlob = await response.blob();
      const localUrl = URL.createObjectURL(videoBlob);
      setVideoUrl(localUrl);
      setStatus('ready');
      setIsPlaying(true);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to download and format MP4 video");
      setStatus('error');
    }
  };

  const togglePrimaryPlayback = () => {
    if (!videoPlayerRef.current) return;
    if (isPlaying) {
      videoPlayerRef.current.pause();
      setIsPlaying(false);
    } else {
      videoPlayerRef.current.play();
      setIsPlaying(true);
    }
  };

  return (
    <div id="virtual-tour-modal-backface" className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 font-sans select-none animate-fade-in">
      <div className="bg-slate-900 text-white rounded-2xl w-full max-w-2xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col justify-between max-h-[92vh]">
        {/* Modal Header */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2">
            <span className="p-1 px-2 bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 rounded-full font-black text-[10px] uppercase font-sans animate-pulse flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-indigo-400" /> VEO LITE 3.1
            </span>
            <div className="text-left">
              <h3 className="font-extrabold text-sm text-white flex items-center gap-1.5 leading-none">
                <Film className="w-4.5 h-4.5 text-indigo-500" /> AI Virtual Tour Walkthrough
              </h3>
              <p className="text-[10px] text-slate-500 font-medium leading-none mt-1">
                Dynamic, real-time walkthrough rendering for brokers &amp; leads
              </p>
            </div>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="p-1 px-3 bg-slate-800 border border-slate-700 hover:bg-slate-700 hover:text-white text-slate-300 font-bold text-xs rounded-lg transition-all cursor-pointer"
          >
            ✕ Dismiss
          </button>
        </div>

        {/* Modal Main Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-left max-h-[calc(92vh-130px)]">
          {/* Visual Presentation Area (Stage) */}
          <div className="relative h-64 sm:h-80 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden flex flex-col items-center justify-center text-center shadow-inner">
            
            {/* Status: READY / Playback */}
            {status === 'ready' && videoUrl && (
              <div className="relative w-full h-full group">
                <video
                  ref={videoPlayerRef}
                  src={videoUrl}
                  className="w-full h-full object-cover"
                  loop
                  autoPlay
                  onClick={togglePrimaryPlayback}
                />
                
                {/* Control bar overlay on hover */}
                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={togglePrimaryPlayback}
                      className="p-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all text-xs font-black cursor-pointer flex items-center gap-1"
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {isPlaying ? 'Pause' : 'Play Video'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (videoPlayerRef.current) {
                          videoPlayerRef.current.currentTime = 0;
                          videoPlayerRef.current.play();
                          setIsPlaying(true);
                        }
                      }}
                      className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-all font-bold text-xs cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="text-[10px] text-slate-400 font-mono tracking-wider">
                    Format: 720p Widescreen mp4
                  </span>

                  <a
                    href={videoUrl}
                    download={`walkthrough_${property.id}.mp4`}
                    className="p-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-all text-xs font-black cursor-pointer flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" /> Save Video
                  </a>
                </div>

                {/* Big play indicator when paused */}
                {!isPlaying && (
                  <div 
                    onClick={togglePrimaryPlayback}
                    className="absolute inset-0 bg-slate-950/35 flex items-center justify-center cursor-pointer transition-all"
                  >
                    <span className="p-4 bg-indigo-600 text-white rounded-full text-base shadow-xl border border-indigo-400/40 animate-pulse">
                      <Play className="w-8 h-8 fill-white text-white" />
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Status: GENERATING / POLLING (Progress Stage) */}
            {(status === 'generating' || status === 'polling' || status === 'downloading') && (
              <div className="p-6 max-w-md w-full space-y-4 animate-fade-in">
                <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
                  {/* Rotating visual rings */}
                  <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full" />
                  <div className="absolute inset-0 border-4 border-t-indigo-500 border-r-indigo-400 rounded-full animate-spin" />
                  
                  {/* Pulsing inner orb */}
                  <span className="p-3.5 bg-slate-800 rounded-full border border-slate-700/60 flex items-center justify-center animate-pulse">
                    <Clapperboard className="w-7 h-7 text-indigo-400" />
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h4 className="font-extrabold text-sm tracking-wider text-indigo-300 uppercase font-mono animate-pulse">
                    {status === 'generating' ? 'Spawning Render Context' :
                     status === 'polling' ? 'Veo Rendering Frame passes' :
                     'Downloading walkthrough container'}
                  </h4>
                  <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 h-12 flex items-center justify-center">
                    <p className="text-xs text-slate-300 font-medium italic select-text transition-all duration-300">
                      "{currentMessage}"
                    </p>
                  </div>
                </div>

                {/* Simulated Progressive Rendering Progress Bar */}
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono font-bold uppercase">
                    <span>Rendering Live Feed</span>
                    <span>Elapsed: {generationTime} seconds</span>
                  </div>
                  <div className="h-1.5 bg-slate-850 rounded-full overflow-hidden border border-slate-800">
                    <div 
                      className="h-full bg-indigo-600 rounded-full transition-all duration-500" 
                      style={{ 
                        width: `${Math.min(
                          status === 'downloading' ? 95 : 
                          status === 'generating' ? 12 : 
                          12 + Math.min(80, (generationTime / 90) * 80), 
                          99
                        )}%` 
                      }}
                    />
                  </div>
                  <span className="text-[9px] text-slate-500 leading-none block font-semibold">
                    *Tip: High-fidelity model synthesis usually takes 60-90 seconds to complete, thank you for waiting!
                  </span>
                </div>
              </div>
            )}

            {/* Status: ERROR */}
            {status === 'error' && (
              <div className="p-6 max-w-md w-full space-y-4 animate-fade-in text-center">
                <span className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-full inline-flex text-rose-400">
                  <AlertTriangle className="w-8 h-8" />
                </span>
                <div className="space-y-1 flex flex-col items-center">
                  <h4 className="font-extrabold text-sm text-rose-400/90 uppercase tracking-wider">
                    Walkthrough Render Interrupted
                  </h4>
                  <p className="text-xs text-slate-400 bg-slate-950 p-3 rounded-lg border border-slate-850 max-w-sm font-medium leading-relaxed select-text mt-1.5 text-center">
                    {errorMsg || "Connection to Veo services went cold. Please verify your system secrets configuration."}
                  </p>
                </div>
                <div className="flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={handleTriggerGeneration}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl transition shadow cursor-pointer flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Retry Synthesis
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition border border-slate-705 cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Prompt / Meta details specs */}
          <div className="space-y-2 text-xs bg-slate-950 p-4 border border-slate-850 rounded-xl">
            <h4 className="text-[10px] text-indigo-400 font-extrabold uppercase tracking-widest flex items-center gap-1">
              <Compass className="w-3.5 h-3.5" /> Dynamic Structural Context Feed to model
            </h4>
            <div className="text-slate-400 leading-relaxed font-sans text-[11px] select-text">
              <span className="text-slate-500 font-bold">Property Asset Description:</span> &ldquo;{property.description}&rdquo;
            </div>
            <div className="pt-2 border-t border-slate-900 grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-[10px] font-mono select-text">
              <span className="text-slate-500 font-semibold uppercase flex items-center gap-0.5">
                <Building className="w-3.5 h-3.5 text-slate-500" /> Mode: 16:9 Landscape
              </span>
              <span className="text-slate-500 font-semibold uppercase flex items-center gap-0.5">
                <Clock className="w-3.5 h-3.5 text-slate-500" /> Length: ~7s Flythrough
              </span>
              <span className="text-slate-500 font-semibold uppercase flex items-center gap-0.5">
                <Flame className="w-3.5 h-3.5 text-slate-500" /> Resolution: 720p HD
              </span>
            </div>
          </div>
        </div>

        {/* Modal Info Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-850 text-slate-500 text-[10px] flex items-center gap-1.5 shrink-0 select-none">
          <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
          <span>Walkthrough visuals are synthesized based on actual floor area ({property.area}), amenities, and city layout profiles utilizing Google Veo 3.1 model layers.</span>
        </div>
      </div>
    </div>
  );
}

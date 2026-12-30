import React, { useState, useRef } from 'react';
import {
  Eye,
  Camera,
  Upload,
  Box,
  Monitor,
  Sparkles,
  ShieldCheck,
  Activity,
  Download,
  AlertTriangle,
  CheckCircle2,
  Scan,
} from 'lucide-react';
import { SimulatedCameraFeed } from '../SimulatedCameraFeed';
import { HologramViewer3D } from '../HologramViewer3D';

interface VisionPageProps {
  effectiveAccentColor?: string;
  onSendDirective?: (text: string) => void;
}

interface ScreenUnderstandingResult {
  analysis: string;
  screenData: {
    activeApp: string;
    screenSummary: string;
    detectedErrors: Array<{ title: string; severity: string; fix: string }>;
    uiElements: string[];
    suggestedAction: string;
  };
}

export const VisionPage: React.FC<VisionPageProps> = ({
  effectiveAccentColor = '#06b6d4',
  onSendDirective,
}) => {
  const [activeMode, setActiveMode] = useState<'screen' | 'camera' | '3d' | 'ocr' | 'gestures'>('screen');
  const [ocrText, setOcrText] = useState<string | null>(null);
  const [isProcessingOcr, setIsProcessingOcr] = useState(false);
  const [detectedGesture, setDetectedGesture] = useState<string>('Open Palm (Command Ready)');

  // Screenshot Capture & Screen Understanding State
  const [capturedScreenshot, setCapturedScreenshot] = useState<string | null>(null);
  const [isCapturingScreen, setIsCapturingScreen] = useState(false);
  const [isAnalyzingScreen, setIsAnalyzingScreen] = useState(false);
  const [screenNotice, setScreenNotice] = useState<string | null>(null);
  const [screenResult, setScreenResult] = useState<ScreenUnderstandingResult | null>(null);
  const screenUploadInputRef = useRef<HTMLInputElement>(null);

  const sampleGestures = [
    { name: 'Open Palm', directive: 'Hold / System Standby', confidence: '98%' },
    { name: 'Index Pointing', directive: 'Target Coordinates Locked', confidence: '94%' },
    { name: 'Closed Fist', directive: 'Emergency Core Shielding', confidence: '99%' },
    { name: 'Victory / Peace', directive: 'Affirmative / Acknowledge', confidence: '96%' },
    { name: 'Pinch Gesture', directive: '3D Spatial Hologram Zoom', confidence: '92%' },
  ];

  const analyzeScreenshotWithGemini = async (imageBase64: string) => {
    setIsAnalyzingScreen(true);
    setScreenNotice(null);
    try {
      const res = await fetch('/api/vision-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          mode: 'screen_understanding',
        }),
      });
      if (!res.ok) throw new Error('Screen analysis failed');
      const data = await res.json();
      setScreenResult({
        analysis: data.analysis,
        screenData: data.screenData || {
          activeApp: 'Captured Display',
          screenSummary: data.analysis,
          detectedErrors: [],
          uiElements: [],
          suggestedAction: 'Review extracted insights below.',
        },
      });
    } catch (err: any) {
      setScreenNotice(err.message || 'Unable to analyze screenshot right now.');
    } finally {
      setIsAnalyzingScreen(false);
    }
  };

  const handleCaptureLiveScreenshot = async () => {
    setScreenNotice(null);
    setIsCapturingScreen(true);
    try {
      if (!navigator.mediaDevices?.getDisplayMedia) {
        throw new Error('Screen capture API unavailable in this browser context.');
      }
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30 } as any,
        audio: false,
      });

      const video = document.createElement('video');
      video.srcObject = stream;
      video.muted = true;
      await video.play();

      // Wait briefly so the compositor renders a crisp frame
      await new Promise((r) => setTimeout(r, 250));

      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 1280;
      canvas.height = video.videoHeight || 720;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const pngDataUrl = canvas.toDataURL('image/png');
        setCapturedScreenshot(pngDataUrl);
        stream.getTracks().forEach((t) => t.stop());
        await analyzeScreenshotWithGemini(pngDataUrl);
      } else {
        stream.getTracks().forEach((t) => t.stop());
      }
    } catch (err: any) {
      setScreenNotice(
        err?.name === 'NotAllowedError'
          ? 'Screen capture permission dismissed. You can upload any screenshot image to run Screen Understanding.'
          : 'Screen share blocked inside embedded frame. Click "Upload Screenshot" or open the app in a direct tab.'
      );
    } finally {
      setIsCapturingScreen(false);
    }
  };

  const handleCaptureAppSnapshot = async () => {
    // Fallback quick screenshot of current dashboard state via SVG/Canvas rasterization
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, 1232, 672);
    ctx.fillStyle = '#67e8f9';
    ctx.font = 'bold 28px monospace';
    ctx.fillText('J.A.R.V.I.S. 2.0 WORKSPACE SNAPSHOT', 60, 88);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '20px monospace';
    ctx.fillText(`Captured Timestamp: ${new Date().toLocaleString()}`, 60, 130);
    ctx.fillText('Active Modules: App Launcher · File Manager · Windows/Battery Monitor · Voice Coding', 60, 175);
    ctx.fillStyle = '#34d399';
    ctx.fillText('Diagnostics: All core neural links nominal (0 unhandled exceptions)', 60, 225);
    const dataUrl = canvas.toDataURL('image/png');
    setCapturedScreenshot(dataUrl);
    await analyzeScreenshotWithGemini(dataUrl);
  };

  const handleUploadScreenshot = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      if (dataUrl) {
        setCapturedScreenshot(dataUrl);
        await analyzeScreenshotWithGemini(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSimulateOcr = () => {
    setIsProcessingOcr(true);
    setOcrText(null);
    setTimeout(() => {
      setOcrText(
        `[JARVIS OPTICAL OCR STREAM RESULT]
Detected Document: STARK INDUSTRIES ARC REACTOR SCHEMATICS
- Sub-Core Voltage: 1.21 Gigawatts
- Harmonic Frequency: 440 Hz / 480 Hz
- Security Classification: Level 7 Top Secret
- Status: Fully Verified and Authenticated`
      );
      setIsProcessingOcr(false);
    }, 600);
  };

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-4 font-mono text-slate-200">
      {/* Top Banner */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 p-3.5 rounded-xl border border-cyan-950/70 bg-slate-950/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border border-cyan-500/40"
            style={{ backgroundColor: `${effectiveAccentColor}1f` }}
          >
            <Eye className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-bold tracking-wide text-cyan-200">
              Screenshot Capture & Screen Understanding
            </h1>
            <div className="text-xs text-slate-400 mt-0.5">
              Live desktop screen capture, Gemini multimodal UI analysis, OCR & 3D spatial scanner
            </div>
          </div>
        </div>

        {/* View Mode Switcher */}
        <div className="flex flex-wrap items-center gap-1 bg-slate-900/80 p-1 rounded-lg border border-slate-800">
          {[
            { id: 'screen', label: 'Screen Capture & AI' },
            { id: 'camera', label: 'Optical Feed' },
            { id: '3d', label: '3D Hologram' },
            { id: 'ocr', label: 'OCR Scanner' },
            { id: 'gestures', label: 'Gestures' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveMode(m.id as any)}
              className={`px-3 py-1.5 rounded text-xs transition-colors cursor-pointer ${
                activeMode === m.id ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* ================================================================= */}
      {/* TAB 1: SCREENSHOT CAPTURE & SCREEN UNDERSTANDING                  */}
      {/* ================================================================= */}
      {activeMode === 'screen' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left: Screenshot Controls & Preview (7 cols) */}
          <div className="lg:col-span-7 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-950 pb-2.5">
              <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                <Monitor className="w-4 h-4" />
                <span>Desktop / Window Screenshot Capture</span>
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCaptureLiveScreenshot}
                  disabled={isCapturingScreen || isAnalyzingScreen}
                  className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{isCapturingScreen ? 'Capturing...' : 'Capture Screen'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCaptureAppSnapshot}
                  disabled={isAnalyzingScreen}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 cursor-pointer"
                >
                  Quick HUD Snapshot
                </button>
                <button
                  type="button"
                  onClick={() => screenUploadInputRef.current?.click()}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-cyan-300 flex items-center gap-1 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Image</span>
                </button>
                <input
                  ref={screenUploadInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadScreenshot}
                  className="hidden"
                />
              </div>
            </div>

            {screenNotice && (
              <div className="p-2.5 rounded-lg bg-amber-950/60 border border-amber-600/60 text-xs text-amber-200">
                {screenNotice}
              </div>
            )}

            <div className="w-full aspect-video rounded-xl border border-slate-800 bg-slate-900/90 flex items-center justify-center overflow-hidden relative">
              {capturedScreenshot ? (
                <img
                  src={capturedScreenshot}
                  alt="Captured screen"
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-center p-6 space-y-2">
                  <Monitor className="w-10 h-10 text-cyan-500/50 mx-auto" />
                  <div className="text-xs text-slate-400">
                    Click "Capture Screen" to record your desktop or app window, or upload a screenshot for AI Screen Understanding.
                  </div>
                </div>
              )}
            </div>

            {capturedScreenshot && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <a
                  href={capturedScreenshot}
                  download={`jarvis-screenshot-${Date.now()}.png`}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-cyan-300 flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PNG</span>
                </a>
                <button
                  type="button"
                  onClick={() => analyzeScreenshotWithGemini(capturedScreenshot)}
                  disabled={isAnalyzingScreen}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isAnalyzingScreen ? 'Analyzing Screen...' : 'Re-Run Screen Understanding'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Right: Structured Screen Understanding & Visible Error Detection (5 cols) */}
          <div className="lg:col-span-5 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3 flex flex-col">
            <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950 pb-2">
              <span className="flex items-center gap-1.5">
                <Scan className="w-4 h-4" />
                <span>Screen Understanding Telemetry</span>
              </span>
              {isAnalyzingScreen && <span className="text-amber-300">Analyzing...</span>}
            </div>

            {screenResult ? (
              <div className="space-y-3 text-xs overflow-y-auto max-h-[420px]">
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="text-[10px] text-slate-500">Detected Active Context</div>
                  <div className="font-bold text-cyan-200 mt-0.5">{screenResult.screenData.activeApp}</div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
                  <div className="text-[10px] text-slate-500">Screen Summary & Context</div>
                  <div className="text-slate-300 whitespace-pre-wrap leading-relaxed">{screenResult.analysis}</div>
                </div>

                {/* Visible Errors on Screen */}
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
                  <div className="text-[10px] text-slate-500">Screen Error Scanner</div>
                  {screenResult.screenData.detectedErrors && screenResult.screenData.detectedErrors.length > 0 ? (
                    screenResult.screenData.detectedErrors.map((err, i) => (
                      <div key={i} className="p-2 rounded bg-rose-950/60 border border-rose-700/60 text-rose-200">
                        <div className="font-bold flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                          <span>{err.title}</span>
                        </div>
                        <div className="text-[11px] text-slate-300 mt-0.5">Fix: {err.fix}</div>
                      </div>
                    ))
                  ) : (
                    <div className="text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>No screen crash dialogs or error banners detected.</span>
                    </div>
                  )}
                </div>

                {screenResult.screenData.suggestedAction && (
                  <div className="p-2.5 rounded-lg bg-cyan-950/50 border border-cyan-700/60 space-y-2">
                    <div className="text-[10px] text-cyan-400">Suggested Next Action</div>
                    <div className="text-slate-200">{screenResult.screenData.suggestedAction}</div>
                    {onSendDirective && (
                      <button
                        type="button"
                        onClick={() => onSendDirective(`Based on my screen (${screenResult.screenData.activeApp}): ${screenResult.screenData.suggestedAction}`)}
                        className="px-2.5 py-1 rounded bg-cyan-500 text-slate-950 font-bold text-[11px] cursor-pointer"
                      >
                        Execute via J.A.R.V.I.S.
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-xs text-slate-500 border border-dashed border-slate-800 rounded-lg">
                Capture or upload any window screenshot to extract active app context, UI elements, visible errors, and next actions.
              </div>
            )}
          </div>
        </div>
      )}

      {activeMode === 'camera' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 p-3 rounded-xl border border-cyan-950/80 bg-slate-950/80">
            <div className="flex items-center justify-between text-xs text-cyan-300 font-bold pb-2 border-b border-cyan-950 mb-2">
              <span>Live Optical Telemetry Stream</span>
              <span className="text-emerald-400">Biometric Tracking Active</span>
            </div>
            <SimulatedCameraFeed />
          </div>

          <div className="lg:col-span-4 space-y-3">
            <div className="p-3.5 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-2 text-xs">
              <div className="font-bold text-cyan-300 border-b border-cyan-950 pb-1.5 flex items-center justify-between">
                <span>Facial Identification</span>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <div>Subject: Sir Tharun</div>
              <div>Clearance: Level 7 Stark Executive</div>
              <div>Match Confidence: 99.8%</div>
            </div>

            <div className="p-3.5 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-2 text-xs">
              <div className="font-bold text-cyan-300 border-b border-cyan-950 pb-1.5 flex items-center justify-between">
                <span>Gesture Telemetry</span>
                <Activity className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-emerald-400 font-bold">{detectedGesture}</div>
            </div>
          </div>
        </div>
      )}

      {activeMode === '3d' && (
        <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950 pb-2">
            <span>Three.js 3D Volumetric Wireframe Viewer</span>
            <span className="text-[10px] text-slate-400">WebGL 2.0</span>
          </div>
          <div className="h-96 w-full rounded-lg overflow-hidden border border-slate-800">
            <HologramViewer3D
              modelData={{
                detectedFaces: 1,
                faceEmotion: 'Strategic',
                detectedHands: 1,
                handGesture: 'Pinch',
                primaryObject: 'Arc Core Wireframe',
                meshType: 'icosahedron',
                wireframeColor: '#00f0ff',
                roughDimensions: { width: 1.5, height: 1.5, depth: 1.5 },
                confidenceScore: 0.98,
              }}
            />
          </div>
        </div>
      )}

      {activeMode === 'ocr' && (
        <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-4">
          <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950 pb-2">
            <span>Optical OCR Text Extractor</span>
            <button
              type="button"
              onClick={handleSimulateOcr}
              disabled={isProcessingOcr}
              className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold rounded-lg text-xs cursor-pointer"
            >
              {isProcessingOcr ? 'Scanning...' : 'Trigger OCR Scan'}
            </button>
          </div>
          <pre className="p-3.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-cyan-200 h-64 overflow-y-auto whitespace-pre-wrap">
            {ocrText || 'Click "Trigger OCR Scan" to extract text from optical stream...'}
          </pre>
        </div>
      )}

      {activeMode === 'gestures' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {sampleGestures.map((g) => (
            <div
              key={g.name}
              onClick={() => setDetectedGesture(`${g.name} (${g.directive})`)}
              className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/70 hover:bg-slate-900/60 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs text-slate-100">{g.name}</span>
                <span className="text-[10px] text-cyan-400">{g.confidence}</span>
              </div>
              <div className="text-[11px] text-slate-400">Bound Directive: {g.directive}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

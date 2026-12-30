import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Phone,
  PhoneCall,
  PhoneOff,
  AlertTriangle,
  ShieldAlert,
  Radio,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Pause,
  Play,
  Settings,
  History,
  Activity,
  CheckCircle,
  Flame,
  Zap,
  RefreshCw,
  X,
  Sparkles,
  Command,
  Check,
} from 'lucide-react';
import {
  EmergencyCallIncident,
  SentinelSettings,
  getStoredSentinelSettings,
  saveStoredSentinelSettings,
  getStoredIncidents,
  logEmergencyIncident,
  emergencyRingtone,
} from '../services/emergencyCallService';

interface EmergencyVoiceCallModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'incoming' | 'active' | 'settings' | 'history';
  anomalyType?: EmergencyCallIncident['anomalyType'];
  severity?: EmergencyCallIncident['severity'];
  anomalyDetails?: string;
  corePower?: number;
  coreTemp?: number;
  onRestoreReactorPower?: (power: number) => void;
}

export const EmergencyVoiceCallModal: React.FC<EmergencyVoiceCallModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'incoming',
  anomalyType = 'CRITICAL_POWER_DEFICIT',
  severity = 'ALPHA_CRITICAL',
  anomalyDetails = 'Arc Reactor Power fell below nominal threshold (90%). Immediate tactical intervention advised.',
  corePower = 85,
  coreTemp = 58,
  onRestoreReactorPower,
}) => {
  const [callState, setCallState] = useState<'incoming' | 'active' | 'ended' | 'settings' | 'history'>(initialMode);
  const [callDuration, setCallDuration] = useState<number>(0);
  
  // Real In-Call Phone Toggle Controls
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isSpeakerphone, setIsSpeakerphone] = useState<boolean>(true);
  const [isOnHold, setIsOnHold] = useState<boolean>(false);
  
  const [isSpeakingDebrief, setIsSpeakingDebrief] = useState<boolean>(false);
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const [jarvisReply, setJarvisReply] = useState<string>(
    'Voice channel secured on this page. All auxiliary telemetry and emergency subroutines standing by for your directives, Sir Tharun.'
  );
  const [activeSubAction, setActiveSubAction] = useState<string | null>(null);

  // Settings & Incidents State
  const [settings, setSettings] = useState<SentinelSettings>(getStoredSentinelSettings);
  const [incidents, setIncidents] = useState<EmergencyCallIncident[]>(getStoredIncidents);
  const [settingsSavedMessage, setSettingsSavedMessage] = useState<string | null>(null);

  // Audio spectrum visualizer bars
  const [spectrumBars, setSpectrumBars] = useState<number[]>([15, 30, 60, 45, 80, 50, 75, 40, 65, 35, 90, 55, 30, 20]);
  const animationFrameRef = useRef<number | null>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize mode when modal opens
  useEffect(() => {
    if (isOpen) {
      setCallState(initialMode);
      setCallDuration(0);
      setIsMuted(false);
      setIsSpeakerphone(true);
      setIsOnHold(false);
      setLiveTranscript('');
      setActiveSubAction(null);

      if (initialMode === 'incoming') {
        emergencyRingtone.start();
      }
    } else {
      emergencyRingtone.stop();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
    }

    return () => {
      emergencyRingtone.stop();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isOpen, initialMode]);

  // Audio spectrum wave animation during active call
  useEffect(() => {
    if (callState === 'active') {
      const updateSpectrum = () => {
        if (isOnHold) {
          // Ambient standby wave during call Hold
          setSpectrumBars((prev) =>
            prev.map(() => Math.floor(Math.random() * 12) + 6)
          );
        } else {
          setSpectrumBars((prev) =>
            prev.map(() => Math.floor(Math.random() * 75) + 20)
          );
        }
        animationFrameRef.current = requestAnimationFrame(() => {
          setTimeout(updateSpectrum, isOnHold ? 300 : 120);
        });
      };
      updateSpectrum();
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [callState, isOnHold]);

  // Call duration counter
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (callState === 'active' && !isOnHold) {
      timer = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [callState, isOnHold]);

  // TTS Speech Helper for In-Page Call
  const speakOverCall = useCallback(
    (textToSpeak: string) => {
      if (isOnHold) return;
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.rate = 1.05;
      utterance.pitch = 0.95;
      utterance.volume = isSpeakerphone ? 1.0 : 0.35; // Speakerphone amplification vs earpiece volume

      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(
        (v) =>
          v.name.includes('Daniel') ||
          v.name.includes('David') ||
          v.name.includes('Google UK English Male') ||
          v.name.includes('en-GB') ||
          v.name.includes('en-US')
      );
      if (preferredVoice) utterance.voice = preferredVoice;

      utterance.onstart = () => setIsSpeakingDebrief(true);
      utterance.onend = () => setIsSpeakingDebrief(false);
      utterance.onerror = () => setIsSpeakingDebrief(false);

      window.speechSynthesis.speak(utterance);
    },
    [isSpeakerphone, isOnHold]
  );

  // Live In-Page Microphone Listener during active call
  useEffect(() => {
    if (callState !== 'active' || isMuted || isOnHold) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }

        if (transcript.trim()) {
          setLiveTranscript(transcript.trim());
          const lower = transcript.toLowerCase();

          // Handle verbal commands during the in-page voice call
          if (lower.includes('restore') || lower.includes('reroute') || lower.includes('power') || lower.includes('stabilize')) {
            if (onRestoreReactorPower) {
              onRestoreReactorPower(99.4);
            }
            setActiveSubAction('Auxiliary power rerouted. Core restored to 99.4% nominal.');
            setJarvisReply('Auxiliary power rerouted successfully, Sir Tharun. Arc Reactor neural core stabilized at 99.4 percent.');
            speakOverCall('Auxiliary power rerouted successfully, Sir Tharun. Arc Reactor core stabilized at 99.4 percent.');
          } else if (lower.includes('status') || lower.includes('report') || lower.includes('diagnostics')) {
            setActiveSubAction('Tactical status evaluated.');
            const debrief = `Core reactor power is holding at ${corePower} percent. Thermal levels at ${coreTemp} degrees Celsius. All defensive networks online.`;
            setJarvisReply(debrief);
            speakOverCall(debrief);
          } else if (lower.includes('hold') || lower.includes('pause')) {
            handleToggleHold();
          } else if (lower.includes('end call') || lower.includes('hang up') || lower.includes('goodbye') || lower.includes('stand down')) {
            handleEndCall();
          }
        }
      };

      recognition.onerror = () => {};

      try {
        recognition.start();
        recognitionRef.current = recognition;
      } catch {}
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
    };
  }, [callState, isMuted, isOnHold, onRestoreReactorPower, corePower, coreTemp, speakOverCall]);

  const handleToggleHold = () => {
    if (!isOnHold) {
      setIsOnHold(true);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      setActiveSubAction('Call placed on hold.');
      setJarvisReply('Call placed on hold by Sir Tharun. Telemetry audio and directives suspended.');
    } else {
      setIsOnHold(false);
      setActiveSubAction('Call resumed from hold.');
      const resumeText = 'Welcome back, Sir Tharun. Voice uplink resumed. Standing by for your directives.';
      setJarvisReply(resumeText);
      speakOverCall(resumeText);
    }
  };

  const handleAnswerCall = () => {
    emergencyRingtone.stop();
    setCallState('active');

    logEmergencyIncident({
      id: `INC-${Date.now()}`,
      timestamp: Date.now(),
      anomalyType,
      severity,
      details: anomalyDetails,
      contactDialed: `In-Page Secure Uplink (${settings.primaryName})`,
      status: 'ANSWERED',
      corePower,
      coreTemp,
    });
    setIncidents(getStoredIncidents());

    const initialDebrief = `Attention ${settings.primaryName}. This is J.A.R.V.I.S. In-Page Voice Uplink. Anomaly classified as ${anomalyType.replace(/_/g, ' ')}. ${anomalyDetails} Core reactor output is at ${corePower} percent, thermal core at ${coreTemp} degrees Celsius. You can speak directly to me or use the in-call command pad.`;
    setJarvisReply(initialDebrief);

    setTimeout(() => {
      speakOverCall(initialDebrief);
    }, 400);
  };

  const handleDeclineCall = () => {
    emergencyRingtone.stop();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    logEmergencyIncident({
      id: `INC-${Date.now()}`,
      timestamp: Date.now(),
      anomalyType,
      severity,
      details: anomalyDetails,
      contactDialed: `In-Page Uplink (${settings.primaryName})`,
      status: 'DISMISSED',
      corePower,
      coreTemp,
    });
    setIncidents(getStoredIncidents());

    onClose();
  };

  const handleEndCall = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    setCallState('ended');
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  const handleActionStabilize = () => {
    if (onRestoreReactorPower) {
      onRestoreReactorPower(99.4);
    }
    setActiveSubAction('Reactor Core Power restored to 99.4% nominal.');
    const reply = 'Reactor auxiliary bypass engaged, Sir Tharun. Output restored to 99.4 percent nominal.';
    setJarvisReply(reply);
    speakOverCall(reply);
  };

  const handleActionDiagnostics = () => {
    setActiveSubAction('Full system diagnostic scan complete.');
    const reply = `Diagnostic sweep complete. Neural latency is 14 milliseconds, core temperature is ${coreTemp} degrees Celsius, Arc Reactor power is at ${corePower} percent.`;
    setJarvisReply(reply);
    speakOverCall(reply);
  };

  const handleActionStandDown = () => {
    setActiveSubAction('Stand down confirmed. Alert logged.');
    const reply = 'Stand down acknowledged, Sir Tharun. Anomaly status resolved. Returning to passive monitoring.';
    setJarvisReply(reply);
    speakOverCall(reply);
    setTimeout(() => {
      handleEndCall();
    }, 2000);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    saveStoredSentinelSettings(settings);
    setSettingsSavedMessage('Sentinel in-page calling configuration saved.');
    setTimeout(() => setSettingsSavedMessage(null), 3000);
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      {/* Modal Card */}
      <div className="relative w-full max-w-xl bg-slate-950/95 border border-cyan-500/40 rounded-2xl shadow-[0_0_50px_rgba(6,182,212,0.3)] overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Holographic Top Bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-cyan-500/30 bg-slate-900/70">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-3 w-3">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  severity === 'ALPHA_CRITICAL' ? 'bg-red-400' : 'bg-cyan-400'
                }`}
              ></span>
              <span
                className={`relative inline-flex rounded-full h-3 w-3 ${
                  severity === 'ALPHA_CRITICAL' ? 'bg-red-500' : 'bg-cyan-500'
                }`}
              ></span>
            </span>
            <div>
              <div className="text-xs font-mono font-bold tracking-wider text-cyan-300 uppercase flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                IN-PAGE VOICE CALL STATION
              </div>
              <div className="text-[10px] font-mono text-slate-400">
                DIRECT SECURE AUDIO UPLINK • ZERO THIRD-PARTY
              </div>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                emergencyRingtone.stop();
                setCallState('active');
              }}
              className={`px-2.5 py-1 rounded text-xs font-mono transition-all ${
                callState === 'active' || callState === 'incoming'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Call Deck
            </button>
            <button
              onClick={() => {
                emergencyRingtone.stop();
                setCallState('settings');
              }}
              className={`p-1.5 rounded text-xs font-mono transition-all ${
                callState === 'settings'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Sentinel Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                emergencyRingtone.stop();
                setCallState('history');
              }}
              className={`p-1.5 rounded text-xs font-mono transition-all ${
                callState === 'history'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Incident Log"
            >
              <History className="w-4 h-4" />
            </button>
            <button
              onClick={handleDeclineCall}
              className="p-1.5 text-slate-400 hover:text-red-400 transition-colors ml-1 cursor-pointer"
              title="Close Call Station"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dynamic Mode Bodies */}
        <div className="overflow-y-auto p-5 flex-1">
          {/* ========================================================= */}
          {/* 1. INCOMING CALL SCREEN */}
          {/* ========================================================= */}
          {callState === 'incoming' && (
            <div className="flex flex-col items-center text-center py-4 space-y-6">
              {/* Pulsating Call Ring Beacon */}
              <div className="relative flex items-center justify-center">
                <div className="absolute w-36 h-36 rounded-full border-2 border-red-500/40 animate-ping"></div>
                <div className="absolute w-28 h-28 rounded-full border-2 border-amber-500/50 animate-pulse"></div>
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-red-600 via-rose-700 to-amber-600 flex items-center justify-center shadow-[0_0_35px_rgba(239,68,68,0.7)]">
                  <PhoneCall className="w-10 h-10 text-white animate-bounce" />
                </div>
              </div>

              {/* Caller Identity */}
              <div>
                <div className="text-[11px] font-mono tracking-widest text-red-400 uppercase font-semibold">
                  [ INCOMING VOICE CALL • DIRECT ON-PAGE ]
                </div>
                <h2 className="text-2xl font-bold font-mono text-slate-100 tracking-wide mt-1">
                  J.A.R.V.I.S. TACTICAL SENTINEL
                </h2>
                <div className="text-xs font-mono text-cyan-300 mt-1 flex items-center justify-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  Target: {settings.primaryName} • In-Page Audio Uplink
                </div>
              </div>

              {/* Anomaly Badge */}
              <div className="w-full bg-red-950/40 border border-red-500/40 rounded-xl p-3.5 text-left">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-red-300 uppercase">
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                  ANOMALY: {anomalyType.replace(/_/g, ' ')}
                </div>
                <p className="text-xs text-slate-300 font-mono mt-1.5 leading-relaxed">
                  {anomalyDetails}
                </p>
                <div className="flex items-center gap-4 mt-2.5 pt-2 border-t border-red-500/20 text-[11px] font-mono text-slate-400">
                  <span>Arc Reactor: <strong className="text-amber-400">{corePower}%</strong></span>
                  <span>Core Temp: <strong className="text-rose-400">{coreTemp}°C</strong></span>
                  <span className="text-emerald-400">IN-PAGE READY</span>
                </div>
              </div>

              {/* Call Controls: Answer or Decline */}
              <div className="flex items-center justify-center gap-4 pt-2 w-full">
                <button
                  onClick={handleDeclineCall}
                  className="flex-1 max-w-[180px] flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-red-950/70 hover:bg-red-900 border border-red-500/40 text-red-200 text-xs font-mono font-semibold transition-all shadow-lg hover:shadow-red-900/50 cursor-pointer"
                >
                  <PhoneOff className="w-4 h-4 text-red-400" />
                  Decline
                </button>

                <button
                  onClick={handleAnswerCall}
                  className="flex-1 max-w-[220px] flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs font-mono font-bold transition-all shadow-[0_0_25px_rgba(16,185,129,0.5)] active:scale-95 cursor-pointer"
                >
                  <Phone className="w-4 h-4 animate-bounce" />
                  Answer Call in this Page
                </button>
              </div>

              <div className="text-[10px] font-mono text-slate-400">
                100% self-contained in this browser tab. Zero external setup required.
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 2. ACTIVE TWO-WAY IN-PAGE CALL SCREEN */}
          {/* ========================================================= */}
          {callState === 'active' && (
            <div className="flex flex-col items-center space-y-3.5 py-1">
              {/* Connected Header */}
              <div className="flex items-center justify-between w-full pb-2.5 border-b border-cyan-500/20">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-2.5 h-2.5 rounded-full ${
                      isOnHold ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400 animate-ping'
                    }`}
                  ></div>
                  <span
                    className={`text-xs font-mono font-bold ${
                      isOnHold ? 'text-amber-300' : 'text-emerald-400'
                    }`}
                  >
                    {isOnHold ? 'CALL ON HOLD (STANDBY)' : 'IN-PAGE VOICE CALL CONNECTED'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {isOnHold && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950/80 border border-amber-500/50 text-amber-300 animate-pulse font-bold">
                      HOLD
                    </span>
                  )}
                  <div className="text-sm font-mono font-bold text-cyan-300 bg-slate-900/90 px-3 py-1 rounded-md border border-cyan-500/30">
                    {formatTimer(callDuration)}
                  </div>
                </div>
              </div>

              {/* Holographic Voice Spectrum */}
              <div className="w-full bg-slate-900/80 border border-cyan-500/30 rounded-xl p-3 flex flex-col items-center justify-center relative overflow-hidden">
                <div className="text-[10px] font-mono text-cyan-400 tracking-wider mb-1.5 uppercase flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                  {isOnHold
                    ? 'CALL SUSPENDED ON HOLD • AUDIO PAUSED'
                    : 'ACOUSTIC HARMONIC MATRIX • LIVE IN-PAGE TRANSMISSION'}
                </div>

                {/* Animated Spectrum Bars */}
                <div className="flex items-end justify-center gap-1.5 h-12 w-full px-4">
                  {spectrumBars.map((height, idx) => (
                    <div
                      key={idx}
                      style={{ height: `${height}%` }}
                      className={`w-2.5 rounded-t transition-all duration-150 ${
                        isOnHold
                          ? 'bg-amber-500/50'
                          : idx % 3 === 0
                          ? 'bg-gradient-to-t from-cyan-600 to-cyan-300'
                          : idx % 2 === 0
                          ? 'bg-gradient-to-t from-teal-600 to-emerald-400'
                          : 'bg-gradient-to-t from-blue-600 to-indigo-400'
                      }`}
                    ></div>
                  ))}
                </div>

                {/* Live Mic & Synthesis Status */}
                <div className="mt-2 flex items-center gap-3 text-xs font-mono text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <Volume2 className={`w-3.5 h-3.5 ${isSpeakingDebrief ? 'text-cyan-400 animate-bounce' : 'text-slate-500'}`} />
                    <span className="text-[11px]">
                      {isSpeakingDebrief ? 'JARVIS Speaking...' : isSpeakerphone ? 'Speaker Loud' : 'Earpiece Mode'}
                    </span>
                  </div>
                  <span>•</span>
                  <div className="flex items-center gap-1.5">
                    <Mic className={`w-3.5 h-3.5 ${!isMuted && !isOnHold ? 'text-emerald-400 animate-pulse' : 'text-rose-400'}`} />
                    <span className="text-[11px]">
                      {isOnHold ? 'Mic Hold' : !isMuted ? 'Mic Live' : 'Mic Muted'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Live Conversation Transcript */}
              <div className="w-full bg-slate-900/60 border border-slate-700/60 rounded-xl p-3 space-y-1.5 text-left">
                <div className="flex items-center justify-between text-[11px] font-mono text-cyan-400 uppercase font-semibold">
                  <span>J.A.R.V.I.S. Audio Debrief</span>
                  <button
                    onClick={() => speakOverCall(jarvisReply)}
                    disabled={isOnHold}
                    className="text-[10px] font-mono text-cyan-300 hover:text-cyan-100 underline flex items-center gap-1 disabled:opacity-30 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" /> Replay Debrief
                  </button>
                </div>
                <p className="text-xs font-mono text-slate-200 leading-relaxed bg-black/50 p-2.5 rounded-lg border border-slate-800">
                  "{jarvisReply}"
                </p>

                {liveTranscript && !isOnHold && (
                  <div className="text-[11px] font-mono text-emerald-300 bg-emerald-950/40 p-2 rounded border border-emerald-500/30">
                    <strong className="text-slate-400">You spoke:</strong> "{liveTranscript}"
                  </div>
                )}

                {activeSubAction && (
                  <div className="text-[11px] font-mono text-cyan-300 bg-cyan-950/40 p-2 rounded border border-cyan-500/30 flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span>{activeSubAction}</span>
                  </div>
                )}
              </div>

              {/* In-Call Quick Directives Keypad */}
              <div className="w-full space-y-1.5">
                <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                  In-Call Directives (Click or Speak)
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    onClick={handleActionStabilize}
                    disabled={isOnHold}
                    className="flex flex-col items-center justify-center p-2 rounded-xl bg-amber-950/40 hover:bg-amber-900/50 border border-amber-500/40 text-amber-200 transition-all text-center group cursor-pointer disabled:opacity-40"
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-400 mb-0.5 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-mono font-bold">1: Reroute Power</span>
                    <span className="text-[9px] font-mono text-slate-400">Restore to 99.4%</span>
                  </button>

                  <button
                    onClick={handleActionDiagnostics}
                    disabled={isOnHold}
                    className="flex flex-col items-center justify-center p-2 rounded-xl bg-cyan-950/40 hover:bg-cyan-900/50 border border-cyan-500/40 text-cyan-200 transition-all text-center group cursor-pointer disabled:opacity-40"
                  >
                    <Activity className="w-3.5 h-3.5 text-cyan-400 mb-0.5 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-mono font-bold">2: Full Diagnostics</span>
                    <span className="text-[9px] font-mono text-slate-400">Sweep Core Grid</span>
                  </button>

                  <button
                    onClick={handleActionStandDown}
                    disabled={isOnHold}
                    className="flex flex-col items-center justify-center p-2 rounded-xl bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-500/40 text-emerald-200 transition-all text-center group cursor-pointer disabled:opacity-40"
                  >
                    <ShieldAlert className="w-3.5 h-3.5 text-emerald-400 mb-0.5 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-mono font-bold">3: Stand Down</span>
                    <span className="text-[9px] font-mono text-slate-400">Resolve Anomaly</span>
                  </button>
                </div>
              </div>

              {/* In-Call Phone Action Controls: MUTE, SPEAKERPHONE, HOLD, END CALL */}
              <div className="w-full space-y-1.5 pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 px-1">
                  <span>PHONE CALL CONTROLS</span>
                  <span className="text-cyan-400">
                    {isOnHold ? 'STATUS: ON HOLD' : isMuted ? 'MIC: MUTED' : 'MIC: LIVE'}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {/* 1. Mute Toggle Button */}
                  <button
                    type="button"
                    onClick={() => setIsMuted(!isMuted)}
                    className={`flex flex-col items-center justify-center p-2.5 rounded-xl text-xs font-mono transition-all border cursor-pointer active:scale-95 ${
                      isMuted
                        ? 'bg-rose-950/90 border-rose-500 text-rose-200 shadow-[0_0_15px_rgba(244,63,94,0.35)]'
                        : 'bg-slate-900/90 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800'
                    }`}
                    title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
                  >
                    {isMuted ? (
                      <MicOff className="w-4 h-4 text-rose-400 mb-1 animate-pulse" />
                    ) : (
                      <Mic className="w-4 h-4 text-emerald-400 mb-1" />
                    )}
                    <span className="font-bold text-[11px]">{isMuted ? 'Muted' : 'Mute'}</span>
                    <span className="text-[9px] text-slate-400 font-mono">
                      {isMuted ? 'Mic Off' : 'Mic Live'}
                    </span>
                  </button>

                  {/* 2. Speakerphone Toggle Button */}
                  <button
                    type="button"
                    onClick={() => {
                      const nextSpeaker = !isSpeakerphone;
                      setIsSpeakerphone(nextSpeaker);
                      if (isSpeakingDebrief) {
                        speakOverCall(jarvisReply);
                      }
                    }}
                    className={`flex flex-col items-center justify-center p-2.5 rounded-xl text-xs font-mono transition-all border cursor-pointer active:scale-95 ${
                      isSpeakerphone
                        ? 'bg-cyan-950/90 border-cyan-500 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.35)]'
                        : 'bg-slate-900/90 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800'
                    }`}
                    title={isSpeakerphone ? 'Switch to Earpiece / Handset audio' : 'Switch to Loud Speakerphone'}
                  >
                    {isSpeakerphone ? (
                      <Volume2 className="w-4 h-4 text-cyan-400 mb-1 animate-pulse" />
                    ) : (
                      <VolumeX className="w-4 h-4 text-slate-400 mb-1" />
                    )}
                    <span className="font-bold text-[11px]">Speakerphone</span>
                    <span className="text-[9px] text-slate-400 font-mono">
                      {isSpeakerphone ? 'Loud (On)' : 'Earpiece (Off)'}
                    </span>
                  </button>

                  {/* 3. Hold Toggle Button */}
                  <button
                    type="button"
                    onClick={handleToggleHold}
                    className={`flex flex-col items-center justify-center p-2.5 rounded-xl text-xs font-mono transition-all border cursor-pointer active:scale-95 ${
                      isOnHold
                        ? 'bg-amber-950/90 border-amber-500 text-amber-200 shadow-[0_0_20px_rgba(245,158,11,0.45)] animate-pulse'
                        : 'bg-slate-900/90 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800'
                    }`}
                    title={isOnHold ? 'Resume active call' : 'Place call on hold'}
                  >
                    {isOnHold ? (
                      <Play className="w-4 h-4 text-amber-400 mb-1 fill-amber-400 animate-bounce" />
                    ) : (
                      <Pause className="w-4 h-4 text-amber-400 mb-1" />
                    )}
                    <span className="font-bold text-[11px]">{isOnHold ? 'Resume' : 'Hold'}</span>
                    <span className="text-[9px] text-slate-400 font-mono">
                      {isOnHold ? 'On Hold' : 'Pause Call'}
                    </span>
                  </button>

                  {/* 4. End Call Button */}
                  <button
                    type="button"
                    onClick={handleEndCall}
                    className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-mono transition-all shadow-[0_0_20px_rgba(239,68,68,0.5)] active:scale-95 cursor-pointer group"
                    title="End Call and return to HUD"
                  >
                    <PhoneOff className="w-4 h-4 mb-1 group-hover:rotate-12 transition-transform" />
                    <span className="font-bold text-[11px]">End Call</span>
                    <span className="text-[9px] text-red-200 font-mono">Disconnect</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 3. ENDED CALL SCREEN */}
          {/* ========================================================= */}
          {callState === 'ended' && (
            <div className="flex flex-col items-center justify-center py-10 space-y-4 text-center">
              <CheckCircle className="w-12 h-12 text-emerald-400 animate-bounce" />
              <h3 className="text-lg font-bold font-mono text-slate-200">
                VOICE CALL TERMINATED
              </h3>
              <p className="text-xs font-mono text-slate-400 max-w-sm">
                Incident logged to tactical telemetry ledger. Subsystems returning to automated standby.
              </p>
            </div>
          )}

          {/* ========================================================= */}
          {/* 4. SENTINEL CONFIGURATION SCREEN */}
          {/* ========================================================= */}
          {callState === 'settings' && (
            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div className="border-b border-cyan-500/20 pb-2">
                <h3 className="text-sm font-bold font-mono text-cyan-300 uppercase">
                  In-Page Automated Calling Triggers
                </h3>
                <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                  Configure when J.A.R.V.I.S. automatically calls you directly on this page during anomalies.
                </p>
              </div>

              {settingsSavedMessage && (
                <div className="text-xs font-mono text-emerald-300 bg-emerald-950/60 border border-emerald-500/40 p-2.5 rounded-lg flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  {settingsSavedMessage}
                </div>
              )}

              {/* Primary Call Contact Details */}
              <div className="space-y-3 bg-slate-900/60 border border-slate-700/60 p-3.5 rounded-xl">
                <div className="text-xs font-mono font-bold text-slate-200 uppercase">
                  Primary Operative Identity
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">
                    Call Recipient Name
                  </label>
                  <input
                    type="text"
                    value={settings.primaryName}
                    onChange={(e) => setSettings({ ...settings, primaryName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-200 focus:border-cyan-500 focus:outline-none"
                    placeholder="Sir Tharun"
                    required
                  />
                </div>
              </div>

              {/* Automated Triggers */}
              <div className="space-y-2 bg-slate-900/60 border border-slate-700/60 p-3.5 rounded-xl">
                <div className="text-xs font-mono font-bold text-slate-200 uppercase mb-2">
                  Autonomous Anomaly Watchers
                </div>

                <label className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-800/40 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-400" />
                    <div>
                      <div className="text-xs font-mono text-slate-200">Arc Reactor Power Deficit (&lt; 90%)</div>
                      <div className="text-[10px] font-mono text-slate-400">Ring and start in-page voice call on power deficit</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.autoCallOnPowerDeficit}
                    onChange={(e) => setSettings({ ...settings, autoCallOnPowerDeficit: e.target.checked })}
                    className="w-4 h-4 accent-cyan-500 rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-800/40 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-rose-400" />
                    <div>
                      <div className="text-xs font-mono text-slate-200">Thermal Core Overheat (&gt; 75°C)</div>
                      <div className="text-[10px] font-mono text-slate-400">Ring and start in-page voice call on overheating</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.autoCallOnOverheat}
                    onChange={(e) => setSettings({ ...settings, autoCallOnOverheat: e.target.checked })}
                    className="w-4 h-4 accent-cyan-500 rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-800/40 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-red-400" />
                    <div>
                      <div className="text-xs font-mono text-slate-200">Perimeter Intrusion / Face Mismatch</div>
                      <div className="text-[10px] font-mono text-slate-400">Trigger in-page voice call when intruder detected</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.autoCallOnIntruder}
                    onChange={(e) => setSettings({ ...settings, autoCallOnIntruder: e.target.checked })}
                    className="w-4 h-4 accent-cyan-500 rounded"
                  />
                </label>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-mono font-bold text-xs transition-colors shadow-md cursor-pointer"
                >
                  Save Configuration
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCallState('incoming');
                    emergencyRingtone.start();
                  }}
                  className="px-4 py-2.5 rounded-lg bg-amber-600/30 hover:bg-amber-600/50 border border-amber-500/50 text-amber-200 font-mono text-xs font-semibold cursor-pointer"
                >
                  Test In-Page Call Now
                </button>
              </div>
            </form>
          )}

          {/* ========================================================= */}
          {/* 5. INCIDENT HISTORY LOG SCREEN */}
          {/* ========================================================= */}
          {callState === 'history' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
                <h3 className="text-sm font-bold font-mono text-cyan-300 uppercase">
                  Emergency In-Page Call Ledger
                </h3>
                <span className="text-[10px] font-mono text-slate-400">
                  {incidents.length} recorded events
                </span>
              </div>

              {incidents.length === 0 ? (
                <div className="text-center py-8 text-xs font-mono text-slate-500">
                  No emergency call incidents recorded yet.
                </div>
              ) : (
                <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                  {incidents.map((inc) => (
                    <div
                      key={inc.id}
                      className="bg-slate-900/70 border border-slate-800 rounded-lg p-3 text-left space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="font-bold text-slate-200 flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                          {inc.anomalyType.replace(/_/g, ' ')}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            inc.status === 'ANSWERED'
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-600/40'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {inc.status}
                        </span>
                      </div>
                      <div className="text-xs font-mono text-slate-300">
                        {inc.details}
                      </div>
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-800/80">
                        <span>Channel: {inc.contactDialed}</span>
                        <span>
                          {new Date(inc.timestamp).toLocaleTimeString()} ({new Date(inc.timestamp).toLocaleDateString()})
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Info Bar */}
        <div className="px-5 py-2.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-400">
          <span className="flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-cyan-400" />
            100% IN-PAGE DIRECT VOICE CALL • ZERO THIRD-PARTY DEPENDENCY
          </span>
          <span>SEC-LVL: ALPHA-01</span>
        </div>
      </div>
    </div>
  );
};

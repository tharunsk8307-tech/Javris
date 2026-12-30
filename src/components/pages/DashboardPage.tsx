import React from 'react';
import {
  Activity,
  Cpu,
  HardDrive,
  Wifi,
  Zap,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Camera,
  Play,
  RotateCcw,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Bot,
  Terminal,
  Shield,
  Layers,
  Sparkles,
  PhoneCall,
} from 'lucide-react';
import { ArcReactorCore } from '../ArcReactorCore';
import { SimulatedCameraFeed } from '../SimulatedCameraFeed';
import { TacticalTimeData, TacticalLocationData } from '../../utils/tacticalTimeLocation';
import { VoicePreset, JarvisPage } from '../../types';

interface DashboardPageProps {
  reactorPower: number;
  coreTemp: number;
  selectedVoice: VoicePreset;
  effectiveAccentColor: string;
  isListening: boolean;
  isSpeaking: boolean;
  isThinking: boolean;
  audioLevel: number;
  isAudioMuted: boolean;
  simulatedHighLoad: boolean;
  timeData: TacticalTimeData;
  locationData: TacticalLocationData;
  onToggleListen: () => void;
  onToggleMute: () => void;
  onCycleReactorPower: (power: number) => void;
  onToggleHighLoad: () => void;
  onNavigatePage: (page: JarvisPage) => void;
  onOpenEmergencyCall: () => void;
  onSendDirective: (text: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  reactorPower,
  coreTemp,
  selectedVoice,
  effectiveAccentColor,
  isListening,
  isSpeaking,
  isThinking,
  audioLevel,
  isAudioMuted,
  simulatedHighLoad,
  timeData,
  locationData,
  onToggleListen,
  onToggleMute,
  onCycleReactorPower,
  onToggleHighLoad,
  onNavigatePage,
  onOpenEmergencyCall,
  onSendDirective,
}) => {
  const isCritical = reactorPower < 90;
  const isWarning = reactorPower >= 90 && reactorPower < 95;

  const mockTasks = [
    { id: 'task-1', title: 'Subsystem Sentinel Telemetry Watcher', status: 'RUNNING', eta: 'Nominal' },
    { id: 'task-2', title: 'Arc Reactor Magnetic Plasma Stabilization', status: 'SYNCHRONIZED', eta: '99.4%' },
    { id: 'task-3', title: 'Direct In-Page Voice Uplink Frequency', status: 'STANDBY', eta: '0ms' },
    { id: 'task-4', title: 'Multi-Agent Autonomous Neural Bus', status: 'ACTIVE', eta: '5 Agents' },
  ];

  const agentFleet = [
    { name: 'J.A.R.V.I.S.', role: 'Chief Orchestrator', status: 'ONLINE', load: '12%' },
    { name: 'Sentinel', role: 'Security & Core Defense', status: 'ARMED', load: '8%' },
    { name: 'Architect', role: 'Full-Stack Code Engine', status: 'IDLE', load: '1%' },
    { name: 'Optic Scout', role: 'Computer Vision & OCR', status: 'ACTIVE', load: '18%' },
    { name: 'AutoBot', role: 'Hardware & OS Automation', status: 'READY', load: '4%' },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-4 font-mono text-slate-200">
      {/* Top Holographic Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3.5 rounded-xl border border-cyan-950/70 bg-slate-950/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border border-cyan-500/30"
            style={{
              backgroundColor: 'rgba(6, 182, 212, 0.12)',
              boxShadow: `0 0 16px ${effectiveAccentColor}33`,
            }}
          >
            <Zap className="w-5 h-5 text-cyan-300 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-bold tracking-widest text-cyan-200">
                IRON MAN JARVIS 2.0 // COMMAND DECK
              </h1>
              <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                MARK LXXXV
              </span>
            </div>
            <div className="text-xs text-slate-400 mt-0.5 flex flex-wrap items-center gap-2">
              <span>Commander: Sir Tharun</span>
              <span aria-hidden="true">·</span>
              <span>Persona: {selectedVoice.name}</span>
              <span aria-hidden="true">·</span>
              <span className="text-cyan-400">{locationData.city || 'Chennai Grid'}</span>
            </div>
          </div>
        </div>

        {/* Quick Actions Strip */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenEmergencyCall}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-500/80 text-rose-200 text-xs font-bold transition-all shadow-[0_0_12px_rgba(244,63,94,0.3)] cursor-pointer"
            title="Trigger In-Page J.A.R.V.I.S. Emergency Voice Uplink"
          >
            <PhoneCall className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
            <span>EMERGENCY CALL</span>
          </button>

          <button
            type="button"
            onClick={onToggleListen}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
              isListening
                ? 'bg-rose-600 text-white border-rose-400 animate-pulse shadow-[0_0_15px_rgba(244,63,94,0.6)]'
                : 'bg-cyan-950/80 hover:bg-cyan-900 text-cyan-200 border-cyan-700'
            }`}
          >
            {isListening ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
            <span>{isListening ? 'LISTENING' : 'VOICE MIC'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className={`p-2 rounded-lg border text-xs transition-colors cursor-pointer ${
              isAudioMuted
                ? 'bg-amber-950/70 border-amber-600 text-amber-300'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-cyan-300'
            }`}
            title={isAudioMuted ? 'Unmute Audio Speech' : 'Mute Audio Speech'}
          >
            {isAudioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Main 3-Column Tactical HUD Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Telemetry Column (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          {/* Live System Resource Monitors */}
          <div className="p-3.5 rounded-xl border border-cyan-950/80 bg-slate-950/75 backdrop-blur-md space-y-3">
            <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950/80 pb-2">
              <span className="flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-cyan-400" />
                SYSTEM TELEMETRY
              </span>
              <span className="text-[10px] text-emerald-400">NOMINAL</span>
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>ARC CORE STABILITY</span>
                  <span className={isCritical ? 'text-rose-400 font-bold' : 'text-cyan-300'}>
                    {reactorPower.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      isCritical ? 'bg-rose-500' : isWarning ? 'bg-amber-400' : 'bg-cyan-400'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(0, reactorPower))}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>CORE TEMPERATURE</span>
                  <span className={coreTemp > 50 ? 'text-rose-400' : 'text-slate-300'}>
                    {coreTemp}°C
                  </span>
                </div>
                <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full bg-amber-400 transition-all duration-500"
                    style={{ width: `${Math.min(100, (coreTemp / 80) * 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>NEURAL LATENCY</span>
                  <span className="text-emerald-400">14ms</span>
                </div>
                <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                  <div className="h-full bg-emerald-400" style={{ width: '18%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>QUANTUM BUFFER</span>
                  <span className="text-purple-400">8.4 GB / 32 GB</span>
                </div>
                <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                  <div className="h-full bg-purple-400" style={{ width: '26%' }} />
                </div>
              </div>
            </div>

            {/* Power Simulation Buttons */}
            <div className="pt-2 border-t border-cyan-950/60 flex items-center justify-between text-[11px]">
              <span className="text-slate-500">TEST CORE:</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onCycleReactorPower(88.2)}
                  className="px-1.5 py-0.5 rounded bg-rose-950/60 border border-rose-800 text-rose-300 hover:bg-rose-900 text-[10px]"
                  title="Simulate Sub-90% Critical Deficit"
                >
                  88%
                </button>
                <button
                  type="button"
                  onClick={() => onCycleReactorPower(93.4)}
                  className="px-1.5 py-0.5 rounded bg-amber-950/60 border border-amber-800 text-amber-300 hover:bg-amber-900 text-[10px]"
                  title="Simulate Sub-95% Warning"
                >
                  93%
                </button>
                <button
                  type="button"
                  onClick={() => onCycleReactorPower(99.4)}
                  className="px-1.5 py-0.5 rounded bg-cyan-950/60 border border-cyan-800 text-cyan-300 hover:bg-cyan-900 text-[10px]"
                  title="Restore 99.4% Nominal"
                >
                  99%
                </button>
              </div>
            </div>
          </div>

          {/* Temporal & Chronometer Matrix */}
          <div className="p-3.5 rounded-xl border border-cyan-950/80 bg-slate-950/75 backdrop-blur-md space-y-2 text-xs">
            <div className="flex items-center justify-between text-cyan-300 font-bold border-b border-cyan-950/80 pb-2">
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-cyan-400" />
                TACTICAL CHRONO
              </span>
              <span className="text-[10px] text-slate-400">{timeData.timezone}</span>
            </div>
            <div className="text-xl font-bold text-cyan-100 tracking-wider">
              {timeData.time24}
              <span className="text-xs text-slate-400 ml-2">{timeData.time12}</span>
            </div>
            <div className="text-[11px] text-slate-400 flex flex-col gap-0.5">
              <span>Date: {timeData.dateFormatted}</span>
              <span>ZULU: {timeData.zuluTime}</span>
              <span className="text-cyan-400">STARDATE: {timeData.stardate}</span>
            </div>
          </div>
        </div>

        {/* Center Holographic Core Column (6 cols) */}
        <div className="lg:col-span-6 space-y-4 flex flex-col">
          {/* Arc Reactor Central Orb with Holographic Canvas */}
          <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 backdrop-blur-md relative flex flex-col items-center justify-center min-h-[360px] overflow-hidden">
            {/* Holographic grid and concentric rings */}
            <div
              className="absolute inset-0 pointer-events-none opacity-20"
              style={{
                backgroundImage:
                  'radial-gradient(circle at center, rgba(6,182,212,0.2) 0%, transparent 70%), linear-gradient(rgba(6,182,212,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.05) 1px, transparent 1px)',
                backgroundSize: '100% 100%, 20px 20px, 20px 20px',
              }}
            />

            {/* Central Animated Arc Reactor Component */}
            <div className="relative z-10 my-2">
              <ArcReactorCore
                isListening={isListening}
                isSpeaking={isSpeaking}
                isThinking={isThinking}
                audioLevel={audioLevel}
                onClick={onToggleListen}
                accentHex={effectiveAccentColor}
                aiPersonaName={selectedVoice.aiPersonaName}
              />
            </div>

            {/* Real-time Voice Waveform Visualizer */}
            <div className="w-full max-w-md mt-3 px-4 z-10">
              <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                <span>ACOUSTIC WAVEFORM DYNAMICS</span>
                <span className="text-cyan-300">
                  {isListening ? 'MICROPHONE ACTIVE' : isSpeaking ? 'VOCAL SYNTHESIS' : 'IDLE CARRIER'}
                </span>
              </div>
              <div className="h-8 flex items-center justify-center gap-1 bg-slate-900/70 border border-cyan-950/70 rounded-lg px-2">
                {Array.from({ length: 32 }).map((_, i) => {
                  const factor = isListening || isSpeaking ? Math.sin((i / 32) * Math.PI) * (audioLevel || 0.4) : 0.15;
                  const height = Math.max(4, Math.min(28, factor * 28 + (i % 3) * 2));
                  return (
                    <div
                      key={i}
                      className="w-1 rounded-full transition-all duration-75"
                      style={{
                        height: `${height}px`,
                        backgroundColor:
                          isListening
                            ? '#f43f5e'
                            : isSpeaking
                            ? '#10b981'
                            : effectiveAccentColor,
                        opacity: 0.8,
                      }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Quick Directive Shortcut Bar */}
            <div className="w-full mt-4 pt-3 border-t border-cyan-950/60 flex flex-wrap items-center justify-center gap-2 z-10">
              <button
                type="button"
                onClick={() => onSendDirective('Jarvis, run full diagnostic analysis on all modules')}
                className="px-2.5 py-1 rounded bg-slate-900/90 hover:bg-slate-800 border border-cyan-900/80 text-[11px] text-cyan-300 transition-colors cursor-pointer"
              >
                Diagnostic Scan
              </button>
              <button
                type="button"
                onClick={() => onNavigatePage('automation')}
                className="px-2.5 py-1 rounded bg-slate-900/90 hover:bg-slate-800 border border-cyan-900/80 text-[11px] text-cyan-300 transition-colors cursor-pointer"
              >
                Launch Automation Hub
              </button>
              <button
                type="button"
                onClick={() => onNavigatePage('vision')}
                className="px-2.5 py-1 rounded bg-slate-900/90 hover:bg-slate-800 border border-cyan-900/80 text-[11px] text-cyan-300 transition-colors cursor-pointer"
              >
                Open Vision Scanner
              </button>
              <button
                type="button"
                onClick={() => onNavigatePage('smarthome')}
                className="px-2.5 py-1 rounded bg-slate-900/90 hover:bg-slate-800 border border-cyan-900/80 text-[11px] text-cyan-300 transition-colors cursor-pointer"
              >
                Smart Home Grid
              </button>
            </div>
          </div>
        </div>

        {/* Right Tactical Tasks & Agent Fleet Column (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          {/* Multi-Agent Live Fleet Panel */}
          <div className="p-3.5 rounded-xl border border-cyan-950/80 bg-slate-950/75 backdrop-blur-md space-y-2.5 text-xs">
            <div className="flex items-center justify-between text-cyan-300 font-bold border-b border-cyan-950/80 pb-2">
              <span className="flex items-center gap-1.5">
                <Bot className="w-4 h-4 text-cyan-400" />
                ACTIVE AGENT SQUAD
              </span>
              <button
                type="button"
                onClick={() => onNavigatePage('multiagent')}
                className="text-[10px] text-cyan-400 hover:underline"
              >
                MANAGE
              </button>
            </div>

            <div className="space-y-1.5">
              {agentFleet.map((agent) => (
                <div
                  key={agent.name}
                  className="p-2 rounded bg-slate-900/70 border border-slate-800 flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-slate-200 text-[11px]">{agent.name}</div>
                    <div className="text-[10px] text-slate-500">{agent.role}</div>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                      {agent.status}
                    </span>
                    <div className="text-[9px] text-slate-400 mt-0.5">{agent.load}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Autonomous Task Execution Status */}
          <div className="p-3.5 rounded-xl border border-cyan-950/80 bg-slate-950/75 backdrop-blur-md space-y-2.5 text-xs">
            <div className="flex items-center justify-between text-cyan-300 font-bold border-b border-cyan-950/80 pb-2">
              <span className="flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-cyan-400" />
                ACTIVE OPERATIONS
              </span>
              <span className="text-[10px] text-slate-400">4 IN QUEUE</span>
            </div>

            <div className="space-y-1.5">
              {mockTasks.map((t) => (
                <div
                  key={t.id}
                  className="p-2 rounded bg-slate-900/60 border border-slate-800/80 flex items-center justify-between"
                >
                  <div className="truncate pr-2">
                    <div className="text-[11px] text-slate-300 truncate">{t.title}</div>
                    <div className="text-[9px] text-slate-500">{t.eta}</div>
                  </div>
                  <span className="text-[9px] font-bold text-emerald-400 shrink-0">
                    {t.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

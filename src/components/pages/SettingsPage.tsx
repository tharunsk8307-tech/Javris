import React, { useState } from 'react';
import {
  Sliders,
  Shield,
  Mic,
  Camera,
  MapPin,
  Bell,
  Palette,
  Phone,
  Zap,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import { VoicePreset, ModelSpeedChoice, JARVIS_VOICE_PRESETS } from '../../types';
import { THEME_CONFIGS } from '../../utils/themeStyles';

interface SettingsPageProps {
  selectedVoice: VoicePreset;
  onSelectVoice: (preset: VoicePreset) => void;
  modelChoice: ModelSpeedChoice;
  onSelectModelChoice: (choice: ModelSpeedChoice) => void;
  customAccentColor: string | null;
  onSetCustomAccentColor: (color: string | null) => void;
  effectiveAccentColor: string;
  onOpenSystemGuide?: () => void;
  onOpenPermissionSolver?: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  selectedVoice,
  onSelectVoice,
  modelChoice,
  onSelectModelChoice,
  customAccentColor,
  onSetCustomAccentColor,
  effectiveAccentColor,
  onOpenSystemGuide,
  onOpenPermissionSolver,
}) => {
  const [emergencyPhone, setEmergencyPhone] = useState('+919876543210');
  const [contactName, setContactName] = useState('Sir Tharun');
  const [autoCallDeficit, setAutoCallDeficit] = useState(true);

  const presetSwatches = [
    { label: 'Dhoni Crimson', hex: '#f43f5e' },
    { label: 'Stark Cyan', hex: '#06b6d4' },
    { label: 'Arc Emerald', hex: '#10b981' },
    { label: 'Reactor Amber', hex: '#f59e0b' },
    { label: 'Royal Amethyst', hex: '#a855f7' },
    { label: 'Electric Blue', hex: '#3b82f6' },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-4 font-mono text-slate-200">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-cyan-950/70 bg-slate-950/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border border-cyan-500/40"
            style={{ backgroundColor: 'rgba(6, 182, 212, 0.12)' }}
          >
            <Sliders className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-bold tracking-widest text-cyan-200">
              SETTINGS & SECURITY CLEARANCE PERMISSIONS
            </h1>
            <div className="text-xs text-slate-400 mt-0.5">
              Hardware interfaces, emergency calling preferences, and theme calibration
            </div>
          </div>
        </div>

        {onOpenSystemGuide && (
          <button
            type="button"
            onClick={onOpenSystemGuide}
            className="px-3 py-1.5 rounded-lg bg-cyan-950 border border-cyan-800 text-cyan-300 text-xs font-bold hover:bg-cyan-900 transition-colors cursor-pointer"
          >
            Open System Manual
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Hardware Permissions Section */}
        <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950 pb-2">
            <span>HARDWARE SENSOR PERMISSIONS</span>
            <Shield className="w-4 h-4 text-cyan-400" />
          </div>

          <div className="space-y-2">
            <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4 text-emerald-400" />
                <div>
                  <div className="font-bold text-slate-200">Microphone Input</div>
                  <div className="text-[10px] text-slate-400">Web Audio API dual-channel stream</div>
                </div>
              </div>
              <span className="text-[10px] text-emerald-400 font-bold">ALLOWED</span>
            </div>

            <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-cyan-400" />
                <div>
                  <div className="font-bold text-slate-200">Camera & Optical Sensor</div>
                  <div className="text-[10px] text-slate-400">Biometric face tracking & gesture mesh</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-emerald-400 font-bold">ACTIVE</span>
                {onOpenPermissionSolver && (
                  <button
                    type="button"
                    onClick={onOpenPermissionSolver}
                    className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700"
                  >
                    Solve
                  </button>
                )}
              </div>
            </div>

            <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-rose-400" />
                <div>
                  <div className="font-bold text-slate-200">Geolocation Radar</div>
                  <div className="text-[10px] text-slate-400">GPS satellite lock & tactical telemetry</div>
                </div>
              </div>
              <span className="text-[10px] text-emerald-400 font-bold">LOCKED</span>
            </div>
          </div>
        </div>

        {/* Emergency Voice Calling Settings */}
        <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950 pb-2">
            <span>IN-PAGE EMERGENCY CALLING SETTINGS</span>
            <Phone className="w-4 h-4 text-rose-400" />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] text-slate-400">Recipient Contact Name:</label>
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] text-slate-400">Target Phone Line:</label>
            <input
              type="text"
              value={emergencyPhone}
              onChange={(e) => setEmergencyPhone(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="pt-2 flex items-center justify-between text-xs">
            <span className="text-slate-300">Auto-Call on Sub-90% Power Deficit:</span>
            <button
              type="button"
              onClick={() => setAutoCallDeficit(!autoCallDeficit)}
              className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                autoCallDeficit
                  ? 'bg-rose-950 text-rose-300 border border-rose-800'
                  : 'bg-slate-900 text-slate-400'
              }`}
            >
              {autoCallDeficit ? 'ENABLED' : 'DISABLED'}
            </button>
          </div>
        </div>

        {/* Visual Hologram HUD Theme Customizer */}
        <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950 pb-2">
            <span>HOLOGRAPHIC ACCENT COLOR</span>
            <Palette className="w-4 h-4 text-cyan-400" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {presetSwatches.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => onSetCustomAccentColor(s.hex)}
                className={`p-2 rounded-lg border text-xs flex items-center gap-2 cursor-pointer transition-all ${
                  effectiveAccentColor === s.hex
                    ? 'bg-slate-900 border-cyan-400 text-slate-100 shadow-sm'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: s.hex }} />
                <span className="truncate">{s.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Model Reasoning Speed Selection */}
        <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950 pb-2">
            <span>PRIMARY REASONING ENGINE</span>
            <Zap className="w-4 h-4 text-cyan-400" />
          </div>

          <div className="space-y-2">
            {[
              { id: 'fast', name: 'Gemini 3.1 Flash-Lite', desc: 'Ultra-low latency for instant voice synthesis' },
              { id: 'general', name: 'Gemini 3.5 Flash', desc: 'Balanced cognitive agility and deep technical code' },
              { id: 'complex', name: 'Gemini 3.8 Flash', desc: 'Maximum analytical depth and multi-step reasoning' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectModelChoice(m.id as any)}
                className={`w-full p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                  modelChoice === m.id
                    ? 'bg-cyan-950/80 border-cyan-500 text-cyan-200'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="font-bold text-xs text-slate-200">{m.name}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{m.desc}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  PhoneCall,
  Sliders,
  Globe,
  Radio,
  Zap,
  Play,
  RotateCcw,
  Sparkles,
  Shield,
  Activity,
  CheckCircle2,
} from 'lucide-react';
import { VoicePreset, JARVIS_VOICE_PRESETS } from '../../types';
import { WORLD_LANGUAGES, findLanguageByCode, getLanguageTestPhrase } from '../../utils/languages';

interface VoiceAssistantPageProps {
  selectedVoice: VoicePreset;
  onSelectVoice: (preset: VoicePreset) => void;
  speechRate: number;
  onSpeechRateChange: (rate: number) => void;
  autoSpeak: boolean;
  onToggleAutoSpeak: () => void;
  isAudioMuted: boolean;
  onToggleMute: () => void;
  isListening: boolean;
  onToggleListen: () => void;
  audioLevel: number;
  effectiveAccentColor: string;
  onOpenEmergencyCall: () => void;
  onTestVoice: (text?: string) => void;
}

export const VoiceAssistantPage: React.FC<VoiceAssistantPageProps> = ({
  selectedVoice,
  onSelectVoice,
  speechRate,
  onSpeechRateChange,
  autoSpeak,
  onToggleAutoSpeak,
  isAudioMuted,
  onToggleMute,
  isListening,
  onToggleListen,
  audioLevel,
  effectiveAccentColor,
  onOpenEmergencyCall,
  onTestVoice,
}) => {
  const [selectedLanguageCode, setSelectedLanguageCode] = useState<string>('en');
  const [customTestPhrase, setCustomTestPhrase] = useState<string>('');

  const currentLang = findLanguageByCode(selectedLanguageCode);

  const handleTestSelectedLanguage = () => {
    const phrase = customTestPhrase.trim() || getLanguageTestPhrase(selectedLanguageCode);
    onTestVoice(phrase);
  };

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-4 font-mono text-slate-200">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-cyan-950/70 bg-slate-950/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border"
            style={{
              borderColor: `${effectiveAccentColor}66`,
              backgroundColor: `${effectiveAccentColor}15`,
            }}
          >
            <Mic className="w-5 h-5 text-cyan-300 animate-pulse" />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-bold tracking-widest text-cyan-200">
              VOICE INTELLIGENCE & CALLING STATION
            </h1>
            <div className="text-xs text-slate-400 mt-0.5">
              Active Persona: <span style={{ color: effectiveAccentColor }}>{selectedVoice.name}</span> · Real-time speech synthesis & in-page phone uplink
            </div>
          </div>
        </div>

        {/* Quick Launch Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenEmergencyCall}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950 hover:bg-rose-900 border border-rose-500/80 text-rose-200 text-xs font-bold transition-all shadow-[0_0_12px_rgba(244,63,94,0.3)] cursor-pointer"
          >
            <PhoneCall className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
            <span>LAUNCH IN-PAGE CALL</span>
          </button>
        </div>
      </div>

      {/* Persona Selection Grid */}
      <div className="space-y-2">
        <div className="text-xs font-bold text-cyan-300 flex items-center justify-between">
          <span>SELECT TACTICAL AI VOICE PERSONA</span>
          <span className="text-[11px] text-slate-400">Dhoni, J.A.R.V.I.S., Friday, Charon, Zephyr</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {JARVIS_VOICE_PRESETS.map((preset) => {
            const isSelected = selectedVoice.id === preset.id;
            return (
              <div
                key={preset.id}
                onClick={() => onSelectVoice(preset)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${
                  isSelected
                    ? 'bg-slate-900/90 shadow-[0_0_20px_rgba(6,182,212,0.2)]'
                    : 'bg-slate-950/60 hover:bg-slate-900/40 border-slate-800'
                }`}
                style={{
                  borderColor: isSelected ? preset.accentHex : undefined,
                }}
              >
                {isSelected && (
                  <span
                    className="absolute top-0 right-0 w-12 h-12 bg-gradient-to-bl from-cyan-500/20 to-transparent"
                    style={{ borderTopRightRadius: '0.75rem' }}
                  />
                )}

                <div className="flex items-center justify-between mb-1.5">
                  <div className="font-bold text-xs text-slate-100 flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: preset.accentHex }}
                    />
                    {preset.name}
                  </div>
                  {isSelected && (
                    <span
                      className="text-[9px] font-bold px-1.5 py-0.5 rounded border"
                      style={{
                        borderColor: preset.accentHex,
                        color: preset.accentHex,
                      }}
                    >
                      ACTIVE
                    </span>
                  )}
                </div>

                <div className="text-[11px] font-semibold text-slate-300 mb-1">
                  {preset.tagline}
                </div>
                <p className="text-[10px] text-slate-400 line-clamp-2 mb-2">
                  {preset.description}
                </p>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
                  <span className="text-slate-500">Theme: {preset.theme}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectVoice(preset);
                      onTestVoice(preset.greeting);
                    }}
                    className="text-cyan-400 hover:text-cyan-200 flex items-center gap-1 cursor-pointer"
                  >
                    <Play className="w-3 h-3" />
                    <span>Sample Voice</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Voice Tuning & Multilingual Speech Synthesis Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Tuning & Audio Settings */}
        <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/75 backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950/80 pb-2">
            <span className="flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-cyan-400" />
              VOICE SYNTHESIS TUNING
            </span>
            <span className="text-[10px] text-slate-400">SPEECH CONFIG</span>
          </div>

          {/* Speech Rate Slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300">Speech Rate Velocity:</span>
              <span className="font-bold text-cyan-300">{speechRate.toFixed(2)}x</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[10px] text-slate-500">0.5x</span>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.05"
                value={speechRate}
                onChange={(e) => onSpeechRateChange(parseFloat(e.target.value))}
                className="flex-1 accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
              <span className="text-[10px] text-slate-500">2.0x</span>
            </div>
          </div>

          {/* Toggles */}
          <div className="grid grid-cols-2 gap-2 text-xs pt-2">
            <button
              type="button"
              onClick={onToggleAutoSpeak}
              className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                autoSpeak
                  ? 'bg-cyan-950/80 border-cyan-500/80 text-cyan-200'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              <div className="font-bold text-[11px]">Auto Vocal Responses</div>
              <div className="text-[9px] text-slate-400 mt-0.5">
                {autoSpeak ? 'ENABLED' : 'DISABLED'}
              </div>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                isAudioMuted
                  ? 'bg-amber-950/80 border-amber-500/80 text-amber-200'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              <div className="font-bold text-[11px]">Audio Output Mute</div>
              <div className="text-[9px] text-slate-400 mt-0.5">
                {isAudioMuted ? 'MUTED' : 'UNMUTED (100% VOL)'}
              </div>
            </button>
          </div>

          {/* Wake Word Status */}
          <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
              <div>
                <div className="font-bold text-slate-200 text-[11px]">Wake-Word Recognition</div>
                <div className="text-[9px] text-slate-400">
                  "Hey JARVIS", "Hey Dhoni", "Friday", "Charon"
                </div>
              </div>
            </div>
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold">
              ARMED
            </span>
          </div>
        </div>

        {/* Multilingual Voice Synthesis Station */}
        <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/75 backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950/80 pb-2">
            <span className="flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-cyan-400" />
              WORLD LANGUAGES SYNTHESIZER
            </span>
            <span className="text-[10px] text-slate-400">100+ LANGUAGES</span>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-300">Target Spoken Language:</label>
            <select
              value={selectedLanguageCode}
              onChange={(e) => setSelectedLanguageCode(e.target.value)}
              className="w-full bg-slate-900 border border-cyan-900/80 rounded-lg p-2 text-xs text-cyan-200 font-mono focus:outline-none focus:border-cyan-400"
            >
              {WORLD_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-slate-950 text-slate-200">
                  {lang.name} ({lang.nativeName}) - {lang.region}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-300">Test Phrase / Custom Sentence:</label>
            <input
              type="text"
              value={customTestPhrase}
              onChange={(e) => setCustomTestPhrase(e.target.value)}
              placeholder={getLanguageTestPhrase(selectedLanguageCode)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="pt-2 flex items-center justify-between">
            <span className="text-[10px] text-slate-400">
              Selected: {currentLang?.name} ({currentLang?.nativeName})
            </span>
            <button
              type="button"
              onClick={handleTestSelectedLanguage}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Synthesize Spoken Audio</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

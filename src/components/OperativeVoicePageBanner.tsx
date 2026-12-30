import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { VoicePreset, JARVIS_VOICE_PRESETS, HudThemeType, ModelSpeedChoice } from '../types';
import { THEME_CONFIGS } from '../utils/themeStyles';
import { WORLD_LANGUAGES, findLanguageByCode } from '../utils/languages';
import {
  Radio,
  Volume2,
  VolumeX,
  Check,
  ChevronDown,
  ChevronUp,
  Globe,
  Gauge,
  Minus,
  Plus,
  Activity,
  Sliders,
  Play,
  UserCheck,
  Zap,
} from 'lucide-react';

export interface OperativeVoicePageBannerProps {
  currentVoice: VoicePreset;
  onSelectVoice: (voice: VoicePreset) => void;
  onTestVoice: (langCode?: string) => void;
  isSpeaking: boolean;
  selectedLanguage?: string;
  onLanguageChange?: (langCode: string) => void;
  speechRate?: number;
  onSpeechRateChange?: (rate: number) => void;
  autoSpeak?: boolean;
  onToggleAutoSpeak?: () => void;
  modelChoice?: ModelSpeedChoice;
  onModelChange?: (model: ModelSpeedChoice) => void;
  onOpenAuthModal?: (mode: 'login' | 'register') => void;
  effectiveAccentColor?: string;
  customAccentColor?: string | null;
  onOpenSettings?: () => void;
}

export const OperativeVoicePageBanner: React.FC<OperativeVoicePageBannerProps> = ({
  currentVoice,
  onSelectVoice,
  onTestVoice,
  isSpeaking,
  selectedLanguage = 'en-US',
  onLanguageChange,
  speechRate = 1.0,
  onSpeechRateChange,
  autoSpeak = true,
  onToggleAutoSpeak,
  modelChoice = 'fast',
  onModelChange,
  onOpenAuthModal,
  effectiveAccentColor,
  customAccentColor,
  onOpenSettings,
}) => {
  const { currentUser, userProfile, updateUserVoicePreferences } = useAuth();
  const [isTuningOpen, setIsTuningOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const langObj = findLanguageByCode(selectedLanguage);
  const effectiveAccent = effectiveAccentColor || currentVoice.accentHex;
  const themeConfig = THEME_CONFIGS[currentVoice.theme] || THEME_CONFIGS.cyan;

  const handleSwitchVoice = async (preset: VoicePreset) => {
    onSelectVoice(preset);
    if (currentUser) {
      setIsSaving(true);
      try {
        await updateUserVoicePreferences(preset.id, preset.theme as HudThemeType);
      } catch (err) {
        console.warn('Voice preference save note:', err);
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleAdjustRate = (delta: number) => {
    if (!onSpeechRateChange) return;
    const nextRate = Math.max(0.5, Math.min(2.0, Number((speechRate + delta).toFixed(2))));
    onSpeechRateChange(nextRate);
  };

  return (
    <section
      aria-label="Voice Page Command Deck"
      className="border-b border-cyan-950/70 bg-slate-950/95 backdrop-blur-md shadow-sm transition-all"
    >
      {/* Primary Sleek Bar: Prominently Visible & Responsive */}
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4 py-1.5 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
        
        {/* Left: Active Persona Indicator */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center font-bold text-xs text-slate-950 shadow-md shrink-0 transition-transform"
            style={{
              backgroundColor: effectiveAccent,
              boxShadow: `0 0 10px ${effectiveAccent}50`,
            }}
          >
            <Radio className={`w-3.5 h-3.5 text-slate-950 ${isSpeaking ? 'animate-ping' : 'animate-pulse'}`} />
          </div>

          <div className="flex items-center gap-1.5">
            <span className="hud-font font-bold text-xs sm:text-sm tracking-wider text-slate-100 uppercase whitespace-nowrap">
              {currentVoice.aiPersonaName}
            </span>
            <span
              className="text-[9px] font-mono px-1.5 py-0.2 rounded font-semibold tracking-wider uppercase hidden sm:inline-block border shrink-0"
              style={{
                backgroundColor: `${effectiveAccent}15`,
                borderColor: `${effectiveAccent}50`,
                color: effectiveAccent,
              }}
            >
              VOICE CORE
            </span>
          </div>
        </div>

        {/* Center: Quick Persona Switcher Buttons (Dhoni, J.A.R.V.I.S., F.R.I.D.A.Y., etc.) */}
        <div className="flex items-center gap-1 p-0.5 bg-slate-900/90 border border-slate-800 rounded-lg overflow-x-auto no-scrollbar shrink-0">
          {JARVIS_VOICE_PRESETS.map((preset) => {
            const isSelected = currentVoice.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSwitchVoice(preset)}
                className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 rounded-md text-[11px] font-mono transition-all whitespace-nowrap cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-slate-800 text-slate-100 font-bold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
                style={
                  isSelected
                    ? {
                        borderWidth: '1px',
                        borderColor: `${preset.accentHex}80`,
                        boxShadow: `0 0 8px ${preset.accentHex}40`,
                      }
                    : {}
                }
                title={`Switch Voice Page to ${preset.aiPersonaName} (${preset.voiceCode})`}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: preset.accentHex,
                    boxShadow: isSelected ? `0 0 6px ${preset.accentHex}` : 'none',
                  }}
                />
                <span>{preset.aiPersonaName}</span>
              </button>
            );
          })}
        </div>

        {/* Right: Language Selector + Audio Test + Tuning Toggle */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* World Languages Dropdown */}
          {onLanguageChange && (
            <div className="flex items-center gap-1 bg-slate-900/90 border border-slate-700/80 hover:border-cyan-500/70 rounded-lg px-2 py-1 text-xs transition-colors shrink-0">
              <Globe className="w-3 h-3 text-cyan-400 shrink-0" />
              <select
                value={selectedLanguage}
                onChange={(e) => onLanguageChange(e.target.value)}
                className="bg-transparent text-slate-200 text-[11px] focus:outline-none cursor-pointer font-mono max-w-[90px] sm:max-w-[130px] truncate"
                title="Select Voice Language"
              >
                {WORLD_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-slate-950 text-slate-100">
                    {lang.flag} {lang.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Test Voice Audio Button */}
          <button
            type="button"
            onClick={() => onTestVoice(selectedLanguage)}
            disabled={isSpeaking}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border font-mono text-[11px] transition-all cursor-pointer shrink-0 ${
              isSpeaking
                ? 'bg-cyan-950/90 border-cyan-400 text-cyan-200 shadow-[0_0_10px_rgba(6,182,212,0.4)]'
                : 'bg-cyan-950/40 border-cyan-800/70 hover:bg-cyan-900/50 text-cyan-200 hover:border-cyan-500/70'
            }`}
            title={`Test audio vocalization in ${langObj.name}`}
          >
            {isSpeaking ? (
              <>
                <Activity className="w-3 h-3 text-cyan-300 animate-pulse" />
                <span className="hidden sm:inline">LIVE</span>
              </>
            ) : (
              <>
                <Play className="w-3 h-3 text-cyan-400" />
                <span>TEST</span>
              </>
            )}
          </button>

          {/* Tuning & Specs Drawer Toggle */}
          <button
            type="button"
            onClick={() => setIsTuningOpen(!isTuningOpen)}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-mono transition-all cursor-pointer shrink-0 ${
              isTuningOpen
                ? 'bg-slate-800 border-cyan-500/70 text-cyan-300'
                : 'bg-slate-900/90 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
            title="Expand Voice Tuning (Speech Rate, Auto-Speak, Model Choice)"
          >
            <Sliders className="w-3 h-3 text-cyan-400" />
            <span className="hidden sm:inline">TUNING</span>
            {isTuningOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Collapsible Tuning Drawer (Smoothly Revealed only when requested) */}
      {isTuningOpen && (
        <div className="border-t border-slate-800/80 bg-slate-900/95 px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs font-mono animate-fadeIn">
          {/* Persona Tagline */}
          <div className="flex items-center gap-2 text-slate-300 text-xs">
            <span className="font-bold text-slate-100">{currentVoice.name}:</span>
            <span className="italic text-slate-400">"{currentVoice.tagline}"</span>
            <span className="text-cyan-400 text-[10px] hidden md:inline">
              ({currentVoice.voiceCode} • 24kHz Synth)
            </span>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Speech Rate Controls */}
            {onSpeechRateChange && (
              <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1">
                <Gauge className="w-3.5 h-3.5 text-cyan-400" />
                <span className="text-[10px] text-slate-400">RATE:</span>
                <button
                  type="button"
                  onClick={() => handleAdjustRate(-0.1)}
                  disabled={speechRate <= 0.5}
                  className="p-0.5 rounded hover:bg-slate-800 text-slate-300 disabled:opacity-30 cursor-pointer"
                  title="Slow down speech rate"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="font-bold text-cyan-300 text-[11px] w-8 text-center">
                  {speechRate.toFixed(1)}x
                </span>
                <button
                  type="button"
                  onClick={() => handleAdjustRate(0.1)}
                  disabled={speechRate >= 2.0}
                  className="p-0.5 rounded hover:bg-slate-800 text-slate-300 disabled:opacity-30 cursor-pointer"
                  title="Speed up speech rate"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            )}

            {/* Auto-Speak Toggle */}
            {onToggleAutoSpeak && (
              <button
                type="button"
                onClick={onToggleAutoSpeak}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] transition-all cursor-pointer ${
                  autoSpeak
                    ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
                title="Toggle Automatic Voice Output for incoming messages"
              >
                {autoSpeak ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 text-slate-500" />}
                <span>AUTO-VOICE: {autoSpeak ? 'ON' : 'OFF'}</span>
              </button>
            )}

            {/* Speed Model Choice */}
            {onModelChange && (
              <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-lg p-0.5">
                {(['fast', 'general', 'complex'] as ModelSpeedChoice[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onModelChange(m)}
                    className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold transition-all cursor-pointer ${
                      modelChoice === m
                        ? 'bg-cyan-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

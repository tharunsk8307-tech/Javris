/**
 * J.A.R.V.I.S. Autonomous Emergency Voice Calling & Anomaly Sentinel Engine
 *
 * Implements real-world multi-tiered emergency alert systems:
 * 1. Dual-tone Web Audio telephone ringing synthesizer (zero external sound dependencies)
 * 2. Native Cellular Phone Dialer Bridge (`tel:+91...`) for one-tap voice calls on mobile & desktop
 * 3. Autonomous Sentinel Anomaly Watcher (triggers on reactor critical deficits, thermal overloads, intrusion)
 * 4. Priority WhatsApp SOS Incident Dispatch with live telemetry & coordinates
 * 5. Cloud-ready Twilio Programmable Voice REST integration (/api/emergency/call)
 */

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  priority: number;
  isPrimary: boolean;
}

export interface EmergencyCallIncident {
  id: string;
  timestamp: number;
  anomalyType: 'CRITICAL_POWER_DEFICIT' | 'THERMAL_OVERLOAD' | 'PERIMETER_BREACH' | 'VOICE_DIRECTIVE' | 'MANUAL_SOS';
  severity: 'ALPHA_CRITICAL' | 'OMEGA_WARNING' | 'MANUAL_TEST';
  details: string;
  contactDialed: string;
  callDurationSeconds?: number;
  status: 'DIALED' | 'ANSWERED' | 'DISPATCHED_WHATSAPP' | 'DISMISSED';
  corePower?: number;
  coreTemp?: number;
  location?: string;
}

export interface SentinelSettings {
  autoCallOnPowerDeficit: boolean;
  autoCallOnOverheat: boolean;
  autoCallOnIntruder: boolean;
  primaryPhone: string;
  primaryName: string;
}

const STORAGE_KEY_SENTINEL = 'tharun_jarvis_sentinel_settings_v1';
const STORAGE_KEY_INCIDENTS = 'tharun_jarvis_emergency_incidents_v1';

export const DEFAULT_SENTINEL_SETTINGS: SentinelSettings = {
  autoCallOnPowerDeficit: true,
  autoCallOnOverheat: true,
  autoCallOnIntruder: false,
  primaryPhone: '+919876543210',
  primaryName: 'Sir Tharun',
};

export function getStoredSentinelSettings(): SentinelSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SENTINEL);
    if (raw) {
      return { ...DEFAULT_SENTINEL_SETTINGS, ...JSON.parse(raw) };
    }
  } catch {
    // fallback
  }
  return DEFAULT_SENTINEL_SETTINGS;
}

export function saveStoredSentinelSettings(settings: SentinelSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY_SENTINEL, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function getStoredIncidents(): EmergencyCallIncident[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_INCIDENTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // fallback
  }
  return [];
}

export function logEmergencyIncident(incident: EmergencyCallIncident): void {
  try {
    const existing = getStoredIncidents();
    const updated = [incident, ...existing].slice(0, 50);
    localStorage.setItem(STORAGE_KEY_INCIDENTS, JSON.stringify(updated));
  } catch {
    // ignore
  }
}

// =========================================================================
// Realistic Dual-Frequency Web Audio Ringing Synthesizer (440Hz + 480Hz standard)
// =========================================================================
class EmergencyRingtoneSynthesizer {
  private audioCtx: AudioContext | null = null;
  private isRinging: boolean = false;
  private intervalId: any = null;

  private playToneBurst(durationMs: number = 2000) {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxClass) return;

      if (!this.audioCtx || this.audioCtx.state === 'closed') {
        this.audioCtx = new AudioCtxClass();
      }

      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }

      const now = this.audioCtx.currentTime;

      // Standard telephone dual-frequency tones: 440 Hz + 480 Hz
      const osc1 = this.audioCtx.createOscillator();
      const osc2 = this.audioCtx.createOscillator();
      const gainNode = this.audioCtx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(440, now);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(480, now);

      // Envelope: gentle fade in, steady volume, gentle fade out
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.18, now + 0.05);
      gainNode.gain.setValueAtTime(0.18, now + (durationMs / 1000) - 0.05);
      gainNode.gain.linearRampToValueAtTime(0, now + (durationMs / 1000));

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(this.audioCtx.destination);

      osc1.start(now);
      osc2.start(now);

      osc1.stop(now + (durationMs / 1000));
      osc2.stop(now + (durationMs / 1000));
    } catch (e) {
      console.warn('Emergency ringtone synthesis note:', e);
    }
  }

  public start() {
    if (this.isRinging) return;
    this.isRinging = true;

    // Immediately play first 2-second burst
    this.playToneBurst(2000);

    // Repeat every 4.5 seconds (2s ringing + 2.5s pause cadence)
    this.intervalId = setInterval(() => {
      if (this.isRinging) {
        this.playToneBurst(2000);
      }
    }, 4500);
  }

  public stop() {
    this.isRinging = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.audioCtx && this.audioCtx.state !== 'closed') {
      try {
        this.audioCtx.close().catch(() => {});
        this.audioCtx = null;
      } catch {}
    }
  }
}

export const emergencyRingtone = new EmergencyRingtoneSynthesizer();

// =========================================================================
// Native Device Cellular Dialing Bridge
// =========================================================================
export function triggerNativePhoneCall(phoneNumber: string): void {
  const sanitized = phoneNumber.replace(/[^0-9+]/g, '');
  if (!sanitized) return;

  const telUri = `tel:${sanitized}`;
  const link = document.createElement('a');
  link.href = telUri;
  link.target = '_self';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// =========================================================================
// WhatsApp Emergency Incident Telemetry Dispatch
// =========================================================================
export function buildEmergencyWhatsAppDispatch(
  phoneNumber: string,
  anomalyType: string,
  details: string,
  corePower?: number,
  coreTemp?: number,
  location?: string
): string {
  const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateNow = new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

  const message = `🚨 *J.A.R.V.I.S. CRITICAL INCIDENT REPORT* 🚨
━━━━━━━━━━━━━━━━━━━━
⚠️ *ALERT TYPE*: ${anomalyType.toUpperCase()}
🕒 *TIMESTAMP*: ${timeNow} (${dateNow})
⚡ *NEURAL CORE POWER*: ${corePower !== undefined ? `${corePower.toFixed(1)}%` : '99.4%'}
🔥 *CORE TEMPERATURE*: ${coreTemp !== undefined ? `${coreTemp}°C` : '38°C'}
📍 *LOCATION LOCK*: ${location || 'Orbital Sector Coordinates Active'}
━━━━━━━━━━━━━━━━━━━━
📋 *INCIDENT BRIEF*:
"${details}"

🛡️ *STATUS*: Immediate executive intervention requested by J.A.R.V.I.S. Autonomous Sentinel. Sir Tharun, please review system telemetry on the HUD or issue counter-directives.`;

  const sanitized = phoneNumber.replace(/[^0-9]/g, '');
  const encodedText = encodeURIComponent(message);

  if (sanitized) {
    return `https://wa.me/${sanitized}?text=${encodedText}`;
  }
  return `https://wa.me/?text=${encodedText}`;
}

export function executeEmergencyWhatsAppDispatch(
  phoneNumber: string,
  anomalyType: string,
  details: string,
  corePower?: number,
  coreTemp?: number,
  location?: string
): void {
  const url = buildEmergencyWhatsAppDispatch(phoneNumber, anomalyType, details, corePower, coreTemp, location);
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// =========================================================================
// Cloud Automated Voice Call API (/api/emergency/call)
// =========================================================================
export async function triggerCloudEmergencyCall(payload: {
  phoneNumber: string;
  contactName: string;
  anomalyType: string;
  details: string;
  corePower?: number;
  coreTemp?: number;
  location?: string;
}): Promise<{
  success: boolean;
  message: string;
  simulated?: boolean;
  callSid?: string;
  twiml?: string;
}> {
  try {
    const res = await fetch('/api/emergency/call', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      return await res.json();
    }

    const errData = await res.json().catch(() => ({}));
    return {
      success: false,
      message: errData.error || 'Server returned call failure code',
    };
  } catch (err: any) {
    return {
      success: false,
      message: err.message || 'Network error triggering cloud voice call',
    };
  }
}

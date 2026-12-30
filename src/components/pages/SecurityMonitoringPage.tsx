import React, { useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Video,
  Lock,
  Unlock,
  AlertTriangle,
  UserCheck,
  UserX,
  Eye,
  EyeOff,
  Flame,
  Radio,
  Clock,
} from 'lucide-react';

interface SecurityMonitoringPageProps {
  effectiveAccentColor?: string;
  onSendDirective?: (text: string) => void;
  onEmergencyLockdown?: () => void;
}

interface SecurityLog {
  id: string;
  timestamp: string;
  event: string;
  sector: string;
  severity: 'NOMINAL' | 'WARNING' | 'ALERT';
}

export const SecurityMonitoringPage: React.FC<SecurityMonitoringPageProps> = ({
  effectiveAccentColor = '#06b6d4',
  onSendDirective,
  onEmergencyLockdown,
}) => {
  const [isLockdownActive, setIsLockdownActive] = useState(false);
  const [privacyMode, setPrivacyMode] = useState(false);

  const [securityLogs, setSecurityLogs] = useState<SecurityLog[]>([
    { id: 'sec-1', timestamp: '10:42:15', event: 'Biometric Face Lock: Sir Tharun (Level 7 Clearance)', sector: 'Main Lab Terminal', severity: 'NOMINAL' },
    { id: 'sec-2', timestamp: '09:18:04', event: 'Perimeter Sensor Ping: Optical alignment verified', sector: 'South Gate Sector 4', severity: 'NOMINAL' },
    { id: 'sec-3', timestamp: '08:05:22', event: 'Firewall Audit: 0 unauthorized SSH attempts detected', sector: 'Neural Server Node', severity: 'NOMINAL' },
    { id: 'sec-4', timestamp: 'Yesterday', event: 'Sentinel Routine: Simulated power drop test completed', sector: 'Arc Core Enclosure', severity: 'NOMINAL' },
  ]);

  const perimeterFeeds = [
    { name: 'CAM-01: Research Workshop', status: 'STREAMING', fps: 60 },
    { name: 'CAM-02: Arc Core Containment', status: 'STREAMING', fps: 60 },
    { name: 'CAM-03: Perimeter North Gate', status: 'STREAMING', fps: 30 },
    { name: 'CAM-04: Aerial Drone Recon', status: 'STREAMING', fps: 60 },
  ];

  const handleToggleLockdown = () => {
    setIsLockdownActive(!isLockdownActive);
    if (!isLockdownActive) {
      setSecurityLogs([
        {
          id: String(Date.now()),
          timestamp: new Date().toLocaleTimeString(),
          event: 'CRITICAL: EMERGENCY FACILITY LOCKDOWN ENGAGED BY OPERATOR',
          sector: 'ALL SECTORS',
          severity: 'ALERT',
        },
        ...securityLogs,
      ]);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-4 font-mono text-slate-200">
      {/* Top Banner */}
      <div
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border transition-all ${
          isLockdownActive
            ? 'bg-rose-950/90 border-rose-500 shadow-[0_0_25px_rgba(244,63,94,0.5)] animate-pulse'
            : 'bg-slate-950/80 border-cyan-950/70'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border ${
              isLockdownActive ? 'border-rose-400 bg-rose-900/60' : 'border-cyan-500/40 bg-cyan-950/50'
            }`}
          >
            <ShieldAlert className={`w-5 h-5 ${isLockdownActive ? 'text-rose-200 animate-spin' : 'text-cyan-300'}`} />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-bold tracking-widest text-cyan-200">
              SECURITY MONITORING // SENTINEL DEFENSE MATRIX
            </h1>
            <div className="text-xs text-slate-400 mt-0.5">
              Status: {isLockdownActive ? 'FACILITY EMERGENCY LOCKDOWN' : 'ALL PERIMETERS SECURE & NOMINAL'}
            </div>
          </div>
        </div>

        {/* Action Toggles */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPrivacyMode(!privacyMode)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
              privacyMode ? 'bg-amber-950 border-amber-600 text-amber-200' : 'bg-slate-900 border-slate-700 text-slate-300'
            }`}
          >
            {privacyMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{privacyMode ? 'PRIVACY SHIELD ON' : 'PRIVACY SHIELD'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleLockdown}
            className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              isLockdownActive
                ? 'bg-rose-600 text-white border-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.8)]'
                : 'bg-rose-950/80 hover:bg-rose-900 border-rose-700 text-rose-300'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{isLockdownActive ? 'DISENGAGE LOCKDOWN' : 'INITIATE LOCKDOWN'}</span>
          </button>
        </div>
      </div>

      {/* Camera Grid (4 Feeds) */}
      <div className="space-y-2">
        <div className="text-xs font-bold text-cyan-300 flex items-center justify-between">
          <span>REAL-TIME SURVEILLANCE CAMERAS</span>
          <span className="text-[10px] text-emerald-400">ENCRYPTED FIBER OPTIC FEED</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {perimeterFeeds.map((feed) => (
            <div
              key={feed.name}
              className="p-3 rounded-xl border border-cyan-950/80 bg-slate-950/80 flex flex-col justify-between h-44 relative overflow-hidden"
            >
              <div className="flex items-center justify-between text-[11px] z-10">
                <span className="font-bold text-slate-200 truncate">{feed.name}</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>

              {/* Simulated camera raster graphic */}
              <div className="absolute inset-0 flex items-center justify-center opacity-30 pointer-events-none">
                <div
                  className="w-full h-full"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle, rgba(6,182,212,0.15) 1px, transparent 1px), linear-gradient(rgba(6,182,212,0.05) 1px, transparent 1px)',
                    backgroundSize: '16px 16px',
                  }}
                />
              </div>

              <div className="z-10 flex items-center justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-900">
                <span>{feed.status}</span>
                <span>{feed.fps} FPS · 4K UHD</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Security Audit & Biometric Logs */}
      <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
        <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950 pb-2">
          <span>SECURITY ACCESS & INCIDENT AUDIT LOG</span>
          <span className="text-[10px] text-slate-400">REAL-TIME SENTINEL WATCHER</span>
        </div>

        <div className="space-y-2">
          {securityLogs.map((log) => (
            <div
              key={log.id}
              className={`p-2.5 rounded-lg border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                log.severity === 'ALERT'
                  ? 'bg-rose-950/70 border-rose-600 text-rose-200'
                  : 'bg-slate-900/60 border-slate-800 text-slate-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span className="text-slate-400">{log.timestamp}</span>
                <span className="font-semibold">{log.event}</span>
              </div>
              <span className="text-[10px] text-cyan-400 font-mono shrink-0">
                [{log.sector}]
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

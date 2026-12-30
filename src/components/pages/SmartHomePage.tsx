import React, { useState } from 'react';
import {
  Home,
  Lightbulb,
  Fan,
  Tv,
  Lock,
  Unlock,
  Thermometer,
  ShieldCheck,
  Zap,
  Radio,
  Sliders,
  Power,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';

interface SmartHomePageProps {
  effectiveAccentColor?: string;
  onSendDirective?: (text: string) => void;
}

interface SmartLight {
  id: string;
  room: string;
  isOn: boolean;
  brightness: number;
  colorHex: string;
}

export const SmartHomePage: React.FC<SmartHomePageProps> = ({
  effectiveAccentColor = '#06b6d4',
  onSendDirective,
}) => {
  const [lights, setLights] = useState<SmartLight[]>([
    { id: 'l1', room: 'Living Room Arc Chandelier', isOn: true, brightness: 85, colorHex: '#06b6d4' },
    { id: 'l2', room: 'Stark Research Workshop', isOn: true, brightness: 100, colorHex: '#00f0ff' },
    { id: 'l3', room: 'Master Executive Suite', isOn: false, brightness: 40, colorHex: '#f59e0b' },
    { id: 'l4', room: 'Perimeter Armor Bay', isOn: true, brightness: 70, colorHex: '#f43f5e' },
  ]);

  const [acTemp, setAcTemp] = useState(21);
  const [acPower, setAcPower] = useState(true);
  const [acFanSpeed, setAcFanSpeed] = useState<'low' | 'med' | 'high' | 'turbo'>('med');
  const [tvPower, setTvPower] = useState(false);
  const [tvVolume, setTvVolume] = useState(24);
  const [vaultLocked, setVaultLocked] = useState(true);
  const [frontDoorLocked, setFrontDoorLocked] = useState(true);

  const toggleLight = (id: string) => {
    setLights(
      lights.map((l) => (l.id === id ? { ...l, isOn: !l.isOn } : l))
    );
  };

  const setPresetScene = (sceneName: string, hex: string) => {
    setLights(
      lights.map((l) => ({
        ...l,
        isOn: true,
        colorHex: hex,
        brightness: sceneName === 'Red Alert' ? 100 : 80,
      }))
    );
  };

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-4 font-mono text-slate-200">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-cyan-950/70 bg-slate-950/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border border-cyan-500/40"
            style={{ backgroundColor: 'rgba(6, 182, 212, 0.12)' }}
          >
            <Home className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-bold tracking-widest text-cyan-200">
              SMART HOME & IOT AUTOMATION GRID
            </h1>
            <div className="text-xs text-slate-400 mt-0.5">
              MQTT Broker: Connected · Home Assistant Node #85 · Protocol: Zigbee 3.0 / Matter
            </div>
          </div>
        </div>

        {/* Scene Presets */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setPresetScene('Tactical Cyan', '#06b6d4')}
            className="px-2.5 py-1 rounded bg-cyan-950 border border-cyan-800 text-cyan-300 text-xs font-bold cursor-pointer hover:bg-cyan-900"
          >
            Tactical Cyan
          </button>
          <button
            type="button"
            onClick={() => setPresetScene('Red Alert', '#f43f5e')}
            className="px-2.5 py-1 rounded bg-rose-950 border border-rose-800 text-rose-300 text-xs font-bold cursor-pointer hover:bg-rose-900"
          >
            Red Alert
          </button>
          <button
            type="button"
            onClick={() => setPresetScene('Stealth Night', '#8b5cf6')}
            className="px-2.5 py-1 rounded bg-purple-950 border border-purple-800 text-purple-300 text-xs font-bold cursor-pointer hover:bg-purple-900"
          >
            Stealth Night
          </button>
        </div>
      </div>

      {/* Grid of Devices */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Smart Lights (6 cols) */}
        <div className="lg:col-span-6 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950 pb-2">
            <span className="flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-cyan-400" />
              SMART LIGHTING FIXTURES
            </span>
            <span className="text-[10px] text-emerald-400">4 NODES SYNCED</span>
          </div>

          <div className="space-y-2.5">
            {lights.map((l) => (
              <div
                key={l.id}
                className="p-3 rounded-lg bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 truncate">
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0 shadow-sm transition-all"
                    style={{
                      backgroundColor: l.isOn ? l.colorHex : '#334155',
                      boxShadow: l.isOn ? `0 0 10px ${l.colorHex}` : 'none',
                    }}
                  />
                  <div className="truncate">
                    <div className="text-xs font-bold text-slate-200 truncate">{l.room}</div>
                    <div className="text-[10px] text-slate-400">
                      Brightness: {l.isOn ? `${l.brightness}%` : 'OFF'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={l.brightness}
                    disabled={!l.isOn}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setLights(lights.map((item) => (item.id === l.id ? { ...item, brightness: val } : item)));
                    }}
                    className="w-16 accent-cyan-400 h-1 bg-slate-800 rounded cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => toggleLight(l.id)}
                    className={`p-1.5 rounded-lg border text-xs cursor-pointer ${
                      l.isOn
                        ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold'
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Climate & Thermostats (3 cols) */}
        <div className="lg:col-span-3 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950 pb-2">
            <span className="flex items-center gap-1.5">
              <Thermometer className="w-4 h-4 text-cyan-400" />
              CLIMATE CONTROL
            </span>
            <button
              type="button"
              onClick={() => setAcPower(!acPower)}
              className={`text-[10px] px-2 py-0.5 rounded font-bold cursor-pointer ${
                acPower ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-slate-900 text-slate-400'
              }`}
            >
              {acPower ? 'ACTIVE' : 'OFF'}
            </button>
          </div>

          <div className="flex flex-col items-center justify-center py-4 bg-slate-900/60 rounded-xl border border-slate-800">
            <div className="text-4xl font-bold text-cyan-200">{acTemp}°C</div>
            <div className="text-[11px] text-slate-400 mt-1">Stark Eco-Inverter Mode</div>
            <div className="flex items-center gap-3 mt-3">
              <button
                type="button"
                onClick={() => setAcTemp(Math.max(16, acTemp - 1))}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold flex items-center justify-center cursor-pointer"
              >
                -
              </button>
              <button
                type="button"
                onClick={() => setAcTemp(Math.min(28, acTemp + 1))}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold flex items-center justify-center cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <span className="text-slate-400">Fan Speed:</span>
            <div className="flex items-center gap-1">
              {(['low', 'med', 'high', 'turbo'] as const).map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => setAcFanSpeed(speed)}
                  className={`text-[9px] px-1.5 py-0.5 rounded uppercase font-bold cursor-pointer ${
                    acFanSpeed === speed
                      ? 'bg-cyan-500 text-slate-950'
                      : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {speed}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Security Door Locks & Entertainment (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          {/* Locks */}
          <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950 pb-2">
              <span className="flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-cyan-400" />
                SECURITY LOCKS
              </span>
              <span className="text-[10px] text-emerald-400">ARMED</span>
            </div>

            <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs">
              <div>
                <div className="font-bold text-slate-200">Lab Vault Lock</div>
                <div className="text-[10px] text-slate-500">Biometric Level 7</div>
              </div>
              <button
                type="button"
                onClick={() => setVaultLocked(!vaultLocked)}
                className={`p-1.5 rounded cursor-pointer ${
                  vaultLocked ? 'bg-rose-950 text-rose-300 border border-rose-800' : 'bg-emerald-950 text-emerald-300'
                }`}
              >
                {vaultLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs">
              <div>
                <div className="font-bold text-slate-200">Front Perimeter Gate</div>
                <div className="text-[10px] text-slate-500">Mag-Lock Sensor</div>
              </div>
              <button
                type="button"
                onClick={() => setFrontDoorLocked(!frontDoorLocked)}
                className={`p-1.5 rounded cursor-pointer ${
                  frontDoorLocked ? 'bg-rose-950 text-rose-300 border border-rose-800' : 'bg-emerald-950 text-emerald-300'
                }`}
              >
                {frontDoorLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Smart TV */}
          <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-2">
            <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950 pb-2">
              <span className="flex items-center gap-1.5">
                <Tv className="w-4 h-4 text-cyan-400" />
                STARK ULTRA-OLED
              </span>
              <button
                type="button"
                onClick={() => setTvPower(!tvPower)}
                className={`text-[9px] px-2 py-0.5 rounded font-bold cursor-pointer ${
                  tvPower ? 'bg-cyan-500 text-slate-950' : 'bg-slate-900 text-slate-400'
                }`}
              >
                {tvPower ? 'POWER ON' : 'OFF'}
              </button>
            </div>
            <div className="text-xs text-slate-400">Volume: {tvVolume}%</div>
            <input
              type="range"
              min="0"
              max="100"
              value={tvVolume}
              onChange={(e) => setTvVolume(parseInt(e.target.value))}
              disabled={!tvPower}
              className="w-full accent-cyan-400 h-1 bg-slate-800 rounded cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

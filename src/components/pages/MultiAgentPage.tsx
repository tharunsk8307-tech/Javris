import React, { useState } from 'react';
import {
  Bot,
  Layers,
  ArrowRight,
  Send,
  Sparkles,
  Cpu,
  Activity,
  CheckCircle2,
  Clock,
  Zap,
} from 'lucide-react';

interface MultiAgentPageProps {
  effectiveAccentColor?: string;
  onSendDirective?: (text: string) => void;
}

interface AgentInfo {
  id: string;
  name: string;
  role: string;
  model: string;
  status: 'ONLINE' | 'ACTIVE' | 'IDLE' | 'BUSY';
  cpuLoad: string;
  memoryUsage: string;
  tasksCompleted: number;
}

interface InterAgentMessage {
  id: string;
  from: string;
  to: string;
  timestamp: string;
  content: string;
}

export const MultiAgentPage: React.FC<MultiAgentPageProps> = ({
  effectiveAccentColor = '#06b6d4',
  onSendDirective,
}) => {
  const [agents, setAgents] = useState<AgentInfo[]>([
    { id: 'a1', name: 'J.A.R.V.I.S. Prime', role: 'Chief Swarm Orchestrator', model: 'gemini-3.5-flash', status: 'ONLINE', cpuLoad: '8.4%', memoryUsage: '420 MB', tasksCompleted: 142 },
    { id: 'a2', name: 'Sentinel Defense', role: 'Security & Critical Anomaly Watcher', model: 'gemini-3.1-flash-lite', status: 'ACTIVE', cpuLoad: '4.2%', memoryUsage: '180 MB', tasksCompleted: 384 },
    { id: 'a3', name: 'Stark Coder', role: 'Full-Stack Code Synthesizer', model: 'gemini-3.5-flash', status: 'IDLE', cpuLoad: '1.1%', memoryUsage: '260 MB', tasksCompleted: 88 },
    { id: 'a4', name: 'Optic Scout', role: 'Computer Vision & Optical Telemetry', model: 'gemini-3.8-flash', status: 'ACTIVE', cpuLoad: '12.8%', memoryUsage: '512 MB', tasksCompleted: 219 },
    { id: 'a5', name: 'AutoBot Runner', role: 'Hardware & OS Process Automation', model: 'gemini-3.1-flash-lite', status: 'IDLE', cpuLoad: '2.0%', memoryUsage: '140 MB', tasksCompleted: 95 },
  ]);

  const [messageBus, setMessageBus] = useState<InterAgentMessage[]>([
    { id: 'm1', from: 'Sentinel Defense', to: 'J.A.R.V.I.S. Prime', timestamp: '10:41:02', content: 'Arc Reactor core power verified at 99.4%. Sub-90% emergency threshold is monitored.' },
    { id: 'm2', from: 'J.A.R.V.I.S. Prime', to: 'Optic Scout', timestamp: '10:41:08', content: 'Maintain continuous 3D spatial alignment with operator Sir Tharun.' },
    { id: 'm3', from: 'Optic Scout', to: 'J.A.R.V.I.S. Prime', timestamp: '10:41:14', content: 'Biometric optical lock confirmed with 99.8% match confidence.' },
    { id: 'm4', from: 'Stark Coder', to: 'AutoBot Runner', timestamp: '10:42:00', content: 'TypeScript compilation passed with 0 errors. App ready for hot deployment.' },
  ]);

  const [targetAgent, setTargetAgent] = useState('J.A.R.V.I.S. Prime');
  const [injectedDirective, setInjectedDirective] = useState('');

  const handleInjectDirective = () => {
    if (!injectedDirective.trim()) return;

    const newMsg: InterAgentMessage = {
      id: String(Date.now()),
      from: 'Commander (Sir Tharun)',
      to: targetAgent,
      timestamp: new Date().toLocaleTimeString(),
      content: injectedDirective.trim(),
    };

    setMessageBus([...messageBus, newMsg]);
    setInjectedDirective('');

    setTimeout(() => {
      setMessageBus((prev) => [
        ...prev,
        {
          id: String(Date.now() + 1),
          from: targetAgent,
          to: 'Commander (Sir Tharun)',
          timestamp: new Date().toLocaleTimeString(),
          content: `Directive received and queued into high-priority autonomous workflow pipeline.`,
        },
      ]);
    }, 400);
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
            <Bot className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-bold tracking-widest text-cyan-200">
              MULTI-AGENT CONTROL CENTER // SWARM ORCHESTRATION
            </h1>
            <div className="text-xs text-slate-400 mt-0.5">
              5 Specialized Autonomous Agents · Inter-Agent Neural Bus · Collaborative Execution
            </div>
          </div>
        </div>

        <span className="text-xs px-2.5 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold">
          SWARM COHESION: 100%
        </span>
      </div>

      {/* Agents Roster Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {agents.map((agent) => (
          <div
            key={agent.id}
            className="p-3.5 rounded-xl border border-cyan-950/80 bg-slate-950/80 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs text-slate-100">{agent.name}</span>
                <span
                  className={`text-[9px] px-1.5 py-0.5 rounded border font-bold ${
                    agent.status === 'ACTIVE'
                      ? 'bg-cyan-950 text-cyan-300 border-cyan-800'
                      : agent.status === 'ONLINE'
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  {agent.status}
                </span>
              </div>
              <div className="text-[11px] text-cyan-400 mb-2">{agent.role}</div>
              <div className="text-[10px] text-slate-400 space-y-0.5">
                <div>Model: {agent.model}</div>
                <div>CPU Load: {agent.cpuLoad} · Memory: {agent.memoryUsage}</div>
                <div>Tasks Completed: {agent.tasksCompleted}</div>
              </div>
            </div>

            <div className="pt-2 mt-3 border-t border-slate-900 flex justify-between items-center text-[10px]">
              <span className="text-slate-500">Autonomous</span>
              <button
                type="button"
                onClick={() => setTargetAgent(agent.name)}
                className="text-cyan-400 hover:text-cyan-200 cursor-pointer"
              >
                Direct Message
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Inter-Agent Live Message Bus & Directive Injection */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Message Bus (8 cols) */}
        <div className="lg:col-span-8 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950 pb-2">
            <span>INTER-AGENT MESSAGE BUS STREAM</span>
            <span className="text-[10px] text-slate-400">REAL-TIME TELEMETRY</span>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {messageBus.map((msg) => (
              <div
                key={msg.id}
                className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 text-xs"
              >
                <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                  <span className="text-cyan-400 font-semibold">{msg.from} → {msg.to}</span>
                  <span>{msg.timestamp}</span>
                </div>
                <div className="text-slate-300">{msg.content}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Manual Directive Injection (4 cols) */}
        <div className="lg:col-span-4 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950 pb-2">
            <span>DISPATCH TARGET DIRECTIVE</span>
            <Zap className="w-4 h-4 text-cyan-400" />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] text-slate-400">Target Agent:</label>
            <select
              value={targetAgent}
              onChange={(e) => setTargetAgent(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-cyan-200 font-mono focus:outline-none"
            >
              {agents.map((a) => (
                <option key={a.id} value={a.name}>
                  {a.name} ({a.role})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] text-slate-400">Command Payload:</label>
            <textarea
              rows={3}
              value={injectedDirective}
              onChange={(e) => setInjectedDirective(e.target.value)}
              placeholder="Inject tactical task into agent pipeline..."
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-400 resize-none"
            />
          </div>

          <button
            type="button"
            onClick={handleInjectDirective}
            className="w-full py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Transmit to Agent</span>
          </button>
        </div>
      </div>
    </div>
  );
};

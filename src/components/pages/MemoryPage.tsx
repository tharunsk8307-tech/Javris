import React, { useState } from 'react';
import {
  Brain,
  Search,
  Plus,
  Trash2,
  Download,
  CloudCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  Database,
  Layers,
} from 'lucide-react';

interface MemoryPageProps {
  effectiveAccentColor?: string;
  onSendDirective?: (text: string) => void;
}

interface MemoryItem {
  id: string;
  category: 'preference' | 'system' | 'episodic' | 'protocol';
  key: string;
  value: string;
  updatedAt: string;
}

export const MemoryPage: React.FC<MemoryPageProps> = ({
  effectiveAccentColor = '#06b6d4',
  onSendDirective,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [newCategory, setNewCategory] = useState<'preference' | 'system' | 'episodic' | 'protocol'>('preference');

  const [memories, setMemories] = useState<MemoryItem[]>([
    { id: 'mem-1', category: 'preference', key: 'Commander Title', value: 'Sir Tharun (or Sir)', updatedAt: 'Today, 08:00' },
    { id: 'mem-2', category: 'preference', key: 'Primary Contact Email', value: 'tharunsk8307@gmail.com', updatedAt: 'Today, 08:00' },
    { id: 'mem-3', category: 'preference', key: 'Tactical Voice Finisher', value: 'Dhoni (Captain Cool D.H.O.N.I.) #f43f5e', updatedAt: 'Today, 09:15' },
    { id: 'mem-4', category: 'system', key: 'Arc Reactor Nominal Power', value: '99.4% Steady State', updatedAt: 'Today, 07:30' },
    { id: 'mem-5', category: 'protocol', key: 'Autonomous Sentinel Emergency Call Threshold', value: 'Power deficit < 90% (Instant In-Page Calling)', updatedAt: 'Today, 10:00' },
    { id: 'mem-6', category: 'episodic', key: 'Last Major System Restructuring', value: 'Organized into 13 Production Modules with Iron Man HUD', updatedAt: 'Just now' },
  ]);

  const filteredMemories = searchQuery.trim()
    ? memories.filter(
        (m) =>
          m.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
          m.value.toLowerCase().includes(searchQuery.toLowerCase()) ||
          m.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : memories;

  const handleAddMemory = () => {
    if (!newKey.trim() || !newValue.trim()) return;
    const item: MemoryItem = {
      id: String(Date.now()),
      category: newCategory,
      key: newKey.trim(),
      value: newValue.trim(),
      updatedAt: 'Just now',
    };
    setMemories([item, ...memories]);
    setNewKey('');
    setNewValue('');
  };

  const handleDeleteMemory = (id: string) => {
    setMemories(memories.filter((m) => m.id !== id));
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
            <Brain className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-bold tracking-widest text-cyan-200">
              MEMORY MANAGEMENT // LONG-TERM COGNITIVE MATRIX
            </h1>
            <div className="text-xs text-slate-400 mt-0.5">
              Persistent user preferences, episodic event log, and Firestore cloud synchronization
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-emerald-400 font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            FIRESTORE SYNCED
          </span>
        </div>
      </div>

      {/* Add New Fact & Search Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Memory Form (5 cols) */}
        <div className="lg:col-span-5 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950 pb-2">
            <span>STORE NEW MEMORY FACT</span>
            <Plus className="w-4 h-4 text-cyan-400" />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] text-slate-400">Category:</label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as any)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-cyan-200 font-mono focus:outline-none"
            >
              <option value="preference">User Preference</option>
              <option value="protocol">System Protocol</option>
              <option value="system">Hardware State</option>
              <option value="episodic">Episodic History</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] text-slate-400">Fact Key / Subject:</label>
            <input
              type="text"
              value={newKey}
              onChange={(e) => setNewKey(e.target.value)}
              placeholder="e.g. Favorite Music Genre..."
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] text-slate-400">Memory Value / Details:</label>
            <textarea
              rows={2}
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              placeholder="e.g. AC/DC Classic Rock, High Energy..."
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-400 resize-none"
            />
          </div>

          <button
            type="button"
            onClick={handleAddMemory}
            className="w-full py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
          >
            Commit to Memory Matrix
          </button>
        </div>

        {/* Search & Memory List (7 cols) */}
        <div className="lg:col-span-7 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950 pb-2">
            <span>ACTIVE KNOWLEDGE RECALL ({filteredMemories.length})</span>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search memories..."
                className="pl-7 pr-2 py-1 bg-slate-900 border border-slate-800 rounded-lg text-[11px] text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400 w-40"
              />
            </div>
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredMemories.map((m) => (
              <div
                key={m.id}
                className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 flex items-start justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-slate-200">{m.key}</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-cyan-300 uppercase">
                      {m.category}
                    </span>
                  </div>
                  <div className="text-slate-300 text-[11px]">{m.value}</div>
                  <div className="text-[9px] text-slate-500 mt-1">Updated {m.updatedAt}</div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteMemory(m.id)}
                  className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                  title="Delete memory"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

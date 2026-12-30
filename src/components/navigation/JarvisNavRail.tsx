import React, { useState } from 'react';
import {
  LayoutDashboard,
  Mic,
  MessageSquare,
  Terminal,
  Eye,
  Code2,
  Home,
  BookOpen,
  ShieldAlert,
  Bot,
  Brain,
  Sliders,
  KeyRound,
  ChevronLeft,
  ChevronRight,
  Activity,
  Zap,
} from 'lucide-react';
import { JarvisPage, JARVIS_PAGES } from '../../types';

interface JarvisNavRailProps {
  activePage: JarvisPage;
  onSelectPage: (page: JarvisPage) => void;
  effectiveAccentColor?: string;
  reactorPower: number;
  unreadCount?: number;
  agentCount?: number;
}

export const JarvisNavRail: React.FC<JarvisNavRailProps> = ({
  activePage,
  onSelectPage,
  effectiveAccentColor = '#06b6d4',
  reactorPower,
  unreadCount = 0,
  agentCount = 5,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  const getPageIcon = (id: JarvisPage, className: string) => {
    switch (id) {
      case 'dashboard':
        return <LayoutDashboard className={className} />;
      case 'voice':
        return <Mic className={className} />;
      case 'chat':
        return <MessageSquare className={className} />;
      case 'automation':
        return <Terminal className={className} />;
      case 'vision':
        return <Eye className={className} />;
      case 'coding':
        return <Code2 className={className} />;
      case 'smarthome':
        return <Home className={className} />;
      case 'knowledge':
        return <BookOpen className={className} />;
      case 'security':
        return <ShieldAlert className={className} />;
      case 'multiagent':
        return <Bot className={className} />;
      case 'memory':
        return <Brain className={className} />;
      case 'settings':
        return <Sliders className={className} />;
      case 'auth':
        return <KeyRound className={className} />;
      default:
        return <Activity className={className} />;
    }
  };

  return (
    <>
      {/* Desktop / Tablet Vertical Navigation Rail */}
      <aside
        className={`hidden md:flex flex-col border-r border-cyan-950/60 bg-slate-950/95 backdrop-blur-xl transition-all duration-300 z-30 select-none ${
          isExpanded ? 'w-64' : 'w-16'
        }`}
        style={{
          boxShadow: 'inset -1px 0 0 rgba(6, 182, 212, 0.15)',
        }}
        aria-label="JARVIS 2.0 Tactical Navigation Rail"
      >
        {/* Rail Top Branding & Expand Toggle */}
        <div className="flex items-center justify-between px-3 py-3 border-b border-cyan-950/70">
          <button
            type="button"
            onClick={() => onSelectPage('dashboard')}
            className="flex items-center gap-2.5 overflow-hidden text-left focus:outline-none"
            title="JARVIS 2.0 Command Center"
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-cyan-500/40 relative overflow-hidden"
              style={{
                backgroundColor: 'rgba(6, 182, 212, 0.12)',
                boxShadow: `0 0 12px ${effectiveAccentColor}44`,
              }}
            >
              <Zap className="w-4 h-4 text-cyan-300 animate-pulse" />
              <div
                className="absolute inset-0 border border-cyan-400/30 rounded-lg animate-ping opacity-25"
                style={{ animationDuration: '3s' }}
              />
            </div>
            {isExpanded && (
              <div className="truncate">
                <div className="text-xs font-mono font-bold tracking-widest text-cyan-200">
                  J.A.R.V.I.S. 2.0
                </div>
                <div className="text-[10px] font-mono text-slate-400 truncate">
                  IRON MAN HUD OS
                </div>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 rounded text-slate-400 hover:text-cyan-300 hover:bg-slate-900 transition-colors"
            title={isExpanded ? 'Collapse Navigation Rail' : 'Expand Navigation Rail'}
            aria-label={isExpanded ? 'Collapse Navigation Rail' : 'Expand Navigation Rail'}
          >
            {isExpanded ? (
              <ChevronLeft className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Scrollable Navigation List */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-2 px-1.5 space-y-1">
          {JARVIS_PAGES.map((page) => {
            const isActive = activePage === page.id;
            return (
              <button
                key={page.id}
                type="button"
                onClick={() => onSelectPage(page.id)}
                className={`w-full group flex items-center gap-3 px-2.5 py-2 rounded-lg text-xs font-mono transition-all duration-200 relative cursor-pointer ${
                  isActive
                    ? 'bg-cyan-950/70 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.25)] border'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'
                }`}
                style={{
                  borderColor: isActive ? effectiveAccentColor : 'transparent',
                }}
                title={`${page.label} (Press ${page.shortcut})`}
              >
                {/* Active Indicator Bar */}
                {isActive && (
                  <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r"
                    style={{ backgroundColor: effectiveAccentColor }}
                  />
                )}

                <div className="shrink-0 relative">
                  {getPageIcon(
                    page.id,
                    `w-4 h-4 transition-transform group-hover:scale-110 ${
                      isActive ? 'text-cyan-300' : 'text-slate-400 group-hover:text-cyan-300'
                    }`
                  )}
                  {page.id === 'security' && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                  )}
                  {page.id === 'multiagent' && (
                    <span className="absolute -bottom-1 -right-1 text-[8px] font-bold text-cyan-400">
                      {agentCount}
                    </span>
                  )}
                </div>

                {isExpanded && (
                  <div className="flex-1 flex items-center justify-between text-left truncate">
                    <span className="truncate font-medium">{page.shortLabel}</span>
                    <span className="text-[10px] font-mono text-slate-500 bg-slate-900 px-1 py-0.5 rounded border border-slate-800 shrink-0 ml-1">
                      {page.shortcut}
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Rail Bottom Status */}
        <div className="p-2 border-t border-cyan-950/70 bg-slate-950/90">
          <div
            className={`flex items-center ${
              isExpanded ? 'justify-between px-2' : 'justify-center'
            } py-1 text-[10px] font-mono`}
          >
            <div className="flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  reactorPower < 90
                    ? 'bg-rose-500 animate-ping'
                    : reactorPower < 95
                    ? 'bg-amber-400 animate-pulse'
                    : 'bg-emerald-400 animate-pulse'
                }`}
              />
              {isExpanded && (
                <span className="text-slate-400">
                  {reactorPower.toFixed(0)}% CORE
                </span>
              )}
            </div>
            {isExpanded && (
              <span className="text-cyan-400/80 uppercase font-semibold text-[9px]">
                SYNCED
              </span>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Top Horizontal Scroll Bar for Seamless Navigation */}
      <div className="md:hidden flex items-center gap-1 overflow-x-auto py-1 px-2 bg-slate-950 border-b border-cyan-950/70 scrollbar-none shrink-0 z-20">
        {JARVIS_PAGES.map((page) => {
          const isActive = activePage === page.id;
          return (
            <button
              key={page.id}
              type="button"
              onClick={() => onSelectPage(page.id)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-mono whitespace-nowrap transition-colors shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-cyan-900/60 text-cyan-200 border border-cyan-400/80 font-bold'
                  : 'text-slate-400 bg-slate-900/40 border border-slate-800'
              }`}
            >
              {getPageIcon(page.id, 'w-3 h-3')}
              <span>{page.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </>
  );
};

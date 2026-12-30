import React, { useState } from 'react';
import {
  MessageSquare,
  Search,
  Download,
  Trash2,
  Sparkles,
  Bot,
  User,
  Volume2,
  RotateCcw,
  Send,
  Paperclip,
  Check,
  Copy,
} from 'lucide-react';
import { ChatMessage, VoicePreset } from '../../types';
import { MessageFeed } from '../MessageFeed';
import { VoiceInputBar } from '../VoiceInputBar';

interface ChatPageProps {
  messages: ChatMessage[];
  isThinking: boolean;
  playingMessageId: string | null;
  selectedVoice: VoicePreset;
  effectiveAccentColor: string;
  onSendMessage: (text: string, imageBase64?: string) => void;
  onPlayAudio: (message: ChatMessage) => void;
  onClearChat: () => void;
  onOpenVisionScanner?: () => void;
  onOpenAutomationHub?: () => void;
  onOpenEmergencyCall?: () => void;
}

export const ChatPage: React.FC<ChatPageProps> = ({
  messages,
  isThinking,
  playingMessageId,
  selectedVoice,
  effectiveAccentColor,
  onSendMessage,
  onPlayAudio,
  onClearChat,
  onOpenVisionScanner,
  onOpenAutomationHub,
  onOpenEmergencyCall,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredMessages = searchQuery.trim()
    ? messages.filter((m) =>
        m.content.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : messages;

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(messages, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `jarvis-intel-log-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden p-3 sm:p-4 font-mono text-slate-200">
      {/* Chat Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border border-cyan-950/70 bg-slate-950/80 backdrop-blur-md shrink-0 mb-3">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border border-cyan-500/40"
            style={{
              backgroundColor: 'rgba(6, 182, 212, 0.12)',
            }}
          >
            <MessageSquare className="w-4 h-4 text-cyan-300" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-widest text-cyan-200">
              AI CHAT INTELLIGENCE // STARK COGNITIVE FEED
            </h1>
            <div className="text-[11px] text-slate-400">
              {messages.length} directives logged · Real-time Gemini multi-modal reasoning
            </div>
          </div>
        </div>

        {/* Search & Actions */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter directives..."
              className="pl-8 pr-3 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400 w-36 sm:w-48"
            />
          </div>

          <button
            type="button"
            onClick={handleExportJson}
            className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-cyan-300 hover:border-cyan-700 transition-colors cursor-pointer"
            title="Export conversation as JSON"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onClearChat}
            className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-rose-400 hover:border-rose-700 transition-colors cursor-pointer"
            title="Clear Chat Log"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Message Feed Container */}
      <div className="flex-1 overflow-y-auto rounded-xl border border-cyan-950/70 bg-slate-950/75 p-3 sm:p-4 backdrop-blur-md mb-3">
        <MessageFeed
          messages={filteredMessages}
          isThinking={isThinking}
          playingMessageId={playingMessageId}
          onPlaySpeech={onPlayAudio}
          onStopSpeech={() => {}}
          onClearHistory={onClearChat}
          onOpenVisionScanner={onOpenVisionScanner}
          onOpenAutomationHub={onOpenAutomationHub}
          onOpenEmergencyCall={onOpenEmergencyCall}
        />
      </div>

      {/* Quick Prompt Presets */}
      <div className="flex items-center gap-1.5 overflow-x-auto py-1 px-1 scrollbar-none shrink-0 mb-2">
        <span className="text-[10px] text-slate-500 uppercase shrink-0">DIRECTIVES:</span>
        <button
          type="button"
          onClick={() => onSendMessage('Jarvis, give me an executive status briefing on all systems')}
          className="px-2 py-0.5 rounded bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-[10px] text-cyan-300 whitespace-nowrap cursor-pointer"
        >
          System Briefing
        </button>
        <button
          type="button"
          onClick={() => onSendMessage('Jarvis, what is the game plan for today?')}
          className="px-2 py-0.5 rounded bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-[10px] text-cyan-300 whitespace-nowrap cursor-pointer"
        >
          Captain Dhoni Game Plan
        </button>
        <button
          type="button"
          onClick={() => onSendMessage('Jarvis, check all security perimeters and alert status')}
          className="px-2 py-0.5 rounded bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-[10px] text-cyan-300 whitespace-nowrap cursor-pointer"
        >
          Security Scan
        </button>
        <button
          type="button"
          onClick={() => onSendMessage('Jarvis, summarize our recent memory facts')}
          className="px-2 py-0.5 rounded bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-[10px] text-cyan-300 whitespace-nowrap cursor-pointer"
        >
          Recall Memories
        </button>
      </div>

      {/* Bottom Voice / Text Input Bar */}
      <div className="shrink-0">
        <VoiceInputBar
          onSendMessage={(t) => onSendMessage(t)}
          isListening={false}
          onToggleListen={() => {}}
          isThinking={isThinking}
          modelChoice="general"
          onSelectDirective={(prompt) => onSendMessage(prompt)}
          onOpenVisionScanner={onOpenVisionScanner}
        />
      </div>
    </div>
  );
};

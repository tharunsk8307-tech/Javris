import React, { useState, useRef } from 'react';
import {
  Mic,
  MicOff,
  Mail,
  Bell,
  BarChart3,
  CheckSquare,
  Sparkles,
  Copy,
  Check,
  Download,
  Plus,
  Trash2,
} from 'lucide-react';
import { ActionItemTask, SmartNotificationItem } from './types';

export const MeetingsEmailProductivityTab: React.FC<{
  actionItems: ActionItemTask[];
  onAddActionItems: (items: ActionItemTask[]) => void;
  onToggleActionItem: (id: string) => void;
  notifications: SmartNotificationItem[];
  onAddNotification: (n: SmartNotificationItem) => void;
  onDismissNotification: (id: string) => void;
  documentsCount: number;
  milestonesCompleted: number;
}> = ({
  actionItems,
  onAddActionItems,
  onToggleActionItem,
  notifications,
  onAddNotification,
  onDismissNotification,
  documentsCount,
  milestonesCompleted,
}) => {
  const [subMode, setSubMode] = useState<'meetings' | 'email' | 'notifications' | 'report'>('meetings');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Meeting Transcription & Summaries State
  const [isRecordingMeeting, setIsRecordingMeeting] = useState(false);
  const [meetingTitle, setMeetingTitle] = useState('Weekly Engineering & Architecture Sync');
  const [transcript, setTranscript] = useState(
    `[09:00] Tharun: Let's finalize the v2 release timeline and review server telemetry performance.\n[09:04] Elena: Telemetry endpoint latency is stable at 4ms. I will publish the updated API docs by Friday.\n[09:08] Marcus: Security audit passed. Let's schedule an automated regression test run before Thursday deploy.`
  );
  const [meetingSummary, setMeetingSummary] = useState<{
    executiveSummary: string;
    decisions: string[];
    openQuestions: string[];
  }>({
    executiveSummary: 'Team confirmed telemetry stability at 4ms latency, verified security audit sign-off, and aligned on regression testing ahead of Thursday deployment.',
    decisions: ['Proceed with v2 release checklist after Thursday regression pass'],
    openQuestions: ['Confirm staging environment load-test threshold'],
  });
  const recognitionRef = useRef<any>(null);

  // Email Assistant State
  const [emailRecipient, setEmailRecipient] = useState('team@enterprise.dev');
  const [emailTone, setEmailTone] = useState<'Executive' | 'Friendly' | 'Concise' | 'Follow-Up'>('Executive');
  const [emailPrompt, setEmailPrompt] = useState('Send sprint milestone update and share Thursday deployment readiness checklist');
  const [emailDraft, setEmailDraft] = useState({
    subject: 'Sprint Update: Telemetry Verified & Thursday Deployment Plan',
    body: `Hi Team,\n\nQuick operational update ahead of Thursday's release:\n- System telemetry latency is verified at 4ms.\n- Security review sign-off is complete.\n- Final API docs will be published Friday.\n\nPlease flag any blockers prior to the regression run.\n\nBest regards,\nSir Tharun`,
    suggestedFollowUp: 'Schedule a 15-minute go/no-go check tomorrow at 10:00 AM.',
  });

  // Smart Notifications Form State
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMsg, setNotifMsg] = useState('');
  const [notifCategory, setNotifCategory] = useState<SmartNotificationItem['category']>('Deadline');

  // Daily Productivity Report State
  const [reportData, setReportData] = useState({
    headline: 'Daily Engineering & Learning Digest',
    summary: 'Strong execution momentum across document research, task follow-through, and automated tooling.',
    wins: ['Completed structured document analysis and knowledge indexing', 'Extracted tracked action items from sprint sync'],
    nextPriorities: ['Clear remaining High-priority action items', 'Run final pre-release regression tests'],
    focusTip: 'Batch email replies after completing your first 90-minute deep work block.',
  });

  const handleToggleMeetingMic = () => {
    if (isRecordingMeeting) {
      recognitionRef.current?.stop();
      setIsRecordingMeeting(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      onAddNotification({
        id: 'notif-' + Date.now(),
        title: 'Microphone Notice',
        message: 'Live browser speech transcription requires Chrome or Edge. Paste transcript text directly to summarize.',
        triggerTime: 'Now',
        category: 'System',
        read: false,
      });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    recognition.onstart = () => setIsRecordingMeeting(true);
    recognition.onresult = (event: any) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const text = event.results[i][0].transcript.trim();
          setTranscript((prev) => `${prev}\n[${timeStr}] Speaker: ${text}`);
        }
      }
    };
    recognition.onerror = () => setIsRecordingMeeting(false);
    recognition.onend = () => setIsRecordingMeeting(false);
    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleAnalyzeMeeting = async () => {
    if (!transcript.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/knowledge/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'meeting_summary',
          prompt: meetingTitle,
          content: transcript,
        }),
      });
      const data = await res.json();
      if (data?.executiveSummary) {
        setMeetingSummary({
          executiveSummary: data.executiveSummary,
          decisions: Array.isArray(data.decisions) ? data.decisions : [],
          openQuestions: Array.isArray(data.openQuestions) ? data.openQuestions : [],
        });
      }
      if (Array.isArray(data?.actionItems) && data.actionItems.length > 0) {
        const mapped: ActionItemTask[] = data.actionItems.map((a: any, i: number) => ({
          id: `act-${Date.now()}-${i}`,
          task: a.task || 'Follow-up task',
          owner: a.owner || 'Sir Tharun',
          dueDate: a.dueDate || 'This Week',
          priority: a.priority || 'Medium',
          done: false,
          source: meetingTitle,
        }));
        onAddActionItems(mapped);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDraftEmail = async () => {
    if (!emailPrompt.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/knowledge/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'email_assist',
          prompt: emailPrompt,
          extra: { tone: emailTone, recipient: emailRecipient },
        }),
      });
      const data = await res.json();
      if (data?.subject || data?.body) {
        setEmailDraft({
          subject: data.subject || emailDraft.subject,
          body: data.body || emailDraft.body,
          suggestedFollowUp: data.suggestedFollowUp || '',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateDailyReport = async () => {
    setLoading(true);
    const doneTasks = actionItems.filter((a) => a.done).length;
    const summaryText = `Completed Tasks: ${doneTasks}/${actionItems.length}. Documents Indexed: ${documentsCount}. Study Milestones Completed: ${milestonesCompleted}. Active Notifications: ${notifications.length}.`;
    try {
      const res = await fetch('/api/knowledge/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'daily_report',
          prompt: summaryText,
          content: actionItems.map((a) => `${a.done ? '[x]' : '[ ]'} ${a.task} (${a.owner})`).join('\n'),
        }),
      });
      const data = await res.json();
      if (data?.summary) setReportData(data);
    } finally {
      setLoading(false);
    }
  };

  const triggerDesktopNotification = async (title: string, body: string) => {
    if ('Notification' in window) {
      if (Notification.permission === 'default') {
        await Notification.requestPermission();
      }
      if (Notification.permission === 'granted') {
        new Notification(title, { body });
      }
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-900/90 border border-slate-800">
        {[
          { id: 'meetings', label: 'Meeting Transcription & Actions', icon: Mic },
          { id: 'email', label: 'Email Assistant', icon: Mail },
          { id: 'notifications', label: `Smart Notifications (${notifications.length})`, icon: Bell },
          { id: 'report', label: 'Daily Productivity Report', icon: BarChart3 },
        ].map((item) => {
          const Icon = item.icon;
          const active = subMode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubMode(item.id as any)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                active ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. Meeting Transcription, Summary & Action-Item Extraction */}
      {subMode === 'meetings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-6 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                type="text"
                value={meetingTitle}
                onChange={(e) => setMeetingTitle(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-cyan-200 font-bold focus:outline-none"
              />
              <button
                type="button"
                onClick={handleToggleMeetingMic}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  isRecordingMeeting
                    ? 'bg-rose-600 border-rose-400 text-white'
                    : 'bg-emerald-950/80 border-emerald-600 text-emerald-300'
                }`}
              >
                {isRecordingMeeting ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
                <span>{isRecordingMeeting ? 'Stop Recording' : 'Live Transcribe'}</span>
              </button>
            </div>

            <textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              rows={11}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-400 leading-relaxed"
            />

            <button
              type="button"
              onClick={handleAnalyzeMeeting}
              disabled={loading}
              className="w-full py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{loading ? 'Analyzing Transcript...' : 'Summarize & Extract Action Items'}</span>
            </button>
          </div>

          <div className="lg:col-span-6 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3 text-xs">
            <div>
              <div className="font-bold text-cyan-300 mb-1">Executive Summary</div>
              <p className="text-slate-200 leading-relaxed">{meetingSummary.executiveSummary}</p>
            </div>
            {meetingSummary.decisions.length > 0 && (
              <div>
                <div className="font-semibold text-emerald-300 mb-1">Key Decisions</div>
                {meetingSummary.decisions.map((d, i) => (
                  <div key={i} className="text-slate-300">• {d}</div>
                ))}
              </div>
            )}

            <div className="pt-2 border-t border-slate-800 space-y-2">
              <div className="flex items-center justify-between font-bold text-cyan-300">
                <span className="flex items-center gap-1.5">
                  <CheckSquare className="w-4 h-4" />
                  <span>Extracted Action Items ({actionItems.length})</span>
                </span>
              </div>
              <div className="space-y-1.5 max-h-64 overflow-y-auto">
                {actionItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-start justify-between gap-2"
                  >
                    <label className="flex items-start gap-2 cursor-pointer flex-1">
                      <input
                        type="checkbox"
                        checked={item.done}
                        onChange={() => onToggleActionItem(item.id)}
                        className="mt-0.5 accent-cyan-400"
                      />
                      <div>
                        <div className={item.done ? 'line-through text-slate-500' : 'text-slate-100'}>
                          {item.task}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          Owner: {item.owner} · Due: {item.dueDate} · Priority: {item.priority}
                        </div>
                      </div>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        onAddNotification({
                          id: 'notif-' + Date.now(),
                          title: `Action Due: ${item.dueDate}`,
                          message: `${item.task} (Owner: ${item.owner})`,
                          triggerTime: item.dueDate,
                          category: 'Meeting',
                          read: false,
                        });
                      }}
                      className="text-[10px] px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 cursor-pointer shrink-0"
                    >
                      Remind
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Email Assistant */}
      {subMode === 'email' && (
        <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
            <input
              type="text"
              value={emailRecipient}
              onChange={(e) => setEmailRecipient(e.target.value)}
              placeholder="Recipient email..."
              className="md:col-span-3 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none"
            />
            <select
              value={emailTone}
              onChange={(e) => setEmailTone(e.target.value as any)}
              className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-cyan-200"
            >
              <option value="Executive">Executive</option>
              <option value="Friendly">Friendly</option>
              <option value="Concise">Concise</option>
              <option value="Follow-Up">Follow-Up</option>
            </select>
            <input
              type="text"
              value={emailPrompt}
              onChange={(e) => setEmailPrompt(e.target.value)}
              placeholder="Describe the email or paste an email thread to reply to..."
              className="md:col-span-5 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="button"
              onClick={handleDraftEmail}
              disabled={loading}
              className="md:col-span-2 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
            >
              {loading ? 'Drafting...' : 'Draft Email'}
            </button>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-cyan-200">Subject: {emailDraft.subject}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy('email-body', `Subject: ${emailDraft.subject}\n\n${emailDraft.body}`)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 cursor-pointer"
                >
                  {copiedId === 'email-body' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>Copy Email</span>
                </button>
                <a
                  href={`mailto:${encodeURIComponent(emailRecipient)}?subject=${encodeURIComponent(emailDraft.subject)}&body=${encodeURIComponent(emailDraft.body)}`}
                  className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold"
                >
                  Open Mail Client
                </a>
              </div>
            </div>
            <textarea
              value={emailDraft.body}
              onChange={(e) => setEmailDraft((prev) => ({ ...prev, body: e.target.value }))}
              rows={9}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 focus:outline-none"
            />
            {emailDraft.suggestedFollowUp && (
              <div className="text-[11px] text-amber-300">Suggested Follow-Up: {emailDraft.suggestedFollowUp}</div>
            )}
          </div>
        </div>
      )}

      {/* 3. Smart Notifications */}
      {subMode === 'notifications' && (
        <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={notifTitle}
              onChange={(e) => setNotifTitle(e.target.value)}
              placeholder="Reminder title (e.g. Submit Research Paper)"
              className="sm:w-64 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100"
            />
            <input
              type="text"
              value={notifMsg}
              onChange={(e) => setNotifMsg(e.target.value)}
              placeholder="Details or trigger condition..."
              className="flex-1 min-w-[200px] bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100"
            />
            <select
              value={notifCategory}
              onChange={(e) => setNotifCategory(e.target.value as any)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-cyan-200"
            >
              <option value="Deadline">Deadline</option>
              <option value="Study">Study</option>
              <option value="Meeting">Meeting</option>
              <option value="System">System</option>
            </select>
            <button
              type="button"
              onClick={() => {
                if (!notifTitle.trim()) return;
                const item: SmartNotificationItem = {
                  id: 'notif-' + Date.now(),
                  title: notifTitle.trim(),
                  message: notifMsg.trim() || 'Scheduled smart reminder',
                  triggerTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  category: notifCategory,
                  read: false,
                };
                onAddNotification(item);
                triggerDesktopNotification(item.title, item.message);
                setNotifTitle('');
                setNotifMsg('');
              }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Alert</span>
            </button>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800">
            {notifications.map((n) => (
              <div key={n.id} className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-bold text-cyan-200">
                    {n.title} · <span className="text-[10px] text-slate-400 font-normal">{n.category} · {n.triggerTime}</span>
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5">{n.message}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onDismissNotification(n.id)}
                  className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-rose-300 cursor-pointer"
                  title="Dismiss"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Daily Productivity Reports */}
      {subMode === 'report' && (
        <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs tabular-nums">
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <div className="text-slate-400">Action Items Completed</div>
              <div className="text-lg font-bold text-emerald-300 mt-1">
                {actionItems.filter((a) => a.done).length} / {actionItems.length}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <div className="text-slate-400">Documents & Notes</div>
              <div className="text-lg font-bold text-cyan-200 mt-1">{documentsCount}</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <div className="text-slate-400">Study Milestones</div>
              <div className="text-lg font-bold text-cyan-200 mt-1">{milestonesCompleted}</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <div className="text-slate-400">Smart Alerts</div>
              <div className="text-lg font-bold text-amber-300 mt-1">{notifications.length}</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
            <div className="text-xs font-bold text-cyan-200">{reportData.headline}</div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleGenerateDailyReport}
                disabled={loading}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{loading ? 'Compiling...' : 'Refresh AI Report'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const md = `# ${reportData.headline}\n\n${reportData.summary}\n\n## Wins\n${reportData.wins.map((w) => `- ${w}`).join('\n')}\n\n## Tomorrow's Priorities\n${reportData.nextPriorities.map((p) => `- ${p}`).join('\n')}\n\nFocus Tip: ${reportData.focusTip}`;
                  const blob = new Blob([md], { type: 'text/markdown' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'daily-productivity-report.md';
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-cyan-300 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .md</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
              <div className="font-bold text-emerald-300">Today's Highlights</div>
              <p className="text-slate-300">{reportData.summary}</p>
              {reportData.wins.map((w, i) => (
                <div key={i} className="text-slate-200">• {w}</div>
              ))}
            </div>
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
              <div className="font-bold text-cyan-300">Next Priorities & Focus Coaching</div>
              {reportData.nextPriorities.map((p, i) => (
                <div key={i} className="text-slate-200">• {p}</div>
              ))}
              <div className="text-amber-300 pt-1 border-t border-slate-800">Tip: {reportData.focusTip}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

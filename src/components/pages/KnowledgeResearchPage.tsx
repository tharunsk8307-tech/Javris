import React, { useState } from 'react';
import {
  BookOpen,
  GraduationCap,
  FileText,
  Mic,
  Table,
  Bell,
} from 'lucide-react';
import { LearningTutorTab } from './knowledge/LearningTutorTab';
import { ResearchDocsTab } from './knowledge/ResearchDocsTab';
import { MeetingsEmailProductivityTab } from './knowledge/MeetingsEmailProductivityTab';
import { OfficeSuiteTab } from './knowledge/OfficeSuiteTab';
import { WorkspaceDocument, ActionItemTask, SmartNotificationItem } from './knowledge/types';

interface KnowledgeResearchPageProps {
  effectiveAccentColor?: string;
  onSendDirective?: (text: string) => void;
}

export const KnowledgeResearchPage: React.FC<KnowledgeResearchPageProps> = ({
  effectiveAccentColor = '#06b6d4',
}) => {
  const [activeWorkspace, setActiveWorkspace] = useState<'learning' | 'research' | 'productivity' | 'office'>('learning');
  const [notesContext, setNotesContext] = useState<string>('');
  const [milestonesCompleted, setMilestonesCompleted] = useState(0);

  const [documents, setDocuments] = useState<WorkspaceDocument[]>([
    {
      id: 'doc-1',
      name: 'Autonomous_Systems_Architecture.txt',
      type: 'TXT',
      size: '12 KB',
      content:
        'Autonomous personal assistants combine multimodal perception, retrieval-augmented memory, safe action execution, and structured reporting for rapid engineering execution.',
      indexedAt: 'Today',
    },
    {
      id: 'doc-2',
      name: 'RAG_Retrieval_Notes.md',
      type: 'NOTES',
      size: '8 KB',
      content:
        'Dense Passage Retrieval (DPR) pairs bi-encoder embeddings with citation-grounded generation so updated documentation can be queried immediately without fine-tuning model weights.',
      indexedAt: 'Today',
    },
  ]);

  const [actionItems, setActionItems] = useState<ActionItemTask[]>([
    {
      id: 'act-init-1',
      task: 'Publish updated REST API latency benchmark docs',
      owner: 'Elena',
      dueDate: 'Friday',
      priority: 'High',
      done: false,
      source: 'Weekly Sync',
    },
    {
      id: 'act-init-2',
      task: 'Schedule automated regression test run before Thursday deploy',
      owner: 'Marcus',
      dueDate: 'Wednesday',
      priority: 'High',
      done: true,
      source: 'Weekly Sync',
    },
  ]);

  const [notifications, setNotifications] = useState<SmartNotificationItem[]>([
    {
      id: 'notif-1',
      title: 'Exam Prep Session',
      message: 'Systems Architecture timed review scheduled for 18:00.',
      triggerTime: '18:00',
      category: 'Study',
      read: false,
    },
  ]);

  const handleAddDocument = (doc: WorkspaceDocument) => {
    setDocuments((prev) => [doc, ...prev]);
  };

  const handleAddActionItems = (items: ActionItemTask[]) => {
    setActionItems((prev) => [...items, ...prev]);
  };

  const handleToggleActionItem = (id: string) => {
    setActionItems((prev) => prev.map((a) => (a.id === id ? { ...a, done: !a.done } : a)));
  };

  const handleAddNotification = (n: SmartNotificationItem) => {
    setNotifications((prev) => [n, ...prev]);
  };

  const handleDismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-4 font-mono text-slate-200">
      {/* Studio Header & 4-Tab Navigation */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 p-3.5 rounded-xl border border-cyan-950/70 bg-slate-950/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border border-cyan-500/40"
            style={{ backgroundColor: `${effectiveAccentColor}1f` }}
          >
            <BookOpen className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-bold tracking-wide text-cyan-200">
              Knowledge, Learning & Office Productivity Suite
            </h1>
            <div className="text-xs text-slate-400 mt-0.5 flex flex-wrap items-center gap-2">
              <span>Tutor · Math · Quiz & Exam Prep · PDF/DOCX & YouTube · Meetings, Email, Excel & PowerPoint</span>
              {notifications.length > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveWorkspace('productivity')}
                  className="inline-flex items-center gap-1 text-amber-300 hover:underline cursor-pointer"
                >
                  <Bell className="w-3 h-3" />
                  <span>{notifications.length} Alert{notifications.length > 1 ? 's' : ''}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 4 Clean Workbench Tabs */}
        <div className="flex flex-wrap items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800">
          <button
            type="button"
            onClick={() => setActiveWorkspace('learning')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-colors cursor-pointer ${
              activeWorkspace === 'learning' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Learning & Tutor</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveWorkspace('research')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-colors cursor-pointer ${
              activeWorkspace === 'research' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Docs & Research</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveWorkspace('productivity')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-colors cursor-pointer ${
              activeWorkspace === 'productivity' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Meetings & Email</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveWorkspace('office')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-colors cursor-pointer ${
              activeWorkspace === 'office' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            <span>Office Suite</span>
          </button>
        </div>
      </div>

      {activeWorkspace === 'learning' && (
        <LearningTutorTab
          referenceNotes={notesContext}
          onMilestoneToggle={setMilestonesCompleted}
        />
      )}

      {activeWorkspace === 'research' && (
        <ResearchDocsTab
          documents={documents}
          onAddDocument={handleAddDocument}
          onUpdateNotesContext={setNotesContext}
        />
      )}

      {activeWorkspace === 'productivity' && (
        <MeetingsEmailProductivityTab
          actionItems={actionItems}
          onAddActionItems={handleAddActionItems}
          onToggleActionItem={handleToggleActionItem}
          notifications={notifications}
          onAddNotification={handleAddNotification}
          onDismissNotification={handleDismissNotification}
          documentsCount={documents.length}
          milestonesCompleted={milestonesCompleted}
        />
      )}

      {activeWorkspace === 'office' && (
        <OfficeSuiteTab onAddDocument={handleAddDocument} />
      )}
    </div>
  );
};

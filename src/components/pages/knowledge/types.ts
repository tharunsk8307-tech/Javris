export interface WorkspaceDocument {
  id: string;
  name: string;
  type: 'PDF' | 'DOCX' | 'TXT' | 'NOTES' | 'CSV/XLSX' | 'PPTX';
  size: string;
  content: string;
  fileBase64?: string;
  mimeType?: string;
  indexedAt: string;
}

export interface ActionItemTask {
  id: string;
  task: string;
  owner: string;
  dueDate: string;
  priority: 'High' | 'Medium' | 'Low';
  done: boolean;
  source?: string;
}

export interface SmartNotificationItem {
  id: string;
  title: string;
  message: string;
  triggerTime: string;
  category: 'Study' | 'Meeting' | 'Deadline' | 'System';
  read: boolean;
}

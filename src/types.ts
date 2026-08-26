export type TaskStatus = 'backlog' | 'in_progress' | 'in_review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: {
    name: string;
    avatar?: string;
    email: string;
  };
  dueDate?: string;
  tags: string[];
  estimatedHours?: number;
  linkedDocId?: string;
  linkedWorkspaceItem?: {
    type: 'drive' | 'doc' | 'sheet' | 'slide' | 'calendar' | 'email';
    title: string;
    url?: string;
    id?: string;
  };
  updatedAt: string;
  createdAt: string;
}

export type DocumentType = 'business_report' | 'strategy_doc' | 'financial_model' | 'meeting_summary' | 'executive_brief' | 'pitch_deck';

export interface DocumentSection {
  id: string;
  heading: string;
  content: string;
  keyTakeaways?: string[];
}

export interface MetricItem {
  label: string;
  value: string | number;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
}

export interface BusinessDocument {
  id: string;
  title: string;
  subtitle?: string;
  docType: DocumentType;
  content: string;
  sections?: DocumentSection[];
  summary?: string;
  metrics?: MetricItem[];
  tableData?: Array<Record<string, string | number>>;
  tags: string[];
  status: 'draft' | 'under_review' | 'finalized';
  author: string;
  authorEmail: string;
  lastEditedBy?: string;
  updatedAt: string;
  createdAt: string;
  googleSyncStatus?: {
    driveFileId?: string;
    driveUrl?: string;
    syncedAt?: string;
    type?: 'doc' | 'sheet' | 'slide';
  };
  toolsApplied: Array<{
    toolName: string;
    timestamp: string;
    outputSummary: string;
  }>;
}

export interface GoogleDriveFile {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  webViewLink?: string;
  iconLink?: string;
  size?: string;
}

export interface GoogleCalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: { dateTime?: string; date?: string };
  end: { dateTime?: string; date?: string };
  htmlLink?: string;
  location?: string;
}

export interface GmailMessage {
  id: string;
  threadId: string;
  snippet: string;
  subject: string;
  from: string;
  date: string;
  unread: boolean;
}

export type ClaudePlanType = 'free' | 'pro' | 'max';

export interface UserProfile {
  name: string;
  email: string;
  avatarUrl?: string;
  plan: ClaudePlanType;
  monthlyTokensUsed?: number;
  tokenLimit?: number;
}

export interface SyncPayload {
  action: 'TASK_CREATED' | 'TASK_UPDATED' | 'TASK_MOVED' | 'TASK_DELETED' | 'DOC_CREATED' | 'DOC_UPDATED' | 'DOC_DELETED' | 'REPORT_GENERATED' | 'BATCH_SYNC';
  data: any;
  senderId: string;
  timestamp: number;
}

export interface AIAnalysisRequest {
  docTitle: string;
  docContent: string;
  toolType: 'executive_summary' | 'financial_breakdown' | 'risk_assessment' | 'fact_check' | 'action_items' | 'slide_outline' | 'sheets_data' | 'email_draft';
  customInstructions?: string;
}

export interface AIAnalysisResponse {
  resultText: string;
  suggestedActions?: string[];
  dataPoints?: Array<{ label: string; value: string }>;
  structuredTable?: Array<Record<string, any>>;
  slideOutline?: Array<{ slideNumber: number; title: string; bullets: string[] }>;
}

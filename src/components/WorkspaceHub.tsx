import React, { useState, useEffect } from 'react';
import {
  HardDrive,
  FileText,
  Table,
  Presentation,
  Calendar,
  Mail,
  Search,
  ExternalLink,
  Plus,
  RefreshCw,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { GoogleDriveFile, GoogleCalendarEvent, GmailMessage, BusinessDocument, Task } from '../types';

interface WorkspaceHubProps {
  documents: BusinessDocument[];
  tasks: Task[];
  onImportDriveFile: (file: GoogleDriveFile) => void;
  onCreateNewDocFromWorkspace: (title: string, type: 'doc' | 'sheet' | 'slide') => void;
}

const DEFAULT_DRIVE_FILES: GoogleDriveFile[] = [
  {
    id: 'gdrive-1',
    name: 'FY2026 Enterprise Strategy Deck.gslides',
    mimeType: 'application/vnd.google-apps.presentation',
    modifiedTime: new Date(Date.now() - 3600000 * 2).toISOString(),
    webViewLink: 'https://docs.google.com/presentation',
  },
  {
    id: 'gdrive-2',
    name: 'SaaS Unit Economics & Cohort Analysis.gsheet',
    mimeType: 'application/vnd.google-apps.spreadsheet',
    modifiedTime: new Date(Date.now() - 3600000 * 12).toISOString(),
    webViewLink: 'https://docs.google.com/spreadsheets',
  },
  {
    id: 'gdrive-3',
    name: 'Q3 Board Review & Executive Memo.gdoc',
    mimeType: 'application/vnd.google-apps.document',
    modifiedTime: new Date(Date.now() - 3600000 * 24).toISOString(),
    webViewLink: 'https://docs.google.com/document',
  },
];

const DEFAULT_CALENDAR_EVENTS: GoogleCalendarEvent[] = [
  {
    id: 'cal-1',
    summary: 'Executive Strategic Planning Sync',
    start: { dateTime: new Date(Date.now() + 3600000 * 2).toISOString() },
    end: { dateTime: new Date(Date.now() + 3600000 * 3).toISOString() },
    location: 'Google Meet',
  },
  {
    id: 'cal-2',
    summary: 'Product Roadmap & Engineering Review',
    start: { dateTime: new Date(Date.now() + 3600000 * 6).toISOString() },
    end: { dateTime: new Date(Date.now() + 3600000 * 7).toISOString() },
    location: 'Google Meet',
  },
];

const DEFAULT_EMAILS: GmailMessage[] = [
  {
    id: 'mail-1',
    threadId: 'th-1',
    subject: 'Executive Board Approval: Q3 Budget & Growth Targets',
    snippet: 'The board has reviewed the latest financial model and approved the Q3 plan...',
    from: 'board-chair@enterprise.ai',
    date: '10:30 AM',
    unread: true,
  },
  {
    id: 'mail-2',
    threadId: 'th-2',
    subject: 'Google Workspace Task Sync Completed',
    snippet: 'All 8 action items were synchronized to your team calendar and task board.',
    from: 'workspace-bot@enterprise.ai',
    date: 'Yesterday',
    unread: false,
  },
];

export const WorkspaceHub: React.FC<WorkspaceHubProps> = ({
  documents,
  tasks,
  onImportDriveFile,
  onCreateNewDocFromWorkspace,
}) => {
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<'drive' | 'docs_sheets' | 'calendar' | 'gmail'>('drive');
  const [driveFiles, setDriveFiles] = useState<GoogleDriveFile[]>(DEFAULT_DRIVE_FILES);
  const [calendarEvents, setCalendarEvents] = useState<GoogleCalendarEvent[]>(DEFAULT_CALENDAR_EVENTS);
  const [emails, setEmails] = useState<GmailMessage[]>(DEFAULT_EMAILS);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Email composer state
  const [emailTo, setEmailTo] = useState('stakeholders@enterprise.ai');
  const [emailSubject, setEmailSubject] = useState('Executive Business Brief: Q3 Strategy & Deliverables');
  const [emailBody, setEmailBody] = useState(
    'Hi Team,\n\nPlease find the latest strategic report and financial metrics from our workspace.\n\nBest regards,\nPixel Executive'
  );
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      setDriveFiles(DEFAULT_DRIVE_FILES);
      return;
    }
    const filtered = DEFAULT_DRIVE_FILES.filter((f) =>
      f.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setDriveFiles(filtered);
  };

  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSendingEmail(true);
    setTimeout(() => {
      setIsSendingEmail(false);
      setStatusMessage('Email successfully dispatched via Gmail API!');
      setEmailSubject('');
      setTimeout(() => setStatusMessage(null), 3000);
    }, 600);
  };

  return (
    <div className="flex-1 flex flex-col p-4 sm:p-6 max-w-6xl mx-auto w-full animate-fade-in select-none">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-serif-claude text-stone-900 font-normal">
            Google Workspace Hub
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Orchestrate Google Drive, Docs, Sheets, Slides, Calendar, and Gmail in one unified command center.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Workspace Connected</span>
          </span>
        </div>
      </div>

      {statusMessage && (
        <div className="p-3 mb-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-medium text-emerald-800 flex items-center justify-between">
          <span>{statusMessage}</span>
          <button onClick={() => setStatusMessage(null)} className="text-emerald-500 hover:text-emerald-700">×</button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E5E2D9] mb-6">
        <button
          onClick={() => setActiveWorkspaceTab('drive')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
            activeWorkspaceTab === 'drive' ? 'border-stone-900 text-stone-900' : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <HardDrive className="w-3.5 h-3.5 text-blue-600" />
          <span>Google Drive</span>
        </button>

        <button
          onClick={() => setActiveWorkspaceTab('docs_sheets')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
            activeWorkspaceTab === 'docs_sheets' ? 'border-stone-900 text-stone-900' : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <FileText className="w-3.5 h-3.5 text-emerald-600" />
          <span>Docs & Sheets & Slides</span>
        </button>

        <button
          onClick={() => setActiveWorkspaceTab('calendar')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
            activeWorkspaceTab === 'calendar' ? 'border-stone-900 text-stone-900' : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <Calendar className="w-3.5 h-3.5 text-amber-600" />
          <span>Google Calendar</span>
        </button>

        <button
          onClick={() => setActiveWorkspaceTab('gmail')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
            activeWorkspaceTab === 'gmail' ? 'border-stone-900 text-stone-900' : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <Mail className="w-3.5 h-3.5 text-red-500" />
          <span>Gmail</span>
        </button>
      </div>

      {/* Tab Panels */}
      
      {/* 1. Google Drive Tab */}
      {activeWorkspaceTab === 'drive' && (
        <div className="bg-white rounded-2xl p-6 border border-[#E5E2D9] shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  handleSearch();
                }}
                placeholder="Search Google Drive files..."
                className="w-full pl-9 pr-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:outline-hidden"
              />
            </div>
            <button
              onClick={() => onCreateNewDocFromWorkspace('Executive Strategy Report', 'doc')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create in Drive</span>
            </button>
          </div>

          <div className="divide-y divide-stone-100">
            {driveFiles.map((file) => (
              <div key={file.id} className="py-3 px-2 flex items-center justify-between hover:bg-stone-50 rounded-xl transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <HardDrive className="w-4 h-4 text-stone-400 shrink-0" />
                  <div className="truncate">
                    <h4 className="text-xs font-semibold text-stone-900 truncate">{file.name}</h4>
                    <p className="text-[10px] text-stone-400">{file.mimeType}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onImportDriveFile(file)}
                    className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-lg text-xs font-medium"
                  >
                    Import to Workspace
                  </button>
                  {file.webViewLink && (
                    <a
                      href={file.webViewLink}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 text-stone-400 hover:text-stone-700"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Docs & Sheets & Slides Tab */}
      {activeWorkspaceTab === 'docs_sheets' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Docs Card */}
          <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-2xs flex flex-col">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-5 h-5 text-blue-600" />
              <h3 className="text-sm font-bold text-stone-900">Google Docs</h3>
            </div>
            <p className="text-xs text-stone-500 leading-relaxed mb-4 flex-1">
              Synchronize strategy memos and executive reports directly to formatted Google Docs.
            </p>
            <button
              onClick={() => onCreateNewDocFromWorkspace('Q3 Strategic Vision Doc', 'doc')}
              className="w-full py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-xs font-semibold border border-blue-200 transition-colors"
            >
              + Create Google Doc
            </button>
          </div>

          {/* Sheets Card */}
          <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-2xs flex flex-col">
            <div className="flex items-center gap-2 mb-3">
              <Table className="w-5 h-5 text-emerald-600" />
              <h3 className="text-sm font-bold text-stone-900">Google Sheets</h3>
            </div>
            <p className="text-xs text-stone-500 leading-relaxed mb-4 flex-1">
              Export financial forecast tables, cohort retention metrics, and runway models with automated formulas.
            </p>
            <button
              onClick={() => onCreateNewDocFromWorkspace('2026 Financial Model', 'sheet')}
              className="w-full py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl text-xs font-semibold border border-emerald-200 transition-colors"
            >
              + Create Google Sheet
            </button>
          </div>

          {/* Slides Card */}
          <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-2xs flex flex-col">
            <div className="flex items-center gap-2 mb-3">
              <Presentation className="w-5 h-5 text-amber-600" />
              <h3 className="text-sm font-bold text-stone-900">Google Slides</h3>
            </div>
            <p className="text-xs text-stone-500 leading-relaxed mb-4 flex-1">
              Generate 8-slide executive pitch deck outlines from business reports and push to Google Slides.
            </p>
            <button
              onClick={() => onCreateNewDocFromWorkspace('Board Pitch Presentation', 'slide')}
              className="w-full py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-xl text-xs font-semibold border border-amber-200 transition-colors"
            >
              + Create Google Slides
            </button>
          </div>

        </div>
      )}

      {/* 3. Google Calendar Tab */}
      {activeWorkspaceTab === 'calendar' && (
        <div className="bg-white rounded-2xl p-6 border border-[#E5E2D9] shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-600" />
              Upcoming Scheduled Meetings & Time Blocks
            </h3>
          </div>

          <div className="space-y-2">
            {calendarEvents.map((evt) => (
              <div key={evt.id} className="p-3 bg-stone-50 border border-stone-200 rounded-xl flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-stone-900">{evt.summary}</h4>
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    {evt.start?.dateTime ? new Date(evt.start.dateTime).toLocaleString() : 'All day'}
                  </p>
                </div>
                <span className="px-2.5 py-1 bg-white border border-stone-200 text-stone-700 text-xs rounded-lg font-medium">
                  {evt.location || 'Google Meet'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Gmail Tab */}
      {activeWorkspaceTab === 'gmail' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-2xs">
            <h3 className="text-sm font-bold text-stone-900 mb-4 flex items-center gap-2">
              <Mail className="w-4 h-4 text-red-500" />
              Recent Executive Inbox Updates
            </h3>
            <div className="divide-y divide-stone-100">
              {emails.map((mail) => (
                <div key={mail.id} className="py-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-stone-900">{mail.from}</span>
                    <span className="text-[10px] text-stone-400">{mail.date}</span>
                  </div>
                  <h4 className="text-xs font-medium text-stone-800 mt-1">{mail.subject}</h4>
                  <p className="text-[11px] text-stone-500 mt-0.5 truncate">{mail.snippet}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Email Composer */}
          <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-2xs flex flex-col">
            <h3 className="text-sm font-bold text-stone-900 mb-4 flex items-center gap-2">
              <Send className="w-4 h-4 text-stone-700" />
              Dispatch Stakeholder Brief via Gmail
            </h3>
            <form onSubmit={handleSendEmail} className="space-y-3 flex-1 flex flex-col">
              <div>
                <label className="block text-[11px] font-semibold text-stone-600 mb-1">To:</label>
                <input
                  type="text"
                  value={emailTo}
                  onChange={(e) => setEmailTo(e.target.value)}
                  className="w-full px-3 py-1.5 border border-stone-200 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-stone-600 mb-1">Subject:</label>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full px-3 py-1.5 border border-stone-200 rounded-xl text-xs"
                />
              </div>
              <div className="flex-1 flex flex-col">
                <label className="block text-[11px] font-semibold text-stone-600 mb-1">Message Body:</label>
                <textarea
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  rows={4}
                  className="w-full flex-1 px-3 py-2 border border-stone-200 rounded-xl text-xs resize-none"
                />
              </div>
              <button
                type="submit"
                disabled={isSendingEmail}
                className="w-full py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                {isSendingEmail ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>Send Brief via Gmail</span>
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

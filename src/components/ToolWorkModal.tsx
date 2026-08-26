import React, { useState } from 'react';
import {
  X,
  Sparkles,
  FileText,
  DollarSign,
  ShieldAlert,
  CheckCircle,
  ListTodo,
  FileSpreadsheet,
  Presentation,
  Mail,
  Calendar,
  Send,
  Loader2,
  Copy,
  Check,
  ExternalLink
} from 'lucide-react';
import { BusinessDocument, Task, AIAnalysisRequest, AIAnalysisResponse } from '../types';
import { GoogleWorkspaceService } from '../lib/workspaceApi';
import { getCachedAccessToken } from '../lib/firebase';
import ReactMarkdown from 'react-markdown';

interface ToolWorkModalProps {
  isOpen: boolean;
  onClose: () => void;
  document: BusinessDocument;
  onUpdateDocToolsLog: (doc: BusinessDocument, toolName: string, outputSummary: string) => void;
  onCreateTaskFromAI: (task: Task) => void;
}

export type ToolWorkType =
  | 'executive_summary'
  | 'financial_breakdown'
  | 'risk_assessment'
  | 'fact_check'
  | 'action_items'
  | 'slide_outline'
  | 'sheets_data'
  | 'email_draft';

export const ToolWorkModal: React.FC<ToolWorkModalProps> = ({
  isOpen,
  onClose,
  document,
  onUpdateDocToolsLog,
  onCreateTaskFromAI,
}) => {
  const [selectedTool, setSelectedTool] = useState<ToolWorkType>('executive_summary');
  const [customInstructions, setCustomInstructions] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [toolResult, setToolResult] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [syncStatusMessage, setSyncStatusMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const TOOLS_LIST = [
    {
      id: 'executive_summary' as ToolWorkType,
      name: 'Executive Summary AI',
      icon: <Sparkles className="w-4 h-4 text-amber-600" />,
      desc: 'High-signal C-suite summary with quantitative milestones & takeaways.',
    },
    {
      id: 'financial_breakdown' as ToolWorkType,
      name: 'Financial & Unit Economics Audit',
      icon: <DollarSign className="w-4 h-4 text-emerald-600" />,
      desc: 'Breakdown of ARR, CAC, margins, and OPEX runway sensitivity.',
    },
    {
      id: 'risk_assessment' as ToolWorkType,
      name: 'Risk & Vulnerability Matrix',
      icon: <ShieldAlert className="w-4 h-4 text-red-600" />,
      desc: 'Identify operational, compliance & financial vulnerabilities with playbooks.',
    },
    {
      id: 'fact_check' as ToolWorkType,
      name: 'Fact-Check & Logic Audit',
      icon: <CheckCircle className="w-4 h-4 text-blue-600" />,
      desc: 'Audit mathematical consistency, strategic claims & verify figures.',
    },
    {
      id: 'action_items' as ToolWorkType,
      name: 'Extract Deliverable Tasks',
      icon: <ListTodo className="w-4 h-4 text-purple-600" />,
      desc: 'Auto-convert report into prioritized tasks on the Task Board.',
    },
    {
      id: 'slide_outline' as ToolWorkType,
      name: 'Google Slides Presentation Outline',
      icon: <Presentation className="w-4 h-4 text-orange-600" />,
      desc: 'Construct a 6-to-10 slide executive pitch narrative.',
    },
    {
      id: 'email_draft' as ToolWorkType,
      name: 'Draft Executive Email Brief (Gmail)',
      icon: <Mail className="w-4 h-4 text-rose-600" />,
      desc: 'Prepare concise status update ready to send via Gmail API.',
    },
    {
      id: 'sheets_data' as ToolWorkType,
      name: 'Google Sheets Data Structuring',
      icon: <FileSpreadsheet className="w-4 h-4 text-teal-600" />,
      desc: 'Format metrics and financial tables for Google Sheets import.',
    },
  ];

  const handleRunTool = async () => {
    setIsExecuting(true);
    setToolResult(null);
    setSyncStatusMessage(null);

    try {
      const res = await fetch('/api/gemini/analyze-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          docTitle: document.title,
          docContent: document.content,
          toolType: selectedTool,
          customInstructions: customInstructions.trim() || undefined,
        }),
      });

      const data = await res.json();
      const text = data.resultText || 'Tool analysis completed.';
      setToolResult(text);

      const activeToolObj = TOOLS_LIST.find(t => t.id === selectedTool);
      onUpdateDocToolsLog(
        document,
        activeToolObj?.name || 'AI Tool',
        text.slice(0, 140) + '...'
      );
    } catch (err: any) {
      console.error('Tool execution error:', err);
      setToolResult('Tool execution experienced a network issue. Please check connectivity or try again.');
    } finally {
      setIsExecuting(false);
    }
  };

  const handleCopyResult = () => {
    if (!toolResult) return;
    navigator.clipboard.writeText(toolResult);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Convert Tool Result into a Real Task on the Board
  const handleCreateTaskFromTool = () => {
    if (!toolResult) return;
    const newTask: Task = {
      id: `task-tool-${Date.now()}`,
      title: `Review: ${document.title} (${TOOLS_LIST.find(t => t.id === selectedTool)?.name})`,
      description: toolResult.slice(0, 280),
      status: 'in_progress',
      priority: 'high',
      assignee: {
        name: 'Pixel Executive',
        email: 'capman8976@gmail.com',
      },
      dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
      tags: ['ToolWork', 'AI', 'Executive'],
      linkedDocId: document.id,
      linkedWorkspaceItem: {
        type: 'doc',
        title: document.title,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    onCreateTaskFromAI(newTask);
    setSyncStatusMessage('✅ Task successfully added to your real-time Task Board!');
  };

  // Export to Real Google Doc
  const handleExportToGoogleDoc = async () => {
    const token = getCachedAccessToken();
    if (!token) {
      setSyncStatusMessage('⚠️ Please connect your Google Workspace account via the top header first.');
      return;
    }
    try {
      setSyncStatusMessage('Exporting to Google Docs in your Drive...');
      const fullDocText = `${document.title}\n\n${document.subtitle || ''}\n\n${document.content}\n\n---\nAI Tool Output:\n${toolResult || ''}`;
      const result = await GoogleWorkspaceService.createGoogleDoc(token, document.title, fullDocText);
      setSyncStatusMessage(`✅ Google Doc created successfully! Document ID: ${result.documentId}`);
    } catch (err: any) {
      setSyncStatusMessage(`⚠️ Export error: ${err.message}`);
    }
  };

  // Schedule Review on Google Calendar
  const handleScheduleGoogleCalendar = async () => {
    const token = getCachedAccessToken();
    if (!token) {
      setSyncStatusMessage('⚠️ Please connect your Google Workspace account via the top header first.');
      return;
    }
    try {
      setSyncStatusMessage('Scheduling review on Google Calendar...');
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(10, 0, 0, 0);
      const endMeeting = new Date(tomorrow);
      endMeeting.setHours(11, 0, 0, 0);

      await GoogleWorkspaceService.createCalendarEvent(token, {
        summary: `Executive Review: ${document.title}`,
        description: `Discussion & tool review findings for ${document.title}.\n\nKey notes:\n${toolResult?.slice(0, 500) || document.content.slice(0, 300)}`,
        startTime: tomorrow.toISOString(),
        endTime: endMeeting.toISOString(),
      });
      setSyncStatusMessage('✅ Meeting scheduled on your Google Calendar for tomorrow at 10:00 AM!');
    } catch (err: any) {
      setSyncStatusMessage(`⚠️ Calendar error: ${err.message}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div 
        id="tool-work-modal-dialog"
        className="relative w-full max-w-5xl bg-[#FAF9F5] rounded-2xl shadow-2xl border border-[#E2DFD7] overflow-hidden max-h-[92vh] flex flex-col"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8E5DC] bg-white">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-serif-claude text-stone-900 font-bold tracking-tight">
                Document Tool Work & Intelligence Workstation
              </h2>
              <p className="text-xs text-stone-500 truncate max-w-md">
                Active Document: <span className="font-semibold text-stone-700">{document.title}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 rounded-full hover:bg-stone-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Left Tool Selector & Right Tool Execution Panel */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          
          {/* Left Column: Tool Selector */}
          <div className="md:col-span-5 border-r border-[#E8E5DC] bg-[#F7F5EE] p-4 overflow-y-auto space-y-2">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider px-2 block mb-2">
              Select Business Tool
            </span>

            {TOOLS_LIST.map((tool) => {
              const isSelected = selectedTool === tool.id;
              return (
                <button
                  key={tool.id}
                  onClick={() => {
                    setSelectedTool(tool.id);
                    setToolResult(null);
                    setSyncStatusMessage(null);
                  }}
                  className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-3 ${
                    isSelected
                      ? 'bg-white border-amber-600/40 shadow-xs ring-1 ring-amber-600/20'
                      : 'bg-white/60 hover:bg-white border-stone-200 text-stone-700'
                  }`}
                >
                  <div className="p-2 rounded-lg bg-stone-50 shrink-0 mt-0.5">
                    {tool.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-stone-900">{tool.name}</h4>
                    <p className="text-[11px] text-stone-500 leading-snug mt-0.5">{tool.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column: Execution & Results */}
          <div className="md:col-span-7 bg-white p-5 flex flex-col overflow-y-auto">
            
            {/* Custom Instructions Input */}
            <div className="mb-4">
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Custom Instructions or Constraints (Optional)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customInstructions}
                  onChange={(e) => setCustomInstructions(e.target.value)}
                  placeholder="e.g. Focus on Enterprise NRR and European expansion risks..."
                  className="flex-1 px-3 py-2 border border-stone-300 rounded-xl text-xs text-stone-800 placeholder-stone-400 focus:outline-hidden focus:border-stone-500"
                />
                <button
                  id="btn-execute-tool"
                  onClick={handleRunTool}
                  disabled={isExecuting}
                  className="px-4 py-2 bg-stone-900 hover:bg-stone-800 disabled:bg-stone-400 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer shrink-0 transition-all"
                >
                  {isExecuting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-amber-400" />}
                  <span>{isExecuting ? 'Running...' : 'Execute Tool'}</span>
                </button>
              </div>
            </div>

            {/* Status Message */}
            {syncStatusMessage && (
              <div className="p-2.5 mb-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 animate-fade-in flex items-center justify-between">
                <span>{syncStatusMessage}</span>
                <button onClick={() => setSyncStatusMessage(null)} className="text-stone-400 hover:text-stone-600">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Results Display Area */}
            <div className="flex-1 flex flex-col border border-stone-200 rounded-2xl bg-[#FCFAF5] p-4 overflow-hidden relative min-h-[320px]">
              
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-stone-200/80">
                <span className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  Tool Work Output
                </span>

                {toolResult && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopyResult}
                      className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-stone-100 border border-stone-200 rounded-lg text-[11px] font-medium text-stone-700 transition-colors"
                    >
                      {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 text-stone-500" />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Output Content */}
              <div className="flex-1 overflow-y-auto prose prose-stone prose-xs max-w-none text-xs leading-relaxed text-stone-800">
                {isExecuting ? (
                  <div className="h-48 flex flex-col items-center justify-center gap-3 text-stone-500">
                    <Loader2 className="w-6 h-6 animate-spin text-amber-600" />
                    <span className="text-xs font-medium">Synthesizing document with Gemini 3.7 Intelligence...</span>
                  </div>
                ) : toolResult ? (
                  <div className="markdown-body">
                    <ReactMarkdown>{toolResult}</ReactMarkdown>
                  </div>
                ) : (
                  <div className="h-48 flex flex-col items-center justify-center text-center p-6 text-stone-400">
                    <Sparkles className="w-8 h-8 mb-2 text-stone-300" />
                    <p className="text-xs font-medium text-stone-600">Select a tool and click "Execute Tool"</p>
                    <p className="text-[11px] text-stone-400 mt-1">
                      Generates executive summaries, financial tables, slides, risk audits, and emails.
                    </p>
                  </div>
                )}
              </div>

              {/* Bottom Action Strip: Export to Task, Google Docs, Calendar */}
              {toolResult && (
                <div className="pt-3 mt-3 border-t border-stone-200 flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleCreateTaskFromTool}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-semibold shadow-2xs transition-all cursor-pointer"
                  >
                    <ListTodo className="w-3.5 h-3.5 text-blue-400" />
                    <span>Create Board Task</span>
                  </button>

                  <button
                    onClick={handleExportToGoogleDoc}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-stone-50 border border-stone-300 rounded-xl text-xs font-medium text-stone-700 shadow-2xs transition-all cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-blue-600" />
                    <span>Save to Google Docs</span>
                  </button>

                  <button
                    onClick={handleScheduleGoogleCalendar}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-stone-50 border border-stone-300 rounded-xl text-xs font-medium text-stone-700 shadow-2xs transition-all cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5 text-amber-600" />
                    <span>Schedule on Calendar</span>
                  </button>
                </div>
              )}

            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

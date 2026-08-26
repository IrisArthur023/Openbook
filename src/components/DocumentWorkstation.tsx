import React, { useState } from 'react';
import {
  FileText,
  Sparkles,
  Edit3,
  Save,
  Clock,
  User,
  Tag,
  ArrowUpRight,
  TrendingUp,
  Table,
  CheckCircle2,
  Plus,
  Share2,
  ExternalLink,
  History,
  Send
} from 'lucide-react';
import { BusinessDocument, MetricItem } from '../types';
import ReactMarkdown from 'react-markdown';

interface DocumentWorkstationProps {
  document: BusinessDocument;
  onUpdateDocument: (doc: BusinessDocument) => void;
  onOpenToolWork: () => void;
  onOpenNewDoc: () => void;
}

export const DocumentWorkstation: React.FC<DocumentWorkstationProps> = ({
  document,
  onUpdateDocument,
  onOpenToolWork,
  onOpenNewDoc,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(document.title);
  const [editedSubtitle, setEditedSubtitle] = useState(document.subtitle || '');
  const [editedContent, setEditedContent] = useState(document.content);
  const [activeViewTab, setActiveViewTab] = useState<'content' | 'data' | 'tools'>('content');

  // Keep state synced if document prop changes
  React.useEffect(() => {
    setEditedTitle(document.title);
    setEditedSubtitle(document.subtitle || '');
    setEditedContent(document.content);
    setIsEditing(false);
  }, [document.id]);

  const handleSave = () => {
    const updated: BusinessDocument = {
      ...document,
      title: editedTitle.trim() || document.title,
      subtitle: editedSubtitle.trim() || undefined,
      content: editedContent,
      updatedAt: new Date().toISOString(),
    };
    onUpdateDocument(updated);
    setIsEditing(false);
  };

  return (
    <div className="flex-1 flex flex-col p-4 sm:p-6 max-w-5xl mx-auto w-full animate-fade-in">
      
      {/* Top Banner & Action Controls */}
      <div className="bg-white rounded-2xl p-6 border border-[#E5E2D9] shadow-2xs mb-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          
          <div className="flex-1 min-w-0">
            {/* Status & Type Badges */}
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                {document.docType.replace('_', ' ').toUpperCase()}
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-stone-100 text-stone-700 capitalize">
                Status: {document.status.replace('_', ' ')}
              </span>
              {document.toolsApplied.length > 0 && (
                <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-blue-600" />
                  {document.toolsApplied.length} Tools Applied
                </span>
              )}
            </div>

            {/* Document Title */}
            {isEditing ? (
              <div className="space-y-2 mt-2">
                <input
                  type="text"
                  value={editedTitle}
                  onChange={(e) => setEditedTitle(e.target.value)}
                  className="w-full text-2xl font-serif-claude text-stone-900 font-bold border-b border-stone-300 pb-1 focus:outline-hidden"
                  placeholder="Document Title"
                />
                <input
                  type="text"
                  value={editedSubtitle}
                  onChange={(e) => setEditedSubtitle(e.target.value)}
                  className="w-full text-sm text-stone-600 border-b border-stone-200 pb-1 focus:outline-hidden"
                  placeholder="Subtitle or strategic objective..."
                />
              </div>
            ) : (
              <div>
                <h1 className="text-2xl sm:text-3xl font-serif-claude text-stone-900 font-normal leading-tight">
                  {document.title}
                </h1>
                {document.subtitle && (
                  <p className="text-xs sm:text-sm text-stone-500 mt-1 leading-relaxed">
                    {document.subtitle}
                  </p>
                )}
              </div>
            )}

            {/* Author & Timestamp info */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-stone-400 mt-3 pt-3 border-t border-stone-100">
              <span className="flex items-center gap-1.5 text-stone-600">
                <User className="w-3.5 h-3.5" />
                {document.author}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Updated {new Date(document.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>

          {/* Action Buttons: Tool Work & Edit */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isEditing ? (
              <button
                onClick={handleSave}
                className="flex items-center gap-1.5 px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </button>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-1.5 px-3 py-2 bg-stone-100 hover:bg-stone-200/80 text-stone-700 rounded-xl text-xs font-medium transition-all cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            )}

            {/* Primary Tool Work Workstation Button */}
            <button
              id="btn-open-document-toolwork"
              onClick={onOpenToolWork}
              className="flex items-center gap-2 px-4 py-2 bg-[#D97706] hover:bg-[#B45309] text-white rounded-xl text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Apply AI Tool Work</span>
            </button>
          </div>

        </div>

        {/* Executive Metrics Strip (if present) */}
        {document.metrics && document.metrics.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-stone-100">
            {document.metrics.map((metric, i) => (
              <div key={i} className="bg-[#FAF9F5] p-3 rounded-xl border border-stone-200">
                <span className="text-[11px] font-semibold text-stone-500 block uppercase tracking-wider">
                  {metric.label}
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-xl font-bold text-stone-900">{metric.value}</span>
                  {metric.change && (
                    <span className="text-[11px] font-semibold text-emerald-600">
                      {metric.change}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Workspace Tabs: Content vs Structured Data vs Tools History */}
      <div className="flex items-center gap-2 border-b border-[#E5E2D9] mb-4">
        <button
          onClick={() => setActiveViewTab('content')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
            activeViewTab === 'content'
              ? 'border-stone-900 text-stone-900'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Document Report</span>
        </button>

        {document.tableData && (
          <button
            onClick={() => setActiveViewTab('data')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
              activeViewTab === 'data'
                ? 'border-stone-900 text-stone-900'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            <span>Structured Data ({document.tableData.length} Rows)</span>
          </button>
        )}

        <button
          onClick={() => setActiveViewTab('tools')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
            activeViewTab === 'tools'
              ? 'border-stone-900 text-stone-900'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>Intelligence History ({document.toolsApplied.length})</span>
        </button>
      </div>

      {/* Main Tab Content */}
      <div className="bg-white rounded-2xl p-6 border border-[#E5E2D9] shadow-2xs flex-1 min-h-[450px]">
        
        {activeViewTab === 'content' && (
          <div>
            {isEditing ? (
              <textarea
                value={editedContent}
                onChange={(e) => setEditedContent(e.target.value)}
                rows={18}
                className="w-full p-4 border border-stone-200 rounded-xl font-mono text-xs leading-relaxed text-stone-800 focus:outline-hidden focus:border-stone-400"
                placeholder="Markdown formatted business document content..."
              />
            ) : (
              <div className="markdown-body prose prose-stone max-w-none text-xs sm:text-sm leading-relaxed text-stone-800">
                <ReactMarkdown>{document.content}</ReactMarkdown>
              </div>
            )}
          </div>
        )}

        {activeViewTab === 'data' && document.tableData && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50">
                  {Object.keys(document.tableData[0] || {}).map((header, idx) => (
                    <th key={idx} className="py-2.5 px-4 font-bold text-stone-700 uppercase text-[10px] tracking-wider">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {document.tableData.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-stone-50/60 transition-colors">
                    {Object.values(row).map((cell, cIdx) => (
                      <td key={cIdx} className="py-3 px-4 font-medium text-stone-800">
                        {String(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeViewTab === 'tools' && (
          <div className="space-y-3">
            {document.toolsApplied.length === 0 ? (
              <div className="text-center py-12 text-stone-400">
                <Sparkles className="w-8 h-8 mx-auto mb-2 text-stone-300" />
                <p className="text-xs font-medium text-stone-600">No tool work applied yet.</p>
                <button
                  onClick={onOpenToolWork}
                  className="mt-3 px-4 py-2 bg-stone-900 text-white rounded-xl text-xs font-semibold"
                >
                  Run Executive AI Tool
                </button>
              </div>
            ) : (
              document.toolsApplied.map((tool, idx) => (
                <div key={idx} className="p-4 bg-[#FAF9F5] border border-stone-200 rounded-xl">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      {tool.toolName}
                    </span>
                    <span className="text-[10px] text-stone-400">
                      {new Date(tool.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed mt-1">
                    {tool.outputSummary}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

      </div>

    </div>
  );
};

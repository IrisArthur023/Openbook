import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Minus,
  Maximize2,
  Minimize2,
  Columns,
  Sparkles,
  Copy,
  Check,
  FilePlus,
  Kanban,
  ExternalLink,
  Send,
  Loader2,
  RefreshCw,
  Share2,
  HardDrive,
  Bot,
  ChevronDown,
  RotateCcw,
  SlidersHorizontal,
  Pin,
  PinOff,
  Move
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { AppLogo } from './AppLogo';
import { BusinessDocument, Task } from '../types';

export type WindowMode = 'docked-right' | 'floating' | 'fullscreen';

export interface AIResponseItem {
  id: string;
  sender: 'user' | 'claude';
  text: string;
  timestamp: string;
  model?: string;
  mode?: string;
  suggestedAction?: {
    type: 'create_doc' | 'create_task';
    title: string;
    content?: string;
  };
}

interface AIResponseWindowProps {
  isOpen: boolean;
  onClose: () => void;
  messages: AIResponseItem[];
  isLoading: boolean;
  onSendMessage: (text: string, mode: 'chat' | 'cowork', model: string) => void;
  onCreateDocument: (title: string, type: BusinessDocument['docType'], initialContent?: string) => void;
  onCreateTask: (title: string, description: string) => void;
  onSyncToGoogleDocs?: (title: string, content: string) => void;
  activeModel?: string;
  onClearHistory?: () => void;
}

export const AIResponseWindow: React.FC<AIResponseWindowProps> = ({
  isOpen,
  onClose,
  messages,
  isLoading,
  onSendMessage,
  onCreateDocument,
  onCreateTask,
  onSyncToGoogleDocs,
  activeModel = 'Gemini 3.7 Flash',
  onClearHistory,
}) => {
  const [windowMode, setWindowMode] = useState<WindowMode>('docked-right');
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);
  const [inputVal, setInputVal] = useState<string>('');
  const [isPinned, setIsPinned] = useState<boolean>(true);

  // Floating window position state for draggable floating mode
  const [pos, setPos] = useState({ x: Math.max(20, window.innerWidth - 560), y: 80 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ mouseX: 0, mouseY: 0, posX: 0, posY: 0 });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new message or loading
  useEffect(() => {
    if (isOpen && !isMinimized) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen, isMinimized]);

  // Handle Dragging in floating mode
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartRef.current.mouseX;
      const dy = e.clientY - dragStartRef.current.mouseY;
      const newX = Math.max(10, Math.min(window.innerWidth - 380, dragStartRef.current.posX + dx));
      const newY = Math.max(10, Math.min(window.innerHeight - 200, dragStartRef.current.posY + dy));
      setPos({ x: newX, y: newY });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  const handleStartDrag = (e: React.MouseEvent) => {
    if (windowMode !== 'floating') return;
    setIsDragging(true);
    dragStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      posX: pos.x,
      posY: pos.y,
    };
  };

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSendFollowUp = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputVal.trim() || isLoading) return;
    onSendMessage(inputVal.trim(), 'cowork', activeModel);
    setInputVal('');
  };

  const handleQuickFollowUp = (prompt: string) => {
    if (isLoading) return;
    onSendMessage(prompt, 'cowork', activeModel);
  };

  const handleExportToGoogle = (title: string, text: string) => {
    if (onSyncToGoogleDocs) {
      onSyncToGoogleDocs(title, text);
    }
    setSyncFeedback('Exported to Google Workspace Docs!');
    setTimeout(() => setSyncFeedback(null), 3000);
  };

  if (!isOpen) return null;

  // Minimized floating pill / docked badge
  if (isMinimized) {
    return (
      <div className="fixed bottom-6 right-6 z-50 animate-bounce-subtle">
        <button
          id="btn-restore-ai-window"
          onClick={() => setIsMinimized(false)}
          className="flex items-center gap-2.5 px-4 py-2.5 bg-stone-900 text-white rounded-full shadow-xl hover:bg-stone-800 transition-all border border-amber-500/40 cursor-pointer group"
        >
          <div className="relative">
            <AppLogo size="sm" />
            {isLoading && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full animate-ping" />
            )}
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs font-semibold flex items-center gap-1.5 text-amber-300">
              AI Response Window
              {isLoading && <Loader2 className="w-3 h-3 animate-spin text-amber-300" />}
            </span>
            <span className="text-[10px] text-stone-400">
              {messages.length} messages active • Click to expand
            </span>
          </div>
          <Maximize2 className="w-3.5 h-3.5 text-stone-400 group-hover:text-white transition-colors" />
        </button>
      </div>
    );
  }

  // Window Style Classes by Mode
  let containerClasses = '';
  let inlineStyles: React.CSSProperties = {};

  if (windowMode === 'docked-right') {
    containerClasses = 'fixed top-14 right-0 bottom-0 w-full sm:w-[500px] lg:w-[540px] xl:w-[580px] z-40 bg-[#FAF9F5] border-l border-[#E2DFD7] shadow-2xl flex flex-col transition-all duration-300 ease-in-out';
  } else if (windowMode === 'fullscreen') {
    containerClasses = 'fixed inset-4 sm:inset-10 z-50 bg-[#FAF9F5] rounded-3xl border border-[#E2DFD7] shadow-2xl flex flex-col overflow-hidden animate-scale-up';
  } else {
    // Floating draggable
    containerClasses = 'fixed z-50 w-full sm:w-[480px] md:w-[520px] max-h-[85vh] bg-[#FAF9F5] rounded-2xl border border-[#E2DFD7] shadow-2xl flex flex-col overflow-hidden animate-scale-up';
    inlineStyles = {
      left: `${pos.x}px`,
      top: `${pos.y}px`,
    };
  }

  return (
    <div
      id="ai-response-window"
      className={containerClasses}
      style={inlineStyles}
    >
      {/* 1. Window Top Bar / Header */}
      <div
        onMouseDown={handleStartDrag}
        className={`h-13 px-3.5 py-2 bg-white/90 backdrop-blur-md border-b border-[#E8E5DC] flex items-center justify-between select-none ${
          windowMode === 'floating' ? 'cursor-move' : ''
        }`}
      >
        {/* Left: Branding & Model Tag */}
        <div className="flex items-center gap-2.5">
          <AppLogo size="sm" />
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-serif-claude text-xs font-semibold text-stone-900">
                AI Cowork Window
              </span>
              <span className="px-1.5 py-0.2 bg-amber-100 text-amber-900 border border-amber-200/80 rounded-md text-[9px] font-mono font-bold">
                {activeModel}
              </span>
            </div>
            <div className="flex items-center gap-1 text-[10px] text-stone-500">
              <span className={`w-1.5 h-1.5 rounded-full ${isLoading ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`} />
              <span>{isLoading ? 'Synthesizing response...' : 'Ready for instruction'}</span>
            </div>
          </div>
        </div>

        {/* Right: Window Controls */}
        <div className="flex items-center gap-1">
          {/* Mode Switchers */}
          <div className="flex items-center bg-stone-100 p-0.5 rounded-lg border border-stone-200/60 mr-1">
            <button
              onClick={() => setWindowMode('docked-right')}
              title="Dock to Right Split"
              className={`p-1 rounded-md transition-colors ${
                windowMode === 'docked-right' ? 'bg-white shadow-2xs text-stone-900' : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              <Columns className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setWindowMode('floating')}
              title="Floating Draggable Window"
              className={`p-1 rounded-md transition-colors ${
                windowMode === 'floating' ? 'bg-white shadow-2xs text-stone-900' : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              <Move className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setWindowMode('fullscreen')}
              title="Expand to Fullscreen View"
              className={`p-1 rounded-md transition-colors ${
                windowMode === 'fullscreen' ? 'bg-white shadow-2xs text-stone-900' : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Minimize Button */}
          <button
            onClick={() => setIsMinimized(true)}
            title="Minimize Window"
            className="p-1.5 text-stone-500 hover:text-stone-800 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          {/* Close Button */}
          <button
            id="btn-close-ai-window"
            onClick={onClose}
            title="Close AI Window"
            className="p-1.5 text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Sync Feedback Toast */}
      {syncFeedback && (
        <div className="bg-emerald-600 text-white px-3 py-1.5 text-xs flex items-center justify-center gap-1.5 font-medium animate-fade-in shadow-xs">
          <Check className="w-3.5 h-3.5" />
          <span>{syncFeedback}</span>
        </div>
      )}

      {/* 2. Message History / Response Canvas */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-stone-400 space-y-3">
            <Bot className="w-10 h-10 text-stone-300" />
            <p className="text-xs text-stone-500 max-w-xs">
              AI responses and deep analytical briefs will render here in real-time.
            </p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isAI = msg.sender === 'claude';
            return (
              <div
                key={msg.id || index}
                className={`flex flex-col gap-1.5 ${isAI ? 'items-start' : 'items-end'}`}
              >
                {/* Message Header Label */}
                <div className="flex items-center gap-2 px-1 text-[10px] text-stone-400 font-mono">
                  <span>{isAI ? 'Workspace Intelligence' : 'You'}</span>
                  <span>•</span>
                  <span>{msg.timestamp}</span>
                </div>

                {/* Message Bubble Card */}
                <div
                  className={`w-full p-4 rounded-2xl text-xs sm:text-sm leading-relaxed transition-all shadow-xs ${
                    isAI
                      ? 'bg-white border border-[#E5E2D9] text-stone-800 rounded-tl-xs'
                      : 'bg-stone-900 text-stone-100 rounded-tr-xs max-w-[90%] self-end'
                  }`}
                >
                  {isAI ? (
                    <div className="markdown-body">
                      <ReactMarkdown>{msg.text}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                  )}

                  {/* AI Response Action Toolbar */}
                  {isAI && (
                    <div className="mt-3 pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2">
                      {/* Left Actions */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {/* 1. Create Document Artifact */}
                        <button
                          onClick={() => {
                            const title = (msg.suggestedAction?.title || msg.text.slice(0, 32)).replace(/[#*]/g, '') + ' Document';
                            onCreateDocument(title, 'business_report', msg.text);
                          }}
                          className="flex items-center gap-1 px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-lg text-[11px] font-semibold border border-amber-200/80 transition-colors cursor-pointer"
                          title="Save response as full editable business document"
                        >
                          <FilePlus className="w-3 h-3 text-amber-700" />
                          <span>Turn into Document</span>
                        </button>

                        {/* 2. Create Task */}
                        <button
                          onClick={() => {
                            const taskTitle = msg.text.slice(0, 45).replace(/[#*]/g, '');
                            onCreateTask(taskTitle, msg.text);
                          }}
                          className="flex items-center gap-1 px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-900 rounded-lg text-[11px] font-semibold border border-blue-200/80 transition-colors cursor-pointer"
                          title="Create Kanban Task from this response"
                        >
                          <Kanban className="w-3 h-3 text-blue-700" />
                          <span>Add Task</span>
                        </button>

                        {/* 3. Export to Google Workspace */}
                        <button
                          onClick={() => handleExportToGoogle('AI Executive Brief', msg.text)}
                          className="flex items-center gap-1 px-2 py-1 bg-stone-50 hover:bg-stone-100 text-stone-700 rounded-lg text-[11px] font-medium border border-stone-200 transition-colors cursor-pointer"
                          title="Sync directly to Google Docs"
                        >
                          <HardDrive className="w-3 h-3 text-emerald-600" />
                          <span className="hidden sm:inline">Google Docs</span>
                        </button>
                      </div>

                      {/* Right Action: Copy */}
                      <button
                        onClick={() => handleCopyText(msg.id, msg.text)}
                        className="flex items-center gap-1 px-2 py-1 text-stone-400 hover:text-stone-800 text-[11px] transition-colors rounded-md hover:bg-stone-100 cursor-pointer"
                        title="Copy to clipboard"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span className="text-emerald-700 font-medium">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}

        {/* Live Loading / Thinking Indicator */}
        {isLoading && (
          <div className="flex flex-col gap-2 p-4 bg-white border border-[#E5E2D9] rounded-2xl rounded-tl-xs shadow-xs animate-pulse">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-800">
              <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
              <span>Workspace Intelligence is generating analysis...</span>
            </div>
            <div className="space-y-1.5">
              <div className="h-2.5 bg-amber-100/60 rounded-full w-5/6" />
              <div className="h-2.5 bg-stone-100 rounded-full w-4/6" />
              <div className="h-2.5 bg-stone-100 rounded-full w-3/6" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 3. Follow-Up Prompt & Quick Action Suggestions */}
      <div className="p-3 bg-white border-t border-[#E8E5DC]">
        {/* Quick Suggestion Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-2 no-scrollbar">
          <button
            onClick={() => handleQuickFollowUp('Summarize this into 3 executive bullet points')}
            className="px-2.5 py-1 bg-stone-50 hover:bg-stone-100 text-stone-600 rounded-full text-[11px] border border-stone-200 shrink-0 font-medium transition-colors"
          >
            📋 Summarize in 3 bullets
          </button>
          <button
            onClick={() => handleQuickFollowUp('Extract key action items and assign deadlines')}
            className="px-2.5 py-1 bg-stone-50 hover:bg-stone-100 text-stone-600 rounded-full text-[11px] border border-stone-200 shrink-0 font-medium transition-colors"
          >
            ⚡ Extract action items
          </button>
          <button
            onClick={() => handleQuickFollowUp('Format this analysis into a clean markdown table')}
            className="px-2.5 py-1 bg-stone-50 hover:bg-stone-100 text-stone-600 rounded-full text-[11px] border border-stone-200 shrink-0 font-medium transition-colors"
          >
            📊 Make a data table
          </button>
          <button
            onClick={() => handleQuickFollowUp('Draft a formal executive update email from this')}
            className="px-2.5 py-1 bg-stone-50 hover:bg-stone-100 text-stone-600 rounded-full text-[11px] border border-stone-200 shrink-0 font-medium transition-colors"
          >
            ✉️ Draft follow-up email
          </button>
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSendFollowUp} className="flex items-center gap-2">
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="Ask follow-up question or refine analysis..."
            disabled={isLoading}
            className="flex-1 px-3.5 py-2 text-xs sm:text-sm bg-stone-50 border border-[#E2DFD7] rounded-xl text-stone-800 placeholder-stone-400 outline-hidden focus:border-amber-600 focus:bg-white transition-all"
          />
          <button
            type="submit"
            disabled={!inputVal.trim() || isLoading}
            className={`p-2.5 rounded-xl transition-all shadow-xs ${
              inputVal.trim() && !isLoading
                ? 'bg-stone-900 text-white hover:bg-stone-800 cursor-pointer'
                : 'bg-stone-100 text-stone-400 cursor-not-allowed'
            }`}
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </form>
      </div>
    </div>
  );
};

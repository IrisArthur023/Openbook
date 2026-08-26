import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Plus,
  Copy,
  Check,
  FilePlus,
  Kanban,
  HardDrive,
  Loader2,
  ChevronDown,
  Sparkles,
  Mic,
  AudioLines,
  ArrowUp,
  RotateCcw,
  Bot,
  User,
  Share2,
  MessageSquarePlus
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { BusinessDocument, Task } from '../types';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'claude';
  text: string;
  timestamp: string;
  mode?: string;
  suggestedAction?: {
    type: 'create_doc' | 'create_task';
    title: string;
    content?: string;
  };
}

interface ConversationViewProps {
  messages: ChatMessage[];
  isLoading: boolean;
  onSendMessage: (text: string, mode: 'chat' | 'cowork', model: string) => void;
  onNewChat: () => void;
  onCreateDocument: (title: string, type: BusinessDocument['docType'], initialContent?: string) => void;
  onCreateTask: (title: string, description: string) => void;
  onSyncToGoogleDocs?: (title: string, content: string) => void;
  activeModel: string;
  onSelectModel: (model: string) => void;
}

export const ConversationView: React.FC<ConversationViewProps> = ({
  messages,
  isLoading,
  onSendMessage,
  onNewChat,
  onCreateDocument,
  onCreateTask,
  onSyncToGoogleDocs,
  activeModel,
  onSelectModel,
}) => {
  const [inputVal, setInputVal] = useState('');
  const [mode, setMode] = useState<'chat' | 'cowork'>('cowork');
  const [showModelDropdown, setShowModelDropdown] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom on message update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputVal.trim() || isLoading) return;
    onSendMessage(inputVal.trim(), mode, activeModel);
    setInputVal('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const firstUserMessage = messages.find((m) => m.sender === 'user')?.text || 'New Conversation';
  const threadTitle = firstUserMessage.length > 40 ? firstUserMessage.slice(0, 40) + '...' : firstUserMessage;

  return (
    <div className="flex-1 flex flex-col h-full bg-[#FAF9F5] overflow-hidden select-none">
      
      {/* 1. Conversation Header (ChatGPT / Claude Thread Style) */}
      <div className="h-14 px-4 sm:px-6 bg-[#FAF9F5]/95 backdrop-blur-xs border-b border-[#E8E5DC] flex items-center justify-between shrink-0 sticky top-0 z-20">
        
        {/* Left: Thread Title & Model Badge */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex flex-col min-w-0">
            <h2 className="text-sm font-semibold text-stone-900 truncate">
              {threadTitle}
            </h2>
            <span className="text-[10px] text-stone-500 font-mono">
              {messages.length} {messages.length === 1 ? 'message' : 'messages'}
            </span>
          </div>

          <div className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-stone-100 text-stone-700 border border-stone-200">
            {activeModel}
          </div>
        </div>

        {/* Right: Actions (New Chat, Clear) */}
        <div className="flex items-center gap-2">
          <button
            onClick={onNewChat}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-stone-50 text-stone-800 rounded-xl text-xs font-semibold border border-stone-300 shadow-2xs transition-all cursor-pointer hover:border-stone-400"
            title="Start a new chat session"
          >
            <MessageSquarePlus className="w-3.5 h-3.5 text-stone-700" />
            <span>New Chat</span>
          </button>
        </div>
      </div>

      {/* 2. Message History Stream */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6 max-w-3xl w-full mx-auto">
        {messages.map((msg) => {
          const isAI = msg.sender === 'claude';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isAI ? 'items-start' : 'items-end'} animate-fade-in`}
            >
              {/* Sender & Timestamp */}
              <div className="flex items-center gap-2 px-1 mb-1 text-[11px] text-stone-400 font-mono">
                <span>{isAI ? 'Assistant' : 'You'}</span>
                <span>•</span>
                <span>{msg.timestamp}</span>
              </div>

              {/* Message Bubble Card */}
              <div
                className={`w-full p-4 sm:p-5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-2xs ${
                  isAI
                    ? 'bg-white border border-[#E5E2D9] text-stone-800 rounded-tl-xs'
                    : 'bg-stone-900 text-stone-100 rounded-tr-xs max-w-[85%] self-end'
                }`}
              >
                {isAI ? (
                  <div className="markdown-body">
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                )}

                {/* AI Action Toolbar */}
                {isAI && (
                  <div className="mt-4 pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        onClick={() => {
                          const title = (msg.suggestedAction?.title || msg.text.slice(0, 35)).replace(/[#*]/g, '').trim() || 'Strategy Brief';
                          onCreateDocument(title, 'business_report', msg.text);
                        }}
                        className="flex items-center gap-1 px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-lg text-[11px] font-semibold border border-amber-200 transition-colors cursor-pointer"
                        title="Convert into full editable document"
                      >
                        <FilePlus className="w-3 h-3 text-amber-700" />
                        <span>Turn into Document</span>
                      </button>

                      <button
                        onClick={() => {
                          const taskTitle = msg.text.slice(0, 45).replace(/[#*]/g, '').trim() || 'AI Action Item';
                          onCreateTask(taskTitle, msg.text);
                        }}
                        className="flex items-center gap-1 px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-900 rounded-lg text-[11px] font-semibold border border-blue-200 transition-colors cursor-pointer"
                        title="Create Kanban Task from this response"
                      >
                        <Kanban className="w-3 h-3 text-blue-700" />
                        <span>Add Task</span>
                      </button>

                      {onSyncToGoogleDocs && (
                        <button
                          onClick={() => onSyncToGoogleDocs('AI Brief', msg.text)}
                          className="flex items-center gap-1 px-2.5 py-1 bg-stone-50 hover:bg-stone-100 text-stone-700 rounded-lg text-[11px] font-medium border border-stone-200 transition-colors cursor-pointer"
                        >
                          <HardDrive className="w-3 h-3 text-emerald-600" />
                          <span>Google Docs</span>
                        </button>
                      )}
                    </div>

                    <button
                      onClick={() => handleCopyText(msg.id, msg.text)}
                      className="flex items-center gap-1 px-2 py-1 text-stone-400 hover:text-stone-800 text-[11px] transition-colors rounded-md hover:bg-stone-100 cursor-pointer"
                      title="Copy response"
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
        })}

        {/* Live Loading / Generating indicator */}
        {isLoading && (
          <div className="flex flex-col gap-2 p-4 bg-white border border-[#E5E2D9] rounded-2xl rounded-tl-xs shadow-2xs animate-pulse max-w-lg">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-800">
              <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
              <span>Thinking and generating response...</span>
            </div>
            <div className="space-y-1.5 pt-1">
              <div className="h-2.5 bg-amber-100/70 rounded-full w-5/6" />
              <div className="h-2.5 bg-stone-100 rounded-full w-4/6" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 3. Sticky Bottom Prompt Input Bar */}
      <div className="p-4 bg-[#FAF9F5] border-t border-[#E8E5DC] shrink-0">
        <div className="max-w-3xl mx-auto w-full">
          <div className="bg-white rounded-2xl border border-[#E2DFD7] shadow-sm hover:shadow-md transition-shadow p-3">
            
            {/* Input textarea */}
            <textarea
              ref={textareaRef}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a follow up..."
              rows={2}
              className="w-full resize-none border-none outline-hidden text-stone-800 placeholder-stone-400 text-sm leading-relaxed bg-transparent"
            />

            {/* Bottom Controls */}
            <div className="flex items-center justify-between pt-2 border-t border-stone-100">
              
              {/* Mode switch */}
              <div className="flex items-center gap-1 p-0.5 bg-stone-100 rounded-xl text-xs font-medium">
                <button
                  onClick={() => setMode('chat')}
                  className={`px-2.5 py-1 rounded-lg transition-all ${
                    mode === 'chat'
                      ? 'bg-white text-stone-900 shadow-xs font-semibold'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  Chat
                </button>
                <button
                  onClick={() => setMode('cowork')}
                  className={`px-2.5 py-1 rounded-lg transition-all ${
                    mode === 'cowork'
                      ? 'bg-white text-stone-900 shadow-xs font-semibold'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  Cowork
                </button>
              </div>

              {/* Right: Model selector & Send */}
              <div className="flex items-center gap-2">
                {/* Model dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setShowModelDropdown(!showModelDropdown)}
                    className="flex items-center gap-1 text-xs text-stone-600 hover:text-stone-900 py-1 px-2 rounded-lg hover:bg-stone-100 transition-colors"
                  >
                    <span>{activeModel}</span>
                    <ChevronDown className="w-3 h-3 text-stone-400" />
                  </button>

                  {showModelDropdown && (
                    <div className="absolute right-0 bottom-full mb-1 w-44 bg-white rounded-xl shadow-lg border border-stone-200 py-1 z-30">
                      {['Sonnet 3.7 Medium', 'Gemini 3.7 Pro', 'Gemini 3.7 Flash'].map((m) => (
                        <button
                          key={m}
                          onClick={() => {
                            onSelectModel(m);
                            setShowModelDropdown(false);
                          }}
                          className="w-full text-left px-3 py-1.5 text-xs hover:bg-stone-50 flex items-center justify-between text-stone-800"
                        >
                          <span>{m}</span>
                          {activeModel === m && <Sparkles className="w-3 h-3 text-amber-600" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Mic button */}
                <button
                  onClick={() => setIsRecording(!isRecording)}
                  title={isRecording ? 'Listening...' : 'Voice Input'}
                  className={`p-1.5 rounded-xl transition-colors ${
                    isRecording ? 'bg-red-100 text-red-600 animate-pulse' : 'text-stone-500 hover:text-stone-800 hover:bg-stone-100'
                  }`}
                >
                  <Mic className="w-4 h-4" />
                </button>

                {/* Submit button */}
                <button
                  onClick={() => handleSubmit()}
                  disabled={!inputVal.trim() || isLoading}
                  className={`p-2 rounded-xl transition-all shadow-xs ${
                    inputVal.trim() && !isLoading
                      ? 'bg-stone-900 text-white hover:bg-stone-800 cursor-pointer'
                      : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                  }`}
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowUp className="w-4 h-4" />}
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>

    </div>
  );
};

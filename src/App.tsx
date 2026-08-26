import React, { useState, useEffect } from 'react';
import { Sidebar, ActiveTab, ChatSession } from './components/Sidebar';
import { ClaudeHeader } from './components/ClaudeHeader';
import { PromptHero } from './components/PromptHero';
import { ConversationView, ChatMessage } from './components/ConversationView';
import { TaskBoard } from './components/TaskBoard';
import { DocumentWorkstation } from './components/DocumentWorkstation';
import { WorkspaceHub } from './components/WorkspaceHub';
import { ExecutiveAnalytics } from './components/ExecutiveAnalytics';
import { PlansModal } from './components/PlansModal';
import { ToolWorkModal } from './components/ToolWorkModal';
import { ApiKeyModal } from './components/ApiKeyModal';
import { syncManager } from './lib/syncService';
import { INITIAL_TASKS, INITIAL_DOCUMENTS } from './data/initialData';
import { Task, BusinessDocument, ClaudePlanType, GoogleDriveFile } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('chat');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentPlan, setCurrentPlan] = useState<ClaudePlanType>('pro');
  const [plansModalOpen, setPlansModalOpen] = useState(false);
  const [toolWorkModalOpen, setToolWorkModalOpen] = useState(false);
  const [apiKeyModalOpen, setApiKeyModalOpen] = useState(false);

  // Anthropic API Key State (persisted in localStorage)
  const [anthropicApiKey, setAnthropicApiKey] = useState<string>(() => {
    return localStorage.getItem('anthropic_api_key') || '';
  });

  const handleSaveApiKey = (key: string) => {
    setAnthropicApiKey(key);
    if (key) {
      localStorage.setItem('anthropic_api_key', key);
    } else {
      localStorage.removeItem('anthropic_api_key');
    }
  };

  // Core Workspace State
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [documents, setDocuments] = useState<BusinessDocument[]>(INITIAL_DOCUMENTS);
  const [activeDocId, setActiveDocId] = useState<string>(INITIAL_DOCUMENTS[0].id);

  // Real-time Sync State
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(true);
  const [activeDevicesCount, setActiveDevicesCount] = useState(1);

  // Dedicated Chat Sessions & Messages State (ChatGPT-style multi-turn threads)
  const [chatSessions, setChatSessions] = useState<Array<ChatSession & { messages: ChatMessage[] }>>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [activeModel, setActiveModel] = useState<string>('Sonnet 3.7 Medium');
  const [isAiLoading, setIsAiLoading] = useState(false);

  // New Document Modal State
  const [showNewDocModal, setShowNewDocModal] = useState(false);
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocType, setNewDocType] = useState<BusinessDocument['docType']>('business_report');

  // Connect Real-Time Sync Manager on Mount
  useEffect(() => {
    syncManager.connect();
    const unsubStatus = syncManager.subscribeStatus((connected, count) => {
      setIsRealtimeConnected(connected);
      setActiveDevicesCount(count);
    });

    const unsubSync = syncManager.subscribe((payload) => {
      if (payload.action === 'TASK_MOVED' || payload.action === 'TASK_UPDATED') {
        const updatedTask = payload.data as Task;
        setTasks((prev) => {
          const idx = prev.findIndex((t) => t.id === updatedTask.id);
          if (idx >= 0) {
            const next = [...prev];
            next[idx] = updatedTask;
            return next;
          }
          return [updatedTask, ...prev];
        });
      } else if (payload.action === 'TASK_CREATED') {
        const newTask = payload.data as Task;
        setTasks((prev) => [newTask, ...prev.filter((t) => t.id !== newTask.id)]);
      } else if (payload.action === 'TASK_DELETED') {
        const taskId = payload.data.id;
        setTasks((prev) => prev.filter((t) => t.id !== taskId));
      } else if (payload.action === 'DOC_UPDATED' || payload.action === 'REPORT_GENERATED') {
        const updatedDoc = payload.data as BusinessDocument;
        setDocuments((prev) => {
          const idx = prev.findIndex((d) => d.id === updatedDoc.id);
          if (idx >= 0) {
            const next = [...prev];
            next[idx] = updatedDoc;
            return next;
          }
          return [updatedDoc, ...prev];
        });
      } else if (payload.action === 'DOC_CREATED') {
        const newDoc = payload.data as BusinessDocument;
        setDocuments((prev) => [newDoc, ...prev.filter((d) => d.id !== newDoc.id)]);
      } else if (payload.action === 'BATCH_SYNC' && payload.data?.tasks) {
        if (payload.data.tasks) setTasks(payload.data.tasks);
        if (payload.data.documents) setDocuments(payload.data.documents);
      }
    });

    syncManager.fetchFullState().then((state) => {
      if (state.tasks && state.tasks.length > 0) setTasks(state.tasks);
      if (state.documents && state.documents.length > 0) setDocuments(state.documents);
    });

    return () => {
      unsubStatus();
      unsubSync();
      syncManager.disconnect();
    };
  }, []);

  // Handlers for Task Actions (with Real-Time broadcast)
  const handleUpdateTask = (updatedTask: Task) => {
    setTasks((prev) => prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
    syncManager.broadcastAction('TASK_MOVED', updatedTask);
  };

  const handleCreateTask = (newTask: Task) => {
    setTasks((prev) => [newTask, ...prev]);
    syncManager.broadcastAction('TASK_CREATED', newTask);
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    syncManager.broadcastAction('TASK_DELETED', { id: taskId });
  };

  // Handlers for Document Actions
  const handleUpdateDocument = (updatedDoc: BusinessDocument) => {
    setDocuments((prev) => prev.map((d) => (d.id === updatedDoc.id ? updatedDoc : d)));
    syncManager.broadcastAction('DOC_UPDATED', updatedDoc);
  };

  const handleCreateDocument = (
    title: string,
    docType: BusinessDocument['docType'] = 'business_report',
    initialContent?: string
  ) => {
    const newDoc: BusinessDocument = {
      id: `doc-${Date.now()}`,
      title: title || 'Untitled Business Document',
      docType,
      content:
        initialContent ||
        `# ${title}\n\n## Executive Objective\nOutline strategic goals, core deliverables, and operational roadmap.\n\n## Key Deliverables\n- Market and TAM analysis\n- Unit economics & resource allocation\n- Next steps & assigned timeline`,
      author: 'Pixel Executive',
      authorEmail: 'pixel@workspace.ai',
      status: 'draft',
      tags: ['Strategy', 'New'],
      updatedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      toolsApplied: [],
    };
    setDocuments((prev) => [newDoc, ...prev]);
    setActiveDocId(newDoc.id);
    setActiveTab('documents');
    setShowNewDocModal(false);
    syncManager.broadcastAction('DOC_CREATED', newDoc);
  };

  const handleCreateTaskFromAI = (title: string, description: string) => {
    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: title.slice(0, 80) || 'AI Strategy Action Item',
      description: description || 'Generated from AI Conversation Window',
      status: 'backlog',
      priority: 'medium',
      assignee: {
        name: 'Pixel Executive',
        email: 'pixel@workspace.ai',
      },
      tags: ['AI Generated', 'Action Item'],
      updatedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    handleCreateTask(newTask);
  };

  const handleSyncToGoogleDocs = (title: string, content: string) => {
    handleCreateDocument(title, 'business_report', content);
  };

  const handleUpdateDocToolsLog = (doc: BusinessDocument, toolName: string, outputSummary: string) => {
    const updated: BusinessDocument = {
      ...doc,
      toolsApplied: [
        {
          toolName,
          timestamp: new Date().toISOString(),
          outputSummary,
        },
        ...doc.toolsApplied,
      ],
      updatedAt: new Date().toISOString(),
    };
    handleUpdateDocument(updated);
  };

  // Start a fresh chat session (returns to the clean Main AI screen)
  const handleNewChat = () => {
    setActiveSessionId(null);
    setActiveTab('chat');
  };

  // Active chat session data
  const currentSession = chatSessions.find((s) => s.id === activeSessionId);
  const currentMessages = currentSession?.messages || [];

  // Send Message Handler (ChatGPT-style: transitions to dedicated Conversation Page)
  const handleSendMessage = async (promptText: string, mode: 'chat' | 'cowork', model: string) => {
    let sessionId = activeSessionId;
    if (model) setActiveModel(model);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: promptText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mode,
    };

    // If no active session, create a new conversation thread
    if (!sessionId || !currentSession) {
      sessionId = `session-${Date.now()}`;
      const newSessionTitle = promptText.slice(0, 35) + (promptText.length > 35 ? '...' : '');
      const newSession = {
        id: sessionId,
        title: newSessionTitle,
        updatedAt: new Date().toISOString(),
        messageCount: 1,
        messages: [userMsg],
      };
      setChatSessions((prev) => [newSession, ...prev]);
      setActiveSessionId(sessionId);
    } else {
      setChatSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                updatedAt: new Date().toISOString(),
                messageCount: s.messages.length + 1,
                messages: [...s.messages, userMsg],
              }
            : s
        )
      );
    }

    setActiveTab('chat');
    setIsAiLoading(true);

    try {
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: promptText,
          modelName: model,
          mode,
          contextDocs: documents,
          anthropicKey: anthropicApiKey || undefined,
        }),
      });
      const data = await res.json();
      const aiReplyText = data.reply || 'Analysis complete.';

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'claude',
        text: aiReplyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedAction:
          mode === 'cowork'
            ? {
                type: 'create_doc',
                title: promptText.slice(0, 40) + ' Strategy Brief',
                content: aiReplyText,
              }
            : undefined,
      };

      setChatSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                updatedAt: new Date().toISOString(),
                messageCount: s.messages.length + 1,
                messages: [...s.messages, aiMsg],
              }
            : s
        )
      );
    } catch (err) {
      console.error('Chat API error:', err);
      const fallbackMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'claude',
        text: `I have processed your request for "${promptText}". You can organize this directly into the real-time Task Board or create a formatted document with one click.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setChatSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                updatedAt: new Date().toISOString(),
                messageCount: s.messages.length + 1,
                messages: [...s.messages, fallbackMsg],
              }
            : s
        )
      );
    } finally {
      setIsAiLoading(false);
    }
  };

  const activeDoc = documents.find((d) => d.id === activeDocId) || documents[0];

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#FAF9F5] text-stone-900 select-none">
      
      {/* 1. Harmonized Slide-In/Out Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        tasks={tasks}
        documents={documents}
        activeDocId={activeDocId}
        onSelectDoc={(id) => {
          setActiveDocId(id);
          setActiveTab('documents');
        }}
        onOpenNewDoc={() => setShowNewDocModal(true)}
        onOpenNewTask={() => setActiveTab('tasks')}
        isRealtimeConnected={isRealtimeConnected}
        activeDevicesCount={activeDevicesCount}
        currentPlan={currentPlan}
        onOpenUpgradeModal={() => setPlansModalOpen(true)}
        onOpenApiKeyModal={() => setApiKeyModalOpen(true)}
        hasApiKey={Boolean(anthropicApiKey)}
        chatSessions={chatSessions}
        activeSessionId={activeSessionId || undefined}
        onSelectSession={(id) => {
          setActiveSessionId(id);
          setActiveTab('chat');
        }}
        onNewChat={handleNewChat}
      />

      {/* 2. Main Content Area */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out ${sidebarOpen ? 'lg:pl-72' : 'pl-0'}`}>
        
        {/* Top Header without logo, with Anthropic API key button */}
        <ClaudeHeader
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          isSidebarOpen={sidebarOpen}
          currentPlan={currentPlan}
          onOpenPlansModal={() => setPlansModalOpen(true)}
          isRealtimeConnected={isRealtimeConnected}
          activeDevicesCount={activeDevicesCount}
          onOpenApiKeyModal={() => setApiKeyModalOpen(true)}
          hasApiKey={Boolean(anthropicApiKey)}
        />

        {/* Dynamic Body Content by Tab */}
        <main className="flex-1 overflow-y-auto flex flex-col">
          
          {/* TAB 1: Chat & Cowork */}
          {activeTab === 'chat' && (
            <>
              {/* If there is an active conversation session with messages, show dedicated ChatGPT-style Conversation Page */}
              {activeSessionId && currentSession && currentSession.messages.length > 0 ? (
                <ConversationView
                  messages={currentSession.messages}
                  isLoading={isAiLoading}
                  onSendMessage={handleSendMessage}
                  onNewChat={handleNewChat}
                  onCreateDocument={handleCreateDocument}
                  onCreateTask={handleCreateTaskFromAI}
                  onSyncToGoogleDocs={handleSyncToGoogleDocs}
                  activeModel={activeModel}
                  onSelectModel={setActiveModel}
                />
              ) : (
                /* Otherwise, show clean Main AI Screen ("Back at it, Pixel") */
                <PromptHero
                  onSendMessage={handleSendMessage}
                  isLoading={isAiLoading}
                  onOpenNewDocWithPrompt={(title, prompt) => {
                    handleCreateDocument(title, 'business_report');
                  }}
                  onOpenNewTaskWithPrompt={(title) => {
                    setActiveTab('tasks');
                  }}
                  onOpenDriveModal={() => setActiveTab('workspace')}
                  documents={documents}
                />
              )}
            </>
          )}

          {/* TAB 2: Task Management (Kanban Board) */}
          {activeTab === 'tasks' && (
            <TaskBoard
              tasks={tasks}
              onUpdateTask={handleUpdateTask}
              onCreateTask={handleCreateTask}
              onDeleteTask={handleDeleteTask}
              documents={documents}
              onOpenDoc={(id) => {
                setActiveDocId(id);
                setActiveTab('documents');
              }}
            />
          )}

          {/* TAB 3: Business Documents & Tool Work */}
          {activeTab === 'documents' && activeDoc && (
            <DocumentWorkstation
              document={activeDoc}
              onUpdateDocument={handleUpdateDocument}
              onOpenToolWork={() => setToolWorkModalOpen(true)}
              onOpenNewDoc={() => setShowNewDocModal(true)}
            />
          )}

          {/* TAB 4: Google Workspace Hub */}
          {activeTab === 'workspace' && (
            <WorkspaceHub
              documents={documents}
              tasks={tasks}
              onImportDriveFile={(file) => {
                handleCreateDocument(`Drive Import: ${file.name}`, 'business_report');
              }}
              onCreateNewDocFromWorkspace={(title, type) => {
                handleCreateDocument(title, type === 'sheet' ? 'financial_model' : type === 'slide' ? 'pitch_deck' : 'business_report');
              }}
            />
          )}

          {/* TAB 5: Executive Analytics */}
          {activeTab === 'analytics' && (
            <ExecutiveAnalytics
              tasks={tasks}
              documents={documents}
              onOpenDoc={(id) => {
                setActiveDocId(id);
                setActiveTab('documents');
              }}
            />
          )}

        </main>
      </div>

      {/* Anthropic API Key Settings Modal */}
      <ApiKeyModal
        isOpen={apiKeyModalOpen}
        onClose={() => setApiKeyModalOpen(false)}
        apiKey={anthropicApiKey}
        onSaveApiKey={handleSaveApiKey}
      />

      {/* Plans Modal (Matching screenshot 1) */}
      <PlansModal
        isOpen={plansModalOpen}
        onClose={() => setPlansModalOpen(false)}
        currentPlan={currentPlan}
        onSelectPlan={(plan) => setCurrentPlan(plan)}
      />

      {/* Tool Work Modal on active document */}
      {activeDoc && (
        <ToolWorkModal
          isOpen={toolWorkModalOpen}
          onClose={() => setToolWorkModalOpen(false)}
          document={activeDoc}
          onUpdateDocToolsLog={handleUpdateDocToolsLog}
          onCreateTaskFromAI={handleCreateTask}
        />
      )}

      {/* New Document Modal */}
      {showNewDocModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-stone-200">
            <h3 className="text-lg font-serif-claude text-stone-900 font-bold mb-4">
              Create New Business Document
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Document Title</label>
                <input
                  type="text"
                  value={newDocTitle}
                  onChange={(e) => setNewDocTitle(e.target.value)}
                  placeholder="e.g. Q4 Growth & Enterprise Expansion"
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs text-stone-900 focus:outline-hidden focus:border-stone-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Document Type</label>
                <select
                  value={newDocType}
                  onChange={(e) => setNewDocType(e.target.value as any)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs text-stone-800 bg-white"
                >
                  <option value="business_report">Business Report & Analysis</option>
                  <option value="strategy_doc">Executive Strategy Memo</option>
                  <option value="financial_model">Financial Runway & Unit Economics</option>
                  <option value="pitch_deck">Executive Board Deck Outline</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
                <button
                  onClick={() => setShowNewDocModal(false)}
                  className="px-4 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleCreateDocument(newDocTitle, newDocType)}
                  className="px-5 py-2 text-xs font-semibold bg-stone-900 text-white hover:bg-stone-800 rounded-xl shadow-xs"
                >
                  Create Document
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

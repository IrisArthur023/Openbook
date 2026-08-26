import React from 'react';
import {
  MessageSquare,
  Kanban,
  FileText,
  Cloud,
  TrendingUp,
  Plus,
  Key,
  ChevronRight,
  PanelLeftClose,
  MessageSquarePlus,
  Sparkles
} from 'lucide-react';
import { BusinessDocument, Task, ClaudePlanType } from '../types';

export type ActiveTab = 'chat' | 'tasks' | 'documents' | 'workspace' | 'analytics';

export interface ChatSession {
  id: string;
  title: string;
  updatedAt: string;
  messageCount: number;
}

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  tasks: Task[];
  documents: BusinessDocument[];
  activeDocId?: string;
  onSelectDoc: (docId: string) => void;
  onOpenNewDoc: () => void;
  onOpenNewTask: () => void;
  isRealtimeConnected: boolean;
  activeDevicesCount: number;
  currentPlan: ClaudePlanType;
  onOpenUpgradeModal: () => void;
  onOpenApiKeyModal: () => void;
  hasApiKey: boolean;
  chatSessions?: ChatSession[];
  activeSessionId?: string;
  onSelectSession?: (sessionId: string) => void;
  onNewChat: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onToggle,
  activeTab,
  onSelectTab,
  tasks,
  documents,
  activeDocId,
  onSelectDoc,
  onOpenNewDoc,
  onOpenNewTask,
  isRealtimeConnected,
  activeDevicesCount,
  currentPlan,
  onOpenUpgradeModal,
  onOpenApiKeyModal,
  hasApiKey,
  chatSessions = [],
  activeSessionId,
  onSelectSession,
  onNewChat,
}) => {
  const activeTasksCount = tasks.filter(t => t.status !== 'done').length;

  return (
    <>
      {/* Mobile Backdrop overlay */}
      {isOpen && (
        <div
          onClick={onToggle}
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-xs lg:hidden transition-opacity duration-300"
          aria-hidden="true"
        />
      )}

      <aside
        id="main-sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex flex-col bg-[#FAF9F5] text-stone-800 border-r border-[#E8E5DC] transition-transform duration-300 ease-in-out select-none shadow-sm lg:shadow-none w-72 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Header without logo */}
        <div className="h-14 flex items-center justify-between px-4 border-b border-[#E8E5DC] bg-[#FAF9F5]">
          <div
            onClick={onNewChat}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <span className="font-serif-claude text-base text-stone-900 font-semibold tracking-tight">
              Workspace AI
            </span>
          </div>

          {/* Slide-out / Collapse Button */}
          <button
            id="btn-close-sidebar"
            onClick={onToggle}
            title="Slide Out Sidebar"
            className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-[#EFECE3] rounded-lg transition-colors cursor-pointer"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>

        {/* Action Buttons: New Chat & Add Task */}
        <div className="p-3 grid grid-cols-2 gap-2 border-b border-[#E8E5DC] bg-[#F7F5EE]/50">
          <button
            id="sidebar-btn-new-chat"
            onClick={onNewChat}
            className="flex items-center justify-center gap-1.5 py-2 px-3 bg-white hover:bg-stone-50 text-stone-900 rounded-xl text-xs font-semibold border border-[#E2DFD7] shadow-2xs transition-all cursor-pointer hover:border-stone-400"
          >
            <MessageSquarePlus className="w-3.5 h-3.5 text-amber-600" />
            <span>New Chat</span>
          </button>
          <button
            id="sidebar-btn-new-task"
            onClick={onOpenNewTask}
            className="flex items-center justify-center gap-1.5 py-2 px-3 bg-white hover:bg-stone-50 text-stone-900 rounded-xl text-xs font-semibold border border-[#E2DFD7] shadow-2xs transition-all cursor-pointer hover:border-stone-400"
          >
            <Plus className="w-3.5 h-3.5 text-blue-600" />
            <span>Add Task</span>
          </button>
        </div>

        {/* Main Navigation Items */}
        <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
          
          {/* Chat & Cowork */}
          <button
            id="nav-tab-chat"
            onClick={() => onSelectTab('chat')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
              activeTab === 'chat'
                ? 'bg-white text-stone-900 font-semibold shadow-2xs border border-[#E2DFD7]'
                : 'text-stone-600 hover:text-stone-900 hover:bg-[#F2EFE8]'
            }`}
          >
            <MessageSquare className={`w-4 h-4 shrink-0 ${activeTab === 'chat' ? 'text-amber-600' : 'text-stone-400'}`} />
            <span className="flex-1 text-left">Chat & Cowork</span>
          </button>

          {/* Task Board */}
          <button
            id="nav-tab-tasks"
            onClick={() => onSelectTab('tasks')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
              activeTab === 'tasks'
                ? 'bg-white text-stone-900 font-semibold shadow-2xs border border-[#E2DFD7]'
                : 'text-stone-600 hover:text-stone-900 hover:bg-[#F2EFE8]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Kanban className={`w-4 h-4 shrink-0 ${activeTab === 'tasks' ? 'text-blue-600' : 'text-stone-400'}`} />
              <span>Task Management</span>
            </div>
            {activeTasksCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] font-bold bg-blue-100 text-blue-800 rounded-full">
                {activeTasksCount}
              </span>
            )}
          </button>

          {/* Documents & Reports */}
          <button
            id="nav-tab-documents"
            onClick={() => onSelectTab('documents')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
              activeTab === 'documents'
                ? 'bg-white text-stone-900 font-semibold shadow-2xs border border-[#E2DFD7]'
                : 'text-stone-600 hover:text-stone-900 hover:bg-[#F2EFE8]'
            }`}
          >
            <div className="flex items-center gap-3">
              <FileText className={`w-4 h-4 shrink-0 ${activeTab === 'documents' ? 'text-amber-600' : 'text-stone-400'}`} />
              <span>Docs & Tool Work</span>
            </div>
            <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-amber-100 text-amber-800 rounded-full flex items-center gap-0.5">
              AI Tools
            </span>
          </button>

          {/* Google Workspace */}
          <button
            id="nav-tab-workspace"
            onClick={() => onSelectTab('workspace')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
              activeTab === 'workspace'
                ? 'bg-white text-stone-900 font-semibold shadow-2xs border border-[#E2DFD7]'
                : 'text-stone-600 hover:text-stone-900 hover:bg-[#F2EFE8]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Cloud className={`w-4 h-4 shrink-0 ${activeTab === 'workspace' ? 'text-emerald-600' : 'text-stone-400'}`} />
              <span>Google Workspace</span>
            </div>
            <span className="text-[10px] text-stone-400 font-mono">Drive·Gmail</span>
          </button>

          {/* Analytics */}
          <button
            id="nav-tab-analytics"
            onClick={() => onSelectTab('analytics')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
              activeTab === 'analytics'
                ? 'bg-white text-stone-900 font-semibold shadow-2xs border border-[#E2DFD7]'
                : 'text-stone-600 hover:text-stone-900 hover:bg-[#F2EFE8]'
            }`}
          >
            <TrendingUp className={`w-4 h-4 shrink-0 ${activeTab === 'analytics' ? 'text-purple-600' : 'text-stone-400'}`} />
            <span>Executive Analytics</span>
          </button>

          {/* Anthropic API Key Setting Button */}
          <button
            onClick={onOpenApiKeyModal}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-stone-600 hover:text-stone-900 hover:bg-[#F2EFE8] transition-all"
          >
            <div className="flex items-center gap-3">
              <Key className="w-4 h-4 text-amber-700 shrink-0" />
              <span>Anthropic API Key</span>
            </div>
            <span className={`w-2 h-2 rounded-full ${hasApiKey ? 'bg-emerald-500' : 'bg-amber-400'}`} />
          </button>

          {/* Recent Conversations (ChatGPT style history) */}
          {chatSessions.length > 0 && (
            <div className="pt-4 pb-1">
              <div className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-500">
                Recent Chats
              </div>
              <div className="space-y-0.5">
                {chatSessions.map((session) => (
                  <button
                    key={session.id}
                    onClick={() => {
                      if (onSelectSession) onSelectSession(session.id);
                      onSelectTab('chat');
                    }}
                    className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs text-left transition-all ${
                      activeSessionId === session.id && activeTab === 'chat'
                        ? 'bg-white text-stone-900 font-semibold shadow-2xs border border-[#E2DFD7]'
                        : 'text-stone-600 hover:text-stone-900 hover:bg-[#F2EFE8]'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                    <span className="truncate flex-1">{session.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Active Artifacts Section */}
          <div className="pt-4 pb-2">
            <div className="flex items-center justify-between px-3 mb-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                Active Artifacts
              </span>
              <button
                onClick={onOpenNewDoc}
                title="Create New Business Document"
                className="text-stone-400 hover:text-stone-800 p-1 hover:bg-[#EFECE3] rounded-md transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-0.5">
              {documents.map((doc) => {
                const isActive = activeTab === 'documents' && activeDocId === doc.id;
                return (
                  <button
                    key={doc.id}
                    onClick={() => {
                      onSelectDoc(doc.id);
                      onSelectTab('documents');
                    }}
                    className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs text-left transition-all group ${
                      isActive
                        ? 'bg-white text-amber-800 font-semibold shadow-2xs border border-[#E2DFD7]'
                        : 'text-stone-600 hover:text-stone-900 hover:bg-[#F2EFE8]'
                    }`}
                  >
                    <FileText className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-amber-600' : 'text-stone-400 group-hover:text-stone-600'}`} />
                    <span className="truncate flex-1">{doc.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Plan Card in Sidebar */}
        <div className="p-3 mx-2.5 mb-2 bg-white rounded-2xl border border-[#E8E5DC] shadow-2xs text-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="font-bold text-stone-800 uppercase text-[10px] tracking-wider">
              {currentPlan.toUpperCase()} PLAN
            </span>
            <button
              onClick={onOpenUpgradeModal}
              className="text-amber-700 hover:underline text-[11px] font-semibold"
            >
              {currentPlan === 'free' ? 'Upgrade' : 'Manage'}
            </button>
          </div>
          <p className="text-[11px] text-stone-500 leading-relaxed mb-2">
            Real-time multi-device sync and Workspace tools.
          </p>
          <div className="w-full bg-stone-100 h-1.5 rounded-full overflow-hidden">
            <div className="bg-amber-600 h-full rounded-full" style={{ width: currentPlan === 'free' ? '65%' : '18%' }} />
          </div>
        </div>

        {/* Profile Footer without auth friction */}
        <div className="p-3 border-t border-[#E8E5DC] bg-[#FAF9F5] flex items-center justify-between">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-7 h-7 rounded-full bg-stone-200 border border-stone-300 flex items-center justify-center text-xs font-bold text-stone-700">
              P
            </div>
            <div className="flex flex-col truncate">
              <span className="text-xs font-semibold text-stone-800 truncate">Pixel Workspace</span>
              <span className="text-[10px] text-stone-500 truncate">Executive Mode</span>
            </div>
          </div>

          <button
            onClick={onOpenUpgradeModal}
            title="Account Plan"
            className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-[#EFECE3] transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </aside>
    </>
  );
};

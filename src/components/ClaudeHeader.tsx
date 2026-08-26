import React from 'react';
import { PanelLeft, Key, Sparkles, User } from 'lucide-react';
import { ClaudePlanType } from '../types';

interface ClaudeHeaderProps {
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
  currentPlan: ClaudePlanType;
  onOpenPlansModal: () => void;
  isRealtimeConnected: boolean;
  activeDevicesCount: number;
  onOpenApiKeyModal: () => void;
  hasApiKey: boolean;
}

export const ClaudeHeader: React.FC<ClaudeHeaderProps> = ({
  onToggleSidebar,
  isSidebarOpen,
  currentPlan,
  onOpenPlansModal,
  isRealtimeConnected,
  activeDevicesCount,
  onOpenApiKeyModal,
  hasApiKey,
}) => {
  return (
    <header className="h-14 bg-[#FAF9F5]/90 backdrop-blur-md border-b border-[#E8E5DC] px-4 flex items-center justify-between sticky top-0 z-30 select-none">
      {/* Left: Sidebar Toggle */}
      <div className="flex items-center gap-3">
        <button
          id="btn-toggle-sidebar"
          onClick={onToggleSidebar}
          className="flex items-center gap-2 p-2 text-stone-600 hover:text-stone-900 rounded-xl hover:bg-stone-200/60 transition-all cursor-pointer"
          title={isSidebarOpen ? 'Slide out sidebar' : 'Slide in sidebar'}
        >
          <PanelLeft className="w-5 h-5 text-stone-700" />
        </button>

        {/* Real-time sync badge */}
        <div 
          className="hidden md:flex items-center gap-2 px-2.5 py-1 bg-white rounded-full border border-stone-200 text-xs shadow-2xs"
          title={isRealtimeConnected ? `Real-time synchronization connected across ${activeDevicesCount} devices/tabs` : 'Connecting sync engine...'}
        >
          <span className={`w-2 h-2 rounded-full ${isRealtimeConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
          <span className="text-stone-600 font-medium text-[11px]">
            {isRealtimeConnected ? `${activeDevicesCount} ${activeDevicesCount === 1 ? 'Device' : 'Devices'} in Sync` : 'Reconnecting...'}
          </span>
        </div>
      </div>

      {/* Center: Plan Indicator (matching screenshot 1: Free plan · Upgrade) */}
      <div className="flex items-center gap-2">
        <button
          id="btn-header-plan-upgrade"
          onClick={onOpenPlansModal}
          className="flex items-center gap-1.5 px-3.5 py-1 bg-white hover:bg-stone-50 rounded-full border border-stone-200 text-xs text-stone-700 shadow-2xs transition-all cursor-pointer hover:border-stone-300"
        >
          <span className="capitalize font-medium">{currentPlan} plan</span>
          <span className="text-stone-400">•</span>
          <span className="text-amber-700 font-semibold hover:underline">
            {currentPlan === 'free' ? 'Upgrade' : 'Manage'}
          </span>
        </button>
      </div>

      {/* Right: Anthropic API Key & Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Space for Anthropic API Key */}
        <button
          id="btn-header-api-key"
          onClick={onOpenApiKeyModal}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer shadow-2xs ${
            hasApiKey
              ? 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
              : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'
          }`}
          title="Configure Anthropic API Key"
        >
          <Key className={`w-3.5 h-3.5 ${hasApiKey ? 'text-amber-700' : 'text-stone-500'}`} />
          <span className="hidden sm:inline">Anthropic API Key</span>
          <span className={`w-2 h-2 rounded-full ${hasApiKey ? 'bg-emerald-500' : 'bg-amber-400'}`} />
        </button>

        {/* User / Ghost Avatar icon matching screenshot */}
        <div 
          onClick={onOpenPlansModal}
          className="w-8 h-8 rounded-full bg-stone-200/80 border border-stone-300 flex items-center justify-center text-stone-600 hover:bg-stone-300 transition-colors cursor-pointer"
          title="Account Settings & Plans"
        >
          <User className="w-4 h-4" />
        </div>
      </div>
    </header>
  );
};

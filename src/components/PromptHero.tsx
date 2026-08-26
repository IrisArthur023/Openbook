import React, { useState } from 'react';
import {
  Mic,
  AudioLines,
  ArrowUp,
  FileEdit,
  GraduationCap,
  Code2,
  Coffee,
  HardDrive,
  Sparkles,
  Plus,
  ChevronDown,
  Loader2
} from 'lucide-react';
import { BusinessDocument } from '../types';

interface PromptHeroProps {
  onSendMessage: (text: string, mode: 'chat' | 'cowork', model: string) => void;
  isLoading: boolean;
  onOpenNewDocWithPrompt: (initialTitle: string, initialPrompt: string) => void;
  onOpenNewTaskWithPrompt: (taskTitle: string) => void;
  onOpenDriveModal: () => void;
  documents: BusinessDocument[];
}

export const PromptHero: React.FC<PromptHeroProps> = ({
  onSendMessage,
  isLoading,
  onOpenNewDocWithPrompt,
  onOpenNewTaskWithPrompt,
  onOpenDriveModal,
  documents,
}) => {
  const [promptInput, setPromptInput] = useState('');
  const [mode, setMode] = useState<'chat' | 'cowork'>('cowork');
  const [selectedModel, setSelectedModel] = useState<'Sonnet 3.7 Medium' | 'Gemini 3.7 Pro' | 'Gemini 3.7 Flash'>('Sonnet 3.7 Medium');
  const [showModelDropdown, setShowModelDropdown] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!promptInput.trim() || isLoading) return;
    onSendMessage(promptInput, mode, selectedModel);
    setPromptInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleChipClick = (chipType: string) => {
    switch (chipType) {
      case 'write':
        onSendMessage(
          'Draft an executive business strategy memo outlining market expansion, competitive positioning, and financial unit economics.',
          'cowork',
          selectedModel
        );
        break;
      case 'learn':
        onSendMessage(
          'Analyze SaaS financial metrics and runway models for a high-growth B2B enterprise company.',
          'cowork',
          selectedModel
        );
        break;
      case 'code':
        onSendMessage(
          'Generate an automated script to synchronize tasks from our workspace directly into Google Calendar and Google Sheets.',
          'chat',
          selectedModel
        );
        break;
      case 'life':
        onSendMessage(
          'Organize my executive schedule for tomorrow with time-blocked focus blocks and meeting agendas.',
          'chat',
          selectedModel
        );
        break;
      case 'drive':
        onOpenDriveModal();
        break;
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col items-center justify-center pt-16 pb-12 px-4 animate-fade-in select-none">
      
      {/* Signature Greeting without logo */}
      <div className="flex items-center gap-3 mb-8">
        <h1 className="text-3xl sm:text-4xl font-serif-claude text-stone-900 font-normal tracking-tight">
          Back at it, Pixel
        </h1>
      </div>

      {/* Main Prompt Box (matching Screenshot design) */}
      <div className="w-full relative bg-white rounded-3xl border border-[#E2DFD7] shadow-sm hover:shadow-md transition-shadow p-4">
        
        {/* Top prompt input area */}
        <textarea
          id="claude-prompt-textarea"
          value={promptInput}
          onChange={(e) => setPromptInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="How can I help you today?"
          rows={3}
          className="w-full resize-none border-none outline-hidden text-stone-800 placeholder-stone-400 text-base leading-relaxed bg-transparent"
        />

        {/* Bottom controls row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-stone-100">
          
          {/* Mode Switcher: "+ Chat" vs "Cowork" */}
          <div className="flex items-center gap-1 p-1 bg-stone-100/90 rounded-xl text-xs font-medium">
            <button
              onClick={() => setMode('chat')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all ${
                mode === 'chat'
                  ? 'bg-white text-stone-900 shadow-xs font-semibold'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              <Plus className="w-3 h-3" />
              <span>Chat</span>
            </button>
            <button
              onClick={() => setMode('cowork')}
              className={`px-3 py-1 rounded-lg transition-all ${
                mode === 'cowork'
                  ? 'bg-white text-stone-900 shadow-xs font-semibold'
                  : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              Cowork
            </button>
          </div>

          {/* Model Selector & Audio / Send Buttons */}
          <div className="flex items-center gap-2">
            {/* Model Dropdown */}
            <div className="relative">
              <button
                id="btn-model-selector"
                onClick={() => setShowModelDropdown(!showModelDropdown)}
                className="flex items-center gap-1 text-xs text-stone-600 hover:text-stone-900 py-1 px-2 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
              >
                <span>{selectedModel}</span>
                <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
              </button>

              {showModelDropdown && (
                <div className="absolute right-0 bottom-full mb-1 w-48 bg-white rounded-xl shadow-lg border border-stone-200 py-1 z-20">
                  <button
                    onClick={() => {
                      setSelectedModel('Sonnet 3.7 Medium');
                      setShowModelDropdown(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-stone-50 flex items-center justify-between text-stone-800 font-medium"
                  >
                    <span>Sonnet 3.7 Medium</span>
                    {selectedModel === 'Sonnet 3.7 Medium' && <Sparkles className="w-3 h-3 text-amber-600" />}
                  </button>
                  <button
                    onClick={() => {
                      setSelectedModel('Gemini 3.7 Pro');
                      setShowModelDropdown(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-stone-50 flex items-center justify-between text-stone-800"
                  >
                    <span>Gemini 3.7 Pro</span>
                    {selectedModel === 'Gemini 3.7 Pro' && <Sparkles className="w-3 h-3 text-amber-600" />}
                  </button>
                  <button
                    onClick={() => {
                      setSelectedModel('Gemini 3.7 Flash');
                      setShowModelDropdown(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-stone-50 flex items-center justify-between text-stone-800"
                  >
                    <span>Gemini 3.7 Flash</span>
                    {selectedModel === 'Gemini 3.7 Flash' && <Sparkles className="w-3 h-3 text-amber-600" />}
                  </button>
                </div>
              )}
            </div>

            {/* Mic Button */}
            <button
              onClick={() => setIsRecording(!isRecording)}
              title={isRecording ? 'Listening...' : 'Voice Input'}
              className={`p-2 rounded-xl transition-colors ${
                isRecording ? 'bg-red-100 text-red-600 animate-pulse' : 'text-stone-500 hover:text-stone-800 hover:bg-stone-100'
              }`}
            >
              <Mic className="w-4 h-4" />
            </button>

            {/* Audio Waveform */}
            <button
              title="Live Voice Mode"
              className="p-2 text-stone-500 hover:text-stone-800 hover:bg-stone-100 rounded-xl transition-colors"
            >
              <AudioLines className="w-4 h-4" />
            </button>

            {/* Submit Button */}
            <button
              id="btn-submit-prompt"
              onClick={() => handleSubmit()}
              disabled={!promptInput.trim() || isLoading}
              className={`p-2 rounded-xl transition-all shadow-xs ${
                promptInput.trim() && !isLoading
                  ? 'bg-stone-900 text-white hover:bg-stone-800 cursor-pointer'
                  : 'bg-stone-200 text-stone-400 cursor-not-allowed'
              }`}
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowUp className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Quick Action Chips (matching Screenshot: Write, Learn, Code, Life stuff, From Drive) */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5">
        <button
          onClick={() => handleChipClick('write')}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white hover:bg-stone-50 rounded-full border border-stone-200 text-xs font-medium text-stone-700 shadow-2xs transition-all cursor-pointer hover:border-stone-300"
        >
          <FileEdit className="w-3.5 h-3.5 text-amber-600" />
          <span>Write</span>
        </button>

        <button
          onClick={() => handleChipClick('learn')}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white hover:bg-stone-50 rounded-full border border-stone-200 text-xs font-medium text-stone-700 shadow-2xs transition-all cursor-pointer hover:border-stone-300"
        >
          <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
          <span>Learn</span>
        </button>

        <button
          onClick={() => handleChipClick('code')}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white hover:bg-stone-50 rounded-full border border-stone-200 text-xs font-medium text-stone-700 shadow-2xs transition-all cursor-pointer hover:border-stone-300"
        >
          <Code2 className="w-3.5 h-3.5 text-purple-600" />
          <span>Code</span>
        </button>

        <button
          onClick={() => handleChipClick('life')}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white hover:bg-stone-50 rounded-full border border-stone-200 text-xs font-medium text-stone-700 shadow-2xs transition-all cursor-pointer hover:border-stone-300"
        >
          <Coffee className="w-3.5 h-3.5 text-emerald-600" />
          <span>Life stuff</span>
        </button>

        <button
          onClick={() => handleChipClick('drive')}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white hover:bg-stone-50 rounded-full border border-stone-200 text-xs font-medium text-stone-700 shadow-2xs transition-all cursor-pointer hover:border-stone-300"
        >
          <HardDrive className="w-3.5 h-3.5 text-emerald-600" />
          <span>From Drive</span>
        </button>
      </div>

    </div>
  );
};

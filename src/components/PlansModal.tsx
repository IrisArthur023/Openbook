import React, { useState } from 'react';
import { X, Check } from 'lucide-react';
import { ClaudePlanType } from '../types';

interface PlansModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPlan: ClaudePlanType;
  onSelectPlan: (plan: ClaudePlanType) => void;
}

export const PlansModal: React.FC<PlansModalProps> = ({
  isOpen,
  onClose,
  currentPlan,
  onSelectPlan,
}) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [planCategory, setPlanCategory] = useState<'individual' | 'team'>('individual');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div 
        id="plans-modal-dialog"
        className="relative w-full max-w-5xl bg-[#FAF9F5] rounded-2xl shadow-2xl border border-[#E5E2D9] overflow-hidden max-h-[92vh] flex flex-col"
      >
        {/* Close Button */}
        <button
          id="btn-close-plans-modal"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-stone-500 hover:text-stone-900 rounded-full hover:bg-stone-200/60 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="pt-10 pb-6 text-center px-6">
          <h2 className="text-3xl sm:text-4xl font-serif-claude text-stone-900 font-normal tracking-tight">
            Plans that grow with you
          </h2>

          {/* Category Toggle */}
          <div className="inline-flex mt-6 p-1 bg-[#EBE8DF] rounded-xl text-sm font-medium text-stone-700">
            <button
              onClick={() => setPlanCategory('individual')}
              className={`px-5 py-1.5 rounded-lg transition-all ${
                planCategory === 'individual'
                  ? 'bg-white text-stone-900 shadow-xs font-semibold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Individual
            </button>
            <button
              onClick={() => setPlanCategory('team')}
              className={`px-5 py-1.5 rounded-lg transition-all ${
                planCategory === 'team'
                  ? 'bg-white text-stone-900 shadow-xs font-semibold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Team and Enterprise
            </button>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="px-6 pb-8 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-4xl mx-auto">
            
            {/* Free Plan */}
            <div className={`flex flex-col bg-white rounded-2xl border ${currentPlan === 'free' ? 'border-amber-700 ring-2 ring-amber-600/20' : 'border-stone-200'} p-6 shadow-xs relative`}>
              <div className="mb-4">
                <svg className="w-7 h-7 text-stone-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="12" cy="7" r="3" />
                  <circle cx="8" cy="15" r="2" />
                  <circle cx="16" cy="15" r="2" />
                  <line x1="12" y1="10" x2="12" y2="19" />
                  <line x1="8" y1="13" x2="12" y2="15" />
                  <line x1="16" y1="13" x2="12" y2="15" />
                </svg>
              </div>

              <h3 className="text-xl font-bold text-stone-900">Free</h3>
              <p className="text-xs text-stone-500 mt-0.5">Meet Claude</p>

              <div className="mt-4 mb-6">
                <span className="text-3xl font-bold text-stone-900">$0</span>
              </div>

              <button
                id="btn-select-plan-free"
                onClick={() => {
                  onSelectPlan('free');
                  onClose();
                }}
                className={`w-full py-2.5 px-4 rounded-xl text-sm font-medium transition-all ${
                  currentPlan === 'free'
                    ? 'bg-stone-100 text-stone-700 border border-stone-300'
                    : 'bg-white hover:bg-stone-50 text-stone-900 border border-stone-300'
                }`}
              >
                {currentPlan === 'free' ? 'Current Plan' : 'Use Claude for free'}
              </button>

              <div className="mt-6 pt-5 border-t border-stone-100 space-y-2.5 text-xs text-stone-600 flex-1">
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
                  <span>Chat on web, iOS, Android, and desktop</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
                  <span>Generate code and visualize data</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
                  <span>Connect Slack and Google Workspace</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
                  <span>Extended thinking for complex work</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
                  <span>Built-in web search & real-time sync</span>
                </div>
              </div>
            </div>

            {/* Pro Plan */}
            <div className={`flex flex-col bg-white rounded-2xl border ${currentPlan === 'pro' ? 'border-amber-700 ring-2 ring-amber-600/30' : 'border-stone-300 shadow-sm'} p-6 relative`}>
              <div className="flex items-center justify-between mb-4">
                <svg className="w-7 h-7 text-stone-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="12" cy="5" r="2.5" />
                  <circle cx="6" cy="12" r="2" />
                  <circle cx="18" cy="12" r="2" />
                  <circle cx="8" cy="18" r="2" />
                  <circle cx="16" cy="18" r="2" />
                  <line x1="12" y1="7.5" x2="12" y2="20" />
                  <line x1="6" y1="12" x2="12" y2="14" />
                  <line x1="18" y1="12" x2="12" y2="14" />
                  <line x1="8" y1="18" x2="12" y2="16" />
                  <line x1="16" y1="18" x2="12" y2="16" />
                </svg>

                {/* Billing switcher pill */}
                <div className="flex items-center bg-stone-100 rounded-full p-0.5 text-[11px]">
                  <button
                    onClick={() => setBillingCycle('monthly')}
                    className={`px-2 py-0.5 rounded-full transition-all ${
                      billingCycle === 'monthly' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    onClick={() => setBillingCycle('yearly')}
                    className={`px-2 py-0.5 rounded-full transition-all ${
                      billingCycle === 'yearly' ? 'bg-white text-stone-900 shadow-xs font-semibold' : 'text-stone-500'
                    }`}
                  >
                    Yearly <span className="text-blue-600">· Save 17%</span>
                  </button>
                </div>
              </div>

              <h3 className="text-xl font-bold text-stone-900">Pro</h3>
              <p className="text-xs text-stone-500 mt-0.5">Research, code, and organize</p>

              <div className="mt-4 mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-stone-900">
                    {billingCycle === 'yearly' ? '$17' : '$20'}
                  </span>
                  <span className="text-xs text-stone-500">USD / month</span>
                </div>
                <p className="text-[11px] text-stone-400 mt-0.5">
                  {billingCycle === 'yearly' ? '$200 billed annually' : 'Billed monthly'}
                </p>
              </div>

              <button
                id="btn-select-plan-pro"
                onClick={() => {
                  onSelectPlan('pro');
                  onClose();
                }}
                className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold bg-stone-900 hover:bg-stone-800 text-white transition-all shadow-xs"
              >
                {currentPlan === 'pro' ? 'Current Plan' : 'Get Pro plan'}
              </button>

              <div className="mt-6 pt-5 border-t border-stone-100 space-y-2 text-xs text-stone-600 flex-1">
                <p className="text-[11px] font-semibold text-stone-800 mb-2">Everything in Free and:</p>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-stone-700 shrink-0 mt-0.5" />
                  <span>Claude Code directly in your codebase</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-stone-700 shrink-0 mt-0.5" />
                  <span>Power through tasks with Cowork</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-stone-700 shrink-0 mt-0.5" />
                  <span>Build and prototype with Claude Design</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-stone-700 shrink-0 mt-0.5" />
                  <span>Higher usage limits & real-time sync across devices</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-stone-700 shrink-0 mt-0.5" />
                  <span>Access to more Claude models</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-stone-700 shrink-0 mt-0.5" />
                  <span>Memory that carries across conversations</span>
                </div>
              </div>
            </div>

            {/* Max Plan */}
            <div className={`flex flex-col bg-white rounded-2xl border ${currentPlan === 'max' ? 'border-amber-700 ring-2 ring-amber-600/30' : 'border-stone-200'} p-6 relative`}>
              <div className="mb-4">
                <svg className="w-7 h-7 text-stone-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="12" cy="4" r="2" />
                  <circle cx="6" cy="9" r="2" />
                  <circle cx="18" cy="9" r="2" />
                  <circle cx="5" cy="16" r="2" />
                  <circle cx="19" cy="16" r="2" />
                  <circle cx="12" cy="20" r="2" />
                  <line x1="12" y1="6" x2="12" y2="18" />
                  <line x1="6" y1="9" x2="12" y2="12" />
                  <line x1="18" y1="9" x2="12" y2="12" />
                  <line x1="5" y1="16" x2="12" y2="14" />
                  <line x1="19" y1="16" x2="12" y2="14" />
                </svg>
              </div>

              <h3 className="text-xl font-bold text-stone-900">Max</h3>
              <p className="text-xs text-stone-500 mt-0.5">Higher limits, priority access</p>

              <div className="mt-4 mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-xs font-normal text-stone-600">From</span>
                  <span className="text-3xl font-bold text-stone-900">$100</span>
                  <span className="text-xs text-stone-500">USD / month</span>
                </div>
                <p className="text-[11px] text-stone-400 mt-0.5">Billed monthly</p>
              </div>

              <button
                id="btn-select-plan-max"
                onClick={() => {
                  onSelectPlan('max');
                  onClose();
                }}
                className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold bg-stone-900 hover:bg-stone-800 text-white transition-all shadow-xs"
              >
                {currentPlan === 'max' ? 'Current Plan' : 'Get Max plan'}
              </button>
              <p className="text-center text-[10px] text-stone-400 mt-1">No commitment · Cancel anytime</p>

              <div className="mt-5 pt-5 border-t border-stone-100 space-y-2 text-xs text-stone-600 flex-1">
                <p className="text-[11px] font-semibold text-stone-800 mb-2">Everything in Pro, plus:</p>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-stone-700 shrink-0 mt-0.5" />
                  <span>Up to 20x more usage than Pro*</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-stone-700 shrink-0 mt-0.5" />
                  <span>Recommended for Claude Code & Cowork</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-stone-700 shrink-0 mt-0.5" />
                  <span>Early access to advanced Claude features</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-stone-700 shrink-0 mt-0.5" />
                  <span>Higher output limits for all tasks</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-stone-700 shrink-0 mt-0.5" />
                  <span>Priority access at high traffic times</span>
                </div>
              </div>
            </div>

          </div>

          <p className="text-center text-[11px] text-stone-400 mt-6">
            *<span className="underline cursor-pointer">Usage limits apply</span>. Prices and plans are subject to change at Anthropic's discretion.
          </p>
        </div>
      </div>
    </div>
  );
};

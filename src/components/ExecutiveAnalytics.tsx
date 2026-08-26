import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { TrendingUp, DollarSign, Users, Activity, Sparkles, ArrowUpRight } from 'lucide-react';
import { Task, BusinessDocument } from '../types';

interface ExecutiveAnalyticsProps {
  tasks: Task[];
  documents: BusinessDocument[];
  onOpenDoc: (docId: string) => void;
}

const REVENUE_DATA = [
  { month: 'Jan', arr: 8.2, target: 8.0, opex: 2.1 },
  { month: 'Feb', arr: 8.9, target: 8.5, opex: 2.2 },
  { month: 'Mar', arr: 9.6, target: 9.1, opex: 2.3 },
  { month: 'Apr', arr: 10.4, target: 9.8, opex: 2.4 },
  { month: 'May', arr: 11.2, target: 10.5, opex: 2.5 },
  { month: 'Jun', arr: 12.1, target: 11.2, opex: 2.6 },
  { month: 'Jul', arr: 12.8, target: 11.9, opex: 2.7 },
  { month: 'Aug (Est)', arr: 13.6, target: 12.4, opex: 2.8 },
];

const OPEX_ALLOCATION = [
  { name: 'Engineering & R&D', value: 48.5, color: '#D97706' },
  { name: 'Sales & Marketing', value: 32.3, color: '#2563EB' },
  { name: 'G&A Operations', value: 12.4, color: '#10B981' },
  { name: 'Customer Success', value: 6.8, color: '#8B5CF6' },
];

export const ExecutiveAnalytics: React.FC<ExecutiveAnalyticsProps> = ({
  tasks,
  documents,
  onOpenDoc,
}) => {
  const completedTasks = tasks.filter(t => t.status === 'done').length;
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;
  const urgentTasks = tasks.filter(t => t.priority === 'urgent').length;

  return (
    <div className="flex-1 flex flex-col p-4 sm:p-6 max-w-6xl mx-auto w-full animate-fade-in">
      
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl sm:text-3xl font-serif-claude text-stone-900 font-normal">
          Executive Analytics & Financial Runway
        </h2>
        <p className="text-xs sm:text-sm text-stone-500 mt-1">
          High-fidelity business metrics, revenue trajectories, operational velocity, and cohort retention.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-2xl border border-[#E5E2D9] shadow-2xs">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Annual Recurring Revenue</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-stone-900">$13.6M</span>
            <span className="text-xs font-semibold text-emerald-600">+38% YoY</span>
          </div>
          <p className="text-[11px] text-stone-400 mt-1">Target: $12.4M (109.6% pacing)</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#E5E2D9] shadow-2xs">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Cash Runway</span>
            <TrendingUp className="w-4 h-4 text-amber-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-stone-900">24.2 Mo</span>
            <span className="text-xs font-semibold text-emerald-600">$18.6M Reserve</span>
          </div>
          <p className="text-[11px] text-stone-400 mt-1">Net burn: $340k / month</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#E5E2D9] shadow-2xs">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Team Sprint Velocity</span>
            <Activity className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-stone-900">{completedTasks}/{tasks.length}</span>
            <span className="text-xs font-semibold text-blue-600">
              {Math.round((completedTasks / Math.max(1, tasks.length)) * 100)}% Done
            </span>
          </div>
          <p className="text-[11px] text-stone-400 mt-1">{inProgressTasks} in progress · {urgentTasks} urgent</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#E5E2D9] shadow-2xs">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Gross Margin & NRR</span>
            <Sparkles className="w-4 h-4 text-purple-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-stone-900">82.4%</span>
            <span className="text-xs font-semibold text-purple-600">134% NRR</span>
          </div>
          <p className="text-[11px] text-stone-400 mt-1">Magic Number: 1.42 (Top decile)</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        
        {/* ARR Growth Trajectory Chart */}
        <div className="lg:col-span-8 bg-white p-5 rounded-2xl border border-[#E5E2D9] shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-stone-900">2026 ARR Expansion vs Target ($M)</h3>
              <p className="text-[11px] text-stone-500">Monthly actualized revenue versus board-approved budget</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorArr" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D97706" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#D97706" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorTarget" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0EDE4" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#78716C' }} />
                <YAxis tick={{ fontSize: 11, fill: '#78716C' }} domain={[0, 16]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FAF9F5',
                    borderRadius: '12px',
                    borderColor: '#E5E2D9',
                    fontSize: '12px',
                  }}
                />
                <Area type="monotone" dataKey="arr" name="Actual ARR" stroke="#D97706" strokeWidth={2.5} fillOpacity={1} fill="url(#colorArr)" />
                <Area type="monotone" dataKey="target" name="Target ARR" stroke="#2563EB" strokeWidth={2} strokeDasharray="4 4" fillOpacity={1} fill="url(#colorTarget)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* OPEX Breakdown Donut */}
        <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-[#E5E2D9] shadow-2xs flex flex-col">
          <h3 className="text-sm font-bold text-stone-900 mb-1">OPEX Resource Allocation</h3>
          <p className="text-[11px] text-stone-500 mb-3">Headcount & operational spend ratios</p>

          <div className="h-48 w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={OPEX_ALLOCATION}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {OPEX_ALLOCATION.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-stone-100 text-xs">
            {OPEX_ALLOCATION.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-stone-600">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-[11px]">{item.name}</span>
                </div>
                <span className="font-semibold text-stone-900 text-[11px]">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Linked Business Strategy Artifacts */}
      <div className="bg-white p-5 rounded-2xl border border-[#E5E2D9] shadow-2xs">
        <h3 className="text-sm font-bold text-stone-900 mb-3">
          Linked Executive Documents & Financial Models
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {documents.map((doc) => (
            <div
              key={doc.id}
              onClick={() => onOpenDoc(doc.id)}
              className="p-3.5 bg-stone-50 hover:bg-stone-100 rounded-xl border border-stone-200 cursor-pointer transition-all flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block mb-1">
                  {doc.docType.replace('_', ' ')}
                </span>
                <h4 className="text-xs font-semibold text-stone-900 leading-snug">{doc.title}</h4>
              </div>

              <div className="flex items-center justify-between text-[10px] text-stone-500 mt-3 pt-2 border-t border-stone-200/60">
                <span>{doc.toolsApplied.length} Tools applied</span>
                <span className="text-stone-700 font-semibold flex items-center gap-0.5">
                  Open <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

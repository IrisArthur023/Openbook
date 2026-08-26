import React, { useState } from 'react';
import {
  Plus,
  Search,
  Filter,
  Calendar,
  Clock,
  CheckCircle2,
  Tag,
  AlertCircle,
  MoreVertical,
  ExternalLink,
  Trash2,
  Edit2,
  Sparkles,
  FileText,
  Table,
  Presentation,
  Mail
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Task, TaskStatus, TaskPriority, BusinessDocument } from '../types';

interface TaskBoardProps {
  tasks: Task[];
  onUpdateTask: (task: Task) => void;
  onCreateTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  documents: BusinessDocument[];
  onOpenDoc: (docId: string) => void;
}

const COLUMNS: Array<{ id: TaskStatus; title: string; color: string; badgeColor: string }> = [
  { id: 'backlog', title: 'Backlog', color: 'border-stone-300', badgeColor: 'bg-stone-100 text-stone-700' },
  { id: 'in_progress', title: 'In Progress', color: 'border-blue-300', badgeColor: 'bg-blue-100 text-blue-800' },
  { id: 'in_review', title: 'In Review', color: 'border-amber-300', badgeColor: 'bg-amber-100 text-amber-800' },
  { id: 'done', title: 'Completed', color: 'border-emerald-300', badgeColor: 'bg-emerald-100 text-emerald-800' },
];

export const TaskBoard: React.FC<TaskBoardProps> = ({
  tasks,
  onUpdateTask,
  onCreateTask,
  onDeleteTask,
  documents,
  onOpenDoc,
}) => {
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<TaskStatus | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // New task form state
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newPriority, setNewPriority] = useState<TaskPriority>('medium');
  const [newStatus, setNewStatus] = useState<TaskStatus>('backlog');
  const [newDueDate, setNewDueDate] = useState('');
  const [newTags, setNewTags] = useState('Strategy, Q3');
  const [newLinkedDocId, setNewLinkedDocId] = useState('');

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
    setDraggedTaskId(taskId);
  };

  const handleDragOver = (e: React.DragEvent, colId: TaskStatus) => {
    e.preventDefault();
    if (dragOverCol !== colId) {
      setDragOverCol(colId);
    }
  };

  const handleDragLeave = () => {
    setDragOverCol(null);
  };

  const handleDrop = (e: React.DragEvent, targetStatus: TaskStatus) => {
    e.preventDefault();
    setDragOverCol(null);
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    if (!taskId) return;

    const task = tasks.find(t => t.id === taskId);
    if (!task || task.status === targetStatus) return;

    const updatedTask: Task = {
      ...task,
      status: targetStatus,
      updatedAt: new Date().toISOString(),
    };

    onUpdateTask(updatedTask);

    // If moved to Done, trigger celebratory confetti!
    if (targetStatus === 'done') {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#D97706', '#2563EB', '#10B981', '#8B5CF6'],
      });
    }

    setDraggedTaskId(null);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const linkedDoc = documents.find(d => d.id === newLinkedDocId);

    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: newTitle.trim(),
      description: newDescription.trim(),
      status: newStatus,
      priority: newPriority,
      assignee: {
        name: 'Pixel Executive',
        email: 'capman8976@gmail.com',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face',
      },
      dueDate: newDueDate || undefined,
      tags: newTags.split(',').map(t => t.trim()).filter(Boolean),
      estimatedHours: 4,
      linkedDocId: newLinkedDocId || undefined,
      linkedWorkspaceItem: linkedDoc
        ? {
            type: linkedDoc.docType === 'financial_model' ? 'sheet' : linkedDoc.docType === 'pitch_deck' ? 'slide' : 'doc',
            title: linkedDoc.title,
          }
        : undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onCreateTask(newTask);
    setShowCreateModal(false);
    setNewTitle('');
    setNewDescription('');
    setNewDueDate('');
  };

  // Filter tasks
  const filteredTasks = tasks.filter(task => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    return matchesSearch && matchesPriority;
  });

  const getPriorityBadge = (priority: TaskPriority) => {
    switch (priority) {
      case 'urgent':
        return <span className="px-2 py-0.5 text-[10px] font-bold bg-red-100 text-red-700 rounded-md">Urgent</span>;
      case 'high':
        return <span className="px-2 py-0.5 text-[10px] font-semibold bg-amber-100 text-amber-800 rounded-md">High</span>;
      case 'medium':
        return <span className="px-2 py-0.5 text-[10px] font-medium bg-blue-100 text-blue-700 rounded-md">Medium</span>;
      case 'low':
        return <span className="px-2 py-0.5 text-[10px] font-medium bg-stone-100 text-stone-600 rounded-md">Low</span>;
    }
  };

  const getWorkspaceItemIcon = (type?: string) => {
    switch (type) {
      case 'sheet':
        return <Table className="w-3 h-3 text-emerald-600" />;
      case 'slide':
        return <Presentation className="w-3 h-3 text-amber-600" />;
      case 'calendar':
        return <Calendar className="w-3 h-3 text-blue-600" />;
      case 'email':
        return <Mail className="w-3 h-3 text-red-500" />;
      default:
        return <FileText className="w-3 h-3 text-blue-600" />;
    }
  };

  return (
    <div className="flex-1 flex flex-col p-4 sm:p-6 max-w-7xl mx-auto w-full">
      
      {/* Top Header & Metrics */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-serif-claude text-stone-900 font-normal">
            Task Management & Execution
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Intuitive drag-and-drop board with real-time multi-device synchronization & Workspace document linking.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter tasks or tags..."
              className="pl-9 pr-3 py-1.5 bg-white border border-stone-200 rounded-xl text-xs text-stone-800 placeholder-stone-400 focus:outline-hidden focus:border-stone-400 w-48 sm:w-56"
            />
          </div>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs text-stone-700 focus:outline-hidden cursor-pointer"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          {/* Add Task Button */}
          <button
            id="btn-add-task-modal"
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* Kanban Board Columns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 flex-1 items-start">
        {COLUMNS.map((column) => {
          const columnTasks = filteredTasks.filter((t) => t.status === column.id);
          const isOver = dragOverCol === column.id;

          return (
            <div
              key={column.id}
              onDragOver={(e) => handleDragOver(e, column.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, column.id)}
              className={`flex flex-col bg-[#F3F1EA]/70 rounded-2xl p-3 border transition-all min-h-[480px] ${
                isOver
                  ? 'border-amber-500 ring-2 ring-amber-500/20 bg-amber-50/50'
                  : 'border-[#E5E2D9]'
              }`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between px-2 py-1.5 mb-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold text-stone-800 uppercase tracking-wider">
                    {column.title}
                  </h3>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${column.badgeColor}`}>
                    {columnTasks.length}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setNewStatus(column.id);
                    setShowCreateModal(true);
                  }}
                  className="p-1 text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 rounded-md transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Task Cards Drop List */}
              <div className="space-y-2.5 flex-1 overflow-y-auto">
                {columnTasks.map((task) => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, task.id)}
                    className={`bg-white rounded-xl p-3.5 border border-stone-200 shadow-2xs hover:shadow-sm transition-all cursor-grab active:cursor-grabbing group select-none ${
                      draggedTaskId === task.id ? 'opacity-40 border-dashed border-stone-400' : ''
                    }`}
                  >
                    {/* Top row: Priority badge & delete action */}
                    <div className="flex items-center justify-between mb-2">
                      {getPriorityBadge(task.priority)}

                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => onDeleteTask(task.id)}
                          title="Delete Task"
                          className="p-1 text-stone-400 hover:text-red-600 rounded-md transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Task Title */}
                    <h4 className="text-xs font-semibold text-stone-900 leading-snug mb-1">
                      {task.title}
                    </h4>

                    {/* Task Description */}
                    {task.description && (
                      <p className="text-[11px] text-stone-500 line-clamp-2 leading-relaxed mb-2.5">
                        {task.description}
                      </p>
                    )}

                    {/* Linked Google Workspace Document Badge */}
                    {task.linkedWorkspaceItem && (
                      <div
                        onClick={() => task.linkedDocId && onOpenDoc(task.linkedDocId)}
                        className="flex items-center gap-1.5 px-2 py-1 bg-stone-50 hover:bg-stone-100 rounded-lg border border-stone-200 text-[10px] font-medium text-stone-700 mb-2.5 cursor-pointer transition-colors"
                      >
                        {getWorkspaceItemIcon(task.linkedWorkspaceItem.type)}
                        <span className="truncate">{task.linkedWorkspaceItem.title}</span>
                        <ExternalLink className="w-2.5 h-2.5 text-stone-400 ml-auto shrink-0" />
                      </div>
                    )}

                    {/* Tags */}
                    {task.tags && task.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-2.5">
                        {task.tags.map((tag, i) => (
                          <span
                            key={i}
                            className="px-1.5 py-0.5 bg-stone-100 text-stone-600 text-[10px] rounded-md font-medium"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Card Footer: Assignee & Due Date */}
                    <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-[11px] text-stone-500">
                      <div className="flex items-center gap-1.5">
                        <img
                          src={task.assignee.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face'}
                          alt={task.assignee.name}
                          className="w-4 h-4 rounded-full object-cover border border-stone-200"
                        />
                        <span className="truncate max-w-[80px] text-[10px]">{task.assignee.name}</span>
                      </div>

                      {task.dueDate && (
                        <div className="flex items-center gap-1 text-[10px] text-stone-500">
                          <Calendar className="w-3 h-3 text-stone-400" />
                          <span>{task.dueDate}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {/* Empty State */}
                {columnTasks.length === 0 && (
                  <div className="h-24 border-2 border-dashed border-stone-200 rounded-xl flex items-center justify-center text-xs text-stone-400">
                    Drop tasks here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* New Task Creation Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-stone-200">
            <h3 className="text-lg font-serif-claude text-stone-900 font-bold mb-4">
              Create New Business Task
            </h3>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Task Title *</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Consolidate Q3 Balance Sheet & Forecast"
                  required
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs text-stone-900 focus:outline-hidden focus:border-stone-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Description</label>
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Detailed goals, key deliverables, and context..."
                  rows={3}
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs text-stone-900 focus:outline-hidden focus:border-stone-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as TaskPriority)}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs text-stone-800 bg-white"
                  >
                    <option value="urgent">Urgent</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Status Column</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as TaskStatus)}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs text-stone-800 bg-white"
                  >
                    <option value="backlog">Backlog</option>
                    <option value="in_progress">In Progress</option>
                    <option value="in_review">In Review</option>
                    <option value="done">Completed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs text-stone-800 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Link Workspace Doc</label>
                  <select
                    value={newLinkedDocId}
                    onChange={(e) => setNewLinkedDocId(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs text-stone-800 bg-white truncate"
                  >
                    <option value="">No Document</option>
                    {documents.map(d => (
                      <option key={d.id} value={d.id}>{d.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  placeholder="Strategy, Executive, Finance"
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs text-stone-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-stone-900 text-white hover:bg-stone-800 rounded-xl shadow-xs"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

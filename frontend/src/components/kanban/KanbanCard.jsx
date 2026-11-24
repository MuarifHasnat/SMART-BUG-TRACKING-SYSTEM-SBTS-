import React from 'react';
import { IconAlertTriangle, IconSparkles } from '../common/Icons';
import UserAvatar from '../common/UserAvatar';

// প্রায়োরিটি ভিত্তিক বর্ডার এবং ব্যাজ স্টাইল
const PRIORITY_STYLES = {
  CRITICAL: {
    border: 'border-l-rose-500',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    dot: 'bg-rose-500',
    label: 'Critical',
  },
  HIGH: {
    border: 'border-l-amber-500',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
    label: 'High',
  },
  MEDIUM: {
    border: 'border-l-indigo-500',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dot: 'bg-indigo-500',
    label: 'Medium',
  },
  LOW: {
    border: 'border-l-slate-300',
    badge: 'bg-slate-50 text-slate-600 border-slate-200',
    dot: 'bg-slate-400',
    label: 'Low',
  },
};

const getAvatarGradient = (name = '') => {
  const gradients = [
    'from-indigo-500 to-purple-600',
    'from-blue-500 to-cyan-600',
    'from-emerald-500 to-teal-600',
    'from-amber-500 to-orange-600',
    'from-violet-500 to-fuchsia-600',
  ];
  const charCode = (name || '').charCodeAt(0) || 0;
  return gradients[charCode % gradients.length];
};

export const KanbanCard = ({ issue, onSelect, readOnly = false, canDrag = !readOnly }) => {
  // ১. ড্র্যাগ শুরু করার ইভেন্ট হ্যান্ডলার (HTML5 Drag and Drop API)
  const handleDragStart = (e) => {
    if (readOnly) return;
    e.dataTransfer.setData(
      'text/plain',
      JSON.stringify({
        id: issue.id,
        fromStatus: issue.status,
      })
    );
    e.dataTransfer.effectAllowed = 'move';
  };

  const priority = PRIORITY_STYLES[issue.priority] || PRIORITY_STYLES.LOW;
  const assigneeName =
    issue.assignee?.name || (typeof issue.assignee === 'string' ? issue.assignee : 'Unassigned');
  const assigneeInitial = assigneeName !== 'Unassigned' ? assigneeName.charAt(0).toUpperCase() : '?';

  return (
    <div
      draggable={!readOnly && canDrag}
      onDragStart={!readOnly && canDrag ? handleDragStart : undefined}
      onClick={() => onSelect && onSelect(issue)}
      className={`group bg-white p-3.5 rounded-xl border border-slate-200/90 border-l-4 ${priority.border} shadow-subtle hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 ${
        readOnly || !canDrag ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
      } select-none relative overflow-hidden`}
    >
      {/* Top Header: Key and Priority Badge */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-[11px] font-mono font-bold text-slate-500 group-hover:text-indigo-600 transition-colors tracking-tight">
          {issue.key || `ISSUE-${issue.id}`}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded-md border ${priority.badge}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${priority.dot}`} />
          <span>{priority.label}</span>
        </span>
      </div>

      {/* Issue Title */}
      <h3 className="text-xs font-bold text-slate-800 line-clamp-2 leading-relaxed mb-3 group-hover:text-slate-900 transition-colors">
        {issue.title}
      </h3>

      {/* Card Footer: Assignee & Story Points */}
      <div className="flex items-center justify-between text-xs pt-2.5 border-t border-slate-100">
        {/* Assignee Avatar & Name */}
        <div className="flex items-center gap-1.5 min-w-0" title={`Assigned to: ${assigneeName}`}>
          <UserAvatar
            user={issue.assignee}
            name={assigneeName}
            className="h-5 w-5 rounded-full text-[9px]"
          />
          <span className="text-[11px] text-slate-600 font-medium truncate max-w-[110px]">
            {assigneeName}
          </span>
        </div>

        {/* Story Points Badge */}
        {issue.story_points !== undefined && (
          <span
            className={`inline-flex items-center text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${
              issue.dev_story_points && issue.initial_story_points && Number(issue.dev_story_points) !== Number(issue.initial_story_points)
                ? 'bg-amber-50 text-amber-800 border-amber-200'
                : 'bg-slate-100 text-slate-600 border-slate-200/80'
            }`}
            title={
              issue.dev_story_points && issue.initial_story_points && Number(issue.dev_story_points) !== Number(issue.initial_story_points)
                ? `Revised: QA ${issue.initial_story_points} SP → Dev ${issue.dev_story_points} SP (Final: ${issue.story_points} SP)`
                : `Story Points: ${issue.story_points} SP`
            }
          >
            <span>{issue.story_points} SP</span>
            {issue.dev_story_points && issue.initial_story_points && Number(issue.dev_story_points) !== Number(issue.initial_story_points) && (
              <span className="ml-1 text-[8px] text-amber-600 font-black">★</span>
            )}
          </span>
        )}
      </div>
    </div>
  );
};

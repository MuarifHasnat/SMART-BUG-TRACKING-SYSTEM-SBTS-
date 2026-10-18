import React from 'react';

// প্রায়োরিটি ভিত্তিক বর্ডার এবং ব্যাজ স্টাইল
const PRIORITY_STYLES = {
  CRITICAL: {
    border: 'border-l-rose-500',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: '🔴',
    label: 'Critical',
  },
  HIGH: {
    border: 'border-l-amber-500',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: '🟠',
    label: 'High',
  },
  MEDIUM: {
    border: 'border-l-blue-500',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    icon: '🔵',
    label: 'Medium',
  },
  LOW: {
    border: 'border-l-slate-300',
    badge: 'bg-slate-50 text-slate-600 border-slate-200',
    icon: '⚪',
    label: 'Low',
  },
};

// নামের প্রথম অক্ষর দিয়ে সহজ ও সুন্দর অবতার কালার নির্ধারণ
const getAvatarColor = (name = '') => {
  const colors = [
    'bg-blue-100 text-blue-700 border-blue-200',
    'bg-purple-100 text-purple-700 border-purple-200',
    'bg-emerald-100 text-emerald-700 border-emerald-200',
    'bg-amber-100 text-amber-700 border-amber-200',
    'bg-indigo-100 text-indigo-700 border-indigo-200',
    'bg-rose-100 text-rose-700 border-rose-200',
  ];
  const charCode = (name || '').charCodeAt(0) || 0;
  return colors[charCode % colors.length];
};

export const KanbanCard = ({ issue, onSelect }) => {
  // ১. ড্র্যাগ শুরু করার ইভেন্ট হ্যান্ডলার (HTML5 Drag and Drop API)
  const handleDragStart = (e) => {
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
  const avatarStyle = getAvatarColor(assigneeName);

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onClick={() => onSelect && onSelect(issue)}
      className={`bg-white p-3.5 rounded-xl border border-slate-200/90 border-l-4 ${priority.border} shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 cursor-grab active:cursor-grabbing select-none group`}
    >
      {/* টপ হেডার: ইস্যু আইডি ও প্রায়োরিটি ব্যাজ */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-[11px] font-bold text-slate-500 group-hover:text-blue-600 transition-colors tracking-tight font-mono">
          {issue.key || `ISSUE-${issue.id}`}
        </span>
        <span
          className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border ${priority.badge}`}
        >
          <span>{priority.icon}</span>
          <span>{priority.label}</span>
        </span>
      </div>

      {/* ইস্যুর টাইটেল */}
      <h3 className="text-xs font-semibold text-slate-800 line-clamp-2 leading-relaxed mb-3 group-hover:text-slate-900">
        {issue.title}
      </h3>

      {/* ফুটার: অ্যাসাইনি অবতার ও ব্যাজসমূহ */}
      <div className="flex items-center justify-between text-xs pt-2.5 border-t border-slate-100">
        {/* অ্যাসাইনি */}
        <div className="flex items-center gap-1.5 min-w-0" title={`Assigned to: ${assigneeName}`}>
          <div
            className={`h-5 w-5 rounded-full border flex items-center justify-center text-[10px] font-bold shrink-0 ${avatarStyle}`}
          >
            {assigneeInitial}
          </div>
          <span className="text-[11px] text-slate-600 font-medium truncate max-w-[110px]">
            {assigneeName}
          </span>
        </div>

        {/* ডানদিকের স্টোরি পয়েন্ট ও এটাচমেন্ট কাউন্ট */}
        <div className="flex items-center gap-1.5 shrink-0 text-slate-400 text-[11px]">
          {issue.story_points ? (
            <span
              title={`Story Points: ${issue.story_points}`}
              className="inline-flex items-center gap-0.5 bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[10px] font-bold border border-slate-200/60"
            >
              <span>⚡</span> {issue.story_points}
            </span>
          ) : null}
          {issue.attachments && issue.attachments.length > 0 ? (
            <span
              title={`${issue.attachments.length} attachment(s)`}
              className="inline-flex items-center gap-0.5 bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded text-[10px] font-semibold border border-blue-100"
            >
              <span>📎</span> {issue.attachments.length}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
};
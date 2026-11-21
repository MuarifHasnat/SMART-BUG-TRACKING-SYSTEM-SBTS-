import React, { useState, useMemo } from 'react';
import {
  IconSearch,
  IconFilter,
  IconClose,
  IconBug,
  IconChevronDown,
  IconUser,
  IconTrash,
} from '../common/Icons';

const PRIORITY_BADGES = {
  CRITICAL: { label: 'Critical', style: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' },
  HIGH: { label: 'High', style: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
  MEDIUM: { label: 'Medium', style: 'bg-indigo-50 text-indigo-700 border-indigo-200', dot: 'bg-indigo-500' },
  LOW: { label: 'Low', style: 'bg-slate-50 text-slate-700 border-slate-200', dot: 'bg-slate-400' },
};

const STATUS_PILLS = {
  OPEN: { label: 'Open', style: 'bg-sky-50 text-sky-700 border-sky-200' },
  IN_PROGRESS: { label: 'In Progress', style: 'bg-amber-50 text-amber-700 border-amber-200' },
  IN_REVIEW: { label: 'In Review', style: 'bg-purple-50 text-purple-700 border-purple-200' },
  RESOLVED: { label: 'Resolved', style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  CLOSED: { label: 'Closed', style: 'bg-slate-100 text-slate-700 border-slate-200' },
};

const getAvatarGradient = (name = '') => {
  const gradients = [
    'from-indigo-500 to-purple-600',
    'from-blue-500 to-cyan-600',
    'from-emerald-500 to-teal-600',
    'from-amber-500 to-orange-600',
  ];
  const charCode = (name || '').charCodeAt(0) || 0;
  return gradients[charCode % gradients.length];
};

export const IssueTable = ({ issues = [], assignees = [], onAssignIssue, onSelectIssue, onDeleteIssue }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [sortField, setSortField] = useState('id');
  const [sortAsc, setSortAsc] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Filtered issues
  const filteredIssues = useMemo(() => {
    return issues.filter((issue) => {
      // Search filter
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchTitle = (issue.title || '').toLowerCase().includes(q);
        const matchKey = (issue.key || `ISSUE-${issue.id}`).toLowerCase().includes(q);
        const matchAssignee = (issue.assignee?.name || '').toLowerCase().includes(q);
        if (!matchTitle && !matchKey && !matchAssignee) return false;
      }

      // Status filter
      if (statusFilter !== 'ALL' && issue.status !== statusFilter) {
        return false;
      }

      // Priority filter
      if (priorityFilter !== 'ALL' && issue.priority !== priorityFilter) {
        return false;
      }

      return true;
    });
  }, [issues, search, statusFilter, priorityFilter]);

  // Sorted issues
  const sortedIssues = useMemo(() => {
    return [...filteredIssues].sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (sortField === 'assignee') {
        valA = a.assignee?.name || '';
        valB = b.assignee?.name || '';
      }

      if (typeof valA === 'string') {
        return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return sortAsc ? (valA > valB ? 1 : -1) : (valA < valB ? 1 : -1);
    });
  }, [filteredIssues, sortField, sortAsc]);

  // Pagination
  const totalPages = Math.ceil(sortedIssues.length / pageSize) || 1;
  const paginatedIssues = sortedIssues.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl shadow-card overflow-hidden">
      {/* Table Toolbar */}
      <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/40">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <IconSearch className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Filter by title, key, or assignee..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-8 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <IconClose className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Selectors */}
        <div className="flex items-center gap-2 flex-wrap text-xs">
          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="ALL">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="IN_REVIEW">In Review</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>

          {/* Priority filter */}
          <select
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="ALL">All Priorities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          {(search || statusFilter !== 'ALL' || priorityFilter !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('ALL');
                setPriorityFilter('ALL');
                setCurrentPage(1);
              }}
              className="text-xs font-bold text-rose-600 hover:text-rose-800 bg-rose-50 border border-rose-200 px-2.5 py-1.5 rounded-xl cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Table Element */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider select-none">
              <th
                onClick={() => toggleSort('id')}
                className="py-3 px-4 cursor-pointer hover:text-slate-900 transition"
              >
                Key {sortField === 'id' ? (sortAsc ? '↑' : '↓') : ''}
              </th>
              <th
                onClick={() => toggleSort('title')}
                className="py-3 px-4 cursor-pointer hover:text-slate-900 transition"
              >
                Issue Title {sortField === 'title' ? (sortAsc ? '↑' : '↓') : ''}
              </th>
              <th
                onClick={() => toggleSort('status')}
                className="py-3 px-4 cursor-pointer hover:text-slate-900 transition"
              >
                Status {sortField === 'status' ? (sortAsc ? '↑' : '↓') : ''}
              </th>
              <th
                onClick={() => toggleSort('priority')}
                className="py-3 px-4 cursor-pointer hover:text-slate-900 transition"
              >
                Priority {sortField === 'priority' ? (sortAsc ? '↑' : '↓') : ''}
              </th>
              <th className="py-3 px-4">Story Points</th>
              <th
                onClick={() => toggleSort('assignee')}
                className="py-3 px-4 cursor-pointer hover:text-slate-900 transition"
              >
                Assignee {sortField === 'assignee' ? (sortAsc ? '↑' : '↓') : ''}
              </th>
              {onDeleteIssue && <th className="py-3 px-4 text-right">Action</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {paginatedIssues.length === 0 ? (
              <tr>
                <td colSpan={onDeleteIssue ? 7 : 6} className="py-12 text-center text-slate-400">
                  <IconBug className="w-8 h-8 mx-auto text-slate-300 mb-2 stroke-1" />
                  <p className="font-semibold text-slate-600">No matching issues found</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Try clearing your filters or search query</p>
                </td>
              </tr>
            ) : (
              paginatedIssues.map((issue) => {
                const priorityInfo = PRIORITY_BADGES[issue.priority] || PRIORITY_BADGES.MEDIUM;
                const statusInfo = STATUS_PILLS[issue.status] || STATUS_PILLS.OPEN;
                const assigneeName = issue.assignee?.name || (typeof issue.assignee === 'string' ? issue.assignee : 'Unassigned');
                const assigneeInitial = assigneeName !== 'Unassigned' ? assigneeName.charAt(0).toUpperCase() : '?';

                return (
                  <tr
                    key={issue.id}
                    onClick={() => onSelectIssue && onSelectIssue(issue)}
                    className="hover:bg-indigo-50/30 cursor-pointer transition-colors group"
                  >
                    {/* Key */}
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-500 group-hover:text-indigo-600 transition-colors whitespace-nowrap">
                      {issue.key || `ISSUE-${issue.id}`}
                    </td>

                    {/* Title */}
                    <td className="py-3.5 px-4 font-bold text-slate-800 group-hover:text-slate-900 max-w-md">
                      <div className="truncate">{issue.title}</div>
                      {issue.description && (
                        <p className="text-[11px] text-slate-400 font-normal truncate mt-0.5">
                          {issue.description}
                        </p>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md border ${statusInfo.style}`}
                      >
                        {statusInfo.label}
                      </span>
                    </td>

                    {/* Priority */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded-md border ${priorityInfo.style}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${priorityInfo.dot}`} />
                        <span>{priorityInfo.label}</span>
                      </span>
                    </td>

                    {/* Story Points */}
                    <td className="py-3.5 px-4 whitespace-nowrap font-mono font-semibold text-slate-600">
                      {issue.story_points ?? 1} SP
                    </td>

                    {/* Assignee */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {onAssignIssue ? (
                        <select
                          aria-label={`Assign ${issue.key || `issue ${issue.id}`}`}
                          value={issue.assignee?.id || issue.assignee_id || ''}
                          onClick={(event) => event.stopPropagation()}
                          onChange={(event) => onAssignIssue(issue, event.target.value)}
                          className="max-w-[180px] rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
                        >
                          <option value="">Unassigned</option>
                          {assignees.map((assignee) => (
                            <option key={assignee.id} value={assignee.id}>
                              {assignee.name} (Developer)
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-6 h-6 rounded-full bg-gradient-to-tr ${getAvatarGradient(
                              assigneeName
                            )} text-white flex items-center justify-center text-[10px] font-bold shrink-0 shadow-2xs`}
                          >
                            {assigneeInitial}
                          </div>
                          <span className="text-slate-700 font-semibold truncate max-w-[140px]">
                            {assigneeName}
                          </span>
                        </div>
                      )}
                    </td>

                    {/* Actions */}
                    {onDeleteIssue && (
                      <td className="py-3.5 px-4 whitespace-nowrap text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteIssue(issue.id, issue.title);
                          }}
                          title="Delete issue"
                          aria-label="Delete issue"
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <IconTrash className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 bg-slate-50/50">
        <div>
          Showing{' '}
          <strong className="text-slate-800">
            {sortedIssues.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}
          </strong>{' '}
          to{' '}
          <strong className="text-slate-800">
            {Math.min(currentPage * pageSize, sortedIssues.length)}
          </strong>{' '}
          of <strong className="text-slate-800">{sortedIssues.length}</strong> issues
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 disabled:opacity-40 hover:bg-slate-50 transition cursor-pointer"
          >
            Previous
          </button>
          <span className="text-xs px-2 font-bold text-slate-600">
            {currentPage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 disabled:opacity-40 hover:bg-slate-50 transition cursor-pointer"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

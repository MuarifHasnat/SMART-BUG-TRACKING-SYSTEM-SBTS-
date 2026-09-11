import React from 'react';

export const IssueTable = ({ issues = [], onSelectIssue }) => {
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
      <table className="w-full text-left border-collapse">
        <thead className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase tracking-wider">
          <tr>
            <th className="py-3 px-4">Key</th>
            <th className="py-3 px-4">Title</th>
            <th className="py-3 px-4">Status</th>
            <th className="py-3 px-4">Priority</th>
            <th className="py-3 px-4">Assignee</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 text-sm">
          {issues.length === 0 ? (
            <tr>
              <td colSpan="5" className="py-8 text-center text-gray-400">
                No issues found.
              </td>
            </tr>
          ) : (
            issues.map((issue) => (
              <tr
                key={issue.id}
                onClick={() => onSelectIssue && onSelectIssue(issue)}
                className="hover:bg-slate-50 cursor-pointer transition"
              >
                <td className="py-3 px-4 font-bold text-blue-600">ISSUE-{issue.id}</td>
                <td className="py-3 px-4 text-gray-800 font-medium">{issue.title}</td>
                <td className="py-3 px-4">
                  <span className="text-xs px-2 py-0.5 rounded font-semibold bg-gray-100 text-gray-700">
                    {issue.status}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <span
                    className={`text-xs px-2 py-0.5 rounded font-semibold ${
                      issue.priority === 'CRITICAL'
                        ? 'bg-red-100 text-red-700'
                        : issue.priority === 'HIGH'
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {issue.priority || 'MEDIUM'}
                  </span>
                </td>
                <td className="py-3 px-4 text-gray-600 text-xs">
                  {issue.assignee?.name || 'Unassigned'}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};
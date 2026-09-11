import React, { useEffect, useState } from 'react';
import { IssueTable } from '../components/issues/IssueTable';

export default function ListPage() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/issues?project_id=1')
      .then((res) => res.json())
      .then((res) => setIssues(res.data || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Issues List</h1>
          <p className="text-xs text-gray-500">Tabular sprint backlog & filter views</p>
        </div>
      </div>

      {loading ? (
        <div className="text-gray-500 text-sm">Loading issues...</div>
      ) : (
        <IssueTable issues={issues} />
      )}
    </div>
  );
}
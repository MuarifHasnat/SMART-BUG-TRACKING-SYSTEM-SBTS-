import React, { useEffect, useState } from 'react';
import { IssueTable } from '../components/issues/IssueTable';
import { api } from '../services/api';
import IssueDetailsDrawer from '../components/issues/IssueDetailsDrawer';
import WorkspaceHeader from '../components/common/WorkspaceHeader';

export default function ListPage() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIssue, setSelectedIssue] = useState(null);

  useEffect(() => {
    api('/issues?project_id=1')
      .then((res) => setIssues(res.data || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      <WorkspaceHeader title="Issues List" subtitle="Tabular sprint backlog & filter views" />

      {loading ? (
        <div className="text-gray-500 text-sm">Loading issues...</div>
      ) : (
        <IssueTable issues={issues} onSelectIssue={setSelectedIssue} />
      )}
      {selectedIssue && (
        <IssueDetailsDrawer
          issue={selectedIssue}
          onClose={() => setSelectedIssue(null)}
          onUpdated={(updated) => {
            setIssues((current) =>
              current.map((issue) => (issue.id === updated.id ? updated : issue))
            );
            setSelectedIssue(updated);
          }}
        />
      )}
    </div>
  );
}

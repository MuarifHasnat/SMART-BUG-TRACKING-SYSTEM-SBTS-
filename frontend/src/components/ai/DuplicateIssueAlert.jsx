import React, { useEffect, useState } from 'react';
import { apiUrl } from '../../services/api';

export const DuplicateIssueAlert = ({ title, projectId }) => {
  const [duplicates, setDuplicates] = useState([]);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!title || title.trim().length < 4) {
      setDuplicates([]);
      return;
    }

    const timer = setTimeout(async () => {
      setChecking(true);
      try {
        const res = await fetch(apiUrl(`/api/issues/check-duplicate?title=${encodeURIComponent(title)}&project_id=${projectId}`));
        const data = await res.json();
        setDuplicates(data.duplicates || []);
      } catch (err) {
        console.error('Duplicate check error:', err);
      } finally {
        setChecking(false);
      }
    }, 400); // 400ms debounce

    return () => clearTimeout(timer);
  }, [title, projectId]);

  if (checking) {
    return <div className="text-[11px] text-gray-400 italic">Scanning database for duplicate bugs...</div>;
  }

  if (duplicates.length === 0) return null;

  return (
    <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 space-y-1">
      <div className="flex items-center gap-1 text-xs font-bold text-amber-900">
        <span>⚠️</span>
        <span>Potential Duplicate Issues Found ({duplicates.length})</span>
      </div>
      <ul className="text-xs space-y-1 list-disc list-inside">
        {duplicates.map((item) => (
          <li key={item.id} className="truncate">
            <span className="font-semibold">ISSUE-{item.id}:</span> {item.title} ({item.status})
          </li>
        ))}
      </ul>
    </div>
  );
};
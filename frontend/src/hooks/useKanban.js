import { useState, useEffect } from 'react';
import { useWebSocket } from '../context/WebSocketContext';

const DEFAULT_COLUMNS = {
  OPEN: [],
  IN_PROGRESS: [],
  IN_REVIEW: [],
  RESOLVED: [],
  CLOSED: [],
};

export const useKanban = (projectId = 1) => {
  const [columns, setColumns] = useState(DEFAULT_COLUMNS);
  const [loading, setLoading] = useState(true);
  const echo = useWebSocket();

  // Fetch initial board state
  useEffect(() => {
    const fetchIssues = async () => {
      try {
        const res = await fetch(`/api/issues?project_id=${projectId}`);
        const result = await res.json();
        
        const grouped = { ...DEFAULT_COLUMNS };
        Object.keys(grouped).forEach(col => grouped[col] = []);

        (result.data || []).forEach(issue => {
          if (grouped[issue.status]) {
            grouped[issue.status].push(issue);
          }
        });

        setColumns(grouped);
      } catch (err) {
        console.error('Failed to fetch issues:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchIssues();
  }, [projectId]);

  // Real-time listener for card move
  useEffect(() => {
    if (!echo || !projectId) return;

    const channel = echo.channel(`project.${projectId}`);
    
    channel.listen('.issue.moved', (event) => {
      setColumns((prev) => {
        const next = { ...prev };
        // Remove moved issue from old position
        Object.keys(next).forEach(status => {
          next[status] = next[status].filter(item => item.id !== event.id);
        });
        // Insert into incoming status
        if (next[event.status]) {
          next[event.status].splice(event.order_index, 0, event);
        }
        return { ...next };
      });
    });

    return () => {
      channel.stopListening('.issue.moved');
    };
  }, [echo, projectId]);

  // Drag-and-drop move handler
  const moveIssue = async (issueId, targetStatus, targetIndex) => {
    // Optimistic UI Update
    setColumns(prev => {
      const next = { ...prev };
      let movedItem = null;

      Object.keys(next).forEach(status => {
        const foundIndex = next[status].findIndex(i => i.id === issueId);
        if (foundIndex > -1) {
          [movedItem] = next[status].splice(foundIndex, 1);
        }
      });

      if (movedItem && next[targetStatus]) {
        movedItem.status = targetStatus;
        movedItem.order_index = targetIndex;
        next[targetStatus].splice(targetIndex, 0, movedItem);
      }

      return { ...next };
    });

    // Backend sync
    try {
      await fetch(`/api/issues/${issueId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          status: targetStatus,
          order_index: targetIndex,
        }),
      });
    } catch (err) {
      console.error('Failed to sync issue movement:', err);
    }
  };

  return { columns, loading, moveIssue };
};
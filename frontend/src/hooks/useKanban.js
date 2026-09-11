import { useState, useEffect } from 'react';
import { useWebSocket } from '../context/WebSocketContext';

const DEFAULT_COLUMNS = {
  OPEN: [],
  IN_PROGRESS: [],
  IN_REVIEW: [],
  RESOLVED: [],
  CLOSED: [],
};

// Helper: Normalize incoming status strings to UPPER_SNAKE_CASE
const normalizeStatus = (status) => {
  if (!status) return 'OPEN';
  return status.toString().trim().toUpperCase().replace(/[-\s]/g, '_');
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

        // Fresh columns clone
        const grouped = {
          OPEN: [],
          IN_PROGRESS: [],
          IN_REVIEW: [],
          RESOLVED: [],
          CLOSED: [],
        };

        // Handle both raw array and { data: [...] } wraps
        const rawList = Array.isArray(result) ? result : (result.data || []);

        rawList.forEach((issue) => {
          const statusKey = normalizeStatus(issue.status);

          const sanitizedIssue = {
            ...issue,
            status: statusKey,
          };

          if (grouped[statusKey]) {
            grouped[statusKey].push(sanitizedIssue);
          } else {
            // Fallback for unexpected status values
            grouped.OPEN.push(sanitizedIssue);
          }
        });

        // Ensure issues preserve their order_index if defined
        Object.keys(grouped).forEach((key) => {
          grouped[key].sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0));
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

  // Real-time listener for card move via WebSockets
  useEffect(() => {
    if (!echo || !projectId) return;

    const channel = echo.channel(`project.${projectId}`);

    channel.listen('.issue.moved', (event) => {
      setColumns((prev) => {
        const next = { ...prev };
        const incomingStatus = normalizeStatus(event.status);

        // Remove moved issue from old position
        Object.keys(next).forEach((status) => {
          next[status] = next[status].filter((item) => item.id !== event.id);
        });

        // Insert into incoming status
        if (next[incomingStatus]) {
          const updatedEvent = { ...event, status: incomingStatus };
          next[incomingStatus].splice(event.order_index ?? 0, 0, updatedEvent);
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
    const normalizedTarget = normalizeStatus(targetStatus);

    // Optimistic UI Update
    setColumns((prev) => {
      const next = { ...prev };
      let movedItem = null;

      Object.keys(next).forEach((status) => {
        const foundIndex = next[status].findIndex((i) => i.id === issueId);
        if (foundIndex > -1) {
          [movedItem] = next[status].splice(foundIndex, 1);
        }
      });

      if (movedItem && next[normalizedTarget]) {
        movedItem.status = normalizedTarget;
        movedItem.order_index = targetIndex;
        next[normalizedTarget].splice(targetIndex, 0, movedItem);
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
          status: normalizedTarget,
          order_index: targetIndex,
        }),
      });
    } catch (err) {
      console.error('Failed to sync issue movement:', err);
    }
  };

  // Create issue handler
  const createIssue = async (issueData) => {
    const tempId = Date.now();
    const newIssue = {
      id: tempId,
      key: `ISSUE-${Math.floor(100 + Math.random() * 900)}`,
      title: issueData.title,
      description: issueData.description || '',
      priority: issueData.priority || 'MEDIUM',
      status: 'OPEN',
      assignee: { name: issueData.assignee || 'Unassigned' },
      order_index: (columns.OPEN || []).length,
    };

    // Optimistic UI update: push into OPEN column immediately
    setColumns((prev) => ({
      ...prev,
      OPEN: [...(prev.OPEN || []), newIssue],
    }));

    // Post to backend
    try {
      const res = await fetch('/api/issues', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          project_id: projectId,
          ...issueData,
          status: 'OPEN',
        }),
      });

      if (!res.ok) throw new Error('Failed to persist issue');
      const savedData = await res.json();

      // Update with server ID if returned
      if (savedData?.id) {
        setColumns((prev) => ({
          ...prev,
          OPEN: prev.OPEN.map((item) => (item.id === tempId ? { ...item, id: savedData.id } : item)),
        }));
      }
    } catch (err) {
      console.error('Failed to create issue on backend:', err);
    }
  };

  return { columns, loading, moveIssue, createIssue };
};
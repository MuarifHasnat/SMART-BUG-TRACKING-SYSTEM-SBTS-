import { useState, useEffect } from 'react';
import { useWebSocket } from '../context/WebSocketContext';
import { api } from '../services/api';

// কানবান বোর্ডের ডিফল্ট কলাম কাঠামো
const DEFAULT_COLUMNS = {
  OPEN: [],
  IN_PROGRESS: [],
  IN_REVIEW: [],
  RESOLVED: [],
  CLOSED: [],
};

// হেল্পার ফাংশন: স্ট্যাটাসকে সবসময় ক্যাপিটাল ও আন্ডারস্কোর ফরম্যাটে রূপান্তর করে (যেমন: 'in progress' -> 'IN_PROGRESS')
const normalizeStatus = (status) => {
  if (!status) return 'OPEN';
  return status.toString().trim().toUpperCase().replace(/[-\s]/g, '_');
};

export const useKanban = (projectId = 1) => {
  const [columns, setColumns] = useState(DEFAULT_COLUMNS);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const echo = useWebSocket();

  // ১. ব্যাকএন্ড থেকে ইস্যু বা বাগ লোড করার ফাংশন
  const fetchIssues = async (isBackground = false) => {
    if (!isBackground) {
      if (!columns.OPEN?.length && !columns.IN_PROGRESS?.length) setLoading(true);
      else setRefreshing(true);
    }
    try {
      const result = await api(`/issues?project_id=${projectId}`);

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
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, [projectId]);

  // ২. রিয়েল-টাইম সিঙ্ক: অন্য কেউ কার্ড সরালে WebSockets/Echo দিয়ে স্বয়ংক্রিয়ভাবে আপডেট হওয়া
  useEffect(() => {
    if (!echo || !projectId) return;

    const channel = echo.channel(`project.${projectId}`);

    channel.listen('.issue.moved', (event) => {
      setColumns((prev) => {
        const next = { ...prev };
        const incomingStatus = normalizeStatus(event.status);

        // আগের কলাম থেকে কার্ড সরানো
        Object.keys(next).forEach((status) => {
          next[status] = next[status].filter((item) => item.id !== event.id);
        });

        // নতুন কলামে নির্দিষ্ট পজিশনে কার্ড বসানো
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

  // ৩. ড্র্যাগ অ্যান্ড ড্রপ হ্যান্ডলার (Optimistic UI: সার্ভার রেসপন্সের অপেক্ষা না করে সাথে সাথে UI পরিবর্তন)
  const moveIssue = async (issueId, targetStatus, targetIndex) => {
    const normalizedTarget = normalizeStatus(targetStatus);

    // ফ্রন্টএন্ডে সাথে সাথে কার্ডের কলাম পরিবর্তন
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

    // ব্যাকএন্ড ডাটাবেজে স্ট্যাটাস সেভ করার API কল
    try {
      await api(`/issues/${issueId}/status`, {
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

  // ৪. নতুন বাগ/ইস্যু তৈরি হ্যান্ডলার (Create Issue)
  const createIssue = async (issueData) => {
    const tempId = Date.now();
    const newIssue = {
      id: tempId,
      key: `ISSUE-${Math.floor(100 + Math.random() * 900)}`,
      title: issueData.title,
      description: issueData.description || '',
      priority: issueData.priority || 'MEDIUM',
      status: 'OPEN',
      assignee_id: issueData.assignee_id || null,
      assignee: issueData.assignee ? { id: issueData.assignee_id, name: issueData.assignee } : null,
      order_index: (columns.OPEN || []).length,
    };

    // Optimistic UI update: push into OPEN column immediately
    setColumns((prev) => ({
      ...prev,
      OPEN: [...(prev.OPEN || []), newIssue],
    }));

    // Post to backend
    try {
      const savedData = await api('/issues', {
        method: 'POST',
        body: JSON.stringify({
          project_id: projectId,
          title: issueData.title,
          description: issueData.description || '',
          priority: issueData.priority || 'MEDIUM',
          assignee_id: issueData.assignee_id || null,
          assignee: issueData.assignee,
          story_points: issueData.story_points || 1,
          status: 'OPEN',
        }),
      });

      // Update with server ID if returned
      const serverIssue = savedData?.data;
      if (serverIssue?.id) {
        // যদি ইস্যু তৈরির সময় কোনো ফাইল এটাচ করা থাকে, তবে তা সাথে সাথে আপলোড করা
        if (issueData.file) {
          try {
            const form = new FormData();
            form.append('file', issueData.file);
            await api(`/issues/${serverIssue.id}/attachments`, {
              method: 'POST',
              body: form,
            });
          } catch (fileErr) {
            console.error('Failed to upload attachment during issue creation:', fileErr);
          }
        }

        setColumns((prev) => ({
          ...prev,
          OPEN: prev.OPEN.map((item) => (item.id === tempId ? { ...serverIssue, status: 'OPEN' } : item)),
        }));
      }
    } catch (err) {
      console.error('Failed to create issue on backend:', err);
    }
  };

  const updateIssue = (updatedIssue) => {
    setColumns((previous) => {
      const next = Object.fromEntries(Object.entries(previous).map(([status, items]) => [status, items.filter((item) => item.id !== updatedIssue.id)]));
      const status = normalizeStatus(updatedIssue.status);
      if (!next[status]) next[status] = [];
      const position = Math.min(updatedIssue.order_index ?? next[status].length, next[status].length);
      next[status].splice(position, 0, { ...updatedIssue, status });
      return next;
    });
  };

  const deleteIssue = async (issueId) => {
    // 1. Optimistic removal from board state
    setColumns((previous) => {
      const next = {};
      Object.keys(previous).forEach((status) => {
        next[status] = (previous[status] || []).filter((item) => item.id !== issueId);
      });
      return next;
    });

    // 2. Persist deletion on backend
    try {
      await api(`/issues/${issueId}`, { method: 'DELETE' });
    } catch (err) {
      console.error('Failed to delete issue on backend:', err);
    }
  };

  return {
    columns,
    loading,
    refreshing,
    moveIssue,
    createIssue,
    updateIssue,
    deleteIssue,
    refresh: fetchIssues,
  };
};

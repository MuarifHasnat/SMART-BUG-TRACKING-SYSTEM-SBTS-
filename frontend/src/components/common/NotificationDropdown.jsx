import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconBell, IconCheck, IconTrash, IconBug, IconMessage, IconCheckCircle, IconClock, IconRefresh } from './Icons';
import { api } from '../../services/api';
import { useProject } from '../../context/ProjectContext';

const READ_STORAGE_KEY = 'sbts_read_notification_ids';

export default function NotificationDropdown() {
  const navigate = useNavigate();
  const { activeProjectId, activeProject } = useProject();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all' | 'unread'
  const dropdownRef = useRef(null);

  const getReadIds = () => {
    try {
      return JSON.parse(localStorage.getItem(READ_STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  };

  const saveReadIds = (ids) => {
    try {
      localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(ids));
    } catch {}
  };

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const query = activeProjectId ? `?project_id=${activeProjectId}` : '';
      const res = await api(`/notifications${query}`);
      const items = res?.data || [];
      const readIds = getReadIds();
      setNotifications(items.map((item) => ({
        ...item,
        read: readIds.includes(item.id),
      })));
    } catch (err) {
      console.warn('Failed to load notifications:', err.message);
    } finally {
      setLoading(false);
    }
  }, [activeProjectId]);

  // Fetch when active project changes and auto-refresh every 45s
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 45000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    const allIds = notifications.map((n) => n.id);
    saveReadIds(allIds);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearAll = () => {
    const allIds = notifications.map((n) => n.id);
    saveReadIds(allIds);
    setNotifications([]);
  };

  const markItemRead = (id, item) => {
    const currentRead = getReadIds();
    if (!currentRead.includes(id)) {
      saveReadIds([...currentRead, id]);
    }
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    if (item?.issue_id) {
      navigate('/board');
      setIsOpen(false);
    }
  };

  const filtered = filter === 'unread' ? notifications.filter((n) => !n.read) : notifications;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        title="Notifications"
        aria-label="Notifications"
      >
        <IconBell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-elevated border border-slate-200/90 z-50 overflow-hidden animate-fade-in">
          {/* Header */}
          <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-2 min-w-0">
              <h3 className="text-sm font-bold text-slate-900 truncate">
                {activeProject?.name ? `${activeProject.name} Notifications` : 'Project Notifications'}
              </h3>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 text-[11px] font-bold bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100 shrink-0">
                  {unreadCount} new
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold cursor-pointer"
                >
                  Mark all read
                </button>
              )}
              {notifications.length > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="text-xs text-slate-400 hover:text-rose-600 font-medium cursor-pointer"
                  title="Clear all"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="px-3 pt-2 pb-1 border-b border-slate-100 flex gap-2 text-xs">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1 rounded-lg font-semibold transition ${
                filter === 'all'
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`px-3 py-1 rounded-lg font-semibold transition ${
                filter === 'unread'
                  ? 'bg-indigo-50 text-indigo-700 font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {/* List items */}
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                <IconBell className="w-8 h-8 mx-auto text-slate-300 mb-2 stroke-1" />
                No {filter === 'unread' ? 'unread ' : ''}notifications
              </div>
            ) : (
              filtered.map((item) => (
                <div
                  key={item.id}
                  onClick={() => markItemRead(item.id, item)}
                  className={`p-3.5 flex items-start gap-3 hover:bg-slate-50 transition cursor-pointer ${
                    !item.read ? 'bg-indigo-50/20' : ''
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs mt-0.5 ${
                      item.icon === 'status'
                        ? 'bg-emerald-100 text-emerald-700'
                        : item.icon === 'comment'
                        ? 'bg-indigo-100 text-indigo-700'
                        : item.icon === 'assign'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-purple-100 text-purple-700'
                    }`}
                  >
                    {item.icon === 'status' ? (
                      <IconCheckCircle className="w-4 h-4" />
                    ) : item.icon === 'comment' ? (
                      <IconMessage className="w-4 h-4" />
                    ) : (
                      <IconBug className="w-4 h-4" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1.5 truncate">
                        {item.issue_key && (
                          <span className="text-[10px] font-mono font-bold bg-slate-100 text-indigo-700 px-1.5 py-0.2 rounded border border-slate-200 shrink-0">
                            {item.issue_key}
                          </span>
                        )}
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {item.title}
                        </p>
                      </div>
                      <span className="text-[10px] text-slate-400 shrink-0 font-medium whitespace-nowrap">
                        {item.time}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2 mt-0.5 leading-relaxed">
                      {item.message}
                    </p>
                  </div>
                  {!item.read && (
                    <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0 mt-1.5" />
                  )}
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="p-2.5 bg-slate-50/80 border-t border-slate-100 text-center">
            <span className="text-[11px] text-slate-400 font-medium">
              Real-time workspace sync active
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

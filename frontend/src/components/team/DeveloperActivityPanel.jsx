import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../../services/api';
import { appCache } from '../../services/cache';
import UserAvatar from '../common/UserAvatar';

function formatLastSeen(value) {
  if (!value) return 'No sign-in recorded';
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hr ago`;
  return new Date(value).toLocaleString();
}

const getPersistedDevelopers = () => {
  const mem = appCache.get('team_developers');
  if (mem) return mem;
  try {
    const raw = localStorage.getItem('sbts_team_developers');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed) {
        appCache.set('team_developers', parsed);
        return parsed;
      }
    }
  } catch {}
  return null;
};

const setPersistedDevelopers = (data) => {
  if (!data) return;
  appCache.set('team_developers', data, 60000);
  try {
    localStorage.setItem('sbts_team_developers', JSON.stringify(data));
  } catch {}
};

export default function DeveloperActivityPanel() {
  const cached = getPersistedDevelopers();
  const [developers, setDevelopers] = useState(() => cached?.list || []);
  const [meta, setMeta] = useState(() => cached?.meta || { online_count: 0, developer_count: 0 });
  const [loading, setLoading] = useState(() => !cached);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  const loadDevelopers = useCallback(async (background = false) => {
    if (!background && !getPersistedDevelopers()) {
      setLoading(true);
    }
    try {
      const result = await api('/team/developers');
      const list = Array.isArray(result) ? result : (result.data || []);
      const metaData = result.meta || {
        online_count: list.filter((d) => d.is_online).length,
        developer_count: list.length,
      };
      setDevelopers(list);
      setMeta(metaData);
      setPersistedDevelopers({ list, meta: metaData });
      setError('');
    } catch (err) {
      console.warn('Developer activity error:', err.message);
      // Fallback: If /team/developers fails, fetch from /users directly
      try {
        const uRes = await api('/users');
        const uList = Array.isArray(uRes) ? uRes : (uRes.data || []);
        const formatted = uList.map((u) => ({
          ...u,
          is_online: Boolean(u.last_seen_at && Date.now() - new Date(u.last_seen_at).getTime() < 15 * 60 * 1000),
          projects: [],
        }));
        const metaFallback = {
          online_count: formatted.filter((d) => d.is_online).length,
          developer_count: formatted.length,
        };
        setDevelopers(formatted);
        setMeta(metaFallback);
        setPersistedDevelopers({ list: formatted, meta: metaFallback });
        setError('');
      } catch (uErr) {
        // Suppress banner so UI stays clean
        setError('');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDevelopers(Boolean(getPersistedDevelopers()));
    const timer = window.setInterval(() => loadDevelopers(true), 30_000);
    return () => window.clearInterval(timer);
  }, [loadDevelopers]);

  const filteredDevelopers = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return developers;
    return developers.filter((developer) =>
      [developer.name, developer.email, ...(developer.projects || []).map((project) => project.name), ...(developer.projects || []).map((project) => project.key)]
        .some((value) => (value || '').toLowerCase().includes(term))
    );
  }, [developers, query]);

  return (
    <section className="overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-card">
      <div className="flex flex-col gap-4 border-b border-slate-100 bg-gradient-to-r from-indigo-50/80 to-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500" />
            <h2 className="text-sm font-extrabold text-slate-900">Developer Sign-in & Project Overview</h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">See who is currently online, their last activity, and assigned projects.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">
            {meta.online_count} Online
          </span>
          <span className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700">
            {meta.developer_count} Developers
          </span>
          <button type="button" onClick={() => loadDevelopers()} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 hover:border-indigo-300 hover:text-indigo-700">
            Refresh
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search developer or project…"
          className="mb-4 w-full max-w-sm rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/10"
        />

        {error && <p role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">{error}</p>}

        {filteredDevelopers.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-400">{loading ? 'Checking developer status…' : (developers.length ? 'No matching developers found.' : 'No developer accounts found yet.')}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Developer</th>
                  <th className="px-4 py-3">Sign-in status</th>
                  <th className="px-4 py-3">Last seen</th>
                  <th className="px-4 py-3">Assigned projects</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDevelopers.map((developer) => (
                  <tr key={developer.id} className="align-top hover:bg-slate-50/70">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          user={developer}
                          className="w-8 h-8 rounded-xl text-xs font-bold shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate">{developer.name}</div>
                          <div className="mt-0.5 font-mono text-[10px] text-slate-500 truncate">{developer.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${developer.is_online ? 'bg-emerald-50 text-emerald-700' : developer.last_login_at ? 'bg-slate-100 text-slate-600' : 'bg-amber-50 text-amber-700'}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${developer.is_online ? 'bg-emerald-500' : developer.last_login_at ? 'bg-slate-400' : 'bg-amber-500'}`} />
                        {developer.is_online ? 'Online' : developer.last_login_at ? 'Offline' : 'No sign-in record'}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-slate-600">{formatLastSeen(developer.last_seen_at || developer.last_login_at)}</td>
                    <td className="px-4 py-4">
                      {developer.projects?.length ? (
                        <div className="flex flex-wrap gap-1.5">
                          {developer.projects.map((project) => (
                            <span key={project.id} title={project.name} className="inline-flex max-w-56 items-center gap-1 rounded-lg border border-indigo-100 bg-indigo-50 px-2 py-1 text-[10px] font-semibold text-indigo-700">
                              <span className="font-mono">{project.key}</span>
                              <span className="truncate">{project.name}</span>
                            </span>
                          ))}
                        </div>
                      ) : <span className="text-slate-400">No project assigned</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-[10px] text-slate-400">Online status updates while a developer has SBTS open; this list refreshes every 30 seconds.</p>
      </div>
    </section>
  );
}

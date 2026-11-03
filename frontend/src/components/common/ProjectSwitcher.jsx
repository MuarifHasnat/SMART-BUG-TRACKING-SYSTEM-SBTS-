import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProject } from '../../context/ProjectContext';
import { useAuth } from '../../context/AuthContext';
import { IconChevronRight, IconPlus, IconCheckCircle } from './Icons';

export default function ProjectSwitcher({ variant = 'sidebar' }) {
  const { projects, activeProject, activeProjectId, setActiveProjectId, loadingProjects } = useProject();
  const { user } = useAuth();
  const role = typeof user?.role === 'string' ? user.role : user?.role?.value;
  const canCreateProject = role === 'ADMIN' || role === 'PROJECT_MANAGER';
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Close when clicked outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (id) => {
    setActiveProjectId(id);
    setIsOpen(false);
  };

  const handleCreateNew = () => {
    setIsOpen(false);
    navigate('/onboarding/project');
  };

  if (loadingProjects && !activeProject) {
    return (
      <div className="px-4 py-3 mx-3 my-2 bg-slate-100 rounded-xl animate-pulse text-[11px] text-slate-400 font-medium">
        Loading projects…
      </div>
    );
  }

  const currentName = activeProject?.name || 'Select Project';
  const currentKey = activeProject?.key || 'PROJ';

  if (variant === 'header') {
    return (
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 transition cursor-pointer shadow-2xs group"
          title="Switch Active Project"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[11px] font-mono font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-1.5 py-0.2 rounded">
            {currentKey}
          </span>
          <span className="text-xs font-bold text-slate-800 max-w-[140px] md:max-w-[180px] truncate">
            {currentName}
          </span>
          <svg
            className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {isOpen && (
          <div className="absolute left-0 mt-1.5 w-72 bg-white rounded-2xl shadow-elevated border border-slate-200/90 p-2 z-50 animate-fade-in divide-y divide-slate-100">
            <div className="px-3 py-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Workspace Projects ({projects.length})
              </span>
              <span className="text-[11px] text-slate-500 mt-0.5 block">
                Select a project to switch board, issues & sprint data
              </span>
            </div>

            <div className="py-1 max-h-56 overflow-y-auto space-y-1">
              {projects.map((p) => {
                const isSelected = p.id === activeProjectId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelect(p.id)}
                    className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-left transition cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-50/80 border border-indigo-200/80 text-indigo-900'
                        : 'hover:bg-slate-50 border border-transparent text-slate-700'
                    }`}
                  >
                    <div className="min-w-0 flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold bg-white border border-slate-200 px-1.5 py-0.5 rounded text-indigo-700 shadow-2xs shrink-0">
                        {p.key || `P-${p.id}`}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate leading-tight">{p.name}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {p.issues_count ?? 0} issues · {p.members_count ?? 0} members
                        </div>
                      </div>
                    </div>
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {canCreateProject && <div className="pt-2">
              <button
                type="button"
                onClick={handleCreateNew}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl transition cursor-pointer"
              >
                <IconPlus className="w-3.5 h-3.5" />
                <span>Create New Project</span>
              </button>
            </div>}
          </div>
        )}
      </div>
    );
  }

  // Default: Sidebar variant
  return (
    <div className="relative mx-3 my-3" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-left px-3.5 py-2.5 bg-gradient-to-br from-indigo-50/70 to-violet-50/50 hover:from-indigo-100/60 hover:to-violet-100/50 rounded-xl border border-indigo-100/90 transition shadow-subtle cursor-pointer group"
      >
        <div className="flex items-center justify-between text-[11px] font-semibold text-indigo-900 mb-1">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-bold text-[10px] text-slate-500 uppercase tracking-wider">Active Project</span>
          </span>
          <span className="text-[10px] font-mono bg-white px-1.5 py-0.5 rounded text-indigo-700 border border-indigo-200/60 shadow-2xs font-bold">
            {currentKey}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold text-slate-900 truncate flex-1">
            {currentName}
          </p>
          <svg
            className={`w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 transition-transform shrink-0 ${
              isOpen ? 'rotate-180' : ''
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 mt-1.5 bg-white rounded-2xl shadow-elevated border border-slate-200/90 p-2 z-50 animate-fade-in divide-y divide-slate-100">
          <div className="px-2.5 py-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Switch Project ({projects.length})
            </span>
          </div>

          <div className="py-1 max-h-56 overflow-y-auto space-y-1">
            {projects.map((p) => {
              const isSelected = p.id === activeProjectId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelect(p.id)}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left transition cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-50 text-indigo-900 font-bold border border-indigo-200/60'
                      : 'hover:bg-slate-50 text-slate-700 border border-transparent'
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold bg-white border border-slate-200 px-1.5 py-0.5 rounded text-indigo-700 shadow-2xs shrink-0">
                      {p.key || `P-${p.id}`}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate leading-tight">{p.name}</div>
                      <div className="text-[10px] text-slate-400">
                        {p.issues_count ?? 0} issues
                      </div>
                    </div>
                  </div>
                  {isSelected && (
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {canCreateProject && <div className="pt-2">
            <button
              type="button"
              onClick={handleCreateNew}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl transition cursor-pointer"
            >
              <IconPlus className="w-3.5 h-3.5" />
              <span>Create New Project</span>
            </button>
          </div>}
        </div>
      )}
    </div>
  );
}

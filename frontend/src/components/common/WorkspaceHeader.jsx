import React from 'react';
import { useLocation, Link } from 'react-router-dom';

export default function WorkspaceHeader({ title, subtitle, action }) {
  const location = useLocation();

  // Route path name extraction
  const pathSegments = location.pathname.split('/').filter(Boolean);
  const breadcrumb = pathSegments.length > 0 ? pathSegments[0].charAt(0).toUpperCase() + pathSegments[0].slice(1) : 'Workspace';

  return (
    <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200/80">
      <div>
        <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
          <Link to="/dashboard" className="hover:text-indigo-600 transition">Workspace</Link>
          <span>/</span>
          <span className="text-indigo-600">{breadcrumb}</span>
        </div>
        <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-xs md:text-sm text-slate-500 mt-0.5 max-w-2xl font-normal leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>

      {action && (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start sm:self-auto">
          {action}
        </div>
      )}
    </div>
  );
}

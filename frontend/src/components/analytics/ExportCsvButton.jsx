import React, { useState, useRef, useEffect } from 'react';
import { exportIssuesCsv, exportWorkloadCsv } from '../../services/analyticsService';
import { IconDownload, IconClock, IconChevronDown } from '../common/Icons';

export default function ExportCsvButton({ projectId = 1, className = '' }) {
  const [open, setOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadingType, setDownloadingType] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleExportIssues = async () => {
    try {
      setDownloading(true);
      setDownloadingType('defects');
      setOpen(false);
      await exportIssuesCsv(projectId);
    } catch (err) {
      alert(`Could not export defects CSV: ${err.message}`);
    } finally {
      setDownloading(false);
      setDownloadingType('');
    }
  };

  const handleExportWorkload = async () => {
    try {
      setDownloading(true);
      setDownloadingType('workload');
      setOpen(false);
      await exportWorkloadCsv(projectId);
    } catch (err) {
      alert(`Could not export workload CSV: ${err.message}`);
    } finally {
      setDownloading(false);
      setDownloadingType('');
    }
  };

  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        disabled={downloading}
        title="Export dataset to spreadsheet (CSV)"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-card hover:border-slate-300 transition disabled:opacity-50 cursor-pointer"
      >
        {downloading ? (
          <>
            <IconClock className="w-3.5 h-3.5 animate-spin text-emerald-600" />
            <span>Streaming {downloadingType}…</span>
          </>
        ) : (
          <>
            <IconDownload className="w-3.5 h-3.5 text-emerald-600" />
            <span>Export CSV</span>
            <IconChevronDown className="w-3 h-3 text-slate-400" />
          </>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-1.5 w-52 rounded-2xl bg-white border border-slate-200/90 shadow-xl py-1.5 z-50 text-xs font-semibold animate-in fade-in slide-in-from-top-1 duration-150">
          <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
            Raw Data Export
          </div>
          <button
            type="button"
            onClick={handleExportIssues}
            className="w-full text-left px-3.5 py-2 hover:bg-emerald-50/70 hover:text-emerald-800 text-slate-700 flex items-center justify-between cursor-pointer transition"
          >
            <span>Defects Catalog (.csv)</span>
            <span className="text-[10px] font-mono text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">All Bugs</span>
          </button>
          <button
            type="button"
            onClick={handleExportWorkload}
            className="w-full text-left px-3.5 py-2 hover:bg-emerald-50/70 hover:text-emerald-800 text-slate-700 flex items-center justify-between cursor-pointer transition"
          >
            <span>Team Workload (.csv)</span>
            <span className="text-[10px] font-mono text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">Members</span>
          </button>
        </div>
      )}
    </div>
  );
}

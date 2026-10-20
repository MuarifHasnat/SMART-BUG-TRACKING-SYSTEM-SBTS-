import React, { useState } from 'react';
import { exportSprintPdf } from '../../services/analyticsService';
import { IconDownload, IconClock } from '../common/Icons';

export default function ExportPdfButton({ projectId = 1, className = '' }) {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    try {
      setDownloading(true);
      await exportSprintPdf(projectId);
    } catch (err) {
      alert(`Could not export PDF report: ${err.message}`);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={downloading}
      title="Export executive sprint report as PDF"
      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-card hover:border-slate-300 transition disabled:opacity-50 cursor-pointer ${className}`}
    >
      {downloading ? (
        <>
          <IconClock className="w-3.5 h-3.5 animate-spin text-indigo-600" />
          <span>Generating PDF…</span>
        </>
      ) : (
        <>
          <IconDownload className="w-3.5 h-3.5 text-slate-500" />
          <span>Export Sprint PDF</span>
        </>
      )}
    </button>
  );
}

import React, { useState } from 'react';
import { exportSprintPdf } from '../../services/analyticsService';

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
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 shadow-xs transition disabled:opacity-50 cursor-pointer ${className}`}
    >
      {downloading ? (
        <>
          <span className="animate-spin text-xs">⏳</span>
          <span>Generating PDF...</span>
        </>
      ) : (
        <>
          <span>📄</span>
          <span>Export Sprint PDF</span>
        </>
      )}
    </button>
  );
}

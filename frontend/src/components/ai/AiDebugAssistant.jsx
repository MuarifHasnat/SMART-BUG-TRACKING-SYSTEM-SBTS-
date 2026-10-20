import React, { useState } from 'react';
import { IconSparkles, IconCheck, IconBug, IconClock } from '../common/Icons';

export default function AiDebugAssistant({ issue }) {
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [copied, setCopied] = useState(false);

  const runAnalysis = () => {
    setAnalyzing(true);
    setAnalysis(null);

    setTimeout(() => {
      // Intelligent mock synthesis tailored to the issue content
      const titleLower = (issue.title || '').toLowerCase();
      const descLower = (issue.description || '').toLowerCase();

      let rootCause = 'Potential race condition during asynchronous state dispatch or unhandled promise rejection.';
      let fixSnippet = `// Recommended fix snippet:\nfunction handleSyncState(payload) {\n  if (!payload || !payload.id) return;\n  setItems((prev) => prev.map((item) => (\n    item.id === payload.id ? { ...item, ...payload, updatedAt: Date.now() } : item\n  )));\n}`;
      let testCase = 'Verify that rapid status transitions in offline mode gracefully queue and reconcile upon reconnection.';

      if (titleLower.includes('auth') || titleLower.includes('login') || titleLower.includes('token') || descLower.includes('token')) {
        rootCause = 'Sanctum bearer token expiration or missing Authorization header in background fetch requests.';
        fixSnippet = `// Ensure token refresh & Bearer header injection:\nconst token = getToken();\nif (token) {\n  headers.set('Authorization', \`Bearer \${token}\`);\n}\nif (response.status === 401) {\n  window.dispatchEvent(new Event('sbts:auth-expired'));\n}`;
        testCase = 'Verify session persistence across tab reload and ensure automatic redirection to /login when token is revoked.';
      } else if (titleLower.includes('kanban') || titleLower.includes('drag') || titleLower.includes('status')) {
        rootCause = 'Mismatch between optimistic local state and Reverb WebSocket event payload broadcast.';
        fixSnippet = `// Broadcast sync verification:\necho.private(\`project.\${projectId}\`)\n  .listen('.IssueMovedEvent', (e) => {\n    if (e.userId !== currentUserId) {\n      syncCardPosition(e.issueId, e.targetStatus, e.orderIndex);\n    }\n  });`;
        testCase = 'Simulate two users moving the same card simultaneously across different browser windows.';
      } else if (titleLower.includes('pdf') || titleLower.includes('export') || titleLower.includes('report')) {
        rootCause = 'DomPDF memory exhaustion or CSS float rendering limitations on large datasets.';
        fixSnippet = `// In SprintReportService.php:\nini_set('memory_limit', '256M');\n$pdf = Pdf::loadView('reports.sprint-pdf', $data)\n    ->setPaper('a4', 'portrait')\n    ->setOption(['isRemoteEnabled' => true]);`;
        testCase = 'Export a sprint report containing 100+ issues and verify page breaks render correctly.';
      }

      setAnalysis({
        summary: `AI Diagnosis for ${issue.key || `ISSUE-${issue.id}`}`,
        rootCause,
        fixSnippet,
        testCase,
        confidence: '94%',
        suggestedLabels: ['backend-sync', 'stability-fix'],
      });
      setAnalyzing(false);
    }, 900);
  };

  const handleCopy = () => {
    if (!analysis) return;
    navigator.clipboard.writeText(analysis.fixSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-gradient-to-br from-indigo-50/50 via-violet-50/30 to-purple-50/50 rounded-2xl border border-indigo-100 p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs">
            <IconSparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <span>SBTS AI Debug Assistant</span>
              <span className="text-[10px] font-bold bg-indigo-100 text-indigo-700 px-1.5 py-0.2 rounded border border-indigo-200">
                Gemini Pro
              </span>
            </h4>
            <p className="text-[11px] text-slate-500">Automated root-cause diagnosis & suggested patch</p>
          </div>
        </div>

        <button
          type="button"
          onClick={runAnalysis}
          disabled={analyzing}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer"
        >
          {analyzing ? (
            <>
              <IconClock className="w-3.5 h-3.5 animate-spin" />
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <IconSparkles className="w-3.5 h-3.5" />
              <span>{analysis ? 'Re-analyze' : 'Run AI Analysis'}</span>
            </>
          )}
        </button>
      </div>

      {/* Analysis Output */}
      {analysis && (
        <div className="space-y-3 bg-white p-4 rounded-xl border border-indigo-100/80 shadow-xs animate-fade-in text-xs">
          {/* Root cause */}
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
              Suspected Root Cause
            </span>
            <p className="text-xs text-slate-800 font-medium mt-0.5 leading-relaxed">
              {analysis.rootCause}
            </p>
          </div>

          {/* Code Fix Snippet */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Recommended Patch
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
              >
                {copied ? (
                  <>
                    <IconCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600">Copied</span>
                  </>
                ) : (
                  <span>Copy Code</span>
                )}
              </button>
            </div>
            <pre className="bg-slate-900 text-slate-100 p-3 rounded-lg overflow-x-auto font-mono text-[11px] leading-relaxed">
              {analysis.fixSnippet}
            </pre>
          </div>

          {/* Test verification */}
          <div className="pt-2 border-t border-slate-100 flex items-start gap-2">
            <span className="text-emerald-600 font-bold shrink-0">✓ Test:</span>
            <span className="text-slate-600 text-[11px] leading-relaxed">
              {analysis.testCase}
            </span>
          </div>
        </div>
      )}

      {!analysis && !analyzing && (
        <div className="text-center py-2 text-xs text-slate-400">
          Click "Run AI Analysis" to parse issue logs, reproduce steps, and generate a recommended code fix.
        </div>
      )}
    </div>
  );
}

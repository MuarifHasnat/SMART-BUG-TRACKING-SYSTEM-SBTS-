import React from 'react';

export default function BurndownChart({ burndownData = {} }) {
  const days = burndownData.days || [];
  const totalSP = burndownData.total_story_points || 30;

  if (days.length === 0) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-200/90 shadow-card text-center text-xs text-slate-400">
        Loading sprint burndown chart data...
      </div>
    );
  }

  // SVG Chart Dimensions
  const width = 680;
  const height = 280;
  const padLeft = 45;
  const padRight = 30;
  const padTop = 25;
  const padBottom = 40;

  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const maxY = Math.max(totalSP, ...days.map((d) => Math.max(d.ideal || 0, d.actual || 0, 1)));

  // Coordinate mapping
  const getX = (index) => padLeft + (index / (days.length - 1)) * chartW;
  const getY = (val) => padTop + chartH - ((val || 0) / maxY) * chartH;

  // Path generators
  const idealPath = days
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(d.ideal)}`)
    .join(' ');

  const actualPoints = days.filter((d) => d.actual !== null && d.actual !== undefined);
  const actualPath = actualPoints
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(d.actual)}`)
    .join(' ');

  // Gradient area path for actual
  const areaPath = actualPoints.length > 0
    ? `${actualPath} L ${getX(actualPoints.length - 1)} ${padTop + chartH} L ${padLeft} ${padTop + chartH} Z`
    : '';

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900">Sprint 1 Burndown Velocity</h3>
            <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full border border-indigo-100">
              Active Sprint
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Remaining Scope: <strong className="text-slate-900">{burndownData.remaining_story_points ?? 0} SP</strong> of {totalSP} SP committed
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-xs font-semibold">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-1 bg-indigo-400 rounded-full" />
            <span className="text-slate-500 text-[11px]">Ideal Burn</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-1 bg-rose-500 rounded-full" />
            <span className="text-slate-700 text-[11px]">Actual Remaining</span>
          </div>
        </div>
      </div>

      {/* Responsive SVG Container */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto max-h-[320px]"
          style={{ minWidth: '520px' }}
        >
          <defs>
            <linearGradient id="burnGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
            const yVal = padTop + chartH * pct;
            const labelVal = Math.round(maxY * (1 - pct));
            return (
              <g key={i}>
                <line
                  x1={padLeft}
                  y1={yVal}
                  x2={width - padRight}
                  y2={yVal}
                  stroke="#f1f5f9"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <text
                  x={padLeft - 10}
                  y={yVal + 3}
                  textAnchor="end"
                  fontSize="10"
                  fontWeight="600"
                  fill="#94a3b8"
                  fontFamily="monospace"
                >
                  {labelVal}
                </text>
              </g>
            );
          })}

          {/* X Axis Day Labels */}
          {days.map((d, i) => {
            const xVal = getX(i);
            return (
              <g key={i}>
                <text
                  x={xVal}
                  y={height - 12}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="600"
                  fill="#64748b"
                  fontFamily="sans-serif"
                >
                  {d.day}
                </text>
              </g>
            );
          })}

          {/* Area fill */}
          {areaPath && (
            <path d={areaPath} fill="url(#burnGradient)" />
          )}

          {/* Ideal line (dashed indigo) */}
          <path
            d={idealPath}
            fill="none"
            stroke="#818cf8"
            strokeWidth="2"
            strokeDasharray="4 4"
          />

          {/* Actual line (solid rose) */}
          {actualPoints.length > 0 && (
            <path
              d={actualPath}
              fill="none"
              stroke="#f43f5e"
              strokeWidth="2.5"
            />
          )}

          {/* Dots on actual points */}
          {actualPoints.map((d, i) => (
            <g key={i}>
              <circle
                cx={getX(i)}
                cy={getY(d.actual)}
                r="4.5"
                fill="#f43f5e"
                stroke="#ffffff"
                strokeWidth="2"
              />
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

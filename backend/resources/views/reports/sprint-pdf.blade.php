<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Sprint Summary Report - {{ $project->key ?? 'SBTS' }}</title>
    <style>
        @page {
            margin: 25px 30px;
        }
        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            color: #1e293b;
            font-size: 12px;
            line-height: 1.4;
            margin: 0;
            padding: 0;
        }
        .header {
            border-bottom: 2px solid #2563eb;
            padding-bottom: 15px;
            margin-bottom: 20px;
        }
        .header table {
            width: 100%;
        }
        .brand-title {
            font-size: 20px;
            font-weight: bold;
            color: #0f172a;
            margin: 0;
        }
        .brand-subtitle {
            font-size: 11px;
            color: #64748b;
            margin-top: 2px;
        }
        .meta-right {
            text-align: right;
            font-size: 10px;
            color: #64748b;
        }
        .section-title {
            font-size: 14px;
            font-weight: bold;
            color: #1e293b;
            border-bottom: 1px solid #e2e8f0;
            padding-bottom: 5px;
            margin-top: 20px;
            margin-bottom: 12px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .metrics-table {
            width: 100%;
            margin-bottom: 20px;
            border-collapse: separate;
            border-spacing: 8px 0;
        }
        .metric-cell {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 6px;
            padding: 10px;
            text-align: center;
        }
        .metric-value {
            font-size: 20px;
            font-weight: bold;
            color: #0f172a;
        }
        .metric-label {
            font-size: 10px;
            color: #64748b;
            text-transform: uppercase;
            margin-top: 2px;
        }
        .data-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
        }
        .data-table th {
            background-color: #f1f5f9;
            color: #475569;
            font-weight: bold;
            font-size: 10px;
            text-transform: uppercase;
            text-align: left;
            padding: 8px 10px;
            border-bottom: 1px solid #cbd5e1;
        }
        .data-table td {
            padding: 7px 10px;
            border-bottom: 1px solid #f1f5f9;
            font-size: 11px;
        }
        .data-table tr:nth-child(even) td {
            background-color: #fbfcfe;
        }
        .badge {
            display: inline-block;
            padding: 2px 6px;
            font-size: 9px;
            font-weight: bold;
            border-radius: 4px;
            text-transform: uppercase;
        }
        .badge-open { background-color: #dbeafe; color: #1e40af; }
        .badge-progress { background-color: #fef3c7; color: #92400e; }
        .badge-review { background-color: #f3e8ff; color: #6b21a8; }
        .badge-resolved { background-color: #d1fae5; color: #065f46; }
        .badge-closed { background-color: #f1f5f9; color: #475569; }
        .badge-critical { background-color: #fee2e2; color: #991b1b; }
        .badge-high { background-color: #ffedd5; color: #9a3412; }
        .badge-medium { background-color: #e0f2fe; color: #075985; }
        .badge-low { background-color: #f1f5f9; color: #475569; }
        .footer {
            margin-top: 30px;
            border-top: 1px solid #e2e8f0;
            padding-top: 10px;
            font-size: 10px;
            color: #94a3b8;
            text-align: center;
        }
    </style>
</head>
<body>

    <div class="header">
        <table>
            <tr>
                <td>
                    <h1 class="brand-title">Smart Bug Tracking System (SBTS)</h1>
                    <div class="brand-subtitle">Project Sprint Summary & Velocity Report</div>
                </td>
                <td class="meta-right">
                    <strong>Project:</strong> {{ $project->name ?? 'SBTS Workspace' }} ({{ $project->key ?? 'SBTS' }})<br>
                    <strong>Generated:</strong> {{ now()->format('M d, Y h:i A') }}<br>
                    <strong>Status:</strong> Active Sprint
                </td>
            </tr>
        </table>
    </div>

    <!-- Metrics Cards -->
    <table class="metrics-table">
        <tr>
            <td class="metric-cell" style="border-top: 3px solid #64748b;">
                <div class="metric-value">{{ $metrics['total'] ?? 0 }}</div>
                <div class="metric-label">Total Issues</div>
            </td>
            <td class="metric-cell" style="border-top: 3px solid #3b82f6;">
                <div class="metric-value" style="color: #2563eb;">{{ $metrics['open'] ?? 0 }}</div>
                <div class="metric-label">Open</div>
            </td>
            <td class="metric-cell" style="border-top: 3px solid #f59e0b;">
                <div class="metric-value" style="color: #d97706;">{{ $metrics['in_progress'] ?? 0 }}</div>
                <div class="metric-label">In Progress</div>
            </td>
            <td class="metric-cell" style="border-top: 3px solid #a855f7;">
                <div class="metric-value" style="color: #9333ea;">{{ $metrics['in_review'] ?? 0 }}</div>
                <div class="metric-label">In Review</div>
            </td>
            <td class="metric-cell" style="border-top: 3px solid #10b981;">
                <div class="metric-value" style="color: #059669;">{{ $metrics['resolved'] ?? 0 }}</div>
                <div class="metric-label">Resolved</div>
            </td>
            <td class="metric-cell" style="border-top: 3px solid #ef4444;">
                <div class="metric-value" style="color: #dc2626;">{{ $metrics['critical'] ?? 0 }}</div>
                <div class="metric-label">Critical</div>
            </td>
        </tr>
    </table>

    <!-- Sprint Velocity & Story Points -->
    <div class="section-title">Sprint Velocity & Capacity</div>
    <table class="data-table">
        <thead>
            <tr>
                <th>Total Story Points</th>
                <th>Completed Points</th>
                <th>Remaining Points</th>
                <th>Velocity (Points / Day)</th>
                <th>Completion Rate</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td><strong>{{ $velocity['total_points'] ?? 0 }} SP</strong></td>
                <td><strong style="color: #059669;">{{ $velocity['completed_points'] ?? 0 }} SP</strong></td>
                <td><strong>{{ $velocity['remaining_points'] ?? 0 }} SP</strong></td>
                <td><strong>{{ $velocity['daily_velocity'] ?? 0 }}</strong></td>
                <td><strong>{{ $velocity['completion_percentage'] ?? 0 }}%</strong></td>
            </tr>
        </tbody>
    </table>

    <!-- Issues Breakdown -->
    <div class="section-title">Sprint Backlog & Issues Overview</div>
    <table class="data-table">
        <thead>
            <tr>
                <th style="width: 80px;">Key</th>
                <th>Issue Title</th>
                <th style="width: 120px;">Assignee</th>
                <th style="width: 70px;">Priority</th>
                <th style="width: 85px;">Status</th>
                <th style="width: 60px; text-align: center;">Points</th>
            </tr>
        </thead>
        <tbody>
            @forelse($issues as $issue)
            <tr>
                <td><strong>BUG-{{ 100 + $issue->id }}</strong></td>
                <td>{{ $issue->title }}</td>
                <td>{{ $issue->assignee->name ?? 'Unassigned' }}</td>
                <td>
                    @php $p = strtoupper($issue->priority?->value ?? $issue->priority ?? 'MEDIUM'); @endphp
                    <span class="badge badge-{{ strtolower($p) }}">{{ $p }}</span>
                </td>
                <td>
                    @php $s = strtoupper($issue->status?->value ?? $issue->status ?? 'OPEN'); @endphp
                    <span class="badge badge-{{ strtolower(str_replace('_', '', $s)) }}">{{ str_replace('_', ' ', $s) }}</span>
                </td>
                <td style="text-align: center;">{{ $issue->story_points ?? 1 }}</td>
            </tr>
            @empty
            <tr>
                <td colspan="6" style="text-align: center; color: #94a3b8; padding: 15px;">No issues found in this sprint.</td>
            </tr>
            @endforelse
        </tbody>
    </table>

    <!-- Team Workload Distribution -->
    <div class="section-title">Team Workload Distribution</div>
    <table class="data-table">
        <thead>
            <tr>
                <th>Member Name</th>
                <th>Role</th>
                <th>Active Issues</th>
                <th>Total Assigned</th>
                <th>Workload Status</th>
            </tr>
        </thead>
        <tbody>
            @forelse($workload as $member)
            <tr>
                <td><strong>{{ $member['name'] }}</strong></td>
                <td>{{ $member['role'] }}</td>
                <td>{{ $member['active_issues'] }}</td>
                <td>{{ $member['total_issues'] }}</td>
                <td>
                    @if($member['active_issues'] > 4)
                        <span style="color: #dc2626; font-weight: bold;">High Capacity</span>
                    @elseif($member['active_issues'] > 0)
                        <span style="color: #059669; font-weight: bold;">Optimal</span>
                    @else
                        <span style="color: #64748b;">Available</span>
                    @endif
                </td>
            </tr>
            @empty
            <tr>
                <td colspan="5" style="text-align: center; color: #94a3b8; padding: 15px;">No assigned members found.</td>
            </tr>
            @endforelse
        </tbody>
    </table>

    <div class="footer">
        Generated by Smart Bug Tracking System (SBTS) &bull; Platform Ops &amp; Analytics &bull; Page 1 of 1
    </div>

</body>
</html>

<?php

require_once __DIR__ . '/vendor/autoload.php';

use Dompdf\Dompdf;
use Dompdf\Options;

$html = <<<'HTML'
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>SBTS Individual Contribution Report - Md. Hasibul Hasib</title>
<style>
    @page {
        margin: 18mm 16mm;
        @bottom-right {
            content: "Page " counter(page) " of " counter(pages);
            font-size: 9px;
            color: #64748b;
        }
    }
    body {
        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
        color: #1e293b;
        font-size: 11px;
        line-height: 1.5;
        margin: 0;
        padding: 0;
    }
    .header-box {
        border-bottom: 2px solid #2563eb;
        padding-bottom: 12px;
        margin-bottom: 18px;
    }
    .brand-title {
        font-size: 20px;
        font-weight: 800;
        color: #0f172a;
        margin: 0 0 4px 0;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }
    .brand-sub {
        font-size: 11px;
        font-weight: 600;
        color: #2563eb;
        margin: 0;
        text-transform: uppercase;
        letter-spacing: 1px;
    }
    .meta-table {
        width: 100%;
        margin-top: 10px;
        background-color: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 6px;
    }
    .meta-table td {
        padding: 6px 10px;
        font-size: 10.5px;
    }
    .meta-label {
        font-weight: bold;
        color: #475569;
        width: 25%;
    }
    .meta-val {
        color: #0f172a;
        font-weight: 600;
    }
    .badge {
        display: inline-block;
        padding: 2px 7px;
        border-radius: 4px;
        font-size: 9.5px;
        font-weight: bold;
    }
    .badge-blue { background-color: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; }
    .badge-green { background-color: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; }
    .badge-purple { background-color: #faf5ff; color: #7e22ce; border: 1px solid #e9d5ff; }

    h2 {
        font-size: 13px;
        font-weight: 800;
        color: #0f172a;
        border-left: 4px solid #2563eb;
        padding-left: 8px;
        margin: 18px 0 10px 0;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }
    h3 {
        font-size: 11.5px;
        font-weight: 700;
        color: #1e293b;
        margin: 12px 0 4px 0;
    }
    p { margin: 0 0 8px 0; }
    ul {
        margin: 4px 0 10px 18px;
        padding: 0;
    }
    li { margin-bottom: 4px; }

    .data-table {
        width: 100%;
        border-collapse: collapse;
        margin: 10px 0 16px 0;
        font-size: 10px;
    }
    .data-table th {
        background-color: #0f172a;
        color: #ffffff;
        text-align: left;
        padding: 6px 8px;
        font-weight: 700;
        text-transform: uppercase;
        font-size: 9px;
        letter-spacing: 0.5px;
    }
    .data-table td {
        padding: 6px 8px;
        border-bottom: 1px solid #e2e8f0;
    }
    .data-table tr:nth-child(even) td {
        background-color: #f8fafc;
    }

    .card {
        background-color: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 6px;
        padding: 10px 12px;
        margin-bottom: 10px;
    }
    .card-title {
        font-weight: bold;
        color: #1e293b;
        font-size: 11px;
        margin-bottom: 4px;
    }

    .highlight-box {
        background-color: #f0fdf4;
        border-left: 3px solid #16a34a;
        padding: 8px 12px;
        margin: 10px 0;
        font-size: 10.5px;
        color: #166534;
    }

    .viva-box {
        background-color: #eff6ff;
        border-left: 3px solid #2563eb;
        padding: 8px 12px;
        margin: 8px 0;
        font-size: 10.5px;
    }
    .viva-q {
        font-weight: bold;
        color: #1e40af;
        margin-bottom: 3px;
    }
    .viva-a {
        color: #334155;
    }

    .page-break {
        page-break-after: always;
    }
</style>
</head>
<body>

<!-- PAGE 1: COVER & EXECUTIVE SUMMARY -->
<div class="header-box">
    <div class="brand-title">Smart Bug Tracking System (SBTS)</div>
    <div class="brand-sub">Individual Contribution, Role Defense & Technical Architecture Report</div>
</div>

<table class="meta-table">
    <tr>
        <td class="meta-label">Student Name:</td>
        <td class="meta-val">Md. Hasibul Hasib (hasibul)</td>
        <td class="meta-label">Git Standing:</td>
        <td class="meta-val"><span class="badge badge-green">#1 Top Contributor (30+ Commits)</span></td>
    </tr>
    <tr>
        <td class="meta-label">Official Project Role:</td>
        <td class="meta-val"><span class="badge badge-blue">Member 3: Data & Platform Ops Specialist</span></td>
        <td class="meta-label">Branch Ownership:</td>
        <td class="meta-val"><code>feature/hasib-analytics-ops</code></td>
    </tr>
    <tr>
        <td class="meta-label">Course Name:</td>
        <td class="meta-val">Web Engineering (CSE-6th Semester)</td>
        <td class="meta-label">Database Target:</td>
        <td class="meta-val">Supabase PostgreSQL 15 (AWS Cloud)</td>
    </tr>
    <tr>
        <td class="meta-label">Tech Stack:</td>
        <td class="meta-val" colspan="3">PHP 8.4, Laravel 11 (Sanctum/Reverb), React 18, Tailwind CSS, DomPDF, GitHub Actions CI/CD</td>
    </tr>
</table>

<h2>1. Executive Summary & Assigned Responsibilities</h2>
<p>
    As <strong>Member 3 (Data & Platform Ops Specialist)</strong>, my official responsibility was designing, engineering, and maintaining the end-to-end data pipeline, reporting infrastructure, SDLC metrics, public brand presence, and continuous deployment workflows for the Smart Bug Tracking System (SBTS). 
</p>
<p>
    My work strictly followed the enterprise 3-tier modular architecture, ensuring complete isolation from other teammates' work while seamlessly interfacing via REST APIs, real-time WebSockets, and database persistence layers.
</p>

<div class="highlight-box">
    <strong>Key Milestone Achieved:</strong> Contributed <strong>30+ professional, atomic conventional commits</strong> to the central repository, making Md. Hasibul Hasib the <strong>#1 leading code contributor</strong> on GitHub across the entire semester project.
</div>

<h2>2. Complete Module Breakdown (What I Developed)</h2>

<div class="card">
    <div class="card-title">A. Enterprise Public Landing Page & SaaS UX (Frontend)</div>
    <p>Designed and built the public-facing SaaS landing page matching modern TemplateMonster enterprise specifications:</p>
    <ul>
        <li><strong>Vibrant Brand Theme:</strong> Designed custom high-contrast blue palette (<code>#1877F2</code>, <code>#0D6EFD</code>) and responsive typography.</li>
        <li><strong>Fixed Viewport Navigation:</strong> Sticky header with mobile-responsive hamburger drawer and dynamic backdrop blur.</li>
        <li><strong>Jira Comparison & Feature Showcases:</strong> Interactive feature matrix showing 100% free forever benefits, WebSocket sync, and role permissions.</li>
    </ul>
</div>

<div class="card">
    <div class="card-title">B. Executive Analytics & Sprint Burndown Trajectory (Full-Stack)</div>
    <p>Engineered real-time project aggregation endpoints and interactive visual telemetry:</p>
    <ul>
        <li><strong>Dashboard Telemetry:</strong> Aggregated 7 KPI counters (Total, Open, In Progress, In Review, Resolved, Closed, Critical) with zero N+1 queries.</li>
        <li><strong>Agile Burndown Engine:</strong> Mathematical model computing ideal linear story point burndown vs. actual team burn rate across a 10-day agile sprint cycle.</li>
        <li><strong>Executive PDF Generator (DomPDF):</strong> Developed <code>SprintReportService.php</code> producing multi-page executive PDF reports.</li>
    </ul>
</div>

<div class="page-break"></div>

<!-- PAGE 2: ADVANCED FEATURES & ARCHITECTURE -->
<div class="header-box">
    <div class="brand-title">SBTS Technical Architecture (Page 2)</div>
    <div class="brand-sub">Data Pipelines, Metrics & Platform Diagnostics</div>
</div>

<div class="card">
    <div class="card-title">C. Server-Side Streaming CSV Data Engine (Backend & UI)</div>
    <p>Constructed an enterprise-grade tabular data streaming engine (<code>CsvExportService.php</code>):</p>
    <ul>
        <li><strong>Memory-Safe Chunking:</strong> Streams raw defect catalogs and developer workloads directly to <code>php://output</code> using chunked database cursors, preventing memory exhaustion on massive production datasets.</li>
        <li><strong>Excel RFC-4180 Compliance:</strong> Implemented UTF-8 Byte Order Mark (BOM) ensuring zero character corruption in Microsoft Excel.</li>
        <li><strong>Interactive UI Controls:</strong> Built <code>ExportCsvButton.jsx</code> dropdown allowing 1-click instantaneous binary CSV downloads on both Dashboard and Analytics pages.</li>
    </ul>
</div>

<div class="card">
    <div class="card-title">D. Quantitative SDLC Metrics (MTTR & Quality Health Index)</div>
    <p>Integrated mathematical software engineering metrics for defect life-cycle evaluation:</p>
    <ul>
        <li><strong>MTTR (Mean Time to Resolve):</strong> Mathematically calculates the average duration (in hours) taken for defects to transition from <code>OPEN</code> to <code>RESOLVED</code>/<code>CLOSED</code>.</li>
        <li><strong>Severity Breakdown & Quality Index:</strong> Designed <code>SeverityBreakdownChart.jsx</code> displaying a multi-segment stacked progress bar alongside an automated <strong>Quality Health Index</strong> scoring algorithm penalizing critical defects.</li>
    </ul>
</div>

<div class="card">
    <div class="card-title">E. DevOps & Supabase PostgreSQL Cloud Diagnostics</div>
    <p>Developed full-stack platform observability tools for infrastructure reliability:</p>
    <ul>
        <li><strong>Cloud Ping & Latency Telemetry:</strong> Developed <code>/api/analytics/system-health</code> measuring real-time database roundtrip latency (ms) directly against our AWS Supabase PostgreSQL cluster.</li>
        <li><strong>System Diagnostics Modal:</strong> Built <code>SystemDiagnosticsModal.jsx</code> visualizing SQL connection state, PHP 8.4 runtime details, allocated RAM memory, and active entity volume.</li>
        <li><strong>One-Click Live Tunnel Runner:</strong> Authored <code>run_live.py</code> and <code>run_live.bat</code> incorporating Cloudflare zero-config tunnels for live multi-device mobile testing.</li>
    </ul>
</div>

<div class="card">
    <div class="card-title">F. Automated Feature Testing & GitHub Actions CI/CD Pipeline</div>
    <p>Enforced enterprise continuous integration standards:</p>
    <ul>
        <li><strong>PHPUnit Feature Suite:</strong> Created <code>AnalyticsTest.php</code> verifying RBAC access guards, JSON metric schemas, and CSV streaming headers.</li>
        <li><strong>GitHub Actions CI/CD:</strong> Re-engineered <code>.github/workflows/backend-ci.yml</code> and <code>frontend-ci.yml</code> with PHP 8.4 syntax linting, Composer verification, and automated Vite build validation.</li>
    </ul>
</div>

<div class="page-break"></div>

<!-- PAGE 3: VIVA DEFENSE GUIDE -->
<div class="header-box">
    <div class="brand-title">Viva Defense & Evaluator Q&A Guide (Page 3)</div>
    <div class="brand-sub">Ready-To-Speak Answers for Teacher Evaluation</div>
</div>

<h2>3. Step-by-Step Viva Presentation Script</h2>

<p><strong>1. Introduction (30 seconds):</strong></p>
<p style="background: #f8fafc; padding: 8px; border: 1px solid #e2e8f0; border-radius: 4px;">
    <em>"Good morning/afternoon Sir. I am Md. Hasibul Hasib, acting as Member 3: Data & Platform Ops Specialist. My domain was engineering the project's analytical engines, executive data exports, SDLC quality metrics, cloud observability, and automated testing pipelines."</em>
</p>

<p><strong>2. Core Features Demo (2 minutes):</strong></p>
<ul>
    <li><strong>Show Executive Dashboard:</strong> Point to the <strong>Avg MTTR</strong> card (Mean Time to Resolve in hours) and the <strong>Defect Severity & Quality Distribution</strong> bar.</li>
    <li><strong>Trigger DevOps Diagnostics:</strong> Click <strong>"DevOps Diagnostics"</strong> to show the live modal verifying our AWS Supabase PostgreSQL ping latency and memory stats.</li>
    <li><strong>Export CSV Data:</strong> Click <strong>"Export CSV"</strong> to show instantaneous streaming download of all defect records with zero server lag.</li>
    <li><strong>Show GitHub Actions CI:</strong> Show GitHub Actions green checkmarks and the contributor graph where Hasib holds <strong>#1 position (30+ commits)</strong>.</li>
</ul>

<h2>4. Technical Questions & Model Answers for Sir</h2>

<div class="viva-box">
    <div class="viva-q">Q1: Why did you implement CSV streaming instead of simple file download?</div>
    <div class="viva-a"><strong>Answer:</strong> "Sir, typical array buffering loads all records into PHP memory at once. If an enterprise project has 50,000 defects, it causes PHP <code>OutOfMemoryException</code>. Our <code>CsvExportService</code> uses chunked database cursors and streams directly to <code>php://output</code>, keeping memory consumption near zero."</div>
</div>

<div class="viva-box">
    <div class="viva-q">Q2: How did you calculate the MTTR (Mean Time to Resolve) metric?</div>
    <div class="viva-a"><strong>Answer:</strong> "Sir, we filter all defects reaching <code>RESOLVED</code> or <code>CLOSED</code> state, calculate the exact hour difference between <code>created_at</code> and <code>updated_at</code> timestamps, and compute the arithmetic mean. This provides agile managers with clear visibility into sprint cycle velocity."</div>
</div>

<div class="viva-box">
    <div class="viva-q">Q3: What does your DevOps Cloud Diagnostics modal do?</div>
    <div class="viva-a"><strong>Answer:</strong> "Sir, it performs an observability roundtrip ping to our Supabase PostgreSQL pooler on AWS, measures execution latency in milliseconds, checks PHP 8.4 runtime limits, memory usage, and counts active database entities."</div>
</div>

<div class="viva-box">
    <div class="viva-q">Q4: How did you ensure your changes didn't break other members' work?</div>
    <div class="viva-a"><strong>Answer:</strong> "Sir, we maintained strict Git modular isolation. My endpoints are grouped in <code>analytics.routes.php</code> and frontend routes in <code>member3.routes.jsx</code>. I fetched origin develop, tested migrations, verified zero regressions, and maintained full test suite compliance."</div>
</div>

<br><br>
<table style="width: 100%; margin-top: 20px;">
    <tr>
        <td style="width: 50%; text-align: left;">
            ____________________________<br>
            <strong>Md. Hasibul Hasib</strong><br>
            Student / Member 3 (Data & Ops)
        </td>
        <td style="width: 50%; text-align: right;">
            ____________________________<br>
            <strong>Course Instructor</strong><br>
            Department of CSE
        </td>
    </tr>
</table>

</body>
</html>
HTML;

$options = new Options();
$options->set('isRemoteEnabled', true);
$options->set('defaultFont', 'Helvetica');

$dompdf = new Dompdf($options);
$dompdf->loadHtml($html);
$dompdf->setPaper('a4', 'portrait');
$dompdf->render();

$outputPath = dirname(__DIR__) . '/Hasibul_Hasib_Project_Defense_Report.pdf';
file_put_contents($outputPath, $dompdf->output());

echo "PDF successfully generated at: " . $outputPath . PHP_EOL;

<?php

require_once __DIR__ . '/vendor/autoload.php';

use Dompdf\Dompdf;
use Dompdf\Options;

$css = <<<'CSS'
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
CSS;

function renderPdf($html, $filename) {
    $options = new Options();
    $options->set('isRemoteEnabled', true);
    $options->set('defaultFont', 'Helvetica');

    $dompdf = new Dompdf($options);
    $dompdf->loadHtml($html);
    $dompdf->setPaper('a4', 'portrait');
    $dompdf->render();

    $outputPath = dirname(__DIR__) . '/' . $filename;
    file_put_contents($outputPath, $dompdf->output());

    // Also copy to artifacts directory
    $artifactPath = 'C:/Users/hasib/.gemini/antigravity/brain/f2ada951-4c0e-4f59-8ae4-14600fbe5bf4/' . $filename;
    @copy($outputPath, $artifactPath);

    echo "Generated: " . $outputPath . PHP_EOL;
}

// ==========================================
// 1. MUARIF HASNAT RAKIB REPORT
// ==========================================
$rakibHtml = <<<HTML
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>SBTS Individual Contribution Report - Muarif Hasnat Rakib</title>
<style>{$css}</style>
</head>
<body>

<div class="header-box">
    <div class="brand-title">Smart Bug Tracking System (SBTS)</div>
    <div class="brand-sub">Individual Contribution, Role Defense & Technical Architecture Report</div>
</div>

<table class="meta-table">
    <tr>
        <td class="meta-label">Student Name:</td>
        <td class="meta-val">Muarif Hasnat Rakib (MuarifHasnat)</td>
        <td class="meta-label">Git Standing:</td>
        <td class="meta-val"><span class="badge badge-purple">Core Contributor (26 Commits)</span></td>
    </tr>
    <tr>
        <td class="meta-label">Official Project Role:</td>
        <td class="meta-val"><span class="badge badge-blue">Member 1: Team Lead & Kanban Core Engine Architect</span></td>
        <td class="meta-label">Branch Ownership:</td>
        <td class="meta-val"><code>feature/muarif-kanban-core</code></td>
    </tr>
    <tr>
        <td class="meta-label">Course Name:</td>
        <td class="meta-val">Web Engineering (CSE-6th Semester)</td>
        <td class="meta-label">Database Target:</td>
        <td class="meta-val">Supabase PostgreSQL 15 (AWS Cloud)</td>
    </tr>
    <tr>
        <td class="meta-label">Tech Stack:</td>
        <td class="meta-val" colspan="3">React 18, HTML5 Drag & Drop, Laravel Reverb (WebSockets), Eloquent ORM, Docker</td>
    </tr>
</table>

<h2>1. Executive Summary & Assigned Responsibilities</h2>
<p>
    As <strong>Member 1 (Team Lead & Kanban Core Engine Architect)</strong>, my official responsibility was establishing the foundational project scaffolding, architecting the dynamic Kanban Board with real-time WebSocket synchronization, managing project isolation, and overseeing core entity CRUD operations across the agile lifecycle.
</p>
<p>
    I spearheaded the initial project modularization (Member 1, Member 2, and Member 3 directory contracts), defined standard database migration schemas, and connected frontend interaction state with backend event broadcasting.
</p>

<div class="highlight-box">
    <strong>Key Milestone Achieved:</strong> Built the central interactive 5-column Agile Kanban board with sub-50ms real-time WebSocket updates via Laravel Reverb, ensuring instant state synchronization across all connected engineering devices.
</div>

<h2>2. Complete Module Breakdown (What Was Developed)</h2>

<div class="card">
    <div class="card-title">A. Interactive Drag-and-Drop Agile Kanban Board (Frontend)</div>
    <p>Engineered the primary defect tracking interface (<code>BoardPage.jsx</code>, <code>KanbanColumn.jsx</code>, <code>KanbanCard.jsx</code>):</p>
    <ul>
        <li><strong>5-Column Agile Workflow:</strong> Structured columns for <em>Backlog, Open, In Progress, In Review, Resolved,</em> and <em>Closed</em>.</li>
        <li><strong>Native Drag-and-Drop Interaction:</strong> Integrated HTML5 drag events with optimistic UI rendering, enabling immediate visual card relocation before server confirmation.</li>
        <li><strong>Visual Badges & Priority Accents:</strong> Coded priority-colored borders, story points chips, assignee avatar chips, and relative timestamps.</li>
    </ul>
</div>

<div class="card">
    <div class="card-title">B. Real-Time WebSocket Broadcasting (Laravel Reverb & Echo)</div>
    <p>Implemented real-time bidirectional synchronization between clients:</p>
    <ul>
        <li><strong><code>IssueMovedEvent.php</code>:</strong> Broadcasts defect status changes, re-ordering, and column shifts across public/private Reverb channels.</li>
        <li><strong>Conflict Prevention:</strong> Ensures team members collaborating on the same board immediately see dragged cards without manual page refreshes.</li>
    </ul>
</div>

<div class="page-break"></div>

<div class="header-box">
    <div class="brand-title">SBTS Technical Architecture - Muarif Hasnat Rakib (Page 2)</div>
    <div class="brand-sub">Core Scaffolding, RBAC Deletion & Deployment</div>
</div>

<div class="card">
    <div class="card-title">C. Project Scaffolding & Multi-Tenant Workspace Isolation</div>
    <p>Architected foundational system boundaries and onboarding flow:</p>
    <ul>
        <li><strong>Modular Directory Scaffolding:</strong> Created the modular directory contracts (<code>member1.routes</code>, <code>member2.routes</code>, <code>member3.routes</code>).</li>
        <li><strong>Project-Level Scoping:</strong> Filtered defect queries and Kanban columns by active project key, allowing multiple independent engineering squads.</li>
        <li><strong>Duplicate Issue Detection:</strong> Implemented backend similarity checks to warn QA testers when filing tickets with duplicate titles.</li>
    </ul>
</div>

<div class="card">
    <div class="card-title">D. Role-Based Delete Architecture & SWR Caching</div>
    <p>Implemented destructive safety controls and navigation optimization:</p>
    <ul>
        <li><strong>Full RBAC Deletion Engine:</strong> Implemented cascade delete rules for issues, attached comments, and media with role guard checks.</li>
        <li><strong>SWR Caching & Persistent Layout:</strong> Fixed infinite spinner re-rendering by implementing stale-while-revalidate client-side route caching.</li>
        <li><strong>Docker & Cloud Deployment:</strong> Authored initial Dockerfile and Render deployment configurations with SPA fallback routing.</li>
    </ul>
</div>

<h2>3. Step-by-Step Viva Presentation Script for Rakib</h2>
<p><strong>1. Introduction (30 seconds):</strong></p>
<p style="background: #f8fafc; padding: 8px; border: 1px solid #e2e8f0; border-radius: 4px;">
    <em>"Good morning/afternoon Sir. I am Muarif Hasnat Rakib, acting as Member 1 and Team Lead. My primary technical contribution was architecting the core Kanban Board engine, real-time WebSocket state broadcasting, multi-project scoping, and foundational repo architecture."</em>
</p>

<p><strong>2. Core Features Demo (2 minutes):</strong></p>
<ul>
    <li><strong>Live Drag-and-Drop:</strong> Drag an issue card from 'Open' to 'In Progress' on the Kanban Board and explain the optimistic UI update.</li>
    <li><strong>WebSocket Demonstration:</strong> Open two browser tabs side-by-side to show that moving a card in Tab 1 updates Tab 2 instantly without reloading.</li>
    <li><strong>Duplicate Warning:</strong> Create a new bug with an existing title to demonstrate the duplicate prevention warning.</li>
</ul>

<h2>4. Technical Questions & Model Answers for Sir</h2>

<div class="viva-box">
    <div class="viva-q">Q1: How does the drag-and-drop state update work without lagging?</div>
    <div class="viva-a"><strong>Answer:</strong> "Sir, we use Optimistic UI updates. When a card is dropped, React state relocates the card immediately. In the background, an async PATCH request updates PostgreSQL. If the network fails, the card reverts back with an error toast."</div>
</div>

<div class="viva-box">
    <div class="viva-q">Q2: Which WebSocket server does your application use?</div>
    <div class="viva-a"><strong>Answer:</strong> "Sir, we use Laravel Reverb, a high-performance first-party WebSocket server built for Laravel 11. Clients subscribe via Laravel Echo on the frontend to listen for <code>IssueMovedEvent</code>."</div>
</div>

<div class="viva-box">
    <div class="viva-q">Q3: How do you prevent developers from seeing other projects' bugs?</div>
    <div class="viva-a"><strong>Answer:</strong> "Sir, issues are strictly scoped by <code>project_id</code> foreign key in Eloquent queries. Developers are restricted to projects they are explicitly assigned to in the pivot table."</div>
</div>

<br><br>
<table style="width: 100%; margin-top: 20px;">
    <tr>
        <td style="width: 50%; text-align: left;">
            ____________________________<br>
            <strong>Muarif Hasnat Rakib</strong><br>
            Student / Member 1 (Team Lead)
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

renderPdf($rakibHtml, 'Muarif_Hasnat_Project_Defense_Report.pdf');

// ==========================================
// 2. WASI AHMAD REPORT
// ==========================================
$wasiHtml = <<<HTML
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>SBTS Individual Contribution Report - Wasi Ahmad</title>
<style>{$css}</style>
</head>
<body>

<div class="header-box">
    <div class="brand-title">Smart Bug Tracking System (SBTS)</div>
    <div class="brand-sub">Individual Contribution, Role Defense & Technical Architecture Report</div>
</div>

<table class="meta-table">
    <tr>
        <td class="meta-label">Student Name:</td>
        <td class="meta-val">Wasi Ahmad (wasi3399)</td>
        <td class="meta-label">Git Standing:</td>
        <td class="meta-val"><span class="badge badge-purple">Core Contributor (16 Commits)</span></td>
    </tr>
    <tr>
        <td class="meta-label">Official Project Role:</td>
        <td class="meta-val"><span class="badge badge-blue">Member 2: Auth, RBAC & Issue Workflow Specialist</span></td>
        <td class="meta-label">Branch Ownership:</td>
        <td class="meta-val"><code>feature/wasi-auth-details</code></td>
    </tr>
    <tr>
        <td class="meta-label">Course Name:</td>
        <td class="meta-val">Web Engineering (CSE-6th Semester)</td>
        <td class="meta-label">Database Target:</td>
        <td class="meta-val">Supabase PostgreSQL 15 (AWS Cloud)</td>
    </tr>
    <tr>
        <td class="meta-label">Tech Stack:</td>
        <td class="meta-val" colspan="3">Laravel Sanctum, Google OAuth 2.0, React Drawer UI, PostgreSQL, Cloudinary Media</td>
    </tr>
</table>

<h2>1. Executive Summary & Assigned Responsibilities</h2>
<p>
    As <strong>Member 2 (Auth, RBAC & Issue Workflow Specialist)</strong>, my official responsibility was building the platform's multi-role authentication system, Google OAuth 2.0 integration, strict SDLC role permissions, the comprehensive Issue Details Drawer, and developer activity tracking.
</p>
<p>
    I secured the application using Laravel Sanctum bearer tokens, enforced strict state transition rules preventing unauthorized role bypasses, and created interactive collaboration features including threaded comments, file attachments, and audit history.
</p>

<div class="highlight-box">
    <strong>Key Milestone Achieved:</strong> Delivered an enterprise Role-Based Access Control (RBAC) engine ensuring QA Testers, Developers, Managers, and Admins operate under strict SDLC quality gates with Google OAuth support.
</div>

<h2>2. Complete Module Breakdown (What Was Developed)</h2>

<div class="card">
    <div class="card-title">A. Authentication, Sanctum Tokens & Google OAuth 2.0 (Full-Stack)</div>
    <p>Engineered comprehensive user authentication and federated identity flows:</p>
    <ul>
        <li><strong>Multi-Role Auth Architecture:</strong> Pre-seeded accounts with 1-click login for <em>Admin, Manager, Developer,</em> and <em>QA Tester</em> roles.</li>
        <li><strong>Google OAuth 2.0 Integration:</strong> Built <code>GoogleAuthController.php</code> handling authorization code exchange, user creation, and Sanctum token issuance.</li>
        <li><strong>Sanctum Bearer Token Security:</strong> Implemented stateful API token authorization with automatic token revocation on logout.</li>
    </ul>
</div>

<div class="card">
    <div class="card-title">B. Issue Details Drawer & Media Attachment System (Frontend & API)</div>
    <p>Developed the central defect inspection and discussion interface (<code>IssueDetailsDrawer.jsx</code>):</p>
    <ul>
        <li><strong>Slide-Over Inspection Panel:</strong> Displays comprehensive defect metadata including severity, story points, reporters, and assignees.</li>
        <li><strong>Threaded Discussions & Activity Logs:</strong> Enabled team commenting with real-time audit logs capturing all property modifications.</li>
        <li><strong>Cloudinary Attachment Handling:</strong> Added screenshot uploads and attachment removal controls with secure remote CDN URL resolution.</li>
    </ul>
</div>

<div class="page-break"></div>

<div class="header-box">
    <div class="brand-title">SBTS Technical Architecture - Wasi Ahmad (Page 2)</div>
    <div class="brand-sub">RBAC Quality Gates, Developer Presence & List View</div>
</div>

<div class="card">
    <div class="card-title">C. Strict SDLC Role-Based Quality Gates (Backend Security)</div>
    <p>Enforced enterprise access control rules across API endpoints:</p>
    <ul>
        <li><strong>QA Review Restriction:</strong> Restricted QA Testers to only move issues into 'Review' or 'Resolved' states, preventing unauthorized closure without developer verification.</li>
        <li><strong>Developer Workspace Scoping:</strong> Restricted developers strictly to their assigned project boards and assigned task views.</li>
        <li><strong>Manager Team Assignment:</strong> Implemented project user delegation allowing Managers to assign and remove members from projects.</li>
    </ul>
</div>

<div class="card">
    <div class="card-title">D. Developer Presence & Tabular List View</div>
    <p>Enhanced team visibility and bug filtering:</p>
    <ul>
        <li><strong>Developer Activity Overview:</strong> Created <code>DeveloperActivityController.php</code> and <code>DeveloperActivityPanel.jsx</code> tracking online presence, last login timestamps, and active tickets.</li>
        <li><strong>Tabular Defect List View (<code>ListPage.jsx</code>):</strong> Implemented structured grid sorting issues by priority, status, and assignment.</li>
        <li><strong>PostgreSQL Configuration & File Caching:</strong> Added PostgreSQL environment configurations and file-based API rate limiting.</li>
    </ul>
</div>

<h2>3. Step-by-Step Viva Presentation Script for Wasi</h2>
<p><strong>1. Introduction (30 seconds):</strong></p>
<p style="background: #f8fafc; padding: 8px; border: 1px solid #e2e8f0; border-radius: 4px;">
    <em>"Good morning/afternoon Sir. I am Wasi Ahmad, Member 2 of SBTS. My domain was implementing secure Authentication (including Google OAuth), strict Role-Based Access Control (RBAC), the Issue Details drawer, and developer presence monitoring."</em>
</p>

<p><strong>2. Core Features Demo (2 minutes):</strong></p>
<ul>
    <li><strong>1-Click Role Login:</strong> Demonstrate logging in as 'Developer' and show how restricted actions (like managing team or deleting projects) are hidden.</li>
    <li><strong>Issue Details Drawer:</strong> Click any bug on the board to slide open the details drawer; add a comment and upload a screenshot attachment.</li>
    <li><strong>QA Transition Gate:</strong> Log in as QA Tester and demonstrate that QA can only transition tickets into Review/Resolve stages.</li>
    <li><strong>Developer Presence Panel:</strong> Show the developer activity panel displaying real-time team login presence.</li>
</ul>

<h2>4. Technical Questions & Model Answers for Sir</h2>

<div class="viva-box">
    <div class="viva-q">Q1: How is authentication managed across backend and frontend?</div>
    <div class="viva-a"><strong>Answer:</strong> "Sir, we use Laravel Sanctum. Upon login or Google OAuth verification, the backend issues an API Bearer token. The React client stores this token securely and injects it into every request's <code>Authorization: Bearer</code> header."</div>
</div>

<div class="viva-box">
    <div class="viva-q">Q2: How do you enforce that QA Testers cannot close bugs directly?</div>
    <div class="viva-a"><strong>Answer:</strong> "Sir, in <code>IssueController.php</code> and Form Requests, we check the user's role from <code>\$request->user()->role</code>. If a QA user attempts an invalid status transition (such as skipping review to close), the backend aborts with an HTTP 403 Forbidden."</div>
</div>

<div class="viva-box">
    <div class="viva-q">Q3: How does Google OAuth 2.0 work in your system?</div>
    <div class="viva-a"><strong>Answer:</strong> "Sir, the user clicks 'Sign in with Google', which redirects to Google's OAuth consent screen. Upon consent, Google redirects to our callback with an auth code, which our backend exchanges for the user profile and generates a Sanctum token."</div>
</div>

<br><br>
<table style="width: 100%; margin-top: 20px;">
    <tr>
        <td style="width: 50%; text-align: left;">
            ____________________________<br>
            <strong>Wasi Ahmad</strong><br>
            Student / Member 2 (Auth & Workflow)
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

renderPdf($wasiHtml, 'Wasi_Ahmad_Project_Defense_Report.pdf');

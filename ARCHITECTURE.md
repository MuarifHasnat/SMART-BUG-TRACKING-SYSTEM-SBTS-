# Smart Bug Tracking System (SBTS) - System Architecture & Engineering Blueprint

This document details the complete technical architecture, component interactions, database schema, real-time event pipeline, and division of engineering responsibilities for the Smart Bug Tracking System (SBTS).

---

## 1. High-Level System Architecture

SBTS is designed with a decoupled client-server architecture enforcing strict modular boundaries:
- **Frontend Layer:** React 18 SPA built with Vite, Tailwind CSS, React Router v6, and Laravel Echo (Pusher protocol).
- **Backend API Layer:** Laravel 11 application providing RESTful JSON endpoints, Sanctum token authentication, and modular route loaders.
- **Real-Time WebSocket Layer:** Laravel Reverb powering bidirectional broadcast events for instantaneous board sync.
- **Database Layer:** PostgreSQL (hosted on Supabase) storing relational entities with ACID transaction guarantees.
- **File Storage:** Cloudinary CDN for attachments with local disk fallback.

```mermaid
flowchart TD
    subgraph ClientLayer["🖥️ Frontend Client (React 18 + Vite)"]
        UI_Kanban["Kanban Board\n(Drag & Drop)"]
        UI_Drawer["Issue Details Drawer\n& Comments Stream"]
        UI_Analytics["Analytics & Metrics\n(Burndown / Workload)"]
        UI_Auth["Auth & Project\nOnboarding Flow"]
        EchoClient["Laravel Echo Client\n(WebSocket Listener)"]
    end

    subgraph Gateway["🌐 Networking & Protocols"]
        HTTPS["HTTP / REST API (Bearer Sanctum)"]
        WSS["WebSocket (Reverb Protocol :8080)"]
    end

    subgraph BackendLayer["⚙️ Backend API (Laravel 11)"]
        RouteModules["Modular Route Loaders\n(issues, auth, analytics)"]
        Controllers["Controllers\n- IssueController\n- AuthController\n- ProjectController\n- CommentController\n- AttachmentController\n- AnalyticsController"]
        Services["Domain Services\n- SprintReportService (DomPDF)\n- CloudinaryService\n- GeminiService (AI)"]
        Events["Events & Broadcasts\n- IssueMovedEvent\n- NewCommentEvent"]
    end

    subgraph InfraLayer["🗄️ Infrastructure & Storage"]
        ReverbServer["Laravel Reverb Server\n(Event Broadcasting)"]
        PostgresDB[("PostgreSQL / Supabase\n(Users, Projects, Issues,\nComments, Attachments, Logs)")]
        CloudinaryCDN["Cloudinary Media / Local Storage\n(Screenshots & Logs)"]
    end

    UI_Kanban -->|HTTPS REST| RouteModules
    UI_Drawer -->|HTTPS REST| RouteModules
    UI_Analytics -->|HTTPS REST| RouteModules
    UI_Auth -->|HTTPS REST| RouteModules

    RouteModules --> Controllers
    Controllers --> Services
    Controllers --> PostgresDB
    Controllers --> Events

    Events -->|Internal Socket| ReverbServer
    ReverbServer -->|WSS Broadcast| EchoClient
    EchoClient -.->|State Update| UI_Kanban
    EchoClient -.->|State Update| UI_Drawer

    Services --> PostgresDB
    Services --> CloudinaryCDN
```

---

## 2. Team Domains & Module Isolation Strategy

To ensure zero git merge conflicts during parallel feature development, the codebase implements strict modular directory isolation:

```mermaid
graph TD
    subgraph Members["👥 Team Domain Allocations"]
        M1["Member 1: Muarif (Team Lead & Real-Time)\nBranch: feature/muarif-kanban-core"]
        M2["Member 2: Wasi (Auth & Security Specialist)\nBranch: feature/wasi-auth-details"]
        M3["Member 3: Hasib (Data & Platform Ops)\nBranch: feature/hasib-analytics-ops"]
    end

    subgraph M1_Scope["Muarif's Isolated Scope"]
        M1_FE["frontend/src/components/kanban/*\nfrontend/src/hooks/useKanban.js\nfrontend/src/pages/BoardPage.jsx\nfrontend/src/routes/modules/member1.routes.jsx"]
        M1_BE["backend/app/Http/Controllers/IssueController.php\nbackend/app/Events/IssueMovedEvent.php\nbackend/routes/modules/issues.routes.php"]
    end

    subgraph M2_Scope["Wasi's Isolated Scope"]
        M2_FE["frontend/src/components/issues/*\nfrontend/src/context/AuthContext.jsx\nfrontend/src/pages/LoginPage.jsx\nfrontend/src/pages/RegisterPage.jsx\nfrontend/src/pages/CreateProjectPage.jsx\nfrontend/src/pages/AssignTeamPage.jsx\nfrontend/src/routes/modules/member2.routes.jsx"]
        M2_BE["backend/app/Http/Controllers/AuthController.php\nbackend/app/Http/Controllers/CommentController.php\nbackend/app/Http/Controllers/AttachmentController.php\nbackend/app/Http/Controllers/ProjectController.php\nbackend/app/Events/NewCommentEvent.php\nbackend/routes/modules/auth.routes.php"]
    end

    subgraph M3_Scope["Hasib's Isolated Scope (Active Focus)"]
        M3_FE["frontend/src/components/analytics/* (Burndown, Breakdown, PDF)\nfrontend/src/components/dashboard/* (MetricCards, WorkloadGrid)\nfrontend/src/pages/DashboardPage.jsx\nfrontend/src/pages/AnalyticsPage.jsx\nfrontend/src/pages/SprintPlanningPage.jsx\nfrontend/src/pages/TeamPage.jsx\nfrontend/src/services/analyticsService.js\nfrontend/src/routes/modules/member3.routes.jsx"]
        M3_BE["backend/app/Http/Controllers/AnalyticsController.php\nbackend/app/Http/Controllers/AdminController.php\nbackend/app/Services/SprintReportService.php\nbackend/resources/views/reports/sprint-pdf.blade.php\nbackend/routes/modules/analytics.routes.php\nbackend/Dockerfile"]
    end

    M1 --> M1_Scope
    M2 --> M2_Scope
    M3 --> M3_Scope
```

---

## 3. Database Entity-Relationship (ER) Schema

```mermaid
erDiagram
    USERS ||--o{ ISSUES : "reports (reporter_id)"
    USERS ||--o{ ISSUES : "assigned (assignee_id)"
    USERS ||--o{ COMMENTS : "writes"
    USERS ||--o{ ATTACHMENTS : "uploads"
    USERS ||--o{ ACTIVITY_LOGS : "triggers"

    PROJECTS ||--o{ ISSUES : "contains"

    ISSUES ||--o{ COMMENTS : "has"
    ISSUES ||--o{ ATTACHMENTS : "includes"
    ISSUES ||--o{ ACTIVITY_LOGS : "logs"

    USERS {
        bigint id PK
        string name
        string email UK
        string password
        enum role "ADMIN | PROJECT_MANAGER | DEVELOPER | QA_TESTER"
        timestamp created_at
        timestamp updated_at
    }

    PROJECTS {
        bigint id PK
        string name
        string key UK
        text description
        timestamp created_at
        timestamp updated_at
    }

    ISSUES {
        bigint id PK
        bigint project_id FK
        bigint reporter_id FK
        bigint assignee_id FK
        string title
        text description
        enum status "OPEN | IN_PROGRESS | IN_REVIEW | RESOLVED | CLOSED"
        enum priority "LOW | MEDIUM | HIGH | CRITICAL"
        integer story_points "Default: 1"
        integer order_index
        timestamp created_at
        timestamp updated_at
    }

    COMMENTS {
        bigint id PK
        bigint issue_id FK
        bigint user_id FK
        text body
        timestamp created_at
        timestamp updated_at
    }

    ATTACHMENTS {
        bigint id PK
        bigint issue_id FK
        bigint user_id FK
        string name
        string path
        string mime_type
        bigint size
        timestamp created_at
        timestamp updated_at
    }

    ACTIVITY_LOGS {
        bigint id PK
        bigint issue_id FK
        bigint user_id FK
        string action
        text details
        timestamp created_at
        timestamp updated_at
    }
```

---

## 4. Role-Based Workflow & State Machine

```mermaid
stateDiagram-v2
    [*] --> OPEN: QA Tester / PM creates issue
    OPEN --> IN_PROGRESS: Developer picks up task
    IN_PROGRESS --> IN_REVIEW: Developer submits PR / passes code
    IN_REVIEW --> RESOLVED: Code review approved & verified
    RESOLVED --> CLOSED: QA Tester verifies bug fix in staging
    RESOLVED --> OPEN: QA Re-opens (Bug persists)
    IN_REVIEW --> IN_PROGRESS: Changes requested

    note right of CLOSED
        ⚠️ Developers CANNOT directly transition cards to CLOSED.
        Enforced on frontend (BoardPage) and backend policy.
        Must be closed by QA_TESTER or PROJECT_MANAGER.
    end note
```

---

## 5. Real-Time Broadcast Pipeline

```mermaid
sequenceDiagram
    autonumber
    actor Dev as Developer (Browser A)
    participant ClientA as React App (A)
    participant API as Laravel 11 API
    participant DB as PostgreSQL (Supabase)
    participant Reverb as Laravel Reverb Server
    actor QA as QA Tester (Browser B)
    participant ClientB as React App (B)

    Dev->>ClientA: Drags card from "Open" to "In Progress"
    ClientA->>API: PATCH /api/issues/{id}/status {status: "IN_PROGRESS", order_index: 0}
    API->>DB: DB::transaction: update status & reorder order_index
    API->>Reverb: Broadcast IssueMovedEvent (Channel: issues.{projectId})
    API-->>ClientA: 200 OK (New issue state)
    Reverb-->>ClientB: WebSocket push: IssueMovedEvent payload
    ClientB->>ClientB: useKanban hook receives event -> Updates local column state without page refresh!
    ClientB-->>QA: Card moves to "In Progress" on QA's screen instantly
```

---

## 6. Analytics & DomPDF Engine Architecture (Hasib's Core Domain)

```mermaid
flowchart LR
    subgraph DataSources["Input Data"]
        IssuesDB["Issues Table\n(status, story_points, dates)"]
        UsersDB["Users Table\n(assignees, roles)"]
        LogsDB["ActivityLogs Table\n(transitions, resolutions)"]
    end

    subgraph AnalyticsEngine["Analytics Controller & Services"]
        AC["AnalyticsController"]
        MetricsCalc["Calculators:\n- Velocity (Completed SP / Sprint)\n- Status Breakdown (Counts & %)\n- Burndown Points (Ideal vs Actual)\n- Workload by Assignee"]
        PDFService["SprintReportService (DomPDF)"]
    end

    subgraph Presentations["Frontend & Export Output"]
        MetCards["MetricCards (Summary KPI Counters)"]
        BurnChart["BurndownChart (SVG Line Chart)"]
        WorkGrid["WorkloadGrid (Team allocation)"]
        PDFDoc["sprint-report.pdf (Streamed Binary PDF)"]
    end

    IssuesDB --> AC
    UsersDB --> AC
    LogsDB --> AC

    AC --> MetricsCalc
    AC --> PDFService

    MetricsCalc -->|GET /api/analytics/dashboard| MetCards
    MetricsCalc -->|GET /api/analytics/burndown| BurnChart
    MetricsCalc -->|GET /api/analytics/dashboard| WorkGrid
    PDFService -->|GET /api/reports/sprint/pdf| PDFDoc
```

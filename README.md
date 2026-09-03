# Smart Bug Tracking System (SBTS)

An enterprise-grade, modular issue and defect tracking platform with real-time synchronization, role-based workflows, dynamic analytics, and AI debugging capabilities.

---

## 1. Team & Domain Ownership

| Member | Role | Core Domain & Modules | Dedicated Branch |
| :--- | :--- | :--- | :--- |
| **Member 1 (Muarif)** | Team Lead & Real-Time Specialist | Kanban Engine, Card State Transitions, WebSocket Sync, Duplicate Bug Alert Engine | `feature/muarif-kanban-core` |
| **Member 2 (Wasi)** | Auth & Security Specialist | Sanctum Authentication, RBAC, Issue Details Drawer, Cloudinary Uploads, Comments Stream[cite: 1] | `feature/wasi-auth-details` |
| **Member 3 (Hasib)** | Data & Platform Ops Specialist | PostgreSQL Schema (Supabase), Sprint Velocity/Burndown, DomPDF Engine, DevOps & CI/CD[cite: 1] | `feature/hasib-analytics-ops` |

---

## 2. Project Architecture & Modular Conventions

To guarantee zero merge conflicts, the codebase enforces strict modular directory isolation[cite: 1]:

* **Backend Routing Isolation:** `backend/routes/api.php` automatically parses modular files located in `backend/routes/modules/`[cite: 1].
* **Frontend Routing Isolation:** `frontend/src/routes/AppRoutes.jsx` dynamically merges module arrays exported from `frontend/src/routes/modules/`[cite: 1].
* **Scope Discipline:** Developers strictly modify allocated files specified in the engineering plan[cite: 1].

---

## 3. Git Workflow & Branching Strategy

```text
       feature/muarif-kanban-core ──┐
       feature/wasi-auth-details  ──┼──> [PR + Code Review] ──> develop ──> [Release] ──> main
       feature/hasib-analytics-ops ─┘
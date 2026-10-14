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
---

## 4. Local setup

1. Keep your existing `backend/.env` so its database credentials remain in place. If you do not have one, copy `backend/.env.example` to `backend/.env` and fill in your Supabase PostgreSQL host, username, and password. Generate an app key only if `APP_KEY` is empty with `php backend/artisan key:generate`.
2. Install backend dependencies and initialize the database:

   ```sh
   composer install --working-dir=backend
   php backend/artisan migrate --seed
   php backend/artisan storage:link
   ```

3. Start the API and Reverb server in separate terminals:

   ```sh
   php backend/artisan serve
   php backend/artisan reverb:start
   ```

4. Copy `frontend/.env.example` to `frontend/.env`, then run `npm install` and `npm run dev` from `frontend/`.

The seeded development login is `admin@sbts.local` with password `password123`. Change or remove this account before using a deployed environment. Issue attachments use local public storage by default; set `CLOUDINARY_CLOUD_NAME` and `CLOUDINARY_UPLOAD_PRESET` to use an unsigned Cloudinary upload preset.

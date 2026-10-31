import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  IconKanban,
  IconDashboard,
  IconAnalytics,
  IconSprint,
  IconTeam,
  IconBug,
  IconUser,
  IconCheck,
} from '../components/common/Icons';

export default function LandingPage() {
  const { user, authenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('developer');

  return (
    <div className="min-h-screen bg-[#0A0F1D] text-slate-100 font-sans selection:bg-blue-600 selection:text-white relative overflow-hidden">
      {/* Professional Tech Enterprise Subtle Gradients (Clean Modern SaaS Palette) */}
      <div className="absolute top-[-8rem] left-1/2 -translate-x-1/2 w-[55rem] h-[30rem] rounded-full bg-gradient-to-tr from-blue-700/20 via-sky-600/15 to-indigo-600/10 blur-[130px] pointer-events-none -z-10" />
      <div className="absolute top-[32rem] -left-[10rem] w-[32rem] h-[32rem] rounded-full bg-blue-900/15 blur-[140px] pointer-events-none -z-10" />
      <div className="absolute top-[60rem] -right-[12rem] w-[38rem] h-[38rem] rounded-full bg-sky-900/15 blur-[150px] pointer-events-none -z-10" />
      <div className="absolute bottom-10 left-1/3 w-[30rem] h-[30rem] rounded-full bg-indigo-900/15 blur-[130px] pointer-events-none -z-10" />

      {/* Subtle Engineering Blueprint Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b1a_1px,transparent_1px),linear-gradient(to_bottom,#1e293b1a_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] -z-10 pointer-events-none" />

      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#0A0F1D]/80 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Professional Tech Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-blue-500/25 ring-1 ring-blue-400/40 group-hover:scale-105 transition duration-300">
                <div className="w-5 h-5 rounded-full border-2 border-white flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-white" />
                </div>
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-[#0A0F1D]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg tracking-wider text-white">SBTS</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-blue-500/15 text-sky-300 border border-blue-500/30 uppercase tracking-widest">
                  PRO
                </span>
              </div>
              <p className="text-[10px] font-medium text-slate-400 tracking-widest uppercase">
                Enterprise Bug Tracker
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-slate-300">
            <a href="#how-it-works" className="hover:text-sky-400 transition">How It Works</a>
            <a href="#roles" className="hover:text-sky-400 transition">For Teams</a>
            <a href="#jira-vs-sbts" className="hover:text-sky-400 transition">Jira vs SBTS</a>
            <a href="#demo-accounts" className="hover:text-sky-400 transition">Demo Logins</a>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-3">
            {authenticated ? (
              <Link
                to="/board"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-600/25 border border-blue-400/30 hover:scale-[1.02] transition"
              >
                <span>Enter Workspace ({user?.name?.split(' ')[0] || 'User'})</span>
                <span>&rarr;</span>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white border border-slate-700/80 hover:border-slate-600 bg-slate-900/60 hover:bg-slate-800 transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/board"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-600/30 border border-blue-400/30 hover:scale-[1.02] transition"
                >
                  <span>Launch Free App</span>
                  <span>&rarr;</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative pt-16 pb-24 sm:pt-24 sm:pb-32 px-4 sm:px-6 lg:px-8 text-center max-w-5xl mx-auto">
        {/* Modern Pill Badge */}
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-slate-900/80 border border-blue-500/30 text-slate-300 text-xs font-semibold mb-8 backdrop-blur-md shadow-sm">
          <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping" />
          <span className="text-sky-400 font-bold uppercase tracking-wider text-[11px]">Modern Free Alternative:</span>
          <span>Replace Expensive Jira with Zero Licensing Cost</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1] mb-6">
          <span className="text-white tracking-tight font-black block sm:inline">SMART BUG TRACKING </span>
          <span className="bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-300 bg-clip-text text-transparent">
            FOR AGILE TEAMS
          </span>
        </h1>

        {/* Subtitle */}
        <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-300/90 leading-relaxed font-normal mb-10">
          An enterprise-grade defect management platform with <span className="text-white font-semibold">real-time WebSocket kanban synchronization</span>, strict role-based SDLC workflows, automated sprint burndown analytics, and executive DomPDF reporting.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
          <Link
            to="/board"
            className="px-8 py-3.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 shadow-xl shadow-blue-600/30 border border-blue-400/30 hover:scale-105 transition duration-300 flex items-center gap-2"
          >
            <span>Open Kanban Board</span>
            <span>&rarr;</span>
          </Link>
          <a
            href="#how-it-works"
            className="px-8 py-3.5 rounded-xl text-sm font-bold text-slate-200 bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 hover:border-slate-600 backdrop-blur-md transition duration-300"
          >
            Learn How It Works
          </a>
        </div>

        {/* Key Platform Highlights Counters */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 backdrop-blur-md">
            <div className="text-2xl font-black text-sky-400">$0 / mo</div>
            <div className="text-xs text-slate-400 mt-1 font-medium">100% Free Forever</div>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 backdrop-blur-md">
            <div className="text-2xl font-black text-blue-400">&lt; 50ms</div>
            <div className="text-xs text-slate-400 mt-1 font-medium">WebSocket Board Sync</div>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 backdrop-blur-md">
            <div className="text-2xl font-black text-indigo-400">0 Conflicts</div>
            <div className="text-xs text-slate-400 mt-1 font-medium">Modular Git Architecture</div>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 backdrop-blur-md">
            <div className="text-2xl font-black text-emerald-400">1-Click</div>
            <div className="text-xs text-slate-400 mt-1 font-medium">DomPDF Sprint Reports</div>
          </div>
        </div>
      </section>

      {/* JIRA VS SBTS COMPARISON SECTION */}
      <section id="jira-vs-sbts" className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <span className="text-xs font-bold text-sky-400 uppercase tracking-widest">WHY PAY FOR BLOATWARE?</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2">
            Why Agile Teams Choose SBTS Over Jira
          </h2>
          <p className="text-sm text-slate-400 mt-2 max-w-2xl mx-auto">
            Jira is notorious for slow page loads, expensive subscriptions, and complex menus. SBTS delivers everything modern software engineering teams actually need—fast, free, and intuitive.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          {/* Expensive Jira Column */}
          <div className="p-8 rounded-2xl bg-slate-900/60 border border-rose-500/30 relative flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-lg font-bold text-slate-300">Atlassian Jira</span>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  Expensive &amp; Heavy
                </span>
              </div>
              <div className="text-3xl font-black text-rose-400 mb-6">
                $8.15 – $16+ <span className="text-xs font-normal text-slate-400">/ user / month</span>
              </div>
              <ul className="space-y-3.5 text-xs text-slate-300">
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-400 font-bold">✕</span>
                  <span>Huge recurring monthly bill for engineering teams and startups</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-400 font-bold">✕</span>
                  <span>Sluggish, heavyweight SPA with long spinner loading delays</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-400 font-bold">✕</span>
                  <span>Requires expensive third-party marketplace plugins for printable PDF reports</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-400 font-bold">✕</span>
                  <span>Hundreds of configuration menus that waste developer productivity</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-400 font-bold">✕</span>
                  <span>Complicated permission schemes without clear SDLC quality gates</span>
                </li>
              </ul>
            </div>
            <div className="mt-8 pt-4 border-t border-slate-800 text-[11px] text-slate-400 italic">
              Result: Developers dislike using it, managers struggle to extract clean reports.
            </div>
          </div>

          {/* Free SBTS Column */}
          <div className="p-8 rounded-2xl bg-gradient-to-b from-slate-900 via-blue-950/40 to-slate-900 border-2 border-blue-500/40 shadow-xl shadow-blue-500/10 relative flex flex-col justify-between">
            <div className="absolute -top-3.5 right-6 px-3 py-1 rounded-full bg-gradient-to-r from-blue-500 to-sky-400 text-slate-950 text-[11px] font-black uppercase tracking-wider shadow-md">
              Recommended Choice
            </div>
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-lg font-bold text-white flex items-center gap-2">
                  <span>Smart Bug Tracking (SBTS)</span>
                </span>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  100% Free
                </span>
              </div>
              <div className="text-3xl font-black text-sky-400 mb-6">
                $0 <span className="text-xs font-normal text-slate-300">/ forever, unlimited team members</span>
              </div>
              <ul className="space-y-3.5 text-xs text-slate-200">
                <li className="flex items-start gap-2.5">
                  <IconCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>Zero subscription cost:</strong> 100% free for educational, commercial &amp; private projects</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <IconCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>Sub-second speed:</strong> Vite + React 18 frontend with persistent SWR state caching</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <IconCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>Real-time WebSocket Sync:</strong> Card moves broadcast immediately to all team screens via Laravel Reverb</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <IconCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>Built-in DomPDF engine:</strong> Export executive sprint summaries in 1 click at no extra cost</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <IconCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>Automated SDLC Quality Guard:</strong> Developers code and review; only QA Testers verify and close bugs</span>
                </li>
              </ul>
            </div>
            <div className="mt-8 pt-4 border-t border-slate-800">
              <Link
                to="/board"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition"
              >
                <span>Try SBTS Free Now</span>
                <span>&rarr;</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* HOW THE PROJECT WORKS (Step-by-step SDLC Workflow) */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto border-t border-slate-800/80">
        <div className="text-center mb-16">
          <span className="text-xs font-bold text-sky-400 uppercase tracking-widest">ENGINEERED FOR PRODUCTIVITY</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2">
            How SBTS Works: 5-Stage Defect Lifecycle
          </h2>
          <p className="text-sm text-slate-400 mt-2 max-w-2xl mx-auto">
            Our platform models a professional software engineering workflow where team roles collaborate seamlessly without friction.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
          {/* Step 1 */}
          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition">
            <div>
              <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-sky-400 border border-blue-500/30 flex items-center justify-center font-bold text-xs mb-3">
                01
              </div>
              <h3 className="text-sm font-bold text-white mb-1.5">Open &amp; Triage</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                QA Tester or Manager reports a defect. The <strong>Duplicate Alert Engine</strong> scans live database records to prevent redundant tickets.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] text-sky-400 font-semibold uppercase">
              • Initial State
            </div>
          </div>

          {/* Step 2 */}
          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition">
            <div>
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold text-xs mb-3">
                02
              </div>
              <h3 className="text-sm font-bold text-white mb-1.5">In Progress</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Developer claims the task. Moving the card instantly triggers an <strong>IssueMovedEvent</strong> broadcast to update all team browser tabs.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] text-amber-400 font-semibold uppercase">
              • Active Coding
            </div>
          </div>

          {/* Step 3 */}
          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition">
            <div>
              <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold text-xs mb-3">
                03
              </div>
              <h3 className="text-sm font-bold text-white mb-1.5">In Review</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                PR submitted. Peers review the code, exchange comments, and inspect log files or screenshots attached directly to the issue drawer.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] text-indigo-400 font-semibold uppercase">
              • Code Review
            </div>
          </div>

          {/* Step 4 */}
          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition">
            <div>
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-xs mb-3">
                04
              </div>
              <h3 className="text-sm font-bold text-white mb-1.5">Resolved</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Code merged to staging. Bug fix is ready for QA test validation. Developers are blocked from directly marking the card Closed.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] text-emerald-400 font-semibold uppercase">
              • Fix Staged
            </div>
          </div>

          {/* Step 5 */}
          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition">
            <div>
              <div className="w-8 h-8 rounded-lg bg-slate-700/40 text-slate-300 border border-slate-700/50 flex items-center justify-center font-bold text-xs mb-3">
                05
              </div>
              <h3 className="text-sm font-bold text-white mb-1.5">Closed &amp; Done</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                QA Tester confirms resolution in staging and verifies closure. Completed story points immediately update the <strong>Sprint Burndown</strong>.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] text-slate-400 font-semibold uppercase">
              • QA Verified
            </div>
          </div>
        </div>
      </section>

      {/* TAILORED FOR ROLES (Developer vs Manager vs QA) */}
      <section id="roles" className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto border-t border-slate-800/80">
        <div className="text-center mb-10">
          <span className="text-xs font-bold text-sky-400 uppercase tracking-widest">BUILT FOR EVERY ROLE</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2">
            Engineered for Developers &amp; Project Managers
          </h2>
          <p className="text-sm text-slate-400 mt-2">
            Switch tabs to see how SBTS empowers every role in the engineering organization.
          </p>

          {/* Role Switcher Tabs */}
          <div className="inline-flex p-1.5 rounded-xl bg-slate-900 border border-slate-800 mt-6 gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('developer')}
              className={`px-5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'developer'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              💻 For Developers
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('manager')}
              className={`px-5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'manager'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              👔 For Project Managers
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('qa')}
              className={`px-5 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'qa'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              🧪 For QA Testers
            </button>
          </div>
        </div>

        {/* Tab Content Display */}
        <div className="p-8 sm:p-10 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl">
          {activeTab === 'developer' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 rounded-xl bg-slate-800/40 border border-slate-700/60">
                <div className="w-10 h-10 rounded-lg bg-blue-500/20 text-sky-400 flex items-center justify-center font-bold mb-3">
                  ⚡
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Zero Merge Conflicts</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Strict modular directory and route isolation. Each developer writes features in allocated files without git collision.
                </p>
              </div>
              <div className="p-5 rounded-xl bg-slate-800/40 border border-slate-700/60">
                <div className="w-10 h-10 rounded-lg bg-blue-500/20 text-sky-400 flex items-center justify-center font-bold mb-3">
                  🎯
                </div>
                <h4 className="text-sm font-bold text-white mb-2">"My Tasks Only" Quick Filter</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  One-click filter isolates only bugs assigned to you. Drag and drop cards to update status with real-time optimistic UI.
                </p>
              </div>
              <div className="p-5 rounded-xl bg-slate-800/40 border border-slate-700/60">
                <div className="w-10 h-10 rounded-lg bg-blue-500/20 text-sky-400 flex items-center justify-center font-bold mb-3">
                  💬
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Markdown Comments &amp; Attachments</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Share stack traces, code snippets, and error logs directly in the comment stream with Cloudinary image upload preview.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'manager' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 rounded-xl bg-slate-800/40 border border-slate-700/60">
                <div className="w-10 h-10 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold mb-3">
                  📊
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Executive KPI Dashboard</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Monitor total defects, active sprint load, critical bug ratios, and live team activity feed at a single glance.
                </p>
              </div>
              <div className="p-5 rounded-xl bg-slate-800/40 border border-slate-700/60">
                <div className="w-10 h-10 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold mb-3">
                  📈
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Sprint Velocity &amp; Burndown</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Interactive SVG Burndown Chart comparing Ideal Burn vs Actual remaining points. Know exactly if your release date is on track.
                </p>
              </div>
              <div className="p-5 rounded-xl bg-slate-800/40 border border-slate-700/60">
                <div className="w-10 h-10 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold mb-3">
                  📄
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Automated DomPDF Export</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Generate print-ready executive PDF sprint summaries with team workload, backlog tables, and velocity KPIs in one click.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'qa' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 rounded-xl bg-slate-800/40 border border-slate-700/60">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold mb-3">
                  🛡️
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Duplicate Bug Detection</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Real-time database scan highlights similar tickets while typing defect titles, saving QA hours and preventing duplicates.
                </p>
              </div>
              <div className="p-5 rounded-xl bg-slate-800/40 border border-slate-700/60">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold mb-3">
                  🔒
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Quality Gate Enforcement</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Developers cannot unilaterally close issues. QA Testers test resolved fixes in staging and have the exclusive power to close or reopen.
                </p>
              </div>
              <div className="p-5 rounded-xl bg-slate-800/40 border border-slate-700/60">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold mb-3">
                  📸
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Multi-Format Evidence</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Attach screenshots, MP4 video recordings, crash dumps, and network logs directly to issues for unambiguous reproduction steps.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* QUICK ROLE DEMO ACCOUNTS (For Instant Testing) */}
      <section id="demo-accounts" className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto border-t border-slate-800/80">
        <div className="text-center mb-12">
          <span className="text-xs font-bold text-sky-400 uppercase tracking-widest">ONE-CLICK TESTING</span>
          <h2 className="text-3xl font-extrabold text-white mt-2">
            Try Any Role with Seeded Demo Accounts
          </h2>
          <p className="text-xs text-slate-400 mt-2">
            Click any account below on the Login page to immediately experience the role-tailored view:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-blue-500/30 transition">
            <div className="text-sm font-bold text-sky-400">👔 Project Manager</div>
            <div className="text-xs font-mono text-slate-200 mt-2">manager@sbts.local</div>
            <div className="text-[11px] text-slate-400 mt-1">Password: password123</div>
            <p className="text-[11px] text-slate-400 mt-3">Full access to Sprint Planning, Workload, and Team Onboarding.</p>
          </div>

          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-blue-500/30 transition">
            <div className="text-sm font-bold text-blue-400">💻 Software Developer</div>
            <div className="text-xs font-mono text-slate-200 mt-2">developer@sbts.local</div>
            <div className="text-[11px] text-slate-400 mt-1">Password: password123</div>
            <p className="text-[11px] text-slate-400 mt-3">Kanban execution, task claiming, comments &amp; status transitions.</p>
          </div>

          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-blue-500/30 transition">
            <div className="text-sm font-bold text-emerald-400">🧪 QA Tester</div>
            <div className="text-xs font-mono text-slate-200 mt-2">tester@sbts.local</div>
            <div className="text-[11px] text-slate-400 mt-1">Password: password123</div>
            <p className="text-[11px] text-slate-400 mt-3">Bug reporting, verification gates, duplicate alerts, and closure authority.</p>
          </div>

          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-blue-500/30 transition">
            <div className="text-sm font-bold text-indigo-400">🛡️ Workspace Admin</div>
            <div className="text-xs font-mono text-slate-200 mt-2">admin@sbts.local</div>
            <div className="text-[11px] text-slate-400 mt-1">Password: password123</div>
            <p className="text-[11px] text-slate-400 mt-3">Universal administrator privileges across projects and settings.</p>
          </div>
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-white transition"
          >
            <span>Proceed to Login Page</span>
            <span>&rarr;</span>
          </Link>
        </div>
      </section>

      {/* FINAL CALL TO ACTION (CTA) */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center border-t border-slate-800/80">
        <div className="p-10 sm:p-14 rounded-2xl bg-gradient-to-r from-blue-950/70 via-slate-900 to-indigo-950/70 border border-blue-500/30 shadow-2xl shadow-blue-500/10 relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-blue-500/15 blur-3xl pointer-events-none" />
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white mb-4">
            Ready to upgrade your team's workflow?
          </h2>
          <p className="text-sm text-slate-300 max-w-xl mx-auto mb-8">
            Experience lightning-fast defect tracking with real-time synchronization. No credit card required. Free forever.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/board"
              className="px-8 py-3.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 shadow-xl transition"
            >
              Launch Live Board
            </Link>
            <Link
              to="/login"
              className="px-8 py-3.5 rounded-xl text-xs font-bold text-slate-200 bg-slate-900/80 border border-slate-700 hover:bg-slate-800 transition"
            >
              Sign In to Account
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-10 border-t border-slate-800/80 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-[10px]">
              S
            </div>
            <span className="font-bold text-white">Smart Bug Tracking System (SBTS)</span>
          </div>
          <p>
            Developed with Laravel 11, React 18, Tailwind CSS, &amp; Laravel Reverb WebSockets.
          </p>
          <div className="flex items-center gap-4 text-slate-400">
            <Link to="/login" className="hover:text-sky-400 transition">Login</Link>
            <Link to="/board" className="hover:text-sky-400 transition">Kanban</Link>
            <Link to="/analytics" className="hover:text-sky-400 transition">Analytics</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

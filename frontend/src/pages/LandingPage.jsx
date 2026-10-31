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
    <div className="min-h-screen bg-[#090514] text-slate-100 font-sans selection:bg-purple-600 selection:text-white relative overflow-hidden">
      {/* Ambient Cosmic Purple Glow Gradients (Matching the Creative Template Aesthetic) */}
      <div className="absolute top-[-10rem] left-1/2 -translate-x-1/2 w-[45rem] h-[35rem] rounded-full bg-gradient-to-tr from-purple-700/35 via-violet-600/25 to-indigo-500/20 blur-[130px] pointer-events-none -z-10" />
      <div className="absolute top-[28rem] -left-[12rem] w-[35rem] h-[35rem] rounded-full bg-purple-900/30 blur-[140px] pointer-events-none -z-10" />
      <div className="absolute top-[55rem] -right-[15rem] w-[40rem] h-[40rem] rounded-full bg-indigo-900/25 blur-[150px] pointer-events-none -z-10" />
      <div className="absolute bottom-10 left-1/3 w-[30rem] h-[30rem] rounded-full bg-violet-800/20 blur-[130px] pointer-events-none -z-10" />

      {/* Subtle Grid Background Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] -z-10 pointer-events-none" />

      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#090514]/75 border-b border-purple-500/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo with Orange/Amber Accent matching the template */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-purple-600 flex items-center justify-center shadow-lg shadow-amber-500/20 ring-2 ring-amber-400/30 group-hover:scale-105 transition duration-300">
                <div className="w-5 h-5 rounded-full border-2 border-white/90 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-white" />
                </div>
              </div>
              <span className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-[#090514]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg tracking-wider text-white">SBTS</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-400/15 text-amber-300 border border-amber-400/30 uppercase tracking-widest">
                  FREE
                </span>
              </div>
              <p className="text-[10px] font-medium text-purple-300/70 tracking-widest uppercase">
                BugTrack Enterprise
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-purple-200/80">
            <a href="#how-it-works" className="hover:text-amber-400 transition">How It Works</a>
            <a href="#roles" className="hover:text-amber-400 transition">For Teams</a>
            <a href="#jira-vs-sbts" className="hover:text-amber-400 transition">Jira vs SBTS</a>
            <a href="#features" className="hover:text-amber-400 transition">Features</a>
            <a href="#demo-accounts" className="hover:text-amber-400 transition">Demo Logins</a>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-3">
            {authenticated ? (
              <Link
                to="/board"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-600/30 border border-purple-400/30 hover:scale-[1.02] transition"
              >
                <span>Enter Workspace ({user?.name?.split(' ')[0] || 'User'})</span>
                <span>&rarr;</span>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-purple-200 hover:text-white border border-purple-500/20 hover:border-purple-400/40 bg-purple-950/30 hover:bg-purple-900/40 transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/board"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 via-purple-600 to-indigo-600 hover:from-amber-400 hover:via-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-600/25 border border-purple-300/30 hover:scale-[1.02] transition"
                >
                  <span>Launch Free App</span>
                  <span>&rarr;</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* HERO SECTION (Styled matching the uploaded creative template) */}
      <section className="relative pt-16 pb-24 sm:pt-24 sm:pb-32 px-4 sm:px-6 lg:px-8 text-center max-w-5xl mx-auto">
        {/* Floating Creative Pill Badge */}
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-purple-950/70 border border-purple-500/30 text-purple-300 text-xs font-semibold mb-8 backdrop-blur-md shadow-inner shadow-purple-500/20">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
          <span className="text-amber-400 font-bold uppercase tracking-wider text-[11px]">Free Alternative:</span>
          <span>Replace Expensive Jira with Zero Licensing Cost</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1] mb-6">
          <span className="text-amber-400 tracking-wider font-black block sm:inline">SMART BUG TRACKING </span>
          <span className="bg-gradient-to-r from-purple-200 via-purple-400 to-indigo-300 bg-clip-text text-transparent">
            FOR AGILE TEAMS
          </span>
        </h1>

        {/* Subtitle */}
        <p className="max-w-2xl mx-auto text-base sm:text-lg text-purple-200/80 leading-relaxed font-normal mb-10">
          An open-source defect tracking platform with <span className="text-white font-semibold">real-time WebSocket kanban synchronization</span>, strict role-based SDLC workflows, automated sprint burndown analytics, and executive DomPDF reporting.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
          <Link
            to="/board"
            className="px-8 py-3.5 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-700 hover:from-purple-500 hover:to-indigo-500 shadow-xl shadow-purple-600/30 border border-purple-400/40 hover:scale-105 transition duration-300 flex items-center gap-2"
          >
            <span>Open Kanban Board</span>
            <span>&rarr;</span>
          </Link>
          <a
            href="#how-it-works"
            className="px-8 py-3.5 rounded-2xl text-sm font-bold text-purple-200 bg-purple-950/50 hover:bg-purple-900/50 border border-purple-500/30 hover:border-purple-400/50 backdrop-blur-md transition duration-300"
          >
            Learn How It Works
          </a>
        </div>

        {/* Key Platform Highlights Counters */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-500/20 backdrop-blur-md">
            <div className="text-2xl font-black text-amber-400">$0 / mo</div>
            <div className="text-xs text-purple-300/80 mt-1 font-medium">100% Free Forever</div>
          </div>
          <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-500/20 backdrop-blur-md">
            <div className="text-2xl font-black text-purple-300">&lt; 50ms</div>
            <div className="text-xs text-purple-300/80 mt-1 font-medium">WebSocket Board Sync</div>
          </div>
          <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-500/20 backdrop-blur-md">
            <div className="text-2xl font-black text-indigo-300">0 Conflicts</div>
            <div className="text-xs text-purple-300/80 mt-1 font-medium">Modular Git Architecture</div>
          </div>
          <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-500/20 backdrop-blur-md">
            <div className="text-2xl font-black text-emerald-400">1-Click</div>
            <div className="text-xs text-purple-300/80 mt-1 font-medium">DomPDF Sprint Reports</div>
          </div>
        </div>
      </section>

      {/* JIRA VS SBTS COMPARISON SECTION (Why Free & Better) */}
      <section id="jira-vs-sbts" className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">WHY PAY FOR BLOATWARE?</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2">
            Why Agile Teams Choose SBTS Over Jira
          </h2>
          <p className="text-sm text-purple-200/70 mt-2 max-w-2xl mx-auto">
            Jira is notorious for slow page loads, expensive subscriptions, and complex menus. SBTS delivers everything modern software engineering teams actually need—fast, free, and intuitive.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          {/* Expensive Jira Column */}
          <div className="p-8 rounded-3xl bg-slate-900/60 border border-rose-500/30 relative flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-lg font-bold text-slate-300">Atlassian Jira</span>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  Expensive &amp; Slow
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
          <div className="p-8 rounded-3xl bg-gradient-to-b from-purple-950/70 to-indigo-950/60 border-2 border-purple-500/50 shadow-2xl shadow-purple-600/20 relative flex flex-col justify-between">
            <div className="absolute -top-3.5 right-6 px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 text-[11px] font-black uppercase tracking-wider shadow-md">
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
              <div className="text-3xl font-black text-amber-400 mb-6">
                $0 <span className="text-xs font-normal text-purple-300">/ forever, unlimited team members</span>
              </div>
              <ul className="space-y-3.5 text-xs text-purple-100">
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
            <div className="mt-8 pt-4 border-t border-purple-800/40">
              <Link
                to="/board"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition"
              >
                <span>Try SBTS Free Now</span>
                <span>&rarr;</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* HOW THE PROJECT WORKS (Step-by-step SDLC Workflow) */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto border-t border-purple-500/15">
        <div className="text-center mb-16">
          <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">ENGINEERED FOR PRODUCTIVITY</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2">
            How SBTS Works: 5-Stage Defect Lifecycle
          </h2>
          <p className="text-sm text-purple-200/70 mt-2 max-w-2xl mx-auto">
            Our platform models a professional software engineering workflow where team roles collaborate seamlessly without friction.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
          {/* Step 1 */}
          <div className="p-5 rounded-2xl bg-purple-950/40 border border-purple-500/20 flex flex-col justify-between">
            <div>
              <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold text-xs mb-3">
                01
              </div>
              <h3 className="text-sm font-bold text-white mb-1.5">Open &amp; Triage</h3>
              <p className="text-xs text-purple-200/70 leading-relaxed">
                QA Tester or Manager reports a defect. The <strong>Duplicate Alert Engine</strong> scans live database records to prevent redundant tickets.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-purple-800/30 text-[10px] text-blue-300 font-semibold uppercase">
              • Initial State
            </div>
          </div>

          {/* Step 2 */}
          <div className="p-5 rounded-2xl bg-purple-950/40 border border-purple-500/20 flex flex-col justify-between">
            <div>
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold text-xs mb-3">
                02
              </div>
              <h3 className="text-sm font-bold text-white mb-1.5">In Progress</h3>
              <p className="text-xs text-purple-200/70 leading-relaxed">
                Developer claims the task. Moving the card instantly triggers an <strong>IssueMovedEvent</strong> broadcast to update all team browser tabs.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-purple-800/30 text-[10px] text-amber-300 font-semibold uppercase">
              • Active Coding
            </div>
          </div>

          {/* Step 3 */}
          <div className="p-5 rounded-2xl bg-purple-950/40 border border-purple-500/20 flex flex-col justify-between">
            <div>
              <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center font-bold text-xs mb-3">
                03
              </div>
              <h3 className="text-sm font-bold text-white mb-1.5">In Review</h3>
              <p className="text-xs text-purple-200/70 leading-relaxed">
                PR submitted. Peers review the code, exchange comments, and inspect log files or screenshots attached directly to the issue drawer.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-purple-800/30 text-[10px] text-purple-300 font-semibold uppercase">
              • Code Review
            </div>
          </div>

          {/* Step 4 */}
          <div className="p-5 rounded-2xl bg-purple-950/40 border border-purple-500/20 flex flex-col justify-between">
            <div>
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-xs mb-3">
                04
              </div>
              <h3 className="text-sm font-bold text-white mb-1.5">Resolved</h3>
              <p className="text-xs text-purple-200/70 leading-relaxed">
                Code merged to staging. Bug fix is ready for QA test validation. Developers are blocked from directly marking the card Closed.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-purple-800/30 text-[10px] text-emerald-300 font-semibold uppercase">
              • Fix Staged
            </div>
          </div>

          {/* Step 5 */}
          <div className="p-5 rounded-2xl bg-purple-950/40 border border-purple-500/20 flex flex-col justify-between">
            <div>
              <div className="w-8 h-8 rounded-xl bg-slate-500/20 text-slate-300 border border-slate-500/30 flex items-center justify-center font-bold text-xs mb-3">
                05
              </div>
              <h3 className="text-sm font-bold text-white mb-1.5">Closed &amp; Done</h3>
              <p className="text-xs text-purple-200/70 leading-relaxed">
                QA Tester confirms resolution in staging and verifies closure. Completed story points immediately update the <strong>Sprint Burndown</strong>.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-purple-800/30 text-[10px] text-slate-400 font-semibold uppercase">
              • QA Verified
            </div>
          </div>
        </div>
      </section>

      {/* TAILORED FOR ROLES (Developer vs Manager vs QA) */}
      <section id="roles" className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto border-t border-purple-500/15">
        <div className="text-center mb-10">
          <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">BUILT FOR EVERY ROLE</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2">
            Engineered for Developers &amp; Project Managers
          </h2>
          <p className="text-sm text-purple-200/70 mt-2">
            Switch tabs to see how SBTS empowers every role in the engineering organization.
          </p>

          {/* Role Switcher Tabs */}
          <div className="inline-flex p-1.5 rounded-2xl bg-purple-950/60 border border-purple-500/30 mt-6 gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('developer')}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'developer'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              💻 For Developers
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('manager')}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'manager'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              👔 For Project Managers
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('qa')}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'qa'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              🧪 For QA Testers
            </button>
          </div>
        </div>

        {/* Tab Content Display */}
        <div className="p-8 sm:p-10 rounded-3xl bg-purple-950/40 border border-purple-500/25 backdrop-blur-xl">
          {activeTab === 'developer' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 rounded-2xl bg-purple-900/20 border border-purple-500/20">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold mb-3">
                  ⚡
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Zero Merge Conflicts</h4>
                <p className="text-xs text-purple-200/70 leading-relaxed">
                  Strict modular directory and route isolation. Each developer writes features in allocated files without git collision.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-purple-900/20 border border-purple-500/20">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold mb-3">
                  🎯
                </div>
                <h4 className="text-sm font-bold text-white mb-2">"My Tasks Only" Quick Filter</h4>
                <p className="text-xs text-purple-200/70 leading-relaxed">
                  One-click filter isolates only bugs assigned to you. Drag and drop cards to update status with real-time optimistic UI.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-purple-900/20 border border-purple-500/20">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold mb-3">
                  💬
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Markdown Comments &amp; Attachments</h4>
                <p className="text-xs text-purple-200/70 leading-relaxed">
                  Share stack traces, code snippets, and error logs directly in the comment stream with Cloudinary image upload preview.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'manager' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 rounded-2xl bg-purple-900/20 border border-purple-500/20">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold mb-3">
                  📊
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Executive KPI Dashboard</h4>
                <p className="text-xs text-purple-200/70 leading-relaxed">
                  Monitor total defects, active sprint load, critical bug ratios, and live team activity feed at a single glance.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-purple-900/20 border border-purple-500/20">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold mb-3">
                  📈
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Sprint Velocity &amp; Burndown</h4>
                <p className="text-xs text-purple-200/70 leading-relaxed">
                  Interactive SVG Burndown Chart comparing Ideal Burn vs Actual remaining points. Know exactly if your release date is on track.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-purple-900/20 border border-purple-500/20">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold mb-3">
                  📄
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Automated DomPDF Export</h4>
                <p className="text-xs text-purple-200/70 leading-relaxed">
                  Generate print-ready executive PDF sprint summaries with team workload, backlog tables, and velocity KPIs in one click.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'qa' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 rounded-2xl bg-purple-900/20 border border-purple-500/20">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold mb-3">
                  🛡️
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Duplicate Bug Detection</h4>
                <p className="text-xs text-purple-200/70 leading-relaxed">
                  Real-time database scan highlights similar tickets while typing defect titles, saving QA hours and preventing duplicates.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-purple-900/20 border border-purple-500/20">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold mb-3">
                  🔒
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Quality Gate Enforcement</h4>
                <p className="text-xs text-purple-200/70 leading-relaxed">
                  Developers cannot unilaterally close issues. QA Testers test resolved fixes in staging and have the exclusive power to close or reopen.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-purple-900/20 border border-purple-500/20">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold mb-3">
                  📸
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Multi-Format Evidence</h4>
                <p className="text-xs text-purple-200/70 leading-relaxed">
                  Attach screenshots, MP4 video recordings, crash dumps, and network logs directly to issues for unambiguous reproduction steps.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* QUICK ROLE DEMO ACCOUNTS (For Instant Testing) */}
      <section id="demo-accounts" className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto border-t border-purple-500/15">
        <div className="text-center mb-12">
          <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">ONE-CLICK TESTING</span>
          <h2 className="text-3xl font-extrabold text-white mt-2">
            Try Any Role with Seeded Demo Accounts
          </h2>
          <p className="text-xs text-purple-200/70 mt-2">
            Click any account below on the Login page to immediately experience the role-tailored view:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-purple-950/40 border border-purple-500/20">
            <div className="text-sm font-bold text-purple-300">👔 Project Manager</div>
            <div className="text-xs font-mono text-slate-300 mt-2">manager@sbts.local</div>
            <div className="text-[11px] text-purple-400/80 mt-1">Password: password123</div>
            <p className="text-[11px] text-purple-200/70 mt-3">Full access to Sprint Planning, Workload, and Team Onboarding.</p>
          </div>

          <div className="p-5 rounded-2xl bg-purple-950/40 border border-purple-500/20">
            <div className="text-sm font-bold text-indigo-300">💻 Software Developer</div>
            <div className="text-xs font-mono text-slate-300 mt-2">developer@sbts.local</div>
            <div className="text-[11px] text-purple-400/80 mt-1">Password: password123</div>
            <p className="text-[11px] text-purple-200/70 mt-3">Kanban execution, task claiming, comments &amp; status transitions.</p>
          </div>

          <div className="p-5 rounded-2xl bg-purple-950/40 border border-purple-500/20">
            <div className="text-sm font-bold text-emerald-300">🧪 QA Tester</div>
            <div className="text-xs font-mono text-slate-300 mt-2">tester@sbts.local</div>
            <div className="text-[11px] text-purple-400/80 mt-1">Password: password123</div>
            <p className="text-[11px] text-purple-200/70 mt-3">Bug reporting, verification gates, duplicate alerts, and closure authority.</p>
          </div>

          <div className="p-5 rounded-2xl bg-purple-950/40 border border-purple-500/20">
            <div className="text-sm font-bold text-amber-300">🛡️ Workspace Admin</div>
            <div className="text-xs font-mono text-slate-300 mt-2">admin@sbts.local</div>
            <div className="text-[11px] text-purple-400/80 mt-1">Password: password123</div>
            <p className="text-[11px] text-purple-200/70 mt-3">Universal administrator privileges across projects and settings.</p>
          </div>
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-purple-900/60 hover:bg-purple-800/70 border border-purple-400/40 text-xs font-bold text-white transition"
          >
            <span>Proceed to Login Page</span>
            <span>&rarr;</span>
          </Link>
        </div>
      </section>

      {/* FINAL CALL TO ACTION (CTA) */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center border-t border-purple-500/15">
        <div className="p-10 sm:p-14 rounded-3xl bg-gradient-to-tr from-purple-950 via-indigo-950 to-violet-950 border border-purple-500/40 shadow-2xl shadow-purple-600/20 relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-amber-400/15 blur-3xl pointer-events-none" />
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white mb-4">
            Ready to upgrade your team's workflow?
          </h2>
          <p className="text-sm text-purple-200/80 max-w-xl mx-auto mb-8">
            Experience lightning-fast defect tracking with real-time synchronization. No credit card required. Free forever.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/board"
              className="px-8 py-3.5 rounded-2xl text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 shadow-xl transition"
            >
              Launch Live Board
            </Link>
            <Link
              to="/login"
              className="px-8 py-3.5 rounded-2xl text-xs font-bold text-purple-200 bg-purple-950/60 border border-purple-500/30 hover:bg-purple-900/60 transition"
            >
              Sign In to Account
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-10 border-t border-purple-500/15 text-center text-xs text-purple-300/60">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-amber-400 flex items-center justify-center text-slate-950 font-bold text-[10px]">
              S
            </div>
            <span className="font-bold text-white">Smart Bug Tracking System (SBTS)</span>
          </div>
          <p>
            Developed with Laravel 11, React 18, Tailwind CSS, &amp; Laravel Reverb WebSockets.
          </p>
          <div className="flex items-center gap-4 text-purple-300/70">
            <Link to="/login" className="hover:text-amber-400 transition">Login</Link>
            <Link to="/board" className="hover:text-amber-400 transition">Kanban</Link>
            <Link to="/analytics" className="hover:text-amber-400 transition">Analytics</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

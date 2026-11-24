import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ArchitectureModal from '../components/common/ArchitectureModal';
import {
  IconKanban,
  IconDashboard,
  IconAnalytics,
  IconSprint,
  IconTeam,
  IconBug,
  IconUser,
  IconCheck,
  IconGithub,
} from '../components/common/Icons';

export default function LandingPage() {
  const { user, authenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('developer');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [architectureModalOpen, setArchitectureModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1877F2] via-[#1A73E8] to-[#0D47A1] text-white font-sans selection:bg-white selection:text-blue-800 relative pt-20 overflow-x-clip">
      {/* Sweeping Electric Azure & Sky Blue Ambient Glows (TemplateMonster Blue Theme) */}
      <div className="absolute top-[-10rem] left-1/2 -translate-x-1/2 w-[60rem] h-[35rem] rounded-full bg-gradient-to-tr from-sky-300/35 via-cyan-400/25 to-blue-200/20 blur-[130px] pointer-events-none -z-10" />
      <div className="absolute top-[30rem] -left-[12rem] w-[40rem] h-[40rem] rounded-full bg-sky-400/25 blur-[140px] pointer-events-none -z-10" />
      <div className="absolute top-[65rem] -right-[15rem] w-[45rem] h-[45rem] rounded-full bg-blue-400/25 blur-[150px] pointer-events-none -z-10" />
      <div className="absolute bottom-10 left-1/4 w-[35rem] h-[35rem] rounded-full bg-cyan-300/20 blur-[130px] pointer-events-none -z-10" />

      {/* Subtle Geometric Overlay Curves */}
      <div className="absolute inset-0 bg-[radial-gradient(#ffffff15_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none -z-10 opacity-70" />

      {/* PERMANENT STICKY TOP NAVIGATION BAR */}
      <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-[#1565C0]/95 border-b border-white/20 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-700 text-white flex items-center justify-center shadow-lg shadow-indigo-950/40 group-hover:scale-105 transition duration-300">
                <IconBug className="w-5 h-5" />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-[#1565C0]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg tracking-wider text-white">SBTS</span>
                <span className="text-[10px] font-black px-1.5 py-0.5 rounded-md bg-white/20 text-white border border-white/30 uppercase tracking-widest">
                  FREE
                </span>
              </div>
              <p className="text-[10px] font-medium text-blue-100 tracking-widest uppercase">
                BugTrack Enterprise
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-bold text-white/90">
            <a href="#how-it-works" className="hover:text-sky-200 transition">How It Works</a>
            <button
              type="button"
              onClick={() => setArchitectureModalOpen(true)}
              className="hover:text-sky-200 transition cursor-pointer font-bold"
            >
              Architecture
            </button>
            <a href="#roles" className="hover:text-sky-200 transition">For Teams</a>
            <a href="#jira-vs-sbts" className="hover:text-sky-200 transition">Jira vs SBTS</a>
          </nav>

          {/* Right Action Buttons (Desktop) */}
          <div className="hidden md:flex items-center gap-3">
            {authenticated ? (
              <Link
                to="/board"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-white text-blue-800 shadow-xl shadow-blue-900/25 hover:bg-sky-50 hover:scale-[1.02] transition"
              >
                <span>Enter Workspace ({user?.name?.split(' ')[0] || 'User'})</span>
                <span>&rarr;</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-white text-blue-800 shadow-xl shadow-blue-900/30 hover:bg-sky-50 hover:scale-[1.02] transition"
              >
                <span>Sign In</span>
                <span>&rarr;</span>
              </Link>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-white hover:bg-white/15 focus:outline-none transition"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Dropdown Menu (Slide-down with Hamburger) */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#1565C0]/95 backdrop-blur-2xl border-b border-white/20 px-4 pt-3 pb-6 space-y-3 shadow-2xl">
            <nav className="flex flex-col space-y-2 text-sm font-bold text-white">
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-white/15 transition"
              >
                How It Works
              </a>
              <button
                type="button"
                onClick={() => {
                  setArchitectureModalOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/15 transition font-bold"
              >
                Architecture
              </button>
              <a
                href="#roles"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-white/15 transition"
              >
                For Teams
              </a>
              <a
                href="#jira-vs-sbts"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-white/15 transition"
              >
                Jira vs SBTS
              </a>
            </nav>
            <div className="pt-3 border-t border-white/20 flex flex-col gap-2">
              {authenticated ? (
                <Link
                  to="/board"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-white text-blue-800 text-center font-bold text-xs shadow-md"
                >
                  Enter Workspace ({user?.name?.split(' ')[0] || 'User'}) &rarr;
                </Link>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-white text-blue-800 text-center font-bold text-xs shadow-md hover:bg-sky-50"
                >
                  Sign In &rarr;
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section className="relative pt-16 pb-20 sm:pt-24 sm:pb-28 px-4 sm:px-6 lg:px-8 text-center max-w-5xl mx-auto">
        {/* Floating Pill Badge */}
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/15 border border-white/30 text-white text-xs font-semibold mb-8 backdrop-blur-md shadow-sm">
          <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          <span className="font-extrabold uppercase tracking-wider text-[11px] text-sky-200">100% Free Jira Alternative:</span>
          <span>Zero Monthly Subscription Fees</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.15] mb-6">
          <span className="text-white tracking-tight font-black block sm:inline">SMART BUG TRACKING </span>
          <span className="text-sky-200 drop-shadow-sm">
            FOR AGILE TEAMS
          </span>
        </h1>

        {/* Subtitle */}
        <p className="max-w-2xl mx-auto text-base sm:text-lg text-blue-100 leading-relaxed font-normal mb-10">
          An enterprise-grade defect tracking workspace with <span className="text-white font-bold">real-time WebSocket kanban synchronization</span>, strict role-based SDLC quality gates, automated sprint burndown analytics, and executive DomPDF reporting.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
          {authenticated ? (
            <Link
              to="/board"
              className="px-8 py-3.5 rounded-xl text-sm font-bold text-blue-800 bg-white hover:bg-sky-50 shadow-2xl shadow-blue-950/40 hover:scale-105 transition duration-300 flex items-center gap-2"
            >
              <span>Kanban Board</span>
              <span>&rarr;</span>
            </Link>
          ) : (
            <a
              href="#kanban-preview"
              className="px-8 py-3.5 rounded-xl text-sm font-bold text-blue-800 bg-white hover:bg-sky-50 shadow-2xl shadow-blue-950/40 hover:scale-105 transition duration-300 flex items-center gap-2"
            >
              <span>Kanban Board</span>
              <span>&darr;</span>
            </a>
          )}
          <a
            href="#how-it-works"
            className="px-8 py-3.5 rounded-xl text-sm font-bold text-white bg-white/15 hover:bg-white/25 border border-white/30 backdrop-blur-md transition duration-300"
          >
            Learn How It Works
          </a>
        </div>

        {/* Key Platform Highlights Counters */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto">
          <div className="p-4 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 shadow-lg">
            <div className="text-2xl sm:text-3xl font-black text-white">AI-Powered</div>
            <div className="text-xs text-blue-100 mt-1 font-semibold">Gemini Flash Debug Assistant</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 shadow-lg">
            <div className="text-2xl sm:text-3xl font-black text-white">&lt; 50ms</div>
            <div className="text-xs text-blue-100 mt-1 font-semibold">Reverb WebSocket Live Sync</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 shadow-lg">
            <div className="text-2xl sm:text-3xl font-black text-white">2-Stage</div>
            <div className="text-xs text-blue-100 mt-1 font-semibold">QA vs Dev Story Points</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 shadow-lg">
            <div className="text-2xl sm:text-3xl font-black text-white">1-Click</div>
            <div className="text-xs text-blue-100 mt-1 font-semibold">DomPDF Sprint &amp; CSV Reports</div>
          </div>
        </div>
      </section>

      {/* DEMO KANBAN BOARD PREVIEW SECTION */}
      <section id="kanban-preview" className="scroll-mt-28 relative px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto -mt-6 mb-20">
        <div className="text-center mb-6">
          <span className="text-[11px] font-bold text-sky-200 uppercase tracking-widest bg-white/10 px-3 py-1 rounded-full border border-white/20">
            Real-Time Agile Defect Board
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
            Interactive Kanban Board Preview
          </h2>
          <p className="text-xs text-blue-100 mt-1">
            5-Stage SDLC workflow matching the real SBTS Kanban board with role-based movement and instant WebSocket sync.
          </p>
        </div>

        <div className="rounded-3xl bg-slate-900/95 border border-white/25 shadow-2xl backdrop-blur-2xl p-4 sm:p-6 text-left overflow-hidden relative">
          {/* Ambient Glows */}
          <div className="absolute top-0 right-1/4 w-72 h-32 bg-blue-500/20 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 w-72 h-32 bg-indigo-500/20 blur-3xl pointer-events-none" />

          {/* Mock Window Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
              </div>
              <div className="h-4 w-px bg-white/20 mx-1" />
              <div className="flex items-center gap-2">
                <IconKanban className="w-4 h-4 text-sky-400" />
                <span className="text-xs font-bold text-white tracking-wide">
                  Smart Bug Tracking System · Active Sprint (BUG-100 Series)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-bold text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                Reverb WebSocket Live Sync
              </span>
              <span className="text-[10px] font-bold px-2 py-1 rounded-lg bg-white/10 text-slate-300 border border-white/10 hidden sm:inline-block">
                5 Columns · 8 Issues Tracked
              </span>
            </div>
          </div>

          {/* Real SBTS 5-Column Kanban Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {/* Column 1: OPEN ISSUES (Sky Accent) */}
            <div className="bg-slate-100/90 rounded-2xl p-2.5 border-2 border-slate-200/80 flex flex-col gap-2.5">
              <div className="flex items-center justify-between px-1 py-0.5">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-sky-500" />
                  <span className="text-xs font-extrabold text-slate-700 tracking-wide">Open Issues</span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">2</span>
              </div>

              {/* Card 1 */}
              <div className="bg-white p-3 rounded-xl border border-slate-200/90 border-l-4 border-l-rose-500 shadow-sm hover:shadow-md transition group select-none">
                <div className="flex items-center justify-between gap-1.5 mb-1.5">
                  <span className="text-[10px] font-mono font-bold text-slate-500 group-hover:text-indigo-600 transition-colors">
                    BUG-101
                  </span>
                  <span className="inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                    Critical
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-800 line-clamp-2 leading-snug mb-2.5">
                  JWT auth token refresh failure on multi-tab session expiration
                </h4>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-white text-[9px] font-bold flex items-center justify-center">
                      W
                    </div>
                    <span className="text-[10.5px] text-slate-600 font-medium truncate max-w-[80px]">wasi</span>
                  </div>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                    5 SP
                  </span>
                </div>
              </div>

              {/* Card 2 */}
              <div className="bg-white p-3 rounded-xl border border-slate-200/90 border-l-4 border-l-amber-500 shadow-sm hover:shadow-md transition group select-none">
                <div className="flex items-center justify-between gap-1.5 mb-1.5">
                  <span className="text-[10px] font-mono font-bold text-slate-500 group-hover:text-indigo-600 transition-colors">
                    BUG-104
                  </span>
                  <span className="inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                    High
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-800 line-clamp-2 leading-snug mb-2.5">
                  Add semantic duplicate bug detection trigger before issue submission
                </h4>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-600 text-white text-[9px] font-bold flex items-center justify-center">
                      H
                    </div>
                    <span className="text-[10.5px] text-slate-600 font-medium truncate max-w-[80px]">hasib</span>
                  </div>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                    3 SP
                  </span>
                </div>
              </div>
            </div>

            {/* Column 2: IN PROGRESS (Amber Accent) */}
            <div className="bg-slate-100/90 rounded-2xl p-2.5 border-2 border-slate-200/80 flex flex-col gap-2.5">
              <div className="flex items-center justify-between px-1 py-0.5">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <span className="text-xs font-extrabold text-slate-700 tracking-wide">In Progress</span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">2</span>
              </div>

              {/* Card 3 */}
              <div className="bg-white p-3 rounded-xl border border-slate-200/90 border-l-4 border-l-rose-500 shadow-sm hover:shadow-md transition group select-none">
                <div className="flex items-center justify-between gap-1.5 mb-1.5">
                  <span className="text-[10px] font-mono font-bold text-slate-500 group-hover:text-indigo-600 transition-colors">
                    BUG-102
                  </span>
                  <span className="inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                    Critical
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-800 line-clamp-2 leading-snug mb-2.5">
                  AI Debug Assistant Gemini Flash root cause analysis stream integration
                </h4>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-amber-500 to-orange-600 text-white text-[9px] font-bold flex items-center justify-center">
                      R
                    </div>
                    <span className="text-[10.5px] text-slate-600 font-medium truncate max-w-[80px]">rakib</span>
                  </div>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                    8 SP
                  </span>
                </div>
              </div>

              {/* Card 4 */}
              <div className="bg-white p-3 rounded-xl border border-slate-200/90 border-l-4 border-l-indigo-500 shadow-sm hover:shadow-md transition group select-none">
                <div className="flex items-center justify-between gap-1.5 mb-1.5">
                  <span className="text-[10px] font-mono font-bold text-slate-500 group-hover:text-indigo-600 transition-colors">
                    BUG-106
                  </span>
                  <span className="inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                    Medium
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-800 line-clamp-2 leading-snug mb-2.5">
                  Implement Developer Story Points revision modal in Issue Drawer
                </h4>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-white text-[9px] font-bold flex items-center justify-center">
                      W
                    </div>
                    <span className="text-[10.5px] text-slate-600 font-medium truncate max-w-[80px]">wasi</span>
                  </div>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                    3 SP
                  </span>
                </div>
              </div>
            </div>

            {/* Column 3: IN REVIEW (Purple Accent) */}
            <div className="bg-slate-100/90 rounded-2xl p-2.5 border-2 border-slate-200/80 flex flex-col gap-2.5">
              <div className="flex items-center justify-between px-1 py-0.5">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-purple-500" />
                  <span className="text-xs font-extrabold text-slate-700 tracking-wide">In Review</span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">2</span>
              </div>

              {/* Card 5 */}
              <div className="bg-white p-3 rounded-xl border border-slate-200/90 border-l-4 border-l-amber-500 shadow-sm hover:shadow-md transition group select-none">
                <div className="flex items-center justify-between gap-1.5 mb-1.5">
                  <span className="text-[10px] font-mono font-bold text-slate-500 group-hover:text-indigo-600 transition-colors">
                    BUG-103
                  </span>
                  <span className="inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                    High
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-800 line-clamp-2 leading-snug mb-2.5">
                  Broadcast Reverb IssueMovedEvent on card drag-and-drop
                </h4>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-600 text-white text-[9px] font-bold flex items-center justify-center">
                      H
                    </div>
                    <span className="text-[10.5px] text-slate-600 font-medium truncate max-w-[80px]">hasib</span>
                  </div>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                    5 SP
                  </span>
                </div>
              </div>

              {/* Card 6 */}
              <div className="bg-white p-3 rounded-xl border border-slate-200/90 border-l-4 border-l-indigo-500 shadow-sm hover:shadow-md transition group select-none">
                <div className="flex items-center justify-between gap-1.5 mb-1.5">
                  <span className="text-[10px] font-mono font-bold text-slate-500 group-hover:text-indigo-600 transition-colors">
                    BUG-107
                  </span>
                  <span className="inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                    Medium
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-800 line-clamp-2 leading-snug mb-2.5">
                  Enforce strict role-based SDLC workflow gates for QA verification
                </h4>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-amber-500 to-orange-600 text-white text-[9px] font-bold flex items-center justify-center">
                      R
                    </div>
                    <span className="text-[10.5px] text-slate-600 font-medium truncate max-w-[80px]">rakib</span>
                  </div>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                    3 SP
                  </span>
                </div>
              </div>
            </div>

            {/* Column 4: RESOLVED (Emerald Accent) */}
            <div className="bg-slate-100/90 rounded-2xl p-2.5 border-2 border-slate-200/80 flex flex-col gap-2.5">
              <div className="flex items-center justify-between px-1 py-0.5">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-xs font-extrabold text-slate-700 tracking-wide">Resolved</span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">1</span>
              </div>

              {/* Card 7 */}
              <div className="bg-white p-3 rounded-xl border border-slate-200/90 border-l-4 border-l-emerald-500 shadow-sm hover:shadow-md transition group select-none">
                <div className="flex items-center justify-between gap-1.5 mb-1.5">
                  <span className="text-[10px] font-mono font-bold text-slate-500 group-hover:text-indigo-600 transition-colors">
                    BUG-105
                  </span>
                  <span className="inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    QA Verified
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-800 line-clamp-2 leading-snug mb-2.5">
                  Export executive DomPDF sprint summaries with Burndown chart
                </h4>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-600 text-white text-[9px] font-bold flex items-center justify-center">
                      H
                    </div>
                    <span className="text-[10.5px] text-slate-600 font-medium truncate max-w-[80px]">hasib</span>
                  </div>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                    5 SP
                  </span>
                </div>
              </div>
            </div>

            {/* Column 5: CLOSED (Slate Accent) */}
            <div className="bg-slate-100/90 rounded-2xl p-2.5 border-2 border-slate-200/80 flex flex-col gap-2.5">
              <div className="flex items-center justify-between px-1 py-0.5">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-slate-400" />
                  <span className="text-xs font-extrabold text-slate-700 tracking-wide">Closed</span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 border border-slate-300">1</span>
              </div>

              {/* Card 8 */}
              <div className="bg-white/90 p-3 rounded-xl border border-slate-200/90 border-l-4 border-l-slate-400 shadow-sm hover:shadow-md transition group select-none opacity-90">
                <div className="flex items-center justify-between gap-1.5 mb-1.5">
                  <span className="text-[10px] font-mono font-bold text-slate-500 group-hover:text-indigo-600 transition-colors">
                    BUG-100
                  </span>
                  <span className="inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                    Closed
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-700 line-through line-clamp-2 leading-snug mb-2.5">
                  Supabase PostgreSQL connection pooling &amp; health probe check
                </h4>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-amber-500 to-orange-600 text-white text-[9px] font-bold flex items-center justify-center">
                      R
                    </div>
                    <span className="text-[10.5px] text-slate-500 font-medium truncate max-w-[80px]">rakib</span>
                  </div>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                    2 SP
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* JIRA VS SBTS COMPARISON SECTION */}
      <section id="jira-vs-sbts" className="scroll-mt-24 py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <span className="text-xs font-bold text-sky-200 uppercase tracking-widest">WHY PAY FOR BLOATWARE?</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2">
            Why Agile Teams Choose SBTS Over Jira
          </h2>
          <p className="text-sm text-blue-100 mt-2 max-w-2xl mx-auto">
            Jira is notorious for slow page loads, expensive subscriptions, and complex menus. SBTS delivers everything modern software engineering teams actually need—fast, free, and intuitive.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-stretch">
          {/* Expensive Jira Column */}
          <div className="p-8 rounded-3xl bg-white/10 backdrop-blur-md border border-red-300/40 relative flex flex-col justify-between shadow-xl">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-lg font-bold text-white">Atlassian Jira</span>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-red-500/25 text-red-200 border border-red-400/40">
                  Expensive &amp; Heavy
                </span>
              </div>
              <div className="text-3xl font-black text-red-200 mb-6">
                $8.15 – $16+ <span className="text-xs font-normal text-blue-100">/ user / month</span>
              </div>
              <ul className="space-y-3.5 text-xs text-blue-50">
                <li className="flex items-start gap-2.5">
                  <span className="text-red-300 font-black">✕</span>
                  <span>Huge recurring monthly bill for engineering teams and startups</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-red-300 font-black">✕</span>
                  <span>Sluggish, heavyweight SPA with long spinner loading delays</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-red-300 font-black">✕</span>
                  <span>Requires expensive third-party marketplace plugins for printable PDF reports</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-red-300 font-black">✕</span>
                  <span>Hundreds of configuration menus that waste developer productivity</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-red-300 font-black">✕</span>
                  <span>Complicated permission schemes without clear SDLC quality gates</span>
                </li>
              </ul>
            </div>
            <div className="mt-8 pt-4 border-t border-white/20 text-[11px] text-blue-100 italic">
              Result: Developers dislike using it, managers struggle to extract clean reports.
            </div>
          </div>

          {/* Free SBTS Column (Crisp Clean White Card for Maximum Contrast) */}
          <div className="p-8 rounded-3xl bg-white text-slate-900 border-4 border-sky-300 shadow-2xl relative flex flex-col justify-between">
            <div className="absolute -top-3.5 right-6 px-3.5 py-1 rounded-full bg-blue-600 text-white text-[11px] font-black uppercase tracking-wider shadow-md">
              Recommended Choice
            </div>
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <span>Smart Bug Tracking (SBTS)</span>
                </span>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                  100% Free
                </span>
              </div>
              <div className="text-3xl font-black text-blue-600 mb-6">
                $0 <span className="text-xs font-normal text-slate-500">/ forever, unlimited team members</span>
              </div>
              <ul className="space-y-3.5 text-xs text-slate-700">
                <li className="flex items-start gap-2.5">
                  <IconCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Zero subscription cost:</strong> 100% free for educational, commercial &amp; private projects</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <IconCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Sub-second speed:</strong> Vite + React 18 frontend with persistent SWR state caching</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <IconCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Real-time WebSocket Sync:</strong> Card moves broadcast immediately to all team screens via Laravel Reverb</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <IconCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Built-in DomPDF engine:</strong> Export executive sprint summaries in 1 click at no extra cost</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <IconCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Automated SDLC Quality Guard:</strong> Developers code and review; only QA Testers verify and close bugs</span>
                </li>
              </ul>
            </div>
            <div className="mt-8 pt-4 border-t border-slate-200">
              <Link
                to="/board"
                className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition"
              >
                <span>Try SBTS Free Now</span>
                <span>&rarr;</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* HOW THE PROJECT WORKS (Step-by-step SDLC Workflow) */}
      <section id="how-it-works" className="scroll-mt-24 py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto border-t border-white/20">
        <div className="text-center mb-16">
          <span className="text-xs font-bold text-sky-200 uppercase tracking-widest">ENGINEERED FOR PRODUCTIVITY</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2">
            How SBTS Works: 5-Stage Defect Lifecycle
          </h2>
          <p className="text-sm text-blue-100 mt-2 max-w-2xl mx-auto">
            Our platform models a professional software engineering workflow where team roles collaborate seamlessly without friction.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 relative">
          {/* Step 1 */}
          <div className="p-5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex flex-col justify-between hover:bg-white/20 transition shadow-lg">
            <div>
              <div className="w-8 h-8 rounded-xl bg-white text-blue-700 font-black text-xs flex items-center justify-center mb-3 shadow">
                01
              </div>
              <h3 className="text-sm font-bold text-white mb-1.5">Open &amp; Triage</h3>
              <p className="text-xs text-blue-100 leading-relaxed">
                QA Tester or Manager reports a defect. The <strong>Duplicate Alert Engine</strong> scans live database records to prevent redundant tickets.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/20 text-[10px] text-sky-200 font-bold uppercase">
              • Initial State
            </div>
          </div>

          {/* Step 2 */}
          <div className="p-5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex flex-col justify-between hover:bg-white/20 transition shadow-lg">
            <div>
              <div className="w-8 h-8 rounded-xl bg-white text-blue-700 font-black text-xs flex items-center justify-center mb-3 shadow">
                02
              </div>
              <h3 className="text-sm font-bold text-white mb-1.5">In Progress</h3>
              <p className="text-xs text-blue-100 leading-relaxed">
                Developer claims the task. Moving the card instantly triggers an <strong>IssueMovedEvent</strong> broadcast to update all team browser tabs.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/20 text-[10px] text-sky-200 font-bold uppercase">
              • Active Coding
            </div>
          </div>

          {/* Step 3 */}
          <div className="p-5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex flex-col justify-between hover:bg-white/20 transition shadow-lg">
            <div>
              <div className="w-8 h-8 rounded-xl bg-white text-blue-700 font-black text-xs flex items-center justify-center mb-3 shadow">
                03
              </div>
              <h3 className="text-sm font-bold text-white mb-1.5">In Review</h3>
              <p className="text-xs text-blue-100 leading-relaxed">
                PR submitted. Peers review the code, exchange comments, and inspect log files or screenshots attached directly to the issue drawer.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/20 text-[10px] text-sky-200 font-bold uppercase">
              • Code Review
            </div>
          </div>

          {/* Step 4 */}
          <div className="p-5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex flex-col justify-between hover:bg-white/20 transition shadow-lg">
            <div>
              <div className="w-8 h-8 rounded-xl bg-white text-blue-700 font-black text-xs flex items-center justify-center mb-3 shadow">
                04
              </div>
              <h3 className="text-sm font-bold text-white mb-1.5">Resolved</h3>
              <p className="text-xs text-blue-100 leading-relaxed">
                Code merged to staging. Bug fix is ready for QA test validation. Developers are blocked from directly marking the card Closed.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/20 text-[10px] text-sky-200 font-bold uppercase">
              • Fix Staged
            </div>
          </div>

          {/* Step 5 */}
          <div className="p-5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex flex-col justify-between hover:bg-white/20 transition shadow-lg">
            <div>
              <div className="w-8 h-8 rounded-xl bg-white text-blue-700 font-black text-xs flex items-center justify-center mb-3 shadow">
                05
              </div>
              <h3 className="text-sm font-bold text-white mb-1.5">Closed &amp; Done</h3>
              <p className="text-xs text-blue-100 leading-relaxed">
                QA Tester confirms resolution in staging and verifies closure. Completed story points immediately update the <strong>Sprint Burndown</strong>.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/20 text-[10px] text-sky-200 font-bold uppercase">
              • QA Verified
            </div>
          </div>
        </div>
      </section>

      {/* TAILORED FOR ROLES (Developer vs Manager vs QA) */}
      <section id="roles" className="scroll-mt-24 py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto border-t border-white/20">
        <div className="text-center mb-10">
          <span className="text-xs font-bold text-sky-200 uppercase tracking-widest">BUILT FOR EVERY ROLE</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2">
            Engineered for Developers &amp; Project Managers
          </h2>
          <p className="text-sm text-blue-100 mt-2">
            Switch tabs to see how SBTS empowers every role in the engineering organization.
          </p>

          {/* Role Switcher Tabs */}
          <div className="inline-flex p-1.5 rounded-2xl bg-black/20 backdrop-blur-md border border-white/25 mt-6 gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('developer')}
              className={`px-4 sm:px-5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'developer'
                  ? 'bg-white text-blue-800 shadow-lg'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              💻 For Developers
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('manager')}
              className={`px-4 sm:px-5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'manager'
                  ? 'bg-white text-blue-800 shadow-lg'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              👔 For Project Managers
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('qa')}
              className={`px-4 sm:px-5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'qa'
                  ? 'bg-white text-blue-800 shadow-lg'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              🧪 For QA Testers
            </button>
          </div>
        </div>

        {/* Tab Content Display */}
        <div className="p-6 sm:p-10 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/25 shadow-2xl">
          {activeTab === 'developer' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20">
                <div className="w-10 h-10 rounded-xl bg-white text-blue-700 flex items-center justify-center font-bold mb-3 shadow">
                  ⚡
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Zero Merge Conflicts</h4>
                <p className="text-xs text-blue-100 leading-relaxed">
                  Strict modular directory and route isolation. Each developer writes features in allocated files without git collision.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20">
                <div className="w-10 h-10 rounded-xl bg-white text-blue-700 flex items-center justify-center font-bold mb-3 shadow">
                  🎯
                </div>
                <h4 className="text-sm font-bold text-white mb-2">"My Tasks Only" Quick Filter</h4>
                <p className="text-xs text-blue-100 leading-relaxed">
                  One-click filter isolates only bugs assigned to you. Drag and drop cards to update status with real-time optimistic UI.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20">
                <div className="w-10 h-10 rounded-xl bg-white text-blue-700 flex items-center justify-center font-bold mb-3 shadow">
                  💬
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Markdown Comments &amp; Attachments</h4>
                <p className="text-xs text-blue-100 leading-relaxed">
                  Share stack traces, code snippets, and error logs directly in the comment stream with Cloudinary image upload preview.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'manager' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20">
                <div className="w-10 h-10 rounded-xl bg-white text-blue-700 flex items-center justify-center font-bold mb-3 shadow">
                  📊
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Executive KPI Dashboard</h4>
                <p className="text-xs text-blue-100 leading-relaxed">
                  Monitor total defects, active sprint load, critical bug ratios, and live team activity feed at a single glance.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20">
                <div className="w-10 h-10 rounded-xl bg-white text-blue-700 flex items-center justify-center font-bold mb-3 shadow">
                  📈
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Sprint Velocity &amp; Burndown</h4>
                <p className="text-xs text-blue-100 leading-relaxed">
                  Interactive SVG Burndown Chart comparing Ideal Burn vs Actual remaining points. Know exactly if your release date is on track.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20">
                <div className="w-10 h-10 rounded-xl bg-white text-blue-700 flex items-center justify-center font-bold mb-3 shadow">
                  📄
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Automated DomPDF Export</h4>
                <p className="text-xs text-blue-100 leading-relaxed">
                  Generate print-ready executive PDF sprint summaries with team workload, backlog tables, and velocity KPIs in one click.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'qa' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20">
                <div className="w-10 h-10 rounded-xl bg-white text-blue-700 flex items-center justify-center font-bold mb-3 shadow">
                  🛡️
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Duplicate Bug Detection</h4>
                <p className="text-xs text-blue-100 leading-relaxed">
                  Real-time database scan highlights similar tickets while typing defect titles, saving QA hours and preventing duplicates.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20">
                <div className="w-10 h-10 rounded-xl bg-white text-blue-700 flex items-center justify-center font-bold mb-3 shadow">
                  🔒
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Quality Gate Enforcement</h4>
                <p className="text-xs text-blue-100 leading-relaxed">
                  Developers cannot unilaterally close issues. QA Testers test resolved fixes in staging and have the exclusive power to close or reopen.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20">
                <div className="w-10 h-10 rounded-xl bg-white text-blue-700 flex items-center justify-center font-bold mb-3 shadow">
                  📸
                </div>
                <h4 className="text-sm font-bold text-white mb-2">Multi-Format Evidence</h4>
                <p className="text-xs text-blue-100 leading-relaxed">
                  Attach screenshots, MP4 video recordings, crash dumps, and network logs directly to issues for unambiguous reproduction steps.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* FINAL CALL TO ACTION (CTA) */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center border-t border-white/20">
        <div className="p-8 sm:p-14 rounded-3xl bg-gradient-to-r from-blue-900 via-indigo-900 to-blue-950 border border-white/30 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-sky-400/25 blur-3xl pointer-events-none" />
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white mb-4">
            Ready to upgrade your team's workflow?
          </h2>
          <p className="text-sm text-blue-100 max-w-xl mx-auto mb-8">
            Experience lightning-fast defect tracking with real-time synchronization. No credit card required. Free forever.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {authenticated ? (
              <Link
                to="/board"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl text-xs font-bold text-blue-900 bg-white hover:bg-sky-50 shadow-2xl transition hover:scale-[1.02]"
              >
                <span>Enter Workspace ({user?.name?.split(' ')[0] || 'User'})</span>
                <span>&rarr;</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl text-xs font-bold text-blue-900 bg-white hover:bg-sky-50 shadow-2xl transition hover:scale-[1.02]"
              >
                <span>Sign In to Workspace</span>
                <span>&rarr;</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-14 border-t border-sky-400/25 bg-gradient-to-b from-[#0a3578]/85 via-[#072454]/95 to-[#041635] backdrop-blur-xl text-xs text-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-9">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 via-blue-600 to-indigo-700 text-white flex items-center justify-center shadow-lg ring-1 ring-white/30">
                <IconBug className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-white text-base block">Smart Bug Tracking System (SBTS)</span>
                <span className="text-[11px] text-sky-200/80">Enterprise Defect Management &amp; Real-Time Agile Workflow</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-white/90">
              <a href="#how-it-works" className="hover:text-sky-200 transition">Documentation</a>
              <button
                type="button"
                onClick={() => setArchitectureModalOpen(true)}
                className="hover:text-sky-200 transition cursor-pointer font-semibold"
              >
                Architecture
              </button>
            </div>
          </div>

          {/* Core Engineering Team Contributors */}
          <div className="pt-8 border-t border-sky-400/20">
            <div className="text-center mb-6">
              <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-sky-400/15 border border-sky-400/30 text-sky-200 text-[11px] font-bold uppercase tracking-wider shadow-sm">
                Developed With Precision By
              </span>
              <h3 className="text-base font-extrabold text-white mt-2 tracking-tight">Core Engineering Team</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-3xl mx-auto">
              {/* Hasib */}
              <div className="p-5 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] backdrop-blur-md border border-white/20 hover:border-sky-300/60 transition-all duration-300 shadow-xl shadow-blue-950/40 text-center group">
                <img
                  src="https://github.com/hasibulos.png"
                  alt="Hasibul Hasib"
                  className="w-14 h-14 mx-auto rounded-full object-cover shadow-lg ring-2 ring-sky-300/60 group-hover:ring-sky-300 group-hover:scale-105 transition-all"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = 'https://ui-avatars.com/api/?name=Hasibul+Hasib&background=0284c7&color=fff';
                  }}
                />
                <div className="text-sm font-bold text-white mt-3">Hasibul Hasib</div>
                <div className="text-[11.5px] text-sky-200/90 font-medium">DevOps &amp; Full-Stack</div>
                <a
                  href="https://github.com/hasibulos"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3.5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-sky-950/60 hover:bg-sky-900/80 text-white text-xs font-semibold border border-sky-400/40 hover:border-sky-300 transition-all shadow-md group-hover:shadow-sky-400/20"
                >
                  <IconGithub className="w-3.5 h-3.5 text-sky-300" />
                  <span>@hasibulos</span>
                </a>
              </div>

              {/* Rakib */}
              <div className="p-5 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] backdrop-blur-md border border-white/20 hover:border-sky-300/60 transition-all duration-300 shadow-xl shadow-blue-950/40 text-center group">
                <img
                  src="https://github.com/MuarifHasnat.png"
                  alt="Muarif Hasnat Rakib"
                  className="w-14 h-14 mx-auto rounded-full object-cover shadow-lg ring-2 ring-sky-300/60 group-hover:ring-sky-300 group-hover:scale-105 transition-all"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = 'https://ui-avatars.com/api/?name=Muarif+Hasnat&background=4338ca&color=fff';
                  }}
                />
                <div className="text-sm font-bold text-white mt-3">Muarif Hasnat Rakib</div>
                <div className="text-[11.5px] text-sky-200/90 font-medium">Backend &amp; Architecture</div>
                <a
                  href="https://github.com/MuarifHasnat"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3.5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-sky-950/60 hover:bg-sky-900/80 text-white text-xs font-semibold border border-sky-400/40 hover:border-sky-300 transition-all shadow-md group-hover:shadow-sky-400/20"
                >
                  <IconGithub className="w-3.5 h-3.5 text-sky-300" />
                  <span>@MuarifHasnat</span>
                </a>
              </div>

              {/* Wasi */}
              <div className="p-5 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] backdrop-blur-md border border-white/20 hover:border-sky-300/60 transition-all duration-300 shadow-xl shadow-blue-950/40 text-center group">
                <img
                  src="https://github.com/wasi3399.png"
                  alt="Wasi Ahmad"
                  className="w-14 h-14 mx-auto rounded-full object-cover shadow-lg ring-2 ring-sky-300/60 group-hover:ring-sky-300 group-hover:scale-105 transition-all"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = 'https://ui-avatars.com/api/?name=Wasi+Ahmad&background=7c3aed&color=fff';
                  }}
                />
                <div className="text-sm font-bold text-white mt-3">Wasi Ahmad</div>
                <div className="text-[11.5px] text-sky-200/90 font-medium">Frontend &amp; UI/UX</div>
                <a
                  href="https://github.com/wasi3399"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3.5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-sky-950/60 hover:bg-sky-900/80 text-white text-xs font-semibold border border-sky-400/40 hover:border-sky-300 transition-all shadow-md group-hover:shadow-sky-400/20"
                >
                  <IconGithub className="w-3.5 h-3.5 text-sky-300" />
                  <span>@wasi3399</span>
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Bar: Copyright & Department Notice */}
          <div className="pt-6 border-t border-sky-400/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-blue-100 text-center sm:text-left">
            <p className="text-[12px] text-sky-100/90 font-medium">
              &copy; 2026 Smart Bug Tracking System (SBTS). All rights reserved.
            </p>
            <p className="text-[11.5px] text-sky-200/80">
              Department of Computer Science &amp; Engineering &bull; Web Engineering Lab (CSE 3200)
            </p>
          </div>
        </div>
      </footer>

      {/* NON-TECHNICAL ARCHITECTURE POPUP MODAL */}
      <ArchitectureModal
        isOpen={architectureModalOpen}
        onClose={() => setArchitectureModalOpen(false)}
      />
    </div>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import { IconBug } from '../common/Icons';

export default function AuthLayout({ title, description, children }) {
  return (
    <main className="min-h-screen bg-white lg:grid lg:grid-cols-2">
      <aside className="relative flex min-h-[230px] flex-col overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-900 to-violet-900 px-6 py-6 text-white sm:px-10 lg:min-h-screen lg:px-14 lg:py-10">
        <div className="pointer-events-none absolute -right-24 top-1/4 h-80 w-80 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl" />

        <Link to="/" className="relative z-10 inline-flex w-fit items-center gap-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-white/70">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white ring-1 ring-white/20">
            <IconBug className="h-5 w-5" />
          </span>
          <span>
            <span className="block text-sm font-bold tracking-tight">SBTS <span className="text-indigo-300">Pro</span></span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-indigo-200/75">Bug Tracking</span>
          </span>
        </Link>

        <div className="relative z-10 my-auto max-w-xl py-7 lg:py-0">
          <div className="mb-5 hidden h-1 w-12 rounded-full bg-indigo-300 lg:block" />
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-200">Smart Bug Tracking System</p>
          <h1 className="max-w-lg text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">Find it. Assign it. Fix it.</h1>
          <p className="mt-4 max-w-lg text-sm leading-6 text-indigo-100/80 sm:text-base">
            Keep project issues, developer assignments, and QA verification moving together in one workspace.
          </p>
        </div>

        <div className="relative z-10 hidden items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-200/70 lg:flex">
          <span>Projects</span><span className="text-indigo-400">/</span><span>Sprints</span><span className="text-indigo-400">/</span><span>Quality</span>
        </div>
      </aside>

      <section className="flex min-h-[calc(100vh-230px)] items-center justify-center px-5 py-10 sm:px-10 lg:min-h-screen lg:px-14 lg:py-14">
        <div className="w-full max-w-md animate-fade-in">
          <Link to="/" className="mb-8 inline-flex items-center gap-2 text-xs font-semibold text-slate-500 transition hover:text-indigo-700">
            <span aria-hidden="true">←</span> Back to home
          </Link>
          <header className="mb-7">
            <h2 className="text-3xl font-bold tracking-tight text-slate-950">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
          </header>
          {children}
        </div>
      </section>
    </main>
  );
}

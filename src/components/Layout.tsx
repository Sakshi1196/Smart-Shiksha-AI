import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  FolderHeart,
  LogIn,
  LogOut,
  MessageCircleQuestion,
  Mic,
  Target,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { OfflineIndicator } from './PWAInstallButton';
import { Button } from './ui/button';

const NAV_ITEMS = [
  { to: '/studio', label: 'Studio', icon: BookOpen },
  { to: '/exam', label: 'Exam Mode', icon: Target },
  { to: '/lecture', label: 'Lectures', icon: Mic },
  { to: '/doubts', label: 'Doubts', icon: MessageCircleQuestion },
  { to: '/library', label: 'Library', icon: FolderHeart },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const { user, loading, signInWithGoogle, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 md:pb-0">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs print:hidden">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            SmartStudy AI
          </Link>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                    active
                      ? 'border-blue-700 text-blue-700'
                      : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            {loading ? (
              <span className="text-xs text-slate-400 whitespace-nowrap">Checking session...</span>
            ) : user ? (
              <Button
                variant="outline"
                size="sm"
                onClick={logout}
                className="gap-2 whitespace-nowrap shrink-0"
                title={`Signed in as ${user.email ?? 'Student'}`}
              >
                <span className="max-w-[120px] truncate">
                  {user.displayName?.split(' ')[0] || 'Account'}
                </span>
                <LogOut className="h-3.5 w-3.5 text-slate-500" />
              </Button>
            ) : (
              <Button
                variant="default"
                size="sm"
                onClick={signInWithGoogle}
                className="gap-2 whitespace-nowrap shrink-0"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign In
              </Button>
            )}
          </div>
        </div>
      </header>

      <main>{children}</main>

      {/* Quiet Footer */}
      <footer className="mt-16 border-t border-slate-200 bg-white print:hidden">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p className="font-medium text-slate-700">
            SmartStudy AI — Built for Indian students from Class 8 to JEE, NEET, GATE & UPSC.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/studio" className="hover:text-slate-900">
              Study Studio
            </Link>
            <Link to="/exam" className="hover:text-slate-900">
              Exam Mode
            </Link>
            <Link to="/doubts" className="hover:text-slate-900">
              Doubt Solver
            </Link>
            <Link to="/library" className="hover:text-slate-900">
              Saved Library
            </Link>
          </div>
        </div>
      </footer>

      {/* Mobile Fixed Thumb-Zone Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe md:hidden print:hidden"
      >
        <div className="grid h-16 grid-cols-5 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition-colors ${
                  active ? 'text-blue-700' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.25 : 1.75} />
                <span className="truncate max-w-full">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <OfflineIndicator />
    </div>
  );
};

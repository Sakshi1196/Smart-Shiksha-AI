import React from 'react';
import { GOAL_PROFILES, LANGUAGE_OPTIONS } from '../data/goalsAndDemos';
import type { GoalTrack, StudyLanguage } from '../shared/schemas';
import { useStudyStore } from '../store/useStudyStore';

export const GoalPersonalizationBar: React.FC<{ compact?: boolean }> = ({ compact }) => {
  const { goalTrack, language, setGoalTrack, setLanguage } = useStudyStore();
  const profile = GOAL_PROFILES[goalTrack];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-blue-700">{profile.label}</span>
            <span aria-hidden="true">·</span>
            <span>{profile.examFocus}</span>
          </div>
          <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {profile.greeting[language]}
          </h2>
          {!compact && (
            <p className="text-sm text-slate-600">
              “{profile.quote[language]}”
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Goal Track Switcher */}
          <div
            role="group"
            aria-label="Select exam goal"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            {(Object.keys(GOAL_PROFILES) as GoalTrack[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGoalTrack(g)}
                className={`min-h-[36px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  goalTrack === g
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          {/* Language Switcher */}
          <div
            role="group"
            aria-label="Select study language"
            className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLanguage(opt.id as StudyLanguage)}
                className={`min-h-[36px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  language === opt.id
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.native}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

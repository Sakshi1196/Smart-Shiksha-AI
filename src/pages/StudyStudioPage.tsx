import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Loader2, Sparkles } from 'lucide-react';
import { GoalPersonalizationBar } from '../components/GoalPersonalizationBar';
import { StudySheetView } from '../components/StudySheetView';
import { Button } from '../components/ui/button';
import {
  GOAL_PROFILES,
  LANGUAGE_OPTIONS,
  LEVEL_OPTIONS,
  PRELOADED_BOHR_DEMOS,
} from '../data/goalsAndDemos';
import { useAuth } from '../context/AuthContext';
import type { StudySheetData } from '../shared/schemas';
import { useStudyStore } from '../store/useStudyStore';

export const StudyStudioPage: React.FC = () => {
  const { goalTrack, level, language, setLevel, setLanguage, saveLocalSheet } =
    useStudyStore();
  const { user, getIdToken, signInWithGoogle } = useAuth();
  const profile = GOAL_PROFILES[goalTrack];

  const [topic, setTopic] = useState('Bohr Effect & Oxygen Dissociation');
  const [sourceText, setSourceText] = useState('');
  const [showNotesInput, setShowNotesInput] = useState(false);
  const [activeSheet, setActiveSheet] = useState<StudySheetData>(
    () => PRELOADED_BOHR_DEMOS[level],
  );
  const [savedLocalId, setSavedLocalId] = useState<string | null>(null);
  const [cloudSaving, setCloudSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const generateMutation = useMutation({
    mutationFn: async (payload: {
      topic: string;
      sourceText?: string;
      goalTrack: typeof goalTrack;
      level: typeof level;
      language: typeof language;
    }) => {
      const res = await fetch('/api/ai/study-sheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate study sheet.');
      }
      return data as StudySheetData;
    },
    onSuccess: (sheet) => {
      setActiveSheet(sheet);
      setSavedLocalId(null);
      setSaveMessage(null);
    },
  });

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    generateMutation.mutate({
      topic: topic.trim(),
      sourceText: sourceText.trim() || undefined,
      goalTrack,
      level,
      language,
    });
  };

  const handleToggleMastered = (cardId: string) => {
    setActiveSheet((prev) => ({
      ...prev,
      flashcards: prev.flashcards.map((c) =>
        c.id === cardId ? { ...c, mastered: !c.mastered } : c,
      ),
    }));
  };

  const handleSaveSheet = async () => {
    const localId = savedLocalId || `sheet-${Date.now()}`;
    saveLocalSheet({
      ...activeSheet,
      localId,
      goalTrack,
      level,
      language,
      savedAt: new Date().toISOString(),
    });
    setSavedLocalId(localId);

    if (!user) {
      setSaveMessage('Saved offline on this device. Sign in to sync to Cloud SQL.');
      return;
    }

    setCloudSaving(true);
    setSaveMessage(null);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/library/sheets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...activeSheet,
          goalTrack,
          level,
          language,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Cloud save failed');
      }
      setSaveMessage('Saved to your Cloud SQL library and offline cache.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Cloud sync failed';
      setSaveMessage(`Saved locally (${msg})`);
    } finally {
      setCloudSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <GoalPersonalizationBar />

      {/* Level-Adaptive & Language Pre-Generation Gate */}
      <form
        onSubmit={handleGenerate}
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 print:hidden"
      >
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Level Selector Gate */}
          <div className="space-y-2 lg:col-span-7">
            <label className="block text-xs font-semibold text-slate-700">
              Step 1 · Choose your current understanding level before explaining
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {LEVEL_OPTIONS.map((opt) => {
                const active = level === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setLevel(opt.id);
                      if (
                        topic.toLowerCase().includes('bohr') &&
                        !generateMutation.isPending &&
                        language === 'en' &&
                        !sourceText
                      ) {
                        setActiveSheet(PRELOADED_BOHR_DEMOS[opt.id]);
                      }
                    }}
                    className={`min-h-[52px] rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-blue-700 bg-blue-50/70 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-bold">{opt.label}</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">{opt.subtitle}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Language Gate */}
          <div className="space-y-2 lg:col-span-5">
            <label className="block text-xs font-semibold text-slate-700">
              Step 2 · Explain in your preferred language
            </label>
            <div className="grid grid-cols-3 gap-2">
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = language === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLanguage(opt.id)}
                    className={`min-h-[52px] rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-blue-700 bg-blue-50/70 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-bold">{opt.native}</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">{opt.label}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Topic Input */}
        <div className="space-y-3 border-t border-slate-200 pt-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Enter any chapter or concept (e.g., Krebs Cycle, Gauss Law, Fundamental Rights)"
              className="min-h-[48px] flex-1 rounded-lg border border-slate-300 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
            <Button
              type="submit"
              size="lg"
              disabled={generateMutation.isPending || !topic.trim()}
              className="gap-2"
            >
              {generateMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Building One-Pager...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Create Visual Sheet
                </>
              )}
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-slate-500">Quick {goalTrack} topics:</span>
              {profile.sampleTopics.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setTopic(sample)}
                  className="text-blue-700 hover:underline cursor-pointer"
                >
                  {sample}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowNotesInput((v) => !v)}
              className="font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              {showNotesInput ? 'Hide chapter text input' : '+ Paste chapter notes (optional)'}
            </button>
          </div>

          {showNotesInput && (
            <textarea
              rows={4}
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="Paste up to 10 pages of textbook paragraphs or notes here to distill into ONE visual page..."
              className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          )}
        </div>

        {generateMutation.isError && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {generateMutation.error.message}
          </div>
        )}
      </form>

      {saveMessage && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900 print:hidden">
          <span>{saveMessage}</span>
          {!user && (
            <Button variant="outline" size="sm" onClick={signInWithGoogle}>
              Sign In to Sync
            </Button>
          )}
        </div>
      )}

      {/* One-Page Visual Study Sheet */}
      <StudySheetView
        sheet={activeSheet}
        goalTrack={goalTrack}
        level={level}
        language={language}
        isSaved={Boolean(savedLocalId)}
        isSaving={cloudSaving}
        onSave={handleSaveSheet}
        onToggleMastered={handleToggleMastered}
      />
    </div>
  );
};

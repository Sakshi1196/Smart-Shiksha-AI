import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpen, Cloud, LogIn, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GoalPersonalizationBar } from '../components/GoalPersonalizationBar';
import { StudySheetView } from '../components/StudySheetView';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';
import type {
  GoalTrack,
  StudyLanguage,
  StudyLevel,
  StudySheetData,
} from '../shared/schemas';
import { useStudyStore, type LocalSavedSheet } from '../store/useStudyStore';

interface CloudLibraryResponse {
  sheets: Array<{
    id: number;
    topic: string;
    subject: string;
    goalTrack: GoalTrack;
    level: StudyLevel;
    language: StudyLanguage;
    bigPicture: string;
    analogy: string;
    rhyme: string;
    storyJson: string;
    keywordsJson: string;
    mermaidCode: string;
    diagramSpecJson: string;
    flashcardsJson: string;
    masteredCount: number;
    totalCards: number;
    createdAt: string;
  }>;
  briefs: Array<{
    id: number;
    title: string;
    goalTrack: string;
    timeHorizon: string;
    createdAt: string;
  }>;
  lectures: Array<{
    id: number;
    title: string;
    language: string;
    createdAt: string;
  }>;
  doubts: Array<{
    id: number;
    question: string;
    answer: string;
    createdAt: string;
  }>;
}

export const LibraryPage: React.FC = () => {
  const { user, signInWithGoogle, getIdToken } = useAuth();
  const queryClient = useQueryClient();
  const {
    localSheets,
    localBriefs,
    localLectures,
    toggleLocalFlashcard,
    removeLocalSheet,
  } = useStudyStore();

  const [selectedLocalSheet, setSelectedLocalSheet] = useState<LocalSavedSheet | null>(null);
  const [selectedCloudId, setSelectedCloudId] = useState<number | null>(null);

  const cloudQuery = useQuery({
    queryKey: ['cloud-library', user?.uid],
    enabled: Boolean(user),
    queryFn: async () => {
      const token = await getIdToken();
      const res = await fetch('/api/library', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to load cloud library');
      return (await res.json()) as CloudLibraryResponse;
    },
  });

  const cloudSheets: Array<LocalSavedSheet & { cloudId: number }> = (
    cloudQuery.data?.sheets ?? []
  ).map((s) => ({
    localId: `cloud-${s.id}`,
    cloudId: s.id,
    topic: s.topic,
    subject: s.subject,
    goalTrack: s.goalTrack,
    level: s.level,
    language: s.language,
    bigPicture: s.bigPicture,
    analogy: s.analogy,
    rhyme: s.rhyme,
    story: JSON.parse(s.storyJson),
    keywords: JSON.parse(s.keywordsJson),
    mermaidCode: s.mermaidCode,
    diagramSpec: JSON.parse(s.diagramSpecJson),
    flashcards: JSON.parse(s.flashcardsJson),
    savedAt: s.createdAt,
  }));

  const activeCloudSheet =
    cloudSheets.find((s) => s.cloudId === selectedCloudId) ?? null;

  const handleCloudFlashcardToggle = async (
    sheet: LocalSavedSheet & { cloudId: number },
    cardId: string,
  ) => {
    const updatedCards = sheet.flashcards.map((c) =>
      c.id === cardId ? { ...c, mastered: !c.mastered } : c,
    );
    const token = await getIdToken();
    await fetch(`/api/library/sheets/${sheet.cloudId}/mastery`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ flashcards: updatedCards }),
    });
    queryClient.invalidateQueries({ queryKey: ['cloud-library', user?.uid] });
  };

  const handleCloudDelete = async (cloudId: number) => {
    const token = await getIdToken();
    await fetch(`/api/library/sheets/${cloudId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (selectedCloudId === cloudId) setSelectedCloudId(null);
    queryClient.invalidateQueries({ queryKey: ['cloud-library', user?.uid] });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <GoalPersonalizationBar compact />

      {/* Cloud Sync Banner */}
      {!user && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-blue-200 bg-blue-50/60 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Cloud className="mt-0.5 h-5 w-5 text-blue-700" />
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Sign in with Google to save your Study Sheets in Cloud SQL
              </h2>
              <p className="text-sm text-slate-600">
                Your offline cache works immediately on this device. Sign in to sync across laptop
                and phone.
              </p>
            </div>
          </div>
          <Button onClick={signInWithGoogle} className="gap-2 shrink-0">
            <LogIn className="h-4 w-4" />
            Sign In with Google
          </Button>
        </div>
      )}

      {/* Active Sheet Viewer */}
      {activeCloudSheet && (
        <div className="space-y-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedCloudId(null)}
          >
            Back to Library
          </Button>
          <StudySheetView
            sheet={activeCloudSheet as StudySheetData}
            goalTrack={activeCloudSheet.goalTrack}
            level={activeCloudSheet.level}
            language={activeCloudSheet.language}
            isSaved
            onToggleMastered={(cid) =>
              handleCloudFlashcardToggle(activeCloudSheet, cid)
            }
          />
        </div>
      )}

      {!activeCloudSheet && selectedLocalSheet && (
        <div className="space-y-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedLocalSheet(null)}
          >
            Back to Library
          </Button>
          <StudySheetView
            sheet={selectedLocalSheet}
            goalTrack={selectedLocalSheet.goalTrack}
            level={selectedLocalSheet.level}
            language={selectedLocalSheet.language}
            isSaved
            onToggleMastered={(cid) =>
              toggleLocalFlashcard(selectedLocalSheet.localId, cid)
            }
          />
        </div>
      )}

      {/* Library Grid */}
      {!activeCloudSheet && !selectedLocalSheet && (
        <div className="space-y-8">
          {user && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Cloud Synced One-Pagers ({cloudSheets.length})
                </h2>
                {cloudQuery.isLoading && (
                  <span className="text-xs text-slate-500">Syncing...</span>
                )}
              </div>

              {cloudSheets.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
                  No cloud sheets yet. Generate a visual study sheet in{' '}
                  <Link to="/studio" className="font-semibold text-blue-700 hover:underline">
                    Study Studio
                  </Link>{' '}
                  and click &ldquo;Save One-Pager&rdquo;.
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {cloudSheets.map((s) => {
                    const mastered = s.flashcards.filter((c) => c.mastered).length;
                    return (
                      <div
                        key={s.cloudId}
                        className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
                      >
                        <div>
                          <div className="flex items-center justify-between text-xs text-slate-500">
                            <span>
                              {s.goalTrack} · {s.level} · {s.language.toUpperCase()}
                            </span>
                            <button
                              type="button"
                              aria-label="Delete study sheet"
                              onClick={() => handleCloudDelete(s.cloudId)}
                              className="text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <h3 className="mt-2 font-display text-lg font-semibold text-slate-900">
                            {s.topic}
                          </h3>
                          <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
                            {s.bigPicture}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                          <span className="font-mono text-xs text-emerald-700 tabular-nums">
                            {mastered}/{s.flashcards.length} cards mastered
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedCloudId(s.cloudId)}
                          >
                            Open
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* Offline Local Cache */}
          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-slate-900">
              Offline Device Cache ({localSheets.length} Sheets · {localBriefs.length} Exam Briefs ·{' '}
              {localLectures.length} Lectures)
            </h2>

            {localSheets.length === 0 ? (
              <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-blue-700" />
                  <p className="text-sm text-slate-600">
                    Saved sheets appear here for zero-internet hostel/commute revision.
                  </p>
                </div>
                <Link to="/studio">
                  <Button size="sm">Create First One-Pager</Button>
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {localSheets.map((s) => {
                  const mastered = s.flashcards.filter((c) => c.mastered).length;
                  return (
                    <div
                      key={s.localId}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span>
                            {s.goalTrack} · {s.level} · {s.language.toUpperCase()}
                          </span>
                          <button
                            type="button"
                            aria-label="Remove offline sheet"
                            onClick={() => removeLocalSheet(s.localId)}
                            className="text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <h3 className="mt-2 font-display text-lg font-semibold text-slate-900">
                          {s.topic}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
                          {s.bigPicture}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                        <span className="font-mono text-xs text-emerald-700 tabular-nums">
                          {mastered}/{s.flashcards.length} cards mastered
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedLocalSheet(s)}
                        >
                          Review Offline
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};

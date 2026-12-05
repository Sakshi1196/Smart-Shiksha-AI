import React, { useEffect, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Lightbulb, RotateCw } from 'lucide-react';
import type { StudySheetData } from '../shared/schemas';
import { Button } from './ui/button';

interface FlashcardDeck3DProps {
  cards: StudySheetData['flashcards'];
  onToggleMastered: (cardId: string) => void;
}

export const FlashcardDeck3D: React.FC<FlashcardDeck3DProps> = ({
  cards,
  onToggleMastered,
}) => {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const safeIndex = Math.min(index, Math.max(cards.length - 1, 0));
  const current = cards[safeIndex];
  const masteredCount = cards.filter((c) => c.mastered).length;

  useEffect(() => {
    setFlipped(false);
    setShowHint(false);
  }, [safeIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        setIndex((i) => (i + 1) % Math.max(cards.length, 1));
      } else if (e.key === 'ArrowLeft') {
        setIndex((i) => (i - 1 + Math.max(cards.length, 1)) % Math.max(cards.length, 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cards.length]);

  if (!current) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-2 text-slate-600">
          <span className="font-medium text-slate-900">Active-Recall 3D Flashcards</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            Card {safeIndex + 1} of {cards.length}
          </span>
        </div>
        <span className="font-mono text-xs font-medium text-emerald-700 tabular-nums">
          {masteredCount}/{cards.length} mastered
        </span>
      </div>

      {/* 3D CSS Perspective Card */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setFlipped((f) => !f)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') setFlipped((f) => !f);
        }}
        aria-label="Flip flashcard"
        className="perspective-1000 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-xl"
      >
        <div
          className={`preserve-3d relative min-h-[230px] w-full transition-transform duration-500 ${
            flipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* Front Face */}
          <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Question Prompt</span>
              <span className="inline-flex items-center gap-1 text-blue-700 font-medium">
                <RotateCw className="h-3.5 w-3.5" />
                Tap or Space to flip
              </span>
            </div>

            <p className="my-4 font-display text-lg font-semibold leading-snug text-slate-900 sm:text-xl">
              {current.front}
            </p>

            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                {current.mastered ? 'Status: Mastered' : 'Status: In Review'}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowHint((h) => !h);
                }}
                className="inline-flex items-center gap-1 font-medium text-amber-700 hover:underline"
              >
                <Lightbulb className="h-3.5 w-3.5" />
                {showHint ? 'Hide Memory Cue' : 'Memory Cue'}
              </button>
            </div>
          </div>

          {/* Back Face */}
          <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-xl border border-blue-200 bg-blue-50/70 p-6 shadow-xs">
            <div className="flex items-center justify-between text-xs text-blue-800">
              <span className="font-medium">Answer & Recall Anchor</span>
              <span className="inline-flex items-center gap-1">
                <RotateCw className="h-3.5 w-3.5" />
                Tap to flip back
              </span>
            </div>

            <p className="my-4 text-base font-medium leading-relaxed text-slate-900 sm:text-lg">
              {current.back}
            </p>

            <div className="rounded-lg border border-blue-200/80 bg-white px-3.5 py-2 text-xs text-slate-700">
              <span className="font-semibold text-amber-700">Memory Hook: </span>
              {current.memoryHint}
            </div>
          </div>
        </div>
      </div>

      {showHint && !flipped && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-900">
          <span className="font-semibold">Memory Cue: </span>
          {current.memoryHint}
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setIndex((i) => (i - 1 + cards.length) % cards.length)
            }
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIndex((i) => (i + 1) % cards.length)}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <Button
          type="button"
          variant={current.mastered ? 'secondary' : 'default'}
          size="sm"
          onClick={() => onToggleMastered(current.id)}
        >
          <CheckCircle2 className="h-4 w-4" />
          {current.mastered ? 'Mastered (Undo)' : 'Mark Mastered'}
        </Button>
      </div>
    </div>
  );
};

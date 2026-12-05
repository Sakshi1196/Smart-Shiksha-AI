import React, { useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  Printer,
} from 'lucide-react';
import type {
  GoalTrack,
  StudyLanguage,
  StudyLevel,
  StudySheetData,
} from '../shared/schemas';
import { ConceptSvgDiagram } from './ConceptSvgDiagram';
import { FlashcardDeck3D } from './FlashcardDeck3D';
import { MermaidDiagram } from './MermaidDiagram';
import { Button } from './ui/button';

interface StudySheetViewProps {
  sheet: StudySheetData;
  goalTrack: GoalTrack;
  level: StudyLevel;
  language: StudyLanguage;
  isSaved?: boolean;
  isSaving?: boolean;
  onSave?: () => void;
  onToggleMastered: (cardId: string) => void;
}

const LANG_LABEL: Record<StudyLanguage, string> = {
  en: 'English',
  hi: 'Hindi (हिन्दी)',
  mr: 'Marathi (मराठी)',
};

const LEVEL_LABEL: Record<StudyLevel, string> = {
  zero: 'Zero Level',
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export const StudySheetView: React.FC<StudySheetViewProps> = ({
  sheet,
  goalTrack,
  level,
  language,
  isSaved,
  isSaving,
  onSave,
  onToggleMastered,
}) => {
  const [diagramMode, setDiagramMode] = useState<'svg' | 'mermaid'>('svg');

  return (
    <div className="space-y-8 rounded-xl border border-slate-200 bg-white p-5 sm:p-8 print:border-none print:p-0">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-start">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-medium text-blue-700">{goalTrack}</span>
            <span aria-hidden="true">·</span>
            <span>{sheet.subject}</span>
            <span aria-hidden="true">·</span>
            <span>{LEVEL_LABEL[level]}</span>
            <span aria-hidden="true">·</span>
            <span>{LANG_LABEL[language]}</span>
          </div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {sheet.topic}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          {onSave && (
            <Button
              type="button"
              variant={isSaved ? 'secondary' : 'default'}
              size="sm"
              disabled={isSaving}
              onClick={onSave}
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="h-4 w-4 text-emerald-700" />
                  Saved
                </>
              ) : (
                <>
                  <BookmarkPlus className="h-4 w-4" />
                  {isSaving ? 'Saving...' : 'Save One-Pager'}
                </>
              )}
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.print()}
          >
            <Printer className="h-4 w-4" />
            Print / PDF
          </Button>
        </div>
      </div>

      {/* Section 1: Big Picture + Desi Analogy + Memory Rhyme */}
      <section className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
          <h3 className="text-xs font-semibold tracking-tight text-slate-500">
            01. The 60-Second Big Picture
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-800 sm:text-base">
            {sheet.bigPicture}
          </p>
        </div>

        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 p-5">
          <h3 className="text-xs font-semibold tracking-tight text-blue-800">
            02. Everyday Indian Analogy
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-800 sm:text-base">
            {sheet.analogy}
          </p>
        </div>

        <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-5">
          <h3 className="text-xs font-semibold tracking-tight text-amber-800">
            03. Memory Rhyme & Mnemonic
          </h3>
          <p className="mt-2.5 font-display text-base font-semibold leading-relaxed text-slate-900">
            “{sheet.rhyme}”
          </p>
        </div>
      </section>

      {/* Section 2: Visual Architecture (SVG + Mermaid Toggle) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              04. One-Glance Visual Diagram
            </h3>
            <p className="text-sm text-slate-500">
              Switch between interactive concept map and structured flowchart.
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 print:hidden">
            <button
              type="button"
              onClick={() => setDiagramMode('svg')}
              className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                diagramMode === 'svg'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Concept Illustration
            </button>
            <button
              type="button"
              onClick={() => setDiagramMode('mermaid')}
              className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                diagramMode === 'mermaid'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Flowchart Map
            </button>
          </div>
        </div>

        {diagramMode === 'svg' ? (
          <ConceptSvgDiagram spec={sheet.diagramSpec} />
        ) : (
          <MermaidDiagram code={sheet.mermaidCode} title="Concept Process Flowchart" />
        )}
      </section>

      {/* Section 3: Story Mode */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-blue-700" />
          <h3 className="font-display text-lg font-semibold text-slate-900">
            05. Story Mode (Cause & Effect Chain)
          </h3>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {sheet.story.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                Step 0{item.step}
              </span>
              <h4 className="mt-1 font-display text-base font-semibold text-slate-900">
                {item.title}
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {item.narrative}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: Anchor Keywords & Exam Traps */}
      <section className="space-y-3">
        <h3 className="font-display text-lg font-semibold text-slate-900">
          06. Anchor Keywords & Common Exam Traps
        </h3>
        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {sheet.keywords.map((kw, idx) => (
            <div
              key={idx}
              className="grid gap-3 p-4 sm:grid-cols-12 sm:items-start"
            >
              <div className="sm:col-span-3">
                <p className="font-display text-sm font-semibold text-slate-900">
                  {kw.term}
                </p>
              </div>
              <div className="sm:col-span-5">
                <p className="text-sm text-slate-700">{kw.cue}</p>
              </div>
              <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-900 sm:col-span-4">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                <span>
                  <strong className="font-semibold">Exam Trap: </strong>
                  {kw.examTrap}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 5: 3D Flip Flashcards */}
      <section className="border-t border-slate-200 pt-6 print:hidden">
        <FlashcardDeck3D
          cards={sheet.flashcards}
          onToggleMastered={onToggleMastered}
        />
      </section>
    </div>
  );
};

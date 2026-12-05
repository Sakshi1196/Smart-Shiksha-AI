import React, { Suspense, lazy, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Layers,
  MessageCircleQuestion,
  Mic,
  Target,
} from 'lucide-react';
import {
  GOAL_PROFILES,
  LANGUAGE_OPTIONS,
  LEVEL_OPTIONS,
  PRELOADED_BOHR_DEMOS,
} from '../data/goalsAndDemos';
import type { GoalTrack, StudyLevel } from '../shared/schemas';
import { useStudyStore } from '../store/useStudyStore';
import { ConceptSvgDiagram } from '../components/ConceptSvgDiagram';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { Button } from '../components/ui/button';

const HeroKnowledgeScene = lazy(() => import('../components/HeroKnowledgeScene'));

export const LandingPage: React.FC = () => {
  const { goalTrack, language, setGoalTrack, setLanguage } = useStudyStore();
  const [previewLevel, setPreviewLevel] = useState<StudyLevel>('zero');

  const profile = GOAL_PROFILES[goalTrack];
  const previewSheet = PRELOADED_BOHR_DEMOS[previewLevel];

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Hero Split Section */}
      <section className="grid items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between space-y-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-6">
          <div className="space-y-5">
            {/* Goal Selector Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="group"
                aria-label="Target exam profile"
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

              <div
                role="group"
                aria-label="Language"
                className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
              >
                {LANGUAGE_OPTIONS.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLanguage(l.id)}
                    className={`min-h-[36px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      language === l.id
                        ? 'bg-blue-700 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {l.native}
                  </button>
                ))}
              </div>
            </div>

            {/* Emotional Goal Greeting */}
            <div className="space-y-1">
              <p className="text-sm font-semibold text-amber-700">
                {profile.greeting[language]}
              </p>
              <h1
                className="font-display font-bold tracking-tight text-slate-900"
                style={{
                  fontSize: 'clamp(2rem, 3.8vw, 3.25rem)',
                  lineHeight: 1.08,
                  textWrap: 'balance',
                }}
              >
                Don&apos;t just read chapters. Remember them for life.
              </h1>
            </div>

            <p className="max-w-xl text-base leading-relaxed text-slate-600">
              SmartStudy AI adapts to your exact starting level (Zero to Advanced) before
              explaining a single word—turning 10-page chapters, long lectures, and dense PDFs into
              one visual page in English, Hindi, or Marathi.
            </p>

            {/* Primary CTA + PWA Install */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/studio">
                <Button size="lg" className="gap-2">
                  Open Study Studio
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <PWAInstallButton />
            </div>
          </div>

          {/* Goal Motivation Quote */}
          <div className="border-t border-slate-200 pt-4">
            <p className="text-sm font-medium text-slate-800">
              “{profile.quote[language]}”
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {profile.label} · {profile.examFocus}
            </p>
          </div>
        </div>

        {/* Lazy-Loaded 3D Scene (Landing Page Only) */}
        <div className="lg:col-span-6">
          <Suspense
            fallback={
              <div className="flex h-[320px] w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-900 text-sm text-slate-300 sm:h-[380px] lg:h-full lg:min-h-[430px]">
                Loading 3D Concept Core...
              </div>
            }
          >
            <HeroKnowledgeScene />
          </Suspense>
        </div>
      </section>

      {/* Proof Strip: Live Level-Adaptive Preview (10 Pages -> 1 Visual Page) */}
      <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-end">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-blue-700">
              Live Level-Adaptive Demo · Human Physiology
            </p>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              See how one topic shifts across all 4 levels
            </h2>
            <p className="text-sm text-slate-600">
              Tap Zero, Beginner, Intermediate, or Advanced below to watch the analogy, rhyme, and
              visual diagram adapt instantaneously.
            </p>
          </div>

          <div
            role="group"
            aria-label="Preview difficulty level"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            {LEVEL_OPTIONS.map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setPreviewLevel(lvl.id)}
                className={`min-h-[40px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  previewLevel === lvl.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lvl.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-500">Big Picture</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                {previewSheet.bigPicture}
              </p>
            </div>
            <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-4">
              <p className="text-xs font-semibold text-blue-800">Everyday Indian Analogy</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                {previewSheet.analogy}
              </p>
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-4">
              <p className="text-xs font-semibold text-amber-800">Memory Rhyme</p>
              <p className="mt-1.5 font-display text-sm font-semibold text-slate-900">
                “{previewSheet.rhyme}”
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ConceptSvgDiagram spec={previewSheet.diagramSpec} />
          </div>
        </div>
      </section>

      {/* Asymmetric Bento Capabilities Grid */}
      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Four focused tools built around how memory actually works
          </h2>
          <p className="text-sm text-slate-600">
            No cluttered feeds or endless chat threads—every tool ends in visual recall.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-12">
          <Link
            to="/studio"
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-blue-300 md:col-span-7"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium text-blue-700">01. Study Studio</span>
                <BookOpen className="h-5 w-5 text-blue-700" />
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900">
                One-Page Visual Chapters & 3D Flashcards
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Choose Zero, Beginner, Intermediate, or Advanced plus English, Hindi, or Marathi.
                Get a 60-second big picture, Indian analogy, rhyme, story chain, SVG & Mermaid
                diagram, exam traps, and 3D flip flashcards on one clean sheet.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 group-hover:gap-2 transition-all">
              Try Study Studio <ArrowRight className="h-4 w-4" />
            </span>
          </Link>

          <Link
            to="/exam"
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-amber-300 md:col-span-5"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium text-amber-700">02. Exam Mode</span>
                <Target className="h-5 w-5 text-amber-600" />
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900">
                Extract the High-Yield 20% from PDFs & Videos
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Upload a dense chapter PDF or paste a long video transcript. Isolate high-weightage
                topics, likely PYQs, formulas, and what you can safely skip tonight.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 group-hover:gap-2 transition-all">
              Open Exam Mode <ArrowRight className="h-4 w-4" />
            </span>
          </Link>

          <Link
            to="/lecture"
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-blue-300 md:col-span-5"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium text-blue-700">03. Lecture Listener</span>
                <Mic className="h-5 w-5 text-blue-700" />
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900">
                Record Class Audio & Auto-Build Memory Notes
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Record live classroom explanations or upload audio in English, Hindi, or Marathi.
                Transcribes speech and generates takeaways, memory hooks, and a concept map.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 group-hover:gap-2 transition-all">
              Open Lecture Listener <ArrowRight className="h-4 w-4" />
            </span>
          </Link>

          <Link
            to="/doubts"
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-emerald-300 md:col-span-7"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium text-emerald-700">04. Private Doubt Solver</span>
                <MessageCircleQuestion className="h-5 w-5 text-emerald-700" />
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900">
                Ask the Question You Were Afraid to Ask in Class
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Zero-judgment explanations that never make you feel behind. Get a warm direct answer,
                an everyday Indian analogy, 3 bite-sized steps, and a quick self-check.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 group-hover:gap-2 transition-all">
              Ask a Doubt Privately <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </section>

      {/* Offline PWA Summary Strip */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <Layers className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Built for Indian mobile networks & hostel Wi-Fi
            </h3>
            <p className="text-sm text-slate-600">
              Install SmartStudy AI as a lightweight PWA to review saved one-pagers and 3D flashcards
              even offline.
            </p>
          </div>
        </div>
        <Link to="/library" className="shrink-0">
          <Button variant="outline" size="sm">
            View Saved Library
          </Button>
        </Link>
      </section>
    </div>
  );
};

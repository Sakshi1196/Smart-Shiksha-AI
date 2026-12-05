import React, { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useLocation } from 'react-router-dom';
import { CheckCircle2, HeartHandshake, Loader2, Send } from 'lucide-react';
import { GoalPersonalizationBar } from '../components/GoalPersonalizationBar';
import { Button } from '../components/ui/button';
import { LEVEL_OPTIONS } from '../data/goalsAndDemos';
import { useAuth } from '../context/AuthContext';
import type { DoubtAnswerData } from '../shared/schemas';
import { useStudyStore } from '../store/useStudyStore';

const STARTER_DOUBTS = [
  'Why does pH go DOWN when acidity goes UP? I always get confused in MCQs.',
  'What actually IS electric potential difference vs current in daily life?',
  'If action and reaction are equal and opposite, why do things still move?',
  'What is the real difference between Fundamental Rights and DPSP?',
];

export const DoubtSolverPage: React.FC = () => {
  const location = useLocation();
  const { goalTrack, level, language, setLevel, localDoubts, addLocalDoubt } =
    useStudyStore();
  const { user, getIdToken } = useAuth();

  const [question, setQuestion] = useState('');
  const [noJudgmentMode, setNoJudgmentMode] = useState(true);
  const [revealCheckAnswer, setRevealCheckAnswer] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const state = location.state as { prefilledQuestion?: string } | null;
    if (state?.prefilledQuestion) {
      setQuestion(state.prefilledQuestion);
    }
  }, [location.state]);

  const askMutation = useMutation({
    mutationFn: async (q: string) => {
      const res = await fetch('/api/ai/doubt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          level,
          language,
          goalTrack,
          noJudgmentMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not solve doubt.');
      return { question: q, answer: data as DoubtAnswerData };
    },
    onSuccess: async ({ question: askedQ, answer }) => {
      addLocalDoubt({
        localId: `doubt-${Date.now()}`,
        question: askedQ,
        answer,
        level,
        language,
        goalTrack,
        savedAt: new Date().toISOString(),
      });
      setQuestion('');

      if (user) {
        try {
          const token = await getIdToken();
          await fetch('/api/library/doubts', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              question: askedQ,
              answer: answer.directAnswer,
              analogy: answer.everydayAnalogy,
              level,
              language,
              goalTrack,
            }),
          });
        } catch {
          // Keep local thread even if background cloud sync fails
        }
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    askMutation.mutate(question.trim());
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <GoalPersonalizationBar compact />

      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Private Doubt Solver
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Ask any question—even the basics you felt too shy to ask in front of 200 classmates.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setNoJudgmentMode((v) => !v)}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              noJudgmentMode
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            <HeartHandshake className="h-4 w-4 text-emerald-700" />
            {noJudgmentMode ? 'Zero-Judgment Mode: ON' : 'Standard Mentor Mode'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">Explain at level:</span>
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
              {LEVEL_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLevel(opt.id)}
                  className={`min-h-[34px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    level === opt.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={3}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Type your doubt honestly—no question is too basic..."
            className="w-full rounded-lg border border-slate-300 bg-white p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {STARTER_DOUBTS.slice(0, 2).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQuestion(q)}
                  className="text-left text-xs text-blue-700 hover:underline cursor-pointer"
                >
                  Try: “{q.slice(0, 44)}...”
                </button>
              ))}
            </div>

            <Button
              type="submit"
              disabled={askMutation.isPending || !question.trim()}
              className="gap-2"
            >
              {askMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Thinking Gently...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Ask Privately
                </>
              )}
            </Button>
          </div>
        </form>

        {askMutation.isError && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {askMutation.error.message}
          </div>
        )}
      </div>

      {/* Doubt Responses */}
      <div className="space-y-5">
        {localDoubts.map((item) => {
          const revealed = revealCheckAnswer[item.localId] ?? false;
          return (
            <article
              key={item.localId}
              className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  “{item.question}”
                </h2>
                <span className="text-xs text-slate-500">
                  {item.goalTrack} · {item.level} · {item.language.toUpperCase()}
                </span>
              </div>

              <p className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-sm font-medium text-emerald-900">
                {item.answer.encouragement}
              </p>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-500">Direct Answer</h3>
                <p className="text-sm leading-relaxed text-slate-800 sm:text-base">
                  {item.answer.directAnswer}
                </p>
              </div>

              <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-4">
                <h3 className="text-xs font-semibold text-blue-800">Everyday Indian Analogy</h3>
                <p className="mt-1 text-sm text-slate-800">{item.answer.everydayAnalogy}</p>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-500">Step-by-Step Clarity</h3>
                <ol className="space-y-1.5">
                  {item.answer.stepByStep.map((step, idx) => (
                    <li key={idx} className="text-sm text-slate-700">
                      <span className="mr-2 font-mono text-xs font-semibold text-blue-700">
                        {idx + 1}.
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700">
                    10-Second Self-Check
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setRevealCheckAnswer((prev) => ({
                        ...prev,
                        [item.localId]: !revealed,
                      }))
                    }
                    className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                  >
                    {revealed ? 'Hide answer' : 'Check your answer'}
                  </button>
                </div>
                <p className="mt-1.5 text-sm font-medium text-slate-900">
                  {item.answer.checkQuestion.question}
                </p>
                {revealed && (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                    {item.answer.checkQuestion.answer}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

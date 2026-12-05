import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import {
  AlertTriangle,
  BookmarkCheck,
  BookmarkPlus,
  Clock,
  FileUp,
  Loader2,
  Target,
} from 'lucide-react';
import { GoalPersonalizationBar } from '../components/GoalPersonalizationBar';
import { MermaidDiagram } from '../components/MermaidDiagram';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';
import type { ExamBriefData } from '../shared/schemas';
import { useStudyStore } from '../store/useStudyStore';

const SAMPLE_TRANSCRIPT = `Today we cover Electrochemistry for JEE and NEET. First, galvanic cells convert chemical energy to electrical energy—remember Anode is Negative and Oxidation happens here (LOAN: Left Oxidation Anode Negative). Salt bridge maintains electrical neutrality using KCl or KNO3. Next, Nernst equation: E = E0 - (0.0591/n) log Q at 298 K. At equilibrium E = 0, so E0 = (0.0591/n) log K. Faraday's First Law: W = ZIt = (E*I*t)/96500. Kohlrausch law states limiting molar conductivity is the sum of cation and anion contributions—used heavily for weak electrolytes like acetic acid.`;

export const ExamModePage: React.FC = () => {
  const { goalTrack, saveLocalBrief } = useStudyStore();
  const { user, getIdToken } = useAuth();

  const [title, setTitle] = useState('Electrochemistry High-Yield Brief');
  const [timeHorizon, setTimeHorizon] = useState<'tonight' | '3days' | '1week'>('tonight');
  const [contentText, setContentText] = useState(SAMPLE_TRANSCRIPT);
  const [pdfFileName, setPdfFileName] = useState<string | null>(null);
  const [pdfBase64, setPdfBase64] = useState<string | undefined>(undefined);
  const [brief, setBrief] = useState<ExamBriefData | null>(null);
  const [saved, setSaved] = useState(false);

  const extractMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/ai/exam-mode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim() || 'Exam Chapter Brief',
          contentText: contentText.trim() || undefined,
          pdfBase64,
          goalTrack,
          timeHorizon,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to analyze material.');
      return data as ExamBriefData;
    },
    onSuccess: (data) => {
      setBrief(data);
      setSaved(false);
    },
  });

  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 12 * 1024 * 1024) {
      alert('Please select a PDF under 12 MB.');
      return;
    }
    setPdfFileName(file.name);
    if (!title || title === 'Electrochemistry High-Yield Brief') {
      setTitle(file.name.replace(/\.pdf$/i, ''));
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      setPdfBase64(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveBrief = async () => {
    if (!brief) return;
    saveLocalBrief({
      ...brief,
      localId: `brief-${Date.now()}`,
      goalTrack,
      savedAt: new Date().toISOString(),
    });
    setSaved(true);

    if (user) {
      const token = await getIdToken();
      await fetch('/api/library/exam-briefs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...brief,
          goalTrack,
          timeHorizon,
        }),
      });
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <GoalPersonalizationBar compact />

      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Exam Mode — High-Yield 20% Extractor
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Upload a chapter PDF or paste a long YouTube/lecture transcript. Find what actually
              comes in {goalTrack} and what to skip when time is short.
            </p>
          </div>

          <div
            role="group"
            aria-label="Time left before exam"
            className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 shrink-0"
          >
            {(
              [
                { id: 'tonight', label: 'Tonight' },
                { id: '3days', label: '3 Days' },
                { id: '1week', label: '1 Week' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTimeHorizon(opt.id)}
                className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  timeHorizon === opt.id
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Chapter or Video Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 text-center">
                <FileUp className="h-6 w-6 text-blue-700" />
                <span className="text-sm font-medium text-slate-900">
                  {pdfFileName ? `Selected PDF: ${pdfFileName}` : 'Upload Chapter PDF (up to 12 MB)'}
                </span>
                <span className="text-xs text-slate-500">
                  NCERT chapters, coaching modules, or question banks
                </span>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handlePdfUpload}
                  className="hidden"
                />
              </label>
              {pdfFileName && (
                <button
                  type="button"
                  onClick={() => {
                    setPdfFileName(null);
                    setPdfBase64(undefined);
                  }}
                  className="mt-2 block w-full text-center text-xs font-medium text-red-600 hover:underline"
                >
                  Remove PDF
                </button>
              )}
            </div>
          </div>

          <div className="space-y-3 lg:col-span-7">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Or paste long lecture transcript / chapter notes
              </label>
              <button
                type="button"
                onClick={() => setContentText(SAMPLE_TRANSCRIPT)}
                className="text-xs font-medium text-blue-700 hover:underline cursor-pointer"
              >
                Load sample transcript
              </button>
            </div>
            <textarea
              rows={6}
              value={contentText}
              onChange={(e) => setContentText(e.target.value)}
              placeholder="Paste a 45-minute lecture transcript or textbook text..."
              className="w-full rounded-lg border border-slate-300 bg-white p-3.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
            />
            <div className="flex justify-end">
              <Button
                type="button"
                variant="amber"
                size="lg"
                disabled={extractMutation.isPending || (!contentText.trim() && !pdfBase64)}
                onClick={() => extractMutation.mutate()}
                className="gap-2"
              >
                {extractMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Extracting High-Yield Core...
                  </>
                ) : (
                  <>
                    <Target className="h-4 w-4" />
                    Extract High-Yield Brief
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        {extractMutation.isError && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {extractMutation.error.message}
          </div>
        )}
      </div>

      {brief && (
        <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-amber-700">{goalTrack} Exam Brief</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                  <Clock className="h-3.5 w-3.5" /> {brief.estimatedReadSaved}
                </span>
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900">
                {brief.title}
              </h2>
            </div>

            <Button
              variant={saved ? 'secondary' : 'default'}
              size="sm"
              onClick={handleSaveBrief}
              className="gap-2"
            >
              {saved ? <BookmarkCheck className="h-4 w-4 text-emerald-700" /> : <BookmarkPlus className="h-4 w-4" />}
              {saved ? 'Saved to Library' : 'Save Brief'}
            </Button>
          </div>

          {/* Top 20% High-Yield Topics */}
          <section className="space-y-3">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              01. High-Yield 20% Core (80% of Marks)
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              {brief.highYield.map((item, i) => (
                <div key={i} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-display text-base font-semibold text-slate-900">
                      {item.topic}
                    </h4>
                    <span className="font-mono text-xs font-medium text-amber-700 tabular-nums">
                      {item.weightage}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-700">{item.summary}</p>
                  <p className="mt-2 text-xs text-slate-500">
                    <strong className="text-slate-700">Why examiners ask: </strong>
                    {item.whyItComes}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Likely PYQ Questions */}
          <section className="space-y-3">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              02. Likely Exam Questions & Answer Keys
            </h3>
            <div className="space-y-3">
              {brief.likelyQuestions.map((q, i) => (
                <div key={i} className="rounded-xl border border-slate-200 p-4">
                  <div className="text-xs font-medium text-blue-700">{q.examStyle}</div>
                  <p className="mt-1 font-medium text-slate-900">{q.question}</p>
                  <p className="mt-2 text-sm text-emerald-800">
                    <strong>Key: </strong>{q.answerKey}
                  </p>
                  <div className="mt-2 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                    <span>{q.trapWarning}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Formulas / Facts + Skip List */}
          <section className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                03. Must-Memorize Formulas & Anchor Facts
              </h3>
              <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
                {brief.formulasOrFacts.map((f, i) => (
                  <div key={i} className="p-3.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">{f.label}</span>
                      <code className="font-mono text-xs text-blue-800">{f.value}</code>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{f.memoryCue}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 lg:col-span-5">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                04. Safe to Skim (Low-Yield Now)
              </h3>
              <div className="space-y-2.5">
                {brief.skipList.map((s, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="text-sm font-semibold text-slate-800">{s.section}</div>
                    <p className="mt-1 text-xs text-slate-600">{s.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Revision Order Mermaid */}
          <section className="space-y-3">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              05. Optimal Revision Sequence
            </h3>
            <MermaidDiagram code={brief.timelineMermaid} />
          </section>
        </div>
      )}
    </div>
  );
};

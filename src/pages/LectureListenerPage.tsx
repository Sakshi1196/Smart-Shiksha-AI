import React, { useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  Loader2,
  Mic,
  Square,
  Upload,
} from 'lucide-react';
import { GoalPersonalizationBar } from '../components/GoalPersonalizationBar';
import { MermaidDiagram } from '../components/MermaidDiagram';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';
import type { LectureAnalysisData } from '../shared/schemas';
import { useStudyStore } from '../store/useStudyStore';

const SAMPLE_LECTURE = `Sir said today: Dekho, Lenz's Law basically Nature ki laziness nahi, Energy Conservation hai. Jab tum magnet ka North pole coil ke paas laate ho, induced current aisa magnetic field banata hai jo us North pole ko repel kare—matlab coil ke front face par North polarity ban jaati hai. Agar attract karta toh bina work kiye magnet accelerate hota aur free energy mil jaati, which violates Law of Conservation of Energy!`;

export const LectureListenerPage: React.FC = () => {
  const navigate = useNavigate();
  const { goalTrack, language, saveLocalLecture } = useStudyStore();
  const { user, getIdToken } = useAuth();

  const [title, setTitle] = useState('Lenz Law Classroom Recording');
  const [transcriptText, setTranscriptText] = useState(SAMPLE_LECTURE);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audioBase64, setAudioBase64] = useState<string | undefined>(undefined);
  const [audioMime, setAudioMime] = useState<
    'audio/webm' | 'audio/mp3' | 'audio/wav' | 'audio/ogg' | 'audio/mp4' | undefined
  >(undefined);
  const [audioLabel, setAudioLabel] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<LectureAnalysisData | null>(null);
  const [saved, setSaved] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const startRecording = async () => {
    setMicError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : 'audio/mp4';
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const reader = new FileReader();
        reader.onload = () => {
          const result = String(reader.result || '');
          const b64 = result.includes(',') ? result.split(',')[1] : result;
          setAudioBase64(b64);
          setAudioMime(mimeType === 'audio/webm' ? 'audio/webm' : 'audio/mp4');
          setAudioLabel(`Recorded audio (${seconds}s)`);
        };
        reader.readAsDataURL(blob);
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setSeconds(0);
      setRecording(true);
      timerRef.current = window.setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setMicError(
        'Microphone permission is unavailable in this browser view. You can upload an audio file or paste lecture notes below.',
      );
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  };

  const handleAudioFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setMicError('Please upload an audio clip under 15 MB.');
      return;
    }
    setMicError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const b64 = result.includes(',') ? result.split(',')[1] : result;
      setAudioBase64(b64);
      const ext = file.name.toLowerCase();
      setAudioMime(
        ext.endsWith('.wav')
          ? 'audio/wav'
          : ext.endsWith('.ogg')
            ? 'audio/ogg'
            : ext.endsWith('.mp4') || ext.endsWith('.m4a')
              ? 'audio/mp4'
              : ext.endsWith('.webm')
                ? 'audio/webm'
                : 'audio/mp3',
      );
      setAudioLabel(`Uploaded: ${file.name}`);
    };
    reader.readAsDataURL(file);
  };

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/ai/lecture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim() || 'Classroom Lecture',
          audioBase64,
          mimeType: audioMime,
          transcriptText: audioBase64 ? undefined : transcriptText.trim(),
          language,
          goalTrack,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not process lecture.');
      return data as LectureAnalysisData;
    },
    onSuccess: (data) => {
      setAnalysis(data);
      setSaved(false);
    },
  });

  const handleSave = async () => {
    if (!analysis) return;
    saveLocalLecture({
      ...analysis,
      localId: `lecture-${Date.now()}`,
      language,
      savedAt: new Date().toISOString(),
    });
    setSaved(true);
    if (user) {
      const token = await getIdToken();
      await fetch('/api/library/lectures', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...analysis,
          language,
        }),
      });
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <GoalPersonalizationBar compact />

      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="border-b border-slate-200 pb-4">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Lecture Listener — Class Audio to Memory Notes
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Record your teacher&apos;s explanation (even mixed Hindi/English/Marathi) or upload audio.
            Get clean takeaways, memory hooks, and shy-to-ask doubts ready to explore.
          </p>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Lecture Topic
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">Live Mic Capture</span>
                {recording && (
                  <span className="font-mono text-xs font-semibold text-red-700 tabular-nums">
                    REC · {String(Math.floor(seconds / 60)).padStart(2, '0')}:
                    {String(seconds % 60).padStart(2, '0')}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {!recording ? (
                  <Button type="button" onClick={startRecording} className="flex-1 gap-2">
                    <Mic className="h-4 w-4" />
                    Record Lecture
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={stopRecording}
                    className="flex-1 gap-2"
                  >
                    <Square className="h-4 w-4" />
                    Stop Recording
                  </Button>
                )}

                <label className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-50">
                  <Upload className="h-4 w-4 text-blue-700" />
                  Upload Audio
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleAudioFile}
                    className="hidden"
                  />
                </label>
              </div>

              {audioLabel && (
                <div className="flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-900">
                  <span>{audioLabel}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setAudioBase64(undefined);
                      setAudioLabel(null);
                    }}
                    className="font-medium text-red-600 hover:underline"
                  >
                    Clear
                  </button>
                </div>
              )}

              {micError && (
                <p className="text-xs text-amber-800">{micError}</p>
              )}
            </div>
          </div>

          <div className="space-y-3 lg:col-span-7">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Or test with classroom Hinglish/English transcript
              </label>
              <button
                type="button"
                onClick={() => {
                  setAudioBase64(undefined);
                  setAudioLabel(null);
                  setTranscriptText(SAMPLE_LECTURE);
                }}
                className="text-xs font-medium text-blue-700 hover:underline cursor-pointer"
              >
                Load Hinglish sample
              </button>
            </div>
            <textarea
              rows={6}
              value={transcriptText}
              onChange={(e) => setTranscriptText(e.target.value)}
              placeholder="Paste rough class notes or transcript if not recording audio..."
              className="w-full rounded-lg border border-slate-300 bg-white p-3.5 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
            />
            <div className="flex justify-end">
              <Button
                type="button"
                size="lg"
                disabled={analyzeMutation.isPending || (!audioBase64 && !transcriptText.trim())}
                onClick={() => analyzeMutation.mutate()}
                className="gap-2"
              >
                {analyzeMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Transcribing & Structuring...
                  </>
                ) : (
                  'Convert Lecture to Memory Notes'
                )}
              </Button>
            </div>
          </div>
        </div>

        {analyzeMutation.isError && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {analyzeMutation.error.message}
          </div>
        )}
      </div>

      {analysis && (
        <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              {analysis.title}
            </h2>
            <Button
              variant={saved ? 'secondary' : 'default'}
              size="sm"
              onClick={handleSave}
              className="gap-2"
            >
              {saved ? <BookmarkCheck className="h-4 w-4 text-emerald-700" /> : <BookmarkPlus className="h-4 w-4" />}
              {saved ? 'Saved to Library' : 'Save Lecture Notes'}
            </Button>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                01. Core Takeaways
              </h3>
              <ul className="space-y-2.5">
                {analysis.takeaways.map((t, i) => (
                  <li
                    key={i}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800"
                  >
                    <span className="mr-2 font-mono text-xs font-semibold text-blue-700">
                      0{i + 1}.
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4 lg:col-span-6">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                02. Memory Hooks from This Lecture
              </h3>
              <div className="space-y-3">
                {analysis.memoryHooks.map((h, i) => (
                  <div key={i} className="rounded-lg border border-amber-200 bg-amber-50/60 p-4">
                    <div className="text-sm font-semibold text-slate-900">{h.concept}</div>
                    <p className="mt-1 text-sm text-slate-700">{h.hook}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <section className="space-y-3">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              03. Concept Map
            </h3>
            <MermaidDiagram code={analysis.mermaidCode} />
          </section>

          <section className="space-y-3">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              04. Doubts You Might Have Missed Asking in Class
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              {analysis.suggestedDoubts.map((q, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() =>
                    navigate('/doubts', { state: { prefilledQuestion: q } })
                  }
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/40 cursor-pointer"
                >
                  <span className="text-sm font-medium text-slate-900">{q}</span>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                    Ask privately <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              ))}
            </div>
          </section>

          <details className="rounded-xl border border-slate-200 p-4">
            <summary className="cursor-pointer text-sm font-semibold text-slate-700">
              View Raw Transcript
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {analysis.transcript}
            </p>
          </details>
        </div>
      )}
    </div>
  );
};

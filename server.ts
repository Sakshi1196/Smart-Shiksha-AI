import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  createDoubtThread,
  createExamBrief,
  createLectureNote,
  createStudySheet,
  deleteStudySheet,
  listDoubtThreads,
  listExamBriefs,
  listLectureNotes,
  listStudySheets,
  updateStudySheetMastery,
  updateUserPreferences,
} from './src/db/repository.ts';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  analyzeLecture,
  generateExamBrief,
  generateStudySheet,
  solveDoubt,
} from './src/server/ai.ts';
import {
  DoubtRequestSchema,
  ExamModeRequestSchema,
  GoalTrackSchema,
  LectureRequestSchema,
  StudyLanguageSchema,
  StudyLevelSchema,
  StudySheetRequestSchema,
} from './src/shared/schemas.ts';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '25mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// --- AI Generation Endpoints (Server-Side Gemini API) ---

app.post('/api/ai/study-sheet', async (req, res) => {
  const parsed = StudySheetRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please enter a valid topic and learning preferences.' });
  }
  try {
    const sheet = await generateStudySheet(parsed.data);
    res.json(sheet);
  } catch (err: unknown) {
    console.error('Error generating study sheet:', err);
    const message = err instanceof Error ? err.message : 'Study sheet generation failed.';
    res.status(502).json({ error: message });
  }
});

app.post('/api/ai/exam-mode', async (req, res) => {
  const parsed = ExamModeRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please provide a title and PDF or text material.' });
  }
  if (!parsed.data.contentText && !parsed.data.pdfBase64) {
    return res.status(400).json({ error: 'Upload a PDF or paste lecture/chapter notes to analyze.' });
  }
  try {
    const brief = await generateExamBrief(parsed.data);
    res.json(brief);
  } catch (err: unknown) {
    console.error('Error generating exam brief:', err);
    const message = err instanceof Error ? err.message : 'Exam Mode extraction failed.';
    res.status(502).json({ error: message });
  }
});

app.post('/api/ai/lecture', async (req, res) => {
  const parsed = LectureRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please provide a lecture title and audio or transcript.' });
  }
  if (!parsed.data.audioBase64 && !parsed.data.transcriptText) {
    return res.status(400).json({ error: 'Record audio, upload an audio file, or paste lecture notes.' });
  }
  try {
    const notes = await analyzeLecture(parsed.data);
    res.json(notes);
  } catch (err: unknown) {
    console.error('Error analyzing lecture:', err);
    const message = err instanceof Error ? err.message : 'Lecture analysis failed.';
    res.status(502).json({ error: message });
  }
});

app.post('/api/ai/doubt', async (req, res) => {
  const parsed = DoubtRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please write your doubt clearly (2–1500 characters).' });
  }
  try {
    const answer = await solveDoubt(parsed.data);
    res.json(answer);
  } catch (err: unknown) {
    console.error('Error solving doubt:', err);
    const message = err instanceof Error ? err.message : 'Could not answer doubt right now.';
    res.status(502).json({ error: message });
  }
});

// --- Authenticated Cloud SQL Persistence Endpoints ---

app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
  res.json({ user: req.dbUser });
});

const PreferencesUpdateSchema = z.object({
  goalTrack: GoalTrackSchema.optional(),
  preferredLang: StudyLanguageSchema.optional(),
  defaultLevel: StudyLevelSchema.optional(),
});

app.patch('/api/me', requireAuth, async (req: AuthRequest, res) => {
  const parsed = PreferencesUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid profile preferences.' });
  }
  try {
    const updated = await updateUserPreferences(req.dbUser!.uid, parsed.data);
    res.json({ user: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to update profile.';
    res.status(500).json({ error: message });
  }
});

app.get('/api/library', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.dbUser!.id;
    const [sheets, briefs, lectures, doubts] = await Promise.all([
      listStudySheets(userId),
      listExamBriefs(userId),
      listLectureNotes(userId),
      listDoubtThreads(userId),
    ]);
    res.json({ sheets, briefs, lectures, doubts });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to load library.';
    res.status(500).json({ error: message });
  }
});

const SaveSheetSchema = z.object({
  topic: z.string().min(1),
  subject: z.string().min(1),
  goalTrack: GoalTrackSchema,
  level: StudyLevelSchema,
  language: StudyLanguageSchema,
  bigPicture: z.string(),
  analogy: z.string(),
  rhyme: z.string(),
  story: z.array(z.object({ step: z.number(), title: z.string(), narrative: z.string() })),
  keywords: z.array(z.object({ term: z.string(), cue: z.string(), examTrap: z.string() })),
  mermaidCode: z.string(),
  diagramSpec: z.object({
    title: z.string(),
    caption: z.string(),
    layout: z.enum(['flow', 'cycle', 'compare']),
    nodes: z.array(z.any()),
    links: z.array(z.any()),
  }),
  flashcards: z.array(
    z.object({
      id: z.string(),
      front: z.string(),
      back: z.string(),
      memoryHint: z.string(),
      mastered: z.boolean().optional(),
    }),
  ),
});

app.post('/api/library/sheets', requireAuth, async (req: AuthRequest, res) => {
  const parsed = SaveSheetSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid study sheet payload.' });
  }
  try {
    const data = parsed.data;
    const masteredCount = data.flashcards.filter((c) => c.mastered).length;
    const saved = await createStudySheet(req.dbUser!.id, {
      topic: data.topic,
      subject: data.subject,
      goalTrack: data.goalTrack,
      level: data.level,
      language: data.language,
      bigPicture: data.bigPicture,
      analogy: data.analogy,
      rhyme: data.rhyme,
      storyJson: JSON.stringify(data.story),
      keywordsJson: JSON.stringify(data.keywords),
      mermaidCode: data.mermaidCode,
      diagramSpecJson: JSON.stringify(data.diagramSpec),
      flashcardsJson: JSON.stringify(data.flashcards),
      masteredCount,
      totalCards: data.flashcards.length,
    });
    res.status(201).json({ sheet: saved });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to save study sheet.';
    res.status(500).json({ error: message });
  }
});

app.patch('/api/library/sheets/:id/mastery', requireAuth, async (req: AuthRequest, res) => {
  const sheetId = Number(req.params.id);
  if (!Number.isInteger(sheetId) || sheetId <= 0) {
    return res.status(400).json({ error: 'Invalid sheet ID.' });
  }
  const MasterySchema = z.object({
    flashcards: z.array(
      z.object({
        id: z.string(),
        front: z.string(),
        back: z.string(),
        memoryHint: z.string(),
        mastered: z.boolean().optional(),
      }),
    ),
  });
  const parsed = MasterySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid flashcards payload.' });
  }
  try {
    const masteredCount = parsed.data.flashcards.filter((c) => c.mastered).length;
    const updated = await updateStudySheetMastery(
      req.dbUser!.id,
      sheetId,
      JSON.stringify(parsed.data.flashcards),
      masteredCount,
    );
    if (!updated) {
      return res.status(404).json({ error: 'Study sheet not found.' });
    }
    res.json({ sheet: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to update mastery.';
    res.status(500).json({ error: message });
  }
});

app.delete('/api/library/sheets/:id', requireAuth, async (req: AuthRequest, res) => {
  const sheetId = Number(req.params.id);
  if (!Number.isInteger(sheetId) || sheetId <= 0) {
    return res.status(400).json({ error: 'Invalid sheet ID.' });
  }
  try {
    const deleted = await deleteStudySheet(req.dbUser!.id, sheetId);
    if (!deleted) {
      return res.status(404).json({ error: 'Study sheet not found.' });
    }
    res.json({ deletedId: sheetId });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to delete sheet.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/library/exam-briefs', requireAuth, async (req: AuthRequest, res) => {
  const BodySchema = z.object({
    title: z.string().min(1),
    goalTrack: GoalTrackSchema,
    timeHorizon: z.string(),
    highYield: z.array(z.any()),
    likelyQuestions: z.array(z.any()),
    formulasOrFacts: z.array(z.any()),
    skipList: z.array(z.any()),
    timelineMermaid: z.string(),
  });
  const parsed = BodySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid exam brief payload.' });
  }
  try {
    const d = parsed.data;
    const saved = await createExamBrief(req.dbUser!.id, {
      title: d.title,
      goalTrack: d.goalTrack,
      timeHorizon: d.timeHorizon,
      highYieldJson: JSON.stringify(d.highYield),
      questionsJson: JSON.stringify(d.likelyQuestions),
      formulasJson: JSON.stringify(d.formulasOrFacts),
      skipListJson: JSON.stringify(d.skipList),
      timelineMermaid: d.timelineMermaid,
    });
    res.status(201).json({ brief: saved });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to save exam brief.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/library/lectures', requireAuth, async (req: AuthRequest, res) => {
  const BodySchema = z.object({
    title: z.string().min(1),
    language: StudyLanguageSchema,
    transcript: z.string(),
    takeaways: z.array(z.string()),
    memoryHooks: z.array(z.any()),
    mermaidCode: z.string(),
  });
  const parsed = BodySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid lecture note payload.' });
  }
  try {
    const d = parsed.data;
    const saved = await createLectureNote(req.dbUser!.id, {
      title: d.title,
      language: d.language,
      transcript: d.transcript,
      takeawaysJson: JSON.stringify(d.takeaways),
      hooksJson: JSON.stringify(d.memoryHooks),
      mermaidCode: d.mermaidCode,
    });
    res.status(201).json({ lecture: saved });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to save lecture note.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/library/doubts', requireAuth, async (req: AuthRequest, res) => {
  const BodySchema = z.object({
    question: z.string().min(1),
    answer: z.string().min(1),
    analogy: z.string(),
    level: StudyLevelSchema,
    language: StudyLanguageSchema,
    goalTrack: GoalTrackSchema,
  });
  const parsed = BodySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid doubt payload.' });
  }
  try {
    const saved = await createDoubtThread(req.dbUser!.id, parsed.data);
    res.status(201).json({ doubt: saved });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to save doubt.';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SmartStudy AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

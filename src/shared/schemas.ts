import { z } from 'zod';

export const GoalTrackSchema = z.enum(['NEET', 'JEE', 'UPSC', 'GATE', 'School']);
export type GoalTrack = z.infer<typeof GoalTrackSchema>;

export const StudyLevelSchema = z.enum(['zero', 'beginner', 'intermediate', 'advanced']);
export type StudyLevel = z.infer<typeof StudyLevelSchema>;

export const StudyLanguageSchema = z.enum(['en', 'hi', 'mr']);
export type StudyLanguage = z.infer<typeof StudyLanguageSchema>;

export const StudySheetRequestSchema = z.object({
  topic: z.string().trim().min(2).max(200),
  sourceText: z.string().trim().max(20000).optional(),
  goalTrack: GoalTrackSchema,
  level: StudyLevelSchema,
  language: StudyLanguageSchema,
});

export const DiagramNodeSchema = z.object({
  id: z.string(),
  label: z.string(),
  sublabel: z.string(),
  tone: z.enum(['blue', 'amber', 'emerald', 'slate']),
});

export const DiagramLinkSchema = z.object({
  from: z.string(),
  to: z.string(),
  label: z.string(),
});

export const FlashcardSchema = z.object({
  id: z.string(),
  front: z.string(),
  back: z.string(),
  memoryHint: z.string(),
  mastered: z.boolean().optional(),
});

export const StudySheetDataSchema = z.object({
  topic: z.string(),
  subject: z.string(),
  bigPicture: z.string(),
  analogy: z.string(),
  rhyme: z.string(),
  story: z.array(
    z.object({
      step: z.number(),
      title: z.string(),
      narrative: z.string(),
    }),
  ),
  keywords: z.array(
    z.object({
      term: z.string(),
      cue: z.string(),
      examTrap: z.string(),
    }),
  ),
  mermaidCode: z.string(),
  diagramSpec: z.object({
    title: z.string(),
    caption: z.string(),
    layout: z.enum(['flow', 'cycle', 'compare']),
    nodes: z.array(DiagramNodeSchema),
    links: z.array(DiagramLinkSchema),
  }),
  flashcards: z.array(FlashcardSchema),
});

export type StudySheetData = z.infer<typeof StudySheetDataSchema>;

export const ExamModeRequestSchema = z.object({
  title: z.string().trim().min(2).max(160),
  contentText: z.string().trim().max(40000).optional(),
  pdfBase64: z.string().max(16000000).optional(),
  goalTrack: GoalTrackSchema,
  timeHorizon: z.enum(['tonight', '3days', '1week']),
});

export const ExamBriefDataSchema = z.object({
  title: z.string(),
  estimatedReadSaved: z.string(),
  highYield: z.array(
    z.object({
      topic: z.string(),
      weightage: z.string(),
      summary: z.string(),
      whyItComes: z.string(),
    }),
  ),
  likelyQuestions: z.array(
    z.object({
      question: z.string(),
      examStyle: z.string(),
      answerKey: z.string(),
      trapWarning: z.string(),
    }),
  ),
  formulasOrFacts: z.array(
    z.object({
      label: z.string(),
      value: z.string(),
      memoryCue: z.string(),
    }),
  ),
  skipList: z.array(
    z.object({
      section: z.string(),
      reason: z.string(),
    }),
  ),
  timelineMermaid: z.string(),
});

export type ExamBriefData = z.infer<typeof ExamBriefDataSchema>;

export const LectureRequestSchema = z.object({
  title: z.string().trim().min(2).max(160),
  audioBase64: z.string().max(20000000).optional(),
  mimeType: z
    .enum(['audio/webm', 'audio/mp3', 'audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4'])
    .optional(),
  transcriptText: z.string().trim().max(30000).optional(),
  language: StudyLanguageSchema,
  goalTrack: GoalTrackSchema,
});

export const LectureAnalysisDataSchema = z.object({
  title: z.string(),
  transcript: z.string(),
  takeaways: z.array(z.string()),
  memoryHooks: z.array(
    z.object({
      concept: z.string(),
      hook: z.string(),
    }),
  ),
  mermaidCode: z.string(),
  suggestedDoubts: z.array(z.string()),
});

export type LectureAnalysisData = z.infer<typeof LectureAnalysisDataSchema>;

export const DoubtRequestSchema = z.object({
  question: z.string().trim().min(2).max(1500),
  context: z.string().trim().max(2000).optional(),
  level: StudyLevelSchema,
  language: StudyLanguageSchema,
  goalTrack: GoalTrackSchema,
  noJudgmentMode: z.boolean().default(true),
});

export const DoubtAnswerDataSchema = z.object({
  encouragement: z.string(),
  directAnswer: z.string(),
  everydayAnalogy: z.string(),
  stepByStep: z.array(z.string()),
  checkQuestion: z.object({
    question: z.string(),
    answer: z.string(),
  }),
});

export type DoubtAnswerData = z.infer<typeof DoubtAnswerDataSchema>;

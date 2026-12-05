import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  DoubtAnswerData,
  ExamBriefData,
  GoalTrack,
  LectureAnalysisData,
  StudyLanguage,
  StudyLevel,
  StudySheetData,
} from '../shared/schemas.ts';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const LANGUAGE_INSTRUCTIONS: Record<StudyLanguage, string> = {
  en: 'Write in crisp, warm, encouraging Indian English. Use relatable Indian everyday analogies (chai, cricket, local train, pressure cooker, UPI).',
  hi: 'Write primarily in natural Hindi (Devanagari script) mixed with standard English scientific/exam keywords in brackets so Indian students remember both meaning and exam terms. Keep rhymes and analogies genuinely memorable in Hindi.',
  mr: 'Write primarily in natural Marathi (Devanagari script) mixed with standard English scientific/exam keywords in brackets so Maharashtra students remember both intuition and exam terms. Keep rhymes and analogies genuinely memorable in Marathi.',
};

const LEVEL_INSTRUCTIONS: Record<StudyLevel, string> = {
  zero: 'ZERO LEVEL: Assume the student knows nothing about this topic yet. Zero jargon without instant translation. Explain like teaching a curious 12-year-old using physical, visual, everyday Indian analogies first.',
  beginner: 'BEGINNER LEVEL: Build strong conceptual intuition and the "why" behind every rule before introducing formulas or formal definitions.',
  intermediate: 'INTERMEDIATE LEVEL: Cover full NCERT / Board exam depth, key mechanisms, cause-and-effect chains, and common exam mistakes.',
  advanced: 'ADVANCED RANK-BOOSTER LEVEL: Focus on multi-concept connections, subtle exceptions, numerical/MCQ traps tested in JEE Advanced, NEET Top 1%, GATE, and UPSC Mains.',
};

function parseJsonSafely<T>(rawText: string | undefined, fallbackMsg: string): T {
  if (!rawText) {
    throw new Error(fallbackMsg);
  }
  try {
    return JSON.parse(rawText.trim()) as T;
  } catch {
    throw new Error(fallbackMsg);
  }
}

export async function generateStudySheet(params: {
  topic: string;
  sourceText?: string;
  goalTrack: GoalTrack;
  level: StudyLevel;
  language: StudyLanguage;
}): Promise<StudySheetData> {
  const { topic, sourceText, goalTrack, level, language } = params;

  const systemInstruction = [
    'You are SmartStudy AI, a world-class Indian EdTech educator built on memory-first, visual-first pedagogy.',
    'Turn any complex chapter into ONE ultra-memorable visual page: big picture, everyday analogy, catchy rhyme/mnemonic, 4-step story, high-yield keywords with exam traps, a valid Mermaid flowchart, a structured 4-node concept diagram spec, and 5 active-recall flashcards.',
    LEVEL_INSTRUCTIONS[level],
    LANGUAGE_INSTRUCTIONS[language],
    `Target exam track: ${goalTrack}.`,
    'CRITICAL FOR MERMAID: Return valid Mermaid syntax starting with "flowchart TD" using simple alphanumeric IDs like A["Short label"] --> B["Short label"]. Avoid parentheses, quotes, or brackets inside node labels.',
    'Keep flashcards concise so they fit cleanly on a 3D flip card.',
  ].join('\n');

  const userPrompt = sourceText
    ? `Topic: ${topic}\n\nChapter / Notes Content:\n${sourceText}`
    : `Create a complete, memory-first one-page study sheet for the topic: "${topic}".`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: userPrompt,
    config: {
      systemInstruction,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          topic: { type: Type.STRING },
          subject: { type: Type.STRING },
          bigPicture: { type: Type.STRING },
          analogy: { type: Type.STRING },
          rhyme: { type: Type.STRING },
          story: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                step: { type: Type.INTEGER },
                title: { type: Type.STRING },
                narrative: { type: Type.STRING },
              },
            },
          },
          keywords: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                term: { type: Type.STRING },
                cue: { type: Type.STRING },
                examTrap: { type: Type.STRING },
              },
            },
          },
          mermaidCode: { type: Type.STRING },
          diagramSpec: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              caption: { type: Type.STRING },
              layout: { type: Type.STRING },
              nodes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    label: { type: Type.STRING },
                    sublabel: { type: Type.STRING },
                    tone: { type: Type.STRING },
                  },
                },
              },
              links: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    from: { type: Type.STRING },
                    to: { type: Type.STRING },
                    label: { type: Type.STRING },
                  },
                },
              },
            },
          },
          flashcards: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                front: { type: Type.STRING },
                back: { type: Type.STRING },
                memoryHint: { type: Type.STRING },
              },
            },
          },
        },
      },
    },
  });

  const parsed = parseJsonSafely<StudySheetData>(
    response.text,
    'Could not structure the study sheet. Please try again.',
  );

  // Normalize layout & tones safely
  const validLayouts = ['flow', 'cycle', 'compare'] as const;
  const layout = validLayouts.includes(parsed.diagramSpec?.layout as 'flow' | 'cycle' | 'compare')
    ? (parsed.diagramSpec.layout as 'flow' | 'cycle' | 'compare')
    : 'flow';

  const validTones = ['blue', 'amber', 'emerald', 'slate'] as const;
  return {
    ...parsed,
    diagramSpec: {
      title: parsed.diagramSpec?.title || topic,
      caption: parsed.diagramSpec?.caption || parsed.bigPicture,
      layout,
      nodes: (parsed.diagramSpec?.nodes ?? []).slice(0, 5).map((n, idx) => ({
        id: n.id || `N${idx + 1}`,
        label: n.label || `Step ${idx + 1}`,
        sublabel: n.sublabel || '',
        tone: validTones.includes(n.tone as 'blue' | 'amber' | 'emerald' | 'slate')
          ? (n.tone as 'blue' | 'amber' | 'emerald' | 'slate')
          : 'blue',
      })),
      links: (parsed.diagramSpec?.links ?? []).slice(0, 6),
    },
    flashcards: (parsed.flashcards ?? []).map((c, idx) => ({
      id: c.id || `card-${idx + 1}`,
      front: c.front,
      back: c.back,
      memoryHint: c.memoryHint,
      mastered: false,
    })),
  };
}

export async function generateExamBrief(params: {
  title: string;
  contentText?: string;
  pdfBase64?: string;
  goalTrack: GoalTrack;
  timeHorizon: 'tonight' | '3days' | '1week';
}): Promise<ExamBriefData> {
  const { title, contentText, pdfBase64, goalTrack, timeHorizon } = params;

  const horizonText =
    timeHorizon === 'tonight'
      ? 'Student has only tonight (last-minute cramming). Ruthlessly isolate the top 20% concepts that drive 80% of marks.'
      : timeHorizon === '3days'
        ? 'Student has 3 days before the exam. Balance high-yield concepts, PYQ patterns, and rapid formula recall.'
        : 'Student has 1 week. Prioritize high-weightage chapters, tricky exceptions, and timed revision milestones.';

  const systemInstruction = [
    `You are an expert ${goalTrack} exam strategist.`,
    horizonText,
    'Extract high-yield exam topics, realistic PYQ-style questions with concise answer keys and trap warnings, must-memorize formulas/articles/facts, a "Safe to Skim / Low-Yield" list, and a valid Mermaid flowchart ("flowchart LR") showing the optimal revision sequence.',
    'Keep Mermaid labels short and alphanumeric without quotes or parentheses inside labels.',
  ].join('\n');

  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
  if (pdfBase64) {
    parts.push({
      inlineData: {
        mimeType: 'application/pdf',
        data: pdfBase64,
      },
    });
  }
  parts.push({
    text: contentText
      ? `Study Material Title: ${title}\n\nMaterial / Video Transcript:\n${contentText}`
      : `Analyze the attached PDF titled "${title}" and extract the highest-yield ${goalTrack} exam brief.`,
  });

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: { parts },
    config: {
      systemInstruction,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          estimatedReadSaved: { type: Type.STRING },
          highYield: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                topic: { type: Type.STRING },
                weightage: { type: Type.STRING },
                summary: { type: Type.STRING },
                whyItComes: { type: Type.STRING },
              },
            },
          },
          likelyQuestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                examStyle: { type: Type.STRING },
                answerKey: { type: Type.STRING },
                trapWarning: { type: Type.STRING },
              },
            },
          },
          formulasOrFacts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                value: { type: Type.STRING },
                memoryCue: { type: Type.STRING },
              },
            },
          },
          skipList: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                section: { type: Type.STRING },
                reason: { type: Type.STRING },
              },
            },
          },
          timelineMermaid: { type: Type.STRING },
        },
      },
    },
  });

  return parseJsonSafely<ExamBriefData>(
    response.text,
    'Could not extract exam brief from this material. Please try again.',
  );
}

export async function analyzeLecture(params: {
  title: string;
  audioBase64?: string;
  mimeType?: string;
  transcriptText?: string;
  language: StudyLanguage;
  goalTrack: GoalTrack;
}): Promise<LectureAnalysisData> {
  const { title, audioBase64, mimeType, transcriptText, language, goalTrack } = params;

  let resolvedTranscript = transcriptText?.trim() ?? '';

  if (audioBase64 && mimeType) {
    const transcribeRes = await ai.models.generateContent({
      model: 'gemini-3.5-transcribe',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: audioBase64,
            },
          },
          {
            text: 'Transcribe this classroom lecture accurately. Preserve technical terms in English and keep spoken Hindi/Marathi explanations clear.',
          },
        ],
      },
    });
    resolvedTranscript = (transcribeRes.text ?? '').trim();
    if (!resolvedTranscript) {
      throw new Error('Could not detect clear speech in the uploaded audio.');
    }
  }

  if (!resolvedTranscript) {
    throw new Error('Please record audio, upload an audio file, or paste lecture text.');
  }

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Lecture Title: ${title}\n\nTranscript:\n${resolvedTranscript}`,
    config: {
      systemInstruction: [
        `You are SmartStudy AI Lecture Listener for ${goalTrack} students.`,
        LANGUAGE_INSTRUCTIONS[language],
        'Convert this raw classroom transcript into: 5 sharp takeaways, 3 memory hooks/analogies, a clean Mermaid mindmap or flowchart ("flowchart TD" with alphanumeric node IDs), and 3 "questions students might hesitate to ask in class" so the student can click them right away.',
      ].join('\n'),
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          transcript: { type: Type.STRING },
          takeaways: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          memoryHooks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                concept: { type: Type.STRING },
                hook: { type: Type.STRING },
              },
            },
          },
          mermaidCode: { type: Type.STRING },
          suggestedDoubts: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
      },
    },
  });

  const parsed = parseJsonSafely<LectureAnalysisData>(
    response.text,
    'Could not structure the lecture notes. Please try again.',
  );

  return {
    ...parsed,
    transcript: parsed.transcript || resolvedTranscript,
  };
}

export async function solveDoubt(params: {
  question: string;
  context?: string;
  level: StudyLevel;
  language: StudyLanguage;
  goalTrack: GoalTrack;
  noJudgmentMode: boolean;
}): Promise<DoubtAnswerData> {
  const { question, context, level, language, goalTrack, noJudgmentMode } = params;

  const systemInstruction = [
    'You are a deeply empathetic, patient, private mentor for Indian students.',
    noJudgmentMode
      ? 'ZERO-JUDGMENT MODE ON: Many students hesitate to ask "basic" or "silly" doubts in crowded coaching classes. Validate their curiosity warmly first, then explain with crystal clarity.'
      : 'Provide a crisp, structured academic answer.',
    LEVEL_INSTRUCTIONS[level],
    LANGUAGE_INSTRUCTIONS[language],
    `Target exam: ${goalTrack}.`,
    'Include one everyday Indian analogy, 3-4 bite-sized steps, and one tiny self-check question with its answer.',
  ].join('\n');

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: context
      ? `Context: ${context}\n\nStudent's Question: ${question}`
      : `Student's Question: ${question}`,
    config: {
      systemInstruction,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          encouragement: { type: Type.STRING },
          directAnswer: { type: Type.STRING },
          everydayAnalogy: { type: Type.STRING },
          stepByStep: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          checkQuestion: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              answer: { type: Type.STRING },
            },
          },
        },
      },
    },
  });

  return parseJsonSafely<DoubtAnswerData>(
    response.text,
    'Could not generate doubt answer. Please try again.',
  );
}

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  DoubtAnswerData,
  ExamBriefData,
  GoalTrack,
  LectureAnalysisData,
  StudyLanguage,
  StudyLevel,
  StudySheetData,
} from '../shared/schemas';

export interface LocalSavedSheet extends StudySheetData {
  localId: string;
  goalTrack: GoalTrack;
  level: StudyLevel;
  language: StudyLanguage;
  savedAt: string;
  cloudId?: number;
}

export interface LocalSavedDoubt {
  localId: string;
  question: string;
  answer: DoubtAnswerData;
  level: StudyLevel;
  language: StudyLanguage;
  goalTrack: GoalTrack;
  savedAt: string;
}

interface StudyStoreState {
  goalTrack: GoalTrack;
  level: StudyLevel;
  language: StudyLanguage;
  localSheets: LocalSavedSheet[];
  localBriefs: Array<ExamBriefData & { localId: string; goalTrack: GoalTrack; savedAt: string }>;
  localLectures: Array<LectureAnalysisData & { localId: string; language: StudyLanguage; savedAt: string }>;
  localDoubts: LocalSavedDoubt[];

  setGoalTrack: (goal: GoalTrack) => void;
  setLevel: (level: StudyLevel) => void;
  setLanguage: (lang: StudyLanguage) => void;

  saveLocalSheet: (sheet: LocalSavedSheet) => void;
  toggleLocalFlashcard: (localId: string, cardId: string) => void;
  removeLocalSheet: (localId: string) => void;

  saveLocalBrief: (brief: ExamBriefData & { localId: string; goalTrack: GoalTrack; savedAt: string }) => void;
  saveLocalLecture: (lecture: LectureAnalysisData & { localId: string; language: StudyLanguage; savedAt: string }) => void;
  addLocalDoubt: (doubt: LocalSavedDoubt) => void;
}

export const useStudyStore = create<StudyStoreState>()(
  persist(
    (set) => ({
      goalTrack: 'NEET',
      level: 'beginner',
      language: 'en',
      localSheets: [],
      localBriefs: [],
      localLectures: [],
      localDoubts: [],

      setGoalTrack: (goalTrack) => set({ goalTrack }),
      setLevel: (level) => set({ level }),
      setLanguage: (language) => set({ language }),

      saveLocalSheet: (sheet) =>
        set((state) => ({
          localSheets: [
            sheet,
            ...state.localSheets.filter((s) => s.localId !== sheet.localId),
          ].slice(0, 30),
        })),

      toggleLocalFlashcard: (localId, cardId) =>
        set((state) => ({
          localSheets: state.localSheets.map((sheet) => {
            if (sheet.localId !== localId) return sheet;
            return {
              ...sheet,
              flashcards: sheet.flashcards.map((c) =>
                c.id === cardId ? { ...c, mastered: !c.mastered } : c,
              ),
            };
          }),
        })),

      removeLocalSheet: (localId) =>
        set((state) => ({
          localSheets: state.localSheets.filter((s) => s.localId !== localId),
        })),

      saveLocalBrief: (brief) =>
        set((state) => ({
          localBriefs: [brief, ...state.localBriefs].slice(0, 20),
        })),

      saveLocalLecture: (lecture) =>
        set((state) => ({
          localLectures: [lecture, ...state.localLectures].slice(0, 20),
        })),

      addLocalDoubt: (doubt) =>
        set((state) => ({
          localDoubts: [doubt, ...state.localDoubts].slice(0, 40),
        })),
    }),
    {
      name: 'smartstudy-local-v1',
    },
  ),
);

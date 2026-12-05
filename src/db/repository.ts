import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  doubtThreads,
  examBriefs,
  lectureNotes,
  studySheets,
  users,
} from './schema.ts';

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName?: string | null,
) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName ?? null,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          ...(displayName ? { displayName } : {}),
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database error in getOrCreateUser:', error);
    throw new Error('Failed to synchronize user profile.', { cause: error });
  }
}

export async function updateUserPreferences(
  uid: string,
  prefs: { goalTrack?: string; preferredLang?: string; defaultLevel?: string },
) {
  try {
    const result = await db
      .update(users)
      .set(prefs)
      .where(eq(users.uid, uid))
      .returning();
    return result[0] ?? null;
  } catch (error) {
    console.error('Database error in updateUserPreferences:', error);
    throw new Error('Failed to update study preferences.', { cause: error });
  }
}

export async function listStudySheets(userId: number) {
  try {
    return await db
      .select()
      .from(studySheets)
      .where(eq(studySheets.userId, userId))
      .orderBy(desc(studySheets.createdAt));
  } catch (error) {
    console.error('Database error in listStudySheets:', error);
    throw new Error('Failed to load saved study sheets.', { cause: error });
  }
}

export async function createStudySheet(
  userId: number,
  data: {
    topic: string;
    subject: string;
    goalTrack: string;
    level: string;
    language: string;
    bigPicture: string;
    analogy: string;
    rhyme: string;
    storyJson: string;
    keywordsJson: string;
    mermaidCode: string;
    diagramSpecJson: string;
    flashcardsJson: string;
    masteredCount: number;
    totalCards: number;
  },
) {
  try {
    const result = await db
      .insert(studySheets)
      .values({ userId, ...data })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database error in createStudySheet:', error);
    throw new Error('Failed to save study sheet.', { cause: error });
  }
}

export async function updateStudySheetMastery(
  userId: number,
  sheetId: number,
  flashcardsJson: string,
  masteredCount: number,
) {
  try {
    const result = await db
      .update(studySheets)
      .set({ flashcardsJson, masteredCount })
      .where(and(eq(studySheets.id, sheetId), eq(studySheets.userId, userId)))
      .returning();
    return result[0] ?? null;
  } catch (error) {
    console.error('Database error in updateStudySheetMastery:', error);
    throw new Error('Failed to update flashcard mastery.', { cause: error });
  }
}

export async function deleteStudySheet(userId: number, sheetId: number) {
  try {
    const result = await db
      .delete(studySheets)
      .where(and(eq(studySheets.id, sheetId), eq(studySheets.userId, userId)))
      .returning();
    return result[0] ?? null;
  } catch (error) {
    console.error('Database error in deleteStudySheet:', error);
    throw new Error('Failed to remove study sheet.', { cause: error });
  }
}

export async function listExamBriefs(userId: number) {
  try {
    return await db
      .select()
      .from(examBriefs)
      .where(eq(examBriefs.userId, userId))
      .orderBy(desc(examBriefs.createdAt));
  } catch (error) {
    console.error('Database error in listExamBriefs:', error);
    throw new Error('Failed to load exam briefs.', { cause: error });
  }
}

export async function createExamBrief(
  userId: number,
  data: {
    title: string;
    goalTrack: string;
    timeHorizon: string;
    highYieldJson: string;
    questionsJson: string;
    formulasJson: string;
    skipListJson: string;
    timelineMermaid: string;
  },
) {
  try {
    const result = await db
      .insert(examBriefs)
      .values({ userId, ...data })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database error in createExamBrief:', error);
    throw new Error('Failed to save exam brief.', { cause: error });
  }
}

export async function listLectureNotes(userId: number) {
  try {
    return await db
      .select()
      .from(lectureNotes)
      .where(eq(lectureNotes.userId, userId))
      .orderBy(desc(lectureNotes.createdAt));
  } catch (error) {
    console.error('Database error in listLectureNotes:', error);
    throw new Error('Failed to load lecture notes.', { cause: error });
  }
}

export async function createLectureNote(
  userId: number,
  data: {
    title: string;
    language: string;
    transcript: string;
    takeawaysJson: string;
    hooksJson: string;
    mermaidCode: string;
  },
) {
  try {
    const result = await db
      .insert(lectureNotes)
      .values({ userId, ...data })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database error in createLectureNote:', error);
    throw new Error('Failed to save lecture note.', { cause: error });
  }
}

export async function listDoubtThreads(userId: number) {
  try {
    return await db
      .select()
      .from(doubtThreads)
      .where(eq(doubtThreads.userId, userId))
      .orderBy(desc(doubtThreads.createdAt));
  } catch (error) {
    console.error('Database error in listDoubtThreads:', error);
    throw new Error('Failed to load doubt history.', { cause: error });
  }
}

export async function createDoubtThread(
  userId: number,
  data: {
    question: string;
    answer: string;
    analogy: string;
    level: string;
    language: string;
    goalTrack: string;
  },
) {
  try {
    const result = await db
      .insert(doubtThreads)
      .values({ userId, ...data })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database error in createDoubtThread:', error);
    throw new Error('Failed to save doubt response.', { cause: error });
  }
}

import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  goalTrack: text('goal_track').notNull().default('NEET'),
  preferredLang: text('preferred_lang').notNull().default('en'),
  defaultLevel: text('default_level').notNull().default('beginner'),
  streakDays: integer('streak_days').notNull().default(1),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const studySheets = pgTable('study_sheets', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  topic: text('topic').notNull(),
  subject: text('subject').notNull(),
  goalTrack: text('goal_track').notNull(),
  level: text('level').notNull(),
  language: text('language').notNull(),
  bigPicture: text('big_picture').notNull(),
  analogy: text('analogy').notNull(),
  rhyme: text('rhyme').notNull(),
  storyJson: text('story_json').notNull(),
  keywordsJson: text('keywords_json').notNull(),
  mermaidCode: text('mermaid_code').notNull(),
  diagramSpecJson: text('diagram_spec_json').notNull(),
  flashcardsJson: text('flashcards_json').notNull(),
  masteredCount: integer('mastered_count').notNull().default(0),
  totalCards: integer('total_cards').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const examBriefs = pgTable('exam_briefs', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  goalTrack: text('goal_track').notNull(),
  timeHorizon: text('time_horizon').notNull(),
  highYieldJson: text('high_yield_json').notNull(),
  questionsJson: text('questions_json').notNull(),
  formulasJson: text('formulas_json').notNull(),
  skipListJson: text('skip_list_json').notNull(),
  timelineMermaid: text('timeline_mermaid').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const lectureNotes = pgTable('lecture_notes', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  language: text('language').notNull(),
  transcript: text('transcript').notNull(),
  takeawaysJson: text('takeaways_json').notNull(),
  hooksJson: text('hooks_json').notNull(),
  mermaidCode: text('mermaid_code').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const doubtThreads = pgTable('doubt_threads', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  question: text('question').notNull(),
  answer: text('answer').notNull(),
  analogy: text('analogy').notNull(),
  level: text('level').notNull(),
  language: text('language').notNull(),
  goalTrack: text('goal_track').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  studySheets: many(studySheets),
  examBriefs: many(examBriefs),
  lectureNotes: many(lectureNotes),
  doubtThreads: many(doubtThreads),
}));

export const studySheetsRelations = relations(studySheets, ({ one }) => ({
  author: one(users, {
    fields: [studySheets.userId],
    references: [users.id],
  }),
}));

export const examBriefsRelations = relations(examBriefs, ({ one }) => ({
  author: one(users, {
    fields: [examBriefs.userId],
    references: [users.id],
  }),
}));

export const lectureNotesRelations = relations(lectureNotes, ({ one }) => ({
  author: one(users, {
    fields: [lectureNotes.userId],
    references: [users.id],
  }),
}));

export const doubtThreadsRelations = relations(doubtThreads, ({ one }) => ({
  author: one(users, {
    fields: [doubtThreads.userId],
    references: [users.id],
  }),
}));

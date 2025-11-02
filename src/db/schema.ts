import {
  serial,
  text,
  timestamp,
  decimal,
  integer,
  date,
  foreignKey,
  pgTable,
  index,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Workouts table - logged workout sessions
export const workouts = pgTable(
  'workouts',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(), // Clerk user ID
    workoutDate: date('workout_date').notNull(),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    templateId: serial('template_id'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    userIdIdx: index('idx_workouts_user_id').on(table.userId),
    templateIdFk: foreignKey({
      columns: [table.templateId],
      foreignColumns: [workoutTemplates.id],
    }).onDelete('set null'),
  })
);

// Exercises table - master list of exercises
export const exercises = pgTable(
  'exercises',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(), // Clerk user ID
    name: text('name').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    userIdIdx: index('idx_exercises_user_id').on(table.userId),
  })
);

// Workout exercises junction table - exercises in a specific workout
export const workoutExercises = pgTable(
  'workout_exercises',
  {
    id: serial('id').primaryKey(),
    workoutId: serial('workout_id').notNull(),
    exerciseId: serial('exercise_id').notNull(),
    order: integer('order').notNull(), // sequence in workout
    notes: text('notes'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    workoutIdFk: foreignKey({
      columns: [table.workoutId],
      foreignColumns: [workouts.id],
    }).onDelete('cascade'),
    exerciseIdFk: foreignKey({
      columns: [table.exerciseId],
      foreignColumns: [exercises.id],
    }).onDelete('cascade'),
    workoutIdIdx: index('idx_workout_exercises_workout_id').on(
      table.workoutId
    ),
  })
);

// Sets table - individual sets within an exercise
export const sets = pgTable(
  'sets',
  {
    id: serial('id').primaryKey(),
    workoutExerciseId: serial('workout_exercise_id').notNull(),
    setNumber: integer('set_number').notNull(),
    reps: integer('reps').notNull(),
    weight: decimal('weight', { precision: 10, scale: 2 }),
    durationSeconds: integer('duration_seconds'),
    rpe: integer('rpe'), // Rate of Perceived Exertion (1-10)
    restSeconds: integer('rest_seconds'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    workoutExerciseIdFk: foreignKey({
      columns: [table.workoutExerciseId],
      foreignColumns: [workoutExercises.id],
    }).onDelete('cascade'),
    workoutExerciseIdIdx: index('idx_sets_workout_exercise_id').on(
      table.workoutExerciseId
    ),
  })
);

// Workout templates - reusable workout plans
export const workoutTemplates = pgTable(
  'workout_templates',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(), // Clerk user ID
    name: text('name').notNull(),
    description: text('description'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    userIdIdx: index('idx_workout_templates_user_id').on(table.userId),
  })
);

// Template exercises junction table - exercises in a template
export const templateExercises = pgTable(
  'template_exercises',
  {
    id: serial('id').primaryKey(),
    templateId: serial('template_id').notNull(),
    exerciseId: serial('exercise_id').notNull(),
    order: integer('order').notNull(),
    suggestedSets: integer('suggested_sets'),
    suggestedReps: text('suggested_reps'), // e.g., "8-12", "5x5"
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    templateIdFk: foreignKey({
      columns: [table.templateId],
      foreignColumns: [workoutTemplates.id],
    }).onDelete('cascade'),
    exerciseIdFk: foreignKey({
      columns: [table.exerciseId],
      foreignColumns: [exercises.id],
    }).onDelete('cascade'),
    templateIdIdx: index('idx_template_exercises_template_id').on(
      table.templateId
    ),
  })
);

// Relations
export const workoutsRelations = relations(workouts, ({ many, one }) => ({
  exercises: many(workoutExercises),
  template: one(workoutTemplates, {
    fields: [workouts.templateId],
    references: [workoutTemplates.id],
  }),
}));

export const exercisesRelations = relations(exercises, ({ many }) => ({
  workoutExercises: many(workoutExercises),
  templateExercises: many(templateExercises),
}));

export const workoutExercisesRelations = relations(
  workoutExercises,
  ({ many, one }) => ({
    sets: many(sets),
    workout: one(workouts, {
      fields: [workoutExercises.workoutId],
      references: [workouts.id],
    }),
    exercise: one(exercises, {
      fields: [workoutExercises.exerciseId],
      references: [exercises.id],
    }),
  })
);

export const setsRelations = relations(sets, ({ one }) => ({
  workoutExercise: one(workoutExercises, {
    fields: [sets.workoutExerciseId],
    references: [workoutExercises.id],
  }),
}));

export const workoutTemplatesRelations = relations(
  workoutTemplates,
  ({ many }) => ({
    exercises: many(templateExercises),
  })
);

export const templateExercisesRelations = relations(
  templateExercises,
  ({ one }) => ({
    template: one(workoutTemplates, {
      fields: [templateExercises.templateId],
      references: [workoutTemplates.id],
    }),
    exercise: one(exercises, {
      fields: [templateExercises.exerciseId],
      references: [exercises.id],
    }),
  })
);

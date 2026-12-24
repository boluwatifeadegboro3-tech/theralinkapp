import type { WorksheetField } from '@/components/tools/new-exercises/GuidedWorksheet';

/**
 * One written exercise in the Toolkit library. All text is English that
 * Theralink published; it reaches other languages through read() like the
 * Library, so nothing a person writes is ever part of it.
 */
export interface LibraryExercise {
  id: string;
  title: string;
  summary: string;
  /** For example "5 min". */
  time: string;
  howTo: string[];
  fields: WorksheetField[];
  saveLabel?: string;
  /** The approach it comes from, shown under the steps. */
  basis?: string;
}

export interface ExerciseGroup {
  id: string;
  label: string;
  subtitle: string;
  info: string;
  /** Moment photo slug for the group circle. */
  photo: string;
  exercises: LibraryExercise[];
}

/** A text field. */
export const q = (id: string, label: string, hint?: string, options?: string[]): WorksheetField => ({ id, label, ...(hint ? { hint } : {}), ...(options ? { options } : {}) });

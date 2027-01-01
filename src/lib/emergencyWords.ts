import type { LessonBlock } from '@/lib/lessonText';

const words = (block: LessonBlock) => (block.kind === 'paragraph' ? block.text : block.items.join(' '));

/** Does this English text send someone to the emergency services? */
export const mentionsEmergency = (block: LessonBlock) => /emergency (number|services)/i.test(words(block));

/** Is it also for someone who can't speak on the phone? */
export const mentionsSilence = (block: LessonBlock) => /cannot speak|can't speak/i.test(words(block));

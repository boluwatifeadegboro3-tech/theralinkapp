import { describe, expect, it } from 'vitest';
import { DAILY_LEARNING, dailyLearningFor } from '../programmeDailyLearning';
import { expandProgrammeEducation } from '@/lib/programmeEducation';

describe('authored daily-course lesson coverage', () => {
  it('covers all 41 days of the three 7-day courses and the 20-day four-week course', () => {
    expect(Object.keys(DAILY_LEARNING)).toHaveLength(41);
    expect(dailyLearningFor('Week 4, Day 5: Finishing the course')).toBe(DAILY_LEARNING['Finishing the course']);
    expect(dailyLearningFor('Day 7: Keeping what helps')).toBe(DAILY_LEARNING['Keeping what helps']);
  });
  it('does not infer a match for unrelated or specialist modules', () => {
    expect(dailyLearningFor('A specialist course')).toBeUndefined();
    expect(dailyLearningFor('Your stress system')).toBeUndefined();
  });
  it.each(Object.keys(DAILY_LEARNING))('preserves saved positions and real homework for %s', title => {
    const lesson = { title: 'Homework', number: 3, content: 'Try this when relevant.', exercise: { name: 'Real-life homework', instructions: ['Choose a suitable moment.'] } };
    const original = { lessons: [{ title: 'Learn', number: 1, content: 'Short teaching.', exercise: null }, { title: 'Practice', number: 2, content: 'Try the skill.', exercise: { name: 'Practice', instructions: ['Try the first step.'] } }, lesson] };
    const result = JSON.parse(expandProgrammeEducation(`Day 1: ${title}`, JSON.stringify(original)));
    expect(result.lessons.map((item: { number: number }) => item.number)).toEqual([1, 2, 3]);
    expect(result.lessons[0].exercise).toBeNull();
    expect(result.lessons[2].exercise).toEqual(lesson.exercise);
    expect(result.lessons[0].content.startsWith(DAILY_LEARNING[title].understanding)).toBe(true);
    expect(result.lessons[1].content).not.toBe(original.lessons[1].content);
    expect(result.lessons[2].content).not.toBe(lesson.content);
  });
});
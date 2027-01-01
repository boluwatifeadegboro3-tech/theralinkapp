import { describe, expect, it } from 'vitest';
import { COURSE_NEXT, courseAfter } from '../courseNext';

const courses = Object.keys(COURSE_NEXT).map((name) => ({ name }));
const none = () => false;

describe('The course after a finished one', () => {
  it('only leads to courses that exist, and never to itself', () => {
    for (const [from, to] of Object.entries(COURSE_NEXT)) {
      expect(COURSE_NEXT[to], `${from} -> ${to}`).toBeDefined();
      expect(to).not.toBe(from);
    }
  });

  it('never leads into a course for people who may be unsafe', () => {
    expect(Object.values(COURSE_NEXT).filter((n) => /self-harm|suicide|home doesn/.test(n))).toEqual([]);
  });

  it('stays with the life the course was about', () => {
    expect(courseAfter(courses, 'Parenting a teenager', none)?.name).toBe("When you're the one holding it all together");
  });

  it('has a next course after every one, even when the four courses never added are left out', () => {
    for (const { name } of courses) expect(courseAfter(courses, name, none), name).not.toBeNull();
    expect(courseAfter(courses, 'Boundaries without guilt', none)?.name).toBe('Relationship Stress');
    expect(Object.keys(COURSE_NEXT)).not.toEqual(expect.arrayContaining(['Healthy Relationships & Boundaries']));
  });

  it('goes one further when the next is finished too, and stops when all are', () => {
    expect(courseAfter(courses, 'Parenting a teenager', (c) => c.name.startsWith("When you're the one"))?.name).toBe('Boundaries without guilt');
    expect(courseAfter(courses, 'Parenting a teenager', () => true)).toBeNull();
  });

  it('offers a course on the same topic when a new course is not paired yet', () => {
    expect(courseAfter(courses, 'Sleep for shift workers', none)?.name).toMatch(/^Sleep/);
  });
});

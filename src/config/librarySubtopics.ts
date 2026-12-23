import type { LibraryGuideCategory } from './libraryGuides';

/** Ordered subtopics for categories that group their guides. */
export const LIBRARY_SUBTOPICS: Partial<Record<LibraryGuideCategory, string[]>> = {
  anxiety: ['Panic', 'Social anxiety', 'Health worries', 'Phobias and avoidance', 'Performance and public speaking', 'Intrusive thoughts and OCD'],
  'trauma-informed': ['Understanding trauma', 'Childhood experiences', 'Complex and long-term trauma', 'Abuse and violence'],
  relationships: ['Breakups and endings', 'Conflict and communication', 'Closeness and distance', 'Trust and betrayal', 'Healthy and unhealthy relationships', 'Family'],
  'work-and-money': ['Work and study stress'],
  'addiction-and-recovery': ['Alcohol and drugs', 'Gambling', 'Screens and gaming', 'Sex and porn', 'Recovery', 'Family and friends'],
  neurodivergence: ['ADHD', 'Autism', 'Both and more', 'Learning differences', 'Everyday life'],
  parenting: ['Becoming a parent', 'Parenting stress', 'Separation and new families', 'Caring for others'],
  'identity-and-meaning': ['Who you are', 'Gender and sexuality', 'Faith and meaning', 'Culture and race'],
  'body-image-and-eating': ['Body image', 'Food and feelings', 'Eating disorders', 'Supporting someone'],
  'pressure-and-overload': [
    'Overwhelm and too much to do',
    'Expectations and perfectionism',
    'Fear of failure and the future',
    'Comparison and feeling behind',
    'Rest, guilt and burnout',
    'Responsibility and people pleasing',
    'Motivation and feeling stuck',
    'The inner critic',
  ],
};

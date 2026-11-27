import { describe, it, expect } from 'vitest';
import { toLessonBlocks } from '../lessonText';

describe('toLessonBlocks', () => {
  it('splits single line breaks into separate paragraphs', () => {
    expect(toLessonBlocks('First idea.\nSecond idea.')).toEqual([
      { kind: 'paragraph', text: 'First idea.' },
      { kind: 'paragraph', text: 'Second idea.' },
    ]);
  });
  it('turns dash lines into a list', () => {
    const b = toLessonBlocks('Try this:\n- Breathe\n- Notice');
    expect(b[1]).toEqual({ kind: 'list', ordered: false, items: ['Breathe', 'Notice'] });
  });
  it('breaks a long wall of text into groups of three sentences', () => {
    const wall = Array.from({ length: 7 }, (_, i) => `This is sentence number ${i} with some extra words to make it long enough.`).join(' ');
    const b = toLessonBlocks(wall);
    expect(b.length).toBe(3);
  });
});

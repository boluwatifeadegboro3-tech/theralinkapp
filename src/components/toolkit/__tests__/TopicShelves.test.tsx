import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { TOPICS } from '../TopicShelves';

const sections = readFileSync('src/components/tools/useToolSections.tsx', 'utf8');

describe('Toolkit topic shelves', () => {
  it('covers the seven agreed topics', () => {
    expect(TOPICS.map((t) => t.id)).toEqual(['anxiety', 'low', 'overthinking', 'grounding', 'grief', 'sleep', 'burnout']);
  });
  it('only points at exercises that exist in the Toolkit', () => {
    for (const topic of TOPICS) for (const id of topic.tools) expect(sections).toContain(`id: '${id}'`);
  });
  it('starts each topic at a real Right Now moment', () => {
    for (const topic of TOPICS) expect(topic.moment).toMatch(/^\/moments\/[a-z-]+$/);
  });
});

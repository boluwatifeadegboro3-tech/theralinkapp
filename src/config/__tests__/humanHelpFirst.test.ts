import { describe, expect, it } from 'vitest';
import { LIBRARY_GUIDES } from '../libraryGuides';
import { WELLBEING_TOPIC_GUIDES } from '../humanWellbeingMap';
import { HUMAN_HELP_FIRST } from '../humanHelpFirst';
import { renderGuideArticle } from '@/lib/publicGuides';

describe('reads that show human help first', () => {
  it.each([...HUMAN_HELP_FIRST])('%s exists and links to help before its text', (id) => {
    const guide = [...LIBRARY_GUIDES, ...WELLBEING_TOPIC_GUIDES].find((g) => g.id === id);
    expect(guide).toBeDefined();
    const html = renderGuideArticle(guide!);
    const help = html.indexOf('Get urgent human support');
    expect(help).toBeGreaterThan(-1);
    expect(help).toBeLessThan(html.indexOf('<div class="mt-8 space-y-8">'));
  });
});

import { describe, it, expect } from 'vitest';
import { normaliseResourceUrl } from '@/components/therapist/SuggestResourceDialog';
import { opensExternally } from '@/lib/assignmentRoutes';

describe('therapist outside links', () => {
  it('accepts a web address and adds https when missing', () => {
    expect(normaliseResourceUrl('youtube.com/watch?v=abc')).toBe('https://youtube.com/watch?v=abc');
  });
  it('rejects non-web addresses', () => {
    expect(normaliseResourceUrl('javascript:alert(1)')).toBeNull();
    expect(normaliseResourceUrl('not a link')).toBeNull();
  });
  it('outside-link homework opens the link, not a Theralink page', () => {
    expect(opensExternally({ assignment_type: 'external_link', title: 'Video', resource_url: 'https://a.com' })).toBe(true);
    expect(opensExternally({ assignment_type: 'moment', title: 'Moment', resource_url: 'https://a.com' })).toBe(false);
  });
});

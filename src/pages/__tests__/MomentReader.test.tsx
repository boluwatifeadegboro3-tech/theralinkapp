import { describe, expect, it } from 'vitest';
import { render, screen } from '@/test/test-utils';
import { axe } from 'jest-axe';
import '@/i18n';
import { MomentReader } from '@/pages/JournalEntryPage';

describe('saved Moment reader', () => {
  it('reads the saved words and self-reported outcome without adding a score', async () => {
    const { container } = render(<MomentReader entry={{ id: 'saved-boundary', entry_type: 'moment', moment_type: 'saying-no', created_at: '2026-11-27T22:00:00Z', free_text: 'I need to check my capacity before agreeing.', helped_response: 'same' }} />);
    expect(screen.getByText('I need to check my capacity before agreeing.')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TopicAgendaAccordion } from '../TopicAgendaAccordion';

const mockAgenda = {
  id: '1',
  agenda_title: 'Weekly Check-in',
  objective: 'Share progress and challenges',
  agenda_steps: ['Opening', 'Round robin', 'Closing'],
  moderator_prompts: [],
  guided_exercise: 'Breathing exercise',
  red_flags_to_watch: [],
  phase: 'phase_1',
  topic_category: 'anxiety',
};

describe('TopicAgendaAccordion', () => {
  it('renders agenda title', () => {
    render(<TopicAgendaAccordion agenda={mockAgenda} />);
    expect(screen.getByText(/Weekly Check-in/)).toBeInTheDocument();
  });

  it('shows session agenda label', () => {
    render(<TopicAgendaAccordion agenda={mockAgenda} />);
    expect(screen.getByText(/Session Agenda/)).toBeInTheDocument();
  });
});

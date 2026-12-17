import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';
import { CircleTopicCard } from '../CircleTopicCard';
import type { GroupedCircles, Circle } from '../types';

const base: Circle = {
  id: 'c1', title: 'Burnout circle', topic: 'burnout', description: 'For when work has drained you.', timezone: 'Europe/London',
  schedule_text: '', max_size: 8, agenda_template_id: 'ag1', circle_label: 'A', day_of_week: 2, start_time: '19:00',
};
const group: GroupedCircles = {
  topic: 'burnout', topicLabel: 'Burnout Recovery',
  agenda: { id: 'ag1', agenda_title: 'Six weeks', objective: 'Get your energy back.', agenda_steps: ['Check in', 'Learn one skill'], moderator_prompts: [], guided_exercise: null, red_flags_to_watch: [], phase: 'core', topic_category: 'burnout' },
  circles: [base, { ...base, id: 'c2', circle_label: 'B', day_of_week: 4, start_time: '12:30' }],
};

const renderCard = (over: Partial<React.ComponentProps<typeof CircleTopicCard>> = {}) => {
  const onJoin = vi.fn();
  const utils = render(
    <CircleTopicCard group={group} memberCounts={{ c1: 6, c2: 8 }} statusFor={() => null} hasRiskFlag={false} loading={false} showZone={false} onJoin={onJoin} {...over} />,
  );
  return { ...utils, onJoin };
};

describe('CircleTopicCard', () => {
  it('lists each time with spots left and joins the right one, with no axe violations', async () => {
    const { container, onJoin } = renderCard();
    expect(screen.getByRole('heading', { name: 'Burnout Recovery' })).toBeInTheDocument();
    expect(screen.getByText('2 spots left')).toBeInTheDocument();
    expect(screen.getByText('Full')).toBeInTheDocument();
    expect(screen.getByText('Try another time')).toBeInTheDocument();
    screen.getByRole('button', { name: /Join: Burnout Recovery, Tuesday/ }).click();
    expect(onJoin).toHaveBeenCalledWith('c1');
    container.querySelector('details')!.setAttribute('open', '');
    expect(screen.getByText('Learn one skill')).toBeVisible();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('offers the waitlist only when every time is full', () => {
    renderCard({ memberCounts: { c1: 8, c2: 8 } });
    expect(screen.getAllByRole('button', { name: /Join waitlist/ })).toHaveLength(2);
  });

  it("shows You're in and On the waitlist instead of Join", () => {
    renderCard({ statusFor: (id) => (id === 'c1' ? 'active' : 'waitlist') });
    expect(screen.getByText("You're in")).toBeInTheDocument();
    expect(screen.getByText('On the waitlist')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Join/ })).not.toBeInTheDocument();
  });

  it('pauses joining while a safety hold is on', () => {
    renderCard({ hasRiskFlag: true });
    expect(screen.getByRole('button', { name: /Join: Burnout Recovery, Tuesday/ })).toBeDisabled();
  });
});

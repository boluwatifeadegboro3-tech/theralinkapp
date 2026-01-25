import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CommunityRulesCard } from '../CommunityRulesCard';

describe('CommunityRulesCard', () => {
  it('renders community rules title', () => {
    render(<CommunityRulesCard />);
    expect(screen.getByText('Community Rules')).toBeInTheDocument();
  });

  it('renders all community rules', () => {
    render(<CommunityRulesCard />);
    expect(screen.getByText(/No self-harm/i)).toBeInTheDocument();
    expect(screen.getByText(/Be respectful/i)).toBeInTheDocument();
  });
});

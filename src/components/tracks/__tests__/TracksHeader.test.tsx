import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { TracksHeader } from '../TracksHeader';

describe('TracksHeader', () => {
  it('renders logo and dashboard link', () => {
    render(
      <BrowserRouter>
        <TracksHeader />
      </BrowserRouter>
    );
    expect(screen.getByText('THERALINK')).toBeInTheDocument();
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  it('hides dashboard link when showDashboardLink is false', () => {
    render(
      <BrowserRouter>
        <TracksHeader showDashboardLink={false} />
      </BrowserRouter>
    );
    expect(screen.queryByText('Dashboard')).not.toBeInTheDocument();
  });
});

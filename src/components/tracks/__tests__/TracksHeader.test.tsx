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
    expect(screen.getByAltText('Theralink logo')).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', '/dashboard');
    expect(screen.getByRole('button')).toBeInTheDocument();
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

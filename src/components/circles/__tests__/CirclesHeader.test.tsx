import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { CirclesHeader } from '../CirclesHeader';

describe('CirclesHeader', () => {
  it('renders logo and dashboard link', () => {
    render(
      <BrowserRouter>
        <CirclesHeader />
      </BrowserRouter>
    );
    expect(screen.getByRole('banner').textContent).toContain('Theralink');
    expect(screen.getAllByRole('link')[0]).toHaveAttribute('href', '/dashboard');
  });
});

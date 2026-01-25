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
    expect(screen.getByText('THERALINK')).toBeInTheDocument();
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });
});

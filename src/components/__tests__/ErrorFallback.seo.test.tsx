import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ErrorFallback } from '@/components/ErrorFallback';

describe('ErrorFallback and search engines', () => {
  it('never marks the page noindex or changes its title', () => {
    document.title = 'Riding out big emotions | Theralink';
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'index, follow';
    document.head.appendChild(robots);

    render(<ErrorFallback error="Failed to fetch dynamically imported module" />);

    const tags = [...document.querySelectorAll('meta[name="robots"]')].map((m) => m.getAttribute('content'));
    expect(tags).toEqual(['index, follow']);
    expect(document.title).toBe('Riding out big emotions | Theralink');
    robots.remove();
  });
});

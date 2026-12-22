import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { SkipLink } from '../SkipLink';

describe('SkipLink', () => {
  it('moves focus to the main content of a page that has no #main-content id', () => {
    Element.prototype.scrollIntoView = () => undefined;
    render(<><SkipLink /><nav><a href="/">Home</a></nav><main>Page</main></>);
    fireEvent.click(screen.getByRole('link', { name: 'Skip to main content' }));
    expect(screen.getByRole('main')).toHaveFocus();
  });
});

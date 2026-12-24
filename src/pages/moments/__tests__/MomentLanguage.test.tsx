import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import i18n from '@/i18n';
import fr from '@/i18n/locales/fr/plain.json';
import { useSay } from '@/i18n/plain';

vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: vi.fn(), auth: { getSession: vi.fn(async () => ({ data: { session: null } })), onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })) } } }));

vi.unmock('react-i18next');

const plain = fr as Record<string, string>;
function Line({ text }: { text: string }) {
  const say = useSay();
  return <p>{say(text)}</p>;
}

describe('Moments in another language', () => {
  beforeAll(async () => { await i18n.changeLanguage('fr'); });
  afterAll(async () => { await i18n.changeLanguage('en'); });

  it('shows a Moment line in the chosen language', async () => {
    const [english, french] = Object.entries(plain).find(([key, value]) => key !== value && !/[{<]/.test(key))!;
    render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><Line text={english} /></MemoryRouter></QueryClientProvider>);
    expect(await screen.findByText(french)).toBeInTheDocument();
  });

  it('keeps the English for a line with no translation', () => {
    render(<Line text="A line nobody has translated yet." />);
    expect(screen.getByText('A line nobody has translated yet.')).toBeInTheDocument();
  });
});

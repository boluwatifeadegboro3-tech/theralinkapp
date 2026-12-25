import { webcrypto } from 'node:crypto';
import { fireEvent, render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import i18n from 'i18next';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useReading } from '@/hooks/useReading';
import { resetReading } from '@/lib/readingTranslation';
import { ReadingNotice } from '../ReadingNotice';

vi.unmock('react-i18next');
vi.stubGlobal('crypto', webcrypto);
const invoke = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: async () => ({ data: [] }),
    auth: { getSession: async () => ({ data: { session: { user: { id: 'u1' } } } }) },
    functions: { invoke },
  },
}));

function Page() {
  const { read } = useReading();
  return <><ReadingNotice /><p>{read('Worry comes and goes.')}</p></>;
}
const open = async (lng: string) => {
  const instance = i18n.createInstance();
  await instance.use(initReactI18next).init({ lng, fallbackLng: 'en', resources: { en: { plain: {} } } });
  return render(<I18nextProvider i18n={instance}><MemoryRouter><Page /></MemoryRouter></I18nextProvider>);
};

// The first render in this file can be slow on a busy test machine.
describe('a Library page in another language', { timeout: 20000 }, () => {
  beforeEach(() => { resetReading(); invoke.mockReset(); });
  afterEach(() => vi.restoreAllMocks());

  it('shows the translation, says it is automatic, and offers the English', async () => {
    invoke.mockResolvedValue({ data: { translations: ["L'inquiétude va et vient."] }, error: null });
    const { container } = await open('fr');
    expect(await screen.findByText("L'inquiétude va et vient.", undefined, { timeout: 10000 })).toBeInTheDocument();
    expect(await screen.findByText('Translated automatically, so some wording may be off.', undefined, { timeout: 10000 })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'In danger? Get urgent help' })).toHaveAttribute('href', '/get-help');
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Show the English' }));
    expect(screen.getByText('Worry comes and goes.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Show the translation' }));
  });

  it('keeps the English and says so when it cannot be translated', async () => {
    invoke.mockResolvedValue({ data: { translations: null, unavailable: 'balance' }, error: null });
    await open('fr');
    expect(await screen.findByText('Part of this page could not be translated right now, so it is shown in English.', undefined, { timeout: 10000 })).toBeInTheDocument();
    expect(screen.getByText('Worry comes and goes.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it("asks in the app's own language when the device adds a country", async () => {
    invoke.mockResolvedValue({ data: { translations: ["L'inquiétude va et vient."] }, error: null });
    await open('fr-FR');
    expect(await screen.findByText("L'inquiétude va et vient.", undefined, { timeout: 10000 })).toBeInTheDocument();
    expect(invoke).toHaveBeenCalledWith('translate-reading', { body: { language: 'fr', texts: ['Worry comes and goes.'] } });
  });

  it('asks for nothing in English', async () => {
    await open('en');
    expect(screen.queryByRole('button', { name: 'Show the English' })).not.toBeInTheDocument();
    expect(invoke).not.toHaveBeenCalled();
  });
});

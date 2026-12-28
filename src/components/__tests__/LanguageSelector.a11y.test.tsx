import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen, waitFor, within } from '@/test/test-utils';
import i18n from '@/i18n';

const saveLanguage = vi.hoisted(() => vi.fn());
vi.mock('@/hooks/useLanguageSync', () => ({ useLanguageSync: () => ({ saveLanguage }) }));

import { LanguageSelector } from '@/components/LanguageSelector';
import { languages } from '@/lib/languages';

const names = () => within(screen.getByRole('dialog')).getAllByRole('listitem').map((li) => li.querySelector('bdi')!.textContent);

describe('the language panel', () => {
  beforeEach(async () => { saveLanguage.mockReset(); await i18n.changeLanguage('en-GB'); });

  it('shows every language, the one in use first and ticked even when the device says en-GB', async () => {
    render(<LanguageSelector />);
    fireEvent.click(screen.getByRole('button', { name: 'Language: English (UK)' }));
    expect(screen.getByRole('dialog', { name: 'Choose your language' })).toBeInTheDocument();
    expect(names()).toHaveLength(languages.length);
    expect(names().slice(0, 4)).toEqual(['English (UK)', 'Bahasa Indonesia', 'Bahasa Melayu', 'Dansk']);
    expect(screen.getByRole('button', { name: 'English (UK)' })).toHaveAttribute('aria-current', 'true');
    // The phone keyboard must not cover the list.
    expect(screen.getByRole('textbox')).not.toHaveFocus();
    expect(await axe(document.body)).toHaveNoViolations();
  });

  it('finds a language by its own name, its English name, a country, or without accents', () => {
    render(<LanguageSelector />);
    fireEvent.click(screen.getByRole('button', { name: /^Language/ }));
    const find = (q: string) => { fireEvent.change(screen.getByRole('textbox'), { target: { value: q } }); return names(); };
    expect(find('Deutsch')).toEqual(['Deutsch']);
    expect(find('german')).toEqual(['Deutsch']);
    expect(find('yoruba')).toEqual(['Yorùbá']);
    expect(find('Austria')).toEqual(['Deutsch']);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'zzz' } });
    expect(screen.getByText('No matching language or country.')).toBeInTheDocument();
  });

  it('choosing one saves it and closes the panel', async () => {
    render(<LanguageSelector />);
    fireEvent.click(screen.getByRole('button', { name: /^Language/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Polski' }));
    expect(saveLanguage).toHaveBeenCalledWith('pl');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});

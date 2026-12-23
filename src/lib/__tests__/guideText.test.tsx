import fs from 'fs';
import path from 'path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { PUBLIC_GUIDES, guideTextJson, renderGuideHtml } from '../publicGuides';

const [read, other] = PUBLIC_GUIDES;
const answer = (body: string) => new Response(body, { status: 200 });

async function show(id: string) {
  const { useGuideText } = await import('../guideText');
  function Read() {
    const { text, failed, retry } = useGuideText(id);
    if (failed) return <button onClick={retry}>Try again</button>;
    return <p>{text ? text.sections[0].body : 'loading'}</p>;
  }
  render(<Read />);
}

describe('the text of one Library read', () => {
  beforeEach(() => { vi.resetModules(); vi.stubEnv('DEV', false); });
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.doUnmock('../publicGuides'); document.getElementById('guide-text')?.remove(); });

  it('uses the text that came with the page, without asking for it again', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const html = renderGuideHtml(fs.readFileSync(path.resolve(__dirname, '../../../index.html'), 'utf8'), read);
    const page = new DOMParser().parseFromString(html, 'text/html');
    expect(page.getElementById('theralink-loader')).toBeNull();
    expect(page.querySelector('#root > #baked-guide h1')?.textContent).toBe(read.title);
    document.head.append(document.adoptNode(page.getElementById('guide-text')!));
    await show(read.id);
    expect(screen.getByText((_, el) => el?.tagName === 'P' && el.textContent === read.sections[0].body)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('fetches only the read that was opened', async () => {
    const fetchMock = vi.fn().mockResolvedValue(answer(guideTextJson(other)));
    vi.stubGlobal('fetch', fetchMock);
    await show(other.id);
    expect(await screen.findByText((_, el) => el?.tagName === 'P' && el.textContent === other.sections[0].body)).toBeInTheDocument();
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([`/library-text/${other.id}.json`]);
  });

  it('falls back to the stored Library when the file is missing or offline', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(answer('<!doctype html>')));
    await show(read.id);
    expect(await screen.findByText((_, el) => el?.tagName === 'P' && el.textContent === read.sections[0].body)).toBeInTheDocument();
  });

  it('offers another try when nothing can be loaded', async () => {
    const fetchMock = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(answer(guideTextJson(other)));
    vi.stubGlobal('fetch', fetchMock);
    vi.doMock('../publicGuides', () => { throw new Error('offline'); });
    await show(other.id);
    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByText((_, el) => el?.tagName === 'P' && el.textContent === other.sections[0].body)).toBeInTheDocument();
  });
});

import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen } from '@/test/test-utils';
import '@/i18n';

const client = vi.hoisted(() => ({ from: vi.fn(), rpc: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: client }));

import ExampleClient from '../ExampleClient';

describe('the example client', () => {
  it('says it is imaginary, and opens each part', async () => {
    const onOpen = vi.fn();
    const { container } = render(<ExampleClient name="Ella" part="prep" onOpen={onOpen} />);
    expect(screen.getByText(/Ella is imaginary/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Read the brief' }));
    fireEvent.click(screen.getByRole('button', { name: /^Shared/ }));
    expect(onOpen.mock.calls).toEqual([['brief'], ['shared']]);
    expect(await axe(container)).toHaveNoViolations();
  });

  it.each(['brief', 'shared', 'topics', 'clinical', 'plan'] as const)('%s is filled in, and reads or saves nothing', async (part) => {
    const { container } = render(<ExampleClient name="Ella" part={part} onOpen={() => {}} />);
    screen.queryAllByRole('button', { expanded: false }).forEach((b) => fireEvent.click(b));
    expect(container.textContent!.length).toBeGreaterThan(150);
    expect(container.textContent).not.toContain('Alex');
    expect(container.textContent).not.toMatch(/mood \d|stress \d/i);
    expect(await axe(container)).toHaveNoViolations();
    expect(client.from).not.toHaveBeenCalled();
    expect(client.rpc).not.toHaveBeenCalled();
  });
});

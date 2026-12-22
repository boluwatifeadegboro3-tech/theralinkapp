import { describe, it, expect } from 'vitest';
import { pickWorkspaceClient } from '../lastWorkspaceClient';

const a = { client_user_id: 'a', is_demo: true };
const b = { client_user_id: 'b', is_demo: false };
const c = { client_user_id: 'c', is_demo: false };

describe('pickWorkspaceClient', () => {
  it('returns the last opened person when still connected', () => {
    expect(pickWorkspaceClient([a, b, c], 'c')).toBe(c);
  });
  it('prefers a real person over the example', () => {
    expect(pickWorkspaceClient([a, b], null)).toBe(b);
  });
  it('falls back to the example, then to nothing', () => {
    expect(pickWorkspaceClient([a], 'gone')).toBe(a);
    expect(pickWorkspaceClient([], null)).toBeNull();
  });
});

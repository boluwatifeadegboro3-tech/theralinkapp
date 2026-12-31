import { beforeEach, describe, expect, it } from 'vitest';
import { resolvePostAuthRoute } from '@/lib/auth';
import { clearOrganisationDraft, markOrganisationReturned, organisationReturn, readOrganisationDraft, saveOrganisationDraft } from '@/lib/organisationDraft';

describe('what someone was doing before they had an account', () => {
  beforeEach(() => localStorage.clear());

  it('leads a new account back to the invite once, then never again', () => {
    saveOrganisationDraft({ code: 'NORTH24' });
    const fresh = { profile: { onboarding_completed: false } };
    expect(resolvePostAuthRoute(fresh)).toBe('/enterprise/setup?join=1&invite=NORTH24');
    markOrganisationReturned();
    expect(resolvePostAuthRoute(fresh)).toBe('/onboarding');
  });

  it('never moves someone whose account is already set up', () => {
    saveOrganisationDraft({ name: 'Northbridge', type: 'company', seats: 50 });
    expect(organisationReturn()).toBe('/enterprise/setup?resume=1');
    expect(resolvePostAuthRoute({ profile: { onboarding_completed: true } })).toBe('/dashboard');
  });

  it('forgets after a day, and ignores a damaged entry', () => {
    saveOrganisationDraft({ code: 'NORTH24' }, 1000);
    expect(readOrganisationDraft(1000 + 24 * 60 * 60 * 1000)).toBeNull();
    localStorage.setItem('theralink_draft_organisation_v1', '{oops');
    expect(organisationReturn()).toBeNull();
    clearOrganisationDraft();
  });
});

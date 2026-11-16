import { resolveSuggestionRoute } from '@/lib/appRoutes';

export interface AssignmentDestination {
  assignment_type: string;
  assignment_id?: string | null;
  suggestion_type?: string | null;
  suggestion_target?: string | null;
  instructions?: string | null;
  title: string;
  resource_url?: string | null;
}

/** A therapist-shared outside link (video, article, podcast), if any. */
export function externalAssignmentUrl(assignment: Pick<AssignmentDestination, 'resource_url'>): string | null {
  const url = assignment.resource_url?.trim();
  return url && /^https?:\/\//i.test(url) ? url : null;
}

/** Outside-link homework opens the link itself instead of a Theralink page. */
export function opensExternally(assignment: AssignmentDestination): boolean {
  return assignment.assignment_type === 'external_link' && !!externalAssignmentUrl(assignment);
}

export function assignmentRoute(assignment: AssignmentDestination): string {
  const id = assignment.assignment_id;
  const target = assignment.suggestion_target;
  if (assignment.suggestion_type === 'skill' && target) {
    return resolveSuggestionRoute(target.startsWith('/') ? target : `/tools?tool=${encodeURIComponent(target)}`)
      ?? '/my-therapist?tab=exercises';
  }
  if (assignment.assignment_type === 'moment' && target) return `/moments/${encodeURIComponent(target)}`;
  if (assignment.assignment_type === 'assessment' && target) return `/assessment/${encodeURIComponent(target)}`;
  if (assignment.assignment_type === 'library_guide' && target) return `/library?guide=${encodeURIComponent(target)}`;
  if (assignment.assignment_type === 'track' && id) return `/tracks?trackId=${encodeURIComponent(id)}`;
  if (assignment.assignment_type === 'module' && id) return `/tracks?moduleId=${encodeURIComponent(id)}`;
  if (assignment.assignment_type === 'skill' && id) return `/toolkit?view=skills&openSkill=${encodeURIComponent(id)}`;
  const params = new URLSearchParams({ title: assignment.title, returnTo: '/my-therapist?tab=exercises' });
  const prompt = assignment.suggestion_type === 'journal_prompt' ? target : assignment.instructions;
  if (prompt) params.set('prompt', prompt);
  return `/journal/new?${params}`;
}
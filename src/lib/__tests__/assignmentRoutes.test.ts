import { describe, expect, it } from 'vitest';
import { assignmentRoute } from '../assignmentRoutes';

describe('assigned actions open their exact destination', () => {
  it('opens an assigned Right Now moment', () => {
    expect(assignmentRoute({ title: 'M', assignment_type: 'moment', suggestion_target: 'panicky' })).toBe('/moments/panicky');
  });
  it('opens an assigned questionnaire', () => {
    expect(assignmentRoute({ title: 'A', assignment_type: 'assessment', suggestion_target: 'gad7' })).toBe('/assessment/gad7');
  });
  it('opens an assigned Library read', () => {
    expect(assignmentRoute({ title: 'G', assignment_type: 'library_guide', suggestion_target: 'sleep' })).toBe('/library?guide=sleep');
  });
  it('opens the prescribed track rather than the programs list', () => {
    expect(assignmentRoute({ title: 'Track', assignment_type: 'track', assignment_id: 'track-1' }))
      .toBe('/tracks?trackId=track-1');
  });
  it('opens the prescribed module rather than the programs list', () => {
    expect(assignmentRoute({ title: 'Module', assignment_type: 'module', assignment_id: 'module-1' }))
      .toBe('/tracks?moduleId=module-1');
  });
  it('opens the prescribed skill rather than the skills directory', () => {
    expect(assignmentRoute({ title: 'Skill', assignment_type: 'skill', assignment_id: 'skill-1' }))
      .toBe('/toolkit?view=skills&openSkill=skill-1');
  });
  it('opens a therapist suggested exercise directly', () => {
    expect(assignmentRoute({ title: 'Worry', assignment_type: 'skill', suggestion_type: 'skill', suggestion_target: 'worry-tree' }))
      .toBe('/tools?tool=worry-tree');
  });
  it('carries custom homework instructions into the writing space', () => {
    const route = assignmentRoute({ title: 'My task', assignment_type: 'custom', instructions: 'Write one boundary' });
    const params = new URLSearchParams(route.split('?')[1]);
    expect(route.split('?')[0]).toBe('/journal/new');
    expect(params.get('prompt')).toBe('Write one boundary');
    expect(params.get('returnTo')).toBe('/my-therapist?tab=exercises');
  });
});
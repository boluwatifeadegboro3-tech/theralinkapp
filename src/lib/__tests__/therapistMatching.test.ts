import { describe, it, expect } from 'vitest';
import { matchTherapists } from '../therapistMatching';
import type { DiscoverableTherapist } from '@/components/findSupport/TherapistDiscoveryPanel';
const base = { id: 'one', nickname: 'Lee', public_bio: null, public_region: null, public_modality: 'CBT', public_languages: ['English'], therapist_avatar_url: null, public_focus_areas: ['Anxiety'], public_accepting_clients: true } as DiscoverableTherapist;
describe('transparent therapist matching', () => {
 it('only gives reasons found in published profiles', () => { const result=matchTherapists([base], { concern:'Anxiety', style:'CBT', language:'English' }); expect(result[0].reasons).toHaveLength(3); });
 it('never invents a match when details are absent', () => expect(matchTherapists([base], { concern:'Grief', style:'EMDR', language:'Spanish' })).toEqual([]));
 it('does not recommend someone who is not accepting clients', () => expect(matchTherapists([{...base, public_accepting_clients:false}], { concern:'Anxiety', style:'', language:'' })).toEqual([]));
});

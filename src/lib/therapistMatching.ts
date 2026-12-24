import { inEnglish, type Say } from '@/i18n/plain';
import type { DiscoverableTherapist } from '@/components/findSupport/TherapistDiscoveryPanel';
export interface MatchingPreferences { concern: string; style: string; language: string }
export function matchTherapists(therapists: DiscoverableTherapist[], preferences: MatchingPreferences, say: Say = inEnglish) {
  return therapists.filter(t => t.public_accepting_clients !== false).map(therapist => {
    const reasons: string[] = [];
    const concerns = [...(therapist.public_focus_areas ?? []), ...(therapist.therapist_specialties ?? [])];
    if (preferences.concern && concerns.some(c => c.toLowerCase().includes(preferences.concern.toLowerCase()))) reasons.push(say('Focus area: {{area}}', { area: say(preferences.concern) }));
    const styles = [...(therapist.public_style_descriptors ?? []), ...(therapist.therapist_modalities ?? []), therapist.public_modality ?? ''];
    if (preferences.style && styles.some(s => s.toLowerCase().includes(preferences.style.toLowerCase()))) reasons.push(say('Approach: {{approach}}', { approach: say(preferences.style) }));
    if (preferences.language && (therapist.public_languages ?? []).some(l => l.toLowerCase() === preferences.language.toLowerCase())) reasons.push(say('Offers sessions in: {{language}}', { language: say(preferences.language) }));
    return { therapist, reasons };
  }).filter(t => t.reasons.length > 0).sort((a, b) => b.reasons.length - a.reasons.length || (a.therapist.public_display_name ?? a.therapist.nickname ?? '').localeCompare(b.therapist.public_display_name ?? b.therapist.nickname ?? ''));
}
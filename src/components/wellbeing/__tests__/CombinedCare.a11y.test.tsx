import { describe, it, expect, vi, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent, waitFor, cleanup } from '@/test/test-utils';
import { dailyWellbeing } from '@/lib/wellbeing';
const state = vi.hoisted(() => ({ data: null as any, send: vi.fn() }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'client', email: 'sam@example.com' }, profile: { nickname: 'Sam Tife' } }) }));
vi.mock('@/hooks/useWellbeingScore', () => ({ useWellbeingScore: () => ({ data: state.data, isLoading: false, isError: false, refetch: vi.fn() }) }));
vi.mock('@/lib/invokeFn', () => ({ invokeFn: (...args: unknown[]) => state.send(...args) }));
vi.mock('@/components/layout/DesktopShell', () => ({ DesktopShell: ({ children }: any) => children }));
vi.mock('@/components/MobileBottomNav', () => ({ MobileBottomNav: () => null }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { channel: () => { const c: any = { on: () => c, subscribe: () => c }; return c; }, removeChannel: () => {}, from: (table: string) => {
 const data = table === 'session_agenda_items' ? [{ id: 'topic1', text: 'My work boundaries', source: 'manual', discussed: false, author_user_id: 'client', created_at: '2026-11-27T12:00:00Z' }] : table === 'client_sharing_agreements' ? [{ id:'agreement1', therapist_email:'lee@example.com', signed_name:'Sam Tife', agreement_version:'2026-11-27.v1', signed_at:'2026-11-27T12:00:00Z', revoked_at:null }] : [];
 const q: any = { select: () => q, eq: () => q, order: () => Promise.resolve({ data, error:null }), insert: () => Promise.resolve({ error:null }), update: () => q, delete: () => q, then: (resolve: any) => resolve({ data, error:null }) }; return q;
 }, rpc: vi.fn().mockResolvedValue({error:null}) } }));
import { WellbeingPanel } from '../WellbeingPanel';
import { RatingPicker } from '../WellbeingRatings';
import { SessionAgenda } from '@/components/session/SessionAgenda';
import { TherapistMatching } from '@/components/findSupport/TherapistMatching';
import { DailyFlow, dailyFlowPeriod } from '@/components/dashboard/DailyFlow';
import ClientSharingAgreement from '@/pages/ClientSharingAgreement';
beforeEach(() => { cleanup(); state.send.mockReset(); state.data={today:'2026-11-27', days:dailyWellbeing([{created_at:'2026-11-27',wellbeing_inputs:{emotional:3,stress:8,sleep:4,functioning:4,coping:3}}], '2026-11-27', 730),personalisation:true}; });
describe('combined care accessibility in populated states', () => {
 it('shows five actual scores and optional recommendations accessibly', async () => { const {container}=render(<WellbeingPanel />); expect(screen.getByText('Five wellbeing areas')).toBeInTheDocument(); expect(screen.getByText('Optional support')).toBeInTheDocument(); expect(await axe(container)).toHaveNoViolations(); });
 it('shows a selected zero rating accessibly', async () => { const {container}=render(<RatingPicker label="Sleep" value={0} onChange={vi.fn()} low="Poor" high="Restorative" />); expect(screen.getByRole('button',{name:'Sleep: 0 out of 10'})).toHaveAttribute('aria-pressed','true'); expect(await axe(container)).toHaveNoViolations(); });
 it('keeps topics folded until opened, then shows them accessibly', async () => { const {container}=render(<SessionAgenda connectionId="connection1" />); const fold=await screen.findByRole('button',{name:/Topics for next session/}); expect(fold).toHaveAttribute('aria-expanded','false'); await screen.findByText('My work boundaries'); expect(screen.getByText('My work boundaries')).not.toBeVisible(); expect(await axe(container)).toHaveNoViolations(); fireEvent.click(fold); expect(screen.getByText('My work boundaries')).toBeVisible(); expect(await axe(container)).toHaveNoViolations(); });
 it('shows actual matching results rather than only the first question', async () => { const therapist={id:'lee',public_display_name:'Dr Lee',public_focus_areas:['Anxiety'],public_modality:'CBT',public_languages:['English']} as any; const {container}=render(<TherapistMatching therapists={[therapist]} onOpen={vi.fn()} />); fireEvent.click(screen.getByRole('button',{name:/Help me choose/})); fireEvent.click(screen.getByRole('button',{name:'Anxiety'})); expect(screen.getByRole('button',{name:'Anxiety'})).toHaveAttribute('aria-pressed','true'); expect(await axe(container)).toHaveNoViolations(); fireEvent.click(screen.getByRole('button',{name:'Next'})); fireEvent.click(screen.getByRole('button',{name:'Next'})); fireEvent.click(screen.getByRole('button',{name:'See possible fits'})); expect(screen.getByText('Dr Lee')).toBeInTheDocument(); expect(screen.getByRole('button',{name:'View'})).toBeInTheDocument(); expect(await axe(container)).toHaveNoViolations(); });
 it('asks for one clear confirmation, shows what is shared, and records the choice', async () => { const {container}=render(<ClientSharingAgreement />); await screen.findByText('lee@example.com'); fireEvent.change(screen.getByLabelText("Therapist's email"),{target:{value:'lee@example.com'}}); expect(screen.getAllByText('What your therapist will see').length).toBeGreaterThan(0); expect(screen.queryByLabelText(/electronic signature/i)).toBeNull(); const submit=screen.getByRole('button',{name:'Send invitation'}); expect(submit).toBeDisabled(); fireEvent.click(screen.getByRole('checkbox',{name:/I understand what my therapist will see/})); expect(submit).toBeEnabled(); state.send.mockResolvedValue({data:{emailSent:false,joinUrl:'https://theralinkapp.me/join-therapist?invite=test'},error:null}); fireEvent.click(submit); await screen.findByText('Invitation sent'); expect(state.send).toHaveBeenCalledWith('send-client-therapist-invite',expect.objectContaining({signedName:'Sam Tife',agreementVersion:'2026-12-22.v2',consentFullHistory:true})); expect(await axe(container)).toHaveNoViolations(); });
 it('keeps the daily path accessible with a real checked-in state', async () => { const {container}=render(<DailyFlow checkedIn />); expect(screen.getByText('You checked in today')).toBeInTheDocument(); expect(await axe(container)).toHaveNoViolations(); });
});
describe('time-aware daily flow', () => {
 it('uses morning 4-11, midday 12-17 and evening outside those hours', () => {expect(dailyFlowPeriod(4)).toBe('morning');expect(dailyFlowPeriod(12)).toBe('midday');expect(dailyFlowPeriod(18)).toBe('evening');expect(dailyFlowPeriod(2)).toBe('evening');});
});

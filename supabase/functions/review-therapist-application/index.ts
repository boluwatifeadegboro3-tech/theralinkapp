import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { verifyJwt } from '../_shared/auth.ts';
import { checkRateLimit } from '../_shared/rate-limit.ts';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['recommendation', 'summary', 'concerns', 'strengths', 'questions_for_applicant'],
  properties: {
    recommendation: { type: 'string', enum: ['approve', 'request_changes', 'decline'] },
    summary: { type: 'string' },
    concerns: { type: 'array', items: { type: 'string' } },
    strengths: { type: 'array', items: { type: 'string' } },
    questions_for_applicant: { type: 'array', items: { type: 'string' } },
  },
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const { data: { user }, error } = await verifyJwt(req.headers.get('Authorization') || '');
    if (error || !user?.id) return json({ error: 'Not authorised' }, 401);

    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { data: isAdmin } = await admin.rpc('has_role', { _user_id: user.id, _role: 'admin' });
    if (!isAdmin) return json({ error: 'Not authorised' }, 403);

    const rl = await checkRateLimit(`review-therapist-application:user:${user.id}`, 30, 3600);
    if (!rl.allowed) return json({ error: 'Too many requests' }, 429);

    const body = await req.json().catch(() => ({}));
    const id = typeof body?.applicationId === 'string' ? body.applicationId : '';
    if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ error: 'Invalid application id' }, 400);
    const missing = Array.isArray(body?.missing) ? body.missing.slice(0, 30).map(String) : [];

    const { data: app } = await admin.from('therapist_applications').select('*').eq('id', id).maybeSingle();
    if (!app) return json({ error: 'Application not found' }, 404);
    const { data: cred } = await admin.from('therapist_credentials')
      .select('status, insurance_provider, additional_certifications, document_urls')
      .eq('therapist_user_id', app.user_id).maybeSingle();

    // Strip file paths; only say whether a file exists.
    const facts = {
      ...app,
      government_id_url: app.government_id_url ? 'uploaded' : null,
      headshot_url: app.headshot_url ? 'uploaded' : null,
      attachment_urls: (app.attachment_urls ?? []).length,
      credential: cred ? { ...cred, document_urls: (cred.document_urls ?? []).length } : null,
      today: new Date().toISOString().slice(0, 10),
      missing_required_items: missing,
    };

    const apiKey = Deno.env.get('LOVABLE_API_KEY');
    if (!apiKey) return json({ error: 'AI is not configured' }, 500);

    const instructions = [
      'You help an admin of Theralink, a mental health platform, review a therapist application.',
      'Check that every answer is complete, consistent and plausible: licence type matches the licensing body and country,',
      'years licensed do not exceed years of experience or time since graduation, licence is not expired, the bio is professional,',
      'no clinically unsafe claims (cures, guarantees, unsupervised crisis work), specialities match training.',
      'You cannot verify registers yourself; tell the admin which public register to check by name.',
      'If missing_required_items is not empty, never recommend approve; use request_changes, or decline for safety concerns or clear misrepresentation.',
      'Plain British English, short sentences. The admin makes the final decision.',
    ].join(' ');

    const res = await fetch('https://ai.gateway.lovable.dev/v1/responses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Lovable-API-Key': apiKey, 'X-Lovable-AIG-SDK': 'fetch' },
      body: JSON.stringify({
        model: 'openai/gpt-6-astra',
        stream: true,
        store: false,
        reasoning: { effort: 'low' },
        instructions,
        input: [{ role: 'user', content: `Application JSON:\n${JSON.stringify(facts).slice(0, 40000)}` }],
        text: { format: { type: 'json_schema', name: 'review', strict: true, schema: SCHEMA } },
      }),
    });
    if (!res.ok || !res.body) {
      const details = await res.text().catch(() => '');
      console.error('AI gateway failed', res.status, details);
      let message = 'The assistant could not review this application.';
      try { message = JSON.parse(details)?.error?.message || JSON.parse(details)?.message || message; } catch { /* keep */ }
      return json({ error: message }, res.status);
    }

    // Read the SSE stream and collect the text output.
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buf = '';
    let text = '';
    let finalText = '';
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      let idx;
      while ((idx = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, idx).trim();
        buf = buf.slice(idx + 1);
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (!data || data === '[DONE]') continue;
        try {
          const ev = JSON.parse(data);
          if (ev.type === 'response.output_text.delta') text += ev.delta ?? '';
          if (ev.type === 'response.output_text.done') finalText = ev.text ?? finalText;
          if (ev.type === 'response.failed' || ev.type === 'error') {
            return json({ error: ev?.response?.error?.message || ev?.message || 'The assistant failed.' }, 502);
          }
        } catch { /* partial line */ }
      }
    }
    const out = finalText || text;
    if (!out) return json({ error: 'The assistant returned no review.' }, 502);
    let review;
    try { review = JSON.parse(out); } catch { return json({ error: 'The assistant returned an unreadable review.' }, 502); }
    if (missing.length && review.recommendation === 'approve') review.recommendation = 'request_changes';
    return json({ review });
  } catch (e) {
    console.error('review-therapist-application', e);
    return json({ error: 'Could not review the application' }, 500);
  }
});

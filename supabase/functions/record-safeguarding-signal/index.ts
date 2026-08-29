import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

// Safeguarding signals are display-only until the founder approves the clinical
// and operational protocol. Set SAFEGUARDING_APPROVED=true to enable writes.
const APPROVED = (Deno.env.get('SAFEGUARDING_APPROVED') ?? '').toLowerCase() === 'true';

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const authHeader = req.headers.get('Authorization') ?? '';
  const token = authHeader.replace('Bearer ', '').trim();
  if (!token) return json({ error: 'Unauthorized' }, 401);

  const anon = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_ANON_KEY')!,
    { global: { headers: { Authorization: authHeader } } },
  );
  const { data: userData, error: userErr } = await anon.auth.getUser(token);
  if (userErr || !userData?.user) return json({ error: 'Unauthorized' }, 401);
  const userId = userData.user.id;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Invalid JSON body' }, 400);
  }

  const raw = (body ?? {}) as Record<string, unknown>;
  const checkinId = typeof raw.checkin_id === 'string' ? raw.checkin_id : null;
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (checkinId && !uuid.test(checkinId)) {
    return json({ error: 'checkin_id must be a uuid' }, 400);
  }

  // Only category labels are accepted. Never any free text the user wrote.
  const terms = Array.isArray(raw.terms)
    ? raw.terms
        .filter((t): t is string => typeof t === 'string')
        .map((t) => t.slice(0, 40))
        .slice(0, 10)
    : [];

  if (!APPROVED) {
    // Detection stays client-side and display-only. Nothing is written and no
    // therapist is alerted, so we never imply that help is already on the way.
    return json({ recorded: false, reason: 'safeguarding_not_enabled' });
  }

  const service = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  const { error } = await service.from('risk_flags').insert({
    user_id: userId,
    reason: terms.length ? `Crisis language detected: ${terms.join(', ')}` : 'Crisis language detected',
    resolved: false,
    checkin_id: checkinId,
  });

  if (error) return json({ recorded: false, error: 'Could not record signal' }, 500);
  return json({ recorded: true });
});

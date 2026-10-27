import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { verifyJwt } from '../_shared/auth.ts';
import { checkRateLimit } from '../_shared/rate-limit.ts';

const FOUNDER_EMAIL = 'boluwatifeadegboro3@gmail.com';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const auth = req.headers.get('Authorization') || '';
    const { data: { user }, error: authError } = await verifyJwt(auth);
    const email = String(user?.email || '').toLowerCase();
    if (authError || !user?.id || email !== FOUNDER_EMAIL) {
      return new Response(JSON.stringify({ error: 'Not authorised' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const fcbRl = await checkRateLimit(`founder-copilot-briefing:user:${user.id}`, 20, 60);
    if (!fcbRl.allowed) {
      return new Response(JSON.stringify({ error: 'Too many requests.' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json().catch(() => ({}));
    const question = typeof body?.question === 'string' ? body.question.slice(0, 500) : null;

    // Pull the same snapshot the dashboard renders, as the signed-in founder so
    // the RPC's own auth checks (which read auth.uid()) pass.
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: auth } } },
    );
    const { data: snapshot, error: rpcError } = await supabase.rpc('founder_dashboard_data');
    if (rpcError) throw new Error(rpcError.message);

    const apiKey = Deno.env.get('LOVABLE_API_KEY');
    if (!apiKey) throw new Error('LOVABLE_API_KEY is not configured');

    const system = [
      'You are the founder copilot for Theralink, a mental health platform where therapists pay and clients are free.',
      'You read the raw product metrics snapshot and write a short, blunt daily briefing for the founder.',
      'Plain English. No hype, no emojis, no bullet symbols other than "-".',
      'Structure: 1) one sentence on how the business is actually doing, 2) "What changed" (max 3 lines),',
      '3) "What is stuck" (max 3 lines, name the specific number), 4) "Do this today" (max 3 concrete actions).',
      'If a number is zero or missing, say so plainly rather than inventing a trend.',
      'Never print raw placeholders or codes from the data. Do not emit "AF", "Unknown", "Other", "null",',
      'empty strings, two-letter country/region codes, or any unresolved field name as if it were a real answer.',
      'If a field is empty or unresolvable, omit that point entirely rather than naming the placeholder.',
      'When citing a sign-up source, growth channel, or demographic, use the resolved human-readable label only;',
      'if the snapshot does not provide one, do not mention that dimension at all.',
    ].join(' ');

    const userMsg = question
      ? `Snapshot JSON:\n${JSON.stringify(snapshot).slice(0, 60000)}\n\nAnswer this question directly and briefly, using only the snapshot: ${question}`
      : `Snapshot JSON:\n${JSON.stringify(snapshot).slice(0, 60000)}\n\nWrite today's briefing.`;

    const res = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Lovable-API-Key': apiKey },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: userMsg },
        ],
      }),
    });

    if (!res.ok) {
      const details = await res.text();
      console.error(`AI gateway failed [${res.status}]: ${details}`);
      if (res.status === 402 || res.status === 403) {
        // Not retryable: tell the page calmly instead of throwing.
        let message = 'AI credits have run out. Top up credits to see the briefing again.';
        try { const p = JSON.parse(details); if (res.status === 403 && p?.message) message = p.message; } catch { /* keep default */ }
        return new Response(JSON.stringify({ paused: true, reason: res.status === 402 ? 'credits' : 'blocked', message }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ error: 'AI request failed', status: res.status }), {
        status: res.status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const json = await res.json();
    const text = json?.choices?.[0]?.message?.content ?? '';

    return new Response(JSON.stringify({ briefing: text, generated_at: new Date().toISOString() }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    console.error('founder-copilot-briefing error', e);
    return new Response(JSON.stringify({ error: 'Could not generate the briefing' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

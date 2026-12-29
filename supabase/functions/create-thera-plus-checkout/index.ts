// Thera Plus is retired. Older app versions must not start a new paid upgrade.
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { verifyJwt } from '../_shared/auth.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const { data, error } = await verifyJwt(req.headers.get('Authorization'));
  const authenticated = !error && !!data?.user;
  return new Response(JSON.stringify({ error: authenticated ? 'Thera Plus is no longer available.' : 'unauthorized' }), {
    status: authenticated ? 410 : 401,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});

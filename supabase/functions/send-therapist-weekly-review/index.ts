import "../_shared/admin-only-delivery.ts";
// Sunday morning weekly review email for therapists.
// "Here's how your week looks. You have 14 sessions. 3 clients have had a heavier-than-usual week.
//  Here's what you might want to glance at before Monday."

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { isEmailSuppressed } from '../_shared/suppressed-emails.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
const FROM = 'Theralink <info@theralinkapp.me>';
const UNSUBSCRIBE_SECRET = Deno.env.get('UNSUBSCRIBE_HMAC_SECRET')!;

// Same token format as unsubscribe-reengagement/send-reengagement-email:
// base64(userId|timestamp|HMAC-SHA256(userId|timestamp)).
async function generateUnsubscribeToken(userId: string): Promise<string> {
  const timestamp = Date.now().toString();
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(UNSUBSCRIBE_SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${userId}|${timestamp}`));
  const hmacHex = Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('');
  return btoa(`${userId}|${timestamp}|${hmacHex}`);
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  // Authorization: require CRON_SECRET header or service-role bearer
  const _cronSecret = Deno.env.get("CRON_SECRET");
  const _provided = req.headers.get("x-cron-secret");
  const _authHeader = req.headers.get("Authorization") || "";
  const _serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const _isCron = _cronSecret && _provided === _cronSecret;
  const _isService = _serviceKey && _authHeader === `Bearer ${_serviceKey}`;
  if (!_isCron && !_isService) {
    return new Response(JSON.stringify({ error: "Forbidden" }), {
      status: 403,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }


  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  try {
    const now = new Date();
    const weekStart = new Date(now); // Sunday morning, looking at next 7 days
    const weekEnd = new Date(now.getTime() + 7 * 24 * 3600 * 1000);
    const since = new Date(now.getTime() - 7 * 24 * 3600 * 1000).toISOString();

    // All active therapists with at least one active client
    const { data: therapists } = await supabase
      .from('therapist_clients')
      .select('therapist_user_id')
      .eq('status', 'active');

    const uniqueTherapists = Array.from(new Set((therapists || []).map((r: any) => r.therapist_user_id)));
    const sent: any[] = [];

    // All active client relationships across every therapist, fetched once
    // so the per-client "heavier week" checks below can run as three
    // batched queries total instead of three queries per client.
    const { data: allActiveRels } = await supabase
      .from('therapist_clients')
      .select('client_user_id')
      .in('therapist_user_id', uniqueTherapists)
      .eq('status', 'active');
    const allClientIds = Array.from(
      new Set((allActiveRels || []).map((r: any) => r.client_user_id).filter(Boolean))
    );

    const moodsByClient = new Map<string, number[]>();
    const alertCountByClient = new Map<string, number>();
    const nicknameByClient = new Map<string, string | null>();

    if (allClientIds.length) {
      const [{ data: allCheckins }, { data: allAlerts }, { data: allClientProfiles }] = await Promise.all([
        supabase.from('check_ins').select('user_id, mood_int').in('user_id', allClientIds).gte('created_at', since),
        supabase.from('safeguarding_alerts').select('client_user_id').in('client_user_id', allClientIds).gte('created_at', since),
        supabase.from('profiles').select('id, nickname').in('id', allClientIds),
      ]);

      for (const row of (allCheckins || []) as any[]) {
        const arr = moodsByClient.get(row.user_id) || [];
        arr.push(row.mood_int);
        moodsByClient.set(row.user_id, arr);
      }
      for (const row of (allAlerts || []) as any[]) {
        alertCountByClient.set(row.client_user_id, (alertCountByClient.get(row.client_user_id) || 0) + 1);
      }
      for (const row of (allClientProfiles || []) as any[]) {
        nicknameByClient.set(row.id, row.nickname ?? null);
      }
    }

    for (const therapistId of uniqueTherapists) {
      // Profile + email
      const { data: tProfile } = await supabase
        .from('profiles')
        .select('nickname, therapist_weekly_review_unsubscribed')
        .eq('id', therapistId)
        .maybeSingle();

      if ((tProfile as any)?.therapist_weekly_review_unsubscribed) {
        sent.push({ therapistId, status: 'unsubscribed' });
        continue;
      }

      const { data: { user: authUser } } = await supabase.auth.admin.getUserById(therapistId);
      const email = authUser?.email;
      if (!email) continue;

      if (await isEmailSuppressed(supabase, email)) {
        sent.push({ therapistId, status: 'suppressed' });
        continue;
      }

      // Active clients
      const { data: rels } = await supabase
        .from('therapist_clients')
        .select('id, client_user_id')
        .eq('therapist_user_id', therapistId)
        .eq('status', 'active');
      const clientIds = (rels || []).map((r: any) => r.client_user_id).filter(Boolean);
      const relIds = (rels || []).map((r: any) => r.id);

      // Sessions next 7d
      let sessionCount = 0;
      if (relIds.length) {
        const { count } = await supabase
          .from('therapist_client_video_sessions')
          .select('id', { count: 'exact', head: true })
          .in('therapist_client_id', relIds)
          .eq('status', 'scheduled')
          .gte('scheduled_for', weekStart.toISOString())
          .lte('scheduled_for', weekEnd.toISOString());
        sessionCount = count || 0;
      }

      // Heavier-than-usual clients (avg mood last 7d <=4 or any safeguarding alert in 7d)
      const heavierNicknames: string[] = [];
      for (const cid of clientIds) {
        const moods = (moodsByClient.get(cid) || []).filter((n: any) => typeof n === 'number');
        const avg = moods.length ? moods.reduce((s: number, n: number) => s + n, 0) / moods.length : null;
        const alertsCount = alertCountByClient.get(cid) || 0;
        const heavier = (avg !== null && avg <= 4) || alertsCount > 0;
        const nickname = nicknameByClient.get(cid);
        if (heavier && nickname) heavierNicknames.push(nickname);
      }

      const escapeHtml = (s: string) =>
        s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
         .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
      const tName = escapeHtml(String((tProfile as any)?.nickname || 'there').slice(0, 50));
      const safeHeavier = heavierNicknames.slice(0, 6).map(n => escapeHtml(String(n).slice(0, 50)));
      const heavyLine = heavierNicknames.length === 0
        ? "No one's flagged as having a heavier week. That's worth a small breath of relief."
        : `${heavierNicknames.length} client${heavierNicknames.length === 1 ? '' : 's'} ${heavierNicknames.length === 1 ? 'has' : 'have'} had a heavier-than-usual week: ${safeHeavier.join(', ')}${heavierNicknames.length > 6 ? '…' : ''}.`;

      const unsubscribeToken = await generateUnsubscribeToken(therapistId);
      const unsubscribeUrl = `https://theralinkapp.me/email-unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`;

      const html = `
        <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:560px;margin:0 auto;padding:32px 24px;color:#1a1a1a;line-height:1.55;">
          <p style="font-size:13px;color:#7a7a7a;text-transform:uppercase;letter-spacing:0.08em;margin:0 0 20px;">Sunday morning · Theralink</p>
          <h1 style="font-family:Georgia,serif;font-weight:300;font-size:26px;margin:0 0 18px;line-height:1.25;">Good morning, ${tName}.</h1>
          <p style="font-size:15px;margin:0 0 14px;">Here's how your week is shaping up.</p>
          <p style="font-size:15px;margin:0 0 14px;">You have <strong>${sessionCount} session${sessionCount === 1 ? '' : 's'}</strong> on the calendar this week, across ${clientIds.length} client${clientIds.length === 1 ? '' : 's'}.</p>
          <p style="font-size:15px;margin:0 0 22px;">${heavyLine}</p>
          <p style="font-size:14px;color:#5a5a5a;margin:0 0 22px;">No need to do anything now. When you next log in, the people who'd most appreciate a closer look will be at the top of your client list.</p>
          <a href="https://theralinkapp.me/therapist" style="display:inline-block;background:#3a7563;color:#fff;text-decoration:none;padding:11px 22px;border-radius:999px;font-size:14px;font-weight:500;">Open Monday's view</a>
          <p style="font-size:11px;color:#9a9a9a;margin:32px 0 0;">You're receiving this because you have active clients on Theralink. <a href="${unsubscribeUrl}" style="color:#9a9a9a;">Unsubscribe</a>.</p>
        </div>
      `;

      if (!RESEND_API_KEY) {
        sent.push({ therapistId, status: 'no_resend_key' });
        continue;
      }

      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: FROM,
          to: [email],
          subject: `Your week. ${sessionCount} session${sessionCount === 1 ? '' : 's'}, ${heavierNicknames.length} to glance at`,
          html,
        }),
      });
      sent.push({ therapistId, status: r.ok ? 'sent' : 'failed', code: r.status });
    }

    return new Response(JSON.stringify({ count: sent.length, sent }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

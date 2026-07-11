import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const lovableApiKey = Deno.env.get('LOVABLE_API_KEY')!;

    const supabase = createClient(supabaseUrl, supabaseKey);

    const fullAuthHeader = req.headers.get('Authorization');
    if (!fullAuthHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const token = fullAuthHeader.replace('Bearer ', '');

    // Use getClaims() for local JWT validation (works with Lovable Cloud ES256 JWTs)
    const anonClient = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: fullAuthHeader } },
      auth: { persistSession: false },
    });
    const { data: claimsData, error: claimsError } = await anonClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const userId = claimsData.claims.sub;

    // Per-user + per-IP rate limit
    const gspIp = ipPrefixFromRequest(req);
    const gspRlUser = await checkRateLimit(`generate-session-prep:user:${userId}`, 10, 60);
    const gspRlIp = await checkRateLimit(`generate-session-prep:ip:${gspIp}`, 40, 60);
    if (!gspRlUser.allowed || !gspRlIp.allowed) {
      return new Response(JSON.stringify({ error: 'Too many requests.' }), {
        status: 429,
        headers: {
          ...corsHeaders, 'Content-Type': 'application/json',
          'Retry-After': String(Math.max(gspRlUser.retryAfter, gspRlIp.retryAfter)),
        },
      });
    }

    const { clientId } = await req.json();

    if (!clientId) {
      return new Response(JSON.stringify({ error: 'Client ID required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Verify therapist-client relationship (supports both internal and external clients)
    let relationship: any = null;
    
    // Try internal client first
    const { data: internalRel } = await supabase
      .from('therapist_clients')
      .select('id, settings, client_user_id, external_client_id')
      .eq('therapist_user_id', userId)
      .eq('client_user_id', clientId)
      .eq('status', 'active')
      .maybeSingle();

    if (internalRel) {
      relationship = internalRel;
    } else {
      // Try external client (clientId might be external_client_id)
      const { data: externalRel } = await supabase
        .from('therapist_clients')
        .select('id, settings, client_user_id, external_client_id')
        .eq('therapist_user_id', userId)
        .eq('external_client_id', clientId)
        .eq('status', 'active')
        .maybeSingle();
      
      if (externalRel) {
        relationship = externalRel;
      }
    }

    if (!relationship) {
      return new Response(JSON.stringify({ error: 'Access denied' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const isExternalClient = !!relationship.external_client_id;

    // Fetch client data in parallel — skip user-specific tables for external clients
    let profile: any = null;
    let checkIns: any[] = [];
    let assignments: any[] = [];
    let progress: any[] = [];
    let completions: any[] = [];
    let riskFlags: any[] = [];
    let sessionNotes: any[] = [];

    if (isExternalClient) {
      // External client: only fetch external_clients record and session notes
      const [externalProfileResult, sessionNotesResult] = await Promise.all([
        supabase.from('external_clients').select('display_name, notes').eq('id', clientId).single(),
        supabase.from('therapist_session_notes' as any).select('note_type, content, session_date').eq('therapist_id', userId).eq('client_id', relationship.id).order('session_date', { ascending: false }).limit(3),
      ]);
      profile = externalProfileResult.data ? { nickname: externalProfileResult.data.display_name, notes: externalProfileResult.data.notes } : null;
      sessionNotes = sessionNotesResult.data || [];
    } else {
      const [
        profileResult,
        checkInsResult,
        assignmentsResult,
        progressResult,
        completionsResult,
        riskFlagsResult,
        sessionNotesResult,
      ] = await Promise.all([
        supabase.from('profiles').select('nickname, onboarding_goals, support_goals, coping_patterns').eq('id', clientId).single(),
        supabase.from('check_ins').select('mood_int, stress_int, feeling_tags, reflection_text, created_at').eq('user_id', clientId).order('created_at', { ascending: false }).limit(14),
        supabase.from('therapist_assignments').select('title, status, assignment_type, created_at').eq('therapist_id', userId).eq('client_id', clientId).order('created_at', { ascending: false }).limit(10),
        supabase.from('user_track_progress').select('track_id, is_active, pacing_mode').eq('user_id', clientId),
        supabase.from('module_completions').select('module_id, completed_at').eq('user_id', clientId).order('completed_at', { ascending: false }).limit(10),
        supabase.from('risk_flags').select('reason, created_at').eq('user_id', clientId).eq('resolved', false),
        supabase.from('therapist_session_notes' as any).select('note_type, content, session_date').eq('therapist_id', userId).eq('client_id', clientId).order('session_date', { ascending: false }).limit(3),
      ]);
      profile = profileResult.data;
      checkIns = checkInsResult.data || [];
      assignments = assignmentsResult.data || [];
      progress = progressResult.data || [];
      completions = completionsResult.data || [];
      riskFlags = riskFlagsResult.data || [];
      sessionNotes = sessionNotesResult.data || [];
    }

    // Get custom label from therapist's settings
    const customLabel = (relationship.settings as any)?.custom_label;

    // Calculate mood stats
    const moodValues = checkIns.map(c => c.mood_int);
    const stressValues = checkIns.map(c => c.stress_int);
    const avgMood = moodValues.length > 0 ? (moodValues.reduce((a, b) => a + b, 0) / moodValues.length).toFixed(1) : 'N/A';
    const avgStress = stressValues.length > 0 ? (stressValues.reduce((a, b) => a + b, 0) / stressValues.length).toFixed(1) : 'N/A';

    let moodTrend = 'stable';
    if (moodValues.length >= 6) {
      const recent = moodValues.slice(0, 3);
      const older = moodValues.slice(3, 6);
      const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
      const olderAvg = older.reduce((a, b) => a + b, 0) / older.length;
      if (recentAvg - olderAvg > 0.5) moodTrend = 'improving ↑';
      else if (olderAvg - recentAvg > 0.5) moodTrend = 'declining ↓';
    }

    // Collect feeling tags
    const allTags = checkIns.flatMap(c => c.feeling_tags || []);
    const tagCounts = allTags.reduce((acc: Record<string, number>, tag: string) => {
      acc[tag] = (acc[tag] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const topTags = Object.entries(tagCounts)
      .sort((a, b) => (b[1] as number) - (a[1] as number))
      .slice(0, 5)
      .map(([tag, count]) => `${tag} (${count}x)`);

    const reflections = checkIns
      .filter(c => c.reflection_text)
      .slice(0, 3)
      .map(c => `"${c.reflection_text}"`);

    const pendingAssignments = assignments.filter(a => a.status !== 'completed');
    const completedAssignments = assignments.filter(a => a.status === 'completed');

    const recentNotesSummary = (sessionNotes as any[]).slice(0, 2).map(n =>
      `[${n.note_type || 'note'} on ${n.session_date || 'unknown date'}]: ${(n.content || '').slice(0, 150)}...`
    );

    const clientLabel = customLabel || profile?.nickname || 'Client';

    const systemPrompt = `You are a clinical AI assistant helping therapists prepare for sessions. 
Produce a concise, structured session prep note. Be warm, clinically precise, and actionable.
Output EXACTLY this structure with these numbered headings:

1. **Quick Overview**
2. **Key Patterns & Trends**  
3. **Suggested Discussion Points**
4. **Progress & Strengths**
5. **Areas Needing Attention**

Keep each section to 2-4 bullet points. Total under 500 words. Use bullet points (- ) for each item.`;

    const userPrompt = `\n\nGenerate session prep for: ${clientLabel}

**Therapeutic Context:**
- Goals: ${(profile?.onboarding_goals || profile?.support_goals || []).join(', ') || 'Not specified'}
- Coping patterns: ${(profile?.coping_patterns || []).join(', ') || 'None recorded'}

**Recent Check-ins (last 2 weeks, ${checkIns.length} total):**
- Average mood: ${avgMood}/10 | Average stress: ${avgStress}/10
- Mood trend: ${moodTrend}
- Dominant feelings: ${topTags.join(', ') || 'None recorded'}
- Recent reflections:
${reflections.length > 0 ? reflections.join('\n') : '  None shared recently'}

**Assignments:**
- Pending: ${pendingAssignments.length} | Completed: ${completedAssignments.length}
- Active learning tracks: ${progress.filter(p => p.is_active).length}
- Module completions (recent): ${completions.length}

**Previous Session Notes:**
${recentNotesSummary.length > 0 ? recentNotesSummary.join('\n') : 'No notes on record'}

${riskFlags.length > 0 ? `**⚠️ ACTIVE RISK FLAGS (${riskFlags.length}):**\n${riskFlags.map(f => `- ${f.reason}`).join('\n\n')}` : '**Safety:** No active risk flags'}`;

    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${lovableApiKey}`,
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 1000,
        temperature: 0.6,
      }),
    });

    if (!aiResponse.ok) {
      console.error('AI API error:', await aiResponse.text());
      throw new Error('Failed to generate session prep');
    }

    const aiData = await aiResponse.json();
    const summary = aiData.choices?.[0]?.message?.content || 'Unable to generate summary';

    // Audit log
    await supabase.from('audit_logs').insert({
      table_name: 'therapist_session_prep',
      operation: 'GENERATE',
      record_id: clientId,
      user_id: userId,
      details: { clientId, timestamp: new Date().toISOString() },
    });

    return new Response(JSON.stringify({ summary }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error generating session prep:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

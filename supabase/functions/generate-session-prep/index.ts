import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const lovableApiKey = Deno.env.get('LOVABLE_API_KEY')!;

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get therapist from auth header
    const authHeader = req.headers.get('Authorization')?.replace('Bearer ', '');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(authHeader);
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { clientId } = await req.json();

    if (!clientId) {
      return new Response(JSON.stringify({ error: 'Client ID required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Verify therapist-client relationship
    const { data: relationship, error: relError } = await supabase
      .from('therapist_clients')
      .select('*')
      .eq('therapist_user_id', user.id)
      .eq('client_user_id', clientId)
      .eq('status', 'active')
      .single();

    if (relError || !relationship) {
      return new Response(JSON.stringify({ error: 'Access denied' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Fetch client data
    const [
      profileResult,
      checkInsResult,
      assignmentsResult,
      progressResult,
      completionsResult,
      riskFlagsResult,
    ] = await Promise.all([
      supabase.from('profiles').select('nickname, onboarding_goals').eq('id', clientId).single(),
      supabase.from('check_ins').select('*').eq('user_id', clientId).order('created_at', { ascending: false }).limit(14),
      supabase.from('therapist_assignments').select('*').eq('therapist_id', user.id).eq('client_id', clientId).order('created_at', { ascending: false }).limit(10),
      supabase.from('user_track_progress').select('track_id, is_active, pacing_mode').eq('user_id', clientId),
      supabase.from('module_completions').select('module_id, completed_at').eq('user_id', clientId).order('completed_at', { ascending: false }).limit(10),
      supabase.from('risk_flags').select('*').eq('user_id', clientId).eq('resolved', false),
    ]);

    const profile = profileResult.data;
    const checkIns = checkInsResult.data || [];
    const assignments = assignmentsResult.data || [];
    const progress = progressResult.data || [];
    const completions = completionsResult.data || [];
    const riskFlags = riskFlagsResult.data || [];

    // Calculate mood stats
    const moodValues = checkIns.map(c => c.mood_int);
    const stressValues = checkIns.map(c => c.stress_int);
    const avgMood = moodValues.length > 0 ? (moodValues.reduce((a, b) => a + b, 0) / moodValues.length).toFixed(1) : 'N/A';
    const avgStress = stressValues.length > 0 ? (stressValues.reduce((a, b) => a + b, 0) / stressValues.length).toFixed(1) : 'N/A';

    // Calculate mood trend
    let moodTrend = 'stable';
    if (moodValues.length >= 6) {
      const recent = moodValues.slice(0, 3);
      const older = moodValues.slice(3, 6);
      const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
      const olderAvg = older.reduce((a, b) => a + b, 0) / older.length;
      if (recentAvg - olderAvg > 0.5) moodTrend = 'improving';
      else if (olderAvg - recentAvg > 0.5) moodTrend = 'declining';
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
      .map(([tag]) => tag);

    // Get reflections
    const reflections = checkIns
      .filter(c => c.reflection_text)
      .slice(0, 3)
      .map(c => c.reflection_text);

    // Assignment status
    const pendingAssignments = assignments.filter(a => a.status !== 'completed');
    const completedAssignments = assignments.filter(a => a.status === 'completed');

    // Build context for AI
    const context = {
      clientName: profile?.nickname || 'Client',
      goals: profile?.onboarding_goals || [],
      checkInCount: checkIns.length,
      avgMood,
      avgStress,
      moodTrend,
      topFeelings: topTags,
      recentReflections: reflections,
      hasRiskFlag: riskFlags.length > 0,
      riskReasons: riskFlags.map(f => f.reason),
      pendingAssignmentsCount: pendingAssignments.length,
      completedAssignmentsCount: completedAssignments.length,
      recentCompletions: completions.length,
      activeTracks: progress.filter(p => p.is_active).length,
    };

    // Generate session prep with AI
    const systemPrompt = `You are an AI assistant helping therapists prepare for sessions with their clients.
Generate a concise, professional session prep summary based on the provided client data.

Structure your response as:
1. **Quick Overview** - 2-3 sentences summarizing the client's current state
2. **Key Patterns** - Notable trends in mood, stress, or behavior
3. **Discussion Points** - 3-4 specific topics to explore based on their data
4. **Wins to Acknowledge** - Progress or accomplishments to celebrate
5. **Areas of Concern** - Any red flags or areas needing attention

Be warm but professional. Focus on actionable insights. Keep the total response under 400 words.`;

    const userPrompt = `Generate a session prep summary for this client:

Client: ${context.clientName}
Goals: ${context.goals.join(', ') || 'Not specified'}

**Recent Activity (last 2 weeks):**
- Check-ins: ${context.checkInCount}
- Average mood: ${context.avgMood}/10
- Average stress: ${context.avgStress}/10
- Mood trend: ${context.moodTrend}
- Common feelings: ${context.topFeelings.join(', ') || 'None recorded'}

**Reflections shared:**
${context.recentReflections.length > 0 ? context.recentReflections.map(r => `- "${r}"`).join('\n') : 'No reflections shared recently'}

**Assignments:**
- Pending: ${context.pendingAssignmentsCount}
- Recently completed: ${context.completedAssignmentsCount}

**Progress:**
- Active tracks: ${context.activeTracks}
- Modules completed recently: ${context.recentCompletions}

${context.hasRiskFlag ? `**⚠️ RISK FLAG ACTIVE:** ${context.riskReasons.join(', ')}` : ''}`;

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
        max_tokens: 800,
        temperature: 0.7,
      }),
    });

    if (!aiResponse.ok) {
      console.error('AI API error:', await aiResponse.text());
      throw new Error('Failed to generate session prep');
    }

    const aiData = await aiResponse.json();
    const summary = aiData.choices?.[0]?.message?.content || 'Unable to generate summary';

    // Log the access for audit
    await supabase.from('audit_logs').insert({
      table_name: 'therapist_session_prep',
      operation: 'GENERATE',
      record_id: clientId,
      user_id: user.id,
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

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { requireAiConsent } from "../_shared/ai-consent.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CheckIn {
  id: string;
  mood_int: number;
  stress_int: number;
  created_at: string;
  feeling_tags?: string[] | null;
  reflection_text?: string | null;
}

interface InsightData {
  title: string;
  description: string;
  actionUrl?: string;
  actionLabel?: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  icon?: string;
}

interface GeneratedInsight {
  insight_type: 'prediction' | 'intervention' | 'cohort' | 'warning' | 'celebration';
  insight_data: InsightData;
  confidence: number;
  expires_at: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error("Supabase credentials not configured");
    }

    // Get the user from the auth header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Cryptographically verify the JWT against Supabase auth (never trust unsigned claims)
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseAuth = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabaseAuth.auth.getClaims(token);
    if (claimsError || !claimsData?.claims?.sub) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = claimsData.claims.sub as string;

    const insightsDenied = await requireAiConsent(supabaseAdmin, userId, "personalization", corsHeaders);
    if (insightsDenied) return insightsDenied;

    // Per-user rate limit (AI gateway)
    const gaiIp = ipPrefixFromRequest(req);
    const gaiRlUser = await checkRateLimit(`generate-ai-insights:user:${userId}`, 5, 3600);
    const gaiRlIp = await checkRateLimit(`generate-ai-insights:ip:${gaiIp}`, 20, 3600);
    if (!gaiRlUser.allowed || !gaiRlIp.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: {
          ...corsHeaders, "Content-Type": "application/json",
          "Retry-After": String(Math.max(gaiRlUser.retryAfter, gaiRlIp.retryAfter)),
        },
      });
    }


    // Check if we already generated insights today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const { data: existingInsights } = await supabaseAdmin
      .from('ai_insights')
      .select('id, created_at')
      .eq('user_id', userId)
      .gte('created_at', today.toISOString())
      .limit(1);

    if (existingInsights && existingInsights.length > 0) {
      return new Response(JSON.stringify({ 
        message: "Insights already generated today",
        skipped: true 
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch user data for the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [
      { data: checkIns },
      { data: profile },
      { data: trackProgress },
      { data: moduleCompletions },
      { data: skillPractice }
    ] = await Promise.all([
      supabaseAdmin
        .from('check_ins')
        .select('*')
        .eq('user_id', userId)
        .gte('created_at', thirtyDaysAgo.toISOString())
        .order('created_at', { ascending: false }),
      supabaseAdmin
        .from('profiles')
        .select('onboarding_goals, support_goals')
        .eq('id', userId)
        .single(),
      supabaseAdmin
        .from('user_track_progress')
        .select('track_id, is_active, pacing_mode')
        .eq('user_id', userId),
      supabaseAdmin
        .from('module_completions')
        .select('module_id, completed_at')
        .eq('user_id', userId)
        .gte('completed_at', thirtyDaysAgo.toISOString()),
      supabaseAdmin
        .from('user_tool_entries')
        .select('tool_type, created_at')
        .eq('user_id', userId)
        .gte('created_at', thirtyDaysAgo.toISOString())
    ]);

    // Analyze patterns locally first
    const patterns = analyzePatterns(checkIns || []);
    
    // Fetch cohort data for "users like you" insights
    const cohortData = await fetchCohortData(supabaseAdmin, profile?.onboarding_goals || [], userId);

    // Build AI prompt
    const userDataSummary = buildUserDataSummary(
      checkIns || [],
      patterns,
      profile,
      trackProgress || [],
      moduleCompletions || [],
      skillPractice || [],
      cohortData
    );

    // Generate AI insights
    const systemPrompt = `You are a mental wellness AI assistant that generates personalized, empathetic insights for users.
    
Based on the user's data, generate 2-4 insights. Each insight should be one of these types:
- prediction: Pattern-based forecasts (e.g., "Your stress tends to rise on Mondays")
- intervention: Actionable suggestions when issues detected (e.g., "Try a breathing exercise")
- cohort: "Users like you" comparisons when helpful (e.g., "78% of users with similar goals found journaling helpful")
- warning: Gentle alerts about concerning trends (e.g., "Your mood has dipped 3 days in a row")
- celebration: Positive milestone acknowledgments (e.g., "Great week - 7 check-ins!")
- milestone: Progress achievements (e.g., "You've completed 5 modules this month!")
- connection: Linking skills to outcomes (e.g., "Your mood improves after grounding exercises")

Rules:
- Be warm, supportive, and non-clinical - speak like a caring friend
- Keep titles under 50 characters
- Keep descriptions under 120 characters
- Include actionable suggestions when possible
- High priority for warnings, medium for interventions/predictions, low for celebrations/milestones
- Set appropriate action URLs: /check-in, /tracks, /skill-library, /support-chat, /circles
- Generate warning insights if mood declining 3+ days OR stress consistently above 7
- Generate celebration insights for streaks, completions, and improvements
- Reference specific patterns in the data (days, times, feelings)
- When mentioning skills, use specific skill names if available
- Avoid generic advice - be specific to the user's situation

Respond with ONLY valid JSON array:
[
  {
    "insight_type": "prediction|intervention|cohort|warning|celebration|milestone|connection",
    "title": "Short insight title",
    "description": "Brief explanation with actionable advice",
    "priority": "high|medium|low",
    "category": "mood|stress|consistency|progress|social|skill",
    "actionUrl": "/tracks",
    "actionLabel": "Explore Tracks",
    "confidence": 0.85,
    "icon": "Brain|Lightbulb|Users|AlertTriangle|Sparkles|TrendingUp|Calendar|Target|Zap"
  }
]`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userDataSummary },
        ],
      }),
    });

    if (!response.ok) {
      console.error("AI request failed:", response.status);
      // Generate fallback insights
      const fallbackInsights = generateFallbackInsights(patterns, checkIns || []);
      await saveInsights(supabaseAdmin, userId, fallbackInsights);
      return new Response(JSON.stringify({ 
        insights: fallbackInsights,
        source: 'fallback'
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiData = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
    const content = aiData.choices?.[0]?.message?.content || '';

    // Parse AI response
    let generatedInsights: GeneratedInsight[] = [];
    try {
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        generatedInsights = parsed.map((item: any) => ({
          insight_type: item.insight_type,
          insight_data: {
            title: item.title,
            description: item.description,
            actionUrl: item.actionUrl,
            actionLabel: item.actionLabel,
            category: item.category,
            priority: item.priority,
            icon: getIconForType(item.insight_type),
          },
          confidence: item.confidence || 0.7,
          expires_at: getExpirationDate(item.insight_type),
        }));
      }
    } catch (parseError) {
      console.error("Failed to parse AI response:", parseError);
      generatedInsights = generateFallbackInsights(patterns, checkIns || []);
    }

    if (generatedInsights.length === 0) {
      generatedInsights = generateFallbackInsights(patterns, checkIns || []);
    }

    // Save insights to database
    await saveInsights(supabaseAdmin, userId, generatedInsights);

    return new Response(JSON.stringify({ 
      insights: generatedInsights,
      source: 'ai'
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error: unknown) {
    console.error("Error generating insights:", error);
    return new Response(JSON.stringify({
      error: "Unable to generate insights. Please try again later."
    }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

// Pattern analysis function
function analyzePatterns(checkIns: CheckIn[]) {
  if (checkIns.length < 3) {
    return { insufficient: true };
  }

  const dayMoods: Record<number, number[]> = {};
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  
  checkIns.forEach(c => {
    const day = new Date(c.created_at).getDay();
    if (!dayMoods[day]) dayMoods[day] = [];
    dayMoods[day].push(c.mood_int);
  });

  // Find best and worst days
  let bestDay = -1, worstDay = -1;
  let bestAvg = 0, worstAvg = 10;

  Object.entries(dayMoods).forEach(([day, moods]) => {
    if (moods.length >= 2) {
      const avg = moods.reduce((a, b) => a + b, 0) / moods.length;
      if (avg > bestAvg) {
        bestAvg = avg;
        bestDay = parseInt(day);
      }
      if (avg < worstAvg) {
        worstAvg = avg;
        worstDay = parseInt(day);
      }
    }
  });

  // Calculate mood trend (last 7 days vs previous 7 days)
  const recentCheckIns = checkIns.slice(0, Math.min(7, checkIns.length));
  const olderCheckIns = checkIns.slice(7, Math.min(14, checkIns.length));
  
  const recentAvg = recentCheckIns.length > 0 
    ? recentCheckIns.reduce((a, c) => a + c.mood_int, 0) / recentCheckIns.length 
    : 0;
  const olderAvg = olderCheckIns.length > 0 
    ? olderCheckIns.reduce((a, c) => a + c.mood_int, 0) / olderCheckIns.length 
    : recentAvg;
  
  const moodTrend = recentAvg > olderAvg + 0.5 ? 'improving' 
    : recentAvg < olderAvg - 0.5 ? 'declining' 
    : 'stable';

  // Check for declining streak
  const last3Days = recentCheckIns.slice(0, 3);
  const decliningStreak = last3Days.length === 3 && 
    last3Days.every((c, i) => i === 0 || c.mood_int <= last3Days[i-1].mood_int) &&
    last3Days[0].mood_int < last3Days[2].mood_int;

  // Analyze feeling tags
  const allTags: string[] = [];
  checkIns.forEach(c => {
    if (c.feeling_tags) allTags.push(...c.feeling_tags);
  });
  
  const tagCounts: Record<string, number> = {};
  allTags.forEach(tag => {
    tagCounts[tag] = (tagCounts[tag] || 0) + 1;
  });

  const topTags = Object.entries(tagCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([tag]) => tag);

  // Calculate averages
  const avgMood = checkIns.reduce((a, c) => a + c.mood_int, 0) / checkIns.length;
  const avgStress = checkIns.reduce((a, c) => a + c.stress_int, 0) / checkIns.length;

  // Check-in streak
  const streak = calculateStreak(checkIns);

  return {
    insufficient: false,
    bestDay: bestDay >= 0 ? { day: dayNames[bestDay], avg: bestAvg } : null,
    worstDay: worstDay >= 0 && worstDay !== bestDay ? { day: dayNames[worstDay], avg: worstAvg } : null,
    moodTrend,
    decliningStreak,
    topTags,
    avgMood,
    avgStress,
    checkInCount: checkIns.length,
    streak,
  };
}

function calculateStreak(checkIns: CheckIn[]): number {
  if (checkIns.length === 0) return 0;
  
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  for (let i = 0; i < 30; i++) {
    const checkDate = new Date(today);
    checkDate.setDate(checkDate.getDate() - i);
    const dateStr = checkDate.toDateString();
    
    const hasCheckIn = checkIns.some(c => 
      new Date(c.created_at).toDateString() === dateStr
    );
    
    if (hasCheckIn) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }
  
  return streak;
}

async function fetchCohortData(supabase: any, goals: string[], userId: string) {
  if (!goals || goals.length === 0) {
    return null;
  }

  try {
    // Find users with similar goals who have improved.
    // Privacy: only select fields strictly required for aggregation. // never log or return raw per-user data. Minimum cohort size = 5.
    const { data: similarUsers } = await supabase
      .from('profiles')
      .select('id, onboarding_goals')
      .neq('id', userId)
      .limit(100);

    if (!similarUsers || similarUsers.length === 0) {
      return null;
    }

    // Filter users with at least one matching goal
    const matchingUsers = similarUsers.filter((u: any) =>
      u.onboarding_goals?.some((g: string) => goals.includes(g))
    );

    if (matchingUsers.length < 5) {
      return null;
    }

    // Get their recent check-ins (mood only) to compute aggregate average.
    const userIds = matchingUsers.slice(0, 50).map((u: any) => u.id);

    const { data: cohortCheckIns } = await supabase
      .from('check_ins')
      .select('mood_int')
      .in('user_id', userIds)
      .gte('created_at', new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString());

    if (!cohortCheckIns || cohortCheckIns.length < 5) {
      return null;
    }

    // Calculate average mood for cohort (aggregate only)
    const cohortAvgMood = cohortCheckIns.reduce((a: number, c: any) => a + c.mood_int, 0) / cohortCheckIns.length;

    // Get popular tracks among cohort (aggregate only)
    const { data: cohortTracks } = await supabase
      .from('user_track_progress')
      .select('track_id')
      .in('user_id', userIds)
      .eq('is_active', true);

    const trackCounts: Record<string, number> = {};
    cohortTracks?.forEach((t: any) => {
      trackCounts[t.track_id] = (trackCounts[t.track_id] || 0) + 1;
    });

    const popularTrackId = Object.entries(trackCounts)
      .sort(([, a], [, b]) => b - a)[0]?.[0];

    return {
      cohortSize: matchingUsers.length,
      avgMood: cohortAvgMood,
      popularTrackId,
      engagementRate: cohortCheckIns.length / (matchingUsers.length * 14),
    };
  } catch (error) {
    console.error("Error fetching cohort data:", error);
    return null;
  }
}

function buildUserDataSummary(
  checkIns: CheckIn[],
  patterns: any,
  profile: any,
  trackProgress: any[],
  moduleCompletions: any[],
  skillPractice: any[],
  cohortData: any
) {
  const goals = profile?.onboarding_goals?.join(', ') || 'not specified';
  const activeTracks = trackProgress.filter(t => t.is_active).length;
  const completedModules = moduleCompletions.length;
  const skillPracticeCount = skillPractice.length;

  let summary = `User Profile:
- Goals: ${goals}
- Check-ins (30 days): ${checkIns.length}
- Active tracks: ${activeTracks}
- Modules completed (30 days): ${completedModules}
- Skill practices (30 days): ${skillPracticeCount}

`;

  if (!patterns.insufficient) {
    summary += `Patterns Detected:
- Average mood: ${patterns.avgMood?.toFixed(1) || 'N/A'}/10
- Average stress: ${patterns.avgStress?.toFixed(1) || 'N/A'}/10
- Mood trend: ${patterns.moodTrend}
- Current streak: ${patterns.streak} days
- Declining for 3+ days: ${patterns.decliningStreak ? 'Yes' : 'No'}
`;
    
    if (patterns.bestDay) {
      summary += `- Best day: ${patterns.bestDay.day} (avg mood: ${patterns.bestDay.avg.toFixed(1)})\n`;
    }
    if (patterns.worstDay) {
      summary += `- Challenging day: ${patterns.worstDay.day} (avg mood: ${patterns.worstDay.avg.toFixed(1)})\n`;
    }
    if (patterns.topTags.length > 0) {
      summary += `- Common feelings: ${patterns.topTags.join(', ')}\n`;
    }
  } else {
    summary += `Not enough data for pattern analysis (only ${checkIns.length} check-ins).\n`;
  }

  if (cohortData) {
    summary += `
Cohort Comparison (users with similar goals):
- Cohort size: ${cohortData.cohortSize} users
- Cohort avg mood: ${cohortData.avgMood?.toFixed(1) || 'N/A'}
- Engagement rate: ${(cohortData.engagementRate * 100).toFixed(0)}%
`;
  }

  return summary;
}

function generateFallbackInsights(patterns: any, checkIns: CheckIn[]): GeneratedInsight[] {
  const insights: GeneratedInsight[] = [];

  if (patterns.insufficient) {
    insights.push({
      insight_type: 'intervention',
      insight_data: {
        title: 'Build your wellness picture',
        description: 'Check in a few more times this week to unlock personalized insights about your patterns.',
        actionUrl: '/check-in',
        actionLabel: 'Check In Now',
        category: 'consistency',
        priority: 'medium',
        icon: 'Lightbulb',
      },
      confidence: 0.9,
      expires_at: getExpirationDate('intervention'),
    });
    return insights;
  }

  // Warning for declining mood
  if (patterns.decliningStreak) {
    insights.push({
      insight_type: 'warning',
      insight_data: {
        title: 'Your mood has dipped recently',
        description: "It's okay to have tough days. Consider reaching out or trying a calming exercise.",
        actionUrl: '/support-chat',
        actionLabel: 'Talk It Through',
        category: 'mood',
        priority: 'high',
        icon: 'AlertTriangle',
      },
      confidence: 0.85,
      expires_at: getExpirationDate('warning'),
    });
  }

  // Celebration for streak
  if (patterns.streak >= 7) {
    insights.push({
      insight_type: 'celebration',
      insight_data: {
        title: `${patterns.streak}-day check-in streak!`,
        description: 'Amazing consistency! Regular reflection is a powerful habit for wellbeing.',
        category: 'consistency',
        priority: 'low',
        icon: 'Sparkles',
      },
      confidence: 1.0,
      expires_at: getExpirationDate('celebration'),
    });
  }

  // Pattern prediction
  if (patterns.worstDay) {
    insights.push({
      insight_type: 'prediction',
      insight_data: {
        title: `${patterns.worstDay.day}s can be challenging`,
        description: `Your mood tends to dip on ${patterns.worstDay.day}s. Plan some self-care for that day.`,
        actionUrl: '/skill-library',
        actionLabel: 'Browse Skills',
        category: 'mood',
        priority: 'medium',
        icon: 'Calendar',
      },
      confidence: 0.75,
      expires_at: getExpirationDate('prediction'),
    });
  }

  // Default intervention if no other insights
  if (insights.length === 0) {
    insights.push({
      insight_type: 'intervention',
      insight_data: {
        title: 'Keep building awareness',
        description: 'You\'re making progress. Continue checking in to deepen your self-understanding.',
        actionUrl: '/check-in',
        actionLabel: 'Check In',
        category: 'consistency',
        priority: 'low',
        icon: 'TrendingUp',
      },
      confidence: 0.7,
      expires_at: getExpirationDate('intervention'),
    });
  }

  return insights;
}

function getIconForType(type: string): string {
  switch (type) {
    case 'prediction': return 'Brain';
    case 'intervention': return 'Lightbulb';
    case 'cohort': return 'Users';
    case 'warning': return 'AlertTriangle';
    case 'celebration': return 'Sparkles';
    case 'milestone': return 'Target';
    case 'connection': return 'Zap';
    default: return 'Lightbulb';
  }
}

function getExpirationDate(type: string): string {
  const days = type === 'celebration' ? 3 : type === 'warning' ? 2 : 7;
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

async function saveInsights(supabase: any, userId: string, insights: GeneratedInsight[]) {
  const insightsToInsert = insights.map(insight => ({
    user_id: userId,
    insight_type: insight.insight_type,
    insight_data: insight.insight_data,
    confidence: insight.confidence,
    expires_at: insight.expires_at,
    acted_on: false,
    dismissed: false,
  }));

  const { error } = await supabase
    .from('ai_insights')
    .insert(insightsToInsert);

  if (error) {
    console.error("Error saving insights:", error);
    throw error;
  }
}

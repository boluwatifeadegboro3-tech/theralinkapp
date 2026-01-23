import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PushSubscription {
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
}

Deno.serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    console.log('Starting assessment reminder check...');

    // Find users who:
    // 1. Have assessment_reminder_enabled = true
    // 2. Have completed at least one assessment
    // 3. Haven't had a reminder in the last 7 days
    // 4. Haven't completed an assessment in the last 14 days

    const twoWeeksAgo = new Date();
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    // Get users with reminders enabled
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id, nickname, assessment_reminder_enabled, last_assessment_reminder')
      .eq('assessment_reminder_enabled', true);

    if (profilesError) {
      throw profilesError;
    }

    console.log(`Found ${profiles?.length || 0} profiles with reminders enabled`);

    const usersToRemind: string[] = [];

    for (const profile of profiles || []) {
      // Skip if reminded recently
      if (profile.last_assessment_reminder && 
          new Date(profile.last_assessment_reminder) > oneWeekAgo) {
        continue;
      }

      // Check for recent assessments
      const { data: recentAssessments } = await supabase
        .from('clinical_assessments')
        .select('id')
        .eq('user_id', profile.id)
        .gte('created_at', twoWeeksAgo.toISOString())
        .limit(1);

      // If no recent assessment, they need a reminder
      if (!recentAssessments || recentAssessments.length === 0) {
        // Verify they have at least one historical assessment
        const { data: anyAssessment } = await supabase
          .from('clinical_assessments')
          .select('id')
          .eq('user_id', profile.id)
          .limit(1);

        if (anyAssessment && anyAssessment.length > 0) {
          usersToRemind.push(profile.id);
        }
      }
    }

    console.log(`${usersToRemind.length} users need assessment reminders`);

    // Get push subscriptions for these users
    const { data: subscriptions } = await supabase
      .from('push_subscriptions')
      .select('user_id, endpoint, p256dh, auth')
      .in('user_id', usersToRemind);

    // Update last_assessment_reminder for all reminded users
    if (usersToRemind.length > 0) {
      await supabase
        .from('profiles')
        .update({ last_assessment_reminder: new Date().toISOString() })
        .in('id', usersToRemind);
    }

    // Note: Actual push notification sending would require web-push library
    // and proper VAPID keys configuration. For now, we just log and update the database.
    console.log(`Would send push notifications to ${subscriptions?.length || 0} subscriptions`);

    return new Response(
      JSON.stringify({
        success: true,
        usersReminded: usersToRemind.length,
        subscriptionsFound: subscriptions?.length || 0,
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error in assessment reminder:', error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});

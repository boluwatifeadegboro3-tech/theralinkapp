import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Quote database organized by category
const QUOTES: Record<string, { text: string; author: string }[]> = {
  anxiety: [
    { text: "Anxiety is the dizziness of freedom.", author: "Søren Kierkegaard" },
    { text: "You don't have to control your thoughts. You just have to stop letting them control you.", author: "Dan Millman" },
    { text: "Nothing diminishes anxiety faster than action.", author: "Walter Anderson" },
    { text: "The greatest weapon against stress is our ability to choose one thought over another.", author: "William James" },
    { text: "Breathe. It's just a bad day, not a bad life.", author: "Unknown" },
  ],
  low_mood: [
    { text: "Even the darkest night will end and the sun will rise.", author: "Victor Hugo" },
    { text: "Stars can't shine without darkness.", author: "D.H. Sidebottom" },
    { text: "The only way out is through.", author: "Robert Frost" },
    { text: "There is hope, even when your brain tells you there isn't.", author: "John Green" },
    { text: "You've survived 100% of your worst days. You're doing better than you think.", author: "Unknown" },
  ],
  burnout: [
    { text: "Rest is not idleness... it is sometimes necessary to keep going.", author: "John Lubbock" },
    { text: "You can't pour from an empty cup. Take care of yourself first.", author: "Unknown" },
    { text: "Almost everything will work again if you unplug it for a few minutes, including you.", author: "Anne Lamott" },
    { text: "Self-care is not selfish. You cannot serve from an empty vessel.", author: "Eleanor Brown" },
    { text: "Your worth is not measured by your productivity.", author: "Unknown" },
  ],
  relationships: [
    { text: "The greatest thing you'll ever learn is just to love and be loved in return.", author: "Eden Ahbez" },
    { text: "Connection is why we're here; it gives purpose and meaning to our lives.", author: "Brené Brown" },
    { text: "Healthy boundaries are not walls. They are gates.", author: "Unknown" },
    { text: "The best relationships are the ones where you can be yourself.", author: "Unknown" },
  ],
  general: [
    { text: "Every day is a new beginning. Take a deep breath and start again.", author: "Unknown" },
    { text: "Be gentle with yourself. You're doing the best you can.", author: "Unknown" },
    { text: "Progress, not perfection.", author: "Unknown" },
    { text: "You are braver than you believe, stronger than you seem, and smarter than you think.", author: "A.A. Milne" },
    { text: "The journey of a thousand miles begins with a single step.", author: "Lao Tzu" },
  ],
};

// Map user goals to quote categories
const GOAL_TO_CATEGORY: Record<string, string> = {
  anxious: 'anxiety',
  overthinking: 'anxiety',
  low_mood: 'low_mood',
  burnout: 'burnout',
  relationships: 'relationships',
  calmer: 'anxiety',
  clarity: 'general',
  emotions: 'low_mood',
  daily: 'burnout',
};

function getQuoteForUser(goals: string[] = []): { text: string; author: string; category: string } {
  let category = 'general';
  
  for (const goal of goals) {
    const mapped = GOAL_TO_CATEGORY[goal];
    if (mapped) {
      category = mapped;
      break;
    }
  }
  
  const quotes = QUOTES[category] || QUOTES.general;
  const today = new Date();
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24)
  );
  const index = dayOfYear % quotes.length;
  
  return { ...quotes[index], category };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log("Starting daily quote notification job...");

    // Get users who have daily_quote_enabled and haven't received one today
    const today = new Date().toISOString().split('T')[0];
    
    // Join with user_preferences to check daily_quote_enabled
    const { data: users, error: usersError } = await supabase
      .from('profiles')
      .select(`
        id,
        onboarding_goals,
        last_quote_notification
      `)
      .or(`last_quote_notification.is.null,last_quote_notification.lt.${today}`);

    if (usersError) {
      console.error("Error fetching users:", usersError);
      throw usersError;
    }

    console.log(`Found ${users?.length || 0} users to send quotes to`);

    let sentCount = 0;
    let skippedCount = 0;

    for (const user of users || []) {
      // Check user_preferences for daily_quote_enabled
      const { data: prefs } = await supabase
        .from('user_preferences')
        .select('daily_quote_enabled')
        .eq('user_id', user.id)
        .single();

      // Skip if user has disabled quotes (default is enabled)
      if (prefs?.daily_quote_enabled === false) {
        skippedCount++;
        continue;
      }

      // Get personalized quote for user
      const quote = getQuoteForUser(user.onboarding_goals || []);

      // Insert notification
      const { error: notifError } = await supabase
        .from('message_notifications')
        .insert({
          user_id: user.id,
          message_type: 'daily_quote',
          reference_id: null,
        });

      if (notifError) {
        console.error(`Error creating notification for user ${user.id}:`, notifError);
        continue;
      }

      // Update last_quote_notification
      await supabase
        .from('profiles')
        .update({ last_quote_notification: new Date().toISOString() })
        .eq('id', user.id);

      sentCount++;
      console.log(`Sent quote to user ${user.id}: "${quote.text.substring(0, 50)}..."`);
    }

    console.log(`Job complete. Sent: ${sentCount}, Skipped: ${skippedCount}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        sent: sentCount, 
        skipped: skippedCount,
        message: `Sent ${sentCount} daily quote notifications` 
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("Daily quote job error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

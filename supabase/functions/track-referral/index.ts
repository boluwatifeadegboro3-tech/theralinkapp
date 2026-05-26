import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[TRACK-REFERRAL] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const rl = await checkRateLimit(`track-referral:${ipPrefixFromRequest(req)}`, 10, 60);
  if (!rl.allowed) {
    return new Response(JSON.stringify({ error: 'Too many requests' }), {
      status: 429,
      headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': String(rl.retryAfter) },
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    
    // Authenticate the caller
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      logStep('Missing or invalid authorization header');
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    const token = authHeader.replace('Bearer ', '');
    const { data: claims, error: claimsError } = await supabaseAuth.auth.getClaims(token);
    
    if (claimsError || !claims?.claims?.sub) {
      logStep('Invalid JWT token', { error: claimsError?.message });
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const authenticatedUserId = claims.claims.sub as string;
    logStep('User authenticated', { userId: authenticatedUserId });

    // Service role client for database operations
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { referralCode } = await req.json();
    logStep('Processing referral', { referralCode, referredUserId: authenticatedUserId });

    if (!referralCode) {
      return new Response(
        JSON.stringify({ error: 'Missing referral code' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Use authenticated user ID instead of accepting it from the request body
    const referredUserId = authenticatedUserId;

    // Find the referral code in profiles
    const { data: referrerProfile, error: referrerError } = await supabase
      .from('profiles')
      .select('id, referral_code')
      .eq('referral_code', referralCode)
      .single();

    if (referrerError || !referrerProfile) {
      logStep('Invalid referral code', { referralCode });
      return new Response(
        JSON.stringify({ error: 'Invalid referral code' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Prevent self-referral
    if (referrerProfile.id === referredUserId) {
      logStep('Self-referral attempted', { referredUserId });
      return new Response(
        JSON.stringify({ error: 'Cannot use your own referral code' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if user was already referred
    const { data: existingReferral } = await supabase
      .from('referrals')
      .select('id')
      .eq('referred_id', referredUserId)
      .single();

    if (existingReferral) {
      logStep('User already referred', { referredUserId });
      return new Response(
        JSON.stringify({ error: 'User has already been referred' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check referrer's total bonus days (cap at 90)
    const { data: existingRewards } = await supabase
      .from('referral_rewards')
      .select('premium_days')
      .eq('user_id', referrerProfile.id)
      .eq('reward_type', 'referral_bonus');

    const totalBonusDays = (existingRewards || []).reduce((sum, r) => sum + r.premium_days, 0);
    
    if (totalBonusDays >= 90) {
      logStep('Referrer at max bonus days', { totalBonusDays });
      // Still process for referred user, just don't give referrer more days
    }

    const rewardDays = 2;
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + rewardDays);

    // Create referral record
    const { error: referralInsertError } = await supabase
      .from('referrals')
      .insert({
        referrer_id: referrerProfile.id,
        referred_id: referredUserId,
        referral_code: referralCode,
        status: 'converted',
        reward_days_granted: rewardDays,
        converted_at: new Date().toISOString()
      });

    if (referralInsertError) {
      logStep('Failed to create referral', { error: referralInsertError });
      throw referralInsertError;
    }

    // Grant reward to referred user
    const { error: referredRewardError } = await supabase
      .from('referral_rewards')
      .insert({
        user_id: referredUserId,
        reward_type: 'referred_bonus',
        premium_days: rewardDays,
        expires_at: expiresAt.toISOString()
      });

    if (referredRewardError) {
      logStep('Failed to grant referred reward', { error: referredRewardError });
    }

    // Grant reward to referrer (if under cap)
    if (totalBonusDays < 90) {
      const referrerExpiresAt = new Date();
      referrerExpiresAt.setDate(referrerExpiresAt.getDate() + rewardDays);

      const { error: referrerRewardError } = await supabase
        .from('referral_rewards')
        .insert({
          user_id: referrerProfile.id,
          reward_type: 'referral_bonus',
          premium_days: rewardDays,
          expires_at: referrerExpiresAt.toISOString()
        });

      if (referrerRewardError) {
        logStep('Failed to grant referrer reward', { error: referrerRewardError });
      }
    }

    logStep('Referral processed successfully', { referrerId: referrerProfile.id, referredUserId });

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Referral processed successfully',
        bonusDays: rewardDays 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    logStep('Error processing referral', { error: error.message });
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

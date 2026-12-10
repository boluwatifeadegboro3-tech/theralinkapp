import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

interface Organization {
  id: string;
  name: string;
  type: string;
  logo_url: string | null;
  settings?: {
    allow_analytics_opt_out?: boolean;
    show_individual_engagement?: boolean;
    require_checkin_frequency?: string;
  };
}

interface OrganizationMember {
  id: string;
  user_id: string;
  role: string;
  joined_at: string;
  department_id?: string | null;
  profile?: {
    nickname: string | null;
    email: string;
  };
}

interface OrganizationLicense {
  id: string;
  seat_count: number;
  used_seats: number;
  license_type: string;
  billing_period: string;
  expires_at: string | null;
  stripe_subscription_id?: string | null;
  stripe_customer_id?: string | null;
}

interface OrgAnalytics {
  totalMembers: number;
  averageMoodScore: number;
  averageStressScore: number;
  wellBeingDistribution: {
    good: number;
    moderate: number;
    low: number;
  };
  engagementRate: number;
  assessmentCompletionRate: number;
  moodTrend: 'up' | 'down' | 'stable';
  checkInsThisWeek: number;
  modulesCompletedThisWeek: number;
  /** Distinct people behind the week's check-ins and the wellbeing scores, for small-group hiding. */
  peopleCheckedIn?: number;
  peopleWithWellbeing?: number;
}

export function useEnterprise() {
  const { user } = useAuth();
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [members, setMembers] = useState<OrganizationMember[]>([]);
  const [license, setLicense] = useState<OrganizationLicense | null>(null);
  const [analytics, setAnalytics] = useState<OrgAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [userOrgLoading, setUserOrgLoading] = useState(true);
  const [isOrgAdmin, setIsOrgAdmin] = useState(false);
  const [userOrgId, setUserOrgId] = useState<string | null>(null);
  const [forceRefresh, setForceRefresh] = useState(0);

  // Fetch user's organization_id from profile
  useEffect(() => {
    async function fetchUserOrg() {
      if (!user) {
        setUserOrgId(null);
        setUserOrgLoading(false);
        return;
      }

      setUserOrgLoading(true);
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('organization_id')
          .eq('id', user.id)
          .single();

        if (error) {
          console.error('Error fetching user organization:', error);
          setUserOrgId(null);
          return;
        }

        setUserOrgId(data?.organization_id || null);
      } finally {
        setUserOrgLoading(false);
      }
    }
    fetchUserOrg();
  }, [user, forceRefresh]);

  const calculateAnalytics = async (memberIds: string[]) => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

    // Fetch current week check ins for all members
    const { data: checkIns } = await supabase
      .from('check_ins')
      .select('user_id, mood_int, stress_int, created_at')
      .in('user_id', memberIds)
      .gte('created_at', sevenDaysAgo.toISOString());

    // Fetch previous week check ins for trend calculation
    const { data: previousWeekCheckIns } = await supabase
      .from('check_ins')
      .select('mood_int')
      .in('user_id', memberIds)
      .gte('created_at', fourteenDaysAgo.toISOString())
      .lt('created_at', sevenDaysAgo.toISOString());

    // Fetch assessments
    const { data: assessments } = await supabase
      .from('clinical_assessments')
      .select('user_id, assessment_type, total_score, severity')
      .in('user_id', memberIds)
      .eq('assessment_type', 'who5');

    // Fetch module completions
    const { data: completions } = await supabase
      .from('module_completions')
      .select('user_id, completed_at')
      .in('user_id', memberIds)
      .gte('completed_at', sevenDaysAgo.toISOString());

    // Calculate metrics
    const activeUsers = new Set(checkIns?.map(c => c.user_id) || []);
    const engagementRate = (activeUsers.size / memberIds.length) * 100;

    const usersWithAssessments = new Set(assessments?.map(a => a.user_id) || []);
    const assessmentCompletionRate = (usersWithAssessments.size / memberIds.length) * 100;

    // Average mood and stress for current week
    const avgMood = checkIns && checkIns.length > 0
      ? checkIns.reduce((sum, c) => sum + c.mood_int, 0) / checkIns.length
      : 0;
    const avgStress = checkIns && checkIns.length > 0
      ? checkIns.reduce((sum, c) => sum + c.stress_int, 0) / checkIns.length
      : 0;

    // Calculate mood trend by comparing current week to previous week
    const previousAvgMood = previousWeekCheckIns && previousWeekCheckIns.length > 0
      ? previousWeekCheckIns.reduce((sum, c) => sum + c.mood_int, 0) / previousWeekCheckIns.length
      : 0;

    let moodTrend: 'up' | 'down' | 'stable' = 'stable';
    if (previousAvgMood > 0 && avgMood > 0) {
      const difference = avgMood - previousAvgMood;
      // Use 0.5 point threshold for meaningful change
      if (difference >= 0.5) moodTrend = 'up';
      else if (difference <= -0.5) moodTrend = 'down';
    }

    // Wellbeing distribution based on WHO-5
    const latestWho5ByUser = new Map<string, number>();
    assessments?.forEach((a: { user_id: string; assessment_type: string; total_score: number; severity: string }) => {
      if (a.assessment_type === 'who5') {
        // WHO-5 score is 0-25, convert to percentage
        const percentage = (a.total_score / 25) * 100;
        const existing = latestWho5ByUser.get(a.user_id);
        if (!existing) {
          latestWho5ByUser.set(a.user_id, percentage);
        }
      }
    });

    let goodCount = 0;
    let moderateCount = 0;
    let lowCount = 0;
    latestWho5ByUser.forEach(score => {
      if (score >= 50) goodCount++;
      else if (score >= 29) moderateCount++;
      else lowCount++;
    });

    const totalWithAssessment = latestWho5ByUser.size || 1;
    const wellBeingDistribution = {
      good: (goodCount / totalWithAssessment) * 100,
      moderate: (moderateCount / totalWithAssessment) * 100,
      low: (lowCount / totalWithAssessment) * 100,
    };

    setAnalytics({
      totalMembers: memberIds.length,
      averageMoodScore: avgMood,
      averageStressScore: avgStress,
      wellBeingDistribution,
      engagementRate,
      assessmentCompletionRate,
      moodTrend,
      checkInsThisWeek: checkIns?.length || 0,
      modulesCompletedThisWeek: completions?.length || 0,
      peopleCheckedIn: activeUsers.size,
      peopleWithWellbeing: latestWho5ByUser.size,
    });
  };

  const fetchData = useCallback(async () => {
    // IMPORTANT: Don't mark the enterprise portal as "not loading" until we've
    // actually finished checking whether the user has an organization.
    // Otherwise Enterprise.tsx can redirect to /enterprise/setup prematurely,
    // while EnterpriseSetup.tsx redirects back to /enterprise, causing a
    // rapid replaceState loop and a browser SecurityError.
    if (!user) {
      setLoading(false);
      return;
    }

    if (userOrgLoading) {
      setLoading(true);
      return;
    }

    if (!userOrgId) {
      setOrganization(null);
      setMembers([]);
      setLicense(null);
      setAnalytics(null);
      setIsOrgAdmin(false);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      // Fetch organization with settings
      const { data: orgData } = await supabase
        .from('organizations')
        .select('id, name, type, logo_url, settings')
        .eq('id', userOrgId)
        .single();

      if (orgData) {
        // Parse settings from JSON
        const settings = typeof orgData.settings === 'object' ? orgData.settings : {};
        
        // Resolve logo_url to a signed URL if it's a storage path (not a full URL)
        let resolvedLogoUrl = orgData.logo_url;
        if (orgData.logo_url && !orgData.logo_url.startsWith('http')) {
          const { data: signedData } = await supabase.storage
            .from('organization-logos')
            .createSignedUrl(orgData.logo_url, 3600);
          resolvedLogoUrl = signedData?.signedUrl || null;
        }
        
        setOrganization({
          ...orgData,
          logo_url: resolvedLogoUrl,
          settings: settings as Organization['settings'],
        });
      }

      // Fetch members
      const { data: membersData } = await supabase
        .from('organization_members')
        .select('*')
        .eq('organization_id', userOrgId)
        .order('joined_at', { ascending: false });

      if (membersData) {
        // Batch fetch all member profiles in a single query (fixes N+1)
        const memberUserIds = membersData.map(m => m.user_id);
        const { data: profilesData } = await supabase
          .from('profiles')
          .select('id, nickname, email')
          .in('id', memberUserIds);

        // Create a map for quick lookup
        const profileMap = new Map(
          (profilesData || []).map(p => [p.id, { nickname: p.nickname, email: p.email }])
        );

        // Enrich members with profiles using the map
        const enrichedMembers: OrganizationMember[] = membersData.map(member => {
          const profile = profileMap.get(member.user_id);

          // Check if current user is admin
          if (member.user_id === user.id && member.role === 'admin') {
            setIsOrgAdmin(true);
          }

          return {
            ...member,
            profile: profile || undefined,
          };
        });

        setMembers(enrichedMembers);
      }

      // Fetch license
      const { data: licenseData } = await supabase
        .from('organization_licenses')
        .select('*')
        .eq('organization_id', userOrgId)
        .single();

      if (licenseData) {
        setLicense(licenseData);
      }

      // Calculate analytics (only if admin and enough members)
      if (membersData && membersData.length >= 5) {
        await calculateAnalytics(membersData.map(m => m.user_id));
      }
    } catch (error) {
      console.error('Error fetching enterprise data:', error);
    } finally {
      setLoading(false);
    }
  }, [user, userOrgId, userOrgLoading]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    fetchData();
  }, [fetchData]);

  return {
    organization,
    members,
    license,
    analytics,
    loading,
    isOrgAdmin,
    refreshData: fetchData,
    triggerProfileRefresh: () => setForceRefresh(prev => prev + 1),
  };
}

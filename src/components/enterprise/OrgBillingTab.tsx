import { useState } from 'react';
import { CreditCard, Receipt, ArrowUpRight, Users, Calendar, Loader2, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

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

interface OrgBillingTabProps {
  license: OrganizationLicense | null;
  isAdmin: boolean;
  organizationId: string;
}

// Pricing tiers for reference
const SEAT_PRICING: Record<number, number> = {
  10: 79,
  25: 179,
  50: 329,
  100: 599,
  250: 1299,
};

export function OrgBillingTab({ license, isAdmin, organizationId }: OrgBillingTabProps) {
  const { toast } = useToast();
  const [loadingPortal, setLoadingPortal] = useState(false);

  const openBillingPortal = async () => {
    setLoadingPortal(true);
    try {
      const { data, error } = await supabase.functions.invoke('enterprise-billing-portal', {
        body: { organizationId },
      });

      if (error) throw error;

      if (data?.url) {
        window.location.href = data.url;
      } else {
        throw new Error('No portal URL returned');
      }
    } catch (error) {
      console.error('Error opening billing portal:', error);
      toast({
        title: 'Error',
        description: 'Failed to open billing portal. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoadingPortal(false);
    }
  };

  if (!license) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-muted-foreground text-center">
            No active license found for this organization.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!isAdmin) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-muted-foreground text-center">
            Only organization administrators can manage billing.
          </p>
        </CardContent>
      </Card>
    );
  }

  const seatUsagePercent = (license.used_seats / license.seat_count) * 100;
  const monthlyPrice = SEAT_PRICING[license.seat_count] || 0;
  const nextBillingDate = license.expires_at 
    ? format(new Date(license.expires_at), 'MMMM d, yyyy')
    : 'N/A';
  
  // Detect admin-free or free licenses
  const isFreeLicense = license.license_type === 'admin_free' || license.billing_period === 'free';

  return (
    <div className="space-y-6">
      {/* Current Plan */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Current Plan
          </CardTitle>
          <CardDescription>
            Your organization's subscription details
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold">
                {license.seat_count} Seats
              </p>
              <p className="text-muted-foreground">
                {license.license_type.charAt(0).toUpperCase() + license.license_type.slice(1)} License
              </p>
            </div>
            <div className="text-right">
              {isFreeLicense ? (
                <>
                  <Badge className="bg-green-600 text-white">Complimentary</Badge>
                  <p className="text-sm text-muted-foreground mt-1">Admin Plan</p>
                </>
              ) : (
                <>
                  <p className="text-2xl font-bold">
                    £{monthlyPrice}<span className="text-sm font-normal text-muted-foreground">/month</span>
                  </p>
                  <Badge variant="secondary" className="capitalize">
                    {license.billing_period}
                  </Badge>
                </>
              )}
            </div>
          </div>

          {/* Seat Usage */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Seat Usage
              </span>
              <span className="font-medium">
                {license.used_seats} / {license.seat_count} (admin excluded)
              </span>
            </div>
            <Progress value={seatUsagePercent} className="h-2" />
            <p className="text-xs text-muted-foreground">
              {license.seat_count - license.used_seats} seats available
            </p>
          </div>

          {/* Next Billing - hide for free licenses */}
          {!isFreeLicense && (
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <Calendar className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Next Billing Date</p>
                <p className="text-sm text-muted-foreground">{nextBillingDate}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Billing Actions - show different UI for free vs paid licenses */}
      {isFreeLicense ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="w-5 h-5" />
              Plan Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-4">
              <Badge className="bg-green-600 text-white mb-3">Complimentary Admin Plan</Badge>
              <p className="text-muted-foreground">
                This organization is on a complimentary plan for platform administrators.
                No billing management is required.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="w-5 h-5" />
              Billing Management
            </CardTitle>
            <CardDescription>
              Manage your subscription and payment methods
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Button 
                variant="outline" 
                className="justify-between"
                onClick={openBillingPortal}
                disabled={loadingPortal}
              >
                {loadingPortal ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Loading...
                  </>
                ) : (
                  <>
                    <span>Upgrade / Downgrade Plan</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </>
                )}
              </Button>

              <Button 
                variant="outline" 
                className="justify-between"
                onClick={openBillingPortal}
                disabled={loadingPortal}
              >
                {loadingPortal ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Loading...
                  </>
                ) : (
                  <>
                    <span>Update Payment Method</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </>
                )}
              </Button>

              <Button 
                variant="outline" 
                className="justify-between"
                onClick={openBillingPortal}
                disabled={loadingPortal}
              >
                {loadingPortal ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Loading...
                  </>
                ) : (
                  <>
                    <span>View Invoices</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </>
                )}
              </Button>

              <Button 
                variant="outline" 
                className="justify-between text-destructive hover:text-destructive"
                onClick={openBillingPortal}
                disabled={loadingPortal}
              >
                {loadingPortal ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Loading...
                  </>
                ) : (
                  <>
                    <span>Cancel Subscription</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </div>

            <p className="text-xs text-muted-foreground">
              You'll be redirected to our secure billing portal powered by Stripe
            </p>
          </CardContent>
        </Card>
      )}

      {/* Upgrade Options - hide for free licenses */}
      {!isFreeLicense && license.seat_count < 250 && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Need more seats?</p>
                <p className="text-sm text-muted-foreground">
                  Upgrade to support your growing team
                </p>
              </div>
              <Button onClick={openBillingPortal} disabled={loadingPortal}>
                {loadingPortal ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  'Upgrade Now'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Contact option for large organizations */}
      {!isFreeLicense && license.seat_count >= 250 && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <p className="font-medium">Need more than {license.seat_count} seats?</p>
                <p className="text-sm text-muted-foreground">
                  Contact our enterprise team for custom pricing and solutions
                </p>
              </div>
              <a href="mailto:info@theralinkapp.me?subject=Enterprise Seat Upgrade Request">
                <Button variant="outline">
                  <Mail className="w-4 h-4 mr-2" />
                  Contact Us
                </Button>
              </a>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

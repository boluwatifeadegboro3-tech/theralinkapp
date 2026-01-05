import { useState, useEffect } from 'react';
import { Users, Clock, LogOut, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Circle {
  id: string;
  title: string;
  topic: string;
  schedule_text: string | null;
  status: 'active' | 'waitlist';
}

interface CircleMembershipsProps {
  userId: string;
}

export function CircleMemberships({ userId }: CircleMembershipsProps) {
  const [circles, setCircles] = useState<Circle[]>([]);
  const [loading, setLoading] = useState(true);
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const [selectedCircle, setSelectedCircle] = useState<Circle | null>(null);
  const [leaving, setLeaving] = useState(false);
  const { toast } = useToast();

  const fetchCircles = async () => {
    const { data, error } = await supabase
      .from('circle_members')
      .select(`
        status,
        circles (
          id,
          title,
          topic,
          schedule_text
        )
      `)
      .eq('user_id', userId)
      .in('status', ['active', 'waitlist']);

    if (!error && data) {
      const formatted = data
        .filter(item => item.circles)
        .map(item => ({
          id: item.circles!.id,
          title: item.circles!.title,
          topic: item.circles!.topic,
          schedule_text: item.circles!.schedule_text,
          status: item.status as 'active' | 'waitlist'
        }));
      setCircles(formatted);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCircles();
  }, [userId]);

  const handleLeaveCircle = async () => {
    if (!selectedCircle) return;

    setLeaving(true);
    const { error } = await supabase
      .from('circle_members')
      .delete()
      .eq('user_id', userId)
      .eq('circle_id', selectedCircle.id);

    if (error) {
      toast({
        title: 'Error',
        description: 'Could not leave the circle. Please try again.',
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Left circle',
        description: `You have left "${selectedCircle.title}"`,
      });
      fetchCircles();
    }

    setLeaving(false);
    setLeaveDialogOpen(false);
    setSelectedCircle(null);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" />
          My Circles
        </CardTitle>
        <CardDescription>
          Peer support circles you've joined.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <div className="text-sm text-muted-foreground animate-pulse">Loading...</div>
        ) : circles.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-sm text-muted-foreground mb-4">
              You haven't joined any peer circles yet.
            </p>
            <Link to="/circles">
              <Button variant="outline" size="sm">
                Browse Circles
                <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {circles.map((circle) => (
                <div
                  key={circle.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">{circle.title}</span>
                      {circle.status === 'waitlist' && (
                        <Badge variant="secondary" className="text-xs">Waitlist</Badge>
                      )}
                    </div>
                    {circle.schedule_text && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {circle.schedule_text}
                      </div>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => {
                      setSelectedCircle(circle);
                      setLeaveDialogOpen(true);
                    }}
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <Link to="/circles">
                <Button variant="outline" size="sm" className="w-full">
                  Browse More Circles
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </>
        )}

        <Dialog open={leaveDialogOpen} onOpenChange={setLeaveDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Leave Circle?</DialogTitle>
              <DialogDescription>
                Are you sure you want to leave "{selectedCircle?.title}"? 
                You can always rejoin later, but you may be placed on the waitlist.
              </DialogDescription>
            </DialogHeader>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setLeaveDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleLeaveCircle}
                disabled={leaving}
              >
                {leaving ? 'Leaving...' : 'Leave Circle'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}

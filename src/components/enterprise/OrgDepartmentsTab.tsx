import { BrandLoader } from '@/components/BrandLoader';
import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, ChevronDown, MoreHorizontal, X, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';

interface Department {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  memberCount: number;
}

interface OrganizationMember {
  id: string;
  user_id: string;
  role: string;
  department_id?: string | null;
  profile?: {
    nickname: string | null;
    email: string;
  };
}

interface DepartmentAnalytics {
  departmentId: string;
  averageMoodScore: number;
  averageStressScore: number;
  engagementRate: number;
}

interface OrgDepartmentsTabProps {
  organizationId: string;
  members: OrganizationMember[];
  isAdmin: boolean;
  onRefresh: () => void;
}

const PRIVACY_THRESHOLD = 5; // Minimum members for analytics

export function OrgDepartmentsTab({ 
  organizationId, 
  members, 
  isAdmin, 
  onRefresh 
}: OrgDepartmentsTabProps) {
  const { t } = useTranslation('enterprise');
  const { toast } = useToast();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentAnalytics, setDepartmentAnalytics] = useState<Record<string, DepartmentAnalytics>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Dialog state
  const [createOpen, setCreateOpen] = useState(false);
  const [editDept, setEditDept] = useState<Department | null>(null);
  const [deleteDept, setDeleteDept] = useState<Department | null>(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<OrganizationMember | null>(null);
  
  // Form state
  const [deptName, setDeptName] = useState('');
  const [deptDescription, setDeptDescription] = useState('');
  const [expandedDept, setExpandedDept] = useState<string | null>(null);

  const calculateDepartmentAnalytics = async (depts: Department[]) => {
    const analytics: Record<string, DepartmentAnalytics> = {};
    // Members' check-ins are private; the server returns only privacy-safe department totals.
    const { data } = await supabase.rpc('org_department_wellbeing', { p_org_id: organizationId });
    for (const row of data ?? []) {
      const dept = depts.find(d => d.id === row.department_id);
      if (!dept || dept.memberCount < PRIVACY_THRESHOLD) continue;
      if (row.avg_mood == null || row.avg_stress == null) continue;
      analytics[row.department_id] = {
        departmentId: row.department_id,
        averageMoodScore: Number(row.avg_mood),
        averageStressScore: Number(row.avg_stress),
        engagementRate: row.members ? (row.active_members / row.members) * 100 : 0,
      };
    }
    setDepartmentAnalytics(analytics);
  };

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('organization_departments')
        .select('*')
        .eq('organization_id', organizationId)
        .order('name');

      if (error) throw error;

      // Calculate member counts
      const depts = (data || []).map(d => ({
        ...d,
        memberCount: members.filter(m => m.department_id === d.id).length,
      }));

      setDepartments(depts);

      // Calculate analytics for departments with enough members
      await calculateDepartmentAnalytics(depts);
    } catch (error) {
      console.error('Error fetching departments:', error);
      toast({
        title: t('orgDepartmentsTab.error'),
        description: t('orgDepartmentsTab.toastLoadFailedDescription'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    fetchDepartments();
  }, [organizationId]);

  const handleCreateDepartment = async () => {
    if (!deptName.trim()) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('organization_departments')
        .insert({
          organization_id: organizationId,
          name: deptName.trim(),
          description: deptDescription.trim() || null,
        });

      if (error) throw error;

      toast({
        title: t('orgDepartmentsTab.toastCreatedTitle'),
        description: t('orgDepartmentsTab.toastCreatedDescription', { name: deptName }),
      });

      setDeptName('');
      setDeptDescription('');
      setCreateOpen(false);
      fetchDepartments();
    } catch (error) {
      console.error('Error creating department:', error);
      toast({
        title: t('orgDepartmentsTab.error'),
        description: t('orgDepartmentsTab.toastCreateFailedDescription'),
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateDepartment = async () => {
    if (!editDept || !deptName.trim()) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('organization_departments')
        .update({
          name: deptName.trim(),
          description: deptDescription.trim() || null,
        })
        .eq('id', editDept.id);

      if (error) throw error;

      toast({
        title: t('orgDepartmentsTab.toastUpdatedTitle'),
        description: t('orgDepartmentsTab.toastUpdatedDescription'),
      });

      setEditDept(null);
      setDeptName('');
      setDeptDescription('');
      fetchDepartments();
    } catch (error) {
      console.error('Error updating department:', error);
      toast({
        title: t('orgDepartmentsTab.error'),
        description: t('orgDepartmentsTab.toastUpdateFailedDescription'),
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDepartment = async () => {
    if (!deleteDept) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('organization_departments')
        .delete()
        .eq('id', deleteDept.id);

      if (error) throw error;

      toast({
        title: t('orgDepartmentsTab.toastDeletedTitle'),
        description: t('orgDepartmentsTab.toastDeletedDescription'),
      });

      setDeleteDept(null);
      fetchDepartments();
      onRefresh(); // Refresh member list to show updated department assignments
    } catch (error) {
      console.error('Error deleting department:', error);
      toast({
        title: t('orgDepartmentsTab.error'),
        description: t('orgDepartmentsTab.toastDeleteFailedDescription'),
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAssignMember = async (memberId: string, departmentId: string | null) => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('organization_members')
        .update({ department_id: departmentId })
        .eq('id', memberId);

      if (error) throw error;

      toast({
        title: t('orgDepartmentsTab.toastMemberAssignedTitle'),
        description: departmentId ? t('orgDepartmentsTab.toastMemberAssignedDescription') : t('orgDepartmentsTab.toastMemberUnassignedDescription'),
      });

      setAssignOpen(false);
      setSelectedMember(null);
      onRefresh();
      fetchDepartments();
    } catch (error) {
      console.error('Error assigning member:', error);
      toast({
        title: t('orgDepartmentsTab.error'),
        description: t('orgDepartmentsTab.toastAssignFailedDescription'),
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const openEditDialog = (dept: Department) => {
    setEditDept(dept);
    setDeptName(dept.name);
    setDeptDescription(dept.description || '');
  };

  const unassignedMembers = members.filter(m => !m.department_id);

  if (!isAdmin) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-muted-foreground text-center">
            {t('orgDepartmentsTab.adminOnly')}
          </p>
        </CardContent>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 flex items-center justify-center">
          <BrandLoader className="w-6 h-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between px-1">
        <h2 className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{t('orgDepartmentsTab.teamsLabel', 'Teams')}</h2>
        <Button size="sm" onClick={() => setCreateOpen(true)} className="h-9 gap-1.5 rounded-full bg-forest px-4 text-forest-foreground hover:bg-forest/90">
          <Plus className="h-4 w-4" aria-hidden="true" /> {t('orgDepartmentsTab.newTeam', 'New team')}
        </Button>
      </div>

      {departments.length === 0 ? (
        <div className="rounded-[20px] border border-border/70 bg-card p-6 text-center">
          <p className="text-[15px] font-semibold text-foreground">{t('orgDepartmentsTab.noTeams', 'No teams yet')}</p>
          <p className="mt-1 text-[13px] text-muted-foreground">{t('orgDepartmentsTab.noTeamsBody', 'Group people into teams, like Sales or Operations.')}</p>
        </div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-[20px] border border-border/70 bg-card">
          {departments.map((dept) => {
            const analytics = departmentAnalytics[dept.id];
            const isExpanded = expandedDept === dept.id;
            const deptMembers = members.filter((m) => m.department_id === dept.id);
            return (
              <li key={dept.id}>
                <Collapsible open={isExpanded} onOpenChange={(open) => setExpandedDept(open ? dept.id : null)}>
                  <div className="flex items-center gap-3 px-4 py-3">
                    <CollapsibleTrigger className="flex min-w-0 flex-1 items-center gap-3 text-left">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-semibold text-primary" aria-hidden="true">{dept.name.charAt(0).toUpperCase()}</span>
                      <span className="min-w-0">
                        <span className="block truncate text-[15px] font-semibold text-foreground">{dept.name}</span>
                        <span className="block text-[12.5px] text-muted-foreground">{t('orgDepartmentsTab.peopleCount', '{{count}} people', { count: dept.memberCount })}</span>
                      </span>
                      <ChevronDown className={`ml-auto h-4 w-4 shrink-0 text-muted-foreground transition-transform ${isExpanded ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </CollapsibleTrigger>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label={t('orgDepartmentsTab.optionsFor', 'Options for {{name}}', { name: dept.name })}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEditDialog(dept)}><Pencil className="mr-2 h-4 w-4" />{t('orgDepartmentsTab.rename', 'Rename')}</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => setDeleteDept(dept)}><Trash2 className="mr-2 h-4 w-4" />{t('orgDepartmentsTab.delete')}</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <CollapsibleContent>
                    <div className="space-y-3 px-4 pb-4">
                      {dept.description && <p className="text-[13px] text-muted-foreground">{dept.description}</p>}
                      {analytics ? (
                        <dl className="grid grid-cols-3 gap-2 rounded-2xl bg-muted/50 p-3 text-center">
                          <div><dt className="text-[12px] text-muted-foreground">{t('orgDepartmentsTab.avgMood')}</dt><dd className="font-display text-lg">{analytics.averageMoodScore.toFixed(1)}</dd></div>
                          <div><dt className="text-[12px] text-muted-foreground">{t('orgDepartmentsTab.avgStress')}</dt><dd className="font-display text-lg">{analytics.averageStressScore.toFixed(1)}</dd></div>
                          <div><dt className="text-[12px] text-muted-foreground">{t('orgDepartmentsTab.engagement')}</dt><dd className="font-display text-lg">{analytics.engagementRate.toFixed(0)}%</dd></div>
                        </dl>
                      ) : dept.memberCount > 0 && dept.memberCount < PRIVACY_THRESHOLD ? (
                        <p className="text-[13px] text-muted-foreground">{t('orgDepartmentsTab.analyticsAvailableWith', { count: PRIVACY_THRESHOLD - dept.memberCount })}</p>
                      ) : null}
                      {deptMembers.length === 0 ? (
                        <p className="text-[13px] text-muted-foreground">{t('orgDepartmentsTab.noMembersAssigned')}</p>
                      ) : (
                        <ul className="flex flex-wrap gap-2">
                          {deptMembers.map((member) => {
                            const name = member.profile?.nickname || member.profile?.email || t('orgDepartmentsTab.unknown');
                            return (
                              <li key={member.id} className="inline-flex items-center gap-1 rounded-full border border-border bg-background py-1 pl-3 pr-1 text-[13.5px]">
                                {name}
                                <button type="button" onClick={() => handleAssignMember(member.id, null)} aria-label={t('orgDepartmentsTab.removeFromTeam', 'Remove {{name}} from {{team}}', { name, team: dept.name })} className="flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground">
                                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </li>
            );
          })}
        </ul>
      )}

      {unassignedMembers.length > 0 && departments.length > 0 && (
        <section aria-labelledby="not-in-team" className="space-y-2">
          <h2 id="not-in-team" className="px-1 font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            {t('orgDepartmentsTab.notInTeam', 'Not in a team yet · {{count}}', { count: unassignedMembers.length })}
          </h2>
          <div className="rounded-[20px] border border-border/70 bg-card p-4">
            <p className="text-[15px] font-semibold text-foreground">{t('orgDepartmentsTab.addToTeam', 'Add people to a team')}</p>
            <p className="mt-0.5 text-[13px] text-muted-foreground">{t('orgDepartmentsTab.tapName', 'Tap a name to choose their team.')}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {unassignedMembers.map((member) => (
                <li key={member.id}>
                  <button
                    type="button"
                    onClick={() => { setSelectedMember(member); setAssignOpen(true); }}
                    className="rounded-full border border-border bg-background px-3 py-1.5 text-[13.5px] text-foreground hover:border-primary/40 hover:bg-primary/5"
                  >
                    {member.profile?.nickname || member.profile?.email || t('orgDepartmentsTab.unknown')}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <p className="flex items-center justify-center gap-1.5 text-center text-[12.5px] text-muted-foreground">
        <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {t('orgDepartmentsTab.privacyLine', 'Team insights show only for teams of {{count}} or more.', { count: PRIVACY_THRESHOLD })}
      </p>

      {/* Create Department Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('orgDepartmentsTab.createDialogTitle')}</DialogTitle>
            <DialogDescription>
              {t('orgDepartmentsTab.createDialogDescription')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="dept-name">{t('orgDepartmentsTab.deptNameLabel')}</Label>
              <Input
                id="dept-name"
                value={deptName}
                onChange={(e) => setDeptName(e.target.value)}
                placeholder={t('orgDepartmentsTab.deptNamePlaceholder')}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dept-desc">{t('orgDepartmentsTab.deptDescLabel')}</Label>
              <Textarea
                id="dept-desc"
                value={deptDescription}
                onChange={(e) => setDeptDescription(e.target.value)}
                placeholder={t('orgDepartmentsTab.deptDescPlaceholder')}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              {t('orgDepartmentsTab.cancel')}
            </Button>
            <Button onClick={handleCreateDepartment} disabled={saving || !deptName.trim()}>
              {saving ? <BrandLoader className="w-4 h-4 animate-spin" /> : t('orgDepartmentsTab.create')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Department Dialog */}
      <Dialog open={!!editDept} onOpenChange={(open) => !open && setEditDept(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('orgDepartmentsTab.editDialogTitle')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-dept-name">{t('orgDepartmentsTab.deptNameLabel')}</Label>
              <Input
                id="edit-dept-name"
                value={deptName}
                onChange={(e) => setDeptName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-dept-desc">{t('orgDepartmentsTab.editDeptDescLabel')}</Label>
              <Textarea
                id="edit-dept-desc"
                value={deptDescription}
                onChange={(e) => setDeptDescription(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDept(null)}>
              {t('orgDepartmentsTab.cancel')}
            </Button>
            <Button onClick={handleUpdateDepartment} disabled={saving || !deptName.trim()}>
              {saving ? <BrandLoader className="w-4 h-4 animate-spin" /> : t('orgDepartmentsTab.saveChanges')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteDept} onOpenChange={(open) => !open && setDeleteDept(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('orgDepartmentsTab.deleteDialogTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('orgDepartmentsTab.deleteDialogDescription', { name: deleteDept?.name, count: deleteDept?.memberCount || 0 })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('orgDepartmentsTab.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteDepartment}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {saving ? <BrandLoader className="w-4 h-4 animate-spin" /> : t('orgDepartmentsTab.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Assign Member Dialog */}
      <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('orgDepartmentsTab.assignDialogTitle')}</DialogTitle>
            <DialogDescription>
              {t('orgDepartmentsTab.assignDialogDescription', { name: selectedMember?.profile?.nickname || selectedMember?.profile?.email })}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Select onValueChange={(value) => {
              if (selectedMember) {
                handleAssignMember(selectedMember.id, value);
              }
            }}>
              <SelectTrigger>
                <SelectValue placeholder={t('orgDepartmentsTab.selectDeptPlaceholder')} />
              </SelectTrigger>
              <SelectContent>
                {departments.map(dept => (
                  <SelectItem key={dept.id} value={dept.id}>
                    {t('orgDepartmentsTab.deptMembersCount', { name: dept.name, count: dept.memberCount })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignOpen(false)}>
              {t('orgDepartmentsTab.cancel')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

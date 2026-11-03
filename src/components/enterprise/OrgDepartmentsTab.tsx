import { BrandLoader } from '@/components/BrandLoader';
import { useState, useEffect } from 'react';
import { FolderKanban, Plus, Pencil, Trash2, Users, ChevronDown, ChevronUp, BarChart3, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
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
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    for (const dept of depts) {
      if (dept.memberCount < PRIVACY_THRESHOLD) continue;

      const deptMemberIds = members
        .filter(m => m.department_id === dept.id)
        .map(m => m.user_id);

      const { data: checkIns } = await supabase
        .from('check_ins')
        .select('user_id, mood_int, stress_int')
        .in('user_id', deptMemberIds)
        .gte('created_at', sevenDaysAgo.toISOString());

      if (checkIns && checkIns.length > 0) {
        const avgMood = checkIns.reduce((sum, c) => sum + c.mood_int, 0) / checkIns.length;
        const avgStress = checkIns.reduce((sum, c) => sum + c.stress_int, 0) / checkIns.length;
        const activeUsers = new Set(checkIns.map(c => c.user_id));
        const engagementRate = (activeUsers.size / deptMemberIds.length) * 100;

        analytics[dept.id] = {
          departmentId: dept.id,
          averageMoodScore: avgMood,
          averageStressScore: avgStress,
          engagementRate,
        };
      }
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">{t('orgDepartmentsTab.headerTitle')}</h2>
          <p className="text-sm text-muted-foreground">
            {t('orgDepartmentsTab.headerDescription')}
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          {t('orgDepartmentsTab.createBtn')}
        </Button>
      </div>

      {/* Privacy Notice */}
      <Card className="border-warning/50 bg-warning/5">
        <CardContent className="p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-warning shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-sm">{t('orgDepartmentsTab.privacyProtectionTitle')}</p>
            <p className="text-sm text-muted-foreground">
              {t('orgDepartmentsTab.privacyProtectionDescription', { threshold: PRIVACY_THRESHOLD })}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Departments List */}
      {departments.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <FolderKanban className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="font-medium">{t('orgDepartmentsTab.noDepartmentsYetTitle')}</p>
            <p className="text-sm text-muted-foreground mb-4">
              {t('orgDepartmentsTab.noDepartmentsYetDescription')}
            </p>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              {t('orgDepartmentsTab.createFirstBtn')}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {departments.map(dept => {
            const analytics = departmentAnalytics[dept.id];
            const isExpanded = expandedDept === dept.id;
            const deptMembers = members.filter(m => m.department_id === dept.id);

            return (
              <Card key={dept.id}>
                <Collapsible open={isExpanded} onOpenChange={(open) => setExpandedDept(open ? dept.id : null)}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <CollapsibleTrigger asChild>
                          <Button variant="ghost" size="sm" className="p-0 h-auto">
                            {isExpanded ? (
                              <ChevronUp className="w-5 h-5" />
                            ) : (
                              <ChevronDown className="w-5 h-5" />
                            )}
                          </Button>
                        </CollapsibleTrigger>
                        <div>
                          <CardTitle className="text-base">{dept.name}</CardTitle>
                          {dept.description && (
                            <CardDescription className="mt-1">{dept.description}</CardDescription>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">
                          <Users className="w-3 h-3 mr-1" />
                          {dept.memberCount}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(dept)}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setDeleteDept(dept)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>

                  <CollapsibleContent>
                    <CardContent className="pt-0">
                      {/* Analytics */}
                      {analytics ? (
                        <div className="grid grid-cols-3 gap-4 mb-4 p-4 bg-muted/50 rounded-lg">
                          <div>
                            <p className="text-xs text-muted-foreground">{t('orgDepartmentsTab.avgMood')}</p>
                            <p className="text-lg font-semibold">{analytics.averageMoodScore.toFixed(1)}/5</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">{t('orgDepartmentsTab.avgStress')}</p>
                            <p className="text-lg font-semibold">{analytics.averageStressScore.toFixed(1)}/5</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">{t('orgDepartmentsTab.engagement')}</p>
                            <p className="text-lg font-semibold">{analytics.engagementRate.toFixed(0)}%</p>
                          </div>
                        </div>
                      ) : dept.memberCount > 0 && dept.memberCount < PRIVACY_THRESHOLD ? (
                        <div className="p-4 bg-muted/50 rounded-lg mb-4 flex items-center gap-2 text-sm text-muted-foreground">
                          <BarChart3 className="w-4 h-4" />
                          {t('orgDepartmentsTab.analyticsAvailableWith', { count: PRIVACY_THRESHOLD - dept.memberCount })}
                        </div>
                      ) : null}

                      {/* Member List */}
                      <div className="space-y-2">
                        <p className="text-sm font-medium">{t('orgDepartmentsTab.membersLabel')}</p>
                        {deptMembers.length === 0 ? (
                          <p className="text-sm text-muted-foreground">{t('orgDepartmentsTab.noMembersAssigned')}</p>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {deptMembers.map(member => (
                              <Badge key={member.id} variant="outline" className="gap-1">
                                {member.profile?.nickname || member.profile?.email || t('orgDepartmentsTab.unknown')}
                                <button
                                  onClick={() => handleAssignMember(member.id, null)}
                                  className="ml-1 hover:text-destructive"
                                >
                                  ×
                                </button>
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </CollapsibleContent>
                </Collapsible>
              </Card>
            );
          })}
        </div>
      )}

      {/* Unassigned Members */}
      {unassignedMembers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('orgDepartmentsTab.unassignedMembersTitle')}</CardTitle>
            <CardDescription>
              {t('orgDepartmentsTab.unassignedMembersDescription', { count: unassignedMembers.length })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {unassignedMembers.map(member => (
                <Badge
                  key={member.id}
                  variant="secondary"
                  className="cursor-pointer hover:bg-primary/20"
                  onClick={() => {
                    setSelectedMember(member);
                    setAssignOpen(true);
                  }}
                >
                  {member.profile?.nickname || member.profile?.email || t('orgDepartmentsTab.unknown')}
                  <Plus className="w-3 h-3 ml-1" />
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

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

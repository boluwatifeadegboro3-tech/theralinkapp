import { forwardRef } from 'react';
import { format } from 'date-fns';
import { TrendingUp, TrendingDown, Minus, Calendar, Heart, Activity, BookOpen, Sparkles, Users, PenLine, Brain, ClipboardCheck, Smile } from 'lucide-react';
import type { ReportData } from '@/hooks/useProgressReport';

interface ReportPreviewProps {
  data: ReportData;
  userName?: string;
}

export const ReportPreview = forwardRef<HTMLDivElement, ReportPreviewProps>(
  ({ data, userName = 'User' }, ref) => {
    const TrendIcon = (trend: 'up' | 'down' | 'stable') => {
      switch (trend) {
        case 'up': return <TrendingUp className="h-4 w-4 text-success" />;
        case 'down': return <TrendingDown className="h-4 w-4 text-destructive" />;
        default: return <Minus className="h-4 w-4 text-muted-foreground" />;
      }
    };

    const getMoodEmoji = (mood: number) => {
      if (mood >= 4) return '😊';
      if (mood >= 3) return '🙂';
      if (mood >= 2) return '😐';
      return '😔';
    };

    return (
      <div 
        ref={ref}
        className="bg-background p-8 max-w-2xl mx-auto"
        style={{ fontFamily: 'system-ui, sans-serif' }}
      >
        {/* Header */}
        <div className="text-center mb-8 pb-6 border-b border-border">
          <div className="text-3xl font-bold text-primary mb-2">Theralink</div>
          <h1 className="text-xl font-semibold text-foreground mb-1">
            Wellness Progress Report
          </h1>
          <p className="text-muted-foreground">
            {userName}'s journey • {format(data.period.start, 'MMM d')} - {format(data.period.end, 'MMM d, yyyy')}
          </p>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="text-center p-4 rounded-lg bg-primary/5 border border-primary/20">
            <div className="text-3xl mb-1">{getMoodEmoji(data.mood.average)}</div>
            <div className="text-2xl font-bold text-foreground">{data.mood.average.toFixed(1)}</div>
            <div className="text-sm text-muted-foreground">Avg Mood</div>
            <div className="flex items-center justify-center gap-1 mt-1">
              {TrendIcon(data.mood.trend)}
              <span className="text-xs text-muted-foreground">
                {data.mood.trend === 'up' ? 'Improving' : data.mood.trend === 'down' ? 'Declining' : 'Stable'}
              </span>
            </div>
          </div>
          
          <div className="text-center p-4 rounded-lg bg-secondary/5 border border-secondary/20">
            <Activity className="h-6 w-6 mx-auto mb-1 text-secondary-foreground" />
            <div className="text-2xl font-bold text-foreground">{data.stress.average.toFixed(1)}</div>
            <div className="text-sm text-muted-foreground">Avg Stress</div>
            <div className="flex items-center justify-center gap-1 mt-1">
              {TrendIcon(data.stress.trend)}
              <span className="text-xs text-muted-foreground">
                {data.stress.trend === 'up' ? 'Decreasing' : data.stress.trend === 'down' ? 'Increasing' : 'Stable'}
              </span>
            </div>
          </div>
          
          <div className="text-center p-4 rounded-lg bg-accent/50 border border-border">
            <Calendar className="h-6 w-6 mx-auto mb-1 text-accent-foreground" />
            <div className="text-2xl font-bold text-foreground">{data.mood.checkInCount}</div>
            <div className="text-sm text-muted-foreground">Check-ins</div>
            <div className="text-xs text-muted-foreground mt-1">
              {(data.mood.checkInCount / data.period.days * 100).toFixed(0)}% consistency
            </div>
          </div>
        </div>

        {/* Highlights */}
        {(data.mood.bestDay || data.mood.worstDay) && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
              <Heart className="h-5 w-5 text-primary" />
              Highlights
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {data.mood.bestDay && (
                <div className="p-3 rounded-lg bg-success/10 border border-success/20">
                  <div className="text-sm font-medium text-foreground">Best Day</div>
                  <div className="text-sm text-muted-foreground">{data.mood.bestDay}</div>
                </div>
              )}
              {data.mood.worstDay && (
                <div className="p-3 rounded-lg bg-muted/50 border border-border">
                  <div className="text-sm font-medium text-foreground">Challenging Day</div>
                  <div className="text-sm text-muted-foreground">{data.mood.worstDay}</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Clinical Assessments */}
        {data.clinicalAssessments.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-primary" />
              Clinical Assessments
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {data.clinicalAssessments.map((assessment, index) => {
                const getAssessmentStyle = () => {
                  if (assessment.type === 'phq9') return 'bg-rose-50 border-rose-200';
                  if (assessment.type === 'who5') return 'bg-emerald-50 border-emerald-200';
                  return 'bg-blue-50 border-blue-200';
                };
                
                const getIcon = () => {
                  if (assessment.type === 'phq9') return <Heart className="h-4 w-4 text-rose-500" />;
                  if (assessment.type === 'who5') return <Smile className="h-4 w-4 text-emerald-500" />;
                  return <Brain className="h-4 w-4 text-blue-500" />;
                };
                
                const getLabel = () => {
                  if (assessment.type === 'phq9') return 'PHQ-9 (Depression)';
                  if (assessment.type === 'who5') return 'WHO-5 (Well-Being)';
                  return 'GAD-7 (Anxiety)';
                };

                // For WHO-5, trend icons are inverted
                const getTrendIcon = () => {
                  if (!assessment.trend) return null;
                  if (assessment.isInverted) {
                    // WHO-5: improving = up arrow (higher is better)
                    if (assessment.trend === 'improving') return <TrendingUp className="h-4 w-4" />;
                    if (assessment.trend === 'worsening') return <TrendingDown className="h-4 w-4" />;
                  } else {
                    // PHQ-9/GAD-7: improving = down arrow (lower is better)
                    if (assessment.trend === 'improving') return <TrendingDown className="h-4 w-4" />;
                    if (assessment.trend === 'worsening') return <TrendingUp className="h-4 w-4" />;
                  }
                  return <Minus className="h-4 w-4" />;
                };

                return (
                  <div 
                    key={index}
                    className={`p-4 rounded-lg border ${getAssessmentStyle()}`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      {getIcon()}
                      <span className="font-medium text-foreground">
                        {getLabel()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xl font-bold text-foreground">
                          {assessment.latestScore}/{assessment.maxScore}
                          {assessment.type === 'who5' && (
                            <span className="text-sm font-normal text-muted-foreground ml-1">
                              ({assessment.latestScore * 4}%)
                            </span>
                          )}
                        </p>
                        <p className="text-sm text-muted-foreground capitalize">
                          {assessment.severity}
                        </p>
                      </div>
                      {assessment.trend && (
                        <div className={`flex items-center gap-1 ${
                          assessment.trend === 'improving' ? 'text-green-600' :
                          assessment.trend === 'worsening' ? 'text-red-600' :
                          'text-muted-foreground'
                        }`}>
                          {getTrendIcon()}
                          <span className="text-sm capitalize">{assessment.trend}</span>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      {assessment.count} assessment{assessment.count !== 1 ? 's' : ''} completed
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Learning Progress */}
        {data.tracks.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              Learning Tracks
            </h2>
            <div className="space-y-2">
              {data.tracks.map((track, index) => (
                <div 
                  key={index}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border"
                >
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${track.isActive ? 'bg-success' : 'bg-muted-foreground'}`} />
                    <span className="font-medium text-foreground">{track.name}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {track.modulesCompleted} modules
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Skills Practiced */}
        {data.skills.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Skills Practiced
            </h2>
            <div className="flex flex-wrap gap-2">
              {data.skills.map((skill, index) => (
                <div 
                  key={index}
                  className="px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-sm"
                >
                  <span className="font-medium text-foreground">{skill.name}</span>
                  <span className="text-muted-foreground ml-1">×{skill.practiceCount}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Achievements */}
        {data.achievements.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-foreground mb-3">🏆 Achievements Unlocked</h2>
            <div className="grid grid-cols-2 gap-3">
              {data.achievements.map((achievement, index) => (
                <div 
                  key={index}
                  className="flex items-center gap-3 p-3 rounded-lg bg-accent/50 border border-border"
                >
                  <span className="text-2xl">{achievement.icon}</span>
                  <div>
                    <div className="font-medium text-foreground">{achievement.name}</div>
                    <div className="text-xs text-muted-foreground">{achievement.unlockedAt}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Summary Stats */}
        <div className="grid grid-cols-2 gap-4 pt-6 border-t border-border">
          <div className="flex items-center gap-3">
            <PenLine className="h-5 w-5 text-muted-foreground" />
            <div>
              <div className="font-medium text-foreground">{data.journalEntries}</div>
              <div className="text-sm text-muted-foreground">Journal entries</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Users className="h-5 w-5 text-muted-foreground" />
            <div>
              <div className="font-medium text-foreground">{data.circlesJoined}</div>
              <div className="text-sm text-muted-foreground">Active circles</div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 pt-4 border-t border-border text-center text-sm text-muted-foreground">
          Generated by Theralink • {format(new Date(), 'MMMM d, yyyy')}
        </div>
      </div>
    );
  }
);

ReportPreview.displayName = 'ReportPreview';

import { useMemo } from 'react';
import { format } from '@/lib/dateFormat';
import { useTranslation } from 'react-i18next';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceArea,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { duration } from '@/lib/motion';
import {
  ClinicalAssessment,
  AssessmentType,
  getAssessmentInfo,
  getSeverityLabel,
  getSeverityBgColor,
} from '@/hooks/useClinicalAssessments';

interface AssessmentTrendChartProps {
  assessments: ClinicalAssessment[];
  type: AssessmentType;
  className?: string;
}

export function AssessmentTrendChart({ assessments, type, className }: AssessmentTrendChartProps) {
  const { t } = useTranslation('assessments');
  const info = getAssessmentInfo(t, type);
  const isInverted = type === 'who5'; // WHO-5: higher = better

  const chartData = useMemo(() => {
    return [...assessments]
      .filter(a => a.assessment_type === type)
      .reverse()
      .map(a => ({
        date: format(new Date(a.created_at), 'MMM d'),
        fullDate: format(new Date(a.created_at), 'MMMM d, yyyy'),
        score: a.total_score,
        severity: getSeverityLabel(t, a.severity, isInverted),
      }));
  }, [assessments, type, isInverted, t]);

  if (chartData.length < 2) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{t('trend.trendTitle', { name: info.name })}</CardTitle>
          <CardDescription>
            {t('trend.needMoreData')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-48 flex items-center justify-center text-muted-foreground">
            {t('trend.notEnoughData')}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Define severity zones for the chart
  const severityZones = type === 'phq9'
    ? [
        { y1: 0, y2: 4, fill: 'rgba(34, 197, 94, 0.1)', label: t('trend.zoneMinimal') },
        { y1: 4, y2: 9, fill: 'rgba(234, 179, 8, 0.1)', label: t('trend.zoneMild') },
        { y1: 9, y2: 14, fill: 'rgba(249, 115, 22, 0.1)', label: t('trend.zoneModerate') },
        { y1: 14, y2: 19, fill: 'rgba(239, 68, 68, 0.1)', label: t('trend.zoneModSevere') },
        { y1: 19, y2: 27, fill: 'rgba(185, 28, 28, 0.1)', label: t('trend.zoneSevere') },
      ]
    : type === 'who5'
    ? [
        // WHO-5: Higher is better, so colors are inverted
        { y1: 0, y2: 7, fill: 'rgba(239, 68, 68, 0.1)', label: t('trend.zoneLow') },
        { y1: 7, y2: 13, fill: 'rgba(249, 115, 22, 0.1)', label: t('trend.zoneModerate') },
        { y1: 13, y2: 25, fill: 'rgba(34, 197, 94, 0.1)', label: t('trend.zoneGood') },
      ]
    : [
        { y1: 0, y2: 4, fill: 'rgba(34, 197, 94, 0.1)', label: t('trend.zoneMinimal') },
        { y1: 4, y2: 9, fill: 'rgba(234, 179, 8, 0.1)', label: t('trend.zoneMild') },
        { y1: 9, y2: 14, fill: 'rgba(249, 115, 22, 0.1)', label: t('trend.zoneModerate') },
        { y1: 14, y2: 21, fill: 'rgba(239, 68, 68, 0.1)', label: t('trend.zoneSevere') },
      ];

  const latestScore = chartData[chartData.length - 1]?.score ?? 0;
  const firstScore = chartData[0]?.score ?? 0;
  const improvement = isInverted 
    ? latestScore - firstScore  // For WHO-5, positive change = improvement
    : firstScore - latestScore; // For PHQ-9/GAD-7, negative change = improvement

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{t('trend.trendTitle', { name: info.name })}</CardTitle>
            <CardDescription>
              {t('trend.scoresOverTime', { name: info.name.toLowerCase() })}
            </CardDescription>
          </div>
          {improvement !== 0 && (
            <Badge
              className={
                improvement > 0
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
              }
            >
              {t('trend.pointsChange', { arrow: improvement > 0 ? '↓' : '↑', amount: Math.abs(improvement) })}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              {/* Severity zone backgrounds */}
              {severityZones.map((zone, i) => (
                <ReferenceArea
                  key={i}
                  y1={zone.y1}
                  y2={zone.y2}
                  fill={zone.fill}
                  strokeOpacity={0}
                />
              ))}
              
              <XAxis
                dataKey="date"
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                domain={[0, info.maxScore]}
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                width={30}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const data = payload[0].payload;
                  return (
                    <div className="bg-background border rounded-lg p-3 shadow-lg">
                      <p className="font-medium">{data.fullDate}</p>
                      <p className="text-sm">
                        {t('trend.scoreTooltip', { score: data.score, max: info.maxScore })}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {data.severity}
                      </p>
                    </div>
                  );
                }}
              />
              <Line
                type="monotone"
                dataKey="score"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6 }}
                isAnimationActive={true}
                animationDuration={duration.slow * 1000}
                animationEasing="ease-out"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-2 mt-4 justify-center">
          {severityZones.map((zone, i) => (
            <div key={i} className="flex items-center gap-1 text-xs">
              <div
                className="w-3 h-3 rounded"
                style={{ backgroundColor: zone.fill.replace('0.1', '0.4') }}
              />
              <span className="text-muted-foreground">{zone.label}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

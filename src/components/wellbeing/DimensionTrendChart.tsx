import { useMemo } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { format, parseISO } from "date-fns";
import { useDimensionHistory, dimensionHasHistory } from "@/hooks/useDimensionHistory";
import type { WellbeingDimensionKey } from "@/hooks/useWellbeingDimensions";

interface Props {
  dimension: WellbeingDimensionKey;
  days: number;
  height?: number;
  variant?: "sparkline" | "full";
}

export function DimensionTrendChart({ dimension, days, height = 80, variant = "sparkline" }: Props) {
  const { data, loading, hasSignal } = useDimensionHistory(dimension, days);

  const chartData = useMemo(
    () => data.map((p) => ({ ...p, valueNum: p.value ?? undefined })),
    [data],
  );

  if (!dimensionHasHistory(dimension)) return null;

  if (loading) {
    return <div style={{ height }} className="w-full animate-pulse rounded bg-muted/40" />;
  }
  if (!hasSignal) {
    return (
      <div
        style={{ height }}
        className="flex w-full items-center justify-center rounded border border-dashed border-muted text-xs text-muted-foreground"
      >
        No signal in this window yet
      </div>
    );
  }

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
          <defs>
            <linearGradient id={`grad-${dimension}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.35} />
              <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
            </linearGradient>
          </defs>
          {variant === "full" ? (
            <>
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11 }}
                tickFormatter={(d) => format(parseISO(d), days > 30 ? "MMM d" : "d MMM")}
                minTickGap={24}
              />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} width={28} />
              <Tooltip
                labelFormatter={(d) => format(parseISO(String(d)), "EEE, MMM d")}
                formatter={(v: any) => [v, "Score"]}
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
              />
            </>
          ) : null}
          <Area
            type="monotone"
            dataKey="valueNum"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
            fill={`url(#grad-${dimension})`}
            connectNulls={false}
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

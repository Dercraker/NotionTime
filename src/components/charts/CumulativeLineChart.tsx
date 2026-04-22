import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  type TooltipProps,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";
import { formatMinutes } from "@/lib/stats";
import type { CumulativePoint } from "@/types";

function CustomTooltip({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload as CumulativePoint;
  return (
    <div className="rounded-lg border border-border bg-card p-3 shadow-md text-sm space-y-1">
      <p className="font-medium">{d.dateLabel}</p>
      <p className="text-muted-foreground">
        Journée :{" "}
        <span className={d.totalMinutes >= 480 ? "text-emerald-400" : "text-rose-400"}>
          {d.totalMinutes}min ({d.totalMinutes >= 480 ? "+" : ""}{d.dailyBalance}min)
        </span>
      </p>
      <p className="text-muted-foreground">
        Solde cumulé :{" "}
        <span className={d.cumulative >= 0 ? "text-emerald-400 font-semibold" : "text-rose-400 font-semibold"}>
          {d.cumulative >= 0 ? "+" : ""}{formatMinutes(d.cumulative)}
        </span>
      </p>
    </div>
  );
}

interface CumulativeLineChartProps {
  data: CumulativePoint[];
}

export function CumulativeLineChart({ data }: CumulativeLineChartProps) {
  const lastPoint = data[data.length - 1];
  const isAhead = (lastPoint?.cumulative ?? 0) >= 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4" />
          Évolution du solde cumulé
        </CardTitle>
        <CardDescription>
          Avance ou retard accumulé depuis le début de la période (objectif : 480 min/jour)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis
              dataKey="dateLabel"
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              interval="preserveStartEnd"
              tickLine={false}
            />
            <YAxis
              tickFormatter={(v: number) => formatMinutes(v)}
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine
              y={0}
              stroke="hsl(var(--muted-foreground))"
              strokeDasharray="6 3"
              label={{
                value: "Équilibre",
                fill: "hsl(var(--muted-foreground))",
                fontSize: 11,
                position: "insideTopRight",
              }}
            />
            <Line
              type="monotone"
              dataKey="cumulative"
              stroke={isAhead ? "hsl(142 76% 36%)" : "hsl(0 84% 60%)"}
              strokeWidth={2}
              dot={data.length <= 30 ? { r: 3, fill: isAhead ? "hsl(142 76% 36%)" : "hsl(0 84% 60%)" } : false}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

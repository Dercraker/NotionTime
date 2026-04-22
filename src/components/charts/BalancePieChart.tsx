import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PieChart as PieIcon } from "lucide-react";
import { formatMinutes } from "@/lib/stats";

interface BalancePieChartProps {
  currentBalance: number;
  totalMinutes: number;
}

export function BalancePieChart({ currentBalance, totalMinutes }: BalancePieChartProps) {
  const isAhead = currentBalance > 0;
  const isEven = currentBalance === 0;

  const absBalance = Math.abs(currentBalance);
  const workedPart = isAhead ? totalMinutes - absBalance : totalMinutes;
  const balancePart = absBalance;

  const data = isEven
    ? [{ name: "À l'équilibre", value: totalMinutes || 1 }]
    : [
        {
          name: isAhead ? "Temps objectif" : "Temps travaillé",
          value: Math.max(workedPart, 0),
        },
        {
          name: isAhead ? "Avance" : "Retard à récupérer",
          value: balancePart,
        },
      ];

  const colors = isEven
    ? ["hsl(210 40% 50%)"]
    : isAhead
      ? ["hsl(215 20% 30%)", "hsl(142 76% 36%)"]
      : ["hsl(215 20% 30%)", "hsl(0 84% 60%)"];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PieIcon className="h-4 w-4" />
          Solde actuel
        </CardTitle>
        <CardDescription>
          {isEven
            ? "Vous êtes exactement à l'équilibre !"
            : isAhead
              ? `Vous avez ${formatMinutes(currentBalance)} d'avance`
              : `Vous avez ${formatMinutes(currentBalance)} de retard à rattraper`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={95}
                strokeWidth={0}
                dataKey="value"
              >
                {data.map((_entry, index) => (
                  <Cell key={index} fill={colors[index]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number) => [formatMinutes(value), ""]}
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  fontSize: "13px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="text-center -mt-4 space-y-1">
            <p
              className={`text-3xl font-bold ${
                isEven
                  ? "text-blue-400"
                  : isAhead
                    ? "text-emerald-400"
                    : "text-rose-400"
              }`}
            >
              {isEven ? "=" : isAhead ? "+" : ""}{formatMinutes(currentBalance)}
            </p>
            <p className="text-sm text-muted-foreground">
              {isEven
                ? "À l'équilibre"
                : isAhead
                  ? "d'avance"
                  : "à récupérer"}
            </p>
          </div>
        </div>

        {!isEven && (
          <div className="mt-4 flex gap-4 justify-center text-sm">
            <div className="flex items-center gap-2">
              <span
                className="inline-block w-3 h-3 rounded-sm"
                style={{ background: colors[0] }}
              />
              <span className="text-muted-foreground">{data[0].name}</span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="inline-block w-3 h-3 rounded-sm"
                style={{ background: colors[1] }}
              />
              <span className="text-muted-foreground">{data[1].name}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

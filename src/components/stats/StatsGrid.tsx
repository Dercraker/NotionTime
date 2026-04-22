import { StatCard } from "./StatCard";
import { formatMinutes, formatMinutesLong } from "@/lib/stats";
import type { AllStats } from "@/types";
import {
  Trophy,
  TrendingDown,
  BarChart2,
  Calendar,
  CalendarDays,
  Clock,
  Sigma,
} from "lucide-react";

interface StatsGridProps {
  stats: AllStats;
}

function nullStat(value: number | null, formatter = formatMinutes): string {
  return value !== null ? formatter(value) : "—";
}

function dayLabel(day: { date: string; totalMinutes: number } | null): string {
  if (!day) return "—";
  const d = new Date(day.date + "T12:00:00");
  const label = d.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return `${formatMinutes(day.totalMinutes)} · ${label}`;
}

export function StatsGrid({ stats }: StatsGridProps) {
  return (
    <div className="space-y-6">
      {/* Journées */}
      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
          <CalendarDays className="h-4 w-4" /> Journées
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          <StatCard
            label="Journée la plus longue"
            value={stats.longestDay ? formatMinutes(stats.longestDay.totalMinutes) : "—"}
            sub={stats.longestDay ? dayLabel(stats.longestDay).split(" · ")[1] : undefined}
            highlight="positive"
            icon={<Trophy className="h-4 w-4" />}
          />
          <StatCard
            label="Journée la plus courte"
            value={stats.shortestDay ? formatMinutes(stats.shortestDay.totalMinutes) : "—"}
            sub={stats.shortestDay ? dayLabel(stats.shortestDay).split(" · ")[1] : undefined}
            highlight="negative"
            icon={<TrendingDown className="h-4 w-4" />}
          />
          <StatCard
            label="Moy. jours > 480min"
            value={nullStat(stats.avgDayOver480)}
            highlight="positive"
            icon={<BarChart2 className="h-4 w-4" />}
          />
          <StatCard
            label="Moy. jours < 480min"
            value={nullStat(stats.avgDayUnder480)}
            highlight="negative"
            icon={<BarChart2 className="h-4 w-4" />}
          />
          <StatCard
            label="Moy. toutes journées"
            value={nullStat(stats.avgDayAll)}
            icon={<BarChart2 className="h-4 w-4" />}
          />
          <StatCard
            label="Jour le plus chargé"
            value={stats.busyDayOfWeek ?? "—"}
            sub="en moyenne sur la période"
            highlight="positive"
            icon={<Calendar className="h-4 w-4" />}
          />
          <StatCard
            label="Jour le plus léger"
            value={stats.lightDayOfWeek ?? "—"}
            sub="en moyenne sur la période"
            highlight="negative"
            icon={<Calendar className="h-4 w-4" />}
          />
        </div>
      </section>

      {/* Semaines */}
      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
          <Calendar className="h-4 w-4" /> Semaines
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          <StatCard
            label="Semaine la plus longue"
            value={stats.longestWeek ? formatMinutes(stats.longestWeek.totalMinutes) : "—"}
            sub={stats.longestWeek?.label}
            highlight="positive"
            icon={<Trophy className="h-4 w-4" />}
          />
          <StatCard
            label="Semaine la plus courte"
            value={stats.shortestWeek ? formatMinutes(stats.shortestWeek.totalMinutes) : "—"}
            sub={stats.shortestWeek?.label}
            highlight="negative"
            icon={<TrendingDown className="h-4 w-4" />}
          />
          <StatCard
            label="Moy. semaines > 2400min"
            value={nullStat(stats.avgWeekOver2400)}
            highlight="positive"
            icon={<BarChart2 className="h-4 w-4" />}
          />
          <StatCard
            label="Moy. semaines < 2400min"
            value={nullStat(stats.avgWeekUnder2400)}
            highlight="negative"
            icon={<BarChart2 className="h-4 w-4" />}
          />
          <StatCard
            label="Moy. toutes semaines"
            value={nullStat(stats.avgWeekAll)}
            icon={<BarChart2 className="h-4 w-4" />}
          />
          <StatCard
            label="Record semaine (max)"
            value={stats.bestWeekOfYear ? formatMinutes(stats.bestWeekOfYear.totalMinutes) : "—"}
            sub={stats.bestWeekOfYear?.label}
            highlight="positive"
            icon={<Trophy className="h-4 w-4" />}
          />
          <StatCard
            label="Record semaine (min)"
            value={stats.worstWeekOfYear ? formatMinutes(stats.worstWeekOfYear.totalMinutes) : "—"}
            sub={stats.worstWeekOfYear?.label}
            highlight="negative"
            icon={<TrendingDown className="h-4 w-4" />}
          />
        </div>
      </section>

      {/* Totaux */}
      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
          <Sigma className="h-4 w-4" /> Totaux
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          <StatCard
            label="Total travaillé"
            value={formatMinutesLong(stats.totalMinutes)}
            sub={`${stats.totalMinutes} minutes`}
            icon={<Clock className="h-4 w-4" />}
          />
          <StatCard
            label="Total en heures"
            value={`${stats.totalHours.toFixed(1)}h`}
            icon={<Clock className="h-4 w-4" />}
          />
          <StatCard
            label="Jours travaillés"
            value={`${stats.totalDays} j`}
            icon={<CalendarDays className="h-4 w-4" />}
          />
        </div>
      </section>
    </div>
  );
}

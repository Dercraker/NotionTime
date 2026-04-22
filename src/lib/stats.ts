import type {
  NotionTQ,
  DayStats,
  WeekStats,
  CumulativePoint,
  AllStats,
} from "@/types";
import { isLuxembourgHoliday, isWeekend } from "./holidays";

const DAILY_TARGET = 480;
const WEEKLY_TARGET = DAILY_TARGET * 5;

const FR_DAYS = [
  "Dimanche",
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
];
const FR_MONTHS = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

function weekOrdinal(weekOfMonth: number): string {
  const ordinals = ["1re", "2e", "3e", "4e", "5e"];
  return ordinals[weekOfMonth - 1] ?? `${weekOfMonth}e`;
}

function getWeekOfMonth(date: Date): number {
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
  const firstMonday =
    firstDay.getDay() === 0
      ? 2
      : firstDay.getDay() === 1
        ? 1
        : 9 - firstDay.getDay();
  const dayOfMonth = date.getDate();
  return Math.ceil((dayOfMonth - firstMonday + 7) / 7);
}

function getISOWeek(date: Date): number {
  const tmp = new Date(date.getTime());
  tmp.setHours(0, 0, 0, 0);
  tmp.setDate(tmp.getDate() + 3 - ((tmp.getDay() + 6) % 7));
  const week1 = new Date(tmp.getFullYear(), 0, 4);
  return (
    1 +
    Math.round(
      ((tmp.getTime() - week1.getTime()) / 86400000 -
        3 +
        ((week1.getDay() + 6) % 7)) /
        7
    )
  );
}

function getISOWeekYear(date: Date): number {
  const tmp = new Date(date.getTime());
  tmp.setDate(tmp.getDate() + 3 - ((tmp.getDay() + 6) % 7));
  return tmp.getFullYear();
}

function getWeekKey(date: Date): string {
  const year = getISOWeekYear(date);
  const week = getISOWeek(date);
  return `${year}-W${String(week).padStart(2, "0")}`;
}

function buildWeekLabel(firstDayOfWeek: Date): string {
  const week = getISOWeek(firstDayOfWeek);
  const month = FR_MONTHS[firstDayOfWeek.getMonth()];
  const weekOfMonth = getWeekOfMonth(firstDayOfWeek);
  return `Semaine ${week} – ${weekOrdinal(weekOfMonth)} semaine de ${month}`;
}

function toDate(dateStr: string): Date {
  return new Date(dateStr + "T12:00:00");
}

function formatDateLabel(dateStr: string): string {
  const d = toDate(dateStr);
  const dayName = FR_DAYS[d.getDay()].slice(0, 3) + ".";
  return `${dayName} ${d.getDate()} ${FR_MONTHS[d.getMonth()].slice(0, 4)}.`;
}

export function groupByDay(tqs: NotionTQ[]): Map<string, NotionTQ[]> {
  const map = new Map<string, NotionTQ[]>();
  for (const tq of tqs) {
    if (!map.has(tq.date)) map.set(tq.date, []);
    map.get(tq.date)!.push(tq);
  }
  return map;
}

function buildDayStats(
  date: string,
  tqs: NotionTQ[],
  todayStr: string
): DayStats {
  const totalMinutes = tqs.reduce((s, t) => s + t.minutes, 0);
  return {
    date,
    totalMinutes,
    balance: totalMinutes - DAILY_TARGET,
    tqCount: tqs.length,
    isToday: date === todayStr,
    isHoliday: isLuxembourgHoliday(date),
  };
}

function groupByWeek(dayStatsList: DayStats[]): Map<string, DayStats[]> {
  const map = new Map<string, DayStats[]>();
  for (const ds of dayStatsList) {
    const key = getWeekKey(toDate(ds.date));
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(ds);
  }
  return map;
}

function buildWeekStats(key: string, days: DayStats[], currentWeekKey: string): WeekStats {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  const firstDate = toDate(sorted[0].date);
  return {
    weekKey: key,
    label: buildWeekLabel(firstDate),
    days: sorted,
    totalMinutes: days.reduce((s, d) => s + d.totalMinutes, 0),
    isCurrentWeek: key === currentWeekKey,
  };
}

function avg(nums: number[]): number | null {
  if (!nums.length) return null;
  return nums.reduce((s, n) => s + n, 0) / nums.length;
}

export function computeAllStats(tqs: NotionTQ[]): AllStats {
  const todayStr = new Date().toISOString().slice(0, 10);
  const currentWeekKey = getWeekKey(new Date());

  const byDay = groupByDay(tqs);
  const sortedDates = [...byDay.keys()].sort();

  const dayStatsList: DayStats[] = sortedDates
    .filter((d) => !isWeekend(d))
    .map((d) => buildDayStats(d, byDay.get(d)!, todayStr));

  // Cumulative
  let cumulative = 0;
  const cumulativePoints: CumulativePoint[] = dayStatsList.map((ds) => {
    cumulative += ds.balance;
    return {
      date: ds.date,
      dateLabel: formatDateLabel(ds.date),
      dailyBalance: ds.balance,
      cumulative,
      totalMinutes: ds.totalMinutes,
    };
  });

  const currentBalance = cumulative;

  // Weeks
  const weekMap = groupByWeek(dayStatsList);
  const allWeeks: WeekStats[] = [...weekMap.entries()].map(([key, days]) =>
    buildWeekStats(key, days, currentWeekKey)
  );

  const completedWeeks = allWeeks.filter((w) => !w.isCurrentWeek);
  const completedDays = dayStatsList.filter((d) => !d.isToday);

  const longestWeek =
    completedWeeks.reduce<WeekStats | null>(
      (best, w) =>
        best === null || w.totalMinutes > best.totalMinutes ? w : best,
      null
    );
  const shortestWeek =
    completedWeeks.reduce<WeekStats | null>(
      (best, w) =>
        best === null || w.totalMinutes < best.totalMinutes ? w : best,
      null
    );
  const bestWeekOfYear =
    allWeeks.reduce<WeekStats | null>(
      (best, w) =>
        best === null || w.totalMinutes > best.totalMinutes ? w : best,
      null
    );
  const worstWeekOfYear =
    allWeeks.reduce<WeekStats | null>(
      (best, w) =>
        best === null || w.totalMinutes < best.totalMinutes ? w : best,
      null
    );

  const avgWeekOver2400 = avg(
    completedWeeks
      .filter((w) => w.totalMinutes > WEEKLY_TARGET)
      .map((w) => w.totalMinutes)
  );
  const avgWeekUnder2400 = avg(
    completedWeeks
      .filter((w) => w.totalMinutes < WEEKLY_TARGET)
      .map((w) => w.totalMinutes)
  );
  const avgWeekAll = avg(completedWeeks.map((w) => w.totalMinutes));

  // Days
  const longestDay = completedDays.reduce<DayStats | null>(
    (best, d) =>
      best === null || d.totalMinutes > best.totalMinutes ? d : best,
    null
  );
  const shortestDay = completedDays.reduce<DayStats | null>(
    (best, d) =>
      best === null || d.totalMinutes < best.totalMinutes ? d : best,
    null
  );
  const avgDayOver480 = avg(
    completedDays
      .filter((d) => d.totalMinutes > DAILY_TARGET)
      .map((d) => d.totalMinutes)
  );
  const avgDayUnder480 = avg(
    completedDays
      .filter((d) => d.totalMinutes < DAILY_TARGET)
      .map((d) => d.totalMinutes)
  );
  const avgDayAll = avg(completedDays.map((d) => d.totalMinutes));

  // Day of week averages (1=Mon..5=Fri)
  const dowTotals: Record<number, number[]> = { 1: [], 2: [], 3: [], 4: [], 5: [] };
  for (const ds of dayStatsList) {
    const dow = toDate(ds.date).getDay(); // 0=Sun, 1=Mon...
    if (dow >= 1 && dow <= 5) dowTotals[dow].push(ds.totalMinutes);
  }
  const dowAvgs: Record<number, number | null> = {};
  for (const dow of [1, 2, 3, 4, 5]) {
    dowAvgs[dow] = avg(dowTotals[dow]);
  }
  const validDows = ([1, 2, 3, 4, 5] as const).filter(
    (d) => dowAvgs[d] !== null
  );
  let busyDayOfWeek: string | null = null;
  let lightDayOfWeek: string | null = null;
  if (validDows.length) {
    const busyDow = validDows.reduce((best, d) =>
      dowAvgs[d]! > dowAvgs[best]! ? d : best
    );
    const lightDow = validDows.reduce((best, d) =>
      dowAvgs[d]! < dowAvgs[best]! ? d : best
    );
    busyDayOfWeek = FR_DAYS[busyDow];
    lightDayOfWeek = FR_DAYS[lightDow];
  }

  const totalMinutes = dayStatsList.reduce((s, d) => s + d.totalMinutes, 0);

  return {
    cumulativePoints,
    currentBalance,
    longestWeek,
    shortestWeek,
    avgWeekOver2400,
    avgWeekUnder2400,
    avgWeekAll,
    bestWeekOfYear,
    worstWeekOfYear,
    longestDay,
    shortestDay,
    avgDayOver480,
    avgDayUnder480,
    avgDayAll,
    busyDayOfWeek,
    lightDayOfWeek,
    totalMinutes,
    totalHours: totalMinutes / 60,
    totalDays: dayStatsList.length,
  };
}

export function formatMinutes(minutes: number): string {
  const abs = Math.abs(minutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  const sign = minutes < 0 ? "-" : "";
  if (h === 0) return `${sign}${m}min`;
  if (m === 0) return `${sign}${h}h`;
  return `${sign}${h}h${String(m).padStart(2, "0")}`;
}

export function formatMinutesLong(minutes: number): string {
  const abs = Math.abs(minutes);
  const days = Math.floor(abs / (60 * 8));
  const rem = abs % (60 * 8);
  const h = Math.floor(rem / 60);
  const m = rem % 60;
  const parts: string[] = [];
  if (days > 0) parts.push(`${days}j`);
  if (h > 0) parts.push(`${h}h`);
  if (m > 0) parts.push(`${m}min`);
  return parts.join(" ") || "0min";
}

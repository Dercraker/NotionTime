export interface NotionTQ {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  type: string | null;
  minutes: number;
}

export interface DayStats {
  date: string; // YYYY-MM-DD
  totalMinutes: number;
  balance: number; // totalMinutes - 480
  tqCount: number;
  isToday: boolean;
  isHoliday: boolean;
}

export interface WeekStats {
  weekKey: string; // "2025-W17"
  label: string; // "Semaine 17 – 4e semaine d'avril"
  days: DayStats[];
  totalMinutes: number;
  isCurrentWeek: boolean;
}

export interface CumulativePoint {
  date: string; // YYYY-MM-DD
  dateLabel: string; // "Lun. 14 avr."
  dailyBalance: number;
  cumulative: number;
  totalMinutes: number;
}

export interface DateRange {
  start: Date;
  end: Date;
}

export interface AllStats {
  cumulativePoints: CumulativePoint[];
  currentBalance: number;

  // Semaines
  longestWeek: WeekStats | null;
  shortestWeek: WeekStats | null;
  avgWeekOver2400: number | null;
  avgWeekUnder2400: number | null;
  avgWeekAll: number | null;
  bestWeekOfYear: WeekStats | null;
  worstWeekOfYear: WeekStats | null;

  // Journées
  longestDay: DayStats | null;
  shortestDay: DayStats | null;
  avgDayOver480: number | null;
  avgDayUnder480: number | null;
  avgDayAll: number | null;

  // Par jour de semaine
  busyDayOfWeek: string | null;
  lightDayOfWeek: string | null;

  // Totaux
  totalMinutes: number;
  totalHours: number;
  totalDays: number;
}

export interface NotionUser {
  id: string;
  name: string;
}

export interface AppConfig {
  token: string;
  databaseId: string;
}

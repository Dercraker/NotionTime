// Meeus/Jones/Butcher algorithm for Easter Sunday
function getEasterDate(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function toISO(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function getLuxembourgHolidays(year: number): Set<string> {
  const easter = getEasterDate(year);
  const holidays = new Set<string>([
    `${year}-01-01`, // Jour de l'An
    toISO(addDays(easter, 1)), // Lundi de Pâques
    `${year}-05-01`, // Fête du Travail
    toISO(addDays(easter, 39)), // Ascension
    toISO(addDays(easter, 50)), // Lundi de Pentecôte
    `${year}-06-23`, // Fête Nationale
    `${year}-08-15`, // Assomption
    `${year}-11-01`, // Toussaint
    `${year}-12-25`, // Noël
    `${year}-12-26`, // Saint-Étienne
  ]);
  return holidays;
}

const holidayCache = new Map<number, Set<string>>();

function getHolidaysForYear(year: number): Set<string> {
  if (!holidayCache.has(year)) {
    holidayCache.set(year, getLuxembourgHolidays(year));
  }
  return holidayCache.get(year)!;
}

export function isLuxembourgHoliday(dateStr: string): boolean {
  const year = parseInt(dateStr.slice(0, 4), 10);
  return getHolidaysForYear(year).has(dateStr);
}

export function isWeekend(dateStr: string): boolean {
  const d = new Date(dateStr + "T12:00:00");
  const day = d.getDay();
  return day === 0 || day === 6;
}

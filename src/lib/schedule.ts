import { formatTideSummaryInline } from './tides';

export type ShiftId = 'A' | 'B';
export type MyShiftFilter = 'ALL' | ShiftId;

export interface ScheduleConfig {
  anchorDate: string; // YYYY-MM-DD (Thursday when anchorEmbarkShift embarks)
  anchorEmbarkShift: ShiftId;
  hitchDays: number; // Default 14 (14x14)
  shiftAName: string;
  shiftBName: string;
}

export const DEFAULT_CONFIG: ScheduleConfig = {
  anchorDate: '2026-11-26',
  anchorEmbarkShift: 'B',
  hitchDays: 14,
  shiftAName: 'Turno A',
  shiftBName: 'Turno B',
};

export type ShiftDayStatus = 'onboard' | 'off' | 'embark' | 'disembark';

export interface DayScheduleInfo {
  dateStr: string; // YYYY-MM-DD
  weekdayIndex: number; // 0 (Sun) - 6 (Sat)
  isChangeover: boolean;
  onboardShift: ShiftId;
  offShift: ShiftId;
  embarkingShift: ShiftId | null;
  disembarkingShift: ShiftId | null;
  offsetInHitch: number; // 0..13
  dayOfHitch: number; // 1..14
  daysUntilNextChangeover: number; // 1..14
  hitchStart: string; // YYYY-MM-DD
  hitchEnd: string; // YYYY-MM-DD (next changeover date)
  nextChangeoverDate: string; // YYYY-MM-DD
  shiftStatus: Record<ShiftId, ShiftDayStatus>;
  holiday: BrazilianHoliday | null;
}

export interface HitchCycle {
  id: string;
  cycleNumber: number;
  shift: ShiftId;
  embarkDate: string; // YYYY-MM-DD
  disembarkDate: string; // YYYY-MM-DD
  durationDays: number;
  holidays: BrazilianHoliday[];
  status: 'past' | 'active' | 'upcoming';
}

export interface BrazilianHoliday {
  dateStr: string; // YYYY-MM-DD
  name: string;
  type: 'nacional' | 'facultativo';
}

const MS_PER_DAY = 86_400_000;

export const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const;

export const MONTH_SHORT_PT = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
] as const;

export const WEEKDAY_SHORT_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] as const;

export const WEEKDAY_FULL_PT = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
] as const;

export function toUTCDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1));
}

export function fromUTCDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(dateStr: string, days: number): string {
  const dt = toUTCDate(dateStr);
  dt.setUTCDate(dt.getUTCDate() + days);
  return fromUTCDate(dt);
}

export function diffDays(dateStrA: string, dateStrB: string): number {
  const a = toUTCDate(dateStrA).getTime();
  const b = toUTCDate(dateStrB).getTime();
  return Math.round((a - b) / MS_PER_DAY);
}

export function formatDateBR(dateStr: string): string {
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

export function formatShortDateBR(dateStr: string): string {
  const [, m, d] = dateStr.split('-');
  return `${d}/${m}`;
}

export function formatLongDateBR(dateStr: string): string {
  const dt = toUTCDate(dateStr);
  const wd = WEEKDAY_FULL_PT[dt.getUTCDay()];
  const day = dt.getUTCDate();
  const month = MONTH_NAMES_PT[dt.getUTCMonth()];
  const year = dt.getUTCFullYear();
  return `${wd}, ${day} de ${month} de ${year}`;
}

export function getShiftName(shift: ShiftId, config: ScheduleConfig): string {
  return shift === 'A' ? config.shiftAName : config.shiftBName;
}

export function getOtherShift(shift: ShiftId): ShiftId {
  return shift === 'A' ? 'B' : 'A';
}

/**
 * Anonymous Gregorian algorithm (Meeus/Jones/Butcher) for Easter Sunday.
 */
function getEasterSunday(year: number): string {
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
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

const holidayCache = new Map<number, Map<string, BrazilianHoliday>>();

export function getBrazilianHolidaysList(year: number): BrazilianHoliday[] {
  const map = getBrazilianHolidaysMap(year);
  return Array.from(map.values()).sort((a, b) => a.dateStr.localeCompare(b.dateStr));
}

export function getBrazilianHolidaysMap(year: number): Map<string, BrazilianHoliday> {
  const cached = holidayCache.get(year);
  if (cached) return cached;

  const easter = getEasterSunday(year);
  const carnivalTue = addDays(easter, -47);
  const goodFriday = addDays(easter, -2);
  const corpusChristi = addDays(easter, 60);

  const items: BrazilianHoliday[] = [
    { dateStr: `${year}-01-01`, name: 'Confraternização Universal', type: 'nacional' },
    { dateStr: carnivalTue, name: 'Carnaval', type: 'facultativo' },
    { dateStr: goodFriday, name: 'Sexta-feira Santa', type: 'nacional' },
    { dateStr: easter, name: 'Páscoa', type: 'facultativo' },
    { dateStr: `${year}-04-21`, name: 'Tiradentes', type: 'nacional' },
    { dateStr: `${year}-05-01`, name: 'Dia do Trabalho', type: 'nacional' },
    { dateStr: corpusChristi, name: 'Corpus Christi', type: 'facultativo' },
    { dateStr: `${year}-09-07`, name: 'Independência do Brasil', type: 'nacional' },
    { dateStr: `${year}-10-12`, name: 'Nossa Sra. Aparecida', type: 'nacional' },
    { dateStr: `${year}-11-02`, name: 'Finados', type: 'nacional' },
    { dateStr: `${year}-11-15`, name: 'Proclamação da República', type: 'nacional' },
    { dateStr: `${year}-11-20`, name: 'Consciência Negra', type: 'nacional' },
    { dateStr: `${year}-12-25`, name: 'Natal', type: 'nacional' },
  ];

  const map = new Map<string, BrazilianHoliday>();
  for (const h of items) {
    map.set(h.dateStr, h);
  }
  holidayCache.set(year, map);
  return map;
}

export function getDaySchedule(dateStr: string, config: ScheduleConfig = DEFAULT_CONFIG): DayScheduleInfo {
  const hitch = Math.max(1, config.hitchDays);
  const fullCycle = hitch * 2;
  const delta = diffDays(dateStr, config.anchorDate);
  const mod = ((delta % fullCycle) + fullCycle) % fullCycle;

  const isFirstHalf = mod < hitch;
  const onboardShift: ShiftId = isFirstHalf
    ? config.anchorEmbarkShift
    : getOtherShift(config.anchorEmbarkShift);
  const offShift: ShiftId = getOtherShift(onboardShift);

  const offsetInHitch = isFirstHalf ? mod : mod - hitch; // 0..13
  const isChangeover = offsetInHitch === 0;
  const embarkingShift: ShiftId | null = isChangeover ? onboardShift : null;
  const disembarkingShift: ShiftId | null = isChangeover ? offShift : null;

  const hitchStart = addDays(dateStr, -offsetInHitch);
  const hitchEnd = addDays(hitchStart, hitch);
  const daysUntilNextChangeover = hitch - offsetInHitch;

  const shiftStatus: Record<ShiftId, ShiftDayStatus> = {
    A: 'off',
    B: 'off',
  };

  if (isChangeover) {
    shiftStatus[onboardShift] = 'embark';
    shiftStatus[offShift] = 'disembark';
  } else {
    shiftStatus[onboardShift] = 'onboard';
    shiftStatus[offShift] = 'off';
  }

  const dt = toUTCDate(dateStr);
  const year = dt.getUTCFullYear();
  const holiday = getBrazilianHolidaysMap(year).get(dateStr) ?? null;

  return {
    dateStr,
    weekdayIndex: dt.getUTCDay(),
    isChangeover,
    onboardShift,
    offShift,
    embarkingShift,
    disembarkingShift,
    offsetInHitch,
    dayOfHitch: offsetInHitch + 1,
    daysUntilNextChangeover,
    hitchStart,
    hitchEnd,
    nextChangeoverDate: hitchEnd,
    shiftStatus,
    holiday,
  };
}

/**
 * Generates the 42-day (6x7) calendar grid for a given year & month (0-indexed month).
 */
export function getMonthGrid(
  year: number,
  monthIndex: number,
  config: ScheduleConfig
): Array<{ dateStr: string; inCurrentMonth: boolean; info: DayScheduleInfo }> {
  const firstDay = new Date(Date.UTC(year, monthIndex, 1));
  const startWeekday = firstDay.getUTCDay(); // 0=Sun
  const startStr = addDays(fromUTCDate(firstDay), -startWeekday);

  const cells: Array<{ dateStr: string; inCurrentMonth: boolean; info: DayScheduleInfo }> = [];
  for (let i = 0; i < 42; i++) {
    const dateStr = addDays(startStr, i);
    const dt = toUTCDate(dateStr);
    const inCurrentMonth = dt.getUTCFullYear() === year && dt.getUTCMonth() === monthIndex;
    cells.push({
      dateStr,
      inCurrentMonth,
      info: getDaySchedule(dateStr, config),
    });
  }
  return cells;
}

/**
 * Generates all 14-day boarding cycles that overlap with the selected year.
 */
export function getYearCycles(
  year: number,
  config: ScheduleConfig,
  todayStr: string = getTodayISO()
): HitchCycle[] {
  const jan1 = `${year}-01-01`;
  const dec31 = `${year}-12-31`;
  const hitch = Math.max(1, config.hitchDays);

  // Find the hitch starting on or before Jan 1
  const jan1Info = getDaySchedule(jan1, config);
  let cursor = jan1Info.hitchStart;

  const holidaysYear = getBrazilianHolidaysMap(year);
  const holidaysPrev = getBrazilianHolidaysMap(year - 1);
  const holidaysNext = getBrazilianHolidaysMap(year + 1);

  const cycles: HitchCycle[] = [];
  let idx = 1;

  while (cursor <= dec31) {
    const info = getDaySchedule(cursor, config);
    const embarkDate = info.hitchStart;
    const disembarkDate = info.hitchEnd;

    // Collect holidays occurring from embarkDate (inclusive) to disembarkDate (exclusive of disembark day or inclusive? Let's include embarkDate..disembarkDate-1 and also note if holiday falls on changeover)
    const cycleHolidays: BrazilianHoliday[] = [];
    for (let d = 0; d < hitch; d++) {
      const ds = addDays(embarkDate, d);
      const y = Number(ds.slice(0, 4));
      const h =
        (y === year ? holidaysYear : y === year - 1 ? holidaysPrev : holidaysNext).get(ds) ?? null;
      if (h) cycleHolidays.push(h);
    }

    let status: 'past' | 'active' | 'upcoming' = 'upcoming';
    if (todayStr >= disembarkDate) {
      status = 'past';
    } else if (todayStr >= embarkDate && todayStr < disembarkDate) {
      status = 'active';
    }

    cycles.push({
      id: `${embarkDate}-${info.onboardShift}`,
      cycleNumber: idx++,
      shift: info.onboardShift,
      embarkDate,
      disembarkDate,
      durationDays: hitch,
      holidays: cycleHolidays,
      status,
    });

    cursor = disembarkDate;
  }

  return cycles;
}

/**
 * Generates N consecutive 14-day boarding cycles starting from the active cycle containing fromDateStr.
 */
export function getUpcomingCycles(
  fromDateStr: string,
  count: number,
  config: ScheduleConfig,
  todayStr: string = getTodayISO()
): HitchCycle[] {
  const hitch = Math.max(1, config.hitchDays);
  const startInfo = getDaySchedule(fromDateStr, config);
  let cursor = startInfo.hitchStart;

  const cycles: HitchCycle[] = [];
  for (let i = 0; i < count; i++) {
    const info = getDaySchedule(cursor, config);
    const embarkDate = info.hitchStart;
    const disembarkDate = info.hitchEnd;

    const cycleHolidays: BrazilianHoliday[] = [];
    for (let d = 0; d < hitch; d++) {
      const ds = addDays(embarkDate, d);
      const y = Number(ds.slice(0, 4));
      const h = getBrazilianHolidaysMap(y).get(ds) ?? null;
      if (h) cycleHolidays.push(h);
    }

    let status: 'past' | 'active' | 'upcoming' = 'upcoming';
    if (todayStr >= disembarkDate) {
      status = 'past';
    } else if (todayStr >= embarkDate && todayStr < disembarkDate) {
      status = 'active';
    }

    cycles.push({
      id: `${embarkDate}-${info.onboardShift}`,
      cycleNumber: i + 1,
      shift: info.onboardShift,
      embarkDate,
      disembarkDate,
      durationDays: hitch,
      holidays: cycleHolidays,
      status,
    });

    cursor = disembarkDate;
  }

  return cycles;
}

export function getNextEventForShift(
  fromDateStr: string,
  shift: ShiftId,
  config: ScheduleConfig
): {
  type: 'disembark' | 'embark';
  dateStr: string;
  daysUntil: number;
} {
  const info = getDaySchedule(fromDateStr, config);
  if (info.onboardShift === shift) {
    return {
      type: 'disembark',
      dateStr: info.hitchEnd,
      daysUntil: info.daysUntilNextChangeover,
    };
  }
  return {
    type: 'embark',
    dateStr: info.hitchEnd,
    daysUntil: info.daysUntilNextChangeover,
  };
}

/**
 * Generates an RFC 5545 .ics calendar file for the given year & shift filter.
 */
export function generateICS(
  year: number,
  shiftFilter: MyShiftFilter,
  config: ScheduleConfig
): string {
  const cycles = getYearCycles(year, config).filter(
    (c) => shiftFilter === 'ALL' || c.shift === shiftFilter
  );

  const nowStamp = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Setor de Operacoes//Turnos A e B//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:Setor de Operações — Turnos A e B (${year})`,
  ];

  const toICSDate = (dateStr: string) => dateStr.replace(/-/g, '');

  for (const cycle of cycles) {
    const shiftLabel = getShiftName(cycle.shift, config);
    const embarkTides = formatTideSummaryInline(cycle.embarkDate);
    const disembarkTides = formatTideSummaryInline(cycle.disembarkDate);

    // 1. All-day multi-day span for the boarding period
    lines.push(
      'BEGIN:VEVENT',
      `UID:escala14x14-periodo-${cycle.embarkDate}-${cycle.shift}@escala14x14.app`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART;VALUE=DATE:${toICSDate(cycle.embarkDate)}`,
      `DTEND;VALUE=DATE:${toICSDate(cycle.disembarkDate)}`,
      `SUMMARY:${shiftLabel} Embarcado (Setor de Operações)`,
      `DESCRIPTION:Embarque em ${formatDateBR(cycle.embarkDate)} e desembarque em ${formatDateBR(cycle.disembarkDate)} (Quinta-feira).`,
      'END:VEVENT'
    );

    // 2. Specific changeover event on embarkation day
    lines.push(
      'BEGIN:VEVENT',
      `UID:escala14x14-embarque-${cycle.embarkDate}-${cycle.shift}@escala14x14.app`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART;VALUE=DATE:${toICSDate(cycle.embarkDate)}`,
      `DTEND;VALUE=DATE:${toICSDate(addDays(cycle.embarkDate, 1))}`,
      `SUMMARY:Embarque ${shiftLabel}`,
      `DESCRIPTION:Dia de troca às quintas-feiras. ${shiftLabel} embarca para período de ${cycle.durationDays} dias.${embarkTides ? `\\nMarés Areia Branca (TERMISA): ${embarkTides}` : ''}`,
      'END:VEVENT'
    );

    // 3. Specific disembarkation event
    lines.push(
      'BEGIN:VEVENT',
      `UID:escala14x14-desembarque-${cycle.disembarkDate}-${cycle.shift}@escala14x14.app`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART;VALUE=DATE:${toICSDate(cycle.disembarkDate)}`,
      `DTEND;VALUE=DATE:${toICSDate(addDays(cycle.disembarkDate, 1))}`,
      `SUMMARY:Desembarque ${shiftLabel}`,
      `DESCRIPTION:Encerramento do período embarcado (${formatDateBR(cycle.embarkDate)} a ${formatDateBR(cycle.disembarkDate)}).${disembarkTides ? `\\nMarés Areia Branca (TERMISA): ${disembarkTides}` : ''}`,
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

/**
 * Generates a UTF-8 CSV file of all boardings and disembarkations for the given year.
 */
export function generateCSV(
  year: number,
  shiftFilter: MyShiftFilter,
  config: ScheduleConfig
): string {
  const cycles = getYearCycles(year, config).filter(
    (c) => shiftFilter === 'ALL' || c.shift === shiftFilter
  );

  const header = [
    'Ciclo',
    'Turno',
    'Embarque (Quinta)',
    'Mares Embarque (Areia Branca)',
    'Desembarque (Quinta)',
    'Mares Desembarque (Areia Branca)',
    'Dias',
    'Feriados no Periodo',
  ];
  const rows = cycles.map((c) => [
    String(c.cycleNumber),
    getShiftName(c.shift, config),
    formatDateBR(c.embarkDate),
    formatTideSummaryInline(c.embarkDate) ?? '—',
    formatDateBR(c.disembarkDate),
    formatTideSummaryInline(c.disembarkDate) ?? '—',
    String(c.durationDays),
    c.holidays.map((h) => `${h.name} (${formatShortDateBR(h.dateStr)})`).join(' | ') || 'Nenhum',
  ]);

  const escapeCSV = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const csvLines = [header.map(escapeCSV).join(';'), ...rows.map((r) => r.map(escapeCSV).join(';'))];

  return '\uFEFF' + csvLines.join('\r\n');
}

export function triggerDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

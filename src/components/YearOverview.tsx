import { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  MONTH_NAMES_PT,
  MyShiftFilter,
  ScheduleConfig,
  getMonthGrid,
  getShiftName,
} from '../lib/schedule';

interface YearOverviewProps {
  year: number;
  todayStr: string;
  myShift: MyShiftFilter;
  config: ScheduleConfig;
  onChangeYear: (year: number) => void;
  onJumpToDate: (dateStr: string) => void;
}

const WEEKDAY_INITIALS = ['Do', 'Se', 'Te', 'Qa', 'Qi', 'Sx', 'Sá'] as const;

export function YearOverview({
  year,
  todayStr,
  myShift,
  config,
  onChangeYear,
  onJumpToDate,
}: YearOverviewProps) {
  const monthsData = useMemo(() => {
    return Array.from({ length: 12 }, (_, m) => ({
      monthIndex: m,
      cells: getMonthGrid(year, m, config),
    }));
  }, [year, config]);

  const shiftAName = getShiftName('A', config);
  const shiftBName = getShiftName('B', config);

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Visão Anual{' '}
            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {year}
            </span>
          </h2>
          <div className="flex items-center gap-1 no-print">
            <button
              type="button"
              onClick={() => onChangeYear(year - 1)}
              aria-label="Ano anterior"
              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-0.5 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {[2026, 2027, 2028].map((y) => (
                <button
                  key={y}
                  type="button"
                  onClick={() => onChangeYear(y)}
                  className={`px-2 py-1 text-xs font-mono tabular-nums font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    y === year
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {y}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onChangeYear(year + 1)}
              aria-label="Próximo ano"
              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span className="w-2.5 h-2.5 rounded-xs bg-blue-600 dark:bg-blue-500" aria-hidden="true" />
            <span>{shiftAName}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-600 dark:bg-amber-500" aria-hidden="true" />
            <span>{shiftBName}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span className="w-2.5 h-2.5 rounded-xs border border-slate-900 dark:border-slate-200 bg-slate-200 dark:bg-slate-700" aria-hidden="true" />
            <span>Quinta de troca</span>
          </span>
        </div>
      </div>

      {/* 12-Month Matrix */}
      <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {monthsData.map(({ monthIndex, cells }) => (
          <div key={monthIndex} className="space-y-2">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {MONTH_NAMES_PT[monthIndex]}
              </h3>
              <span className="font-mono tabular-nums text-[11px] text-slate-400 dark:text-slate-500">
                {String(monthIndex + 1).padStart(2, '0')}/{year}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-0.5 text-center">
              {WEEKDAY_INITIALS.map((label, i) => (
                <div
                  key={`${monthIndex}-w-${i}`}
                  className={`text-[10px] font-medium py-0.5 ${
                    i === 4
                      ? 'text-slate-900 dark:text-slate-200 font-semibold'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {label}
                </div>
              ))}

              {cells.map(({ dateStr, inCurrentMonth, info }) => {
                if (!inCurrentMonth) {
                  return <div key={dateStr} className="h-7" aria-hidden="true" />;
                }

                const dayNum = Number(dateStr.slice(8, 10));
                const isToday = dateStr === todayStr;
                const isB = info.onboardShift === 'B';
                const dimmed =
                  myShift !== 'ALL' && !info.isChangeover && info.onboardShift !== myShift;

                let cellStyle = '';
                if (isToday) {
                  cellStyle =
                    'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 font-bold';
                } else if (info.isChangeover) {
                  cellStyle =
                    'bg-slate-200/90 dark:bg-slate-700 text-slate-900 dark:text-slate-100 font-semibold ring-1 ring-inset ring-slate-400 dark:ring-slate-500';
                } else if (dimmed) {
                  cellStyle = 'text-slate-400 dark:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800';
                } else if (isB) {
                  cellStyle =
                    'bg-amber-100/80 dark:bg-amber-900/40 text-amber-900 dark:text-amber-200 hover:bg-amber-200/80 dark:hover:bg-amber-900/60';
                } else {
                  cellStyle =
                    'bg-blue-200/90 dark:bg-blue-600/45 text-blue-950 dark:text-blue-100 font-medium hover:bg-blue-300/90 dark:hover:bg-blue-600/65';
                }

                return (
                  <button
                    key={dateStr}
                    type="button"
                    onClick={() => onJumpToDate(dateStr)}
                    title={`${dayNum}/${monthIndex + 1}/${year} · ${
                      info.isChangeover
                        ? `Troca: ${getShiftName(info.disembarkingShift!, config)} desembarca / ${getShiftName(info.embarkingShift!, config)} embarca`
                        : `${getShiftName(info.onboardShift, config)} embarcado (D${info.dayOfHitch})`
                    }${info.holiday ? ` · ${info.holiday.name}` : ''}`}
                    className={`h-7 rounded-xs text-[11px] font-mono tabular-nums flex items-center justify-center relative transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-600 ${cellStyle}`}
                  >
                    {dayNum}
                    {info.holiday && !isToday && (
                      <span
                        className="absolute bottom-0.5 right-0.5 w-1 h-1 rounded-full bg-rose-600 dark:bg-rose-400"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

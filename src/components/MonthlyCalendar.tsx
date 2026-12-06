import { useMemo } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  MONTH_NAMES_PT,
  MyShiftFilter,
  ScheduleConfig,
  WEEKDAY_SHORT_PT,
  formatLongDateBR,
  getMonthGrid,
  getShiftName,
} from '../lib/schedule';
import { formatTideTimesShort, getDayTides } from '../lib/tides';

interface MonthlyCalendarProps {
  year: number;
  monthIndex: number;
  selectedDate: string;
  todayStr: string;
  myShift: MyShiftFilter;
  config: ScheduleConfig;
  onChangeMonth: (year: number, monthIndex: number) => void;
  onSelectDate: (dateStr: string) => void;
  onJumpToday: () => void;
}

export function MonthlyCalendar({
  year,
  monthIndex,
  selectedDate,
  todayStr,
  myShift,
  config,
  onChangeMonth,
  onSelectDate,
  onJumpToday,
}: MonthlyCalendarProps) {
  const cells = useMemo(
    () => getMonthGrid(year, monthIndex, config),
    [year, monthIndex, config]
  );

  const handlePrevMonth = () => {
    if (monthIndex === 0) {
      onChangeMonth(year - 1, 11);
    } else {
      onChangeMonth(year, monthIndex - 1);
    }
  };

  const handleNextMonth = () => {
    if (monthIndex === 11) {
      onChangeMonth(year + 1, 0);
    } else {
      onChangeMonth(year, monthIndex + 1);
    }
  };

  const handleSelectCell = (dateStr: string) => {
    onSelectDate(dateStr);
    const cellYear = Number(dateStr.slice(0, 4));
    const cellMonth = Number(dateStr.slice(5, 7)) - 1;
    if (cellYear !== year || cellMonth !== monthIndex) {
      onChangeMonth(cellYear, cellMonth);
    }
  };

  const shiftAName = getShiftName('A', config);
  const shiftBName = getShiftName('B', config);

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      {/* Toolbar */}
      <div className="px-3 py-2.5 sm:px-5 sm:py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5 sm:gap-4">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
            {MONTH_NAMES_PT[monthIndex]}{' '}
            <span className="font-mono tabular-nums font-medium text-slate-500 dark:text-slate-400">
              {year}
            </span>
          </h2>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Mês anterior"
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Próximo mês"
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={onJumpToday}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            Hoje
          </button>
        </div>

        {/* Unboxed Legend */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span
              className="w-2.5 h-2.5 rounded-xs bg-blue-600 dark:bg-blue-500 shrink-0"
              aria-hidden="true"
            />
            <span>{shiftAName}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span
              className="w-2.5 h-2.5 rounded-xs bg-amber-600 dark:bg-amber-500 shrink-0"
              aria-hidden="true"
            />
            <span>{shiftBName}</span>
          </span>
          <span className="text-slate-400 dark:text-slate-500" aria-hidden="true">
            ·
          </span>
          <span className="whitespace-nowrap">↑ Embarque / ↓ Desembarque (Qui)</span>
          <span className="text-slate-400 dark:text-slate-500" aria-hidden="true">
            ·
          </span>
          <span className="whitespace-nowrap">
            <span className="font-mono font-semibold text-sky-700 dark:text-sky-400">PM</span>{' '}
            Preamar /{' '}
            <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">BM</span>{' '}
            Baixa-mar
          </span>
        </div>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60">
        {WEEKDAY_SHORT_PT.map((day, idx) => (
          <div
            key={day}
            className={`px-2 py-2.5 text-center text-xs font-medium ${
              idx === 4
                ? 'text-slate-900 dark:text-slate-100 font-semibold'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {day}
            {idx === 4 && (
              <span className="hidden sm:inline text-slate-400 dark:text-slate-500 font-normal">
                {' '}
                · Troca
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Calendar Cells */}
      <div className="grid grid-cols-7 divide-x divide-y divide-slate-200 dark:divide-slate-800">
        {cells.map(({ dateStr, inCurrentMonth, info }) => {
          const isToday = dateStr === todayStr;
          const isSelected = dateStr === selectedDate;
          const dayNum = Number(dateStr.slice(8, 10));

          const isB = info.onboardShift === 'B';
          const dimmedByMyShift =
            myShift !== 'ALL' && !info.isChangeover && info.onboardShift !== myShift;

          const surfaceClass = info.isChangeover
            ? myShift === 'B'
              ? inCurrentMonth
                ? 'bg-amber-100/75 dark:bg-amber-900/35'
                : 'bg-amber-100/55 dark:bg-amber-900/25'
              : myShift === 'A'
              ? inCurrentMonth
                ? 'bg-blue-100/90 dark:bg-blue-900/45'
                : 'bg-blue-100/65 dark:bg-blue-900/30'
              : info.disembarkingShift === 'B'
              ? inCurrentMonth
                ? 'bg-linear-to-b from-amber-100/80 to-blue-100/90 dark:from-amber-900/35 dark:to-blue-900/45'
                : 'bg-linear-to-b from-amber-100/55 to-blue-100/65 dark:from-amber-900/25 dark:to-blue-900/30'
              : inCurrentMonth
              ? 'bg-linear-to-b from-blue-100/90 to-amber-100/80 dark:from-blue-900/45 dark:to-amber-900/35'
              : 'bg-linear-to-b from-blue-100/65 to-amber-100/55 dark:from-blue-900/30 dark:to-amber-900/25'
            : dimmedByMyShift
            ? inCurrentMonth
              ? 'bg-white dark:bg-slate-900'
              : 'bg-slate-50/60 dark:bg-slate-950/40'
            : isB
            ? inCurrentMonth
              ? 'bg-amber-100/75 dark:bg-amber-900/35'
              : 'bg-amber-100/55 dark:bg-amber-900/25'
            : inCurrentMonth
            ? 'bg-blue-100 dark:bg-blue-900/50'
            : 'bg-blue-100/65 dark:bg-blue-900/30';

          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => handleSelectCell(dateStr)}
              aria-label={`${formatLongDateBR(dateStr)} - ${
                info.isChangeover
                  ? `Troca: ${getShiftName(info.disembarkingShift!, config)} desembarca, ${getShiftName(info.embarkingShift!, config)} embarca`
                  : `${getShiftName(info.onboardShift, config)} embarcado dia ${info.dayOfHitch}`
              }`}
              className={`relative min-h-[72px] sm:min-h-[108px] p-1 sm:p-2.5 text-left flex flex-col justify-between transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-slate-700 dark:focus-visible:ring-slate-300 ${surfaceClass} ${
                isSelected
                  ? 'ring-2 ring-inset ring-slate-900 dark:ring-slate-100 z-10'
                  : dimmedByMyShift
                  ? 'hover:bg-slate-100/80 dark:hover:bg-slate-800/50'
                  : info.isChangeover
                  ? 'hover:brightness-[0.97] dark:hover:brightness-110'
                  : isB
                  ? 'hover:bg-amber-200/70 dark:hover:bg-amber-900/50'
                  : 'hover:bg-blue-200/80 dark:hover:bg-blue-900/70'
              }`}
            >
              {/* Top row: Day number + Hitch day counter */}
              <div className="flex items-start justify-between gap-1 w-full">
                <span
                  className={`inline-flex items-center justify-center font-mono tabular-nums text-xs sm:text-sm font-semibold w-6 h-6 rounded-md ${
                    isToday
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950'
                      : inCurrentMonth
                      ? 'text-slate-900 dark:text-slate-100'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {dayNum}
                </span>

                {!info.isChangeover && (
                  <span
                    className={`font-mono tabular-nums text-[10px] sm:text-[11px] ${
                      !inCurrentMonth ? 'opacity-75 ' : ''
                    }${
                      dimmedByMyShift
                        ? 'text-slate-400 dark:text-slate-600'
                        : isB
                        ? 'text-amber-700/90 dark:text-amber-400/90 font-medium'
                        : 'text-blue-700 dark:text-blue-300 font-semibold'
                    }`}
                  >
                    D{info.dayOfHitch}
                  </span>
                )}
              </div>

              {/* Middle: Holiday name if present */}
              {info.holiday && (
                <div
                  className={`text-[10px] leading-tight text-rose-700 dark:text-rose-400 font-medium truncate w-full mt-0.5 ${
                    !inCurrentMonth ? 'opacity-80' : ''
                  }`}
                  title={info.holiday.name}
                >
                  {info.holiday.name}
                </div>
              )}

              {/* Bottom: Shift label or Changeover dual marker + Tides */}
              <div className={`mt-auto pt-1.5 w-full ${!inCurrentMonth ? 'opacity-85' : ''}`}>
                {info.isChangeover ? (
                  (() => {
                    const dayTides = getDayTides(dateStr);
                    return (
                      <div className="space-y-0.5 text-[10px] sm:text-[11px] font-medium leading-tight">
                        <div
                          className={`flex items-center gap-0.5 truncate ${
                            info.disembarkingShift === 'B'
                              ? 'text-amber-800 dark:text-amber-300'
                              : 'text-blue-700 dark:text-blue-300'
                          }`}
                        >
                          <ArrowDownLeft className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span className="truncate">{info.disembarkingShift} Des.</span>
                        </div>
                        <div
                          className={`flex items-center gap-0.5 truncate font-semibold ${
                            info.embarkingShift === 'B'
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-blue-600 dark:text-blue-400'
                          }`}
                        >
                          <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span className="truncate">{info.embarkingShift} Emb.</span>
                        </div>
                        {dayTides && (
                          <div className="pt-1 mt-1 border-t border-slate-300/60 dark:border-slate-700/80 space-y-0.5 font-mono tabular-nums text-[9px] sm:text-[10px] leading-tight">
                            <div className="truncate text-sky-800 dark:text-sky-300">
                              <span className="font-semibold">PM</span>{' '}
                              {formatTideTimesShort(dayTides.preamares)}
                            </div>
                            <div className="truncate text-slate-600 dark:text-slate-400">
                              <span className="font-semibold">BM</span>{' '}
                              {formatTideTimesShort(dayTides.baixamares)}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()
                ) : (
                  <div
                    className={`text-[10px] sm:text-[11px] font-medium truncate ${
                      dimmedByMyShift
                        ? 'text-slate-400 dark:text-slate-500'
                        : isB
                        ? 'text-amber-800 dark:text-amber-300 font-semibold'
                        : 'text-blue-700 dark:text-blue-300 font-semibold'
                    }`}
                  >
                    {dimmedByMyShift ? (
                      'Folga'
                    ) : (
                      <>
                        <span className="sm:hidden">{isB ? 'T. B' : 'T. A'}</span>
                        <span className="hidden sm:inline">
                          {isB ? shiftBName : shiftAName}
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

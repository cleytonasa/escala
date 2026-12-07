import {
  DayScheduleInfo,
  MyShiftFilter,
  ScheduleConfig,
  formatDateBR,
  formatShortDateBR,
  getNextEventForShift,
  getShiftName,
} from '../lib/schedule';
import { formatTideTimesShort, getDayTides } from '../lib/tides';

interface OverviewStripProps {
  todayInfo: DayScheduleInfo;
  myShift: MyShiftFilter;
  config: ScheduleConfig;
  onJumpToDate: (dateStr: string) => void;
}

export function OverviewStrip({
  todayInfo,
  myShift,
  config,
  onJumpToDate,
}: OverviewStripProps) {
  const onboardName = getShiftName(todayInfo.onboardShift, config);
  const offName = getShiftName(todayInfo.offShift, config);

  const isBOnboard = todayInfo.onboardShift === 'B';

  const personalShift = myShift === 'ALL' ? todayInfo.onboardShift : myShift;
  const personalName = getShiftName(personalShift, config);
  const personalNext = getNextEventForShift(todayInfo.dateStr, personalShift, config);
  const personalIsOnboard = todayInfo.onboardShift === personalShift;
  const nextChangeoverTides = getDayTides(todayInfo.nextChangeoverDate);

  const daysRemaining = personalNext.daysUntil;
  const countdownLabel =
    personalNext.type === 'disembark'
      ? daysRemaining === 1
        ? 'Resta 1 dia para o fim do embarque'
        : `Restam ${daysRemaining} dias para o fim do embarque`
      : daysRemaining === 1
      ? 'Falta 1 dia para o embarque'
      : `Faltam ${daysRemaining} dias para o embarque`;

  return (
    <section
      aria-label="Resumo operacional de hoje"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
    >
      <div className="grid grid-cols-2 md:grid-cols-3">
        {/* KPI 1: Onboard Today */}
        <div className="p-3 sm:p-4 xl:p-5 border-b border-r border-slate-200 dark:border-slate-800 md:border-b-0 flex flex-col justify-between gap-1 sm:gap-2">
          <div className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
            Hoje · {formatShortDateBR(todayInfo.dateStr)}
          </div>
          <div className="flex items-baseline justify-between gap-1.5">
            <span
              className={`text-base sm:text-xl xl:text-2xl font-semibold tracking-tight font-display truncate ${
                isBOnboard
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-blue-600 dark:text-blue-400'
              }`}
            >
              {onboardName}
            </span>
            <span className="font-mono tabular-nums text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0">
              D{todayInfo.dayOfHitch}/{config.hitchDays}
            </span>
          </div>
          <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
            <span className="hidden sm:inline">{offName} folga · </span>
            {formatShortDateBR(todayInfo.hitchStart)} a {formatShortDateBR(todayInfo.hitchEnd)}
          </div>
        </div>

        {/* KPI 3 (placed 2nd on mobile for tight 2-col Row 1, 3rd on md+) */}
        <div className="p-3 sm:p-4 xl:p-5 border-b border-slate-200 dark:border-slate-800 md:border-b-0 md:order-3 flex flex-col justify-between gap-1 sm:gap-2">
          <div className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
            {myShift === 'ALL' ? `Turno ativo · ${personalName}` : `Meu turno · ${personalName}`}
          </div>
          <div className="flex items-baseline justify-between gap-1.5">
            <span className="text-base sm:text-xl xl:text-2xl font-semibold tracking-tight font-display text-slate-900 dark:text-slate-100 truncate">
              {todayInfo.isChangeover
                ? personalIsOnboard
                  ? 'Embarque'
                  : 'Desembarque'
                : personalIsOnboard
                ? 'Embarcado'
                : 'Folga'}
            </span>
            <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0">
              {daysRemaining}d
            </span>
          </div>
          <div className="space-y-0.5">
            <div className="text-[11px] sm:text-xs font-medium text-slate-700 dark:text-slate-300 leading-snug">
              {countdownLabel}
            </div>
            <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
              {personalNext.type === 'disembark' ? 'Desemb.' : 'Emb.'}{' '}
              <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                <span className="sm:hidden">{formatShortDateBR(personalNext.dateStr)}</span>
                <span className="hidden sm:inline">{formatDateBR(personalNext.dateStr)}</span>
              </span>
            </div>
          </div>
        </div>

        {/* KPI 2: Next Thursday Changeover (full-width compact row on mobile, 2nd col on md+) */}
        <div className="col-span-2 md:col-span-1 p-3 sm:p-4 xl:p-5 md:border-r border-slate-200 dark:border-slate-800 md:order-2 flex flex-col justify-between gap-1 sm:gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">
              Próxima troca de turno
            </span>
            <span className="sm:hidden font-mono tabular-nums text-xs font-medium text-slate-700 dark:text-slate-300">
              {todayInfo.daysUntilNextChangeover === 1
                ? 'Amanhã'
                : `Em ${todayInfo.daysUntilNextChangeover} dias`}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <button
              type="button"
              onClick={() => onJumpToDate(todayInfo.nextChangeoverDate)}
              className="text-base sm:text-xl xl:text-2xl font-semibold tracking-tight font-mono tabular-nums text-slate-900 dark:text-slate-100 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 rounded text-left whitespace-nowrap"
              title="Ir para o dia da próxima troca no calendário"
            >
              Qui, {formatShortDateBR(todayInfo.nextChangeoverDate)}
            </button>
            <span className="hidden sm:inline font-mono tabular-nums text-sm font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
              {todayInfo.daysUntilNextChangeover === 1
                ? 'Amanhã'
                : `Em ${todayInfo.daysUntilNextChangeover} dias`}
            </span>
            <span className="sm:hidden text-[11px] text-slate-600 dark:text-slate-400 truncate">
              {onboardName} des. · {offName} emb.
            </span>
          </div>
          <div className="space-y-0.5 sm:space-y-1">
            <div className="hidden sm:block text-xs text-slate-600 dark:text-slate-400">
              {onboardName} desembarca · {offName} embarca
            </div>
            {nextChangeoverTides && (
              <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 flex flex-wrap gap-x-2.5 gap-y-0.5">
                <span>
                  <span className="text-sky-700 dark:text-sky-400 font-semibold">PM</span>{' '}
                  {formatTideTimesShort(nextChangeoverTides.preamares)}
                </span>
                <span>
                  <span className="text-slate-600 dark:text-slate-300 font-semibold">BM</span>{' '}
                  {formatTideTimesShort(nextChangeoverTides.baixamares)}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

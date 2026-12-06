import { useEffect, useMemo, useState } from 'react';
import { Download, Menu, Moon, Sun, X } from 'lucide-react';
import { MonthlyCalendar } from './components/MonthlyCalendar';
import { OverviewStrip } from './components/OverviewStrip';
import {
  OfflineIndicator,
  PWAInstallBanner,
  PWAInstallButton,
} from './components/PWAInstallPrompt';
import { YearOverview } from './components/YearOverview';
import {
  DEFAULT_CONFIG,
  MyShiftFilter,
  formatDateBR,
  generateICS,
  getDaySchedule,
  getShiftName,
  getTodayISO,
  triggerDownload,
} from './lib/schedule';

type ViewId = 'calendar' | 'year';
export type ThemePreference = 'light' | 'dark' | 'system';

const STORAGE_KEYS = {
  myShift: 'escala14x14_myshift_v1',
  theme: 'escala14x14_theme_v1',
} as const;

function loadStoredJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [todayStr, setTodayStr] = useState<string>(() => getTodayISO());
  const config = DEFAULT_CONFIG;

  const [myShift, setMyShift] = useState<MyShiftFilter>(() =>
    loadStoredJSON<MyShiftFilter>(STORAGE_KEYS.myShift, 'B')
  );
  const [themePref, setThemePref] = useState<ThemePreference>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      if (saved === 'dark' || saved === 'light' || saved === 'system') {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'light';
  });

  const [systemDark, setSystemDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const isDark = themePref === 'dark' || (themePref === 'system' && systemDark);

  const [activeView, setActiveView] = useState<ViewId>('calendar');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [viewYear, setViewYear] = useState<number>(() => Number(todayStr.slice(0, 4)));
  const [viewMonth, setViewMonth] = useState<number>(() => Number(todayStr.slice(5, 7)) - 1);
  const [selectedDate, setSelectedDate] = useState<string>(() => todayStr);

  // Keep today's date live and automatically selected whenever the app reopens on a new day
  useEffect(() => {
    const syncCurrentDate = () => {
      const freshToday = getTodayISO();
      setTodayStr((prev) => {
        if (prev !== freshToday) {
          setViewYear(Number(freshToday.slice(0, 4)));
          setViewMonth(Number(freshToday.slice(5, 7)) - 1);
          setSelectedDate(freshToday);
          return freshToday;
        }
        return prev;
      });
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncCurrentDate();
      }
    };

    window.addEventListener('focus', syncCurrentDate);
    document.addEventListener('visibilitychange', handleVisibility);
    const interval = window.setInterval(syncCurrentDate, 60_000);

    return () => {
      window.removeEventListener('focus', syncCurrentDate);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, themePref);
    } catch {
      // ignore
    }
  }, [isDark, themePref]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.myShift, JSON.stringify(myShift));
    } catch {
      // ignore
    }
  }, [myShift]);

  const todayInfo = useMemo(() => getDaySchedule(todayStr, config), [todayStr, config]);

  const handleJumpToDate = (dateStr: string) => {
    const y = Number(dateStr.slice(0, 4));
    const m = Number(dateStr.slice(5, 7)) - 1;
    setViewYear(y);
    setViewMonth(m);
    setSelectedDate(dateStr);
    setActiveView('calendar');
    setMobileMenuOpen(false);
  };

  const handleJumpToday = () => {
    const freshToday = getTodayISO();
    setTodayStr(freshToday);
    setViewYear(Number(freshToday.slice(0, 4)));
    setViewMonth(Number(freshToday.slice(5, 7)) - 1);
    setSelectedDate(freshToday);
  };

  const handleExportICS = () => {
    const ics = generateICS(viewYear, myShift, config);
    const suffix = myShift === 'ALL' ? 'A-e-B' : `Turno-${myShift}`;
    triggerDownload(ics, `escala-tsi-${viewYear}-${suffix}.ics`, 'text/calendar;charset=utf-8;');
  };

  const navItems: Array<{ id: ViewId; label: string }> = [
    { id: 'calendar', label: 'Calendário' },
    { id: 'year', label: 'Anual' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Compact 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 h-13 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800 no-print">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveView('calendar');
              setMobileMenuOpen(false);
            }}
            className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            Escala TSI
          </button>

          {/* Zone 2: Compact Single-Line Text Nav Links */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-6 h-full"
          >
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`relative h-full inline-flex items-center text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-slate-900 dark:text-slate-100'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-slate-900 dark:bg-slate-100"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme Toggle + Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setThemePref(isDark ? 'light' : 'dark')}
              aria-label={isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
              title={isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">Claro</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-slate-600 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">Escuro</span>
                </>
              )}
            </button>

            <PWAInstallButton />

            <button
              type="button"
              onClick={handleExportICS}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Exportar .ics</span>
              <span className="sm:hidden">.ics</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Compact Mobile Nav Dropdown */}
        {mobileMenuOpen && (
          <nav
            aria-label="Navegação móvel"
            className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-2 flex items-center gap-2 overflow-x-auto"
          >
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveView(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-3 sm:py-5 space-y-3 sm:space-y-5">
        {/* Compact Workspace Controls Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 text-xs no-print">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              Escala TSI
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Turno Atual:{' '}
              <span
                className={`font-semibold ${
                  todayInfo.onboardShift === 'B'
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-blue-600 dark:text-blue-400'
                }`}
              >
                {getShiftName(todayInfo.onboardShift, config)}
              </span>{' '}
              <span className="font-mono tabular-nums">({formatDateBR(todayStr)})</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 dark:text-slate-400 hidden sm:inline">Destacar:</span>
            <div className="flex items-center gap-0.5 p-0.5 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
              {(['ALL', 'B', 'A'] as MyShiftFilter[]).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setMyShift(opt)}
                  className={`px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    myShift === opt
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {opt === 'ALL' ? 'Ambos' : getShiftName(opt, config)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <OverviewStrip
          todayInfo={todayInfo}
          myShift={myShift}
          config={config}
          onJumpToDate={handleJumpToDate}
        />

        {activeView === 'calendar' && (
          <MonthlyCalendar
            year={viewYear}
            monthIndex={viewMonth}
            selectedDate={selectedDate}
            todayStr={todayStr}
            myShift={myShift}
            config={config}
            onChangeMonth={(y, m) => {
              setViewYear(y);
              setViewMonth(m);
            }}
            onSelectDate={setSelectedDate}
            onJumpToday={handleJumpToday}
          />
        )}

        {activeView === 'year' && (
          <YearOverview
            year={viewYear}
            todayStr={todayStr}
            myShift={myShift}
            config={config}
            onChangeYear={setViewYear}
            onJumpToDate={handleJumpToDate}
          />
        )}
      </main>

      <PWAInstallBanner />
      <OfflineIndicator />
    </div>
  );
}

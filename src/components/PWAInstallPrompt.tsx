import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

const DISMISS_KEY = 'escala_tsi_install_banner_dismissed_v1';

interface InstallGuideModalProps {
  open: boolean;
  defaultTab: 'ios' | 'android';
  onClose: () => void;
}

function InstallGuideModal({ open, defaultTab, onClose }: InstallGuideModalProps) {
  const [tab, setTab] = useState<'ios' | 'android'>(defaultTab);

  useEffect(() => {
    if (open) {
      setTab(defaultTab);
    }
  }, [open, defaultTab]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="./pwa-192x192.png"
              alt="Ícone Setor de Operações — Turnos A e B"
              className="w-10 h-10 rounded-xl shrink-0 border border-slate-200 dark:border-slate-700"
            />
            <div className="min-w-0">
              <h3
                id="pwa-install-title"
                className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate"
              >
                Setor de Operações — Turnos A e B
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Instale na tela inicial para acesso rápido e offline
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar instruções"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Platform Switcher */}
        <div className="px-5 pt-4">
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setTab('ios')}
              className={`py-1.5 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                tab === 'ios'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              iPhone / iPad (iOS)
            </button>
            <button
              type="button"
              onClick={() => setTab('android')}
              className={`py-1.5 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                tab === 'android'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Android (Chrome)
            </button>
          </div>
        </div>

        {/* Step-by-step instructions */}
        <div className="p-5 space-y-3.5 text-sm text-slate-700 dark:text-slate-300">
          {tab === 'ios' ? (
            <>
              <div className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0 mt-0.5">
                  <Share className="w-4 h-4" aria-hidden="true" />
                </span>
                <p className="leading-snug">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    1. Abra no Safari e toque em Compartilhar
                  </span>{' '}
                  (ícone de quadrado com seta para cima na barra inferior).
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0 mt-0.5">
                  <PlusSquare className="w-4 h-4" aria-hidden="true" />
                </span>
                <p className="leading-snug">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    2. Role para baixo e toque em “Adicionar à Tela de Início”
                  </span>
                  .
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                </span>
                <p className="leading-snug">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    3. Toque em “Adicionar”
                  </span>{' '}
                  no canto superior direito. O ícone <strong>Operações</strong> aparecerá como aplicativo no seu iPhone.
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0 mt-0.5">
                  <MoreVertical className="w-4 h-4" aria-hidden="true" />
                </span>
                <p className="leading-snug">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    1. Toque no menu do navegador
                  </span>{' '}
                  (três pontinhos no canto superior direito do Chrome).
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0 mt-0.5">
                  <Download className="w-4 h-4" aria-hidden="true" />
                </span>
                <p className="leading-snug">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    2. Selecione “Instalar aplicativo”
                  </span>{' '}
                  ou <strong>“Adicionar à tela inicial”</strong>.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                </span>
                <p className="leading-snug">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    3. Confirme tocando em “Instalar”
                  </span>
                  . O app ficará disponível junto aos demais aplicativos do celular.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-slate-200 text-white dark:text-slate-950 text-xs font-semibold transition-colors"
          >
            Entendi
          </button>
        </div>
      </div>
    </div>
  );
}

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) return;
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="Instalar aplicativo no celular ou iOS"
        title="Instalar como aplicativo"
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 rounded-lg transition-colors whitespace-nowrap shrink-0"
      >
        <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">Instalar app</span>
        <span className="sm:hidden">Instalar</span>
      </button>

      <InstallGuideModal
        open={showGuide}
        defaultTab={isIOS ? 'ios' : 'android'}
        onClose={() => setShowGuide(false)}
      />
    </>
  );
}

export function PWAInstallBanner() {
  const { isInstallable, isInstalled, isIOS, isMobile, install } = usePWAInstall();
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [showGuide, setShowGuide] = useState(false);

  // Show prompt banner automatically on mobile browsers or when native install prompt is ready
  const shouldShow = !isInstalled && !dismissed && (isMobile || isInstallable);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore
    }
  };

  const handleInstallAction = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  if (!shouldShow && !showGuide) return null;

  return (
    <>
      {shouldShow && (
        <div
          role="region"
          aria-label="Instalar aplicativo"
          className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-3 sm:left-auto sm:right-5 sm:max-w-sm z-40 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg p-3 flex items-center justify-between gap-3 no-print"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="./pwa-192x192.png"
              alt="Setor de Operações — Turnos A e B"
              className="w-9 h-9 rounded-lg shrink-0 border border-slate-200 dark:border-slate-700"
            />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                Setor de Operações — Turnos A e B
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {isIOS
                  ? 'Adicione à tela inicial do iPhone'
                  : 'Abra como app e acesse offline'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleInstallAction}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              {isIOS ? 'Como instalar' : 'Instalar'}
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dispensar aviso de instalação"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <InstallGuideModal
        open={showGuide}
        defaultTab={isIOS ? 'ios' : 'android'}
        onClose={() => setShowGuide(false)}
      />
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-medium text-white shadow-lg no-print"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Modo offline — exibindo dados salvos</span>
    </div>
  );
}

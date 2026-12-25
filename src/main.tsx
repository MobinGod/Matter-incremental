import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { installGlobalButtonClickSound } from './utils/sound.ts';

installGlobalButtonClickSound();

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected rendering error.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="game-canvas-bg flex min-h-screen w-full items-center justify-center p-6 text-slate-100">
          <div className="w-full max-w-md rounded-2xl border border-purple-300/25 bg-[#09070f]/95 p-6 text-center shadow-[0_24px_64px_rgba(0,0,0,0.85)]">
            <h1 className="font-display text-xl font-bold text-white">
              Something went wrong
            </h1>
            <p className="mt-2 font-['JetBrains_Mono'] text-xs text-purple-200/80 break-words">
              {this.state.message}
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="cursor-pointer rounded-xl border border-purple-300/40 bg-purple-600/80 px-4 py-2 text-xs font-semibold text-white transition hover:bg-purple-500"
              >
                Reload Game
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.clear();
                  } catch {
                    // Ignore storage clear errors
                  }
                  window.location.reload();
                }}
                className="cursor-pointer rounded-xl border border-red-400/40 bg-red-950/70 px-4 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-900/70"
              >
                Reset Save &amp; Reload
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>
);

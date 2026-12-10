import { useEffect, useState } from 'react';
import { Calculator, Landmark, Moon, Sun, TrendingUp } from 'lucide-react';
import { CompoundSimulator } from './components/CompoundSimulator';
import { FixedIncomeComparator } from './components/FixedIncomeComparator';

type ActiveTab = 'compound' | 'fixed-income';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('compound');
  const [isDark, setIsDark] = useState(() => {
  return localStorage.getItem('theme') === 'dark';
});

 useEffect(() => {
  const root = document.documentElement;
  root.classList.toggle('dark', isDark);
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
}, [isDark]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg dark:text-white">
                Simulador Financeiro
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Juros Compostos & Renda Fixa Brasil
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <nav className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setActiveTab('compound')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
                  activeTab === 'compound'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Calculator className="h-4 w-4" />
                Juros Compostos
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('fixed-income')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
                  activeTab === 'fixed-income'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Landmark className="h-4 w-4" />
                Renda Fixa
              </button>
            </nav>

            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label="Alternar tema claro/escuro"
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {activeTab === 'compound' ? (
          <CompoundSimulator isDark={isDark} />
        ) : (
          <FixedIncomeComparator isDark={isDark} />
        )}
      </main>

      {/* Footer */}
      <footer className="mx-auto max-w-7xl border-t border-slate-200 px-4 py-5 text-center text-xs text-slate-500 sm:px-6 dark:border-slate-800 dark:text-slate-400">
        As projeções apresentadas têm caráter exclusivamente educativo e não constituem
        recomendação de investimento. Rentabilidade passada não garante retorno futuro.
      </footer>
    </div>
  );
}

export default App;

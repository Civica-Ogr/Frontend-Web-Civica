import React from 'react';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      <header className="bg-blue-900 text-white shadow-md p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <img src="/civica-logo-mark.svg" alt="Logo Civica" className="h-10 w-10 drop-shadow" />
            <div className="flex flex-col">
              <span className="text-2xl font-black tracking-tight leading-none">Civica</span>
              <span className="text-[10px] text-blue-200 tracking-wider uppercase font-semibold">République du Cameroun</span>
            </div>
            <span className="text-xs bg-blue-800/80 uppercase px-2 py-0.5 rounded font-semibold text-blue-100 ml-2 border border-blue-600/40">Prototype</span>
          </div>
          <nav className="space-x-4 text-sm font-medium">
            <a href="#services" className="hover:text-blue-200">Démarches</a>
            <a href="#suivi" className="hover:text-blue-200">Suivi</a>
            <a href="#login" className="bg-blue-600 hover:bg-blue-500 px-3 py-1.5 rounded text-white shadow-sm">Connexion</a>
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-8 text-center my-auto">
        <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight sm:text-5xl">
          Plateforme de suivi des démarches administratives au Cameroun
        </h1>
        <p className="mt-4 text-lg text-slate-600">
          Suivez l'évolution de vos dossiers en toute transparence entre les services d'État Civil, Parquet, Tribunal et Sous-Préfecture.
        </p>

        <div className="mt-8 flex justify-center gap-4">
          <input
            type="text"
            placeholder="Entrez votre numéro de suivi (ex: CIV-2026-XXXX)"
            className="w-80 px-4 py-2.5 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button className="bg-blue-700 hover:bg-blue-600 text-white font-semibold px-6 py-2.5 rounded-lg shadow">
            Rechercher
          </button>
        </div>
      </main>

      <footer className="bg-slate-800 text-slate-400 py-4 text-center text-xs">
        CIVICA v2.0 — INF4027 Génie Logiciel · Master 1 Informatique · Université de Yaoundé I
      </footer>
    </div>
  );
}


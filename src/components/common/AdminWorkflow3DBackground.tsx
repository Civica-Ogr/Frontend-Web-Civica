import React, { useEffect, useRef, useState } from 'react';
import {
  FileCheck2,
  Fingerprint,
  Scale,
  Receipt,
  GitBranch,
  Stamp,
  Pause,
  Play,
  ShieldCheck,
} from 'lucide-react';

export interface AdminWorkflow3DBackgroundProps {
  variant?: 'login' | 'register';
}

interface FloatingAdminCard {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  badge: string;
  badgeClass: string;
  accentBar: string;
  positionClass: string;
  animClass: 'civica-3d-anim-a' | 'civica-3d-anim-b' | 'civica-3d-anim-c';
  icon: React.ReactNode;
  lines: string[];
}

const ADMIN_3D_CARDS: FloatingAdminCard[] = [
  {
    id: 'acte-naiss',
    code: 'DEM-ACTE-NAISS',
    title: 'Acte de Naissance',
    subtitle: 'État Civil · BUNEC',
    badge: 'CERTIFIÉ',
    badgeClass: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30',
    accentBar: 'from-blue-600 to-cyan-500',
    positionClass: 'top-6 left-4 xl:left-10',
    animClass: 'civica-3d-anim-a',
    icon: <FileCheck2 size={16} className="text-blue-700" />,
    lines: ['Voie : Normale (≤ 90 j)', 'Statut : VALIDÉ'],
  },
  {
    id: 'cni-bio',
    code: 'DEM-CNI',
    title: 'CNI Biométrique',
    subtitle: 'Identité Nationale · DGSN',
    badge: 'EN COURS',
    badgeClass: 'bg-blue-500/15 text-blue-700 border-blue-500/30',
    accentBar: 'from-indigo-600 to-blue-500',
    positionClass: 'top-8 right-4 xl:right-10',
    animClass: 'civica-3d-anim-b',
    icon: <Fingerprint size={16} className="text-indigo-700" />,
    lines: ['Pièces : Conformes (3/3)', 'Service : Identité'],
  },
  {
    id: 'casier-jud',
    code: 'DEM-CASIER-JUD',
    title: 'Casier Judiciaire B3',
    subtitle: 'Greffe du Tribunal',
    badge: 'VÉRIFIÉ',
    badgeClass: 'bg-teal-500/15 text-teal-700 border-teal-500/30',
    accentBar: 'from-teal-600 to-emerald-500',
    positionClass: 'top-[42%] -left-4 xl:left-6',
    animClass: 'civica-3d-anim-c',
    icon: <Scale size={16} className="text-teal-700" />,
    lines: ['Vérif. : Quatre Yeux OK', 'Délai : 48 h indicatif'],
  },
  {
    id: 'workflow-fsm',
    code: 'AUTOMATE 7 ÉTATS',
    title: 'Transfert Inter-Services',
    subtitle: 'SOUMIS → VÉRIF → VALIDÉ',
    badge: 'SÛR (TLA+)',
    badgeClass: 'bg-indigo-500/15 text-indigo-700 border-indigo-500/30',
    accentBar: 'from-blue-700 to-indigo-500',
    positionClass: 'top-[40%] -right-4 xl:right-6',
    animClass: 'civica-3d-anim-a',
    icon: <GitBranch size={16} className="text-blue-800" />,
    lines: ['Détenteur unique garanti', 'Piste d’audit horodatée'],
  },
  {
    id: 'quittance',
    code: 'QUITTANCE FCFA',
    title: 'Timbre & Paiement',
    subtitle: 'Orange Money · MoMo · Carte',
    badge: 'ACQUITTÉ',
    badgeClass: 'bg-amber-500/15 text-amber-800 border-amber-500/30',
    accentBar: 'from-amber-500 to-orange-500',
    positionClass: 'bottom-8 left-6 xl:left-12',
    animClass: 'civica-3d-anim-b',
    icon: <Receipt size={16} className="text-amber-700" />,
    lines: ['Quittance générée', 'Solde sécurisé ACID'],
  },
  {
    id: 'cachet-officiel',
    code: 'SCEAU NUMÉRIQUE',
    title: 'Dossier Authentifié',
    subtitle: 'République du Cameroun',
    badge: 'SIGNÉ',
    badgeClass: 'bg-emerald-500/15 text-emerald-800 border-emerald-500/30',
    accentBar: 'from-emerald-600 to-green-500',
    positionClass: 'bottom-8 right-6 xl:right-12',
    animClass: 'civica-3d-anim-c',
    icon: <Stamp size={16} className="text-emerald-700" />,
    lines: ['Contrôle complétude IA', 'Prêt pour retrait'],
  },
];

/**
 * Arrière-plan 3D CSS GPU illustrant les dossiers, pièces, quittances et
 * workflows administratifs CIVICA, avec parallaxe douce à la souris et contrôle pause WCAG.
 */
export const AdminWorkflow3DBackground: React.FC<AdminWorkflow3DBackgroundProps> = ({
  variant = 'login',
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const node = stageRef.current;
    if (!node || paused) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return;

    let rafId = 0;
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;

      cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        node.style.setProperty('--civica-tilt-y', `${(nx * 5.5).toFixed(2)}deg`);
        node.style.setProperty('--civica-tilt-x', `${(-ny * 4.5).toFixed(2)}deg`);
      });
    };

    const resetTilt = () => {
      node.style.setProperty('--civica-tilt-y', '0deg');
      node.style.setProperty('--civica-tilt-x', '0deg');
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('blur', resetTilt);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('blur', resetTilt);
    };
  }, [paused]);

  const bgGradient =
    variant === 'register'
      ? 'from-slate-100 via-emerald-50/80 to-blue-100/70'
      : 'from-slate-100 via-blue-100/75 to-indigo-100/70';

  const gridStrokeColor =
    variant === 'register' ? 'rgba(16, 185, 129, 0.14)' : 'rgba(30, 64, 175, 0.13)';

  return (
    <>
      <div
        ref={stageRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-0 overflow-hidden bg-gradient-to-br ${bgGradient} civica-3d-stage ${
          paused ? 'civica-3d-paused' : ''
        }`}
      >
        {/* Halos lumineux */}
        <div className="absolute -top-28 -left-24 h-96 w-96 rounded-full bg-blue-500/15 blur-3xl civica-float-slow" />
        <div className="absolute -bottom-28 -right-24 h-[26rem] w-[26rem] rounded-full bg-emerald-500/15 blur-3xl civica-float-slow" />

        {/* Monde 3D incliné par le curseur */}
        <div className="civica-3d-world relative h-full w-full">
          {/* Plan architectural en perspective 3D (grille des circuits administratifs) */}
          <div
            className="civica-3d-plane absolute inset-x-[-20%] bottom-[-15%] h-[85%] opacity-80"
            style={{
              backgroundImage: `linear-gradient(to right, ${gridStrokeColor} 1px, transparent 1px), linear-gradient(to bottom, ${gridStrokeColor} 1px, transparent 1px)`,
              backgroundSize: '56px 56px',
              maskImage:
                'radial-gradient(ellipse 75% 70% at 50% 55%, rgba(0,0,0,1) 20%, rgba(0,0,0,0) 80%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 75% 70% at 50% 55%, rgba(0,0,0,1) 20%, rgba(0,0,0,0) 80%)',
            }}
          />

          {/* Anneaux orbitaux 3D centraux évoquant la circulation sécurisée des dossiers */}
          <div className="hidden md:flex absolute inset-0 items-center justify-center opacity-45">
            <div className="civica-3d-ring h-[540px] w-[540px] rounded-full border-2 border-dashed border-blue-600/25 flex items-center justify-center">
              <div className="h-[390px] w-[390px] rounded-full border border-emerald-500/25" />
            </div>
          </div>

          {/* 6 Cartes de dossiers / démarches administratives en relief 3D */}
          {ADMIN_3D_CARDS.map((card) => (
            <div
              key={card.id}
              className={`hidden md:block absolute ${card.positionClass} w-56 lg:w-60 opacity-65 lg:opacity-80`}
            >
              <div className={`civica-3d-card relative ${card.animClass}`}>
                {/* Feuille arrière pour donner l'épaisseur 3D réelle du dossier */}
                <div
                  className="civica-3d-card-depth absolute inset-0 rounded-2xl bg-blue-950/10 border border-blue-900/15 backdrop-blur-[1px]"
                />

                {/* Face avant du document / workflow */}
                <div className="relative rounded-2xl bg-white/85 backdrop-blur-md border border-white/90 shadow-lg shadow-blue-950/10 p-3.5 overflow-hidden">
                  <div
                    className={`absolute top-0 inset-x-0 h-1 bg-gradient-to-r ${card.accentBar}`}
                  />
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="h-7 w-7 rounded-lg bg-slate-100 border border-slate-200/80 flex items-center justify-center shrink-0">
                        {card.icon}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[9px] font-extrabold tracking-wider text-slate-400 uppercase truncate">
                          {card.code}
                        </p>
                        <p className="text-xs font-bold text-slate-800 truncate">
                          {card.title}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 px-1.5 py-0.5 rounded text-[8px] font-extrabold border ${card.badgeClass}`}
                    >
                      {card.badge}
                    </span>
                  </div>

                  <p className="text-[10px] font-medium text-slate-500 mb-2 truncate">
                    {card.subtitle}
                  </p>

                  <div className="space-y-1 border-t border-slate-100 pt-1.5">
                    {card.lines.map((line) => (
                      <div
                        key={line}
                        className="flex items-center gap-1.5 text-[10px] text-slate-600"
                      >
                        <ShieldCheck size={10} className="text-emerald-600 shrink-0" />
                        <span className="truncate">{line}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Contrôle accessible Pause/Reprise de l'animation 3D (WCAG 2.2.2) */}
      <button
        type="button"
        onClick={() => setPaused((prev) => !prev)}
        aria-label={paused ? 'Reprendre l’animation 3D de fond' : 'Mettre en pause l’animation 3D de fond'}
        title={paused ? 'Reprendre l’animation 3D' : 'Mettre en pause l’animation 3D'}
        className="hidden md:inline-flex absolute bottom-4 left-4 z-20 items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/85 hover:bg-white text-slate-600 hover:text-slate-900 border border-slate-200/80 shadow-sm backdrop-blur-sm text-[11px] font-semibold transition-colors"
      >
        {paused ? <Play size={12} /> : <Pause size={12} />}
        <span>{paused ? 'Animer 3D' : 'Pause 3D'}</span>
      </button>
    </>
  );
};

import React, { useState, useEffect, useRef } from 'react';

interface Cinematic3DBackgroundProps {
  className?: string;
  overlayOpacity?: string; // Classe tailwind d'opacité (ex: 'bg-slate-950/80')
}

export const Cinematic3DBackground: React.FC<Cinematic3DBackgroundProps> = ({
  className = '',
  overlayOpacity = 'bg-gradient-to-b from-blue-950/85 via-slate-950/90 to-slate-900/95',
}) => {
  const [videoError, setVideoError] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Vérifier les préférences de mouvement de l'utilisateur
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      setReducedMotion(mediaQuery.matches);

      const handleChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, []);

  useEffect(() => {
    // Tentative de lecture automatique silencieuse
    if (videoRef.current && !reducedMotion) {
      videoRef.current.play().catch(() => {
        // En cas de blocage navigateur (autoplay restriction), bascule propre
        setVideoError(true);
      });
    }
  }, [reducedMotion]);

  return (
    <div
      className={`absolute inset-0 w-full h-full overflow-hidden pointer-events-none select-none z-0 ${className}`}
      aria-hidden="true"
    >
      {/* 1. Vidéo 3D cinématique (si pas d'erreur et motion autorisé) */}
      {!videoError && !reducedMotion ? (
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          poster="/videos/hero-civica-poster.jpg"
          onLoadedData={() => setVideoLoaded(true)}
          onError={() => setVideoError(true)}
          className={`w-full h-full object-cover object-center transition-opacity duration-1000 ${
            videoLoaded ? 'opacity-70' : 'opacity-0'
          }`}
        >
          <source src="/videos/hero-civica-3d.webm" type="video/webm" />
          <source src="/videos/hero-civica-3d.mp4" type="video/mp4" />
        </video>
      ) : null}

      {/* 2. Poster de secours haute définition (pendant le chargement ou si motion réduit / erreur) */}
      {(!videoLoaded || videoError || reducedMotion) && (
        <div
          className="absolute inset-0 w-full h-full bg-cover bg-center transition-opacity duration-700 opacity-60"
          style={{ backgroundImage: `url('/videos/hero-civica-poster.jpg')` }}
        />
      )}

      {/* 3. Voile dégradé protecteur (Overlay) garantissant le contraste et la lisibilité institutionnelle */}
      <div className={`absolute inset-0 w-full h-full ${overlayOpacity} backdrop-blur-[2px]`} />

      {/* 4. Effets de lumière volumétrique d'ambiance */}
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />
    </div>
  );
};

import React, { useState, useEffect, useRef } from 'react';

interface Cinematic3DBackgroundProps {
  className?: string;
  overlayOpacity?: string; // Classe tailwind d'opacité (ex: 'bg-slate-950/80')
}

export const Cinematic3DBackground: React.FC<Cinematic3DBackgroundProps> = ({
  className = '',
  overlayOpacity = 'bg-gradient-to-r from-slate-950/80 via-slate-950/35 to-slate-950/10',
}) => {
  const [videoError, setVideoError] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0); // 0 (haut) -> 1 (dépassé)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 }); // -1 à +1
  const [cursorPixel, setCursorPixel] = useState<{ x: number; y: number } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const targetMouseRef = useRef({ x: 0, y: 0 });
  const animFrameRef = useRef<number | null>(null);

  // 1. Détection des préférences d'accessibilité
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      setReducedMotion(mediaQuery.matches);

      const handleChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, []);

  // 2. Interaction avec la souris (Parallaxe 3D cinématique & Spotlight)
  useEffect(() => {
    if (reducedMotion) return;

    const handleMouseMove = (e: MouseEvent) => {
      const w = window.innerWidth || 1920;
      const h = window.innerHeight || 1080;
      targetMouseRef.current = {
        x: (e.clientX / w - 0.5) * 2,
        y: (e.clientY / h - 0.5) * 2,
      };

      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setCursorPixel({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        });
      }
    };

    // Interpolation fluide (damping / lerp) pour un rendu cinématographique organique
    let isRunning = true;
    const animate = () => {
      if (!isRunning) return;
      setMousePos((prev) => ({
        x: prev.x + (targetMouseRef.current.x - prev.x) * 0.08,
        y: prev.y + (targetMouseRef.current.y - prev.y) * 0.08,
      }));
      animFrameRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      isRunning = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [reducedMotion]);

  // 3. Gestion du scroll (Disparition progressive vers le haut + mise en veille GPU)
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const heroHeight = rect.height || 600;
      const scrolled = Math.max(0, -rect.top);

      // Progression de disparition : 0 au repos, 1 lorsque le hero quitte l'écran
      const progress = Math.min(1, Math.max(0, scrolled / (heroHeight * 0.75)));
      setScrollProgress(progress);

      // Pause de la vidéo lorsque le Hero n'est plus visible (optimisation GPU / batterie)
      if (videoRef.current) {
        if (progress >= 0.98 && !videoRef.current.paused) {
          videoRef.current.pause();
        } else if (progress < 0.98 && videoRef.current.paused && !reducedMotion && !videoError) {
          videoRef.current.play().catch(() => {});
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [reducedMotion, videoError]);

  // 4. Lecture automatique silencieuse au montage
  useEffect(() => {
    if (videoRef.current && !reducedMotion) {
      videoRef.current.play().catch(() => {
        setVideoError(true);
      });
    }
  }, [reducedMotion]);

  // Calculs des transformations 3D et du fondu de sortie
  const opacity = Math.max(0, 1 - scrollProgress * 1.2);
  const translateY = scrollProgress * 110; // Parallaxe verticale douce
  const tiltX = reducedMotion ? 0 : -mousePos.y * 3.5;
  const tiltY = reducedMotion ? 0 : mousePos.x * 5.0;
  const transX = reducedMotion ? 0 : mousePos.x * 16;
  const transY = reducedMotion ? 0 : mousePos.y * 12;

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 w-full h-full overflow-hidden pointer-events-none select-none z-0 ${className}`}
      aria-hidden="true"
      style={{
        opacity,
        transform: `translateY(${translateY}px)`,
        transition: 'opacity 0.15s ease-out',
        willChange: 'opacity, transform',
      }}
    >
      {/* Conteneur 3D interactif réactif aux mouvements du curseur */}
      <div
        className="relative w-full h-full"
        style={{
          transform: `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translate(${transX}px, ${transY}px) scale(1.06)`,
          transition: reducedMotion ? 'none' : 'transform 0.08s linear',
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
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
            className={`w-full h-full object-cover object-center transition-opacity duration-1000 contrast-105 brightness-105 ${
              videoLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <source src="/videos/hero-civica-3d.webm" type="video/webm" />
            <source src="/videos/hero-civica-3d.mp4" type="video/mp4" />
          </video>
        ) : null}

        {/* 2. Poster de secours haute définition */}
        {(!videoLoaded || videoError || reducedMotion) && (
          <div
            className="absolute inset-0 w-full h-full bg-cover bg-center transition-opacity duration-700 opacity-100 contrast-105 brightness-105"
            style={{ backgroundImage: `url('/videos/hero-civica-poster.jpg')` }}
          />
        )}

        {/* 3. Voile dégradé protecteur assurant la lisibilité des textes */}
        <div className={`absolute inset-0 w-full h-full ${overlayOpacity}`} />

        {/* 4. Halo lumineux interactif (Spotlight) qui suit dynamiquement le curseur */}
        {cursorPixel && !reducedMotion && (
          <div
            className="absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-300"
            style={{
              background: `radial-gradient(650px circle at ${cursorPixel.x}px ${cursorPixel.y}px, rgba(59, 130, 246, 0.22), rgba(16, 185, 129, 0.08) 45%, transparent 70%)`,
            }}
          />
        )}

        {/* 5. Effets de lumière volumétrique d'ambiance */}
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
      </div>
    </div>
  );
};

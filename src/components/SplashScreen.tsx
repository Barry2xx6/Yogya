import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export const SPLASH_IMAGE = '/splash.png';

const SPLASH_SESSION_KEY = 'yogya_splash_shown';
const MIN_DISPLAY_MS = 1500;
const MAX_DISPLAY_MS = 4000;
const FADE_DURATION_MS = 500;

// Preload splash image immediately
if (typeof window !== 'undefined') {
  const preload = new Image();
  preload.src = SPLASH_IMAGE;
}

function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function shouldShowOnInitialMount(isAdminRoute: boolean): boolean {
  if (isAdminRoute) return false;
  try {
    return window.sessionStorage.getItem(SPLASH_SESSION_KEY) !== '1';
  } catch {
    return true;
  }
}

export const SplashScreen: React.FC<{ isReady: boolean }> = ({ isReady }) => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  const [enabled] = useState<boolean>(() => shouldShowOnInitialMount(isAdminRoute));
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => getPrefersReducedMotion());
  const [phase, setPhase] = useState<'entering' | 'visible' | 'exiting' | 'done'>(() =>
    enabled ? (getPrefersReducedMotion() ? 'visible' : 'entering') : 'done'
  );
  const [minElapsed, setMinElapsed] = useState(false);
  const [maxReached, setMaxReached] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Mark session as having handled initial splash check
  useEffect(() => {
    try {
      window.sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }, []);

  // Listen for OS/browser reduced motion preference changes
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Trigger smooth fade-in and schedule 1.5s minimum & 4s maximum timers
  useEffect(() => {
    if (!enabled) return;

    const fadeMs = reducedMotion ? 0 : FADE_DURATION_MS;
    let raf1 = 0;
    let raf2 = 0;

    if (!reducedMotion) {
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          setPhase((prev) => (prev === 'entering' ? 'visible' : prev));
        });
      });
    } else {
      setPhase((prev) => (prev === 'entering' ? 'visible' : prev));
    }

    const minTimer = window.setTimeout(() => {
      setMinElapsed(true);
    }, MIN_DISPLAY_MS);

    const maxTimer = window.setTimeout(() => {
      setMaxReached(true);
    }, Math.max(MIN_DISPLAY_MS, MAX_DISPLAY_MS - fadeMs));

    return () => {
      if (raf1) window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, [enabled, reducedMotion]);

  // Dismiss once (>= 1.5s AND app is ready) OR maximum timeout reached
  useEffect(() => {
    if (!enabled || phase === 'exiting' || phase === 'done') return;
    if ((minElapsed && isReady) || maxReached) {
      if (reducedMotion) {
        setPhase('done');
      } else {
        setPhase('exiting');
      }
    }
  }, [enabled, phase, minElapsed, isReady, maxReached, reducedMotion]);

  // Complete fade-out and unmount
  useEffect(() => {
    if (phase !== 'exiting') return;
    const doneTimer = window.setTimeout(() => {
      setPhase('done');
    }, reducedMotion ? 0 : FADE_DURATION_MS);
    return () => window.clearTimeout(doneTimer);
  }, [phase, reducedMotion]);

  if (!enabled || isAdminRoute || phase === 'done') {
    return null;
  }

  const opacityClass = phase === 'visible' ? 'opacity-100' : 'opacity-0';
  const transitionClass = reducedMotion ? '' : 'transition-opacity duration-500 ease-out';

  return (
    <div
      role="status"
      aria-label="Loading Yogya"
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-background p-6 select-none ${
        phase === 'exiting' ? 'pointer-events-none' : 'pointer-events-auto'
      } ${opacityClass} ${transitionClass}`}
    >
      {!imageError ? (
        <img
          src={SPLASH_IMAGE}
          alt="Yogya"
          decoding="async"
          fetchPriority="high"
          onError={() => setImageError(true)}
          className="max-w-[260px] sm:max-w-[340px] max-h-[60vh] w-auto h-auto object-contain"
        />
      ) : (
        <span className="text-2xl font-extrabold tracking-tight text-text">
          Yogya
        </span>
      )}
    </div>
  );
};

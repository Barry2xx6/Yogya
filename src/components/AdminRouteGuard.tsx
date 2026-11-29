import React, { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../services/firebase';
import { IDLE_TIMEOUT_MS, verifyActiveAdminSession } from '../services/adminService';
import { AdminRecord } from '../types';

/**
 * Dynamically marks admin pages with <meta name="robots" content="noindex, nofollow" />
 */
export function useNoIndexMeta(): void {
  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    const existed = !!meta;
    const previousContent = meta?.getAttribute('content') || '';

    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      document.head.appendChild(meta);
    }
    meta.content = 'noindex, nofollow';

    return () => {
      if (!meta) return;
      if (existed) {
        meta.content = previousContent;
      } else if (meta.parentNode) {
        meta.parentNode.removeChild(meta);
      }
    };
  }, []);
}

export interface AdminSessionProps {
  adminDoc: AdminRecord;
}

export const AdminRouteGuard: React.FC<{
  children: (adminDoc: AdminRecord) => React.ReactNode;
}> = ({ children }) => {
  useNoIndexMeta();
  const navigate = useNavigate();

  const [checking, setChecking] = useState(true);
  const [adminDoc, setAdminDoc] = useState<AdminRecord | null>(null);

  useEffect(() => {
    let mounted = true;
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        if (mounted) {
          setAdminDoc(null);
          setChecking(false);
        }
        return;
      }
      const res = await verifyActiveAdminSession();
      if (mounted) {
        setAdminDoc(res.isAdmin && res.adminDoc ? res.adminDoc : null);
        setChecking(false);
      }
    });
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  // Strict 30-minute idle auto-logout
  useEffect(() => {
    if (!adminDoc) return;

    let lastActivity = Date.now();
    const markActive = () => {
      lastActivity = Date.now();
    };

    const events: (keyof WindowEventMap)[] = [
      'mousemove',
      'mousedown',
      'keydown',
      'scroll',
      'touchstart'
    ];
    events.forEach((ev) => window.addEventListener(ev, markActive, { passive: true }));

    const interval = window.setInterval(async () => {
      if (Date.now() - lastActivity >= IDLE_TIMEOUT_MS) {
        window.clearInterval(interval);
        await signOut(auth).catch(() => undefined);
        navigate('/admin-portal?reason=idle', { replace: true });
      }
    }, 15000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, markActive));
      window.clearInterval(interval);
    };
  }, [adminDoc, navigate]);

  if (checking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="w-7 h-7 border-2 border-border border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!adminDoc) {
    return <Navigate to="/admin-portal" replace />;
  }

  return <>{children(adminDoc)}</>;
};

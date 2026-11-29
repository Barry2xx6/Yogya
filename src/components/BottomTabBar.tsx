import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Search, LayoutDashboard, FileCheck2, UserCheck, Bookmark, LogIn } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useI18n } from '../context/LanguageContext';
import { formatNumber } from '../services/i18n';

export const BottomTabBar: React.FC = () => {
  const { isAuthenticated, profileCompletionPercentage } = useApp();
  const { t } = useI18n();

  const tabs = isAuthenticated
    ? [
        { to: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
        { to: '/scholarships', label: t('nav.schemes'), icon: Search },
        { to: '/documents', label: t('nav.documents_short'), icon: FileCheck2 },
        { to: '/saved', label: t('nav.saved'), icon: Bookmark },
        {
          to: '/profile',
          label: t('nav.profile_short'),
          icon: UserCheck,
          badge:
            profileCompletionPercentage > 0 && profileCompletionPercentage < 100
              ? `${formatNumber(profileCompletionPercentage)}%`
              : undefined
        }
      ]
    : [
        { to: '/', label: t('nav.home'), icon: Home },
        { to: '/scholarships', label: t('nav.schemes'), icon: Search },
        { to: '/login', label: t('nav.login'), icon: LogIn }
      ];

  const gridColsClass = isAuthenticated ? 'grid-cols-5' : 'grid-cols-3';

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-t border-border pb-safe px-safe shadow-elevated"
    >
      <div className={`grid ${gridColsClass} h-16 max-w-lg mx-auto`}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center min-h-[44px] min-w-0 transition-colors relative ${
                  isActive ? 'text-primary-text font-semibold' : 'text-text-muted hover:text-text'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="relative">
                    <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110' : ''}`} />
                    {tab.badge && (
                      <span className="absolute -top-1.5 -right-3 text-[9px] font-bold px-1 rounded-full bg-accent text-accent-foreground">
                        {tab.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] mt-1 tracking-tight truncate max-w-full px-1">
                    {tab.label}
                  </span>
                  {isActive && (
                    <span className="absolute top-0 w-8 h-0.5 bg-primary rounded-full" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};

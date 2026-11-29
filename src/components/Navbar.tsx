import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Sun,
  Moon,
  Menu,
  X,
  User,
  Settings,
  LogOut,
  ChevronDown,
  Sparkles,
  ShieldCheck,
  LayoutDashboard,
  Home,
  Globe,
  Check
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useI18n } from '../context/LanguageContext';
import { formatNumber } from '../services/i18n';
import { BrandLogo } from './BrandLogo';

export const Navbar: React.FC = () => {
  const {
    user,
    isAuthenticated,
    logout,
    theme,
    toggleTheme,
    bookmarks
  } = useApp();
  const { lang: language, setLang: setLanguage, t } = useI18n();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [avatarDropdownOpen, setAvatarDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const langDropdownRef = useRef<HTMLDivElement>(null);

  const savedCount = Object.keys(bookmarks).length;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setAvatarDropdownOpen(false);
      }
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target as Node)) {
        setLangDropdownOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setAvatarDropdownOpen(false);
        setLangDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // Close mobile drawer & dropdowns on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setLangDropdownOpen(false);
    setAvatarDropdownOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    setAvatarDropdownOpen(false);
    setMobileMenuOpen(false);
    logout();
    navigate('/login');
  };

  const navLinks = isAuthenticated
    ? [
        { to: '/dashboard', label: t('nav.dashboard') },
        { to: '/scholarships', label: t('nav.scholarships') },
        { to: '/documents', label: t('nav.documents') },
        { to: '/profile', label: t('nav.profile') },
        { to: '/saved', label: t('nav.saved') }
      ]
    : [
        { to: '/', label: t('nav.home') },
        { to: '/scholarships', label: t('nav.scholarships') }
      ];

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  const getInitials = (name?: string) => {
    if (!name) return 'S';
    return name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-surface/85 backdrop-blur-md border-b border-border transition-colors px-safe">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-1.5 sm:gap-3 md:gap-6 h-16 min-w-0">
          {/* Zone 1: Logo & Single-Line Brand Title */}
          <Link
            to={isAuthenticated ? '/dashboard' : '/'}
            aria-label={isAuthenticated ? `Yogya - ${t('nav.dashboard')}` : `Yogya - ${t('nav.home')}`}
            className="flex items-center gap-1.5 sm:gap-2.5 group rounded-xl py-1 pr-0.5 shrink-0 min-h-[44px]"
          >
            <BrandLogo
              sizeClass="w-8 h-8 sm:w-10 sm:h-10"
              radiusClass="rounded-xl"
              className="group-hover:scale-105 transition-transform"
            />
            <span className="font-display font-extrabold text-[15px] sm:text-xl tracking-tight text-text whitespace-nowrap">
              Yogya
            </span>
            <span
              className={`text-[9px] sm:text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-surface-subtle border border-border text-text-muted shrink-0 ${
                language === 'en' ? 'uppercase tracking-wider' : ''
              }`}
            >
              {t('brand.country')}
            </span>
          </Link>

          {/* Zone 2: Centered Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center justify-center gap-4 xl:gap-7 min-w-0"
          >
            {navLinks.map((link) => {
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'text-primary-text'
                      : 'text-text-muted hover:text-text'
                  }`}
                >
                  <span>{link.label}</span>
                  {link.to === '/saved' && savedCount > 0 && (
                    <span className="ml-1.5 font-mono text-xs text-primary-text tabular-nums">
                      ({formatNumber(savedCount)})
                    </span>
                  )}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Mobile Home, Language Switcher, Brightness Theme Toggle, Account & Menu */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0 min-w-0">
            {/* Mobile Direct Home Page Link (hidden when logged in) */}
            {!isAuthenticated && (
              <Link
                to="/"
                aria-label={t('nav.home')}
                title={t('nav.home')}
                className={`lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border transition-colors shrink-0 ${
                  location.pathname === '/'
                    ? 'bg-primary-soft border-primary/40 text-primary-text'
                    : 'bg-surface border-border text-text hover:bg-surface-subtle'
                }`}
              >
                <Home className="w-4 h-4 sm:w-5 sm:h-5" />
              </Link>
            )}

            {/* Mobile Changeable Language Toggle Dropdown (< sm) */}
            <div className="relative sm:hidden" ref={langDropdownRef}>
              <button
                type="button"
                onClick={() => setLangDropdownOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={langDropdownOpen}
                aria-label={t('nav.lang_switcher_title')}
                title={t('nav.lang_switcher_title')}
                className="min-h-[44px] px-2 flex items-center justify-center gap-1 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-text text-xs font-bold transition-colors cursor-pointer shrink-0"
              >
                <Globe className="w-3.5 h-3.5 text-primary-text shrink-0" aria-hidden="true" />
                <span>{language === 'en' ? 'EN' : language === 'hi' ? 'हिं' : 'বাং'}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-text-muted transition-transform ${
                    langDropdownOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {langDropdownOpen && (
                <div
                  role="menu"
                  aria-label={t('nav.lang_switcher_title')}
                  className="absolute right-0 mt-2 w-40 rounded-2xl bg-surface-elevated border border-border shadow-elevated py-1.5 z-50"
                >
                  {(
                    [
                      { code: 'en', label: 'English' },
                      { code: 'hi', label: 'हिंदी' },
                      { code: 'bn', label: 'বাংলা' }
                    ] as const
                  ).map((item) => {
                    const active = language === item.code;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        role="menuitemradio"
                        aria-checked={active}
                        onClick={() => {
                          setLanguage(item.code);
                          setLangDropdownOpen(false);
                        }}
                        className={`w-full min-h-[44px] px-3.5 py-2 flex items-center justify-between gap-2 text-xs font-bold transition-colors cursor-pointer ${
                          active
                            ? 'bg-primary-soft text-primary-text'
                            : 'text-text hover:bg-surface-subtle'
                        }`}
                      >
                        <span>{item.label}</span>
                        {active && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Desktop & Tablet Language Switcher (>= sm) */}
            <div
              role="group"
              aria-label={t('nav.lang_switcher_title')}
              className="hidden sm:flex items-center rounded-xl bg-surface-subtle p-1 border border-border shrink-0"
              title={t('nav.lang_switcher_title')}
            >
              {(
                [
                  { code: 'en', label: 'EN' },
                  { code: 'hi', label: 'हिंदी' },
                  { code: 'bn', label: 'বাংলা' }
                ] as const
              ).map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLanguage(item.code)}
                  aria-pressed={language === item.code}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    language === item.code
                      ? 'bg-surface text-primary-text shadow-card'
                      : 'text-text-muted hover:text-text'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Brightness Theme Toggle (Light / Dark) */}
            <button
              type="button"
              onClick={toggleTheme}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-border bg-surface hover:bg-surface-subtle text-text transition-colors cursor-pointer shrink-0"
              aria-label={t('nav.toggle_theme')}
              title={theme === 'dark' ? t('nav.switch_to_light') : t('nav.switch_to_dark')}
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5 text-accent-text" />
              ) : (
                <Moon className="w-5 h-5 text-text-muted" />
              )}
            </button>

            {/* Auth CTA or User Menu (shown in header from >= sm; mobile drawer holds account controls on < sm) */}
            {isAuthenticated && user ? (
              <div className="relative hidden sm:block" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setAvatarDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-2 min-h-[44px] pl-2 pr-1.5 rounded-full border border-border-strong bg-surface-subtle hover:bg-surface transition-colors cursor-pointer"
                  aria-expanded={avatarDropdownOpen}
                >
                  <span className="text-xs font-bold text-text hidden sm:inline max-w-[110px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground text-xs font-extrabold flex items-center justify-center shrink-0">
                    {getInitials(user.name)}
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-text-muted mr-0.5 hidden sm:block" />
                </button>

                {avatarDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-60 sm:w-64 rounded-2xl bg-surface-elevated border border-border shadow-elevated py-2 z-50">
                    <div className="px-4 py-2.5 border-b border-border space-y-1">
                      <div className="font-bold text-sm text-text truncate">
                        {user.fullName || user.name}
                      </div>
                      <div className="text-xs text-text-muted truncate">{user.email}</div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-[11px] font-semibold">
                        {user.profileComplete ? (
                          <span className="text-success-text flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>{t('nav.verified_profile')}</span>
                          </span>
                        ) : (
                          <Link
                            to="/onboarding"
                            onClick={() => setAvatarDropdownOpen(false)}
                            className="text-warning-text hover:underline"
                          >
                            {t('nav.step_incomplete', { step: user.onboardingStep })}
                          </Link>
                        )}
                        <span aria-hidden="true" className="text-text-muted">·</span>
                        <span className={user.emailVerified ? 'text-info-text' : 'text-danger-text'}>
                          {user.emailVerified ? t('nav.email_verified') : t('nav.email_unverified')}
                        </span>
                      </div>
                    </div>

                    <div className="py-1">
                      {!user.profileComplete && (
                        <Link
                          to="/onboarding"
                          onClick={() => setAvatarDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-bold text-accent-text hover:bg-accent-soft transition-colors"
                        >
                          <Sparkles className="w-4 h-4 shrink-0" />
                          <span>{t('nav.complete_onboarding', { step: user.onboardingStep })}</span>
                        </Link>
                      )}

                      <Link
                        to="/dashboard"
                        onClick={() => setAvatarDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-text hover:bg-surface-subtle transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4 text-primary-text" />
                        <span>{t('nav.dashboard')}</span>
                      </Link>

                      <Link
                        to="/profile"
                        onClick={() => setAvatarDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-text hover:bg-surface-subtle transition-colors"
                      >
                        <User className="w-4 h-4 text-primary-text" />
                        <span>{t('nav.profile')}</span>
                      </Link>

                      <Link
                        to="/saved"
                        onClick={() => setAvatarDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-text hover:bg-surface-subtle transition-colors"
                      >
                        <Bookmark className="w-4 h-4 text-accent-text" />
                        <span>{t('saved.title')}</span>
                      </Link>

                      <Link
                        to="/settings"
                        onClick={() => setAvatarDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-text hover:bg-surface-subtle transition-colors"
                      >
                        <Settings className="w-4 h-4 text-text-muted" />
                        <span>{t('nav.settings')}</span>
                      </Link>
                    </div>

                    <div className="pt-1 border-t border-border">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm font-semibold text-danger-text hover:bg-danger-soft transition-colors text-left cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>{t('nav.logout')}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden lg:flex items-center gap-2 shrink-0">
                <Link
                  to="/login"
                  className="min-h-[44px] inline-flex items-center px-3.5 py-2 rounded-xl text-sm font-semibold text-text-muted hover:text-text hover:bg-surface-subtle transition-colors whitespace-nowrap"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/signup"
                  className="min-h-[44px] inline-flex items-center px-4 py-2 rounded-xl text-sm font-bold bg-primary hover:bg-primary-hover text-primary-foreground shadow-card transition-colors whitespace-nowrap"
                >
                  {t('nav.signup')}
                </Link>
              </div>
            )}

            {/* Mobile & Tablet Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-border bg-surface hover:bg-surface-subtle text-text transition-colors cursor-pointer shrink-0"
              aria-expanded={mobileMenuOpen}
              aria-label={t('nav.toggle_menu')}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-border bg-surface px-4 pt-3 pb-5 space-y-3 shadow-elevated">
          {/* Mobile Language Selector */}
          <div
            role="group"
            aria-label={t('nav.lang_switcher_title')}
            className="sm:hidden grid grid-cols-3 gap-1 rounded-xl bg-surface-subtle p-1 border border-border"
          >
            {(
              [
                { code: 'en', label: 'English' },
                { code: 'hi', label: 'हिंदी' },
                { code: 'bn', label: 'বাংলা' }
              ] as const
            ).map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => setLanguage(item.code)}
                aria-pressed={language === item.code}
                className={`min-h-[40px] px-2 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  language === item.code
                    ? 'bg-surface text-primary-text shadow-card'
                    : 'text-text-muted hover:text-text'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {isAuthenticated && user && (
            <div className="p-3 rounded-2xl bg-primary-soft border border-border flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground font-bold flex items-center justify-center text-sm shrink-0">
                {getInitials(user.name)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-bold text-sm text-text truncate">{user.name}</div>
                <div className="text-xs text-text-muted truncate">{user.email}</div>
              </div>
            </div>
          )}

          <div className="space-y-1">
            {navLinks.map((link) => {
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between min-h-[44px] px-3.5 py-2.5 rounded-xl text-base font-medium transition-colors ${
                    active
                      ? 'bg-primary-soft text-primary-text font-semibold'
                      : 'text-text hover:bg-surface-subtle'
                  }`}
                >
                  <span>{link.label}</span>
                  {link.to === '/saved' && savedCount > 0 && (
                    <span className="font-mono text-xs font-bold text-primary-text tabular-nums">
                      {formatNumber(savedCount)}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          {!isAuthenticated ? (
            <div className="pt-3 border-t border-border grid grid-cols-2 gap-2.5">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[48px] flex items-center justify-center rounded-xl text-sm font-semibold border border-border-strong text-text hover:bg-surface-subtle transition-colors"
              >
                {t('nav.login')}
              </Link>
              <Link
                to="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[48px] flex items-center justify-center rounded-xl text-sm font-bold bg-primary hover:bg-primary-hover text-primary-foreground transition-colors"
              >
                {t('nav.signup')}
              </Link>
            </div>
          ) : (
            <div className="pt-2 border-t border-border space-y-1">
              <Link
                to="/settings"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 min-h-[44px] px-3.5 py-2 text-sm text-text-muted hover:text-text hover:bg-surface-subtle rounded-xl"
              >
                <Settings className="w-4 h-4" />
                <span>{t('settings.title')}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2 min-h-[44px] px-3.5 py-2 text-sm text-danger-text hover:bg-danger-soft rounded-xl font-semibold text-left cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{t('nav.logout')}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

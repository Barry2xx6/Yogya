import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Bookmark, 
  Trash2, 
  ExternalLink, 
  FileText, 
  Download, 
  Edit3, 
  Compass,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Bell
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';
import { BookmarkStatus } from '../types';
import { generateApplicationKitPdf } from '../services/pdfGenerator';
import { PrivacyNotice } from '../components/DisclaimerBanner';
import { useI18n } from '../context/LanguageContext';
import { formatDate, formatNumber, getLocalizedText } from '../services/i18n';

export const SavedPage: React.FC = () => {
  const { scholarships, bookmarks, updateBookmark, profile, checklist, toggleDocument } = useApp();
  const { lang, t } = useI18n();
  
  const [selectedTab, setSelectedTab] = useState<'all' | 'not_started' | 'in_progress' | 'applied' | 'awarded' | 'rejected'>('all');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const [expandedDocsId, setExpandedDocsId] = useState<string | null>(null);

  const savedIds = Object.keys(bookmarks);

  const savedList = scholarships.filter(s => savedIds.includes(s.id)).map(s => {
    const rawStatus = bookmarks[s.id].status;
    // Normalize will_apply to not_started and not_applying to rejected or keep as is
    let normalizedStatus: 'not_started' | 'in_progress' | 'applied' | 'awarded' | 'rejected' = 'not_started';
    if (rawStatus === 'in_progress') normalizedStatus = 'in_progress';
    else if (rawStatus === 'applied') normalizedStatus = 'applied';
    else if (rawStatus === 'awarded') normalizedStatus = 'awarded';
    else if (rawStatus === 'rejected' || rawStatus === 'not_applying') normalizedStatus = 'rejected';
    else normalizedStatus = 'not_started';

    return {
      scholarship: s,
      bookmark: bookmarks[s.id],
      normalizedStatus
    };
  });

  const filteredList = savedList.filter(item => {
    if (selectedTab === 'all') return true;
    return item.normalizedStatus === selectedTab;
  });

  const countByStatus = {
    all: savedList.length,
    not_started: savedList.filter(i => i.normalizedStatus === 'not_started').length,
    in_progress: savedList.filter(i => i.normalizedStatus === 'in_progress').length,
    applied: savedList.filter(i => i.normalizedStatus === 'applied').length,
    awarded: savedList.filter(i => i.normalizedStatus === 'awarded').length,
    rejected: savedList.filter(i => i.normalizedStatus === 'rejected').length,
  };

  // Find urgent approaching deadlines for saved scholarships (within next 15 days)
  const urgentDeadlines = savedList.filter(({ scholarship, bookmark }) => {
    if (!scholarship.deadline || bookmark.status === 'applied' || bookmark.status === 'awarded') return false;
    const deadlineTime = new Date(scholarship.deadline).getTime();
    if (isNaN(deadlineTime)) return false;
    const diffDays = Math.ceil((deadlineTime - Date.now()) / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= 15;
  }).map(({ scholarship }) => {
    const diffDays = Math.ceil((new Date(scholarship.deadline!).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return { scholarship, diffDays };
  }).sort((a, b) => a.diffDays - b.diffDays);

  const handleStartEditNote = (id: string, currentNote?: string) => {
    setEditingNoteId(id);
    setNoteText(currentNote || '');
  };

  const handleSaveNote = (id: string, currentStatus: BookmarkStatus, appliedDate?: string) => {
    updateBookmark(id, currentStatus, noteText.trim(), appliedDate);
    setEditingNoteId(null);
  };

  const handleStatusChange = (id: string, newStatus: BookmarkStatus, currentNotes?: string, currentAppliedDate?: string) => {
    const appliedDate = newStatus === 'applied' 
      ? (currentAppliedDate || new Date().toISOString().split('T')[0]) 
      : undefined;
    updateBookmark(id, newStatus, currentNotes, appliedDate);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-24 lg:pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text flex items-center gap-2">
            <Bookmark className="w-6 h-6 text-primary-text fill-current" />
            <span>{t('saved.title')}</span>
          </h1>
          <p className="text-xs sm:text-sm text-text-muted mt-1">
            {t('saved.subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <PrivacyNotice />
        </div>
      </div>

      {/* In-App Deadline Reminders Alert */}
      {urgentDeadlines.length > 0 && (
        <div className="bg-warning-soft border border-warning-border rounded-2xl p-4 sm:p-5 shadow-card space-y-3">
          <div className="flex items-center gap-2.5 text-warning-text font-bold text-sm sm:text-base">
            <Bell className="w-5 h-5 text-warning-text animate-bounce" />
            <span>
              {t('saved.urgent_alert', { count: urgentDeadlines.length })}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {urgentDeadlines.map(({ scholarship, diffDays }) => (
              <div 
                key={scholarship.id}
                className="bg-surface rounded-xl p-3 border border-border flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-bold text-text truncate">{scholarship.name}</div>
                  <div className="text-text-muted text-[11px] mt-0.5">{t('card.deadline_label')}: {formatDate(scholarship.deadline || '')}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`px-2 py-1 rounded-md font-extrabold text-xs border ${
                    diffDays <= 3 
                      ? 'bg-danger-soft text-danger-text border-danger-border' 
                      : 'bg-warning-soft text-warning-text border-warning-border'
                  }`}>
                    {diffDays === 0 ? t('saved.closes_today') : diffDays === 1 ? t('saved.one_day_left') : t('saved.days_left', { days: diffDays })}
                  </span>
                  {scholarship.portalUrl && (
                    <a
                      href={scholarship.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg bg-action hover:bg-action-hover text-action-fg transition-colors"
                      title={t('saved.apply_now')}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5-Stage Application Tracker Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        {[
          { id: 'all', label: t('status.all_saved'), count: countByStatus.all },
          { id: 'not_started', label: t('status.not_started'), count: countByStatus.not_started },
          { id: 'in_progress', label: t('status.in_progress'), count: countByStatus.in_progress },
          { id: 'applied', label: t('status.applied'), count: countByStatus.applied },
          { id: 'awarded', label: t('status.awarded'), count: countByStatus.awarded },
          { id: 'rejected', label: t('status.rejected'), count: countByStatus.rejected },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setSelectedTab(tab.id as any)}
            className={`py-2 px-3.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer ${
              selectedTab === tab.id
                ? 'bg-action text-action-fg shadow-card'
                : 'bg-surface text-text-muted border border-border hover:border-border-strong hover:text-text'
            }`}
          >
            <span>{tab.label}</span>
            <span className={`px-2 py-0.5 text-[11px] font-bold rounded-full ${
              selectedTab === tab.id 
                ? 'bg-background/20 text-action-fg' 
                : 'bg-surface-subtle text-text-muted'
            }`}>
              {formatNumber(tab.count)}
            </span>
          </button>
        ))}
      </div>

      {/* Content */}
      {filteredList.length === 0 ? (
        <div className="bg-surface rounded-3xl border border-border p-12 text-center space-y-4 shadow-card">
          <div className="w-14 h-14 rounded-2xl bg-surface-subtle text-primary-text flex items-center justify-center mx-auto">
            <Bookmark className="w-7 h-7" />
          </div>
          <h3 className="font-bold text-lg text-text">
            {savedList.length === 0 ? t('saved.none_yet') : t('saved.no_schemes')}
          </h3>
          <p className="text-xs sm:text-sm text-text-muted max-w-md mx-auto leading-relaxed">
            {t('saved.no_saved_desc')}
          </p>
          <Link
            to="/scholarships"
            className="inline-flex items-center gap-2 py-2.5 px-5 rounded-xl font-semibold text-xs sm:text-sm bg-action hover:bg-action-hover text-action-fg transition-colors"
          >
            <Compass className="w-4 h-4" />
            <span>{t('saved.explore_dir')}</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredList.map(({ scholarship, bookmark, normalizedStatus }) => {
            const isDocsExpanded = expandedDocsId === scholarship.id;
            const requiredDocs = scholarship.documentsRequired || [];
            const readyDocsCount = requiredDocs.filter(docName => checklist[docName]?.hasDocument).length;

            return (
              <div
                key={scholarship.id}
                className="bg-surface rounded-2xl border border-border p-5 sm:p-6 space-y-4 shadow-card"
              >
                
                {/* Card Top: Title, Provider, Deadline & Action */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-surface-subtle border border-border text-text-muted">
                        {scholarship.provider}
                      </span>
                      {scholarship.amount && (
                        <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-surface-subtle border border-border text-text">
                          {scholarship.amount}
                        </span>
                      )}
                      <StatusBadge status={scholarship.status} deadline={scholarship.deadline} />
                    </div>
                    <Link to={`/scholarships/${scholarship.id}`} className="block group">
                      <h3 className="font-bold text-base sm:text-lg text-text group-hover:text-primary-text transition-colors">
                        {scholarship.name}
                      </h3>
                    </Link>
                    {scholarship.description && (
                      <p className="text-xs text-text-muted line-clamp-2">
                        {getLocalizedText(scholarship.description, lang)}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => updateBookmark(scholarship.id, null)}
                    className="p-2 rounded-xl text-text-muted hover:text-danger-text hover:bg-danger-soft self-start transition-colors cursor-pointer"
                    title={t('saved.remove_saved')}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* 5-Stage Status Selector */}
                <div className="pt-2 border-t border-border">
                  <div className="text-xs font-semibold text-text-muted mb-2">
                    {t('saved.app_stage')}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                    {[
                      { key: 'not_started', label: t('status.not_started') },
                      { key: 'in_progress', label: t('status.in_progress') },
                      { key: 'applied', label: t('status.applied') },
                      { key: 'awarded', label: t('status.awarded') },
                      { key: 'rejected', label: t('status.rejected') },
                    ].map(st => {
                      const isActive = normalizedStatus === st.key;
                      return (
                        <button
                          key={st.key}
                          onClick={() => handleStatusChange(scholarship.id, st.key as BookmarkStatus, bookmark.notes, bookmark.appliedDate)}
                          className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer ${
                            isActive
                              ? st.key === 'awarded'
                                ? 'bg-success-soft text-success-text border-success-border shadow-card'
                                : st.key === 'rejected'
                                ? 'bg-danger-soft text-danger-text border-danger-border shadow-card'
                                : st.key === 'applied'
                                ? 'bg-primary text-primary-foreground border-primary shadow-card'
                                : st.key === 'in_progress'
                                ? 'bg-action text-action-fg border-action shadow-card'
                                : 'bg-surface-elevated border-border-strong text-text shadow-card'
                              : 'bg-surface-subtle border-border text-text-muted hover:text-text hover:border-border-strong'
                          }`}
                        >
                          {isActive && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          <span>{st.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* If Applied: show Applied Date */}
                {normalizedStatus === 'applied' && (
                  <div className="p-3 rounded-xl bg-surface-subtle border border-border flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 text-text font-semibold">
                      <Calendar className="w-4 h-4 text-primary-text" />
                      <span>{t('saved.applied_date')}</span>
                    </div>
                    <input
                      type="date"
                      value={bookmark.appliedDate || ''}
                      onChange={(e) => updateBookmark(scholarship.id, 'applied', bookmark.notes, e.target.value)}
                      className="px-2.5 py-1 rounded-lg border border-border-strong bg-surface text-xs font-bold text-text focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
                    />
                  </div>
                )}

                {/* Per-Scholarship Document Checklist Accordion */}
                {requiredDocs.length > 0 && (
                  <div className="rounded-xl border border-border overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setExpandedDocsId(isDocsExpanded ? null : scholarship.id)}
                      className="w-full p-3 bg-surface-subtle flex items-center justify-between text-xs font-semibold text-text-muted hover:text-text transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-primary-text" />
                        <span>{t('saved.doc_checklist')} ({formatNumber(readyDocsCount)}/{formatNumber(requiredDocs.length)} {t('card.ready')})</span>
                      </span>
                      <span className="flex items-center gap-1.5 text-primary-text font-bold">
                        {isDocsExpanded ? (
                          <><span>{t('saved.hide_docs')}</span><ChevronUp className="w-4 h-4" /></>
                        ) : (
                          <><span>{t('saved.view_docs')}</span><ChevronDown className="w-4 h-4" /></>
                        )}
                      </span>
                    </button>

                    {isDocsExpanded && (
                      <div className="p-3.5 bg-surface space-y-2 border-t border-border">
                        <p className="text-[11px] text-text-muted">
                          {t('saved.tick_docs')}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          {requiredDocs.map((docName) => {
                            const isReady = !!checklist[docName]?.hasDocument;
                            return (
                              <label
                                key={docName}
                                className={`flex items-center gap-2.5 p-2 rounded-lg border cursor-pointer transition-colors ${
                                  isReady
                                    ? 'bg-success-soft border-success-border text-success-text font-semibold'
                                    : 'bg-surface-subtle border-border text-text-muted'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isReady}
                                  onChange={(e) => toggleDocument(docName, e.target.checked)}
                                  className="w-4 h-4 rounded accent-primary focus:ring-focus-ring"
                                />
                                <span className="truncate">{docName}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Notes Area */}
                <div className="p-3.5 rounded-xl bg-surface-subtle border border-border text-xs space-y-2">
                  <div className="flex items-center justify-between font-semibold text-text">
                    <span className="flex items-center gap-1.5">
                      <Edit3 className="w-3.5 h-3.5 text-primary-text" />
                      <span>{t('saved.notes_label')}</span>
                    </span>
                    {editingNoteId !== scholarship.id && (
                      <button
                        onClick={() => handleStartEditNote(scholarship.id, bookmark.notes)}
                        className="text-primary-text font-bold underline hover:opacity-80 cursor-pointer"
                      >
                        {bookmark.notes ? t('saved.edit_notes') : t('saved.add_notes')}
                      </button>
                    )}
                  </div>

                  {editingNoteId === scholarship.id ? (
                    <div className="space-y-2">
                      <textarea
                        value={noteText}
                        onChange={(e) => setNoteText(e.target.value)}
                        placeholder={t('saved.notes_placeholder')}
                        rows={2}
                        className="w-full p-2.5 rounded-lg border border-border-strong bg-surface text-text placeholder:text-text-muted/60 text-xs focus:ring-2 focus:ring-focus-ring focus:outline-hidden"
                      />
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => setEditingNoteId(null)}
                          className="py-1 px-3 rounded-md border border-border-strong text-text-muted hover:text-text text-xs cursor-pointer"
                        >
                          {t('btn.cancel')}
                        </button>
                        <button
                          onClick={() => handleSaveNote(scholarship.id, bookmark.status, bookmark.appliedDate)}
                          className="py-1 px-3 rounded-md bg-action hover:bg-action-hover text-action-fg font-bold text-xs cursor-pointer"
                        >
                          {t('btn.save_notes')}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-text-muted italic">
                      {bookmark.notes || t('saved.no_notes')}
                    </p>
                  )}
                </div>

                {/* Action buttons footer */}
                <div className="pt-2 border-t border-border flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span className="text-text-muted">
                    {t('saved.saved_on', { date: formatDate(bookmark.savedAt) })}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => { void generateApplicationKitPdf(scholarship, profile, checklist); }}
                      className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-xl border border-border-strong font-semibold text-text hover:bg-surface-subtle transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-text-muted" />
                      <span>{t('btn.download_pdf')}</span>
                    </button>

                    {scholarship.portalUrl && (
                      <a
                        href={scholarship.portalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-action hover:bg-action-hover text-action-fg font-semibold shadow-card transition-colors"
                      >
                        <span>{t('btn.apply_official_portal')}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};

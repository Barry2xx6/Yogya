import React, { useState } from 'react';
import { 
  Image as ImageIcon, 
  AlertTriangle, 
  ShieldCheck, 
  Eye, 
  X, 
  Upload,
  Info
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { STANDARD_DOCUMENTS, DocumentDefinition } from '../services/dataService';
import { PrivacyNotice } from '../components/DisclaimerBanner';
import { useI18n } from '../context/LanguageContext';
import { formatNumber } from '../services/i18n';

export const DocumentsPage: React.FC = () => {
  const { checklist, toggleDocument, setDocPreview, documentCompletionPercentage } = useApp();
  const { t } = useI18n();
  
  const [filterMode, setFilterMode] = useState<'all' | 'ready' | 'pending'>('all');
  const [activePreviewDoc, setActivePreviewDoc] = useState<{ name: string; url: string } | null>(null);

  const readyCount = STANDARD_DOCUMENTS.filter(doc => checklist[doc.id]?.hasDocument).length;

  const handleFileChange = (docId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Create local in-memory URL (never uploaded, never saved to localStorage)
      const localUrl = URL.createObjectURL(file);
      setDocPreview(docId, localUrl);
      // Automatically toggle to "I have this"
      toggleDocument(docId, true);
    }
  };

  const handleRemovePreview = (docId: string) => {
    setDocPreview(docId, undefined);
  };

  const filteredDocs = STANDARD_DOCUMENTS.filter(doc => {
    const isReady = !!checklist[doc.id]?.hasDocument;
    if (filterMode === 'ready') return isReady;
    if (filterMode === 'pending') return !isReady;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-24 lg:pb-12">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-text">
              {t('docs.title')}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-text-muted mt-1">
            {t('docs.subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <PrivacyNotice />
        </div>
      </div>

      {/* Progress & Readiness Overview Bar */}
      <div className="bg-surface rounded-2xl border border-border p-4 sm:p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 flex-1">
          <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
            <span className="text-text-muted">
              {t('docs.readiness')}{' '}
              <strong className="text-text">
                {t('docs.ready_of', { ready: readyCount, total: STANDARD_DOCUMENTS.length })}
              </strong> ({formatNumber(documentCompletionPercentage)}%)
            </span>
          </div>
          <div className="w-full bg-surface-subtle h-2.5 rounded-full overflow-hidden">
            <div 
              className="bg-action h-full rounded-full transition-all duration-300"
              style={{ width: `${documentCompletionPercentage}%` }}
            />
          </div>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center bg-surface-subtle border border-border p-1 rounded-xl self-start sm:self-auto">
          {[
            { id: 'all', label: t('docs.all'), count: STANDARD_DOCUMENTS.length },
            { id: 'ready', label: t('docs.ready'), count: readyCount },
            { id: 'pending', label: t('docs.pending'), count: STANDARD_DOCUMENTS.length - readyCount }
          ].map(m => (
            <button
              key={m.id}
              onClick={() => setFilterMode(m.id as any)}
              className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                filterMode === m.id
                  ? 'bg-surface text-primary-text shadow-card'
                  : 'text-text-muted hover:text-text'
              }`}
            >
              {m.label} ({formatNumber(m.count)})
            </button>
          ))}
        </div>
      </div>

      {/* Crucial Income Certificate Warning Callout */}
      <div className="p-4 rounded-2xl bg-warning-soft border border-warning-border shadow-card">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-surface/60 text-warning-text shrink-0 mt-0.5">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="space-y-1 text-xs sm:text-sm text-warning-text">
            <h3 className="font-bold">{t('docs.crucial_title')}</h3>
            <p className="leading-relaxed">
              {t('docs.crucial_body')}
            </p>
          </div>
        </div>
      </div>

      {/* Documents Grid / List (Mobile is vertical list, Desktop is grid of tiles) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDocs.map((doc: DocumentDefinition) => {
          const docState = checklist[doc.id];
          const isReady = !!docState?.hasDocument;
          const previewUrl = docState?.previewUrl;
          const localizedName = t(`doc.${doc.id}.name`) || doc.name;
          const localizedDesc = t(`doc.${doc.id}.desc`) || doc.description;
          const localizedWarn = doc.warning ? (t(`doc.${doc.id}.warn`) || doc.warning) : '';

          return (
            <div
              key={doc.id}
              className={`flex flex-col justify-between p-5 rounded-2xl border transition-all duration-200 shadow-card ${
                isReady
                  ? 'bg-surface border-success-border'
                  : 'bg-surface border-border hover:border-border-strong'
              }`}
            >
              <div>
                
                {/* Header: Title and Toggle */}
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h3 className="font-bold text-sm sm:text-base text-text leading-snug">
                    {localizedName}
                  </h3>

                  {/* Toggle: "I have this" */}
                  <label className="flex items-center gap-1.5 cursor-pointer shrink-0 select-none">
                    <input
                      type="checkbox"
                      checked={isReady}
                      onChange={(e) => toggleDocument(doc.id, e.target.checked)}
                      className="w-5 h-5 rounded accent-primary focus:ring-focus-ring border-border-strong"
                    />
                    <span className={`text-xs font-bold ${isReady ? 'text-success-text' : 'text-text-muted'}`}>
                      {isReady ? t('docs.ready') : t('docs.pending')}
                    </span>
                  </label>
                </div>

                {/* Description */}
                <p className="text-xs text-text-muted leading-relaxed mb-3">
                  {localizedDesc}
                </p>

                {/* Specific Warning callout if any */}
                {localizedWarn && (
                  <div className="p-2.5 rounded-xl bg-warning-soft border border-warning-border text-[11px] text-warning-text mb-3 flex items-start gap-1.5">
                    <Info className="w-3.5 h-3.5 text-warning-text shrink-0 mt-0.5" />
                    <span>{localizedWarn}</span>
                  </div>
                )}
              </div>

              {/* Local-only Preview Action Area */}
              <div className="pt-3 border-t border-border mt-auto flex items-center justify-between gap-2 text-xs">
                {previewUrl ? (
                  <div className="flex items-center gap-2 w-full">
                    <button
                      onClick={() => setActivePreviewDoc({ name: localizedName, url: previewUrl })}
                      className="flex-1 py-1.5 px-3 rounded-xl bg-surface-subtle hover:bg-border text-text font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-primary-text" />
                      <span>{t('docs.view_preview')}</span>
                    </button>
                    <button
                      onClick={() => handleRemovePreview(doc.id)}
                      className="p-1.5 rounded-xl text-text-muted hover:text-danger-text hover:bg-danger-soft transition-colors cursor-pointer"
                      title={t('docs.remove_preview')}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-dashed border-border-strong hover:border-focus-ring hover:bg-surface-subtle text-text-muted hover:text-text cursor-pointer transition-colors text-center">
                    <Upload className="w-3.5 h-3.5 text-text-muted" />
                    <span className="font-medium text-[11px]">{t('docs.test_preview')}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileChange(doc.id, e)}
                    />
                  </label>
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* Local-Only Image Preview Modal */}
      {activePreviewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay backdrop-blur-xs">
          <div className="bg-surface rounded-3xl p-5 max-w-lg w-full border border-border shadow-elevated space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <div className="flex items-center gap-2 font-bold text-sm text-text">
                <ImageIcon className="w-4 h-4 text-primary-text" />
                <span>{activePreviewDoc.name}</span>
              </div>
              <button
                onClick={() => setActivePreviewDoc(null)}
                className="p-1 rounded-lg text-text-muted hover:text-text cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative rounded-2xl overflow-hidden bg-surface-subtle max-h-[60vh] flex items-center justify-center">
              <img
                src={activePreviewDoc.url}
                alt={activePreviewDoc.name}
                className="max-h-[60vh] w-auto object-contain"
              />
            </div>

            <div className="text-[11px] text-text-muted flex items-center justify-center gap-1.5 pt-1">
              <ShieldCheck className="w-4 h-4 text-success-text" />
              <span>{t('docs.preview_footer')}</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

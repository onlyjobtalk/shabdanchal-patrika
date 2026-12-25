import { useEffect } from 'react';
import { ArrowRight, FileText, X } from 'lucide-react';
import type { JournalIssue } from '../data/journalData';
import { EditorialImage } from './EditorialImage';
import { normalizePdfUrl } from './PdfPreviewEmbed';

interface IssueDetailModalProps {
  issue: JournalIssue | null;
  onClose: () => void;
  onOpenSubmit: () => void;
}

export function IssueDetailModal({
  issue,
  onClose,
  onOpenSubmit,
}: IssueDetailModalProps) {
  useEffect(() => {
    if (!issue) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [issue, onClose]);

  if (!issue) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1E]/60 p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="issue-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-3xl bg-[#F9F9F6] border border-[#DEDCD4] max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-[#F9F9F6] border-b border-[#DEDCD4] px-6 py-4 flex items-center justify-between gap-4">
          <div className="text-[13px] text-[#52514D]">
            <span className="font-medium text-[#1A3250]">{issue.categoryLabel}</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>{issue.editionNote}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="बंद करें"
            className="w-9 h-9 rounded-xl inline-flex items-center justify-center border border-[#DEDCD4] text-[#1A1A1E] hover:bg-[#F1F0EB] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
            <div className="sm:col-span-4 rounded-2xl border border-[#DEDCD4] overflow-hidden bg-[#F1F0EB]">
              <EditorialImage
                src={issue.coverImage}
                alt={issue.coverAlt}
                className="w-full aspect-[3/4]"
                fallbackTitle={issue.categoryLabel}
                fallbackSubtitle="शब्दांचल ई-पत्रिका"
              />
            </div>
            <div className="sm:col-span-8 space-y-4">
              <h2
                id="issue-modal-title"
                className="font-display text-[26px] sm:text-[30px] leading-[1.25] text-[#1A1A1E]"
              >
                {issue.title}
              </h2>
              <p className="text-[15px] leading-[1.7] text-[#52514D]">{issue.subtitle}</p>
              <dl className="divide-y divide-[#DEDCD4] border-y border-[#DEDCD4] text-[13px]">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#6E6C66]">प्रकाशन चक्र</dt>
                  <dd className="text-[#1A1A1E] font-medium text-right">{issue.publicationCycle}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#6E6C66]">भाषा</dt>
                  <dd className="text-[#1A1A1E] font-medium text-right">{issue.language}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#6E6C66]">प्रमुख विषय</dt>
                  <dd className="text-[#1A1A1E] text-right">{issue.focusThemes.join(' · ')}</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-display text-[20px] text-[#1A1A1E]">अंक परिचय</h3>
            <p className="font-serif-body text-[15px] leading-[1.85] text-[#52514D]">
              {issue.summary}
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-[20px] text-[#1A1A1E]">विषय-अनुक्रम संरचना</h3>
            <div className="divide-y divide-[#DEDCD4] border-y border-[#DEDCD4]">
              {issue.sections.map((section) => (
                <div
                  key={section.number}
                  className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-[12px] text-[#7A6031] tabular-nums shrink-0">
                      {section.number}.
                    </span>
                    <div>
                      <p className="text-[15px] font-medium text-[#1A1A1E]">{section.heading}</p>
                      <p className="text-[13px] text-[#52514D] mt-0.5">{section.description}</p>
                    </div>
                  </div>
                  <span className="text-[12px] text-[#6E6C66] whitespace-nowrap shrink-0 pl-7 sm:pl-0">
                    {section.discipline}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {issue.pdfUrl && (() => {
              const normalized = normalizePdfUrl(issue.pdfUrl);
              return (
                <>
                  <a
                    href="#/quarterly-issues"
                    onClick={onClose}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#7A1E24] hover:bg-[#0D2447] text-white text-[13px] font-medium px-5 py-2.5 transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                    <span>PDF प्रिव्यू देखें</span>
                  </a>
                  {normalized && (
                    <a
                      href={normalized.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      className="inline-flex items-center gap-2 rounded-xl bg-[#1A3250] hover:bg-[#13253C] text-white text-[13px] font-medium px-5 py-2.5 transition-colors"
                    >
                      <FileText className="w-4 h-4" />
                      <span>पूर्ण PDF डाउनलोड करें</span>
                    </a>
                  )}
                </>
              );
            })()}
            <a
              href={issue.externalUrl}
              onClick={onClose}
              className={`inline-flex items-center gap-1.5 rounded-xl text-[13px] font-medium px-5 py-2.5 transition-colors ${
                issue.pdfUrl
                  ? 'border border-[#0D2447] text-[#0D2447] hover:bg-[#0D2447] hover:text-white'
                  : 'bg-[#0D2447] hover:bg-[#6E1D1B] text-white'
              }`}
            >
              <span>रचनाएँ पढ़ें</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSubmit();
              }}
              className="inline-flex items-center rounded-xl border border-[#1A3250] text-[#1A3250] hover:bg-[#1A3250] hover:text-white text-[13px] font-medium px-5 py-2.5 transition-colors cursor-pointer"
            >
              आगामी अंक हेतु शोध-पत्र भेजें
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Download,
  ExternalLink,
  FileText,
  Search,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { EditorialImage } from '../components/EditorialImage';
import { PageBanner } from '../components/PageBanner';
import { PdfPreviewEmbed, normalizePdfUrl } from '../components/PdfPreviewEmbed';
import { useCms } from '../contexts/CmsContext';
import type { IssueCategory, JournalIssue } from '../data/journalData';

interface QuarterlyIssuesPageProps {
  onOpenSubmit: () => void;
}

const FILTER_TABS: { id: IssueCategory; label: string }[] = [
  { id: 'all', label: 'सभी अंक' },
  { id: 'current', label: 'वर्तमान अंक' },
  { id: 'inaugural', label: 'प्रवेशांक' },
  { id: 'special', label: 'विशेषांक' },
  { id: 'archive', label: 'पूर्व अंक' },
];

const CARD_THEMES = [
  { top: 'border-t-[#7A1E24]', text: 'text-[#7A1E24]', bg: 'bg-[#FCF5F5]' },
  { top: 'border-t-[#185742]', text: 'text-[#185742]', bg: 'bg-[#F4F9F6]' },
  { top: 'border-t-[#14536E]', text: 'text-[#14536E]', bg: 'bg-[#F2F7FA]' },
  { top: 'border-t-[#4D2552]', text: 'text-[#4D2552]', bg: 'bg-[#F7F3F9]' },
];

export function QuarterlyIssuesPage({ onOpenSubmit }: QuarterlyIssuesPageProps) {
  const { issues, isAdmin, settings } = useCms();
  const [activeCategory, setActiveCategory] = useState<IssueCategory>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>('');
  const [localPreviewFile, setLocalPreviewFile] = useState<File | null>(null);
  const viewerRef = useRef<HTMLDivElement | null>(null);

  const orderedIssues = useMemo(() => {
    return [...issues].sort((a, b) => {
      const aPdf = a.pdfUrl?.trim() ? 1 : 0;
      const bPdf = b.pdfUrl?.trim() ? 1 : 0;
      if (a.isLead !== b.isLead) return a.isLead ? -1 : 1;
      if (aPdf !== bPdf) return bPdf - aPdf;
      return 0;
    });
  }, [issues]);

  const filteredIssues = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orderedIssues.filter((issue) => {
      const matchCat = activeCategory === 'all' || issue.category === activeCategory;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        issue.title.toLowerCase().includes(q) ||
        issue.subtitle.toLowerCase().includes(q) ||
        issue.publicationCycle.toLowerCase().includes(q) ||
        issue.editionNote.toLowerCase().includes(q) ||
        issue.summary.toLowerCase().includes(q) ||
        issue.focusThemes.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [orderedIssues, activeCategory, query]);

  useEffect(() => {
    if (!selectedId && orderedIssues.length > 0) {
      setSelectedId(orderedIssues[0].id);
    }
  }, [orderedIssues, selectedId]);

  const activeIssue: JournalIssue | undefined =
    orderedIssues.find((item) => item.id === selectedId) || orderedIssues[0];

  const handleSelectIssue = (issue: JournalIssue) => {
    setSelectedId(issue.id);
    setLocalPreviewFile(null);
    if (viewerRef.current) {
      viewerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const pdfCount = orderedIssues.filter((i) => Boolean(i.pdfUrl?.trim())).length;

  return (
    <div className="bg-[#FAF8F3]">
      <PageBanner
        variant="crimson"
        kicker="त्रैमासिक अंक PDF प्रकाशन"
        title="त्रैमासिक अंक — संपूर्ण PDF प्रिव्यू एवं संग्रह"
        subtitle={`${settings.volumeLabel} सहित शब्दांचल ई-पत्रिका के प्रत्येक त्रैमासिक अंक, वर्ष एवं संस्करण के अनुसार संकलित PDF दस्तावेज़। सीधे यहाँ पढ़ें या डाउनलोड करें।`}
        breadcrumbs={[
          { label: 'प्रमुख पृष्ठ', href: '#/' },
          { label: 'त्रैमासिक अंक PDF' },
        ]}
      />

      {/* Quick Summary Bar */}
      <section className="bg-[#FFFFFF] border-b border-[#DED9CB]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13.5px] text-[#373B47]">
            <span className="inline-flex items-center gap-2 font-semibold text-[#0D2447]">
              <BookOpen className="w-4 h-4 text-[#7A1E24]" />
              कुल अंक: <span className="tabular-nums">{orderedIssues.length}</span>
            </span>
            <span className="inline-flex items-center gap-2 font-semibold text-[#185742]">
              <FileText className="w-4 h-4" />
              उपलब्ध PDF: <span className="tabular-nums">{pdfCount}</span>
            </span>
            <span className="inline-flex items-center gap-2 text-[#464A56]">
              <Calendar className="w-4 h-4 text-[#C28E27]" />
              त्रैमासिक प्रकाशन चक्र
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isAdmin && (
              <a
                href="#/admin"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D2447] hover:bg-[#7A1E24] text-white text-[12.5px] font-semibold px-4 py-2 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#F0D797]" />
                <span>एडमिन से नया अंक PDF प्रकाशित करें</span>
              </a>
            )}
            <button
              type="button"
              onClick={onOpenSubmit}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#7A1E24] text-[#7A1E24] hover:bg-[#7A1E24] hover:text-white text-[12.5px] font-semibold px-4 py-2 transition-colors cursor-pointer"
            >
              <span>आगामी अंक हेतु शोध-पत्र भेजें</span>
            </button>
          </div>
        </div>
      </section>

      {/* Active Embedded PDF Viewer Section */}
      {activeIssue && (
        <section ref={viewerRef} className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-12 pb-10 scroll-mt-24">
          <div className="rounded-3xl bg-white border border-[#DED9CB] border-t-4 border-t-[#C28E27] shadow-[0_10px_30px_rgba(13,36,71,0.06)] p-5 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pb-6 border-b border-[#DED9CB]">
              <div className="lg:col-span-3 max-w-[240px]">
                <div className="rounded-2xl overflow-hidden border border-[#DED9CB] bg-[#FAF8F3] p-1.5">
                  <EditorialImage
                    src={activeIssue.coverImage}
                    alt={activeIssue.coverAlt}
                    className="w-full aspect-[3/4] rounded-xl"
                    fallbackTitle={activeIssue.categoryLabel}
                    fallbackSubtitle="शब्दांचल ई-पत्रिका"
                  />
                </div>
              </div>

              <div className="lg:col-span-9 space-y-3.5">
                <div className="flex flex-wrap items-center gap-2 text-[12px]">
                  <span className="font-semibold text-white bg-[#7A1E24] rounded-lg px-2.5 py-0.5">
                    {activeIssue.categoryLabel}
                  </span>
                  {activeIssue.publicationCycle && (
                    <span className="font-semibold text-[#0D2447] bg-[#F2F6FB] border border-[#DED9CB] rounded-lg px-2.5 py-0.5">
                      {activeIssue.publicationCycle}
                    </span>
                  )}
                  <span className="text-[#5B5F6B]">{activeIssue.editionNote}</span>
                </div>

                <h2 className="font-display text-[clamp(1.6rem,2.6vw,2.25rem)] leading-[1.25] text-[#0D2447]">
                  {activeIssue.title}
                </h2>

                {activeIssue.subtitle && (
                  <p className="text-[14.5px] font-medium text-[#185742]">{activeIssue.subtitle}</p>
                )}

                <p className="font-serif-body text-[15px] leading-[1.8] text-[#3A3E4A]">
                  {activeIssue.summary}
                </p>

                {activeIssue.focusThemes.length > 0 && (
                  <p className="text-[13px] text-[#464A56]">
                    <span className="font-semibold text-[#0D2447]">प्रमुख विषय:</span>{' '}
                    {activeIssue.focusThemes.join(' · ')}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={activeIssue.externalUrl || '#/articles'}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D2447] hover:bg-[#14536E] text-white text-[13px] font-medium px-5 py-2.5 transition-colors"
                  >
                    <span>इस अंक के आलेख पढ़ें</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                  {activeIssue.pdfUrl && (() => {
                    const normalized = normalizePdfUrl(activeIssue.pdfUrl);
                    return normalized ? (
                      <>
                        <a
                          href={normalized.openUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#0D2447] text-[#0D2447] hover:bg-[#F2F6FB] text-[13px] font-medium px-4 py-2.5 transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>पूर्ण स्क्रीन खोलें</span>
                        </a>
                        <a
                          href={normalized.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#C28E27] hover:bg-[#A6781E] text-white text-[13px] font-semibold px-4 py-2.5 transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>PDF डाउनलोड करें</span>
                        </a>
                      </>
                    ) : null;
                  })()}
                </div>
              </div>
            </div>

            {activeIssue.pdfUrl?.trim() || localPreviewFile ? (
              <PdfPreviewEmbed
                url={localPreviewFile ? '' : activeIssue.pdfUrl}
                localFile={localPreviewFile}
                onClearLocalFile={() => setLocalPreviewFile(null)}
                title={activeIssue.title}
                subtitle={`${activeIssue.categoryLabel} · ${activeIssue.publicationCycle || activeIssue.editionNote}`}
                accentColor="maroon"
              />
            ) : (
              <div className="rounded-2xl bg-[#FCF8EE] border border-[#C28E27]/50 border-t-4 border-t-[#C28E27] p-8 sm:p-12 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-white border border-[#C28E27]/50 flex items-center justify-center text-[#7A1E24]">
                  <BookOpen className="w-7 h-7" />
                </div>
                <h3 className="font-display text-[24px] text-[#0D2447]">
                  इस अंक की संपूर्ण PDF शीघ्र अपलोड की जाएगी
                </h3>
                <p className="text-[14.5px] text-[#464A56] max-w-[56ch] mx-auto leading-[1.75]">
                  वर्तमान में इस अंक की संकलित PDF फ़ाइल संपादकीय टीम द्वारा तैयार की जा रही है। अपलोड होने पर यह यहीं <strong>असली किताब की तरह पन्ने पलटने वाले (Flipbook) व्यू</strong> में खुलेगी। आप चाहें तो अभी अपने कंप्यूटर से किसी PDF को चुनकर बुक व्यू टेस्ट कर सकते हैं।
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#7A1E24] hover:bg-[#0D2447] text-white text-[13px] font-semibold px-5 py-2.5 transition-colors cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>PDF चुनकर किताब व्यू देखें</span>
                    <input
                      type="file"
                      accept="application/pdf,.pdf"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        setLocalPreviewFile(f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <a
                    href="#/articles"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D2447] hover:bg-[#14536E] text-white text-[13px] font-semibold px-5 py-2.5 transition-colors"
                  >
                    <span>प्रकाशित आलेख पढ़ें</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href="#/admin"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#185742] text-[#185742] hover:bg-[#185742] hover:text-white text-[13px] font-semibold px-5 py-2.5 transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>एडमिन लॉगिन से PDF जोड़ें</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Archive Grid of All Quarterly Issues */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-6 pb-16 lg:pb-20 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-[#DED9CB]">
          <div className="space-y-1.5">
            <p className="text-[12px] font-semibold text-[#185742]">अंकानुसार संग्रह</p>
            <h2 className="font-display text-[clamp(1.75rem,2.6vw,2.3rem)] text-[#0D2447]">
              अन्य त्रैमासिक अंक चुनें एवं प्रिव्यू देखें
            </h2>
          </div>

          <div className="relative w-full lg:w-64">
            <Search className="w-4 h-4 text-[#666A73] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="वर्ष, अंक या विषय खोजें..."
              aria-label="वर्ष, अंक या विषय खोजें"
              className="w-full pl-9 pr-3 py-2 text-[14px] rounded-xl bg-white border border-[#DED9CB] focus:border-[#0D2447] focus:outline-none"
            />
          </div>
        </div>

        <div
          role="tablist"
          aria-label="त्रैमासिक अंक श्रेणियाँ"
          className="flex flex-wrap items-center gap-1.5"
        >
          {FILTER_TABS.map((tab) => {
            const active = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveCategory(tab.id)}
                className={`px-4 py-2 text-[13px] font-medium rounded-xl border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0D2447] text-white border-[#C28E27]'
                    : 'bg-white text-[#464A56] border-transparent hover:bg-[#FCF8EE] hover:text-[#0D2447]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {filteredIssues.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#DED9CB] p-12 text-center space-y-3">
            <p className="font-display text-[22px] text-[#0D2447]">कोई मेल खाता अंक नहीं मिला</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveCategory('all');
              }}
              className="px-4 py-2 text-[13px] font-medium rounded-xl border border-[#0D2447] text-[#0D2447] hover:bg-[#0D2447] hover:text-white cursor-pointer"
            >
              सभी अंक दिखाएँ
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredIssues.map((issue, idx) => {
              const theme = CARD_THEMES[idx % CARD_THEMES.length];
              const isSelected = activeIssue?.id === issue.id;
              const normalized = issue.pdfUrl ? normalizePdfUrl(issue.pdfUrl) : null;

              return (
                <article
                  key={issue.id}
                  className={`flex flex-col rounded-2xl overflow-hidden border border-t-4 ${theme.top} ${theme.bg} transition-all duration-200 ${
                    isSelected
                      ? 'border-[#0D2447] ring-2 ring-[#C28E27]/60 shadow-[0_12px_28px_rgba(13,36,71,0.12)]'
                      : 'border-[#DED9CB] hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(13,36,71,0.08)]'
                  }`}
                >
                  <div className="aspect-[4/3] overflow-hidden border-b border-[#DED9CB] bg-[#ECE9E1] relative">
                    <EditorialImage
                      src={issue.coverImage}
                      alt={issue.coverAlt}
                      className="w-full h-full"
                      fallbackTitle={issue.categoryLabel}
                      fallbackSubtitle="शब्दांचल अंक"
                    />
                    <span
                      className={`absolute top-3 left-3 rounded-lg text-[11px] font-semibold px-2.5 py-1 text-white ${
                        normalized ? 'bg-[#185742]' : 'bg-[#0D2447]/90'
                      }`}
                    >
                      {normalized ? 'PDF उपलब्ध' : 'शीघ्र उपलब्ध'}
                    </span>
                  </div>

                  <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                    <div className="space-y-2">
                      <p className={`text-[12px] font-semibold ${theme.text}`}>
                        {issue.categoryLabel}
                        {issue.publicationCycle ? ` · ${issue.publicationCycle}` : ''}
                      </p>
                      <h3 className="font-display text-[20px] leading-[1.3] text-[#0D2447]">
                        {issue.title}
                      </h3>
                      <p className="text-[13.5px] leading-[1.65] text-[#464A56] line-clamp-3">
                        {issue.summary}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#DED9CB]/80 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleSelectIssue(issue)}
                        className={`inline-flex items-center gap-1.5 rounded-xl text-[12.5px] font-semibold px-3.5 py-2 transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#C28E27] text-white'
                            : 'bg-[#0D2447] hover:bg-[#7A1E24] text-white'
                        }`}
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>{isSelected ? 'अभी खुला है' : 'प्रिव्यू देखें'}</span>
                      </button>

                      {normalized ? (
                        <a
                          href={normalized.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          className={`inline-flex items-center gap-1 text-[12.5px] font-semibold ${theme.text} hover:underline underline-offset-4`}
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>डाउनलोड</span>
                        </a>
                      ) : (
                        <a
                          href={issue.externalUrl || '#/articles'}
                          className={`inline-flex items-center gap-1 text-[12.5px] font-semibold ${theme.text} hover:underline underline-offset-4`}
                        >
                          <span>आलेख पढ़ें</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

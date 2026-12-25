import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { useCms } from '../contexts/CmsContext';
import type { IssueCategory, JournalIssue } from '../data/journalData';
import { EditorialImage } from './EditorialImage';

interface IssuesSectionProps {
  onSelectIssue: (issue: JournalIssue) => void;
  onOpenSubmit: () => void;
}

const FILTER_TABS: { id: IssueCategory; label: string }[] = [
  { id: 'all', label: 'सभी अंक' },
  { id: 'current', label: 'वर्तमान अंक' },
  { id: 'inaugural', label: 'प्रवेशांक' },
  { id: 'special', label: 'विशेषांक' },
  { id: 'archive', label: 'पूर्व अंक' },
];

export function IssuesSection({ onSelectIssue, onOpenSubmit }: IssuesSectionProps) {
  const { issues } = useCms();
  const [activeCategory, setActiveCategory] = useState<IssueCategory>('all');
  const [query, setQuery] = useState('');

  const filteredIssues = useMemo(() => {
    const q = query.trim().toLowerCase();
    return issues.filter((issue) => {
      const matchCategory = activeCategory === 'all' || issue.category === activeCategory;
      if (!matchCategory) return false;
      if (!q) return true;
      return (
        issue.title.toLowerCase().includes(q) ||
        issue.subtitle.toLowerCase().includes(q) ||
        issue.summary.toLowerCase().includes(q) ||
        issue.focusThemes.some((theme) => theme.toLowerCase().includes(q)) ||
        issue.sections.some(
          (sec) =>
            sec.heading.toLowerCase().includes(q) ||
            sec.discipline.toLowerCase().includes(q)
        )
      );
    });
  }, [issues, activeCategory, query]);

  const leadIssue =
    activeCategory === 'all' && !query.trim()
      ? filteredIssues.find((item) => item.isLead)
      : undefined;
  const secondaryIssues = leadIssue
    ? filteredIssues.filter((item) => item.id !== leadIssue.id)
    : filteredIssues;

  const issueCardThemes = [
    { top: 'border-t-[#185742]', text: 'text-[#185742]', bg: 'bg-[#F4F9F6]', btn: 'text-[#185742] hover:text-[#0D2447]' },
    { top: 'border-t-[#7A1E24]', text: 'text-[#7A1E24]', bg: 'bg-[#FCF5F5]', btn: 'text-[#7A1E24] hover:text-[#0D2447]' },
    { top: 'border-t-[#14536E]', text: 'text-[#14536E]', bg: 'bg-[#F2F7FA]', btn: 'text-[#14536E] hover:text-[#0D2447]' },
    { top: 'border-t-[#4D2552]', text: 'text-[#4D2552]', bg: 'bg-[#F7F3F9]', btn: 'text-[#4D2552] hover:text-[#0D2447]' },
  ];

  return (
    <section id="issues" className="border-b border-[#DED9CB] bg-[#FAF8F3]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#DED9CB]">
          <div className="space-y-2 max-w-[60ch]">
            <p className="text-[12px] text-[#7A1E24] font-semibold">
              प्रकाशन श्रृंखला एवं अभिलेखागार
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3vw,2.6rem)] leading-[1.2] text-[#0D2447]">
              पत्रिका के अंक, विशेषांक एवं पूर्व संकलन
            </h2>
            <p className="text-[15px] leading-[1.7] text-[#464A56]">
              शब्दांचल ई-पत्रिका के प्रवेशांक, वर्तमान नियमित अंक, जनजातीय एवं लोक-संस्कृति विशेषांक तथा पूर्व प्रकाशित संस्करणों का क्रमबद्ध विवरण।
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#666A73] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="अंक या विषय खोजें..."
                aria-label="अंक या विषय खोजें"
                className="w-full sm:w-56 pl-9 pr-3 py-2 text-[14px] rounded-xl bg-[#FFFFFF] border border-[#DED9CB] text-[#161922] placeholder:text-[#666A73] focus:border-[#0D2447] focus:outline-none transition-colors"
              />
            </div>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="अंक श्रेणियाँ"
          className="flex flex-wrap items-center gap-1.5 pt-5 pb-8"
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
                className={`px-4 py-2 text-[13px] font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  active
                    ? 'border-[#C28E27] text-white bg-[#0D2447]'
                    : 'border-transparent bg-white/70 text-[#464A56] hover:text-[#0D2447] hover:bg-[#FCF8EE]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {filteredIssues.length === 0 ? (
          <div className="rounded-2xl border border-[#DED9CB] border-t-4 border-t-[#7A1E24] bg-[#FFFFFF] py-14 px-6 text-center space-y-3">
            <p className="font-display text-[22px] text-[#0D2447]">
              कोई मेल खाता हुआ अंक नहीं मिला
            </p>
            <p className="text-[14px] text-[#464A56]">
              कृपया अन्य शब्द से खोजें अथवा सभी अंक देखने के लिए फ़िल्टर रीसेट करें।
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveCategory('all');
              }}
              className="mt-2 px-4 py-2 text-[13px] font-medium rounded-xl border border-[#0D2447] text-[#0D2447] hover:bg-[#0D2447] hover:text-white transition-colors cursor-pointer"
            >
              सभी अंक दिखाएँ
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {leadIssue && (
              <article className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-[#DED9CB] border-t-4 border-t-[#7A1E24] bg-[#FCF8EE] shadow-[0_8px_28px_rgba(13,36,71,0.06)] items-stretch">
                <div className="lg:col-span-4 overflow-hidden bg-[#F1F0EB] border-b lg:border-b-0 lg:border-r border-[#DED9CB]">
                  <EditorialImage
                    src={leadIssue.coverImage}
                    alt={leadIssue.coverAlt}
                    className="w-full h-full aspect-[3/4] lg:aspect-auto lg:min-h-[380px]"
                    fallbackTitle="वर्तमान अंक"
                    fallbackSubtitle="शब्दांचल ई-पत्रिका"
                  />
                </div>
                <div className="lg:col-span-8 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-[#464A56]">
                      <span className="font-semibold text-[#7A1E24]">{leadIssue.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{leadIssue.editionNote}</span>
                      <span aria-hidden="true">·</span>
                      <span>{leadIssue.language}</span>
                    </div>
                    <h3 className="font-display text-[clamp(1.6rem,2.6vw,2.2rem)] leading-[1.25] text-[#0D2447]">
                      {leadIssue.title}
                    </h3>
                    <p className="font-serif-body text-[15px] sm:text-[16px] leading-[1.8] text-[#3A3E4A] max-w-[62ch]">
                      {leadIssue.summary}
                    </p>
                    <p className="text-[13px] text-[#185742] font-medium">
                      प्रमुख विषय: {leadIssue.focusThemes.join(' · ')}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 pt-5 border-t border-[#C28E27]/35">
                    {leadIssue.sections.map((sec) => (
                      <div key={sec.number} className="flex items-baseline gap-2.5 text-[13px]">
                        <span className="font-mono text-[12px] font-semibold text-[#7A1E24] tabular-nums shrink-0">
                          {sec.number}.
                        </span>
                        <span className="text-[#0D2447] font-medium">{sec.heading}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => onSelectIssue(leadIssue)}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0D2447] hover:bg-[#7A1E24] text-white text-[13px] font-medium px-5 py-2.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      अंक विवरण एवं अनुक्रम देखें
                    </button>
                    <a
                      href={leadIssue.externalUrl}
                      className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#185742] border-b-2 border-[#C28E27] hover:text-[#7A1E24] py-1 transition-colors whitespace-nowrap"
                    >
                      <span>प्रकाशित रचनाएँ पढ़ें</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {secondaryIssues.map((issue, idx) => {
                const theme = issueCardThemes[idx % issueCardThemes.length];
                return (
                  <article
                    key={issue.id}
                    className={`flex flex-col rounded-2xl overflow-hidden border border-[#DED9CB] border-t-4 ${theme.top} ${theme.bg} h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_26px_rgba(13,36,71,0.08)]`}
                  >
                    <div className="aspect-[4/3] overflow-hidden border-b border-[#DED9CB] bg-[#F1F0EB]">
                      <EditorialImage
                        src={issue.coverImage}
                        alt={issue.coverAlt}
                        className="w-full h-full"
                        fallbackTitle={issue.categoryLabel}
                        fallbackSubtitle="शब्दांचल अभिलेखागार"
                      />
                    </div>
                    <div className="p-6 flex flex-col flex-1 justify-between gap-5">
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center gap-x-2 text-[12px] text-[#5B5F6B]">
                          <span className={`font-semibold ${theme.text}`}>{issue.categoryLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{issue.publicationCycle}</span>
                        </div>
                        <h3 className="font-display text-[21px] leading-[1.3] text-[#0D2447]">
                          {issue.title}
                        </h3>
                        <p className="text-[14px] leading-[1.7] text-[#464A56]">
                          {issue.summary}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-[#DED9CB]/80 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => onSelectIssue(issue)}
                          className={`text-[13px] font-semibold ${theme.btn} hover:underline underline-offset-4 cursor-pointer whitespace-nowrap`}
                        >
                          विवरण देखें
                        </button>
                        <a
                          href={issue.externalUrl}
                          className={`inline-flex items-center gap-1 text-[12px] font-semibold ${theme.btn} whitespace-nowrap`}
                        >
                          <span>पढ़ें</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-12 p-6 sm:p-8 rounded-3xl overflow-hidden bg-gradient-to-r from-[#0D2447] via-[#14536E] to-[#185742] text-white border-b-4 border-[#C28E27] flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-[0_12px_30px_rgba(13,36,71,0.12)]">
          <p className="text-[14.5px] leading-[1.7] text-[#E6ECF3] max-w-[58ch]">
            आगामी त्रैमासिक अंक हेतु हिंदी साहित्य, संस्कृति, शिक्षा एवं समाज विज्ञान विषयों पर मौलिक शोध-पत्र आमंत्रित हैं। प्रत्येक त्रैमासिक अंक की संपूर्ण PDF अलग पृष्ठ पर देखें।
          </p>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="#/quarterly-issues"
              className="inline-flex items-center gap-1.5 rounded-xl text-[13px] font-semibold bg-white/15 hover:bg-white hover:text-[#0D2447] border border-white/50 text-white px-5 py-2.5 transition-colors whitespace-nowrap"
            >
              <span>त्रैमासिक अंक PDF प्रिव्यू खोलें</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={onOpenSubmit}
              className="rounded-xl text-[13px] font-semibold bg-[#C28E27] hover:bg-[#A6781E] text-white px-5 py-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              आगामी अंक हेतु भेजें
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

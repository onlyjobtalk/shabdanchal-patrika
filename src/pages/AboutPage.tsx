import { ArrowRight } from 'lucide-react';
import { ABOUT_FULL_PARAGRAPHS, CALL_FOR_PAPERS_PARAGRAPHS } from '../data/articlesData';
import { JOURNAL_META } from '../data/journalData';
import { PageBanner } from '../components/PageBanner';

interface AboutPageProps {
  onOpenSubmit: () => void;
}

export function AboutPage({ onOpenSubmit }: AboutPageProps) {
  return (
    <div>
      <PageBanner
        variant="crimson"
        kicker="पत्रिका परिचय एवं उद्देश्य"
        title="शब्दांचल पत्रिका : साहित्य और समाज का दस्तावेज़"
        subtitle="लखनऊ (उत्तर प्रदेश) से प्रकाशित विशेषज्ञ-समीक्षित (Peer-Reviewed / Refereed), गैर-सरकारी एवं गैर-व्यावसायिक त्रैमासिक हिंदी शोध ई-पत्रिका।"
        breadcrumbs={[
          { label: 'प्रमुख पृष्ठ', href: '#/' },
          { label: 'पत्रिका परिचय' },
        ]}
      />

      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 lg:py-20 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-4 rounded-3xl bg-[#FFFFFF] border border-[#DEDAD0] p-8 flex flex-col items-center text-center space-y-5 shadow-[0_8px_24px_rgba(13,36,71,0.04)]">
            <div className="rounded-full bg-[#FAF9F5] p-3 border border-[#B88826]/60">
              <img
                src={JOURNAL_META.logoEmblem}
                alt="शब्दांचल पत्रिका प्रतीक चिह्न"
                className="w-48 h-48 object-contain rounded-full"
              />
            </div>
            <div className="space-y-1">
              <h2 className="font-display text-[24px] text-[#0D2447]">{JOURNAL_META.fullTitle}</h2>
              <p className="text-[13px] font-medium text-[#6E1D1B]">“{JOURNAL_META.motto}”</p>
            </div>
            <dl className="w-full divide-y divide-[#DEDAD0] border-y border-[#DEDAD0] text-[13px] text-left">
              <div className="py-2.5 flex justify-between gap-3">
                <dt className="text-[#666A73]">प्रकाशन रूप</dt>
                <dd className="text-[#161922] font-medium">त्रैमासिक ई-पत्रिका</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-3">
                <dt className="text-[#666A73]">समीक्षा मानक</dt>
                <dd className="text-[#161922] font-medium">Peer-Reviewed</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-3">
                <dt className="text-[#666A73]">प्रधान संपादक</dt>
                <dd className="text-[#161922] font-medium">{JOURNAL_META.chiefEditorName}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-3">
                <dt className="text-[#666A73]">पंजीकृत केंद्र</dt>
                <dd className="text-[#161922] font-medium">लखनऊ, उ.प्र.</dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-8 rounded-3xl bg-[#FFFFFF] border border-[#DEDAD0] p-7 sm:p-10 space-y-5 shadow-[0_8px_24px_rgba(13,36,71,0.04)]">
            <h2 className="font-display text-[28px] text-[#0D2447] border-b border-[#DEDAD0] pb-3">
              एक परिचय एवं दृष्टि
            </h2>
            <div className="font-serif-body text-[16px] leading-[1.9] text-[#1D212B] space-y-4">
              {ABOUT_FULL_PARAGRAPHS.filter(
                (p) =>
                  !p.startsWith('Facebook') &&
                  !p.startsWith('शब्दांचल पत्रिका : एक परिचय')
              ).map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>
        </div>

        {/* Call for Papers section directly from old site आमंत्रण सूचना */}
        <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-[#113E30] via-[#185742] to-[#0D2447] text-white border-t-4 border-[#C28E27] p-8 sm:p-12 space-y-6 shadow-[0_14px_34px_rgba(13,36,71,0.14)]">
          <div className="space-y-2">
            <p className="text-[12px] font-medium text-[#E6CF98]">आमंत्रण सूचना (Call for Papers)</p>
            <h2 className="font-display text-[clamp(1.75rem,3vw,2.4rem)] leading-[1.25] text-white">
              आगामी अंक हेतु रचनाएँ एवं शोध आलेख आमंत्रित
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-serif-body text-[15px] leading-[1.8] text-[#DDE3EC]">
            {CALL_FOR_PAPERS_PARAGRAPHS.slice(2, 16).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          <div className="pt-4 border-t border-[#E6CF98]/25 flex flex-wrap items-center justify-between gap-4">
            <div className="text-[14px] text-[#E6CF98]">
              प्रेषण ईमेल: <span className="font-mono text-white">{JOURNAL_META.email}</span> · संपर्क:{' '}
              <span className="font-mono text-white tabular-nums">{JOURNAL_META.chiefEditorPhone}</span>
            </div>
            <button
              type="button"
              onClick={onOpenSubmit}
              className="inline-flex items-center gap-2 rounded-xl bg-[#B88826] hover:bg-[#9E731D] text-white text-[14px] font-medium px-6 py-3 transition-colors cursor-pointer"
            >
              <span>शोध-पत्र प्रेषित करें</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

import { ArrowRight } from 'lucide-react';
import { useCms } from '../contexts/CmsContext';
import { JOURNAL_META, KEY_FACTS } from '../data/journalData';

interface HeroSectionProps {
  onOpenSubmit: () => void;
}

const FACT_ACCENTS = [
  { border: 'border-t-[#0D2447]', bg: 'bg-[#F3F6FA]', label: 'text-[#0D2447]' },
  { border: 'border-t-[#7A1E24]', bg: 'bg-[#FBF3F3]', label: 'text-[#7A1E24]' },
  { border: 'border-t-[#185742]', bg: 'bg-[#F2F8F5]', label: 'text-[#185742]' },
  { border: 'border-t-[#C28E27]', bg: 'bg-[#FCF8EE]', label: 'text-[#875F12]' },
];

export function HeroSection({ onOpenSubmit }: HeroSectionProps) {
  const { settings } = useCms();
  const facts = KEY_FACTS.map((f, i) =>
    i === 1 ? { ...f, detail: settings.volumeLabel } : f
  );
  return (
    <section id="home" className="border-b border-[#DED9CB]">
      <div className="relative bg-gradient-to-br from-[#0A1D38] via-[#102E57] to-[#14536E] text-[#FAF8F3] overflow-hidden border-b-4 border-[#C28E27]">
        {/* Subtle warm sun-gold glow inspired by the rising sun inside the official logo */}
        <div className="absolute -right-24 -top-24 w-[560px] h-[560px] hero-sun-glow pointer-events-none" />
        <div className="absolute -left-20 bottom-0 w-[360px] h-[220px] bg-[radial-gradient(ellipse_at_bottom_left,rgba(122,30,36,0.28),transparent_70%)] pointer-events-none" />

        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-12 pb-14 lg:pt-16 lg:pb-20 relative z-10">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#F0D797] pb-6 border-b border-[#F0D797]/30">
            <span>साहित्य, संस्कृति एवं शिक्षा</span>
            <span aria-hidden="true" className="text-[#F0D797]/50">·</span>
            <span>त्रैमासिक विशेषज्ञ-समीक्षित शोध ई-पत्रिका</span>
            <span aria-hidden="true" className="text-[#F0D797]/50">·</span>
            <span>लखनऊ, उत्तर प्रदेश</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pt-9 lg:pt-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="font-display font-medium text-[17px] sm:text-[19px] text-[#F5DE9E] tracking-[0.02em]">
                “{settings.motto}”
              </p>

              <h1 className="font-display font-semibold text-[clamp(1.65rem,2.7vw,2.45rem)] leading-[1.38] text-white tracking-[0.005em]">
                <span className="font-bold text-[#F9E7B4]">{settings.fullTitle}</span>
                <span className="text-[#E6CF98] mx-2">—</span>
                <span>मौलिक शोध, साहित्य और संस्कृति का प्रबुद्ध मंच</span>
              </h1>

              <p className="font-serif-body text-[15.5px] sm:text-[16.5px] leading-[1.9] text-[#E6EEF5] max-w-[54ch]">
                गैर-सरकारी एवं गैर-व्यावसायिक दृष्टिकोण के साथ हिंदी भाषा में उच्च-स्तरीय शोध-पत्रों, गंभीर वैचारिक चिंतन, कथेतर रचनाओं और समीक्षात्मक आलेखों को वैश्विक विद्वत समाज तक पहुँचाने वाली त्रैमासिक शोध पत्रिका।
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#/articles"
                  className="inline-flex items-center gap-2 bg-[#C28E27] hover:bg-[#A6781E] text-white text-[14px] font-medium rounded-xl px-6 py-3 transition-colors whitespace-nowrap shrink-0 shadow-[0_8px_20px_rgba(194,142,39,0.3)]"
                >
                  <span>प्रकाशित रचनाएँ पढ़ें</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={onOpenSubmit}
                  className="inline-flex items-center gap-2 bg-[#7A1E24] hover:bg-[#61161B] text-white text-[14px] font-medium rounded-xl px-6 py-3 transition-colors whitespace-nowrap shrink-0 cursor-pointer border border-[#F0D797]/35"
                >
                  <span>शोध-पत्र प्रेषित करें</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col items-center justify-center">
              <div className="relative p-3.5 sm:p-4 rounded-full border-2 border-[#F0D797]/55 bg-gradient-to-br from-[#F0D797]/15 via-white/5 to-[#185742]/20">
                <div className="rounded-full bg-white p-2 sm:p-3 shadow-[0_24px_65px_rgba(0,0,0,0.42)] emblem-ambient">
                  <img
                    src={JOURNAL_META.logoEmblem}
                    alt="शब्दांचल पत्रिका का आधिकारिक लोगो — शब्दों से समाज, विचारों से परिवर्तन"
                    className="w-[240px] h-[240px] sm:w-[300px] sm:h-[300px] lg:w-[330px] lg:h-[330px] object-contain rounded-full"
                  />
                </div>
              </div>
              <p className="text-[12.5px] text-[#F0D797] mt-5 tracking-wide text-center font-medium">
                संवाद · संस्कृति · साहित्य · चिंतन · सृजन
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Colorful Jewel-Tone Key Fact Strip */}
      <div className="bg-[#FFFFFF]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {facts.map((fact, idx) => {
              const accent = FACT_ACCENTS[idx % FACT_ACCENTS.length];
              return (
                <div
                  key={fact.label}
                  className={`${accent.bg} rounded-2xl border border-[#DED9CB] border-t-4 ${accent.border} p-5 space-y-1 shadow-[0_4px_14px_rgba(13,36,71,0.04)]`}
                >
                  <p className={`text-[12px] font-semibold ${accent.label}`}>
                    {fact.label}
                  </p>
                  <p className="font-display text-[23px] text-[#0D2447] leading-snug">
                    {fact.value}
                  </p>
                  <p className="text-[13px] text-[#464A56]">{fact.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

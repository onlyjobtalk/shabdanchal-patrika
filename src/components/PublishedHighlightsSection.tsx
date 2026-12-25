import { ArrowRight } from 'lucide-react';
import { useCms } from '../contexts/CmsContext';
import { EditorialImage } from './EditorialImage';

const CARD_ACCENTS = [
  { topBar: 'bg-[#185742]', text: 'text-[#185742]', surface: 'hover:bg-[#F4FAF7]' },
  { topBar: 'bg-[#7A1E24]', text: 'text-[#7A1E24]', surface: 'hover:bg-[#FCF4F4]' },
  { topBar: 'bg-[#14536E]', text: 'text-[#14536E]', surface: 'hover:bg-[#F2F8FA]' },
];

export function PublishedHighlightsSection() {
  const { articles } = useCms();
  const highlights = articles.slice(0, 3);

  return (
    <section
      id="published"
      className="border-b border-[#DED9CB] bg-gradient-to-b from-[#FAF8F3] to-[#F3F0E6]"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#DED9CB]">
          <div className="space-y-2 max-w-[60ch]">
            <p className="text-[12px] font-semibold text-[#7A1E24]">
              मुख्य प्रकाशित सामग्री
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3vw,2.5rem)] leading-[1.2] text-[#0D2447]">
              प्रमुख शोध आलेख, कविताएँ एवं प्रवेशांक
            </h2>
          </div>
          <a
            href="#/articles"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0D2447] border-b-2 border-[#C28E27] hover:text-[#7A1E24] py-1 transition-colors whitespace-nowrap shrink-0"
          >
            <span>सभी प्रकाशित रचनाएँ देखें</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8">
          {highlights.map((item, idx) => {
            const accent = CARD_ACCENTS[idx % CARD_ACCENTS.length];
            const isPortrait = item.authorPhoto && item.authorPhoto === item.coverImage;
            return (
              <a
                key={item.slug}
                href={`#/article/${item.slug}`}
                className={`group flex flex-col rounded-2xl bg-[#FFFFFF] ${accent.surface} border border-[#DED9CB] hover:border-[#C28E27] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_32px_rgba(13,36,71,0.1)] overflow-hidden`}
              >
                <div className={`h-1.5 w-full ${accent.topBar}`} />
                <div className="aspect-[4/3] overflow-hidden bg-[#F2EFE6] border-b border-[#DED9CB]">
                  <EditorialImage
                    src={item.coverImage}
                    alt={item.coverAlt || item.title}
                    className={`w-full h-full transition-transform duration-300 group-hover:scale-[1.04] ${
                      isPortrait ? 'object-top' : 'object-center'
                    }`}
                    fallbackTitle={item.category}
                    fallbackSubtitle="शब्दांचल ई-पत्रिका"
                  />
                </div>

                <div className="p-6 flex flex-col flex-1 justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-x-2 text-[12px] text-[#626670]">
                      <span className={`font-semibold ${accent.text}`}>
                        {item.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.author}</span>
                    </div>
                    <h3 className="font-display text-[21px] leading-[1.32] text-[#0D2447] group-hover:text-[#7A1E24] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-[13px] leading-[1.65] text-[#464A56] line-clamp-3">
                      {item.subtitle || item.excerpt}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#DED9CB] flex items-center justify-between text-[13px] font-semibold text-[#0D2447]">
                    <span>पूर्ण रचना पढ़ें</span>
                    <ArrowRight className="w-4 h-4 text-[#C28E27] transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}

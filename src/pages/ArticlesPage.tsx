import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { EditorialImage } from '../components/EditorialImage';
import { PageBanner } from '../components/PageBanner';
import { useCms } from '../contexts/CmsContext';

const CATEGORIES = ['सभी', 'शोध आलेख', 'काव्य रचनाएँ', 'प्रवेशांक विशेष', 'संपादकीय', 'समीक्षा'];

export function ArticlesPage() {
  const { articles } = useCms();
  const [category, setCategory] = useState('सभी');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((article) => {
      if (category !== 'सभी' && article.category !== category) return false;
      if (!q) return true;
      return (
        article.title.toLowerCase().includes(q) ||
        article.author.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [articles, category, query]);

  const getCategoryTheme = (cat: string) => {
    if (cat === 'शोध आलेख') {
      return {
        border: 'border-t-4 border-t-[#185742]',
        surface: 'bg-[#F4F9F6]',
        label: 'text-[#185742]',
        btn: 'bg-[#185742] hover:bg-[#0D2447]',
      };
    }
    if (cat === 'काव्य रचनाएँ') {
      return {
        border: 'border-t-4 border-t-[#14536E]',
        surface: 'bg-[#F2F7FA]',
        label: 'text-[#14536E]',
        btn: 'bg-[#14536E] hover:bg-[#0D2447]',
      };
    }
    return {
      border: 'border-t-4 border-t-[#7A1E24]',
      surface: 'bg-[#FCF5F5]',
      label: 'text-[#7A1E24]',
      btn: 'bg-[#7A1E24] hover:bg-[#0D2447]',
    };
  };

  return (
    <div className="bg-[#FAF8F3]">
      <PageBanner
        variant="teal"
        kicker="प्रकाशित साहित्य एवं शोध संग्रह"
        title="सभी प्रकाशित शोध आलेख, कविताएँ एवं विशेष प्रस्तुतियाँ"
        subtitle="शब्दांचल ई-पत्रिका की सभी मूल रचनाएँ पूर्ण पाठ, लेखक परिचय एवं मानक संदर्भ कॉपी सुविधा के साथ सीधे इसी वेबसाइट पर उपलब्ध हैं।"
        breadcrumbs={[
          { label: 'प्रमुख पृष्ठ', href: '#/' },
          { label: 'प्रकाशित रचनाएँ' },
        ]}
      />

      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 lg:py-16">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#DED9CB]">
          <div role="tablist" aria-label="रचना श्रेणियाँ" className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-2 text-[13px] font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'border-[#C28E27] text-white bg-[#0D2447]'
                      : 'border-transparent bg-white/75 text-[#464A56] hover:text-[#0D2447] hover:bg-[#FCF8EE]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#666A73] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="शीर्षक, लेखक या विषय खोजें..."
              aria-label="रचना खोजें"
              className="w-full sm:w-64 pl-9 pr-3 py-2 text-[14px] rounded-xl bg-[#FFFFFF] border border-[#DED9CB] text-[#161922] placeholder:text-[#666A73] focus:border-[#0D2447] focus:outline-none"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[#DED9CB] border-t-4 border-t-[#14536E] bg-[#FFFFFF] py-14 px-6 text-center space-y-3">
            <p className="font-display text-[22px] text-[#0D2447]">कोई रचना नहीं मिली</p>
            <p className="text-[14px] text-[#464A56]">कृपया अन्य शब्द से खोजें अथवा फ़िल्टर हटाएँ।</p>
            <button
              type="button"
              onClick={() => {
                setCategory('सभी');
                setQuery('');
              }}
              className="mt-2 px-4 py-2 text-[13px] font-medium rounded-xl border border-[#0D2447] text-[#0D2447] hover:bg-[#0D2447] hover:text-white transition-colors cursor-pointer"
            >
              सभी रचनाएँ दिखाएँ
            </button>
          </div>
        ) : (
          <div className="mt-8 space-y-7">
            {filtered.map((article) => {
              const theme = getCategoryTheme(article.category);
              return (
                <article
                  key={article.slug}
                  className={`rounded-3xl border border-[#DED9CB] ${theme.border} ${theme.surface} p-6 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-7 items-start transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(13,36,71,0.08)]`}
                >
                  <a
                    href={`#/article/${article.slug}`}
                    className="md:col-span-4 aspect-[4/3] rounded-2xl overflow-hidden border border-[#DED9CB] bg-[#F2F0E8] block group"
                  >
                    <EditorialImage
                      src={article.coverImage}
                      alt={article.coverAlt}
                      className={`w-full h-full transition-transform duration-300 group-hover:scale-[1.03] ${
                        article.authorPhoto === article.coverImage ? 'object-top' : 'object-center'
                      }`}
                      fallbackTitle={article.category}
                      fallbackSubtitle="शब्दांचल ई-पत्रिका"
                    />
                  </a>

                  <div className="md:col-span-8 space-y-3.5">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-[#5B5F6B]">
                      <span className={`font-semibold ${theme.label}`}>{article.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.volumeIssue}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{article.publishedDate}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readingTime}</span>
                    </div>

                    <h2 className="font-display text-[clamp(1.6rem,2.5vw,2.15rem)] leading-[1.26] text-[#0D2447]">
                      <a
                        href={`#/article/${article.slug}`}
                        className="hover:text-[#7A1E24] transition-colors"
                      >
                        {article.title}
                      </a>
                    </h2>

                    <p className="text-[14px] font-semibold text-[#161922]">
                      {article.author}{' '}
                      <span className="font-normal text-[#464A56]">
                        — {article.authorDesignation}, {article.authorInstitution}
                      </span>
                    </p>

                    <p className="font-serif-body text-[15px] leading-[1.8] text-[#3F434F] max-w-[68ch]">
                      {article.excerpt}
                    </p>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                      <p className="text-[12px] text-[#5B5F6B]">
                        बीज शब्द: {article.keywords.slice(0, 4).join(' · ')}
                      </p>
                      <a
                        href={`#/article/${article.slug}`}
                        className={`inline-flex items-center gap-2 rounded-xl ${theme.btn} text-white text-[13px] font-medium px-5 py-2.5 transition-colors whitespace-nowrap`}
                      >
                        <span>पूर्ण रचना पढ़ें</span>
                        <ArrowRight className="w-4 h-4" />
                      </a>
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

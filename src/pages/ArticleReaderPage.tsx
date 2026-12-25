import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Copy, Mail, Phone, Printer } from 'lucide-react';
import { EditorialImage } from '../components/EditorialImage';
import { PdfPreviewEmbed } from '../components/PdfPreviewEmbed';
import { useCms } from '../contexts/CmsContext';

interface ArticleReaderPageProps {
  slug: string;
}

export function ArticleReaderPage({ slug }: ArticleReaderPageProps) {
  const { articles } = useCms();
  const article = articles.find((a) => a.slug === slug);
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [citationStyle, setCitationStyle] = useState<'MLA' | 'APA'>('MLA');
  const [copiedCite, setCopiedCite] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      const pct = total > 0 ? Math.min(100, Math.max(0, (doc.scrollTop / total) * 100)) : 0;
      setScrollProgress(pct);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [slug]);

  if (!article) {
    return (
      <section className="max-w-[900px] mx-auto px-5 sm:px-8 py-24 text-center space-y-5">
        <p className="text-[12px] font-medium text-[#6E1D1B]">पृष्ठ उपलब्ध नहीं</p>
        <h1 className="font-display text-[32px] text-[#0D2447]">यह रचना उपलब्ध नहीं है</h1>
        <p className="text-[15px] text-[#4B4F5A]">
          कृपया प्रकाशित रचनाओं की सूची पर वापस जाकर अन्य उपलब्ध शोध आलेख और कविताएँ पढ़ें।
        </p>
        <a
          href="#/articles"
          className="inline-flex items-center gap-2 rounded-xl bg-[#0D2447] text-white text-[14px] font-medium px-6 py-3"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>सभी रचनाएँ देखें</span>
        </a>
      </section>
    );
  }

  const related = articles.filter((item) => item.slug !== article.slug).slice(0, 4);

  const fontClass =
    fontSize === 'sm'
      ? 'text-[15px] leading-[1.85]'
      : fontSize === 'lg'
        ? 'text-[19px] leading-[1.95]'
        : 'text-[17px] leading-[1.9]';

  const citationText =
    citationStyle === 'MLA'
      ? `${article.author}. "${article.title}." शब्दांचल ई-पत्रिका, ${article.volumeIssue}, ${article.publishedDate}. www.shabdanchapatrika.in.`
      : `${article.author} (${article.publishedDate}). ${article.title}. शब्दांचल ई-पत्रिका, ${article.volumeIssue}. https://www.shabdanchapatrika.in/`;

  const handleCopyCitation = async () => {
    try {
      await navigator.clipboard.writeText(citationText);
      setCopiedCite(true);
      setTimeout(() => setCopiedCite(false), 2000);
    } catch {
      setCopiedCite(false);
    }
  };

  const mastheadGradient =
    article.category === 'शोध आलेख'
      ? 'from-[#0D2447] via-[#13423C] to-[#185742]'
      : article.category === 'काव्य रचनाएँ'
        ? 'from-[#0D2447] via-[#14536E] to-[#1C6B8A]'
        : 'from-[#0D2447] via-[#4D1E2A] to-[#7A1E24]';

  return (
    <div className="bg-[#FAF8F3]">
      {/* Thin reading progress bar */}
      <div className="fixed top-[68px] left-0 right-0 z-30 h-[3px] bg-transparent pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-[#C28E27] via-[#7A1E24] to-[#185742] transition-[width] duration-75"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Article Masthead */}
      <section className={`bg-gradient-to-br ${mastheadGradient} text-white border-b-4 border-[#C28E27]`}>
        <div className="max-w-[960px] mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 text-[12px] text-[#CBD5E3]">
            <a
              href="#/articles"
              className="inline-flex items-center gap-1.5 text-[#E6CF98] hover:underline underline-offset-4"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>सभी प्रकाशित रचनाओं पर लौटें</span>
            </a>
            <div className="flex flex-wrap items-center gap-x-2">
              <span className="text-[#E6CF98] font-medium">{article.category}</span>
              <span aria-hidden="true">·</span>
              <span>{article.volumeIssue}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{article.publishedDate}</span>
            </div>
          </div>

          <h1 className="font-display text-[clamp(2rem,4vw,3.1rem)] leading-[1.22] text-white">
            {article.title}
          </h1>

          <p className="font-serif-body text-[16px] sm:text-[18px] leading-[1.7] text-[#DDE3EC] max-w-[66ch]">
            {article.subtitle}
          </p>

          <div className="pt-4 border-t border-[#E6CF98]/25 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              {article.authorPhoto && (
                <img
                  src={article.authorPhoto}
                  alt={article.author}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover object-top border border-[#E6CF98]"
                />
              )}
              <div>
                <p className="text-[15px] font-semibold text-white">{article.author}</p>
                <p className="text-[12.5px] text-[#CBD5E3]">
                  {article.authorDesignation} · {article.authorInstitution}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 print:hidden">
              <div className="inline-flex items-center rounded-xl overflow-hidden border border-[#E6CF98]/40 bg-white/5">
                <button
                  type="button"
                  onClick={() => setFontSize('sm')}
                  className={`px-2.5 py-1.5 text-[12px] cursor-pointer ${fontSize === 'sm' ? 'bg-[#B88826] text-white' : 'text-[#E6CF98]'}`}
                  title="छोटा फ़ॉन्ट"
                >
                  अ-
                </button>
                <button
                  type="button"
                  onClick={() => setFontSize('md')}
                  className={`px-2.5 py-1.5 text-[13px] cursor-pointer ${fontSize === 'md' ? 'bg-[#B88826] text-white' : 'text-[#E6CF98]'}`}
                  title="सामान्य फ़ॉन्ट"
                >
                  अ
                </button>
                <button
                  type="button"
                  onClick={() => setFontSize('lg')}
                  className={`px-2.5 py-1.5 text-[14px] cursor-pointer ${fontSize === 'lg' ? 'bg-[#B88826] text-white' : 'text-[#E6CF98]'}`}
                  title="बड़ा फ़ॉन्ट"
                >
                  अ+
                </button>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6CF98]/40 text-[#E6CF98] hover:bg-white/10 px-3 py-1.5 text-[12px] cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">प्रिंट</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Article Body + Sidebar */}
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <article className="lg:col-span-8 rounded-3xl bg-[#FFFFFF] border border-[#DEDAD0] p-6 sm:p-10 lg:p-12 space-y-6 shadow-[0_8px_24px_rgba(13,36,71,0.04)]">
          {/* Embedded PDF Viewer (if attached to article) */}
          {article.pdfUrl && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                <p className="text-[12.5px] font-semibold text-[#7A1E24]">
                  संलग्न शोध-पत्र / आलेख PDF (किताब जैसा पेज-पलटने वाला प्रिव्यू)
                </p>
                <span className="text-[12px] text-[#5B5F6B]">{article.volumeIssue}</span>
              </div>
              <PdfPreviewEmbed
                url={article.pdfUrl}
                title={article.title}
                subtitle={`${article.author} · ${article.volumeIssue}`}
                accentColor="maroon"
              />
            </div>
          )}

          {/* Special full cover display for Praveshank */}
          {article.slug === 'praveshank-cover-page' && (
            <div className="max-w-md mx-auto rounded-2xl overflow-hidden border border-[#DEDAD0] bg-[#FAF9F5] p-3">
              <EditorialImage
                src={article.coverImage}
                alt={article.coverAlt}
                className="w-full h-auto"
                fallbackTitle="प्रवेशांक"
                fallbackSubtitle="शब्दांचल ई-पत्रिका"
              />
            </div>
          )}

          {/* Author contact note for poems */}
          {article.authorBioLines && article.authorBioLines.length > 0 && (
            <div className="border-b border-[#DEDAD0] pb-5 space-y-1 text-[14px] text-[#4B4F5A]">
              {article.authorBioLines.map((line, i) => (
                <p key={i} className={i === 0 ? 'font-semibold text-[#0D2447] text-[16px]' : ''}>
                  {line}
                </p>
              ))}
            </div>
          )}

          {/* Poetry Renderer */}
          {article.poems && article.poems.length > 0 && (
            <div className="space-y-12 pt-2">
              {article.poems.map((poem) => (
                <section key={poem.title} className="space-y-4">
                  <h2 className="font-display text-[26px] text-[#6E1D1B] border-b border-[#B88826]/40 pb-2">
                    {poem.title}
                  </h2>
                  <div className={`font-serif-body text-[#161922] space-y-1.5 ${fontClass}`}>
                    {poem.lines.map((line, idx) => (
                      <p key={idx}>{line}</p>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

          {/* Research Paper Prose Renderer */}
          {article.blocks && article.blocks.length > 0 && (
            <div className={`font-serif-body text-[#1D212B] space-y-5 ${fontClass}`}>
              {article.blocks.map((block, idx) =>
                block.type === 'heading' ? (
                  <h2
                    key={idx}
                    className="font-display text-[22px] sm:text-[24px] leading-[1.35] text-[#0D2447] pt-5 pb-1 border-b border-[#DEDAD0]"
                  >
                    {block.text}
                  </h2>
                ) : (
                  <p key={idx} className="break-words">
                    {block.text}
                  </p>
                )
              )}
            </div>
          )}

          {/* Keywords */}
          <div className="pt-8 border-t border-[#DEDAD0] space-y-2">
            <p className="text-[12px] font-semibold text-[#6E1D1B]">बीज शब्द (Keywords)</p>
            <p className="text-[14px] text-[#4B4F5A]">{article.keywords.join(' · ')}</p>
          </div>
        </article>

        {/* Right Editorial Sidebar */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-[92px] print:hidden">
          <div className="rounded-2xl bg-[#F2F8F5] border border-[#DED9CB] border-t-4 border-t-[#185742] p-6 space-y-4 shadow-[0_6px_18px_rgba(13,36,71,0.04)]">
            <p className="text-[12px] font-semibold text-[#185742]">लेखक विवरण</p>
            <div className="flex items-center gap-3.5">
              {article.authorPhoto && (
                <img
                  src={article.authorPhoto}
                  alt={article.author}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full object-cover object-top border-2 border-[#185742]/60 shrink-0"
                />
              )}
              <div>
                <h3 className="font-display text-[21px] text-[#0D2447] leading-tight">
                  {article.author}
                </h3>
                <p className="text-[13px] text-[#464A56] mt-0.5">{article.authorDesignation}</p>
              </div>
            </div>
            <p className="text-[13px] leading-[1.65] text-[#464A56]">{article.authorInstitution}</p>
            {(article.authorEmail || article.authorPhone) && (
              <div className="pt-3 border-t border-[#185742]/20 space-y-2 text-[13px]">
                {article.authorEmail && (
                  <a
                    href={`mailto:${article.authorEmail}`}
                    className="flex items-center gap-2 text-[#0D2447] hover:underline break-all"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#185742] shrink-0" />
                    <span>{article.authorEmail}</span>
                  </a>
                )}
                {article.authorPhone && (
                  <p className="flex items-center gap-2 text-[#464A56] font-mono tabular-nums">
                    <Phone className="w-3.5 h-3.5 text-[#185742] shrink-0" />
                    <span>{article.authorPhone}</span>
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-[#FCF8EE] border border-[#DED9CB] border-t-4 border-t-[#C28E27] p-6 space-y-4 shadow-[0_6px_18px_rgba(13,36,71,0.04)]">
            <p className="text-[12px] font-semibold text-[#7A1E24]">इस रचना का संदर्भ (Cite This)</p>
            <div className="flex items-center gap-2">
              {(['MLA', 'APA'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setCitationStyle(st)}
                  className={`px-3 py-1.5 text-[12px] font-medium rounded-lg border cursor-pointer ${
                    citationStyle === st
                      ? 'bg-[#0D2447] text-white border-[#0D2447]'
                      : 'bg-white border-[#DED9CB] text-[#464A56] hover:border-[#0D2447]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <p className="text-[13px] leading-[1.7] text-[#161922] rounded-xl bg-[#FFFFFF] border border-[#DED9CB] p-3 break-words">
              {citationText}
            </p>
            <button
              type="button"
              onClick={handleCopyCitation}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D2447] hover:bg-[#7A1E24] text-white text-[13px] font-medium py-2.5 transition-colors cursor-pointer"
            >
              {copiedCite ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedCite ? 'संदर्भ कॉपी हो गया' : 'संदर्भ कॉपी करें'}</span>
            </button>
          </div>

          <div className="rounded-2xl bg-[#FFFFFF] border border-[#DED9CB] border-t-4 border-t-[#7A1E24] p-6 space-y-4 shadow-[0_6px_18px_rgba(13,36,71,0.04)]">
            <p className="text-[12px] font-semibold text-[#7A1E24]">अन्य प्रकाशित रचनाएँ</p>
            <div className="divide-y divide-[#DEDAD0]">
              {related.map((item) => (
                <a
                  key={item.slug}
                  href={`#/article/${item.slug}`}
                  className="py-3.5 block group first:pt-0 last:pb-0"
                >
                  <p className="text-[11.5px] text-[#666A73]">{item.category} · {item.author}</p>
                  <p className="font-display text-[17px] text-[#0D2447] group-hover:text-[#6E1D1B] leading-[1.35] mt-1 flex items-start justify-between gap-2">
                    <span>{item.title}</span>
                    <ArrowRight className="w-4 h-4 text-[#B88826] shrink-0 mt-1" />
                  </p>
                </a>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

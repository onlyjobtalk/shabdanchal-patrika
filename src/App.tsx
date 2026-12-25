import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { DisciplinesSection } from './components/DisciplinesSection';
import { EditorialBoardSection } from './components/EditorialBoardSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { GuidelinesSection } from './components/GuidelinesSection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { IssueDetailModal } from './components/IssueDetailModal';
import { IssuesSection } from './components/IssuesSection';
import { PageBanner } from './components/PageBanner';
import { PublishedHighlightsSection } from './components/PublishedHighlightsSection';
import { SubmissionModal } from './components/SubmissionModal';
import { CmsProvider, useCms } from './contexts/CmsContext';
import type { JournalIssue } from './data/journalData';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { ArticleReaderPage } from './pages/ArticleReaderPage';
import { ArticlesPage } from './pages/ArticlesPage';
import { ContactPage } from './pages/ContactPage';
import { PolicyPage } from './pages/PolicyPage';
import { QuarterlyIssuesPage } from './pages/QuarterlyIssuesPage';

function getHashRoute(): string {
  const raw = window.location.hash;
  if (!raw || raw === '#' || raw === '#/') return '/';
  return raw.startsWith('#') ? raw.slice(1) : raw;
}

function AppShell() {
  const { editorialBoard, settings } = useCms();
  const [route, setRoute] = useState<string>(() => getHashRoute());
  const [selectedIssue, setSelectedIssue] = useState<JournalIssue | null>(null);
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(getHashRoute());
      setSelectedIssue(null);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const renderPage = () => {
    if (route === '/admin' || route.startsWith('/admin/')) {
      return <AdminPage />;
    }

    if (route.startsWith('/article/')) {
      const slug = decodeURIComponent(route.replace('/article/', '').trim());
      return <ArticleReaderPage slug={slug} />;
    }

    if (route.startsWith('/policy/')) {
      const policyId = decodeURIComponent(route.replace('/policy/', '').trim());
      return <PolicyPage policyId={policyId} />;
    }

    switch (route) {
      case '/articles':
        return <ArticlesPage />;

      case '/quarterly-issues':
        return <QuarterlyIssuesPage onOpenSubmit={() => setIsSubmitOpen(true)} />;

      case '/issues':
        return (
          <div>
            <PageBanner
              variant="crimson"
              kicker="अंक एवं अभिलेखागार"
              title="पत्रिका के सभी अंक, विशेषांक एवं संग्रह"
              subtitle={`${settings.volumeLabel} सहित शब्दांचल ई-पत्रिका के सभी अंक और अभिलेखागार अनुभाग।`}
              breadcrumbs={[
                { label: 'प्रमुख पृष्ठ', href: '#/' },
                { label: 'अंक एवं अभिलेखागार' },
              ]}
            />
            <IssuesSection
              onSelectIssue={setSelectedIssue}
              onOpenSubmit={() => setIsSubmitOpen(true)}
            />
          </div>
        );

      case '/guidelines':
        return (
          <div>
            <PageBanner
              variant="emerald"
              kicker="शोध नियमावली"
              title="लेखकों एवं शोधार्थियों हेतु प्रकाशन दिशा-निर्देश"
              subtitle="MLA (9th Edition), APA (7th Edition), यूनिकोड Kokila 16 मानक, प्रकाशन जाँच सूची और लाइव संदर्भ शैली सहायक।"
              breadcrumbs={[
                { label: 'प्रमुख पृष्ठ', href: '#/' },
                { label: 'शोध नियमावली' },
              ]}
            />
            <GuidelinesSection onOpenSubmit={() => setIsSubmitOpen(true)} />
          </div>
        );

      case '/editorial-board':
        return (
          <div>
            <PageBanner
              variant="navy"
              kicker="संपादक एवं परामर्श मंडल"
              title="अकादमिक नेतृत्व, सलाहकार मंडल एवं समीक्षक समिति"
              subtitle="देश के प्रतिष्ठित विश्वविद्यालयों एवं महाविद्यालयों के प्राध्यापकों एवं विशेषज्ञों की टीम।"
              breadcrumbs={[
                { label: 'प्रमुख पृष्ठ', href: '#/' },
                { label: 'संपादक मंडल' },
              ]}
            />
            <EditorialBoardSection />
          </div>
        );

      case '/about':
        return <AboutPage onOpenSubmit={() => setIsSubmitOpen(true)} />;

      case '/contact':
        return <ContactPage onOpenSubmit={() => setIsSubmitOpen(true)} />;

      case '/':
      default:
        return (
          <>
            <HeroSection onOpenSubmit={() => setIsSubmitOpen(true)} />
            <PublishedHighlightsSection />

            {/* Editorial Leadership Portrait Preview Strip */}
            <section className="bg-[radial-gradient(circle_at_10%_15%,rgba(217,167,58,0.14),transparent_34%),radial-gradient(circle_at_90%_80%,rgba(122,30,36,0.1),transparent_34%),linear-gradient(180deg,#FFFBF3_0%,#F6F2E9_100%)] border-b border-[#DED9CB]">
              <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 lg:py-16">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#DFD5C0]">
                  <div className="space-y-1.5">
                    <p className="text-[12.5px] font-semibold text-[#7A1E24]">
                      संपादक एवं परामर्श मंडल
                    </p>
                    <h2 className="font-display text-[clamp(1.75rem,2.8vw,2.45rem)] text-[#0D2447]">
                      पत्रिका का प्रतिष्ठित अकादमिक नेतृत्व
                    </h2>
                  </div>
                  <a
                    href="#/editorial-board"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0D2447] via-[#7A1E24] to-[#9E2B33] hover:opacity-95 text-white text-[13px] font-semibold px-5 py-2.5 transition-opacity whitespace-nowrap shrink-0 shadow-sm"
                  >
                    <span>संपूर्ण संपादक मंडल ({editorialBoard.length} सदस्य) देखें</span>
                    <ArrowRight className="w-4 h-4 text-[#F6DC8A]" />
                  </a>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5 pt-8">
                  {editorialBoard.slice(0, 6).map((member, idx) => {
                    const cardPalettes = [
                      {
                        banner: 'from-[#0A1E40] to-[#21519A]',
                        ring: 'from-[#FCE394] via-[#D4A130] to-[#1D4ED8]',
                        bg: 'bg-gradient-to-b from-white to-[#EEF3FC]',
                        role: 'text-[#143773]',
                        border: 'border-[#C5D2E8]',
                      },
                      {
                        banner: 'from-[#1E2460] to-[#4A499E]',
                        ring: 'from-[#F6DC8A] via-[#4A499E] to-[#1D4ED8]',
                        bg: 'bg-gradient-to-b from-white to-[#F0F1FB]',
                        role: 'text-[#2D3887]',
                        border: 'border-[#C9CCEA]',
                      },
                      {
                        banner: 'from-[#0D4A38] to-[#238564]',
                        ring: 'from-[#F6DC8A] via-[#2F9E78] to-[#0D4A38]',
                        bg: 'bg-gradient-to-b from-white to-[#ECF8F2]',
                        role: 'text-[#115941]',
                        border: 'border-[#BDDDCF]',
                      },
                      {
                        banner: 'from-[#691620] to-[#B0343E]',
                        ring: 'from-[#FCE394] via-[#D9822B] to-[#8F1D2C]',
                        bg: 'bg-gradient-to-b from-white to-[#FCF0F0]',
                        role: 'text-[#8C1D28]',
                        border: 'border-[#E8C8C5]',
                      },
                      {
                        banner: 'from-[#0C3F59] to-[#1F819E]',
                        ring: 'from-[#F6DC8A] via-[#2B95B3] to-[#0E4F69]',
                        bg: 'bg-gradient-to-b from-white to-[#ECF6FA]',
                        role: 'text-[#11516C]',
                        border: 'border-[#BBD6E3]',
                      },
                      {
                        banner: 'from-[#4E215E] to-[#853B8E]',
                        ring: 'from-[#FCE394] via-[#9C4FA6] to-[#4E215E]',
                        bg: 'bg-gradient-to-b from-white to-[#F6EFF9]',
                        role: 'text-[#5A2569]',
                        border: 'border-[#DBC4E4]',
                      },
                    ];
                    const p = cardPalettes[idx % cardPalettes.length];
                    return (
                      <a
                        key={member.id}
                        href="#/editorial-board"
                        className={`group rounded-2xl ${p.bg} border ${p.border} hover:border-[#C28E27] overflow-hidden flex flex-col items-center text-center transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_28px_rgba(13,36,71,0.14)]`}
                      >
                        <div className={`w-full h-12 bg-gradient-to-r ${p.banner} border-b-2 border-[#D9A73A]`} />
                        <div className="-mt-10 px-3 pb-5 flex flex-col items-center space-y-2.5 w-full">
                          <div
                            className={`w-22 h-22 rounded-full p-[3px] bg-gradient-to-br ${p.ring} shadow-[0_8px_20px_rgba(13,36,71,0.2)] transition-transform duration-200 group-hover:scale-105`}
                          >
                            <div className="w-full h-full rounded-full overflow-hidden bg-white p-[2px]">
                              {member.photo ? (
                                <img
                                  src={member.photo}
                                  alt={member.name}
                                  referrerPolicy="no-referrer"
                                  className={`w-full h-full rounded-full object-cover object-top ${
                                    member.photoScale ? 'scale-[1.12]' : ''
                                  }`}
                                />
                              ) : (
                                <div className="w-full h-full rounded-full bg-[#0D2447] text-[#F0D797] flex items-center justify-center font-display text-[22px]">
                                  {member.name.slice(0, 1)}
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="space-y-0.5">
                            <p className="font-display text-[16px] leading-snug text-[#0D2447] group-hover:text-[#7A1E24] transition-colors">
                              {member.name}
                            </p>
                            <p className={`text-[11.5px] font-semibold leading-snug ${p.role}`}>
                              {member.role.replace(/\s*\([^)]*\)/g, '')}
                            </p>
                          </div>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </div>
            </section>

            <DisciplinesSection />

            {/* Clean Separate-Pages Directory Band on Home */}
            <section className="bg-[#FFFFFF] border-b border-[#DEDAD0]">
              <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 lg:py-20">
                <div className="space-y-2 pb-8 border-b border-[#DEDAD0]">
                  <p className="text-[12px] font-medium text-[#6E1D1B]">पत्रिका विभाग</p>
                  <h2 className="font-display text-[clamp(1.8rem,2.8vw,2.35rem)] text-[#0D2447]">
                    विभिन्न पृष्ठों पर सीधे जाएँ
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {[
                    {
                      title: 'त्रैमासिक अंक PDF',
                      desc: 'हर त्रैमासिक अंक की संपूर्ण PDF का लाइव प्रिव्यू व डाउनलोड।',
                      href: '#/quarterly-issues',
                      style: 'bg-[#FCF3F3] border-t-[#7A1E24] hover:bg-[#F9EAEA]',
                      linkColor: 'text-[#7A1E24]',
                    },
                    {
                      title: 'शोध नियमावली',
                      desc: 'Kokila 16 मानक, जाँच सूची एवं MLA/APA सहायक।',
                      href: '#/guidelines',
                      style: 'bg-[#F2F8F5] border-t-[#185742] hover:bg-[#E7F4EE]',
                      linkColor: 'text-[#185742]',
                    },
                    {
                      title: 'संपादक मंडल',
                      desc: 'प्रधान संपादक, परामर्श मंडल एवं समीक्षा समिति।',
                      href: '#/editorial-board',
                      style: 'bg-[#F2F6FB] border-t-[#0D2447] hover:bg-[#E6EEF8]',
                      linkColor: 'text-[#0D2447]',
                    },
                    {
                      title: 'संपर्क करें',
                      desc: 'लखनऊ कार्यालय, ईमेल, फोन एवं संदेश प्रपत्र।',
                      href: '#/contact',
                      style: 'bg-[#F1F7FA] border-t-[#14536E] hover:bg-[#E5F1F6]',
                      linkColor: 'text-[#14536E]',
                    },
                  ].map((card) => (
                    <a
                      key={card.href}
                      href={card.href}
                      className={`p-7 rounded-2xl border border-[#DED9CB] border-t-4 ${card.style} transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(13,36,71,0.08)] flex flex-col justify-between gap-5 group`}
                    >
                      <div className="space-y-2">
                        <h3 className="font-display text-[22px] text-[#0D2447] transition-colors">
                          {card.title}
                        </h3>
                        <p className="text-[14px] leading-[1.7] text-[#464A56]">{card.desc}</p>
                      </div>
                      <span className={`inline-flex items-center gap-1.5 text-[13px] font-semibold ${card.linkColor}`}>
                        <span>पृष्ठ खोलें</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </a>
                  ))}
                </div>

                {/* Call for Papers Strip */}
                <div className="mt-12 rounded-3xl overflow-hidden bg-[#0D2447] text-white border-t-4 border-[#B88826] p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-[0_12px_30px_rgba(13,36,71,0.14)]">
                  <div className="space-y-2 max-w-[60ch]">
                    <p className="text-[12px] text-[#E6CF98] font-medium">आमंत्रण सूचना · Call for Papers</p>
                    <h3 className="font-display text-[26px] leading-[1.25] text-white">
                      {settings.noticeTitle}
                    </h3>
                    <p className="text-[14px] text-[#DDE3EC] leading-[1.7]">
                      ईमेल: <span className="font-mono text-white">{settings.email}</span> · संपर्क:{' '}
                      <span className="font-mono text-white tabular-nums">{settings.chiefEditorPhone}</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsSubmitOpen(true)}
                      className="rounded-xl bg-[#B88826] hover:bg-[#9E731D] text-white text-[14px] font-medium px-6 py-3 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      शोध-पत्र भेजें
                    </button>
                    <a
                      href="#/about"
                      className="rounded-xl border border-white/50 text-white hover:bg-white hover:text-[#0D2447] text-[14px] font-medium px-5 py-3 transition-colors whitespace-nowrap"
                    >
                      पूर्ण परिचय पढ़ें
                    </a>
                  </div>
                </div>
              </div>
            </section>
          </>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#161922]">
      <Header currentRoute={route} onOpenSubmit={() => setIsSubmitOpen(true)} />

      <main className="flex-1">{renderPage()}</main>

      <Footer />

      <IssueDetailModal
        issue={selectedIssue}
        onClose={() => setSelectedIssue(null)}
        onOpenSubmit={() => setIsSubmitOpen(true)}
      />

      <SubmissionModal
        isOpen={isSubmitOpen}
        onClose={() => setIsSubmitOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CmsProvider>
        <AppShell />
      </CmsProvider>
    </ErrorBoundary>
  );
}

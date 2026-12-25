import { useCms } from '../contexts/CmsContext';
import { JOURNAL_META, POLICY_DOCUMENTS } from '../data/journalData';

export function Footer() {
  const { settings } = useCms();

  return (
    <footer className="bg-[#0A1D38] text-[#E6E8EC] border-t-2 border-[#B88826]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#E6CF98]/20">
          <div className="md:col-span-5 space-y-4">
            <a href="#/" className="inline-flex items-center gap-4 group">
              <div className="rounded-full bg-white p-1 shrink-0 border border-[#B88826]/70">
                <img
                  src={JOURNAL_META.logoEmblem}
                  alt="शब्दांचल पत्रिका लोगो"
                  className="w-16 h-16 rounded-full object-contain"
                />
              </div>
              <div>
                <p className="font-display text-[26px] text-white leading-tight group-hover:text-[#E6CF98] transition-colors">
                  {settings.fullTitle}
                </p>
                <p className="text-[12px] text-[#E6CF98]">{settings.motto}</p>
              </div>
            </a>
            <p className="text-[14px] text-[#CBD3DF] leading-[1.75] max-w-[44ch]">
              {settings.tagline}। गैर-सरकारी एवं गैर-व्यावसायिक शैक्षणिक मंच, लखनऊ (उत्तर प्रदेश)।
            </p>
            <p className="text-[13px] text-[#E6CF98]">
              ईमेल: <a href={`mailto:${settings.email}`} className="hover:underline">{settings.email}</a>
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-[13px] font-semibold text-white">सभी पृष्ठ</p>
            <ul className="space-y-2 text-[13px] text-[#CBD3DF]">
              <li><a href="#/" className="hover:text-[#E6CF98] transition-colors">प्रमुख पृष्ठ</a></li>
              <li><a href="#/articles" className="hover:text-[#E6CF98] transition-colors">प्रकाशित रचनाएँ</a></li>
              <li><a href="#/quarterly-issues" className="text-[#F0D797] hover:underline transition-colors">त्रैमासिक अंक PDF प्रकाशन</a></li>
              <li><a href="#/issues" className="hover:text-[#E6CF98] transition-colors">अंक एवं अभिलेखागार</a></li>
              <li><a href="#/guidelines" className="hover:text-[#E6CF98] transition-colors">शोध नियमावली</a></li>
              <li><a href="#/editorial-board" className="hover:text-[#E6CF98] transition-colors">संपादक एवं परामर्श मंडल</a></li>
              <li><a href="#/about" className="hover:text-[#E6CF98] transition-colors">पत्रिका परिचय</a></li>
              <li><a href="#/contact" className="hover:text-[#E6CF98] transition-colors">संपर्क करें</a></li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <p className="text-[13px] font-semibold text-white">नीतियाँ एवं प्रबंधन</p>
            <ul className="space-y-2 text-[13px] text-[#CBD3DF]">
              {POLICY_DOCUMENTS.map((doc) => (
                <li key={doc.id}>
                  <a
                    href={`#/policy/${doc.id}`}
                    className="hover:text-[#E6CF98] transition-colors"
                  >
                    {doc.title}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#/admin"
                  className="text-[#F0D797] font-semibold hover:underline underline-offset-4 transition-colors"
                >
                  एडमिन लॉगिन एवं प्रबंधन पैनल
                </a>
              </li>
              <li>
                <a
                  href="#/policy/hostinger"
                  className="text-[#E6CF98] hover:underline underline-offset-4 transition-colors"
                >
                  Hostinger अपलोड एवं अपडेट मार्गदर्शिका
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[12px] text-[#AAB2C0]">
          <p className="tabular-nums">
            © {new Date().getFullYear()} {settings.fullTitle} ({JOURNAL_META.englishTitle}) · सर्वाधिकार सुरक्षित।
          </p>
          <p>{settings.addressLine1}, {settings.addressLine2}</p>
        </div>
      </div>
    </footer>
  );
}

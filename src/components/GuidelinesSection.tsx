import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  FORMATTING_SPECS,
  MANDATORY_COMPONENTS,
  REVIEW_STEPS,
} from '../data/journalData';

interface GuidelinesSectionProps {
  onOpenSubmit: () => void;
}

type GuidelineTab = 'format' | 'components' | 'review' | 'citation';

const CHECKLIST_STORAGE_KEY = 'shabdanchal_submission_checklist';

export function GuidelinesSection({ onOpenSubmit }: GuidelinesSectionProps) {
  const [activeTab, setActiveTab] = useState<GuidelineTab>('format');
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  // Live citation formatter state
  const [style, setStyle] = useState<'MLA' | 'APA'>('MLA');
  const [author, setAuthor] = useState('शुक्ल, रवि शंकर');
  const [paperTitle, setPaperTitle] = useState('समकालीन हिंदी साहित्य में सांस्कृतिक विमर्श');
  const [volumeIssue, setVolumeIssue] = useState('खंड 1, अंक 1');
  const [year, setYear] = useState('2026');
  const [pages, setPages] = useState('12–24');
  const [copiedCitation, setCopiedCitation] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedItems));
    } catch {
      // ignore storage errors
    }
  }, [checkedItems]);

  const completedCount = MANDATORY_COMPONENTS.filter((c) => checkedItems[c.id]).length;

  const formattedCitation =
    style === 'MLA'
      ? `${author.trim()}. "${paperTitle.trim()}." शब्दांचल ई-पत्रिका, ${volumeIssue.trim()}, ${year.trim()}, पृ. ${pages.trim()}. www.shabdanchapatrika.in.`
      : `${author.trim()} (${year.trim()}). ${paperTitle.trim()}. शब्दांचल ई-पत्रिका, ${volumeIssue.trim()}, ${pages.trim()}. https://www.shabdanchapatrika.in/`;

  const handleCopyCitation = async () => {
    try {
      await navigator.clipboard.writeText(formattedCitation);
      setCopiedCitation(true);
      setTimeout(() => setCopiedCitation(false), 2000);
    } catch {
      setCopiedCitation(false);
    }
  };

  const toggleItem = (id: string) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const tabs: { id: GuidelineTab; label: string }[] = [
    { id: 'format', label: 'प्रारूप मानक' },
    { id: 'components', label: 'अनिवार्य घटक एवं जाँच सूची' },
    { id: 'review', label: 'समीक्षा प्रक्रिया' },
    { id: 'citation', label: 'संदर्भ शैली सहायक (MLA / APA)' },
  ];

  return (
    <section id="guidelines" className="border-b border-[#DEDCD4] bg-[#FFFFFF]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="space-y-2 max-w-[66ch] pb-8 border-b border-[#DEDAD0]">
          <p className="text-[12px] text-[#6E1D1B] font-medium">
            शोध नियमावली एवं प्रकाशन दिशा-निर्देश
          </p>
          <h2 className="font-display text-[clamp(1.85rem,3vw,2.6rem)] leading-[1.2] text-[#0D2447]">
            लेखकों एवं शोधार्थियों हेतु प्रकाशन मानक
          </h2>
          <p className="text-[15px] leading-[1.75] text-[#4B4F5A]">
            UGC-CARE के शैक्षणिक मानकों के अनुरूप शोध-पत्र MLA (9th Edition) अथवा APA (7th Edition) शैली में तैयार करके ही प्रेषित करें।
          </p>
        </div>

        <div
          role="tablist"
          aria-label="शोध नियमावली अनुभाग"
          className="flex flex-wrap items-center gap-1 pt-5 pb-8"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 text-[13px] font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  active
                    ? 'border-[#C28E27] text-white bg-[#185742]'
                    : 'border-transparent text-[#464A56] bg-[#FAF8F3] hover:text-[#0D2447] hover:bg-[#F2F8F5]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === 'format' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-8">
              <div className="overflow-x-auto rounded-2xl border border-[#DEDCD4]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gradient-to-r from-[#0D2447] to-[#185742] text-white">
                      <th className="py-3.5 px-5 text-[13px] font-semibold">
                        मानदंड
                      </th>
                      <th className="py-3.5 px-5 text-[13px] font-semibold">
                        आवश्यक मानक
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DED9CB] text-[14px]">
                    {FORMATTING_SPECS.map((row, idx) => (
                      <tr
                        key={row.parameter}
                        className={idx % 2 === 0 ? 'bg-[#FFFFFF]' : 'bg-[#F4F8F6]'}
                      >
                        <td className="py-3.5 px-5 text-[#0D2447] font-medium whitespace-nowrap">
                          {row.parameter}
                        </td>
                        <td className="py-3.5 px-5 text-[#161922] tabular-nums">
                          {row.requirement}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-4 rounded-2xl border border-[#DED9CB] border-t-4 border-t-[#7A1E24] bg-[#FCF6F4] p-6 space-y-4">
              <h3 className="font-display text-[21px] text-[#7A1E24]">
                प्रकाशन से पूर्व ध्यान दें
              </h3>
              <p className="text-[14px] leading-[1.75] text-[#464A56]">
                केवल मौलिक एवं अप्रकाशित शोध-पत्र ही स्वीकार किए जाते हैं। साहित्यिक चोरी या कॉपीराइट उल्लंघन की संपूर्ण जिम्मेदारी लेखक की होगी।
              </p>
              <p className="text-[13px] leading-[1.7] text-[#464A56]">
                पांडुलिपि भेजते समय MS Word (.doc / .docx) फ़ाइल में यूनिकोड फ़ॉन्ट{' '}
                <span className="font-semibold text-[#0D2447]">Kokila 16</span> और लाइन स्पेसिंग{' '}
                <span className="font-mono text-[#0D2447] tabular-nums">1.0</span> अवश्य रखें।
              </p>
              <button
                type="button"
                onClick={onOpenSubmit}
                className="w-full rounded-xl bg-[#7A1E24] hover:bg-[#5F161B] text-white text-[13px] font-medium py-2.5 px-4 transition-colors cursor-pointer"
              >
                शोध-पत्र प्रेषण फ़ॉर्म खोलें
              </button>
            </div>
          </div>
        )}

        {activeTab === 'components' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#F2F8F5] border border-[#DED9CB]">
              <p className="text-[14px] text-[#0D2447] font-medium">
                प्रेषण से पहले प्रत्येक अनिवार्य घटक की पुष्टि करें:
              </p>
              <span className="font-mono text-[13px] text-[#185742] tabular-nums font-semibold">
                {completedCount} / {MANDATORY_COMPONENTS.length} पूर्ण
              </span>
            </div>

            <div className="divide-y divide-[#DED9CB] rounded-2xl overflow-hidden border border-[#DED9CB] bg-[#FFFFFF]">
              {MANDATORY_COMPONENTS.map((item) => {
                const checked = Boolean(checkedItems[item.id]);
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-4 py-4 px-5 transition-colors cursor-pointer ${
                      checked ? 'bg-[#F2F8F5]' : 'hover:bg-[#FAF8F3]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(item.id)}
                      className="mt-1 w-4 h-4 accent-[#185742] cursor-pointer shrink-0"
                    />
                    <div className="flex-1 space-y-1">
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono text-[12px] font-semibold text-[#7A1E24] tabular-nums">
                          {item.number}.
                        </span>
                        <span
                          className={`text-[15px] font-medium ${
                            checked ? 'text-[#52514D] line-through' : 'text-[#1A1A1E]'
                          }`}
                        >
                          {item.title}
                        </span>
                      </div>
                      <p className="text-[14px] text-[#52514D] leading-[1.7] pl-7">
                        {item.detail}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'review' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {REVIEW_STEPS.map((item, idx) => {
              const colors = [
                'bg-[#F2F6FB] border-t-[#0D2447] text-[#0D2447]',
                'bg-[#FCF3F3] border-t-[#7A1E24] text-[#7A1E24]',
                'bg-[#F2F8F5] border-t-[#185742] text-[#185742]',
                'bg-[#F1F7FA] border-t-[#14536E] text-[#14536E]',
              ];
              const cls = colors[idx % colors.length];
              return (
                <div
                  key={item.step}
                  className={`p-6 rounded-2xl border border-[#DED9CB] border-t-4 ${cls} space-y-3`}
                >
                  <span className="font-mono text-[13px] font-semibold tabular-nums block">
                    चरण {item.step}
                  </span>
                  <h3 className="font-display text-[20px] leading-[1.3] text-[#0D2447]">
                    {item.title}
                  </h3>
                  <p className="text-[14px] leading-[1.7] text-[#464A56]">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'citation' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 flex items-center gap-2 pb-2">
                <button
                  type="button"
                  onClick={() => setStyle('MLA')}
                  className={`px-4 py-2 text-[13px] font-medium rounded-xl border transition-colors cursor-pointer ${
                    style === 'MLA'
                      ? 'bg-[#0D2447] text-white border-[#0D2447]'
                      : 'bg-[#FFFFFF] text-[#464A56] border-[#DED9CB] hover:border-[#0D2447]'
                  }`}
                >
                  MLA (9th Edition)
                </button>
                <button
                  type="button"
                  onClick={() => setStyle('APA')}
                  className={`px-4 py-2 text-[13px] font-medium rounded-xl border transition-colors cursor-pointer ${
                    style === 'APA'
                      ? 'bg-[#0D2447] text-white border-[#0D2447]'
                      : 'bg-[#FFFFFF] text-[#464A56] border-[#DED9CB] hover:border-[#0D2447]'
                  }`}
                >
                  APA (7th Edition)
                </button>
              </div>

              <label className="space-y-1.5 text-[13px]">
                <span className="text-[#464A56] block">लेखक का नाम (उपनाम, नाम)</span>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full px-3 py-2 text-[14px] rounded-xl bg-[#FAF8F3] border border-[#DED9CB] text-[#161922] focus:border-[#0D2447] focus:outline-none"
                />
              </label>
              <label className="space-y-1.5 text-[13px]">
                <span className="text-[#464A56] block">प्रकाशन वर्ष</span>
                <input
                  type="text"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full px-3 py-2 text-[14px] rounded-xl bg-[#FAF8F3] border border-[#DED9CB] text-[#161922] font-mono tabular-nums focus:border-[#0D2447] focus:outline-none"
                />
              </label>
              <label className="sm:col-span-2 space-y-1.5 text-[13px]">
                <span className="text-[#464A56] block">शोध-पत्र का शीर्षक</span>
                <input
                  type="text"
                  value={paperTitle}
                  onChange={(e) => setPaperTitle(e.target.value)}
                  className="w-full px-3 py-2 text-[14px] rounded-xl bg-[#FAF8F3] border border-[#DED9CB] text-[#161922] focus:border-[#0D2447] focus:outline-none"
                />
              </label>
              <label className="space-y-1.5 text-[13px]">
                <span className="text-[#464A56] block">खंड एवं अंक</span>
                <input
                  type="text"
                  value={volumeIssue}
                  onChange={(e) => setVolumeIssue(e.target.value)}
                  className="w-full px-3 py-2 text-[14px] rounded-xl bg-[#FAF8F3] border border-[#DED9CB] text-[#161922] focus:border-[#0D2447] focus:outline-none"
                />
              </label>
              <label className="space-y-1.5 text-[13px]">
                <span className="text-[#464A56] block">पृष्ठ संख्या</span>
                <input
                  type="text"
                  value={pages}
                  onChange={(e) => setPages(e.target.value)}
                  className="w-full px-3 py-2 text-[14px] rounded-xl bg-[#FAF8F3] border border-[#DED9CB] text-[#161922] font-mono tabular-nums focus:border-[#0D2447] focus:outline-none"
                />
              </label>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-[#DED9CB] border-t-4 border-t-[#0D2447] bg-[#F2F6FB] p-6 space-y-4">
              <p className="text-[12px] text-[#7A1E24] font-semibold">
                {style === 'MLA' ? 'MLA (9th Edition)' : 'APA (7th Edition)'} तैयार संदर्भ
              </p>
              <p className="font-serif-body text-[15px] leading-[1.85] text-[#161922] rounded-xl bg-[#FFFFFF] border border-[#DED9CB] p-4 break-words">
                {formattedCitation}
              </p>
              <button
                type="button"
                onClick={handleCopyCitation}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D2447] hover:bg-[#7A1E24] text-white text-[13px] font-medium px-4 py-2.5 transition-colors cursor-pointer"
              >
                {copiedCitation ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>संदर्भ कॉपी हो गया</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>संदर्भ कॉपी करें</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

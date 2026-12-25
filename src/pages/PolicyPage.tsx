import { ArrowLeft } from 'lucide-react';
import { POLICY_DOCUMENTS } from '../data/journalData';
import { PageBanner } from '../components/PageBanner';

interface PolicyPageProps {
  policyId: string;
}

export function PolicyPage({ policyId }: PolicyPageProps) {
  const isHostinger = policyId === 'hostinger';
  const doc = isHostinger ? null : POLICY_DOCUMENTS.find((item) => item.id === policyId);

  if (!isHostinger && !doc) {
    return (
      <section className="max-w-[900px] mx-auto px-5 sm:px-8 py-24 text-center space-y-4">
        <h1 className="font-display text-[28px] text-[#0D2447]">नीति पृष्ठ उपलब्ध नहीं है</h1>
        <a
          href="#/"
          className="inline-flex items-center gap-2 rounded-xl bg-[#0D2447] text-white text-[14px] px-5 py-2.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>प्रमुख पृष्ठ पर लौटें</span>
        </a>
      </section>
    );
  }

  return (
    <div className="bg-[#FAF8F3]">
      <PageBanner
        variant="plum"
        kicker="नीतियाँ एवं दिशानिर्देश"
        title={isHostinger ? 'Hostinger पर अपलोड एवं अपडेट मार्गदर्शिका' : doc!.title}
        subtitle={
          isHostinger
            ? 'इस वेबसाइट को Hostinger hPanel पर सार्वजनिक करने एवं नए अंक व लेख जोड़ने की सरल प्रक्रिया।'
            : doc!.subtitle
        }
        breadcrumbs={[
          { label: 'प्रमुख पृष्ठ', href: '#/' },
          { label: isHostinger ? 'Hostinger मार्गदर्शिका' : doc!.title },
        ]}
      />

      <section className="max-w-[900px] mx-auto px-5 sm:px-8 py-14 lg:py-16">
        <div className="rounded-3xl bg-[#FFFFFF] border border-[#DED9CB] border-t-4 border-t-[#4D2552] shadow-[0_8px_24px_rgba(13,36,71,0.05)] p-7 sm:p-10 space-y-7">
          {isHostinger ? (
            <div className="space-y-6 text-[15px] leading-[1.85] text-[#4B4F5A]">
              <p>
                यह वेबसाइट पूर्णतः स्टैटिक Vite + React बिल्ड के रूप में तैयार की गई है, जिसे बिना किसी अतिरिक्त सर्वर के सीधे{' '}
                <strong className="text-[#0D2447]">Hostinger hPanel</strong> पर अपलोड करके लाइव किया जा सकता है।
              </p>

              <div className="space-y-2 border-t border-[#DEDAD0] pt-5">
                <h2 className="font-display text-[22px] text-[#0D2447]">1. प्रोडक्शन बिल्ड तैयार करें</h2>
                <p>
                  कंप्यूटर पर प्रोजेक्ट फ़ोल्डर में{' '}
                  <code className="font-mono text-[13px] bg-[#F2F0E8] px-1.5 py-0.5 text-[#161922]">
                    npm install &amp;&amp; npm run build
                  </code>{' '}
                  चलाएँ। इससे <code className="font-mono text-[13px] bg-[#F2F0E8] px-1.5 py-0.5">dist/</code> फ़ोल्डर तैयार हो जाएगा।
                </p>
              </div>

              <div className="space-y-2 border-t border-[#DEDAD0] pt-5">
                <h2 className="font-display text-[22px] text-[#0D2447]">2. Hostinger File Manager में अपलोड करें</h2>
                <p>
                  Hostinger hPanel → Websites → Manage → File Manager खोलें और{' '}
                  <code className="font-mono text-[13px] bg-[#F2F0E8] px-1.5 py-0.5">public_html/</code> के अंदर{' '}
                  <code className="font-mono text-[13px] bg-[#F2F0E8] px-1.5 py-0.5">dist/</code> की सभी फ़ाइलें (सहित{' '}
                  <code className="font-mono text-[13px] bg-[#F2F0E8] px-1.5 py-0.5">.htaccess</code>,{' '}
                  <code className="font-mono text-[13px] bg-[#F2F0E8] px-1.5 py-0.5">favicon.ico</code> और{' '}
                  <code className="font-mono text-[13px] bg-[#F2F0E8] px-1.5 py-0.5">src/assets</code>) अपलोड कर दें।
                </p>
              </div>

              <div className="space-y-2 border-t border-[#DEDAD0] pt-5">
                <h2 className="font-display text-[22px] text-[#0D2447]">3. एडमिन लॉगिन से सीधे लेख व वेबसाइट मैनेज करें</h2>
                <p>
                  अब नए शोध आलेख, कविताएँ, अंक, संपादक मंडल और सेटिंग्स सीधे{' '}
                  <a href="#/admin" className="font-semibold text-[#7A1E24] underline underline-offset-4">
                    एडमिन पैनल (#/admin)
                  </a>{' '}
                  से मैनेज किए जा सकते हैं। Hostinger पर लाइव करने के बाद Firebase Console → Authentication → Settings → Authorized domains में अपना डोमेन (जैसे{' '}
                  <code className="font-mono text-[13px] bg-[#F2F0E8] px-1.5 py-0.5">www.shabdanchapatrika.in</code>) जोड़ दें।
                </p>
              </div>
            </div>
          ) : (
            doc!.sections.map((section) => (
              <div key={section.heading} className="space-y-3 border-b border-[#DEDAD0] last:border-b-0 pb-6 last:pb-0">
                <h2 className="font-display text-[23px] text-[#0D2447]">{section.heading}</h2>
                {section.paragraphs.map((para, idx) => (
                  <p key={idx} className="font-serif-body text-[15.5px] leading-[1.9] text-[#4B4F5A]">
                    {para}
                  </p>
                ))}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

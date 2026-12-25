import { useState, type FormEvent } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { useCms } from '../contexts/CmsContext';
import { JOURNAL_META } from '../data/journalData';
import { PageBanner } from '../components/PageBanner';
import { submitContactMessageToFirestore } from '../services/cmsService';

interface ContactPageProps {
  onOpenSubmit: () => void;
}

const CONTACT_FAQS = [
  {
    q: 'शोध-पत्र किस ईमेल पर और किस प्रारूप में भेजें?',
    a: 'अपना पूर्ण शोध-पत्र MS Word (.doc या .docx) प्रारूप में, Unicode फ़ॉन्ट (Kokila 16) और लाइन स्पेसिंग 1.0 के साथ आधिकारिक ईमेल shabdanchalpatrika@gmail.com पर भेजें।',
  },
  {
    q: 'पत्रिका किस अवधि में प्रकाशित होती है?',
    a: 'शब्दांचल ई-पत्रिका साहित्य, संस्कृति और शिक्षा से संबद्ध एक त्रैमासिक, विशेषज्ञ-समीक्षित (Peer-Reviewed) शोध पत्रिका है।',
  },
  {
    q: 'क्या समीक्षा प्रक्रिया के दौरान मेरी रचना गोपनीय रहती है?',
    a: 'हाँ। लेखकों द्वारा भेजी गई पांडुलिपियाँ समीक्षा के दौरान पूर्णतः गोपनीय रखी जाती हैं और केवल संपादक मंडल एवं संबंधित विषय समीक्षकों के साथ साझा की जाती हैं।',
  },
  {
    q: 'अकादमिक सहयोग या विशेषांक हेतु किससे संपर्क करें?',
    a: 'आप सीधे प्रधान संपादक डॉ. रवि शंकर शुक्ल (+91 9614889085) या सह-संपादक डॉ. आलोक सिंह (7308473440, aloksingh@nehu.ac.in) से संपर्क कर सकते हैं।',
  },
];

export function ContactPage({ onOpenSubmit }: ContactPageProps) {
  const { settings } = useCms();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('शोध-पत्र प्रकाशन संबंधी जिज्ञासा');
  const [message, setMessage] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const fullAddress = `${settings.fullTitle}, ${settings.addressLine1}, ${settings.addressLine2}`;

  const copyText = async (text: string, setter: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      setTimeout(() => setter(false), 2000);
    } catch {
      setter(false);
    }
  };

  const formattedMessage = [
    `प्रेषक: ${name.trim()}`,
    `ईमेल: ${email.trim()}`,
    phone.trim() ? `मोबाइल: ${phone.trim()}` : '',
    `विषय: ${subject.trim()}`,
    '',
    'संदेश:',
    message.trim(),
  ]
    .filter(Boolean)
    .join('\n');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setStatusMessage('कृपया नाम, ईमेल और अपना संदेश अवश्य भरें।');
      return;
    }
    setSending(true);
    try {
      await submitContactMessageToFirestore({
        name,
        email,
        phone,
        subject,
        message,
      });
      setStatusMessage('आपका संदेश सफलतापूर्वक संपादकीय एडमिन इनबॉक्स में भेज दिया गया है।');
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch {
      const mailSubject = encodeURIComponent(`[शब्दांचल संपर्क] ${subject.trim()}`);
      const mailBody = encodeURIComponent(formattedMessage);
      setStatusMessage('आपका ईमेल संदेश तैयार है — नीचे दिए बटन से कॉपी भी कर सकते हैं।');
      window.location.href = `mailto:${settings.email}?subject=${mailSubject}&body=${mailBody}`;
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <PageBanner
        variant="teal"
        kicker="संपर्क करें · Contact Us"
        title="संपादकीय कार्यालय से सीधे संवाद करें"
        subtitle="शोध-पत्र, प्रकाशन, संपादकीय प्रक्रिया, पत्रिका के अंकों अथवा किसी अकादमिक सहयोग के लिए हमसे संपर्क करने हेतु आपका स्वागत है।"
        breadcrumbs={[
          { label: 'प्रमुख पृष्ठ', href: '#/' },
          { label: 'संपर्क करें' },
        ]}
      />

      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 lg:py-20 space-y-14">
        {/* 3 Prominent Jewel-Tone Contact Channels */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-3xl bg-[#F2F6FB] border border-[#DED9CB] border-t-4 border-t-[#0D2447] p-7 space-y-4 shadow-[0_6px_18px_rgba(13,36,71,0.04)]">
            <div className="w-11 h-11 rounded-2xl bg-[#0D2447] text-[#F0D797] flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <p className="text-[12px] font-semibold text-[#0D2447]">आधिकारिक ईमेल · Email</p>
              <h2 className="font-display text-[22px] text-[#0D2447]">शोध एवं प्रकाशन प्रश्न</h2>
              <p className="text-[13.5px] text-[#464A56] leading-[1.65]">
                शोध-पत्र प्रेषण और प्रकाशन संबंधी सभी पत्राचार हेतु।
              </p>
            </div>
            <a
              href={`mailto:${JOURNAL_META.email}`}
              className="block text-[14px] font-semibold text-[#0D2447] hover:text-[#7A1E24] break-all"
            >
              {JOURNAL_META.email}
            </a>
            <button
              type="button"
              onClick={() => copyText(JOURNAL_META.email, setCopiedEmail)}
              className="inline-flex items-center gap-1.5 rounded-xl text-[12.5px] font-medium border border-[#0D2447]/30 bg-white px-3 py-1.5 text-[#0D2447] hover:bg-[#0D2447] hover:text-white transition-colors cursor-pointer"
            >
              {copiedEmail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedEmail ? 'ईमेल कॉपी हो गया' : 'ईमेल कॉपी करें'}</span>
            </button>
          </div>

          <div className="rounded-3xl bg-[#FCF3F3] border border-[#DED9CB] border-t-4 border-t-[#7A1E24] p-7 space-y-4 shadow-[0_6px_18px_rgba(122,30,36,0.04)]">
            <div className="w-11 h-11 rounded-2xl bg-[#7A1E24] text-[#F0D797] flex items-center justify-center">
              <Phone className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <p className="text-[12px] font-semibold text-[#7A1E24]">प्रधान संपादक · Editor-in-Chief</p>
              <h2 className="font-display text-[22px] text-[#0D2447]">{JOURNAL_META.chiefEditorName}</h2>
              <p className="text-[13.5px] text-[#464A56] leading-[1.65]">
                प्रकाशन, विशेषांक एवं संपादकीय मार्गदर्शन हेतु सीधा संपर्क।
              </p>
            </div>
            <a
              href={`tel:${JOURNAL_META.chiefEditorPhone.replace(/\s+/g, '')}`}
              className="block font-mono text-[16px] font-semibold text-[#7A1E24] hover:text-[#0D2447] tabular-nums"
            >
              {JOURNAL_META.chiefEditorPhone}
            </a>
            <p className="text-[12.5px] text-[#464A56]">
              सह-संपादक ({JOURNAL_META.coEditorContactName.replace(' (सह-संपादक)', '')}):{' '}
              <a href={`tel:${JOURNAL_META.coEditorPhone}`} className="font-mono text-[#7A1E24] font-medium tabular-nums hover:underline">
                {JOURNAL_META.coEditorPhone}
              </a>
            </p>
          </div>

          <div className="rounded-3xl bg-[#F2F8F5] border border-[#DED9CB] border-t-4 border-t-[#185742] p-7 space-y-4 shadow-[0_6px_18px_rgba(24,87,66,0.04)]">
            <div className="w-11 h-11 rounded-2xl bg-[#185742] text-[#F0D797] flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <p className="text-[12px] font-semibold text-[#185742]">पत्राचार का पता · Postal Office</p>
              <h2 className="font-display text-[22px] text-[#0D2447]">पंजीकृत कार्यालय</h2>
              <p className="text-[14px] text-[#161922] leading-[1.7] pt-1">
                {JOURNAL_META.addressLine1}
                <br />
                {JOURNAL_META.addressLine2}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => copyText(fullAddress, setCopiedAddress)}
                className="inline-flex items-center gap-1.5 rounded-xl text-[12.5px] font-medium border border-[#185742]/35 bg-white px-3 py-1.5 text-[#185742] hover:bg-[#185742] hover:text-white transition-colors cursor-pointer"
              >
                {copiedAddress ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedAddress ? 'पता कॉपी हो गया' : 'पता कॉपी करें'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Form + Office Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 rounded-3xl bg-[#FFFFFF] border border-[#DED9CB] border-t-4 border-t-[#14536E] shadow-[0_8px_24px_rgba(13,36,71,0.05)] p-7 sm:p-10">
            <p className="text-[12px] font-semibold text-[#14536E]">हमें संदेश भेजें · Send Us a Message</p>
            <h2 className="font-display text-[28px] text-[#0D2447] mt-1 mb-2">
              ऑनलाइन संपर्क प्रपत्र
            </h2>
            <p className="text-[14px] text-[#4B4F5A] mb-7">
              कृपया अपना नाम, ईमेल और विषय स्पष्ट रूप से लिखें ताकि संपादकीय टीम शीघ्र उत्तर दे सके।
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1.5 text-[13px]">
                  <span className="text-[#161922] font-medium block">पूरा नाम *</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="जैसे: डॉ. रमेश वर्मा"
                    className="w-full px-3.5 py-2.5 text-[14px] rounded-xl bg-[#FAF9F5] border border-[#DEDAD0] text-[#161922] focus:border-[#0D2447] focus:outline-none"
                  />
                </label>

                <label className="space-y-1.5 text-[13px]">
                  <span className="text-[#161922] font-medium block">ईमेल पता *</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@email.com"
                    className="w-full px-3.5 py-2.5 text-[14px] rounded-xl bg-[#FAF9F5] border border-[#DEDAD0] text-[#161922] focus:border-[#0D2447] focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1.5 text-[13px]">
                  <span className="text-[#161922] font-medium block">मोबाइल नंबर (वैकल्पिक)</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10 अंकों का नंबर"
                    className="w-full px-3.5 py-2.5 text-[14px] rounded-xl bg-[#FAF9F5] border border-[#DEDAD0] text-[#161922] font-mono tabular-nums focus:border-[#0D2447] focus:outline-none"
                  />
                </label>

                <label className="space-y-1.5 text-[13px]">
                  <span className="text-[#161922] font-medium block">संपर्क विषय *</span>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-[14px] rounded-xl bg-[#FAF9F5] border border-[#DEDAD0] text-[#161922] focus:border-[#0D2447] focus:outline-none"
                  >
                    <option>शोध-पत्र प्रकाशन संबंधी जिज्ञासा</option>
                    <option>समीक्षा स्थिति की जानकारी</option>
                    <option>विशेषांक एवं शैक्षणिक सहयोग</option>
                    <option>संपादक/समीक्षक मंडल में सहभागिता</option>
                    <option>वेबसाइट एवं तकनीकी सहायता</option>
                    <option>अन्य सामान्य संपर्क</option>
                  </select>
                </label>
              </div>

              <label className="space-y-1.5 text-[13px] block">
                <span className="text-[#161922] font-medium block">आपका संदेश *</span>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="अपना प्रश्न, सुझाव या संदेश विस्तार से लिखें..."
                  className="w-full px-3.5 py-2.5 text-[14px] rounded-xl bg-[#FAF9F5] border border-[#DEDAD0] text-[#161922] focus:border-[#0D2447] focus:outline-none resize-y"
                />
              </label>

              {statusMessage && (
                <p className="text-[13px] rounded-xl text-[#0D2447] bg-[#F2F0E8] border border-[#B88826]/40 px-4 py-2.5">
                  {statusMessage}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0D2447] hover:bg-[#6E1D1B] text-white text-[14px] font-medium px-6 py-3 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  <span>{sending ? 'भेजा जा रहा है...' : 'संदेश भेजें'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => copyText(formattedMessage, setCopiedSummary)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#0D2447] text-[#0D2447] hover:bg-[#0D2447] hover:text-white text-[13px] font-medium px-4 py-3 transition-colors cursor-pointer"
                >
                  {copiedSummary ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedSummary ? 'संदेश कॉपी हो गया' : 'संदेश कॉपी करें'}</span>
                </button>
              </div>
            </form>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-[#0D2447] via-[#14536E] to-[#185742] text-white border-t-4 border-[#C28E27] shadow-[0_10px_28px_rgba(13,36,71,0.14)] p-7 space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="rounded-full bg-white p-1 shrink-0">
                  <img
                    src={JOURNAL_META.logoEmblem}
                    alt="शब्दांचल पत्रिका"
                    className="w-12 h-12 rounded-full object-contain"
                  />
                </div>
                <div>
                  <p className="font-display text-[22px] text-white leading-tight">
                    शोध-पत्र भेजना चाहते हैं?
                  </p>
                  <p className="text-[12px] text-[#F0D797]">{JOURNAL_META.volumeLabel}</p>
                </div>
              </div>
              <p className="text-[14px] leading-[1.75] text-[#DDE7EC]">
                सीधे हमारा शोध-पत्र प्रेषण फ़ॉर्म खोलें जहाँ सारांश शब्द-गणना, बीज शब्द और MLA/APA शैली विकल्प उपलब्ध हैं।
              </p>
              <button
                type="button"
                onClick={onOpenSubmit}
                className="w-full rounded-xl bg-[#C28E27] hover:bg-[#A6781E] text-white text-[14px] font-semibold py-3 transition-colors cursor-pointer"
              >
                शोध-पत्र प्रेषण फ़ॉर्म खोलें
              </button>
            </div>

            <div className="rounded-3xl bg-[#FCF8EE] border border-[#DED9CB] border-t-4 border-t-[#C28E27] p-7 space-y-4">
              <h3 className="font-display text-[22px] text-[#0D2447]">
                अक्सर पूछे जाने वाले प्रश्न
              </h3>
              <div className="divide-y divide-[#DEDAD0]">
                {CONTACT_FAQS.map((faq, idx) => {
                  const open = openFaq === idx;
                  return (
                    <div key={faq.q} className="py-3 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(open ? null : idx)}
                        className="w-full flex items-start justify-between gap-3 text-left text-[14px] font-medium text-[#161922] hover:text-[#0D2447] cursor-pointer"
                      >
                        <span>{faq.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#B88826] shrink-0 mt-1 transition-transform ${
                            open ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {open && (
                        <p className="text-[13.5px] leading-[1.75] text-[#4B4F5A] pt-2">
                          {faq.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <p className="text-[12px] text-[#666A73] leading-[1.6]">
              {JOURNAL_META.jurisdiction}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

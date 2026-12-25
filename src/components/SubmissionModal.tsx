import { useEffect, useState, type FormEvent } from 'react';
import { Check, Copy, Mail, X } from 'lucide-react';
import { DISCIPLINES, JOURNAL_META } from '../data/journalData';
import { submitManuscriptToFirestore } from '../services/cmsService';

interface SubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DRAFT_KEY = 'shabdanchal_submission_draft';

interface DraftData {
  authorName: string;
  affiliation: string;
  email: string;
  phone: string;
  discipline: string;
  citationStyle: 'MLA (9th Edition)' | 'APA (7th Edition)';
  title: string;
  abstract: string;
  keywords: string;
  declared: boolean;
}

const EMPTY_DRAFT: DraftData = {
  authorName: '',
  affiliation: '',
  email: '',
  phone: '',
  discipline: DISCIPLINES[0].title,
  citationStyle: 'MLA (9th Edition)',
  title: '',
  abstract: '',
  keywords: '',
  declared: false,
};

export function SubmissionModal({ isOpen, onClose }: SubmissionModalProps) {
  const [form, setForm] = useState<DraftData>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      return saved ? { ...EMPTY_DRAFT, ...JSON.parse(saved) } : EMPTY_DRAFT;
    } catch {
      return EMPTY_DRAFT;
    }
  });
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [prepared, setPrepared] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savedToAdmin, setSavedToAdmin] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    } catch {
      // ignore storage errors
    }
  }, [form]);

  if (!isOpen) return null;

  const abstractWordCount = form.abstract.trim()
    ? form.abstract.trim().split(/\s+/).length
    : 0;
  const keywordCount = form.keywords.trim()
    ? form.keywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean).length
    : 0;

  const buildFormattedBody = () =>
    [
      'प्रति,',
      'संपादक महोदय,',
      'शब्दांचल ई-पत्रिका (www.shabdanchapatrika.in)',
      '',
      'विषय: शोध-पत्र प्रकाशन हेतु प्रेषण',
      '',
      `1. शोध-पत्र का शीर्षक: ${form.title.trim()}`,
      `2. विषय क्षेत्र: ${form.discipline}`,
      `3. संदर्भ शैली: ${form.citationStyle}`,
      `4. लेखक का नाम: ${form.authorName.trim()}`,
      `5. पद एवं संस्थान: ${form.affiliation.trim()}`,
      `6. ईमेल: ${form.email.trim()}`,
      `7. मोबाइल नंबर: ${form.phone.trim()}`,
      `8. बीज शब्द (Keywords): ${form.keywords.trim()}`,
      '',
      'सारांश (Abstract):',
      form.abstract.trim(),
      '',
      'घोषणा: मैं प्रमाणित करता/करती हूँ कि यह शोध-पत्र मेरी मौलिक एवं अप्रकाशित रचना है तथा साहित्यिक चोरी/कॉपीराइट उल्लंघन की स्थिति में उत्तरदायित्व मेरा होगा।',
      '',
      'नोट: कृपया अपना पूर्ण शोध-पत्र MS Word (.doc/.docx) प्रारूप में (Unicode — Kokila 16, लाइन स्पेसिंग 1.0) इस ईमेल के साथ संलग्न करें।',
    ].join('\n');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (
      !form.authorName.trim() ||
      !form.affiliation.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.title.trim() ||
      !form.abstract.trim() ||
      !form.keywords.trim()
    ) {
      setError('कृपया सभी अनिवार्य (*) फ़ील्ड भरें।');
      return;
    }
    if (!form.declared) {
      setError('कृपया मौलिकता की घोषणा पर सहमति चिह्नित करें।');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await submitManuscriptToFirestore({
        authorName: form.authorName,
        affiliation: form.affiliation,
        email: form.email,
        phone: form.phone,
        discipline: form.discipline,
        citationStyle: form.citationStyle,
        title: form.title,
        abstract: form.abstract,
        keywords: form.keywords,
      });
      setSavedToAdmin(true);
    } catch {
      setSavedToAdmin(false);
    } finally {
      setSubmitting(false);
      setPrepared(true);
    }
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(buildFormattedBody());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleOpenEmail = () => {
    const subject = encodeURIComponent(
      `[शोध-पत्र प्रेषण] ${form.title.trim()} — ${form.authorName.trim()}`
    );
    const body = encodeURIComponent(buildFormattedBody());
    window.location.href = `mailto:${JOURNAL_META.email}?subject=${subject}&body=${body}`;
  };

  const handleReset = () => {
    setForm(EMPTY_DRAFT);
    setPrepared(false);
    setError('');
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1E]/60 p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submission-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-3xl bg-[#F9F9F6] border border-[#DEDCD4] max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-[#F9F9F6] border-b border-[#DEDCD4] px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <h2
              id="submission-modal-title"
              className="font-display text-[22px] leading-tight text-[#1A1A1E]"
            >
              शोध-पत्र प्रेषण फ़ॉर्म
            </h2>
            <p className="text-[12px] text-[#52514D]">
              ईमेल: {JOURNAL_META.email} · फ़ॉन्ट: Unicode Kokila 16 (.doc/.docx)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="बंद करें"
            className="w-9 h-9 rounded-xl inline-flex items-center justify-center border border-[#DEDCD4] text-[#1A1A1E] hover:bg-[#F1F0EB] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {prepared ? (
          <div className="p-6 sm:p-8 space-y-5">
            <div className="rounded-2xl border border-[#1A3250]/30 bg-[#FFFFFF] p-5 space-y-2">
              <p className="font-display text-[22px] text-[#1A3250]">
                {savedToAdmin
                  ? 'प्रस्ताव संपादकीय एडमिन इनबॉक्स में सुरक्षित हो गया'
                  : 'आपका प्रेषण विवरण तैयार है'}
              </p>
              <p className="text-[14px] leading-[1.7] text-[#52514D]">
                नीचे दिए गए बटन से अपना ईमेल ऐप खोलें और अपने शोध-पत्र की{' '}
                <strong className="text-[#1A1A1E]">MS Word (.doc / .docx)</strong> फ़ाइल (Unicode Kokila 16, लाइन स्पेसिंग 1.0) संलग्न करके{' '}
                <span className="font-mono text-[#1A3250]">{JOURNAL_META.email}</span> पर भेजें।
              </p>
            </div>

            <pre className="whitespace-pre-wrap font-sans text-[13px] leading-[1.7] rounded-2xl bg-[#FFFFFF] border border-[#DEDCD4] p-4 max-h-60 overflow-y-auto text-[#1A1A1E]">
              {buildFormattedBody()}
            </pre>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleOpenEmail}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1A3250] hover:bg-[#13253C] text-white text-[13px] font-medium px-5 py-2.5 transition-colors cursor-pointer"
              >
                <Mail className="w-4 h-4" />
                <span>ईमेल ऐप में खोलें</span>
              </button>
              <button
                type="button"
                onClick={handleCopyText}
                className="inline-flex items-center gap-2 rounded-xl border border-[#1A3250] text-[#1A3250] hover:bg-[#1A3250] hover:text-white text-[13px] font-medium px-4 py-2.5 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'कॉपी हो गया' : 'पूरा विवरण कॉपी करें'}</span>
              </button>
              <button
                type="button"
                onClick={() => setPrepared(false)}
                className="text-[13px] text-[#52514D] hover:text-[#1A1A1E] px-2 py-2 cursor-pointer"
              >
                संपादित करें
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="text-[13px] text-[#6E6C66] hover:text-[#1A1A1E] ml-auto cursor-pointer"
              >
                नया फ़ॉर्म
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1 text-[13px]">
                <span className="text-[#1A1A1E] font-medium block">लेखक का पूरा नाम *</span>
                <input
                  type="text"
                  required
                  value={form.authorName}
                  onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                  placeholder="जैसे: डॉ. कविता शर्मा"
                  className="w-full px-3 py-2 text-[14px] rounded-xl bg-[#FFFFFF] border border-[#DEDCD4] text-[#1A1A1E] focus:border-[#1A3250] focus:outline-none"
                />
              </label>

              <label className="space-y-1 text-[13px]">
                <span className="text-[#1A1A1E] font-medium block">मोबाइल नंबर *</span>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="10 अंकों का मोबाइल नंबर"
                  className="w-full px-3 py-2 text-[14px] rounded-xl bg-[#FFFFFF] border border-[#DEDCD4] text-[#1A1A1E] font-mono tabular-nums focus:border-[#1A3250] focus:outline-none"
                />
              </label>

              <label className="space-y-1 text-[13px]">
                <span className="text-[#1A1A1E] font-medium block">ईमेल आईडी *</span>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="author@university.ac.in"
                  className="w-full px-3 py-2 text-[14px] rounded-xl bg-[#FFFFFF] border border-[#DEDCD4] text-[#1A1A1E] focus:border-[#1A3250] focus:outline-none"
                />
              </label>

              <label className="space-y-1 text-[13px]">
                <span className="text-[#1A1A1E] font-medium block">पद एवं संस्थान (Affiliation) *</span>
                <input
                  type="text"
                  required
                  value={form.affiliation}
                  onChange={(e) => setForm({ ...form, affiliation: e.target.value })}
                  placeholder="सहायक प्राध्यापक, हिंदी विभाग, महाविद्यालय"
                  className="w-full px-3 py-2 text-[14px] rounded-xl bg-[#FFFFFF] border border-[#DEDCD4] text-[#1A1A1E] focus:border-[#1A3250] focus:outline-none"
                />
              </label>

              <label className="space-y-1 text-[13px]">
                <span className="text-[#1A1A1E] font-medium block">विषय क्षेत्र</span>
                <select
                  value={form.discipline}
                  onChange={(e) => setForm({ ...form, discipline: e.target.value })}
                  className="w-full px-3 py-2 text-[14px] rounded-xl bg-[#FFFFFF] border border-[#DEDCD4] text-[#1A1A1E] focus:border-[#1A3250] focus:outline-none"
                >
                  {DISCIPLINES.map((d) => (
                    <option key={d.index} value={d.title}>
                      {d.title}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-[13px]">
                <span className="text-[#1A1A1E] font-medium block">संदर्भ शैली</span>
                <select
                  value={form.citationStyle}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      citationStyle: e.target.value as DraftData['citationStyle'],
                    })
                  }
                  className="w-full px-3 py-2 text-[14px] rounded-xl bg-[#FFFFFF] border border-[#DEDCD4] text-[#1A1A1E] focus:border-[#1A3250] focus:outline-none"
                >
                  <option value="MLA (9th Edition)">MLA (9th Edition)</option>
                  <option value="APA (7th Edition)">APA (7th Edition)</option>
                </select>
              </label>
            </div>

            <label className="space-y-1 text-[13px] block">
              <span className="text-[#1A1A1E] font-medium block">शोध-पत्र का शीर्षक *</span>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="विषय-केंद्रित एवं स्पष्ट शीर्षक लिखें"
                className="w-full px-3 py-2 text-[14px] rounded-xl bg-[#FFFFFF] border border-[#DEDCD4] text-[#1A1A1E] focus:border-[#1A3250] focus:outline-none"
              />
            </label>

            <label className="space-y-1 text-[13px] block">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#1A1A1E] font-medium">सारांश (Abstract — लगभग 150 शब्द) *</span>
                <span className="font-mono text-[12px] text-[#6E6C66] tabular-nums">
                  {abstractWordCount} शब्द
                </span>
              </div>
              <textarea
                required
                rows={4}
                value={form.abstract}
                onChange={(e) => setForm({ ...form, abstract: e.target.value })}
                placeholder="शोध का उद्देश्य, पद्धति और मुख्य निष्कर्ष लगभग 150 शब्दों में लिखें..."
                className="w-full px-3 py-2 text-[14px] rounded-xl bg-[#FFFFFF] border border-[#DEDCD4] text-[#1A1A1E] focus:border-[#1A3250] focus:outline-none resize-y"
              />
            </label>

            <label className="space-y-1 text-[13px] block">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#1A1A1E] font-medium">बीज शब्द (5 से 7 शब्द, अल्पविराम से अलग करें) *</span>
                <span className="font-mono text-[12px] text-[#6E6C66] tabular-nums">
                  {keywordCount} बीज शब्द
                </span>
              </div>
              <input
                type="text"
                required
                value={form.keywords}
                onChange={(e) => setForm({ ...form, keywords: e.target.value })}
                placeholder="हिंदी साहित्य, संस्कृति, लोकगीत, शिक्षा, समीक्षा"
                className="w-full px-3 py-2 text-[14px] rounded-xl bg-[#FFFFFF] border border-[#DEDCD4] text-[#1A1A1E] focus:border-[#1A3250] focus:outline-none"
              />
            </label>

            <label className="flex items-start gap-2.5 pt-1 text-[13px] text-[#52514D] cursor-pointer">
              <input
                type="checkbox"
                checked={form.declared}
                onChange={(e) => setForm({ ...form, declared: e.target.checked })}
                className="mt-0.5 w-4 h-4 accent-[#1A3250] shrink-0 cursor-pointer"
              />
              <span>
                मैं घोषणा करता/करती हूँ कि यह शोध-पत्र मेरी मौलिक एवं अप्रकाशित रचना है तथा मैं पूर्ण MS Word फ़ाइल (Unicode — Kokila 16, लाइन स्पेसिंग 1.0) ईमेल में संलग्न करूँगा/करूँगी।
              </span>
            </label>

            {error && (
              <p className="text-[13px] rounded-xl text-[#8B1E1E] bg-[#FFF5F5] border border-[#E5B8B8] px-3 py-2">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#DEDCD4]">
              <p className="text-[12px] text-[#6E6C66]">
                ड्राफ़्ट आपके ब्राउज़र में स्वतः सुरक्षित रहता है।
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-[#1A3250] hover:bg-[#13253C] text-white text-[14px] font-medium px-6 py-2.5 transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'भेजा जा रहा है...' : 'प्रेषण विवरण भेजें एवं तैयार करें'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

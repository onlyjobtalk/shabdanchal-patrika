import { useState, type FormEvent } from 'react';
import { Edit3, ExternalLink, Eye, EyeOff, FileText, Plus, Trash2, Upload, X } from 'lucide-react';
import { JOURNAL_ISSUES, type IssueCategory } from '../../data/journalData';
import {
  deleteIssueAdmin,
  sanitizeId,
  saveIssueAdmin,
  type CmsIssue,
} from '../../services/cmsService';
import { PdfPreviewEmbed } from '../PdfPreviewEmbed';

interface AdminIssuesTabProps {
  remoteIssues: CmsIssue[];
  onChanged: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}

interface IssueForm {
  isExistingInFirestore: boolean;
  id: string;
  category: Exclude<IssueCategory, 'all'>;
  categoryLabel: string;
  title: string;
  subtitle: string;
  editionNote: string;
  publicationCycle: string;
  language: string;
  coverImage: string;
  coverAlt: string;
  isLead: boolean;
  summary: string;
  focusThemesText: string;
  pdfUrl: string;
  externalUrl: string;
}

const EMPTY_ISSUE: IssueForm = {
  isExistingInFirestore: false,
  id: '',
  category: 'current',
  categoryLabel: 'वर्तमान अंक',
  title: '',
  subtitle: '',
  editionNote: 'नियमित त्रैमासिक संस्करण',
  publicationCycle: '',
  language: 'हिंदी (देवनागरी यूनिकोड)',
  coverImage: '/src/assets/images/cover_current_issue_1797777599976.jpg',
  coverAlt: '',
  isLead: false,
  summary: '',
  focusThemesText: '',
  pdfUrl: '',
  externalUrl: '#/articles',
};

export function AdminIssuesTab({ remoteIssues, onChanged, notify }: AdminIssuesTabProps) {
  const [form, setForm] = useState<IssueForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [localPdfFile, setLocalPdfFile] = useState<File | null>(null);

  const remoteIds = new Set(remoteIssues.map((i) => i.id));
  const combined = [
    ...remoteIssues,
    ...JOURNAL_ISSUES.filter((l) => !remoteIds.has(l.id)).map((l) => ({
      ...l,
      ownerId: '',
      isFromFirestore: false,
    })),
  ];

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!form || !form.title.trim()) return;
    setSaving(true);
    try {
      const id = form.isExistingInFirestore ? form.id : sanitizeId(form.id || form.title, 'issue');
      await saveIssueAdmin(
        {
          id,
          category: form.category,
          categoryLabel: form.categoryLabel,
          title: form.title,
          subtitle: form.subtitle,
          editionNote: form.editionNote,
          publicationCycle: form.publicationCycle,
          language: form.language,
          coverImage: form.coverImage,
          coverAlt: form.coverAlt || form.title,
          isLead: form.isLead,
          summary: form.summary,
          focusThemes: form.focusThemesText
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
          pdfUrl: form.pdfUrl,
          externalUrl: form.externalUrl || '#/articles',
        },
        form.isExistingInFirestore
      );
      notify('अंक विवरण सफलतापूर्वक सहेजा गया।');
      setForm(null);
      await onChanged();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'अंक सहेजने में त्रुटि आई।', true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteIssueAdmin(id);
      notify('अंक डेटाबेस से हटाया गया।');
      await onChanged();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'अंक हटाने में त्रुटि आई।', true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-[26px] text-[#0D2447]">त्रैमासिक अंक एवं PDF प्रकाशन</h2>
          <p className="text-[13.5px] text-[#464A56]">
            हर त्रैमासिक अंक (वर्ष/अंक के अनुसार) जोड़ें और उसकी संपूर्ण PDF संलग्न करें — यह स्वतः{' '}
            <a href="#/quarterly-issues" className="text-[#7A1E24] font-semibold underline underline-offset-4">
              त्रैमासिक अंक PDF पृष्ठ
            </a>{' '}
            पर लाइव प्रिव्यू के साथ प्रकाशित होगी।
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="#/quarterly-issues"
            className="inline-flex items-center gap-1.5 border border-[#0D2447]/40 rounded-xl text-[#0D2447] hover:bg-[#F2F6FB] text-[13px] font-medium px-4 py-2.5"
          >
            <ExternalLink className="w-4 h-4" />
            <span>त्रैमासिक PDF पेज देखें</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setForm(EMPTY_ISSUE);
              setShowPdfPreview(false);
              setLocalPdfFile(null);
            }}
            className="inline-flex items-center gap-2 bg-[#7A1E24] hover:bg-[#0D2447] text-white rounded-xl text-[13.5px] font-semibold px-5 py-2.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>नया त्रैमासिक अंक जोड़ें</span>
          </button>
        </div>
      </div>

      {form && (
        <form
          onSubmit={handleSave}
          className="bg-white border border-[#DED9CB] border-t-4 border-t-[#7A1E24] rounded-3xl p-6 space-y-4 shadow-md"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#DED9CB]">
            <h3 className="font-display text-[22px] text-[#0D2447]">
              {form.isExistingInFirestore ? 'अंक संपादित करें' : 'नया अंक जोड़ें'}
            </h3>
            <button type="button" onClick={() => setForm(null)} className="p-1.5 border border-[#DED9CB] rounded-xl cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-[13px]">
            <label className="space-y-1 md:col-span-2">
              <span className="font-medium block">अंक शीर्षक *</span>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium block">श्रेणी</span>
              <select
                value={form.category}
                onChange={(e) => {
                  const cat = e.target.value as Exclude<IssueCategory, 'all'>;
                  const map = { current: 'वर्तमान अंक', inaugural: 'प्रवेशांक', special: 'विशेषांक', archive: 'पूर्व अंक' };
                  setForm({ ...form, category: cat, categoryLabel: map[cat] });
                }}
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl"
              >
                <option value="current">वर्तमान अंक</option>
                <option value="inaugural">प्रवेशांक</option>
                <option value="special">विशेषांक</option>
                <option value="archive">पूर्व अंक</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-medium block">अवधि / संस्करण</span>
              <input
                type="text"
                value={form.publicationCycle}
                onChange={(e) => setForm({ ...form, publicationCycle: e.target.value })}
                placeholder="फरवरी–अप्रैल 2026"
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl"
              />
            </label>
            <label className="space-y-1 md:col-span-2">
              <span className="font-medium block">कवर चित्र URL</span>
              <input
                type="text"
                value={form.coverImage}
                onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl"
              />
            </label>
            <label className="space-y-1 md:col-span-2">
              <span className="font-medium block">
                त्रैमासिक अंक PDF लिंक (किताब की तरह पेज पलटने वाला प्रिव्यू)
              </span>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={form.pdfUrl}
                  onChange={(e) => setForm({ ...form, pdfUrl: e.target.value })}
                  placeholder="/pdfs/ank-2026.pdf या https://..."
                  className="flex-1 px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl"
                />
                <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D2447] hover:bg-[#7A1E24] text-white text-[12px] font-semibold whitespace-nowrap cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{localPdfFile ? 'दूसरी PDF' : 'कंप्यूटर से टेस्ट'}</span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      setLocalPdfFile(f);
                      setShowPdfPreview(true);
                      e.target.value = '';
                    }}
                  />
                </label>
                {(form.pdfUrl.trim() || localPdfFile) && (
                  <button
                    type="button"
                    onClick={() => setShowPdfPreview((prev) => !prev)}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#185742] text-white text-[12px] font-semibold whitespace-nowrap cursor-pointer"
                  >
                    {showPdfPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showPdfPreview ? 'प्रिव्यू बंद करें' : 'बुक प्रिव्यू'}</span>
                  </button>
                )}
              </div>
              <span className="block text-[11.5px] text-[#5B5F6B] pt-0.5">
                Hostinger के <code className="font-mono bg-[#F2F0E8] px-1.5 py-0.5 rounded-md">public_html/pdfs/</code> फ़ोल्डर में अपलोड करके <code className="font-mono bg-[#F2F0E8] px-1.5 py-0.5 rounded-md">/pdfs/naam.pdf</code> लिखने पर असली <strong>पेज पलटने वाली किताब (Flipbook)</strong> चलती है।
              </span>
            </label>
            <label className="space-y-1">
              <span className="font-medium block">पठन लिंक (आंतरिक)</span>
              <input
                type="text"
                value={form.externalUrl}
                onChange={(e) => setForm({ ...form, externalUrl: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl"
              />
            </label>
            <label className="space-y-1 md:col-span-3">
              <span className="font-medium block">संस्करण टिप्पणी (जैसे: वर्ष 02 · अंक 01 · नियमित त्रैमासिक अंक)</span>
              <input
                type="text"
                value={form.editionNote}
                onChange={(e) => setForm({ ...form, editionNote: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl"
              />
            </label>
            <label className="space-y-1 md:col-span-3">
              <span className="font-medium block">संक्षिप्त विवरण</span>
              <textarea
                rows={3}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl"
              />
            </label>
            <label className="space-y-1 md:col-span-2">
              <span className="font-medium block">प्रमुख विषय (अल्पविराम से अलग करें)</span>
              <input
                type="text"
                value={form.focusThemesText}
                onChange={(e) => setForm({ ...form, focusThemesText: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl"
              />
            </label>
            <label className="flex items-center gap-2 pt-5 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isLead}
                onChange={(e) => setForm({ ...form, isLead: e.target.checked })}
                className="w-4 h-4 accent-[#7A1E24]"
              />
              <span>मुख्य अंक (Featured Lead)</span>
            </label>
          </div>
          {showPdfPreview && (form.pdfUrl.trim() || localPdfFile) && (
            <div className="pt-2">
              <PdfPreviewEmbed
                url={form.pdfUrl}
                localFile={localPdfFile}
                onClearLocalFile={() => setLocalPdfFile(null)}
                title={form.title || 'त्रैमासिक अंक बुक प्रिव्यू'}
                subtitle={form.publicationCycle || form.editionNote || 'लाइव बुक प्रिव्यू'}
                accentColor="maroon"
              />
            </div>
          )}
          <div className="flex justify-end gap-3 pt-2 border-t border-[#DED9CB]">
            <button type="button" onClick={() => setForm(null)} className="px-4 py-2 border border-[#DED9CB] rounded-xl text-[13px] cursor-pointer">
              रद्द करें
            </button>
            <button type="submit" disabled={saving} className="px-6 py-2 bg-[#0D2447] hover:bg-[#7A1E24] text-white rounded-xl text-[13px] font-semibold cursor-pointer">
              {saving ? 'सहेज रहे हैं...' : 'अंक सहेजें'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {combined.map((issue) => (
          <div key={issue.id} className="bg-white border border-[#DED9CB] border-t-4 border-t-[#C28E27] rounded-2xl p-5 flex gap-4 justify-between shadow-sm">
            <div className="space-y-1.5">
              <p className="text-[11.5px] font-semibold text-[#7A1E24]">
                {issue.categoryLabel} · {issue.publicationCycle || issue.editionNote}
              </p>
              <h3 className="font-display text-[20px] text-[#0D2447]">{issue.title}</h3>
              <p className="text-[13px] text-[#464A56] line-clamp-2">{issue.summary}</p>
              <p
                className={`inline-flex items-center gap-1.5 text-[11.5px] font-semibold pt-1 ${
                  issue.pdfUrl ? 'text-[#185742]' : 'text-[#6E6C66]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{issue.pdfUrl ? 'PDF संलग्न एवं लाइव प्रिव्यू सक्रिय' : 'PDF अभी संलग्न नहीं'}</span>
              </p>
            </div>
            <div className="flex flex-col gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setForm({
                    isExistingInFirestore: Boolean(issue.isFromFirestore),
                    id: issue.id,
                    category: issue.category,
                    categoryLabel: issue.categoryLabel,
                    title: issue.title,
                    subtitle: issue.subtitle,
                    editionNote: issue.editionNote,
                    publicationCycle: issue.publicationCycle,
                    language: issue.language,
                    coverImage: issue.coverImage,
                    coverAlt: issue.coverAlt,
                    isLead: Boolean(issue.isLead),
                    summary: issue.summary,
                    focusThemesText: issue.focusThemes.join(', '),
                    pdfUrl: issue.pdfUrl || '',
                    externalUrl: issue.externalUrl,
                  });
                  setShowPdfPreview(Boolean(issue.pdfUrl));
                  setLocalPdfFile(null);
                }}
                className="p-2 bg-[#0D2447] text-white rounded-lg cursor-pointer"
                aria-label="संपादित करें"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              {issue.isFromFirestore && (
                <button
                  type="button"
                  onClick={() => handleDelete(issue.id)}
                  className="p-2 border border-[#7A1E24]/40 text-[#7A1E24] rounded-lg hover:bg-[#FCF3F3] cursor-pointer"
                  aria-label="हटाएँ"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { FULL_ARTICLES } from '../../data/articlesData';
import { JOURNAL_META } from '../../data/journalData';
import {
  ARTICLE_CATEGORIES,
  deleteArticleAdmin,
  sanitizeId,
  saveArticleAdmin,
  serializeArticleBody,
  type ArticleContentType,
  type ArticleStatus,
  type CmsArticle,
} from '../../services/cmsService';
import { PdfPreviewEmbed } from '../PdfPreviewEmbed';

const PRESET_COVERS = [
  { label: 'वर्तमान अंक आवरण', url: '/src/assets/images/cover_current_issue_1797777599976.jpg' },
  { label: 'जनजातीय विशेषांक', url: '/src/assets/images/cover_tribal_special_1797777601973.jpg' },
  { label: 'अभिलेखागार आवरण', url: '/src/assets/images/cover_inaugural_issue_1797777601075.jpg' },
  { label: 'प्रवेशांक कवर', url: '/src/assets/images/praveshank_cover_opt.png' },
  { label: 'संपादकीय मेज', url: '/src/assets/images/hero_journal_desk_1797777599643.jpg' },
];

interface AdminArticlesTabProps {
  remoteArticles: CmsArticle[];
  defaultVolume: string;
  onChanged: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}

interface EditorState {
  isExistingInFirestore: boolean;
  slug: string;
  category: string;
  title: string;
  subtitle: string;
  author: string;
  authorDesignation: string;
  authorInstitution: string;
  authorEmail: string;
  authorPhone: string;
  authorPhoto: string;
  volumeIssue: string;
  publishedDate: string;
  readingTime: string;
  coverImage: string;
  coverAlt: string;
  excerpt: string;
  keywordsText: string;
  contentType: ArticleContentType;
  contentText: string;
  pdfUrl: string;
  status: ArticleStatus;
  featured: boolean;
}

const makeEmptyEditor = (defaultVolume: string): EditorState => ({
  isExistingInFirestore: false,
  slug: '',
  category: 'शोध आलेख',
  title: '',
  subtitle: '',
  author: '',
  authorDesignation: '',
  authorInstitution: '',
  authorEmail: '',
  authorPhone: '',
  authorPhoto: '',
  volumeIssue: defaultVolume,
  publishedDate: new Date().toLocaleDateString('hi-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }),
  readingTime: '8 मिनट पाठ',
  coverImage: PRESET_COVERS[0].url,
  coverAlt: '',
  excerpt: '',
  keywordsText: '',
  contentType: 'prose',
  contentText: '',
  pdfUrl: '',
  status: 'published',
  featured: false,
});

export function AdminArticlesTab({
  remoteArticles,
  defaultVolume,
  onChanged,
  notify,
}: AdminArticlesTabProps) {
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(null);
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [localPdfFile, setLocalPdfFile] = useState<File | null>(null);

  const remoteSlugs = new Set(remoteArticles.map((a) => a.slug));
  const combinedList = [
    ...remoteArticles,
    ...FULL_ARTICLES.filter((local) => !remoteSlugs.has(local.slug)).map((local) => {
      const { contentType, contentText } = serializeArticleBody(local);
      return {
        ...local,
        contentType,
        contentText,
        status: 'published' as ArticleStatus,
        featured: true,
        ownerId: '',
        isFromFirestore: false,
      };
    }),
  ];

  const openEdit = (item: CmsArticle) => {
    setEditor({
      isExistingInFirestore: Boolean(item.isFromFirestore),
      slug: item.slug,
      category: item.category,
      title: item.title,
      subtitle: item.subtitle,
      author: item.author,
      authorDesignation: item.authorDesignation,
      authorInstitution: item.authorInstitution,
      authorEmail: item.authorEmail || '',
      authorPhone: item.authorPhone || '',
      authorPhoto: item.authorPhoto || '',
      volumeIssue: item.volumeIssue || JOURNAL_META.volumeLabel,
      publishedDate: item.publishedDate,
      readingTime: item.readingTime,
      coverImage: item.coverImage,
      coverAlt: item.coverAlt,
      excerpt: item.excerpt,
      keywordsText: item.keywords.join(', '),
      contentType: item.contentType,
      contentText: item.contentText,
      pdfUrl: item.pdfUrl || '',
      status: item.status,
      featured: item.featured,
    });
    setShowPdfPreview(Boolean(item.pdfUrl));
    setLocalPdfFile(null);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    const hasPdf = Boolean(editor.pdfUrl.trim());
    const finalContentText =
      editor.contentText.trim() ||
      (hasPdf ? 'इस शोध आलेख का पूर्ण पाठ ऊपर संलग्न PDF दस्तावेज़ में उपलब्ध है।' : '');
    if (!editor.title.trim() || !editor.author.trim() || !finalContentText) {
      notify('कृपया शीर्षक, लेखक का नाम तथा मुख्य पाठ या PDF लिंक में से कम से कम एक अवश्य भरें।', true);
      return;
    }
    setSaving(true);
    try {
      const slugToUse = editor.isExistingInFirestore
        ? editor.slug
        : sanitizeId(editor.slug || editor.title, 'article');
      await saveArticleAdmin(
        {
          slug: slugToUse,
          category: editor.category,
          title: editor.title,
          subtitle: editor.subtitle,
          author: editor.author,
          authorDesignation: editor.authorDesignation,
          authorInstitution: editor.authorInstitution,
          authorEmail: editor.authorEmail,
          authorPhone: editor.authorPhone,
          authorPhoto: editor.authorPhoto,
          volumeIssue: editor.volumeIssue,
          publishedDate: editor.publishedDate,
          readingTime: editor.readingTime,
          coverImage: editor.coverImage,
          coverAlt: editor.coverAlt || editor.title,
          excerpt: editor.excerpt || finalContentText.slice(0, 180),
          keywords: editor.keywordsText
            .split(',')
            .map((k) => k.trim())
            .filter(Boolean),
          contentType: editor.contentType,
          contentText: finalContentText,
          pdfUrl: editor.pdfUrl.trim(),
          status: editor.status,
          featured: editor.featured,
        },
        editor.isExistingInFirestore
      );
      notify(
        editor.isExistingInFirestore
          ? 'रचना सफलतापूर्वक अपडेट हो गई।'
          : 'नई रचना सफलतापूर्वक प्रकाशित/सुरक्षित हो गई।'
      );
      setEditor(null);
      await onChanged();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'रचना सहेजने में त्रुटि आई।', true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (slug: string) => {
    try {
      await deleteArticleAdmin(slug);
      setConfirmDeleteSlug(null);
      notify('रचना डेटाबेस से हटा दी गई।');
      await onChanged();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'रचना हटाने में त्रुटि आई।', true);
    }
  };

  const handleToggleStatus = async (item: CmsArticle) => {
    try {
      const nextStatus: ArticleStatus = item.status === 'published' ? 'draft' : 'published';
      await saveArticleAdmin(
        {
          slug: item.slug,
          category: item.category,
          title: item.title,
          subtitle: item.subtitle,
          author: item.author,
          authorDesignation: item.authorDesignation,
          authorInstitution: item.authorInstitution,
          authorEmail: item.authorEmail,
          authorPhone: item.authorPhone,
          authorPhoto: item.authorPhoto,
          volumeIssue: item.volumeIssue,
          publishedDate: item.publishedDate,
          readingTime: item.readingTime,
          coverImage: item.coverImage,
          coverAlt: item.coverAlt,
          excerpt: item.excerpt,
          keywords: item.keywords,
          contentType: item.contentType,
          contentText: item.contentText,
          pdfUrl: item.pdfUrl || '',
          status: nextStatus,
          featured: item.featured,
        },
        Boolean(item.isFromFirestore)
      );
      notify(nextStatus === 'published' ? 'रचना लाइव प्रकाशित कर दी गई।' : 'रचना ड्राफ़्ट में भेजी गई।');
      await onChanged();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'स्थिति बदलने में त्रुटि आई।', true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-[26px] text-[#0D2447]">लेख एवं कविताएँ प्रबंधन</h2>
          <p className="text-[13.5px] text-[#464A56]">
            नए शोध आलेख, कविताएँ और संपादकीय सीधे यहाँ से लिखकर प्रकाशित करें।
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditor(makeEmptyEditor(defaultVolume));
            setShowPdfPreview(false);
            setLocalPdfFile(null);
          }}
          className="inline-flex items-center gap-2 bg-[#185742] hover:bg-[#0D2447] text-white text-[13.5px] font-semibold px-5 py-2.5 rounded-xl transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>नई रचना पोस्ट करें</span>
        </button>
      </div>

      {editor && (
        <form
          onSubmit={handleSave}
          className="bg-[#FFFFFF] border border-[#DED9CB] border-t-4 border-t-[#185742] rounded-3xl p-6 sm:p-8 space-y-5 shadow-md"
        >
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#DED9CB]">
            <h3 className="font-display text-[22px] text-[#0D2447]">
              {editor.isExistingInFirestore ? 'रचना संपादित करें' : 'नई रचना जोड़ें'}
            </h3>
            <button
              type="button"
              onClick={() => setEditor(null)}
              className="w-9 h-9 inline-flex items-center justify-center border border-[#DED9CB] rounded-xl hover:bg-[#FAF8F3] cursor-pointer"
              aria-label="बंद करें"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <label className="space-y-1 text-[13px] md:col-span-2">
              <span className="font-medium text-[#161922] block">रचना का शीर्षक *</span>
              <input
                type="text"
                required
                maxLength={260}
                value={editor.title}
                onChange={(e) => setEditor({ ...editor, title: e.target.value })}
                placeholder="जैसे: समकालीन हिंदी कविता में लोक संवेदना"
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl focus:border-[#0D2447] focus:outline-none"
              />
            </label>

            <label className="space-y-1 text-[13px]">
              <span className="font-medium text-[#161922] block">श्रेणी</span>
              <select
                value={editor.category}
                onChange={(e) =>
                  setEditor({
                    ...editor,
                    category: e.target.value,
                    contentType: e.target.value === 'काव्य रचनाएँ' ? 'poetry' : editor.contentType,
                  })
                }
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl focus:border-[#0D2447] focus:outline-none"
              >
                {ARTICLE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-[13px] md:col-span-2">
              <span className="font-medium text-[#161922] block">उप-शीर्षक</span>
              <input
                type="text"
                maxLength={400}
                value={editor.subtitle}
                onChange={(e) => setEditor({ ...editor, subtitle: e.target.value })}
                placeholder="संक्षिप्त विषय-विवरण या शोध दृष्टिकोण"
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl focus:border-[#0D2447] focus:outline-none"
              />
            </label>

            <label className="space-y-1 text-[13px]">
              <span className="font-medium text-[#161922] block">URL स्लग (अंग्रेज़ी अक्षर/डैश)</span>
              <input
                type="text"
                disabled={editor.isExistingInFirestore}
                maxLength={120}
                value={editor.slug}
                onChange={(e) => setEditor({ ...editor, slug: e.target.value })}
                placeholder="auto-generated-if-empty"
                className="w-full px-3 py-2 font-mono text-[13px] bg-[#FAF8F3] border border-[#DED9CB] rounded-xl disabled:opacity-60 focus:border-[#0D2447] focus:outline-none"
              />
            </label>

            <label className="space-y-1 text-[13px]">
              <span className="font-medium text-[#161922] block">लेखक / कवि का नाम *</span>
              <input
                type="text"
                required
                maxLength={140}
                value={editor.author}
                onChange={(e) => setEditor({ ...editor, author: e.target.value })}
                placeholder="डॉ. नाम"
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl focus:border-[#0D2447] focus:outline-none"
              />
            </label>

            <label className="space-y-1 text-[13px]">
              <span className="font-medium text-[#161922] block">पद</span>
              <input
                type="text"
                maxLength={180}
                value={editor.authorDesignation}
                onChange={(e) => setEditor({ ...editor, authorDesignation: e.target.value })}
                placeholder="सहायक प्राध्यापक, हिंदी"
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl focus:border-[#0D2447] focus:outline-none"
              />
            </label>

            <label className="space-y-1 text-[13px]">
              <span className="font-medium text-[#161922] block">संस्थान</span>
              <input
                type="text"
                maxLength={260}
                value={editor.authorInstitution}
                onChange={(e) => setEditor({ ...editor, authorInstitution: e.target.value })}
                placeholder="विश्वविद्यालय / महाविद्यालय"
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl focus:border-[#0D2447] focus:outline-none"
              />
            </label>

            <label className="space-y-1 text-[13px]">
              <span className="font-medium text-[#161922] block">लेखक ईमेल (वैकल्पिक)</span>
              <input
                type="email"
                maxLength={200}
                value={editor.authorEmail}
                onChange={(e) => setEditor({ ...editor, authorEmail: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl focus:border-[#0D2447] focus:outline-none"
              />
            </label>

            <label className="space-y-1 text-[13px]">
              <span className="font-medium text-[#161922] block">लेखक फ़ोटो URL (वैकल्पिक)</span>
              <input
                type="text"
                maxLength={500}
                value={editor.authorPhoto}
                onChange={(e) => setEditor({ ...editor, authorPhoto: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl focus:border-[#0D2447] focus:outline-none"
              />
            </label>

            <label className="space-y-1 text-[13px]">
              <span className="font-medium text-[#161922] block">अंक / खंड</span>
              <input
                type="text"
                maxLength={140}
                value={editor.volumeIssue}
                onChange={(e) => setEditor({ ...editor, volumeIssue: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl focus:border-[#0D2447] focus:outline-none"
              />
            </label>

            <label className="space-y-1 text-[13px]">
              <span className="font-medium text-[#161922] block">प्रकाशन तिथि</span>
              <input
                type="text"
                maxLength={60}
                value={editor.publishedDate}
                onChange={(e) => setEditor({ ...editor, publishedDate: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl focus:border-[#0D2447] focus:outline-none"
              />
            </label>

            <label className="space-y-1 text-[13px]">
              <span className="font-medium text-[#161922] block">पठन समय</span>
              <input
                type="text"
                maxLength={60}
                value={editor.readingTime}
                onChange={(e) => setEditor({ ...editor, readingTime: e.target.value })}
                placeholder="8 मिनट पाठ"
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl focus:border-[#0D2447] focus:outline-none"
              />
            </label>

            <label className="space-y-1 text-[13px]">
              <span className="font-medium text-[#161922] block">रचना प्रारूप</span>
              <select
                value={editor.contentType}
                onChange={(e) =>
                  setEditor({ ...editor, contentType: e.target.value as ArticleContentType })
                }
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl focus:border-[#0D2447] focus:outline-none"
              >
                <option value="prose">गद्य / शोध आलेख (Prose)</option>
                <option value="poetry">काव्य / कविता (Poetry)</option>
              </select>
            </label>

            <label className="space-y-1 text-[13px] md:col-span-2">
              <span className="font-medium text-[#161922] block">कवर चित्र URL</span>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  maxLength={500}
                  value={editor.coverImage}
                  onChange={(e) => setEditor({ ...editor, coverImage: e.target.value })}
                  className="flex-1 px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl focus:border-[#0D2447] focus:outline-none"
                />
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setEditor({ ...editor, coverImage: e.target.value });
                  }}
                  className="px-3 py-2 bg-[#F2F6FB] border border-[#DED9CB] rounded-xl text-[#0D2447]"
                >
                  <option value="">बना-बनाया चित्र चुनें</option>
                  {PRESET_COVERS.map((c) => (
                    <option key={c.url} value={c.url}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </label>

            <label className="space-y-1 text-[13px]">
              <span className="font-medium text-[#161922] block">स्थिति</span>
              <select
                value={editor.status}
                onChange={(e) =>
                  setEditor({ ...editor, status: e.target.value as ArticleStatus })
                }
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl focus:border-[#0D2447] focus:outline-none"
              >
                <option value="published">प्रकाशित (Live)</option>
                <option value="draft">ड्राफ़्ट (छिपा हुआ)</option>
              </select>
            </label>
          </div>

          <label className="space-y-1 text-[13px] block">
            <span className="font-medium text-[#161922] block">संक्षिप्त परिचय / सारांश (Excerpt)</span>
            <textarea
              rows={2}
              maxLength={600}
              value={editor.excerpt}
              onChange={(e) => setEditor({ ...editor, excerpt: e.target.value })}
              placeholder="कार्ड और सूची में दिखने वाला 2–3 पंक्तियों का सार..."
              className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl focus:border-[#0D2447] focus:outline-none"
            />
          </label>

          <label className="space-y-1 text-[13px] block">
            <span className="font-medium text-[#161922] block">बीज शब्द (अल्पविराम से अलग करें)</span>
            <input
              type="text"
              value={editor.keywordsText}
              onChange={(e) => setEditor({ ...editor, keywordsText: e.target.value })}
              placeholder="हिंदी साहित्य, संस्कृति, शिक्षा"
              className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl focus:border-[#0D2447] focus:outline-none"
            />
          </label>

          {/* Embedded PDF Section */}
          <div className="bg-[#F4F9F6] border border-[#185742]/30 border-t-4 border-t-[#185742] rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#185742] font-semibold text-[13.5px]">
                <FileText className="w-4 h-4" />
                <span>संलग्न PDF लिंक (आलेख में किताब की तरह पेज पलटने वाला प्रिव्यू दिखेगा)</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 text-[12px] font-medium px-3 py-1.5 rounded-lg bg-[#0D2447] hover:bg-[#7A1E24] text-white cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{localPdfFile ? 'दूसरी PDF चुनें' : 'कंप्यूटर से PDF टेस्ट करें'}</span>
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
                {(editor.pdfUrl.trim() || localPdfFile) && (
                  <button
                    type="button"
                    onClick={() => setShowPdfPreview((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium px-3 py-1.5 rounded-lg bg-[#185742] text-white cursor-pointer"
                  >
                    {showPdfPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showPdfPreview ? 'प्रिव्यू छुपाएँ' : 'बुक प्रिव्यू देखें'}</span>
                  </button>
                )}
              </div>
            </div>
            <input
              type="text"
              maxLength={500}
              value={editor.pdfUrl}
              onChange={(e) => setEditor({ ...editor, pdfUrl: e.target.value })}
              placeholder="Hostinger PDF URL (जैसे /pdfs/shodh-patra.pdf) या Google Drive शेयर लिंक"
              className="w-full px-3 py-2.5 text-[13.5px] bg-white border border-[#DED9CB] rounded-xl focus:border-[#185742] focus:outline-none"
            />
            <p className="text-[12px] text-[#464A56] leading-[1.6]">
              <strong>किताब (Flipbook) व्यू के लिए सुझाव:</strong> PDF को Hostinger के <code className="font-mono bg-white px-1.5 py-0.5 rounded-md border border-[#DED9CB]">public_html/pdfs/</code> फ़ोल्डर में अपलोड करके <code className="font-mono bg-white px-1.5 py-0.5 rounded-md border border-[#DED9CB]">/pdfs/file.pdf</code> लिखें — इससे पाठक असली किताब की तरह पन्ने पलटकर पढ़ सकेंगे। ऊपर “कंप्यूटर से PDF टेस्ट करें” से आप अभी भी फ़ाइल का लाइव बुक प्रिव्यू देख सकते हैं।
            </p>
            {showPdfPreview && (editor.pdfUrl.trim() || localPdfFile) && (
              <div className="pt-2">
                <PdfPreviewEmbed
                  url={editor.pdfUrl}
                  localFile={localPdfFile}
                  onClearLocalFile={() => setLocalPdfFile(null)}
                  title={editor.title || 'आलेख बुक प्रिव्यू'}
                  subtitle={editor.author ? `${editor.author} · लाइव बुक प्रिव्यू` : 'लाइव बुक प्रिव्यू'}
                  accentColor="emerald"
                />
              </div>
            )}
          </div>

          <label className="space-y-1 text-[13px] block">
            <span className="font-medium text-[#161922] block">
              मुख्य पाठ {editor.pdfUrl.trim() ? '(वैकल्पिक — PDF संलग्न है)' : '*'}{' '}
              <span className="font-normal text-[#5B5F6B]">
                (शीर्षक या नई कविता का नाम लिखने के लिए लाइन के शुरू में{' '}
                <code className="font-mono bg-[#F2F0E8] px-1.5 py-0.5 rounded-md">## </code> लगाएँ)
              </span>
            </span>
            <textarea
              required={!editor.pdfUrl.trim()}
              rows={10}
              maxLength={60000}
              value={editor.contentText}
              onChange={(e) => setEditor({ ...editor, contentText: e.target.value })}
              placeholder={
                editor.pdfUrl.trim()
                  ? 'यदि आप PDF के साथ सारांश या अतिरिक्त पाठ भी दिखाना चाहते हैं तो यहाँ लिखें (अन्यथा खाली छोड़ सकते हैं)...'
                  : editor.contentType === 'poetry'
                    ? '## 1. कविता का शीर्षक\nपहली पंक्ति...\nदूसरी पंक्ति...'
                    : '## सारांश\nअपना शोध सारांश लिखें...\n\n## प्रस्तावना\nमुख्य विषय यहाँ लिखें...'
              }
              className="w-full px-3.5 py-3 font-serif-body text-[15px] leading-[1.8] bg-[#FAF8F3] border border-[#DED9CB] rounded-xl focus:border-[#0D2447] focus:outline-none resize-y"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#DED9CB]">
            <label className="inline-flex items-center gap-2 text-[13.5px] text-[#0D2447] cursor-pointer">
              <input
                type="checkbox"
                checked={editor.featured}
                onChange={(e) => setEditor({ ...editor, featured: e.target.checked })}
                className="w-4 h-4 accent-[#185742]"
              />
              <span>मुख्य पृष्ठ पर प्रमुखता से दिखाएँ</span>
            </label>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setEditor(null)}
                className="px-4 py-2.5 text-[13px] border border-[#DED9CB] rounded-xl text-[#464A56] hover:bg-[#FAF8F3] cursor-pointer"
              >
                रद्द करें
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 text-[13.5px] font-semibold bg-[#0D2447] hover:bg-[#7A1E24] text-white rounded-xl transition-colors disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'सहेजा जा रहा है...' : 'रचना सहेजें'}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#DED9CB] rounded-2xl overflow-hidden divide-y divide-[#DED9CB]">
        {combinedList.map((item) => (
          <div
            key={item.slug}
            className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#FAF8F3] transition-colors"
          >
            <div className="flex items-start gap-4 min-w-0">
              <img
                src={item.coverImage}
                alt={item.title}
                className="w-16 h-14 object-cover border border-[#DED9CB] rounded-xl shrink-0 hidden sm:block"
              />
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
                  <span className="font-semibold text-[#185742]">{item.category}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-semibold ${
                      item.status === 'published' ? 'text-[#0D2447]' : 'text-[#7A1E24]'
                    }`}
                  >
                    {item.status === 'published' ? 'प्रकाशित' : 'ड्राफ़्ट'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#5B5F6B]">
                    {item.isFromFirestore ? 'लाइव डेटाबेस' : 'मूल वेबसाइट'}
                  </span>
                  {item.pdfUrl && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#7A1E24]">
                        <FileText className="w-3 h-3" />
                        PDF संलग्न
                      </span>
                    </>
                  )}
                </div>
                <p className="font-display text-[19px] text-[#0D2447] leading-snug break-words">
                  {item.title}
                </p>
                <p className="text-[12.5px] text-[#464A56]">
                  {item.author} · {item.publishedDate}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href={`#/article/${item.slug}`}
                className="inline-flex items-center gap-1 text-[12px] font-medium px-3 py-1.5 border border-[#DED9CB] rounded-lg text-[#0D2447] hover:bg-[#F2F6FB]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>देखें</span>
              </a>
              <button
                type="button"
                onClick={() => openEdit(item)}
                className="inline-flex items-center gap-1 text-[12px] font-medium px-3 py-1.5 rounded-lg bg-[#0D2447] hover:bg-[#14536E] text-white cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>संपादित</span>
              </button>
              <button
                type="button"
                onClick={() => handleToggleStatus(item)}
                className="inline-flex items-center gap-1 text-[12px] font-medium px-3 py-1.5 rounded-lg border border-[#185742]/40 text-[#185742] hover:bg-[#F2F8F5] cursor-pointer"
              >
                {item.status === 'published' ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>ड्राफ़्ट करें</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>प्रकाशित करें</span>
                  </>
                )}
              </button>
              {item.isFromFirestore && (
                confirmDeleteSlug === item.slug ? (
                  <button
                    type="button"
                    onClick={() => handleDelete(item.slug)}
                    className="inline-flex items-center gap-1 text-[12px] font-semibold px-3 py-1.5 rounded-lg bg-[#7A1E24] text-white cursor-pointer"
                  >
                    पुष्टि करें
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteSlug(item.slug)}
                    className="inline-flex items-center gap-1 text-[12px] font-medium px-2.5 py-1.5 rounded-lg border border-[#7A1E24]/35 text-[#7A1E24] hover:bg-[#FCF3F3] cursor-pointer"
                    aria-label="हटाएँ"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

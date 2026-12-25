import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  BookOpen,
  Download,
  ExternalLink,
  FileText,
  Maximize2,
  Minimize2,
  Upload,
  X,
} from 'lucide-react';
import { PdfFlipbookViewer } from './PdfFlipbookViewer';

interface NormalizedPdfUrls {
  embedUrl: string;
  openUrl: string;
  downloadUrl: string;
  isGoogleDrive: boolean;
}

export function normalizePdfUrl(rawUrl: string): NormalizedPdfUrls | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Reject unsafe protocols
  const isSafeAbsolute = /^https?:\/\//i.test(trimmed);
  const isSafeRelative = /^\/(?!\/)/.test(trimmed);
  if (!isSafeAbsolute && !isSafeRelative) return null;

  // Google Drive URL patterns
  const driveFileMatch =
    trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_\-]+)/i) ||
    trimmed.match(/drive\.google\.com\/open\?.*?id=([a-zA-Z0-9_\-]+)/i) ||
    trimmed.match(/drive\.google\.com\/uc\?.*?id=([a-zA-Z0-9_\-]+)/i);

  if (driveFileMatch?.[1]) {
    const fileId = driveFileMatch[1];
    return {
      embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      openUrl: `https://drive.google.com/file/d/${fileId}/view`,
      downloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
      isGoogleDrive: true,
    };
  }

  return {
    embedUrl: trimmed,
    openUrl: trimmed,
    downloadUrl: trimmed,
    isGoogleDrive: false,
  };
}

interface PdfPreviewEmbedProps {
  url?: string;
  localFile?: File | null;
  title: string;
  subtitle?: string;
  accentColor?: 'navy' | 'maroon' | 'emerald' | 'teal';
  defaultExpanded?: boolean;
  /** Optional callback to allow clearing an internally picked preview file */
  onClearLocalFile?: () => void;
}

export function PdfPreviewEmbed({
  url = '',
  localFile = null,
  title,
  subtitle,
  accentColor = 'maroon',
  defaultExpanded = false,
  onClearLocalFile,
}: PdfPreviewEmbedProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [fullscreen, setFullscreen] = useState(false);
  const [pickedFile, setPickedFile] = useState<File | null>(null);
  const [corsFallback, setCorsFallback] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeFile = pickedFile || localFile;
  const normalized = url.trim() ? normalizePdfUrl(url) : null;

  // Can render true interactive 3D Flipbook if a local File is present OR URL is non-Drive and didn't hit CORS
  const canTryFlipbook = Boolean(activeFile || (normalized && !normalized.isGoogleDrive && !corsFallback));
  const [viewMode, setViewMode] = useState<'book' | 'standard'>(canTryFlipbook ? 'book' : 'standard');

  // Reset fallback state when URL or file changes
  useEffect(() => {
    setCorsFallback(false);
    if (activeFile) {
      setViewMode('book');
    } else if (normalized && !normalized.isGoogleDrive) {
      setViewMode('book');
    } else {
      setViewMode('standard');
    }
  }, [url, activeFile, normalized?.isGoogleDrive]);

  // Prevent background scroll when fullscreen overlay is open
  useEffect(() => {
    if (!fullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [fullscreen]);

  const handleFilePick = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (selected.type !== 'application/pdf' && !selected.name.toLowerCase().endsWith('.pdf')) {
      return;
    }
    setPickedFile(selected);
    setViewMode('book');
    e.target.value = '';
  };

  if (!activeFile && !normalized) {
    return (
      <div className="rounded-2xl border border-[#DED9CB] border-t-4 border-t-[#7A1E24] bg-[#FCF5F5] p-6 text-center space-y-2">
        <p className="font-display text-[20px] text-[#7A1E24]">अमान्य PDF लिंक</p>
        <p className="text-[13.5px] text-[#464A56]">
          कृपया एक वैध https:// PDF लिंक, Hostinger `/pdfs/file.pdf` पथ अथवा Google Drive फ़ाइल शेयर लिंक उपयोग करें।
        </p>
      </div>
    );
  }

  const barColors = {
    navy: 'from-[#0A1D38] to-[#173866]',
    maroon: 'from-[#5A151B] to-[#7A1E24]',
    emerald: 'from-[#113E30] to-[#185742]',
    teal: 'from-[#0E3F54] to-[#14536E]',
  }[accentColor];

  const showBookFlipbook = viewMode === 'book' && canTryFlipbook;

  const wrapperClass = fullscreen
    ? 'fixed inset-0 z-50 bg-[#1B130E] flex flex-col overflow-hidden'
    : 'rounded-3xl border border-[#DED9CB] bg-[#FFFFFF] shadow-[0_14px_38px_rgba(13,36,71,0.12)] overflow-hidden';

  return (
    <div className={wrapperClass}>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={handleFilePick}
      />

      {/* Viewer Toolbar */}
      <div
        className={`bg-gradient-to-r ${barColors} text-white px-4 sm:px-5 py-3.5 border-b-2 border-[#C28E27] flex flex-col lg:flex-row lg:items-center justify-between gap-3 shrink-0`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-white/12 border border-[#F0D797]/40 flex items-center justify-center shrink-0">
            {showBookFlipbook ? (
              <BookOpen className="w-5 h-5 text-[#F0D797]" />
            ) : (
              <FileText className="w-5 h-5 text-[#F0D797]" />
            )}
          </div>
          <div className="min-w-0">
            <p className="font-display text-[17px] leading-snug text-white truncate">
              {activeFile ? activeFile.name : title}
            </p>
            <p className="text-[11.5px] text-[#F0D797] truncate">
              {activeFile
                ? 'स्थानीय PDF · असली किताब की तरह पन्ने पलटें (Flipbook)'
                : showBookFlipbook
                  ? `${subtitle || 'ई-पुस्तक व्यू'} · पेज पलटने वाला किताब मोड`
                  : subtitle || (normalized?.isGoogleDrive ? 'PDF किताब फ्रेम प्रिव्यू (Google Drive)' : 'एम्बेडेड PDF प्रिव्यू')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 print:hidden">
          {/* Book / Standard Toggle when Flipbook is possible */}
          {canTryFlipbook && normalized && (
            <div className="inline-flex items-center rounded-xl bg-black/25 p-0.5 border border-white/20">
              <button
                type="button"
                onClick={() => setViewMode('book')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11.5px] font-semibold transition-colors cursor-pointer ${
                  viewMode === 'book' ? 'bg-[#C28E27] text-white' : 'text-[#F5EFE2] hover:bg-white/10'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>किताब व्यू</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('standard')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11.5px] font-semibold transition-colors cursor-pointer ${
                  viewMode === 'standard' ? 'bg-[#C28E27] text-white' : 'text-[#F5EFE2] hover:bg-white/10'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>सामान्य PDF</span>
              </button>
            </div>
          )}

          {/* Quick local file picker for Drive/CORS preview testing */}
          {!activeFile && (normalized?.isGoogleDrive || corsFallback) && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#185742] hover:bg-[#1E6D53] text-white border border-[#F0D797]/40 px-3 py-1.5 text-[11.5px] font-semibold transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Flipbook में खोलें</span>
            </button>
          )}

          {pickedFile && (
            <button
              type="button"
              onClick={() => {
                setPickedFile(null);
                onClearLocalFile?.();
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/25 px-2.5 py-1.5 text-[11.5px] cursor-pointer"
              title="चयनित फ़ाइल हटाएँ"
            >
              <X className="w-3.5 h-3.5" />
              <span>हटाएँ</span>
            </button>
          )}

          {!showBookFlipbook && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/25 px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer"
            >
              {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              <span>{expanded ? 'सामान्य व्यू' : 'बड़ा व्यू'}</span>
            </button>
          )}

          {normalized && (
            <>
              <a
                href={normalized.openUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/25 px-3 py-1.5 text-[12px] font-medium transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">नई टैब में खोलें</span>
              </a>

              <a
                href={normalized.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#C28E27] hover:bg-[#A6781E] text-white px-3.5 py-1.5 text-[12px] font-semibold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>डाउनलोड</span>
              </a>
            </>
          )}

          {fullscreen && (
            <button
              type="button"
              onClick={() => setFullscreen(false)}
              className="inline-flex items-center gap-1 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/30 px-2.5 py-1.5 text-[12px] font-semibold cursor-pointer"
              aria-label="पूर्ण स्क्रीन बंद करें"
            >
              <X className="w-4 h-4" />
              <span>बंद करें</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area: Interactive 3D Book Flipbook OR Styled Book-Frame Standard PDF */}
      {showBookFlipbook ? (
        <PdfFlipbookViewer
          url={activeFile ? undefined : normalized?.embedUrl}
          file={activeFile}
          title={activeFile ? activeFile.name : title}
          fullscreen={fullscreen}
          onToggleFullscreen={() => setFullscreen((prev) => !prev)}
          onLoadError={() => {
            setCorsFallback(true);
            setViewMode('standard');
          }}
        />
      ) : (
        <>
          {/* Notice explaining how to unlock live page-curl for Drive/CORS PDFs */}
          {(normalized?.isGoogleDrive || corsFallback) && (
            <div className="bg-[#FCF8EE] border-b border-[#C28E27]/40 px-4 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#4A3B1E]">
              <span>
                <strong>किताब जैसा पेज-पलटने वाला (Flipbook) इफ़ेक्ट:</strong> Google Drive/बाहरी सर्वर के कारण यह अभी बुक-फ्रेम में दिख रहा है। Hostinger के <code className="font-mono bg-white px-1.5 py-0.5 rounded-md border border-[#DED9CB]">/pdfs/</code> फ़ोल्डर से अपलोड की गई PDF पर असली <strong>पेज पलटने वाला बुक व्यू</strong> अपने-आप चलता है।
              </span>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-lg bg-[#7A1E24] hover:bg-[#0D2447] text-white font-semibold px-3 py-1 text-[11.5px] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3 h-3" />
                <span>कंप्यूटर से PDF टेस्ट करें</span>
              </button>
            </div>
          )}

          {/* Styled Open-Book Frame around the embedded PDF iframe */}
          <div className="bg-[radial-gradient(ellipse_at_center,#4A372B_0%,#2A1F18_60%,#1B130E_100%)] p-3 sm:p-6">
            <div className="relative mx-auto max-w-[980px] rounded-2xl bg-[#EAE1CF] p-2 sm:p-3 shadow-[0_24px_55px_rgba(0,0,0,0.6),0_6px_16px_rgba(0,0,0,0.4)] border border-[#C28E27]/45">
              {/* Decorative stacked book page edges */}
              <div
                aria-hidden="true"
                className="pointer-events-none hidden sm:block absolute -left-[6px] top-3 bottom-3 w-[6px] rounded-l-md bg-[repeating-linear-gradient(to_right,#EFE8D8_0px,#EFE8D8_1px,#BFA985_1px,#BFA985_2px)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none hidden sm:block absolute -right-[6px] top-3 bottom-3 w-[6px] rounded-r-md bg-[repeating-linear-gradient(to_right,#BFA985_0px,#BFA985_1px,#EFE8D8_1px,#EFE8D8_2px)]"
              />
              <div className="rounded-xl overflow-hidden bg-white border border-[#D4C7AE]">
                <iframe
                  src={normalized?.embedUrl}
                  title={title}
                  className={`w-full border-0 bg-white transition-[height] duration-200 ${
                    expanded ? 'h-[82vh] min-h-[700px]' : 'h-[600px] sm:h-[680px]'
                  }`}
                  loading="lazy"
                  allow="autoplay"
                />
              </div>
            </div>
          </div>

          <div className="px-4 py-2.5 bg-[#FAF8F3] border-t border-[#DED9CB] flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#5B5F6B] print:hidden">
            <span>
              यदि ब्राउज़र में PDF प्रिव्यू न दिखे तो दाएँ ऊपर <strong>“नई टैब में खोलें”</strong> या <strong>“डाउनलोड”</strong> पर क्लिक करें।
            </span>
            <span className="font-mono text-[11px] text-[#185742]">Book Frame Reader</span>
          </div>
        </>
      )}
    </div>
  );
}

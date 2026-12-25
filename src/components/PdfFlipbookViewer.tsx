import { useCallback, useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { PageFlip } from 'page-flip';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

// Bundle the worker locally via Vite so Hostinger static builds work with zero external CDN dependencies
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

interface PdfFlipbookViewerProps {
  /** Direct same-origin or CORS-enabled PDF URL */
  url?: string;
  /** Optional local File object (e.g. from file picker or admin preview) */
  file?: File | null;
  title: string;
  /** Called if loading the remote URL fails (e.g. CORS block) */
  onLoadError?: (reason: 'cors' | 'invalid' | 'unknown') => void;
  /** Toggle fullscreen container class from parent or internal state */
  fullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

/** Play a soft synthesized paper-turn rustle using the Web Audio API (no external audio files needed) */
function playPageFlipSound() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const duration = 0.22;
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const progress = i / length;
      const envelope = Math.sin(progress * Math.PI) * (1 - progress * 0.45);
      data[i] = (Math.random() * 2 - 1) * envelope * 0.14;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(520, ctx.currentTime + duration);
    filter.Q.value = 0.9;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.35, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
    source.onended = () => {
      void ctx.close().catch(() => {});
    };
  } catch {
    // Ignore audio errors on restricted devices
  }
}

export function PdfFlipbookViewer({
  url,
  file,
  title,
  onLoadError,
  fullscreen = false,
  onToggleFullscreen,
}: PdfFlipbookViewerProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const bookContainerRef = useRef<HTMLDivElement | null>(null);
  const flipInstanceRef = useRef<PageFlip | null>(null);
  const onLoadErrorRef = useRef(onLoadError);
  onLoadErrorRef.current = onLoadError;

  const [pages, setPages] = useState<string[]>([]);
  const [pageRatio, setPageRatio] = useState<number>(0.707); // A4 default width / height
  const [totalPages, setTotalPages] = useState<number>(0);
  const [renderedCount, setRenderedCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('landscape');
  const [zoom, setZoom] = useState<number>(1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [singlePageMode, setSinglePageMode] = useState<boolean>(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  // 1) Load & render PDF pages to crisp JPEG data URLs
  useEffect(() => {
    let cancelled = false;
    let loadingTask: pdfjsLib.PDFDocumentLoadingTask | null = null;
    let pdfDoc: pdfjsLib.PDFDocumentProxy | null = null;

    setPages([]);
    setTotalPages(0);
    setRenderedCount(0);
    setCurrentPage(0);
    setZoom(1);
    setErrorText(null);
    setIsLoading(true);

    async function loadPdf() {
      try {
        if (file) {
          const buffer = await file.arrayBuffer();
          if (cancelled) return;
          loadingTask = pdfjsLib.getDocument({ data: buffer });
        } else if (url) {
          loadingTask = pdfjsLib.getDocument({
            url,
            withCredentials: false,
          });
        } else {
          setIsLoading(false);
          return;
        }

        pdfDoc = await loadingTask.promise;
        if (cancelled) {
          void pdfDoc.cleanup();
          return;
        }

        const count = pdfDoc.numPages;
        setTotalPages(count);

        // Determine page aspect ratio from page 1
        const firstPage = await pdfDoc.getPage(1);
        const baseViewport = firstPage.getViewport({ scale: 1 });
        const ratio = baseViewport.width / baseViewport.height;
        if (!cancelled && Number.isFinite(ratio) && ratio > 0.3 && ratio < 2.5) {
          setPageRatio(ratio);
        }

        // Render every page cleanly so Devanagari text looks razor sharp while keeping flips silky at 60fps
        // Slightly lower max width for very large PDFs (40+ pages) to stay memory-friendly on mobile
        const targetWidth = count > 40 ? 780 : count > 24 ? 900 : 1020;
        const quality = count > 36 ? 0.8 : 0.86;
        const images: string[] = [];

        for (let pageNum = 1; pageNum <= count; pageNum++) {
          if (cancelled) break;
          const page = pageNum === 1 ? firstPage : await pdfDoc.getPage(pageNum);
          const unscaled = page.getViewport({ scale: 1 });
          const scale = Math.min(2.2, Math.max(0.8, targetWidth / unscaled.width));
          const viewport = page.getViewport({ scale });

          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);

          // Crisp white paper background for transparent PDF pages
          const ctx = canvas.getContext('2d', { alpha: false });
          if (ctx) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }

          await page.render({ canvas, viewport }).promise;
          page.cleanup();
          if (cancelled) break;

          images.push(canvas.toDataURL('image/jpeg', quality));
          setRenderedCount(pageNum);
        }

        if (!cancelled) {
          setPages(images);
          setIsLoading(false);
        }
      } catch (err) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : String(err);
        const lower = msg.toLowerCase();
        const isCorsOrFetch =
          lower.includes('failed to fetch') ||
          lower.includes('cors') ||
          lower.includes('networkerror') ||
          lower.includes('unexpected server response') ||
          lower.includes('missing pdf');

        if (isCorsOrFetch) {
          setErrorText('यह PDF बाहरी सर्वर प्रतिबंध (CORS) के कारण सीधे Flipbook में लोड नहीं हो सकी।');
          onLoadErrorRef.current?.('cors');
        } else if (lower.includes('invalid pdf')) {
          setErrorText('अमान्य या क्षतिग्रस्त PDF फ़ाइल।');
          onLoadErrorRef.current?.('invalid');
        } else {
          setErrorText('PDF को किताब व्यू में लोड करने में समस्या आई।');
          onLoadErrorRef.current?.('unknown');
        }
        setIsLoading(false);
      }
    }

    void loadPdf();

    return () => {
      cancelled = true;
      if (loadingTask) {
        void loadingTask.destroy().catch(() => {});
      }
      if (pdfDoc) {
        void pdfDoc.cleanup();
      }
    };
  }, [url, file]);

  // 2) Initialize & mount PageFlip instance when pages are ready or layout mode changes
  useEffect(() => {
    const container = bookContainerRef.current;
    if (!container || pages.length === 0) return;

    // Clean up any previous flipbook instance cleanly
    if (flipInstanceRef.current) {
      try {
        flipInstanceRef.current.destroy();
      } catch {
        // ignore
      }
      flipInstanceRef.current = null;
    }

    // Create a fresh inner host div because PageFlip.destroy() removes its block element
    container.innerHTML = '';
    const host = document.createElement('div');
    host.className = 'mx-auto';
    container.appendChild(host);

    const isNarrow = window.innerWidth < 768;
    const useSingle = singlePageMode || isNarrow;

    // Compute balanced single-page dimensions for crisp book proportions
    const maxStageWidth = Math.max(260, (stageRef.current?.clientWidth || 880) - (fullscreen ? 140 : 112));
    const maxBookHeight = fullscreen ? Math.min(760, window.innerHeight - 210) : Math.min(620, Math.max(420, window.innerHeight * 0.68));

    const maxSingleWidth = useSingle ? Math.min(540, maxStageWidth) : Math.min(480, maxStageWidth / 2);
    let pageHeight = maxSingleWidth / pageRatio;
    let pageWidth = maxSingleWidth;

    if (pageHeight > maxBookHeight) {
      pageHeight = maxBookHeight;
      pageWidth = pageHeight * pageRatio;
    }

    pageWidth = Math.max(220, Math.round(pageWidth));
    pageHeight = Math.max(300, Math.round(pageHeight));

    const pageFlip = new PageFlip(host, {
      width: pageWidth,
      height: pageHeight,
      size: 'fixed',
      minWidth: 200,
      maxWidth: 640,
      minHeight: 280,
      maxHeight: 820,
      drawShadow: true,
      maxShadowOpacity: 0.48,
      showCover: true,
      flippingTime: 780,
      usePortrait: true,
      mobileScrollSupport: true,
      swipeDistance: 24,
      showPageCorners: true,
      useMouseEvents: true,
      disableFlipByClick: false,
      startPage: Math.min(currentPage, pages.length - 1),
    });

    pageFlip.on('flip', (e) => {
      const nextIndex = typeof e.data === 'number' ? e.data : 0;
      setCurrentPage(nextIndex);
      if (soundEnabledRef.current) {
        playPageFlipSound();
      }
    });

    pageFlip.on('changeOrientation', (e) => {
      if (e.data === 'portrait' || e.data === 'landscape') {
        setOrientation(e.data);
      }
    });

    pageFlip.on('init', (e) => {
      if (e.data && typeof e.data === 'object' && 'mode' in e.data) {
        // page-flip passes object on init
      } else {
        setOrientation(pageFlip.getOrientation());
      }
      setOrientation(pageFlip.getOrientation());
    });

    pageFlip.loadFromImages(pages);
    flipInstanceRef.current = pageFlip;

    return () => {
      try {
        pageFlip.destroy();
      } catch {
        // ignore
      }
      if (flipInstanceRef.current === pageFlip) {
        flipInstanceRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pages, pageRatio, singlePageMode, fullscreen]);

  const handlePrev = useCallback(() => {
    flipInstanceRef.current?.flipPrev('top');
  }, []);

  const handleNext = useCallback(() => {
    flipInstanceRef.current?.flipNext('top');
  }, []);

  const handleJump = useCallback(
    (pageIndex: number) => {
      const clamped = Math.max(0, Math.min(pages.length - 1, pageIndex));
      flipInstanceRef.current?.flip(clamped, 'top');
    },
    [pages.length]
  );

  // Keyboard navigation (Left/Right arrow keys)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!flipInstanceRef.current) return;
      if (!fullscreen && !stageRef.current?.matches(':hover') && !stageRef.current?.contains(document.activeElement)) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'Escape' && fullscreen && onToggleFullscreen) {
        onToggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fullscreen, handleNext, handlePrev, onToggleFullscreen]);

  const displayPageLabel = (() => {
    if (pages.length === 0) return '0 / 0';
    if (orientation === 'portrait' || singlePageMode || currentPage === 0 || currentPage >= pages.length - 1) {
      return `${currentPage + 1} / ${pages.length}`;
    }
    const right = Math.min(pages.length, currentPage + 2);
    return `${currentPage + 1}–${right} / ${pages.length}`;
  })();

  const progressPct = totalPages > 0 ? Math.round((renderedCount / totalPages) * 100) : 0;

  if (errorText) {
    return (
      <div className="p-8 text-center text-[#F5EFE2] space-y-2">
        <p className="font-display text-[20px] text-[#F0D797]">किताब व्यू उपलब्ध नहीं</p>
        <p className="text-[13.5px] text-[#D8CFC3]">{errorText}</p>
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      tabIndex={0}
      aria-label={`${title} — इंटरैक्टिव बुक फ्लिपबुक`}
      className="relative flex flex-col focus:outline-none select-none"
    >
      {/* Warm Walnut Reading Desk Stage */}
      <div
        className={`relative w-full overflow-auto flex items-center justify-center bg-[radial-gradient(ellipse_at_center,#4A372B_0%,#2A1F18_58%,#1B130E_100%)] ${
          fullscreen ? 'flex-1 min-h-[60vh] px-4 sm:px-14 py-8' : 'min-h-[470px] sm:min-h-[560px] px-3 sm:px-12 py-8 sm:py-10'
        }`}
      >
        {/* Subtle Desk Texture Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(240,215,151,0.12),transparent_62%)]"
        />

        {isLoading ? (
          <div className="relative z-10 flex flex-col items-center justify-center gap-4 text-center py-12 px-6 max-w-md">
            <div className="w-16 h-16 rounded-2xl bg-[#3A2A20] border border-[#C28E27]/50 flex items-center justify-center shadow-xl">
              <Loader2 className="w-8 h-8 text-[#F0D797] animate-spin" />
            </div>
            <div className="space-y-1.5">
              <p className="font-display text-[22px] text-[#FAF3E2]">
                किताब के पन्ने तैयार हो रहे हैं...
              </p>
              <p className="text-[13px] text-[#E6CF98]">
                {totalPages > 0
                  ? `पृष्ठ ${renderedCount} / ${totalPages} (${progressPct}%)`
                  : 'PDF दस्तावेज़ पढ़ा जा रहा है...'}
              </p>
            </div>
            <div className="w-64 h-2 rounded-full bg-white/15 overflow-hidden border border-[#C28E27]/30">
              <div
                className="h-full bg-gradient-to-r from-[#C28E27] via-[#F0D797] to-[#C28E27] transition-all duration-200 rounded-full"
                style={{ width: `${totalPages > 0 ? progressPct : 18}%` }}
              />
            </div>
          </div>
        ) : (
          <>
            {/* Floating Left Page Flip Button */}
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentPage <= 0}
              aria-label="पिछला पृष्ठ पलटें"
              className="hidden sm:flex absolute left-3 lg:left-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[#1F1712]/85 hover:bg-[#C28E27] text-[#F0D797] hover:text-white border border-[#C28E27]/60 shadow-lg items-center justify-center transition-all disabled:opacity-30 disabled:hover:bg-[#1F1712]/85 disabled:hover:text-[#F0D797] cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Open Book Container with Realistic Stacked Edges & Spine Shadow */}
            <div
              className="relative z-10 transition-transform duration-200 origin-center"
              style={{
                transform: `scale(${zoom})`,
              }}
            >
              <div className="relative rounded-md shadow-[0_28px_60px_rgba(0,0,0,0.68),0_8px_18px_rgba(0,0,0,0.45)]">
                {/* Stacked paper thickness effect on left/right edges when open */}
                {orientation === 'landscape' && !singlePageMode && currentPage > 0 && currentPage < pages.length - 1 && (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none hidden md:block absolute -left-[7px] top-[5px] bottom-[5px] w-[7px] rounded-l-sm bg-[repeating-linear-gradient(to_right,#E7DEC8_0px,#E7DEC8_1px,#BFAF92_1px,#BFAF92_2px)] shadow-md"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none hidden md:block absolute -right-[7px] top-[5px] bottom-[5px] w-[7px] rounded-r-sm bg-[repeating-linear-gradient(to_right,#BFAF92_0px,#BFAF92_1px,#E7DEC8_1px,#E7DEC8_2px)] shadow-md"
                    />
                  </>
                )}

                {/* Actual PageFlip Interactive Host */}
                <div ref={bookContainerRef} className="relative" />

                {/* Subtle central spine gutter crease for 2-page spread */}
                {orientation === 'landscape' && !singlePageMode && currentPage > 0 && currentPage < pages.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-10 bg-gradient-to-r from-transparent via-black/20 to-transparent z-10"
                  />
                )}
              </div>
            </div>

            {/* Floating Right Page Flip Button */}
            <button
              type="button"
              onClick={handleNext}
              disabled={currentPage >= pages.length - 1}
              aria-label="अगला पृष्ठ पलटें"
              className="hidden sm:flex absolute right-3 lg:right-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[#1F1712]/85 hover:bg-[#C28E27] text-[#F0D797] hover:text-white border border-[#C28E27]/60 shadow-lg items-center justify-center transition-all disabled:opacity-30 disabled:hover:bg-[#1F1712]/85 disabled:hover:text-[#F0D797] cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}
      </div>

      {/* Interactive Book Control Bar */}
      {!isLoading && pages.length > 0 && (
        <div className="bg-[#1E1612] border-t border-[#C28E27]/40 text-[#F5EFE2] px-4 sm:px-5 py-3 flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Left: Prev / Page Counter / Next */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentPage <= 0}
              className="inline-flex items-center gap-1 rounded-xl bg-white/10 hover:bg-[#C28E27] text-white text-[12px] font-medium px-3 py-1.5 transition-colors disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">पिछला</span>
            </button>

            <span className="min-w-[92px] text-center rounded-xl bg-white/10 border border-[#C28E27]/40 px-3 py-1.5 text-[12px] font-semibold text-[#F0D797] tabular-nums">
              पृष्ठ {displayPageLabel}
            </span>

            <button
              type="button"
              onClick={handleNext}
              disabled={currentPage >= pages.length - 1}
              className="inline-flex items-center gap-1 rounded-xl bg-white/10 hover:bg-[#C28E27] text-white text-[12px] font-medium px-3 py-1.5 transition-colors disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <span className="hidden sm:inline">अगला</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Center: Interactive Page Scrubber */}
          <div className="flex items-center gap-3 w-full md:w-auto md:flex-1 max-w-xs">
            <span className="text-[11px] text-[#C8B9A6] tabular-nums">1</span>
            <input
              type="range"
              min={0}
              max={Math.max(0, pages.length - 1)}
              value={currentPage}
              onChange={(e) => handleJump(Number(e.target.value))}
              aria-label="पृष्ठ पर सीधे जाएँ"
              className="flex-1 accent-[#C28E27] h-1.5 rounded-full cursor-pointer"
            />
            <span className="text-[11px] text-[#C8B9A6] tabular-nums">{pages.length}</span>
          </div>

          {/* Right: Spread Mode, Zoom, Sound, Fullscreen */}
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={() => setSinglePageMode((prev) => !prev)}
              title={singlePageMode ? 'दो पृष्ठ (किताब) मोड' : 'एक पृष्ठ मोड'}
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[#F5EFE2] text-[11.5px] font-medium px-2.5 py-1.5 transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#F0D797]" />
              <span>{singlePageMode ? '2 पेज' : '1 पेज'}</span>
            </button>

            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))))}
              aria-label="ज़ूम आउट"
              title="ज़ूम आउट"
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[#F5EFE2] transition-colors cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-[11.5px] font-mono text-[#E6CF98] min-w-[40px] text-center tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.65, Number((z + 0.15).toFixed(2))))}
              aria-label="ज़ूम इन"
              title="ज़ूम इन"
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[#F5EFE2] transition-colors cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              aria-label={soundEnabled ? 'पेज पलटने की आवाज़ बंद करें' : 'पेज पलटने की आवाज़ चालू करें'}
              title={soundEnabled ? 'आवाज़ चालू है' : 'आवाज़ बंद है'}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                soundEnabled ? 'bg-[#C28E27]/25 text-[#F0D797] hover:bg-[#C28E27]/40' : 'bg-white/10 text-[#9B8F82] hover:bg-white/20'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {onToggleFullscreen && (
              <button
                type="button"
                onClick={onToggleFullscreen}
                aria-label={fullscreen ? 'पूर्ण स्क्रीन से बाहर निकलें' : 'पूर्ण स्क्रीन किताब व्यू'}
                title={fullscreen ? 'सामान्य व्यू' : 'पूर्ण स्क्रीन व्यू'}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-[#C28E27] text-[#F5EFE2] transition-colors cursor-pointer"
              >
                {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Helpful Micro-Hint */}
      {!isLoading && pages.length > 0 && (
        <div className="bg-[#FAF8F3] border-t border-[#DED9CB] px-4 py-2 text-center text-[11.5px] text-[#5B5F6B]">
          💡 पृष्ठ का कोना पकड़कर खींचें, क्लिक करें, या कीबोर्ड के <strong>← / →</strong> तीर बटन से असली किताब की तरह पन्ने पलटें।
        </div>
      )}
    </div>
  );
}

export type BannerVariant = 'navy' | 'crimson' | 'emerald' | 'teal' | 'amber' | 'plum';

interface PageBannerProps {
  kicker: string;
  title: string;
  subtitle: string;
  variant?: BannerVariant;
  breadcrumbs?: { label: string; href?: string }[];
}

const VARIANT_STYLES: Record<BannerVariant, { bg: string; accent: string; glow: string }> = {
  navy: {
    bg: 'from-[#0A1D38] via-[#0F2C56] to-[#14536E]',
    accent: 'border-[#C28E27]',
    glow: 'bg-[radial-gradient(circle_at_85%_20%,rgba(240,215,151,0.18),transparent_55%)]',
  },
  crimson: {
    bg: 'from-[#5A151B] via-[#7A1E24] to-[#0D2447]',
    accent: 'border-[#E6C26D]',
    glow: 'bg-[radial-gradient(circle_at_82%_25%,rgba(240,215,151,0.20),transparent_55%)]',
  },
  emerald: {
    bg: 'from-[#113E30] via-[#185742] to-[#14536E]',
    accent: 'border-[#E6C26D]',
    glow: 'bg-[radial-gradient(circle_at_85%_20%,rgba(240,215,151,0.18),transparent_55%)]',
  },
  teal: {
    bg: 'from-[#0E3F54] via-[#14536E] to-[#0D2447]',
    accent: 'border-[#C28E27]',
    glow: 'bg-[radial-gradient(circle_at_85%_25%,rgba(240,215,151,0.20),transparent_55%)]',
  },
  amber: {
    bg: 'from-[#63191F] via-[#842525] to-[#7A5615]',
    accent: 'border-[#F0D797]',
    glow: 'bg-[radial-gradient(circle_at_80%_20%,rgba(255,232,175,0.22),transparent_52%)]',
  },
  plum: {
    bg: 'from-[#3B1B40] via-[#4D2552] to-[#0D2447]',
    accent: 'border-[#C28E27]',
    glow: 'bg-[radial-gradient(circle_at_85%_20%,rgba(240,215,151,0.18),transparent_55%)]',
  },
};

export function PageBanner({
  kicker,
  title,
  subtitle,
  variant = 'navy',
  breadcrumbs,
}: PageBannerProps) {
  const styles = VARIANT_STYLES[variant];

  return (
    <section
      className={`relative bg-gradient-to-br ${styles.bg} text-white border-b-4 ${styles.accent} overflow-hidden`}
    >
      <div className={`absolute inset-0 pointer-events-none ${styles.glow}`} />
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-4 relative z-10">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav
            aria-label="ब्रेडक्रम्ब"
            className="flex flex-wrap items-center gap-2 text-[12px] text-[#E2E8F0]"
          >
            {breadcrumbs.map((crumb, idx) => (
              <span key={crumb.label} className="inline-flex items-center gap-2">
                {idx > 0 && (
                  <span aria-hidden="true" className="text-[#F0D797]/60">
                    /
                  </span>
                )}
                {crumb.href ? (
                  <a href={crumb.href} className="hover:text-[#F0D797] transition-colors">
                    {crumb.label}
                  </a>
                ) : (
                  <span className="text-[#F0D797] font-medium">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}

        <p className="text-[12.5px] font-medium text-[#F0D797] tracking-wide">
          {kicker}
        </p>
        <h1 className="font-display text-[clamp(2rem,4vw,3.15rem)] leading-[1.2] text-white max-w-[26ch]">
          {title}
        </h1>
        <p className="font-serif-body text-[15px] sm:text-[16.5px] leading-[1.78] text-[#EAF0F6] max-w-[66ch]">
          {subtitle}
        </p>
      </div>
    </section>
  );
}

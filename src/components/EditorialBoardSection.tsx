import { useEffect, useState } from 'react';
import { ArrowRight, Check, Copy, Mail, Phone, X } from 'lucide-react';
import { useCms } from '../contexts/CmsContext';
import type { EditorialMember } from '../data/journalData';

type BoardFilter = 'सभी' | EditorialMember['roleGroup'];

const BOARD_FILTERS: BoardFilter[] = [
  'सभी',
  'संपादन',
  'परामर्श मंडल',
  'समीक्षा एवं भाषा',
  'तकनीकी प्रबंधन',
];

interface RolePalette {
  banner: string;
  ring: string;
  cardBg: string;
  cardBorder: string;
  cardHoverShadow: string;
  roleText: string;
  actionBg: string;
  actionHover: string;
  actionOutline: string;
  bandBg: string;
  bandBorder: string;
  headingColor: string;
  englishColor: string;
  divider: string;
  tabActive: string;
  noteBg: string;
}

function getRolePalette(
  roleGroup: EditorialMember['roleGroup'],
  index = 0
): RolePalette {
  switch (roleGroup) {
    case 'परामर्श मंडल': {
      const variants = [
        'from-[#691620] via-[#8F202D] to-[#C25A34]',
        'from-[#521536] via-[#7A1E3E] to-[#A63A50]',
        'from-[#6B2714] via-[#9C3B1E] to-[#C97B2A]',
      ];
      return {
        banner: variants[index % variants.length],
        ring: 'from-[#F6D67A] via-[#D9822B] to-[#8F1D2C]',
        cardBg: 'bg-gradient-to-b from-[#FFFFFF] via-[#FFF9F8] to-[#FCEFED]',
        cardBorder: 'border-[#E6C6C3] hover:border-[#C28E27]',
        cardHoverShadow: 'hover:shadow-[0_18px_38px_rgba(122,30,36,0.18)]',
        roleText: 'text-[#8C1D28]',
        actionBg: 'bg-[#7A1E24]',
        actionHover: 'hover:bg-[#5A151B]',
        actionOutline: 'border-[#7A1E24]/30 text-[#7A1E24] hover:bg-[#7A1E24] hover:text-white',
        bandBg: 'bg-gradient-to-br from-[#FFF4F2] via-[#FCF0F1] to-[#FDF6EC]',
        bandBorder: 'border-[#E9C9C6]',
        headingColor: 'text-[#6E1820]',
        englishColor: 'text-[#A04A2B]',
        divider: 'bg-gradient-to-r from-transparent via-[#C28E27]/65 to-transparent',
        tabActive: 'bg-gradient-to-r from-[#6E1820] to-[#A13038] text-white shadow-[0_6px_16px_rgba(122,30,36,0.28)]',
        noteBg: 'bg-[#FDF4F3] border-[#E8C9C6]',
      };
    }

    case 'समीक्षा एवं भाषा': {
      const variants = [
        'from-[#0D4A38] via-[#156950] to-[#288F6B]',
        'from-[#124536] via-[#1B6A58] to-[#1D7A7E]',
        'from-[#1B4D2E] via-[#266E43] to-[#4A8F3D]',
      ];
      return {
        banner: variants[index % variants.length],
        ring: 'from-[#F6DC8A] via-[#3AA17A] to-[#0D4A38]',
        cardBg: 'bg-gradient-to-b from-[#FFFFFF] via-[#F7FCF9] to-[#E8F6EF]',
        cardBorder: 'border-[#B9DDCD] hover:border-[#C28E27]',
        cardHoverShadow: 'hover:shadow-[0_18px_38px_rgba(21,105,80,0.18)]',
        roleText: 'text-[#115941]',
        actionBg: 'bg-[#155E46]',
        actionHover: 'hover:bg-[#0D3F2E]',
        actionOutline: 'border-[#155E46]/30 text-[#155E46] hover:bg-[#155E46] hover:text-white',
        bandBg: 'bg-gradient-to-br from-[#F0FAF5] via-[#ECF7F2] to-[#F5F9EE]',
        bandBorder: 'border-[#BFDFD0]',
        headingColor: 'text-[#0E4A36]',
        englishColor: 'text-[#237558]',
        divider: 'bg-gradient-to-r from-transparent via-[#1B7A58]/55 to-transparent',
        tabActive: 'bg-gradient-to-r from-[#0E4A36] to-[#1F7C5D] text-white shadow-[0_6px_16px_rgba(21,94,70,0.28)]',
        noteBg: 'bg-[#EFF9F4] border-[#BFE0D0]',
      };
    }

    case 'तकनीकी प्रबंधन': {
      const variants = [
        'from-[#0C3F59] via-[#145C7A] to-[#1F819E]',
        'from-[#352054] via-[#4F2D75] to-[#744399]',
      ];
      return {
        banner: variants[index % variants.length],
        ring: 'from-[#F3D37A] via-[#2B95B3] to-[#4A2B72]',
        cardBg: 'bg-gradient-to-b from-[#FFFFFF] via-[#F6FAFC] to-[#E8F3F8]',
        cardBorder: 'border-[#B9D6E4] hover:border-[#C28E27]',
        cardHoverShadow: 'hover:shadow-[0_18px_38px_rgba(20,92,122,0.18)]',
        roleText: 'text-[#11516C]',
        actionBg: 'bg-[#14536E]',
        actionHover: 'hover:bg-[#0C3649]',
        actionOutline: 'border-[#14536E]/30 text-[#14536E] hover:bg-[#14536E] hover:text-white',
        bandBg: 'bg-gradient-to-br from-[#EFF7FB] via-[#F1F2FA] to-[#F7F1FA]',
        bandBorder: 'border-[#C4D6E6]',
        headingColor: 'text-[#0E3F54]',
        englishColor: 'text-[#553278]',
        divider: 'bg-gradient-to-r from-transparent via-[#1C7494]/55 to-transparent',
        tabActive: 'bg-gradient-to-r from-[#0E3F54] to-[#4F2D75] text-white shadow-[0_6px_16px_rgba(20,83,110,0.28)]',
        noteBg: 'bg-[#EEF6FA] border-[#BDD7E5]',
      };
    }

    case 'संपादन':
    default: {
      const variants = [
        'from-[#0A1E40] via-[#163670] to-[#23549C]',
        'from-[#1E2460] via-[#2D3887] to-[#4A499E]',
      ];
      return {
        banner: variants[index % variants.length],
        ring: 'from-[#FCE394] via-[#D4A130] to-[#1D4ED8]',
        cardBg: 'bg-gradient-to-b from-[#FFFFFF] via-[#F7F9FE] to-[#EAF0FB]',
        cardBorder: 'border-[#C0CEE8] hover:border-[#C28E27]',
        cardHoverShadow: 'hover:shadow-[0_18px_38px_rgba(13,36,71,0.18)]',
        roleText: 'text-[#143773]',
        actionBg: 'bg-[#0D2447]',
        actionHover: 'hover:bg-[#1B3F7A]',
        actionOutline: 'border-[#0D2447]/30 text-[#0D2447] hover:bg-[#0D2447] hover:text-white',
        bandBg: 'bg-gradient-to-br from-[#EEF3FC] via-[#F2F5FC] to-[#FBF6E9]',
        bandBorder: 'border-[#C5D2E8]',
        headingColor: 'text-[#0D2447]',
        englishColor: 'text-[#21519A]',
        divider: 'bg-gradient-to-r from-transparent via-[#C28E27]/70 to-transparent',
        tabActive: 'bg-gradient-to-r from-[#0A1E40] to-[#1F4A92] text-white shadow-[0_6px_16px_rgba(13,36,71,0.28)]',
        noteBg: 'bg-[#EEF3FB] border-[#C1CFE6]',
      };
    }
  }
}

function getAllTabActiveClass(): string {
  return 'bg-gradient-to-r from-[#0D2447] via-[#7A1E24] to-[#C28E27] text-white shadow-[0_6px_16px_rgba(13,36,71,0.24)]';
}

function MemberPortrait({
  member,
  sizeClass = 'w-28 h-28',
  ringGradient = 'from-[#F7DA82] via-[#C28E27] to-[#7A1E24]',
}: {
  member: EditorialMember;
  sizeClass?: string;
  ringGradient?: string;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`rounded-full p-[4px] bg-gradient-to-br ${ringGradient} shadow-[0_12px_28px_rgba(13,36,71,0.24)] shrink-0 ${sizeClass}`}
    >
      <div className="w-full h-full rounded-full overflow-hidden bg-white p-[3px]">
        <div className="w-full h-full rounded-full overflow-hidden bg-[#0D2447] flex items-center justify-center">
          {member.photo && !imgError ? (
            <img
              src={member.photo}
              alt={member.name}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={`w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105 ${
                member.photoScale ? 'scale-[1.12] group-hover:scale-[1.16]' : ''
              }`}
            />
          ) : (
            <span className="font-display text-[28px] text-[#F0D797]">
              {member.name.slice(0, 1)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/** Subtle decorative geometric motif rendered over colored card banners */
function BannerMotif() {
  return (
    <svg
      aria-hidden="true"
      className="absolute inset-0 w-full h-full opacity-[0.14] pointer-events-none"
      viewBox="0 0 360 110"
      preserveAspectRatio="none"
    >
      <path d="M0 90 Q90 35 180 75 T360 55 L360 110 L0 110 Z" fill="#FFFFFF" />
      <path
        d="M-20 40 Q90 95 200 30 T400 70"
        fill="none"
        stroke="#F6DC8A"
        strokeWidth="1.5"
      />
      <circle cx="48" cy="24" r="18" fill="none" stroke="#FFFFFF" strokeWidth="1" />
      <circle cx="312" cy="28" r="24" fill="none" stroke="#F6DC8A" strokeWidth="1" />
    </svg>
  );
}

function MemberCard({
  member,
  index,
  onSelect,
}: {
  member: EditorialMember;
  index: number;
  onSelect: (m: EditorialMember) => void;
}) {
  const palette = getRolePalette(member.roleGroup, index);

  return (
    <article
      onClick={() => onSelect(member)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(member);
        }
      }}
      role="button"
      tabIndex={0}
      className={`group rounded-3xl ${palette.cardBg} border ${palette.cardBorder} ${palette.cardHoverShadow} transition-all duration-200 hover:-translate-y-1.5 flex flex-col cursor-pointer overflow-hidden text-center shadow-[0_6px_18px_rgba(13,36,71,0.06)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C28E27]`}
    >
      {/* Rich Jewel-Tone Gradient Header Banner with Subtle Geometric Motif */}
      <div
        className={`h-[104px] bg-gradient-to-br ${palette.banner} border-b-[3px] border-[#D9A73A] relative overflow-hidden`}
      >
        <BannerMotif />
      </div>

      <div className="px-6 pb-6 -mt-[64px] flex flex-col items-center flex-1 justify-between gap-4 relative z-10">
        <div className="flex flex-col items-center space-y-2.5 w-full">
          <div className="transition-transform duration-200 group-hover:scale-[1.04]">
            <MemberPortrait
              member={member}
              sizeClass="w-32 h-32"
              ringGradient={palette.ring}
            />
          </div>

          <p className={`text-[12px] font-semibold tracking-wide ${palette.roleText} pt-1`}>
            {member.role}
          </p>

          <h3 className="font-display text-[23px] leading-[1.24] text-[#0D2447] group-hover:text-[#7A1E24] transition-colors">
            {member.name}
          </h3>

          <div className={`w-14 h-[2px] ${palette.divider}`} />

          <p className="text-[14px] font-semibold text-[#1E2230]">
            {member.designation}
          </p>

          <p className="text-[13px] leading-[1.6] text-[#4A4F5D] max-w-[30ch]">
            {member.institution}
          </p>

          {member.note && (
            <p className="font-serif-body italic text-[13px] leading-[1.65] text-[#555B6A] max-w-[32ch] pt-1">
              “{member.note}”
            </p>
          )}
        </div>

        <div
          className="w-full pt-4 border-t border-[#0D2447]/10 flex flex-wrap items-center justify-center gap-2 text-[12.5px]"
          onClick={(e) => e.stopPropagation()}
        >
          {member.phone && (
            <a
              href={`tel:${member.phone.replace(/\s+/g, '')}`}
              className={`inline-flex items-center gap-1.5 rounded-xl ${palette.actionBg} ${palette.actionHover} text-white px-3 py-1.5 font-mono tabular-nums transition-colors`}
            >
              <Phone className="w-3.5 h-3.5 text-[#F6DC8A]" />
              <span>{member.phone}</span>
            </a>
          )}
          {member.email && (
            <a
              href={`mailto:${member.email}`}
              className={`inline-flex items-center gap-1.5 rounded-xl border ${palette.actionOutline} bg-white/80 px-3 py-1.5 font-medium transition-colors`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>ईमेल</span>
            </a>
          )}
          {!member.phone && !member.email && (
            <button
              type="button"
              onClick={() => onSelect(member)}
              className={`inline-flex items-center gap-1.5 rounded-xl ${palette.actionBg} ${palette.actionHover} text-white px-4 py-1.5 font-medium transition-colors cursor-pointer`}
            >
              <span>पूर्ण प्रोफ़ाइल देखें</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function SectionBandHeader({
  title,
  english,
  count,
  headingColor,
  englishColor,
  barGradient,
}: {
  title: string;
  english: string;
  count: number;
  headingColor: string;
  englishColor: string;
  barGradient: string;
}) {
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className={`font-display text-[26px] sm:text-[28px] leading-tight ${headingColor}`}>
            {title}
          </h3>
          <span className={`text-[12.5px] font-medium ${englishColor}`}>
            · {english}
          </span>
        </div>
        <span className={`text-[12.5px] font-semibold tabular-nums ${englishColor}`}>
          {count} सदस्य
        </span>
      </div>
      <div className={`h-[3px] w-full bg-gradient-to-r ${barGradient}`} />
    </div>
  );
}

export function EditorialBoardSection() {
  const { editorialBoard } = useCms();
  const [filter, setFilter] = useState<BoardFilter>('सभी');
  const [selectedMember, setSelectedMember] = useState<EditorialMember | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    if (!selectedMember) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedMember(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedMember]);

  const chiefEditor =
    editorialBoard.find((m) => m.id === 'ravi-shankar-shukla') || editorialBoard[0];
  const coEditors = editorialBoard.filter(
    (m) => m.roleGroup === 'संपादन' && m.id !== chiefEditor?.id
  );
  const advisory = editorialBoard.filter((m) => m.roleGroup === 'परामर्श मंडल');
  const reviewers = editorialBoard.filter(
    (m) => m.id !== 'aman-rishi-sahu' && m.roleGroup === 'समीक्षा एवं भाषा'
  );
  const coreTeam = editorialBoard.filter(
    (m) => m.id === 'aman-rishi-sahu' || m.roleGroup === 'तकनीकी प्रबंधन'
  );

  const filteredList = editorialBoard.filter(
    (m) => filter === 'सभी' || m.roleGroup === filter
  );

  const handleCopyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      setCopiedEmail(false);
    }
  };

  const countForFilter = (item: BoardFilter) =>
    item === 'सभी'
      ? editorialBoard.length
      : editorialBoard.filter((m) => m.roleGroup === item).length;

  const selectedPalette = selectedMember
    ? getRolePalette(selectedMember.roleGroup, 0)
    : null;

  return (
    <section
      id="editorial-board"
      className="border-b border-[#DED9CB] bg-[radial-gradient(circle_at_8%_10%,rgba(217,167,58,0.12),transparent_32%),radial-gradient(circle_at_92%_18%,rgba(122,30,36,0.09),transparent_30%),radial-gradient(circle_at_12%_75%,rgba(21,105,80,0.09),transparent_32%),linear-gradient(180deg,#FAF8F3_0%,#F6F2E9_100%)]"
    >
      <div className="max-w-[1220px] mx-auto px-5 sm:px-8 py-14 lg:py-20 space-y-12">
        {/* Vibrant Heading & Color-Coded Interactive Filter Bar */}
        <div className="rounded-3xl bg-white/85 backdrop-blur-sm border border-[#DFD6C3] border-t-4 border-t-[#C28E27] p-6 sm:p-7 shadow-[0_8px_24px_rgba(13,36,71,0.06)] space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-[12.5px] font-semibold text-[#7A1E24]">
                शब्दांचल पत्रिका परिवार · कुल {editorialBoard.length} विद्वान सदस्य
              </p>
              <h2 className="font-display text-[clamp(1.85rem,3vw,2.55rem)] leading-tight text-[#0D2447]">
                संपादक, परामर्श एवं समीक्षा मंडल प्रोफ़ाइल
              </h2>
            </div>

            <p className="text-[13.5px] text-[#464A56] max-w-[44ch]">
              किसी भी सदस्य कार्ड पर क्लिक करके उनका पूर्ण परिचय, ईमेल और संपर्क सूत्र देखें।
            </p>
          </div>

          <div
            role="tablist"
            aria-label="संपादक मंडल फ़िल्टर"
            className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#E6DEC9]"
          >
            {BOARD_FILTERS.map((item) => {
              const active = filter === item;
              const activeClass =
                item === 'सभी'
                  ? getAllTabActiveClass()
                  : getRolePalette(item, 0).tabActive;
              return (
                <button
                  key={item}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setFilter(item)}
                  className={`px-4 py-2 text-[13px] font-semibold rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ${
                    active
                      ? activeClass
                      : 'bg-[#F8F5EE] border border-[#DDD4BF] text-[#353B48] hover:border-[#C28E27] hover:text-[#0D2447]'
                  }`}
                >
                  <span>{item}</span>
                  <span
                    className={`tabular-nums text-[11.5px] ${
                      active ? 'text-[#F8E2A1]' : 'text-[#6A6E79]'
                    }`}
                  >
                    ({countForFilter(item)})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {filter === 'सभी' ? (
          <div className="space-y-12">
            {/* Chief Editor Regal Spotlight */}
            {chiefEditor && (
              <article
                onClick={() => setSelectedMember(chiefEditor)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedMember(chiefEditor);
                  }
                }}
                role="button"
                tabIndex={0}
                className="group relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#081A36] via-[#1B2B63] to-[#741C2B] text-white border-2 border-[#D9A73A] p-8 sm:p-10 lg:p-12 shadow-[0_22px_54px_rgba(13,36,71,0.26)] cursor-pointer transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6DC8A]"
              >
                <svg
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full opacity-[0.12] pointer-events-none"
                  viewBox="0 0 900 320"
                  preserveAspectRatio="none"
                >
                  <circle cx="80" cy="40" r="140" fill="none" stroke="#F6DC8A" strokeWidth="1.5" />
                  <circle cx="820" cy="270" r="180" fill="none" stroke="#F6DC8A" strokeWidth="1.5" />
                  <path d="M0 260 Q225 180 450 245 T900 185 L900 320 L0 320 Z" fill="#FFFFFF" />
                </svg>

                <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                  <div className="md:col-span-4 flex justify-center">
                    <MemberPortrait
                      member={chiefEditor}
                      sizeClass="w-44 h-44 sm:w-48 sm:h-48"
                      ringGradient="from-[#FFF1B8] via-[#E1AD3B] to-[#C2453A]"
                    />
                  </div>

                  <div className="md:col-span-8 space-y-4 text-center md:text-left">
                    <p className="text-[13px] font-semibold text-[#F8DF96] tracking-wide">
                      {chiefEditor.role}
                    </p>
                    <h3 className="font-display text-[clamp(2.05rem,3.5vw,2.9rem)] leading-[1.15] text-white">
                      {chiefEditor.name}
                    </h3>
                    <p className="text-[15.5px] font-medium text-[#EEF2FA]">
                      {chiefEditor.designation} · {chiefEditor.institution}
                    </p>
                    {chiefEditor.note && (
                      <p className="font-serif-body italic text-[16.5px] leading-[1.8] text-[#FAF0D4] max-w-[56ch] mx-auto md:mx-0 border-y border-[#F6DC8A]/35 py-3">
                        “{chiefEditor.note}”
                      </p>
                    )}
                    <div
                      className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-3.5 text-[13.5px]"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {chiefEditor.phone && (
                        <a
                          href={`tel:${chiefEditor.phone.replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D9A73A] to-[#C28520] hover:from-[#ECC054] hover:to-[#D4972C] text-[#0D1E38] font-semibold px-5 py-2.5 font-mono tabular-nums transition-all shadow-md"
                        >
                          <Phone className="w-4 h-4" />
                          <span>{chiefEditor.phone}</span>
                        </a>
                      )}
                      {chiefEditor.email && (
                        <a
                          href={`mailto:${chiefEditor.email}`}
                          className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-[#F6DC8A]/65 text-[#FFF2C9] px-5 py-2.5 transition-colors break-all"
                        >
                          <Mail className="w-4 h-4 shrink-0" />
                          <span>{chiefEditor.email}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            )}

            {/* Co-Editors Band (Sapphire & Gold) */}
            {coEditors.length > 0 && (
              <div className="rounded-3xl bg-gradient-to-br from-[#EEF3FC] via-[#F2F5FD] to-[#FCF7EA] border border-[#C5D2E8] p-6 sm:p-9 space-y-7 shadow-[0_8px_24px_rgba(13,36,71,0.05)]">
                <SectionBandHeader
                  title="सह-संपादक मंडल"
                  english="Co-Editors"
                  count={coEditors.length}
                  headingColor="text-[#0D2447]"
                  englishColor="text-[#1F4A92]"
                  barGradient="from-[#0D2447] via-[#2859AD] to-[#C28E27]"
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                  {coEditors.map((m, idx) => (
                    <MemberCard
                      key={m.id}
                      member={m}
                      index={idx}
                      onSelect={setSelectedMember}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Advisory Board Band (Royal Crimson & Amber) */}
            {advisory.length > 0 && (
              <div className="rounded-3xl bg-gradient-to-br from-[#FFF4F2] via-[#FCEEEF] to-[#FDF6E9] border border-[#E8C8C5] p-6 sm:p-9 space-y-7 shadow-[0_8px_24px_rgba(122,30,36,0.05)]">
                <SectionBandHeader
                  title="परामर्श एवं सलाहकार मंडल"
                  english="Advisory Board"
                  count={advisory.length}
                  headingColor="text-[#6E1820]"
                  englishColor="text-[#9E3524]"
                  barGradient="from-[#6E1820] via-[#A6333D] to-[#D9822B]"
                />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
                  {advisory.map((m, idx) => (
                    <MemberCard
                      key={m.id}
                      member={m}
                      index={idx}
                      onSelect={setSelectedMember}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Review Committee Band (Emerald & Teal) */}
            {reviewers.length > 0 && (
              <div className="rounded-3xl bg-gradient-to-br from-[#EFFAF4] via-[#EBF7F2] to-[#F3F8EC] border border-[#BDDDCF] p-6 sm:p-9 space-y-7 shadow-[0_8px_24px_rgba(21,94,70,0.05)]">
                <SectionBandHeader
                  title="समीक्षा समिति"
                  english="Review Committee"
                  count={reviewers.length}
                  headingColor="text-[#0E4A36]"
                  englishColor="text-[#1B7355]"
                  barGradient="from-[#0E4A36] via-[#218565] to-[#C28E27]"
                />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
                  {reviewers.map((m, idx) => (
                    <MemberCard
                      key={m.id}
                      member={m}
                      index={idx}
                      onSelect={setSelectedMember}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Proof Reading & Technical Management Band (Peacock Teal & Royal Plum) */}
            {coreTeam.length > 0 && (
              <div className="rounded-3xl bg-gradient-to-br from-[#EEF7FB] via-[#F2F1FA] to-[#F8F0FA] border border-[#C3D5E4] p-6 sm:p-9 space-y-7 shadow-[0_8px_24px_rgba(20,83,110,0.05)]">
                <SectionBandHeader
                  title="प्रूफ रीडिंग एवं तकनीकी प्रबंधन"
                  english="Editorial & Digital Team"
                  count={coreTeam.length}
                  headingColor="text-[#0E3F54]"
                  englishColor="text-[#562F7A]"
                  barGradient="from-[#0E3F54] via-[#207894] to-[#6A3B8E]"
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                  {coreTeam.map((m, idx) => (
                    <MemberCard
                      key={m.id}
                      member={m}
                      index={idx}
                      onSelect={setSelectedMember}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredList.map((member, idx) => (
              <MemberCard
                key={member.id}
                member={member}
                index={idx}
                onSelect={setSelectedMember}
              />
            ))}
          </div>
        )}
      </div>

      {/* Vibrant Role-Matched Member Full Profile Modal */}
      {selectedMember && selectedPalette && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1D38]/75 backdrop-blur-[2px] p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="member-modal-name"
          onClick={() => setSelectedMember(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-[#FFFFFF] border-2 border-[#D9A73A] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`h-28 bg-gradient-to-br ${selectedPalette.banner} border-b-[3px] border-[#D9A73A] relative flex justify-end p-4 overflow-hidden`}
            >
              <BannerMotif />
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                aria-label="बंद करें"
                className="relative z-10 w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/35 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-7 pb-8 -mt-[68px] flex flex-col items-center text-center space-y-4 relative z-10">
              <MemberPortrait
                member={selectedMember}
                sizeClass="w-36 h-36"
                ringGradient={selectedPalette.ring}
              />

              <div className="space-y-1.5">
                <p className={`text-[12.5px] font-semibold ${selectedPalette.roleText}`}>
                  {selectedMember.role}
                </p>
                <h3
                  id="member-modal-name"
                  className="font-display text-[29px] leading-tight text-[#0D2447]"
                >
                  {selectedMember.name}
                </h3>
                <p className="text-[15px] font-semibold text-[#1E2230]">
                  {selectedMember.designation}
                </p>
                <p className="text-[14px] text-[#4B4F5A] leading-[1.65]">
                  {selectedMember.institution}
                </p>
              </div>

              {selectedMember.note && (
                <p
                  className={`font-serif-body italic text-[15px] leading-[1.8] text-[#3E4352] rounded-2xl border ${selectedPalette.noteBg} p-4 w-full`}
                >
                  “{selectedMember.note}”
                </p>
              )}

              {(selectedMember.phone || selectedMember.email) && (
                <div className="w-full pt-2 space-y-2.5">
                  {selectedMember.phone && (
                    <a
                      href={`tel:${selectedMember.phone.replace(/\s+/g, '')}`}
                      className={`w-full inline-flex items-center justify-center gap-2 rounded-xl ${selectedPalette.actionBg} ${selectedPalette.actionHover} text-white text-[14.5px] font-mono tabular-nums py-3 px-4 transition-colors`}
                    >
                      <Phone className="w-4 h-4 text-[#F6DC8A]" />
                      <span>{selectedMember.phone}</span>
                    </a>
                  )}
                  {selectedMember.email && (
                    <div className="flex items-center gap-2">
                      <a
                        href={`mailto:${selectedMember.email}`}
                        className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl border ${selectedPalette.actionOutline} text-[13.5px] font-medium py-2.5 px-3 transition-colors break-all`}
                      >
                        <Mail className="w-4 h-4 shrink-0" />
                        <span className="truncate">{selectedMember.email}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopyEmail(selectedMember.email!)}
                        aria-label="ईमेल कॉपी करें"
                        className="inline-flex items-center justify-center rounded-xl border border-[#DED9CB] hover:bg-[#FAF6EA] px-3 py-2.5 text-[#0D2447] cursor-pointer"
                      >
                        {copiedEmail ? (
                          <Check className="w-4 h-4 text-[#155E46]" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

import { useState } from 'react';
import { Menu, ShieldCheck, X } from 'lucide-react';
import { JOURNAL_META } from '../data/journalData';

interface HeaderProps {
  currentRoute: string;
  onOpenSubmit: () => void;
}

const NAV_LINKS = [
  { href: '#/', label: 'प्रमुख', match: '/' },
  { href: '#/articles', label: 'रचनाएँ', match: '/articles' },
  { href: '#/quarterly-issues', label: 'त्रैमासिक PDF', match: '/quarterly-issues' },
  { href: '#/issues', label: 'अंक', match: '/issues' },
  { href: '#/guidelines', label: 'नियमावली', match: '/guidelines' },
  { href: '#/editorial-board', label: 'संपादक मंडल', match: '/editorial-board' },
  { href: '#/about', label: 'परिचय', match: '/about' },
  { href: '#/contact', label: 'संपर्क', match: '/contact' },
];

export function Header({ currentRoute, onOpenSubmit }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (match: string) => {
    if (match === '/') return currentRoute === '/' || currentRoute === '';
    if (match === '/articles' && currentRoute.startsWith('/article/')) return true;
    return currentRoute === match;
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF]/98 backdrop-blur-sm border-b-2 border-[#C28E27]/65 shadow-[0_2px_14px_rgba(13,36,71,0.08)]">
      <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-4">
        <a
          href="#/"
          className="flex items-center shrink-0"
          aria-label="शब्दांचल ई-पत्रिका मुख्य पृष्ठ"
        >
          <img
            src={JOURNAL_META.logoWordmark}
            alt="शब्दांचल पत्रिका"
            className="h-[44px] sm:h-[48px] w-auto object-contain"
          />
        </a>

        <nav
          aria-label="मुख्य नेविगेशन"
          className="hidden lg:flex items-center gap-3.5 xl:gap-5 text-[13px] xl:text-[14px] font-medium text-[#373B47]"
        >
          {NAV_LINKS.map((link) => {
            const active = isActive(link.match);
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#7A1E24] text-[#0D2447] font-semibold'
                    : 'border-transparent hover:border-[#C28E27] hover:text-[#7A1E24]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href="#/admin"
            title="एडमिन लॉगिन एवं प्रबंधन"
            className={`hidden sm:inline-flex items-center gap-1.5 border rounded-xl px-3.5 py-2 text-[12.5px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
              currentRoute === '/admin'
                ? 'bg-[#0D2447] text-[#F0D797] border-[#0D2447]'
                : 'border-[#0D2447]/30 text-[#0D2447] hover:bg-[#0D2447] hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>एडमिन</span>
          </a>

          <button
            type="button"
            onClick={onOpenSubmit}
            className="hidden sm:inline-flex items-center justify-center bg-[#7A1E24] hover:bg-[#0D2447] text-white text-[13px] font-semibold rounded-xl px-4.5 py-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_2px_10px_rgba(122,30,36,0.22)]"
          >
            शोध पत्र भेजें
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'मेनू बंद करें' : 'मेनू खोलें'}
            aria-expanded={menuOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#0D2447] border border-[#DEDAD0] hover:bg-[#F2F0E8] transition-colors cursor-pointer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden border-t border-[#DEDAD0] bg-[#FFFFFF] px-5 py-4 space-y-1 shadow-lg">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.match);
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`block py-2.5 text-[15px] border-b border-[#DEDAD0]/60 last:border-b-0 ${
                  active ? 'text-[#0D2447] font-semibold' : 'text-[#161922]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
          <a
            href="#/admin"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2 py-2.5 text-[15px] font-semibold text-[#7A1E24]"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>एडमिन लॉगिन एवं प्रबंधन</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenSubmit();
            }}
            className="w-full mt-3 bg-[#0D2447] hover:bg-[#6E1D1B] text-white text-[14px] font-medium rounded-xl py-3 px-4 transition-colors cursor-pointer"
          >
            शोध पत्र भेजें
          </button>
        </div>
      )}
    </header>
  );
}

import { DISCIPLINES } from '../data/journalData';

const DISCIPLINE_THEMES = [
  { bg: 'bg-[#F2F6FB]', border: 'border-t-[#0D2447]', num: 'text-[#0D2447]' },
  { bg: 'bg-[#FCF3F3]', border: 'border-t-[#7A1E24]', num: 'text-[#7A1E24]' },
  { bg: 'bg-[#F2F8F5]', border: 'border-t-[#185742]', num: 'text-[#185742]' },
  { bg: 'bg-[#FCF8EC]', border: 'border-t-[#B8831C]', num: 'text-[#96680E]' },
  { bg: 'bg-[#F1F7FA]', border: 'border-t-[#14536E]', num: 'text-[#14536E]' },
  { bg: 'bg-[#F8F3F9]', border: 'border-t-[#4D2552]', num: 'text-[#4D2552]' },
];

export function DisciplinesSection() {
  return (
    <section className="border-b border-[#DED9CB] bg-[#FAF8F3]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-3">
            <p className="text-[12px] text-[#7A1E24] font-semibold">
              प्रकाशन क्षेत्र एवं विमर्श
            </p>
            <h2 className="font-display text-[clamp(1.75rem,2.8vw,2.35rem)] leading-[1.2] text-[#0D2447]">
              अंतर-अनुशासनात्मक शोध के प्रमुख विषय
            </h2>
            <p className="text-[15px] leading-[1.75] text-[#464A56]">
              शब्दांचल ई-पत्रिका हिंदी भाषा के माध्यम से मानविकी, साहित्य, संस्कृति, शिक्षा और समाज विज्ञान के विविध क्षेत्रों में गंभीर अनुसंधान को आमंत्रित करती है।
            </p>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {DISCIPLINES.map((item, idx) => {
              const theme = DISCIPLINE_THEMES[idx % DISCIPLINE_THEMES.length];
              return (
                <div
                  key={item.index}
                  className={`${theme.bg} rounded-2xl p-6 border border-[#DED9CB] border-t-4 ${theme.border} space-y-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(13,36,71,0.07)]`}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className={`font-mono text-[13px] font-semibold tabular-nums ${theme.num}`}>
                      {item.index}.
                    </span>
                    <span className="text-[12px] text-[#626670] text-right">
                      {item.english}
                    </span>
                  </div>
                  <h3 className="font-display text-[20px] leading-[1.3] text-[#0D2447]">
                    {item.title}
                  </h3>
                  <p className="text-[14px] leading-[1.7] text-[#464A56]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

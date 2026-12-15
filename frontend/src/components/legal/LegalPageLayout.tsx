import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mail } from 'lucide-react';

export interface LegalSection {
  id: string;
  title: string;
  items: React.ReactNode[];
}

interface LegalPageLayoutProps {
  title: string;
  description: string;
  lastUpdated: string;
  intro?: React.ReactNode;
  sections: LegalSection[];
  relatedLink: { to: string; label: string };
  closingNote: React.ReactNode;
}

export const LegalPageLayout: React.FC<LegalPageLayoutProps> = ({
  title,
  description,
  lastUpdated,
  intro,
  sections,
  relatedLink,
  closingNote,
}) => {
  return (
    <div className="bg-[#F8FAFC] min-h-full">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 animate-fadeIn">
        {/* Header */}
        <header className="space-y-3 mb-8 sm:mb-10">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">{description}</p>
          <p className="text-xs text-[#64748B]">
            Cập nhật lần cuối: <span className="font-semibold text-[#0F172A]">{lastUpdated}</span>
          </p>
        </header>

        {intro && (
          <div className="mb-6 rounded-2xl border border-slate-300 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.06),0_4px_12px_rgba(15,23,42,0.05)] p-5 sm:p-6 text-sm text-[#0F172A] leading-relaxed">
            {intro}
          </div>
        )}

        {/* Sections */}
        <div className="space-y-4 sm:space-y-5">
          {sections.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-24 rounded-2xl border border-slate-300 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.06),0_4px_12px_rgba(15,23,42,0.05)] p-5 sm:p-7"
            >
              <h2 className="flex items-start gap-3 text-base sm:text-lg font-bold text-[#0F172A]">
                <span className="w-7 h-7 shrink-0 rounded-lg bg-[#2563EB]/10 text-[#1D4ED8] text-sm font-bold flex items-center justify-center">
                  {index + 1}
                </span>
                <span className="pt-0.5">{section.title}</span>
              </h2>
              <ul className="mt-4 space-y-3 sm:pl-10">
                {section.items.map((item, i) => (
                  <li key={i} className="flex gap-2.5 text-sm text-[#334155] leading-relaxed">
                    <span className="mt-2 w-1.5 h-1.5 shrink-0 rounded-full bg-[#94A3B8]" />
                    <span className="min-w-0">{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        {/* Footer links */}
        <div className="mt-8 sm:mt-10 rounded-2xl border border-slate-300 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.06),0_4px_12px_rgba(15,23,42,0.05)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#0F172A]">Bạn vẫn còn thắc mắc?</p>
            <p className="text-xs text-[#64748B] leading-relaxed">{closingNote}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 sm:items-center shrink-0">
            <Link
              to={relatedLink.to}
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-300 !text-xs font-semibold whitespace-nowrap text-[#0F172A] hover:bg-[#F8FAFC] transition"
            >
              {relatedLink.label}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] !text-xs font-semibold whitespace-nowrap text-white transition"
            >
              <Mail className="w-3.5 h-3.5" />
              Liên hệ hỗ trợ
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export const SupportEmail: React.FC = () => (
  <a
    href="mailto:devready.contact@gmail.com"
    className="font-semibold text-[#2563EB] hover:text-[#1D4ED8] break-all"
  >
    devready.contact@gmail.com
  </a>
);

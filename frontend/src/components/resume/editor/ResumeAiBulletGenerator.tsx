import React, { useState } from 'react';
import { X, Plus, Zap, Search } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelectBullet: (bulletText: string) => void;
  initialTech?: string;
}

interface TemplateSample {
  category: string;
  tech: string;
  level: string;
  bullet: string;
}

const TEMPLATE_LIBRARY: TemplateSample[] = [
  // Backend / Spring Boot / Java
  {
    category: 'Backend & High Performance',
    tech: 'Spring Boot & Redis',
    level: 'Senior / Middle',
    bullet: 'Tối ưu hóa hiệu năng hệ thống bằng Redis Caching và Spring Data JPA, giảm độ trễ truy vấn từ 450ms xuống 65ms và chịu tải 20,000 requests/phút.',
  },
  {
    category: 'Backend & High Performance',
    tech: 'Microservices & Kafka',
    level: 'Senior',
    bullet: 'Thiết kế kiến trúc hướng sự kiện (Event-Driven) với Apache Kafka, xử lý đồng bộ dữ liệu phi tập trung giữa 5 microservices với độ trễ dưới 100ms.',
  },
  {
    category: 'Backend & High Performance',
    tech: 'PostgreSQL & Indexing',
    level: 'Junior / Middle',
    bullet: 'Tối ưu hóa cơ sở dữ liệu PostgreSQL với Composite Indexing và tối ưu câu lệnh SQL, giảm thời gian thực thi các báo cáo phân tích lớn đi 40%.',
  },
  {
    category: 'Backend & High Performance',
    tech: 'Spring Security & JWT',
    level: 'Junior / Middle',
    bullet: 'Xây dựng phân hệ xác thực và phân quyền RBAC đa lớp với Spring Security 6 và OAuth2/JWT, bảo mật an toàn cho hơn 50,000 tài khoản người dùng.',
  },

  // Frontend / React / Next.js
  {
    category: 'Frontend & UI/UX',
    tech: 'React & TypeScript',
    level: 'Junior / Middle',
    bullet: 'Xây dựng giao diện Single Page Application (SPA) với React và TypeScript, tăng điểm Google Lighthouse Performance từ 65 lên 96 điểm.',
  },
  {
    category: 'Frontend & UI/UX',
    tech: 'Next.js & Server Side Rendering',
    level: 'Senior / Middle',
    bullet: 'Tái cấu trúc giao diện sang Next.js App Router kết hợp SSR và Caching, tăng tốc độ First Contentful Paint (FCP) nhanh hơn 55% và tối ưu hóa SEO.',
  },
  {
    category: 'Frontend & UI/UX',
    tech: 'Tailwind CSS & State Management',
    level: 'Junior',
    bullet: 'Phát triển bộ Design System chuẩn tái sử dụng với Tailwind CSS và Zustand, giảm 30% thời gian phát triển các module màn hình mới.',
  },

  // DevOps & Cloud & AI
  {
    category: 'DevOps & Cloud',
    tech: 'Docker & CI/CD Pipeline',
    level: 'Middle / Senior',
    bullet: 'Tự động hóa quy trình triển khai ứng dụng bằng GitHub Actions và Docker Multi-Stage Build, rút ngắn thời gian release từ 40 phút xuống 6 phút.',
  },
  {
    category: 'AI & Machine Learning',
    tech: 'OpenAI / Gemini & RAG',
    level: 'Middle / Senior',
    bullet: 'Tích hợp hệ thống RAG (Retrieval-Augmented Generation) với Pgvector và Gemini API, nâng cao độ chính xác câu trả lời chuyên sâu lên 92%.',
  },
];

export const ResumeAiBulletGenerator: React.FC<Props> = ({
  isOpen,
  onClose,
  onSelectBullet,
  initialTech = '',
}) => {
  const [searchTerm, setSearchTerm] = useState(initialTech);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  if (!isOpen) return null;

  const categories = ['ALL', 'Backend & High Performance', 'Frontend & UI/UX', 'DevOps & Cloud', 'AI & Machine Learning'];

  const filteredTemplates = TEMPLATE_LIBRARY.filter((item) => {
    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
    const matchesSearch =
      !searchTerm ||
      item.tech.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.bullet.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="fixed inset-0 z-60 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 animate-scaleUp max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-200 dark:border-amber-800">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                Bộ Tạo Câu Mô Tả Chuẩn Google XYZ (AI Generator)
              </h3>
              <p className="text-xs text-slate-500">
                Công thức chuẩn: Đạt được [X] - Đo lường bởi [Y] - Bằng cách làm [Z]
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm theo công nghệ (VD: Spring Boot, Redis, React, Docker, RAG...)"
              className="w-full pl-10 pr-4 py-2 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                }`}
              >
                {cat === 'ALL' ? 'Tất cả' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Templates List */}
        <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-1">
          {filteredTemplates.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs italic">
              Không tìm thấy mẫu phù hợp với từ khóa &ldquo;{searchTerm}&rdquo;. Hãy thử tìm với từ khóa khác!
            </div>
          ) : (
            filteredTemplates.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-2.5 hover:border-amber-400 dark:hover:border-amber-500 transition group"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
                      {item.tech}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">{item.level}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectBullet(item.bullet);
                      onClose();
                    }}
                    className="px-3 py-1 rounded-lg font-bold text-xs bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-2xs transition flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Chọn câu này</span>
                  </button>
                </div>

                <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed italic">
                  &ldquo;{item.bullet}&rdquo;
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
